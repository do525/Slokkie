// Alleen voor de statische webversie. Het toestel van de spelleider draait
// dezelfde kamerlogica als server.cjs. Firebase bezorgt de berichten.
const SlCloud=(()=>{
  // Existing Firebase room keys and deployed database rules use this protocol identifier.
const protocol='slokkie-3';
  const unavailable='De verbinding met Firebase is mislukt. Controleer je internet en probeer opnieuw.';
  const missing='Kamer niet gevonden. Controleer de code bij de spelleider.';
  const expired='Verbinding duurde te lang. Controleer internet en probeer opnieuw.';
  let db,store,uid,signingIn,active;
  const fail=(status,message)=>Object.assign(new Error(message),{status});
  async function timeout(promise,ms){
    let timer;
    try{
      return await Promise.race([promise,new Promise((_,no)=>{timer=setTimeout(()=>no(fail(504,expired)),ms);})]);
    }finally{clearTimeout(timer);}
  }
  async function signIn(){
    const [app,auth,database]=await Promise.all(['app','auth','database'].map(name=>
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+name+'.js')));
    const project=app.getApps().find(a=>a.name===protocol)||app.initializeApp(slokziFirebaseConfig,protocol);
    const login=auth.initializeAuth(project,{persistence:auth.inMemoryPersistence});
    const user=login.currentUser||(await auth.signInAnonymously(login)).user;
    db=database;store=db.getDatabase(project);
    uid=user.uid;
    return uid;
  }
  async function login(){
    if(uid)return uid;
    if(!signingIn)signingIn=signIn().finally(()=>{signingIn=null;});
    try{return await timeout(signingIn,18000);}
    catch(e){throw new Error(slText(e.status?e.message:unavailable));}
  }

  // Een eigen sleutel per gast. Ook de naam, stemmen en kaarten blijven
  // buiten de leesbare kamergegevens. Sleutels leven alleen in deze tab.
  const encoder=new TextEncoder(),decoder=new TextDecoder();
  const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
  function base64(buffer){
    const array=new Uint8Array(buffer);
    let result='';
    for(let i=0;i<array.length;i+=8192)result+=String.fromCharCode(...array.subarray(i,i+8192));
    return btoa(result);
  }
  const curve={name:'ECDH',namedCurve:'P-256'};
  async function channel(room,pub,id){
    const key=await crypto.subtle.importKey('raw',bytes(pub),curve,false,[]);
    const secret=await crypto.subtle.deriveKey({name:'ECDH',public:key},room.keys.privateKey,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    function params(iv,fromHost){
      return {name:'AES-GCM',iv,additionalData:encoder.encode(JSON.stringify([protocol,room.id,id,fromHost]))};
    }
    return {
      pub,seq:0,
      async seal(value){
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const cipher=await crypto.subtle.encrypt(params(iv,!!room.state),secret,encoder.encode(JSON.stringify(value)));
        return {room:room.id,iv:base64(iv),box:base64(cipher)};
      },
      async open(msg){
        const plain=await crypto.subtle.decrypt(params(bytes(msg.iv),!room.state),secret,bytes(msg.box));
        return JSON.parse(decoder.decode(plain));
      }
    };
  }
  const path=(room,key)=>db.child(room.root,key);
  const own=id=>'privateHands/'+id;
  const inbox=id=>'session/players/'+id;
  const wake=()=>{if(window.roomEngine.connected)window.roomEngine.poll();};
  function listen(room,fn,key,cb){
    room.listeners.push(fn(path(room,key),snap=>{if(active===room)cb(snap);},()=>{room.closed=true;}));
  }
  function reset(){
    const room=active;
    if(!room)return;
    active=null;
    for(const stop of room.listeners)stop();
    for(const item of room.pending.values())item.reject(fail(404,missing));
    if(room.outbox){
      db.onDisconnect(room.outbox).cancel().catch(()=>{});
      if(!room.closed)db.remove(room.outbox).catch(()=>{});
    }
    if(room.owned)closeHost(room).catch(()=>{});
  }
  async function closeHost(room){
    room.closed=true;
    await db.update(room.root,room.cleanup);
    room.owned=false;
    await db.onDisconnect(room.root).cancel().catch(()=>{});
  }
  async function start(code,hostData){
    reset();
    const room=active={
      code,root:db.ref(store,'rooms/'+protocol+'-'+code),listeners:[],pending:new Map(),
      peers:new Map(),cleanup:{session:null},queue:Promise.resolve(),seq:0,delivery:0
    };
    room.keys=await crypto.subtle.generateKey(curve,false,['deriveKey']);
    room.pub=base64(await crypto.subtle.exportKey('raw',room.keys.publicKey));
    const session=path(room,'session');
    if(hostData){
      room.state=SlokziRoom.create(uid,hostData);
      room.id=crypto.randomUUID();
      const info={id:room.id,gameId:protocol,hostUid:uid,createdAt:room.state.s.createdAt,pub:room.pub,online:false};
      const claim=await db.runTransaction(session,current=>current?undefined:info,{applyLocally:false});
      if(!claim.committed)throw fail(409,'Kamercode al in gebruik. Probeer het nog een keer.');
      room.owned=true;
      if(active!==room){await closeHost(room);throw fail(504,expired);}
      await db.onDisconnect(room.root).update(room.cleanup);
      await db.update(session,{online:true});
      const receive=snap=>{
        // Behandel zetten in volgorde, ook als het ontsleutelen even duurt.
        room.queue=room.queue.then(()=>receiveMove(room,snap.key,snap.val())).catch(()=>{});
      };
      listen(room,db.onChildAdded,'session/players',receive);
      listen(room,db.onChildChanged,'session/players',receive);
      listen(room,db.onChildRemoved,'session/players',snap=>{
        // Een gesloten tabblad mag de beurt of de bijnaam niet blokkeren.
        room.queue=room.queue.then(()=>{
          const id=snap.key,s=room.state.s;
          if(room.closed||active!==room||!room.peers.has(id))return;
          const group=s.players[id]?'players':'spectators';
          SlokziRoom.request(room.state,id,'session/'+group+'/'+id,'PUT',null);
          publish(room);
          wake();
        }).catch(()=>{});
      });
    }else{
      const info=(await db.get(session)).val();
      if(!info?.online||info.gameId!==protocol||!info.id||!info.pub||!Number.isFinite(info.createdAt))throw fail(404,missing);
      room.id=info.id;room.createdAt=info.createdAt;
      room.link=await channel(room,info.pub,uid);
      if(active!==room)throw fail(504,expired);
      room.outbox=path(room,inbox(uid));
      await db.onDisconnect(room.outbox).remove();
      if(active!==room)throw fail(504,expired);
      listen(room,db.onValue,own(uid),snap=>receiveView(room,snap.val()).catch(()=>{}));
    }
    listen(room,db.onValue,'session/id',snap=>{
      if(snap.val()!==room.id){
        room.closed=true;room.owned=false;
        for(const item of room.pending.values())item.reject(fail(404,missing));
        wake();
      }
    });
    return room;
  }

  async function receiveMove(room,id,msg){
    if(room!==active||room.closed||!msg||id===uid||msg.uid!==id||msg.room!==room.id||
       !/^[A-Za-z0-9_-]{20,128}$/.test(id)||msg.pub?.length!==88||typeof msg.box!=='string'||msg.box.length>30000)return;
    let peer=room.peers.get(id);
    const s=room.state.s;
    if(!peer||peer.pub!==msg.pub){
      if(s.players[id]||s.spectators[id]||room.peers.size>=64)return;
      peer=await channel(room,msg.pub,id);
    }
    const {route,data,seq}=await peer.open(msg);
    if(!Number.isSafeInteger(seq)||seq<=peer.seq||room!==active||room.closed)return;
    const profile=route==='session/players/'+id||route==='session/spectators/'+id;
    const control=route==='kartRace/inputs/'+id;
    if(!profile&&!control&&route!=='session/actions/'+id)return;
    if(!room.peers.has(id)&&(!profile||!data))return;
    if(!Object.hasOwn(room.cleanup,own(id))){
      await db.onDisconnect(room.root).update({[own(id)]:null});
      if(room!==active||room.closed)return;
      room.cleanup[own(id)]=null;
    }
    room.peers.set(id,peer);
    peer.seq=seq;
    try{
      SlokziRoom.request(room.state,id,route,'PUT',data);
      if(control)return;
      peer.ack={seq,status:200};
    }catch(error){
      if(control)return;
      peer.ack={seq,status:error.status||400,error:error.message};
    }
    publish(room);
    wake();
  }

  // Verstuur na een wijziging alleen de voor deze speler gefilterde weergave.
  // Een trage verbinding hoeft geen rij verouderde racebeelden af te spelen.
  function publish(room){
    if(room.closed||room!==active||!room.peers.size)return;
    room.dirty=true;
    if(room.sending)return;
    room.sending=true;
    (async()=>{
      while(room.dirty&&!room.closed&&room===active){
        room.dirty=false;
        const changes={},delivery=++room.delivery;
        await Promise.all([...room.peers].map(async([id,peer])=>{
          const state=room.state,s=state.s;
          const view={delivery,ack:peer.ack,removed:!!s.removedMembers[id]};
          if(s.players[id]||s.spectators[id]){
            const {value,version}=SlokziRoom.request(state,id,'session','GET');
            Object.assign(view,{session:value,version,snapshot:state.race.snapshot});
          }else room.peers.delete(id);
          changes[own(id)]=await peer.seal(view);
        }));
        if(room===active&&!room.closed)await db.update(room.root,changes);
      }
    })().catch(()=>{
      if(active===room&&!room.closed)room.closed=true;
    }).finally(()=>{room.sending=false;});
  }
  async function receiveView(room,msg){
    if(msg?.room!==room.id)return;
    const view=await room.link.open(msg);
    if(room!==active||room.closed||view.delivery<=room.delivery)return;
    room.delivery=view.delivery;
    room.view=view;
    if(view.ack)room.pending.get(view.ack.seq)?.resolve(view.ack);
    if(view.version!==window.roomEngine.version||view.removed)wake();
  }
  async function sendMove(room,route,data){
    const seq=++room.seq;
    const msg=await room.link.seal({route,data,seq});
    if(active!==room||room.closed)throw fail(404,missing);
    const send=()=>db.set(room.outbox,{...msg,pub:room.pub,name:'Speler',uid});
    if(route==='kartRace/inputs/'+uid){await send();return;}
    const reply=new Promise((resolve,reject)=>room.pending.set(seq,{resolve,reject}));
    try{
      const [,ack]=await timeout(Promise.all([send(),reply]),14000);
      if(ack.error)throw fail(ack.status,ack.error);
      if(data===null){
        await db.remove(room.outbox);
        await db.onDisconnect(room.outbox).cancel();
        room.outbox=null;
      }
    }finally{room.pending.delete(seq);}
  }

  function response(value=null,status=200,version){
    return new Response(status===204?null:JSON.stringify(value),{
      status,headers:version?{'X-Room-Version':version}:{}
    });
  }
  async function request(url,options={},ms=10000){
    try{
      const match=new URL(url).pathname.match(/\/rooms\/([A-Z0-9]{6})(?:\/([A-Za-z0-9_/-]+))?\.json$/);
      if(!match)throw fail(404,missing);
      const [,code,route='']=match;
      const method=options.method||'GET',data=options.body?JSON.parse(options.body):null;
      const known=new Headers(options.headers).get('X-Room-Version');
      if(route==='session'&&method==='PUT'){
        await timeout(start(code,data),15000);
        return response(true);
      }
      if(route==='session/createdAt'&&method==='GET'){
        const room=await timeout(start(code,null),15000);
        return response(room.createdAt);
      }
      const room=active;
      if(!room||room.code!==code||room.closed){
        if(method==='GET'&&route==='session')return response();
        throw fail(404,missing);
      }
      if(room.state){
        if(method==='DELETE'&&!route){
          await timeout(closeHost(room),ms);
          return response(true);
        }
        const result=SlokziRoom.request(room.state,uid,route,method,data,known);
        if(method!=='GET')publish(room);
        return response(result.value,result.status,result.version);
      }
      const view=room.view;
      if(route==='session/removedMembers/'+uid)return response(!!view?.removed);
      if(view?.removed)throw fail(403,'Je bent uit de kamer verwijderd.');
      if(method==='PUT'){
        await timeout(sendMove(room,route,data),route.startsWith('kartRace/')?ms:15000);
        return response(true);
      }
      if(method==='GET'&&route==='session'){
        if(known&&known===view?.version)return response(null,204,known);
        return response(view?.session,200,view?.version);
      }
      if(method==='GET'&&route==='kartRace/snapshot')return response(view?.snapshot);
      throw fail(403,'Geen toegang tot deze kamer.');
    }catch(error){
      return response({error:slText(error.status?error.message:unavailable)},error.status||503);
    }
  }
  return {login,request,reset};
})();
