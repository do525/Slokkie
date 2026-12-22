'use strict';

// Alleen op de statische site. De host draait dezelfde spelregels als de wifi-server.
// Elke telefoon krijgt via privateHands uitsluitend zijn eigen Game.view.
const OnlineRooms = (() => {
  const marker = 'slokkie-v1';
  const unavailable = 'Geen verbinding met Firebase. Controleer je internet en probeer opnieuw.';
  const closed = 'Deze kamer is gesloten of je bent uit de kamer gehaald.';
  const random = length => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(length))));
  const bytes = text => Uint8Array.from(atob(text), c=>c.charCodeAt(0));
  const encode = data => btoa(String.fromCharCode(...new Uint8Array(data)));
  const expired = () => Object.assign(new Error(closed), {status:401});
  const validCode = code => /^\d{6}$/.test(code);
  const own = (o,k) => Object.hasOwn(o,k) ? o[k] : undefined;

  function limit(promise, message=unavailable, ms=15000) {
    let timer;
    return Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error(message)),ms);
    })]).finally(()=>clearTimeout(timer));
  }
  function explain(error) {
    if (/permission.denied/i.test(error.code+' '+error.message)) return new Error('Firebase weigert toegang tot deze kamer. Controleer de databaseregels.');
    if (error.code==='auth/operation-not-allowed') return new Error('Anoniem aanmelden is niet ingeschakeld in Firebase.');
    if (error.code==='auth/too-many-requests') return new Error('Te veel aanmeldingen. Probeer het over een paar minuten nog eens.');
    if (error.code?.startsWith('auth/') || error instanceof TypeError || /offline/i.test(error.message)) return new Error(unavailable);
    return error;
  }

  let pendingSDK;
  async function connect(){
    const base='https://www.gstatic.com/firebasejs/12.6.0/firebase-';
    const [app,auth,db]=await Promise.all(['app','auth','database'].map(name=>import(base+name+'.js')));
    const project=app.getApps().find(a=>a.name===marker) || app.initializeApp(firebaseConfig,marker);
    const login=auth.getAuth(project);
    await auth.setPersistence(login,auth.browserSessionPersistence);
    await login.authStateReady();
    const user=login.currentUser || (await auth.signInAnonymously(login)).user;
    return {db,store:db.getDatabase(project),uid:user.uid};
  }

  // De spelerslijst is leesbaar voor de kamer. Stuur keuzes alleen versleuteld
  // door die lijst. De afzonderlijke sleutel gaat via het afgeschermde antwoordvak.
  async function seal(secret,action) {
    const key=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['encrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const data=new TextEncoder().encode(JSON.stringify(action));
    return {iv:encode(iv),box:encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data))};
  }
  async function unseal(secret,packet) {
    const key=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['decrypt']);
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(packet.iv)},key,bytes(packet.box));
    return JSON.parse(new TextDecoder().decode(data));
  }

  // Filter velden die in HTML-attributen of als getallen worden weergegeven.
  function readView(json){
    const v=JSON.parse(json), r=v.round, m=v.match;
    const validPlayer=p=>/^p\d+$/.test(p.id) && typeof p.name==='string' && p.name.length<=18 &&
      Number.isInteger(p.score) && Number.isInteger(p.color) && p.color>=0 && p.color<12;
    if(!Array.isArray(v.players)||v.players.length>12||!v.players.every(validPlayer)||
      !v.players.some(p=>p.id===v.me)||!Object.hasOwn(Game.modes,v.settings.mode)||
      !['lobby','play','result','special','end'].includes(v.phase)||
      ![6,12,18].includes(v.settings.rounds)||!Number.isInteger(v.turn)||
      (v.number!==undefined&&!Number.isInteger(v.number))||
      (r&&(!Game.types.includes(r.type)||!Number.isInteger(r.answered)||
        (r.result&&(!r.result.counts.every(Number.isInteger)||!Number.isInteger(r.result.points)))))||
      (m&&(!Number.isInteger(m.roll??0)||!Number.isInteger(m.from??0)||
        !Number.isInteger(m.selected??0)|| (m.tile&&!Object.hasOwn(Board.labels,m.tile))||
        (m.side&&!['truth','dare'].includes(m.side))))) throw new Error('Ongeldige spelgegevens.');
    return v;
  }
  async function open(kind,data,hooks){
    try {
      if(kind!=='resume') Game.add(Game.create(data.settings),data.name);
      pendingSDK??=connect().catch(e=>{pendingSDK=null;throw e;});
      const sdk=await limit(pendingSDK);
      const room=new Room(sdk,hooks);
      try {
        await limit(room.enter(kind,data),'De kamer reageert niet. Controleer of de host het spel open heeft.',24000);
        return room;
      } catch(e) {
        room.stop();
        if(room.isHost && room.claimed && kind==='create') room.terminate().catch(()=>{});
        throw e;
      }
    } catch(e){throw explain(e);}
  }

  class Room {
    constructor(sdk,hooks){
      Object.assign(this,sdk,{hooks});
      this.listeners=[];
      this.queue=Promise.resolve();
      this.connected=true;
      this.online=true;
    }
    ref(path=''){return this.db.ref(this.store,'rooms/'+marker+'-'+this.code+(path?'/'+path:''));}
    listen(method,ref,callback) {
      this.listeners.push(this.db[method](ref,snap=>{
        if(!this.stopped) callback(snap);
      },()=>this.hooks.network(false)));
    }
    stop(){
      this.stopped=true;
      for(const off of this.listeners) off();
      this.listeners=[];
      this.waiter?.reject(expired());
    }
    serial(fn){
      const task=this.queue.then(()=>{if(!this.stopped) return fn();});
      this.queue=task.catch(()=>{});
      return task;
    }
    async enter(kind,data){
      this.isHost=kind==='create'||(kind==='resume'&&data.owner);
      if(kind==='resume' && data.uid!==this.uid) throw expired();
      if(kind==='create'){
        this.game=Game.create(data.settings);
        Game.add(this.game,data.name);
        this.members={};
        this.id=random(16);
        this.version=1;
        for(let i=0;i<8;i++){
          this.code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
          const claim=await this.db.runTransaction(this.ref('session'),current=>current?undefined:{
            gameId:marker,hostUid:this.uid,id:this.id,online:false
          },{applyLocally:false});
          if(claim.committed){this.claimed=true;break;}
        }
        if(!this.claimed) throw new Error('Geen vrije kamercode. Probeer het opnieuw.');
      } else {
        this.code=data.code;
        if(!validCode(this.code)) throw new Error('Vul de zes cijfers van de kamer in.');
        const info=(await this.db.get(this.ref('session'))).val();
        if(kind==='resume' && (!info||info.id!==data.id)) throw expired();
        if(info?.gameId!==marker) throw new Error('Geen kamer gevonden. Controleer de zes cijfers.');
        this.id=info.id;
        this.online=info.online===true;
        if(this.isHost){
          if(info.hostUid!==this.uid) throw expired();
          const saved=JSON.parse(sessionStorage.getItem('slokkieHost')||'null');
          if(saved?.id!==this.id) throw expired();
          this.game=saved.game;this.members=saved.members;this.version=saved.version;
        }else if(!this.online && kind==='join') throw new Error('De host is offline. Laat de host het spel openen.');
      }
      if(this.stopped) return;
      if(this.isHost) await this.host();
      else await this.guest(kind,data);
      this.listen('onValue',this.db.ref(this.store,'.info/connected'),s=>{
        const back=!this.connected && s.val()===true;
        this.connected=s.val()===true;
        if(back && this.isHost) this.serial(()=>this.publish(true)).catch(()=>this.hooks.network(false));
        this.hooks.network(this.connected && this.online);
      });
    }
    async host(){
      this.online=true;
      await this.publish(true);
      const process=snap=>{
        this.serial(()=>this.receive(snap.key,snap.val())).catch(()=>this.hooks.network(false));
      };
      this.listen('onChildAdded',this.ref('session/players'),process);
      this.listen('onChildChanged',this.ref('session/players'),process);
    }
    snapshot(){
      return {code:this.code,id:this.id,uid:this.uid,owner:this.isHost,version:this.version,
        state:this.isHost ? Game.view(this.game,this.game.host) : this.view};
    }
    async publish(reconnect=false,extra={}){
      const changes={...extra};
      const targets=Object.keys(this.members);
      if(reconnect){
        // Bij een netwerkonderbreking verdwijnen de privéweergaven. De host
        // kan vanuit hetzelfde tabblad de kamer opnieuw openen.
        const cleanup={'session/online':false,'session/players':null};
        for(const uid of targets) cleanup['privateHands/'+uid]=null;
        await this.db.onDisconnect(this.ref()).update(cleanup);
        changes['session/online']=true;
      }
      for(const uid of targets){
        const person=this.members[uid];
        changes['privateHands/'+uid]={room:this.id,ack:person.ack,secret:person.secret,
          version:this.version,view:JSON.stringify(Game.view(this.game,person.player))};
      }
      sessionStorage.setItem('slokkieHost',JSON.stringify({id:this.id,version:this.version,game:this.game,members:this.members}));
      if(Object.keys(changes).length) await this.db.update(this.ref(),changes);
      if(!this.stopped) this.hooks.update(this.snapshot());
    }
    async receive(uid,msg){
      if(!msg||msg.room!==this.id||msg.uid!==uid||!/^[-_a-zA-Z0-9]{1,128}$/.test(uid)||
        typeof msg.seq!=='string'||msg.seq.length>48||JSON.stringify(msg).length>2048) return;
      const member=own(this.members,uid);
      if(member?.ack===msg.seq) return;
      const path='privateHands/'+uid;
      const clear={['session/players/'+uid]:null};
      try{
        if(msg.kind==='join'){
          if(!member){
            const player=Game.add(this.game,msg.name);
            this.members[uid]={player,secret:random(32),ack:msg.seq};
          }else member.ack=msg.seq;
        }else if(!member)throw expired();
        else if(msg.kind==='leave'){
          Game.leave(this.game,member.player);
          delete this.members[uid];
          clear[path]=null;
        }else{
          const action=await unseal(member.secret,msg);
          Game.act(this.game,member.player,action);
          member.ack=msg.seq;
        }
      }catch(err){
        const reply={room:this.id,ack:msg.seq,error:err.status===401?closed:err.message};
        if(member) Object.assign(reply,{view:JSON.stringify(Game.view(this.game,member.player)),secret:member.secret,version:this.version});
        await this.db.update(this.ref(),{...clear,[path]:reply});
        return;
      }
      this.version++;
      return this.publish(!member,clear);
    }
    async guest(kind,data){
      this.listen('onValue',this.ref('session'),snap=>{
        const info=snap.val();
        if(info?.id!==this.id) return this.hooks.closed(closed);
        this.online=info.online===true;
        this.hooks.network(this.online && this.connected);
      });
      const first=this.expect(kind==='join'?random(12):null);
      this.listen('onValue',this.ref('privateHands/'+this.uid),snap=>{
        const reply=snap.val();
        if(reply?.room!==this.id) return;
        const wait=this.waiter;
        const match=wait&&(wait.seq===null||wait.seq===reply.ack);
        if(!reply.view){
          if(match) wait.reject(reply.removed?expired():new Error(reply.error));
          if(reply.removed) this.hooks.closed(closed);
          return;
        }
        if(!this.view && !match) return;
        try{
          this.secret=reply.secret;
          this.view=readView(reply.view);
          this.version=reply.version;
          this.hooks.update(this.snapshot());
          if(match) reply.error ? wait.reject(new Error(reply.error)) : wait.resolve();
        }catch{wait?.reject(new Error('De spelgegevens zijn ongeldig.'));}
      });
      if(kind==='join') this.send({kind:'join',name:data.name}).catch(this.waiter.reject);
      await first;
    }
    expect(seq){
      const response=new Promise((resolve,reject)=>{this.waiter={seq,resolve,reject};});
      return limit(response,'De host reageert niet. Vraag de host om Slokkie te openen.',15000)
        .finally(()=>{this.waiter=null;});
    }
    send(content){
      return this.db.set(this.ref('session/players/'+this.uid),
        {name:'Speler',...content,uid:this.uid,room:this.id,seq:this.waiter?.seq||random(12)});
    }
    async action(action){
      if(!this.connected||!this.online) throw new Error('Wacht tot de host weer verbinding heeft.');
      if(this.isHost){
        await this.serial(async()=>{
          const extra={};
          if(action.kind==='remove'){
            const uid=Object.keys(this.members).find(k=>this.members[k].player===action.value);
            if(!uid)throw new Error('Deze speler zit niet meer in de kamer.');
            Game.leave(this.game,action.value);
            delete this.members[uid];
            extra['privateHands/'+uid]={room:this.id,removed:true};
          }else Game.act(this.game,this.game.host,action);
          this.version++;
          await this.publish(false,extra);
        });
      }else{
        const packet=await seal(this.secret,action);
        const ack=this.expect(random(12));
        this.send({kind:'action',...packet}).catch(this.waiter.reject);
        await ack;
      }
    }
    async terminate(){
      const cleanup={session:null};
      for(const uid of Object.keys(this.members))cleanup['privateHands/'+uid]=null;
      await this.db.update(this.ref(),cleanup);
      await this.db.onDisconnect(this.ref()).cancel();
      sessionStorage.removeItem('slokkieHost');
    }
    async leave(){
      if(this.isHost) await this.serial(()=>this.terminate());
      else if(this.online) await this.send({kind:'leave'});
      this.stop();
    }
  }
  return {open,validCode};
})();
