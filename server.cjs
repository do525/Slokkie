'use strict';
// Slokkie. Eén proces houdt de kamers alleen in het geheugen.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {networkInterfaces}=require('node:os');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'Slokkie');
const protocol='slokkie-3';
const timedGames=new Set(['verbodenWoord','thirtySeconds']);
const groupGames=new Set(['rangschik','wieSchreef','vraagMaarRaak',...timedGames]);
const games=new Set(['vierkant','bussen','kartRace','ganzenbord','krokodil','kingsen','paardenrace','truthOrDare',...groupGames]);
const fields=new Set('gameId startingGameId gameEpoch turnNumber turnIndex turnUid stageHtml actions actionReceipt fishState boardNotice playersSnapshot startedAt gameData privateWords'.split(' '));
const types={html:'text/html',css:'text/css',js:'application/javascript',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2',ttf:'font/ttf',txt:'text/plain',jpg:'image/jpeg'};
function check(ok,status=403,message='Geen toegang tot deze kamer.'){
  if(!ok)throw Object.assign(new Error(message),{status});
}
const validName=n=>typeof n==='string' && n.trim() && n.length<=16 && !/[<>"'&`\\\u0000-\u001f\u007f]/.test(n);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function profile(p,uid){
  check(p?.uid===uid&&validName(p.name),400,'Kies een geldige bijnaam.');
  const avatar=typeof p.avatar==='string' && /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f]{0,8}$/u.test(p.avatar)?p.avatar:'🦊';
  return {uid,name:p.name.trim(),avatar,joinedAt:Date.now()};
}
async function body(req,limit){
  let length=0;const chunks=[];
  for await(const part of req){length+=part.length;check(length<=limit,413,'Te groot bericht.');chunks.push(part);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
  catch{check(false,400,'Ongeldig bericht.');}
}
function createServer(){
  const rooms=new Map(), buckets=new Map();
  function limit(key,max,interval){
    const now=Date.now();
    let b=buckets.get(key);
    if(!b||now>=b.end){b={count:0,end:now+interval};buckets.set(key,b);}
    check(++b.count<=max,429,'Te veel aanvragen. Wacht even en probeer opnieuw.');
  }
  const expired=r=>Date.now()-r.seen>1800000||Date.now()-r.s.createdAt>43200000;
  const timer=setInterval(()=>{
    for(const [code,r] of rooms)if(expired(r))rooms.delete(code);
    for(const [key,b] of buckets)if(b.end<Date.now())buckets.delete(key);
  },30000).unref();
  const server=http.createServer(async(req,res)=>{
    const send=(v=null,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(v));};
    try{
      const {method,headers}=req;
      const pathname=new URL(req.url,'http://localhost').pathname;
      res.setHeader('X-Content-Type-Options','nosniff');
      res.setHeader('X-Slokkie-Protocol',protocol);
      res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('X-Frame-Options','DENY');
      res.setHeader('Cache-Control','no-store');
      if(!pathname.startsWith('/api/')){
        check(method==='GET'||method==='HEAD',405);
        const file=pathname==='/'?'index.html':pathname.slice(1);
        const ext=path.extname(file).slice(1);
        const license=/^assets\/(nunito|fredoka|dompurify)\/LICENSE(-MPL)?$/.test(file);
        check(/^[\w.-]+(?:\/[\w.-]+)*$/.test(file)&&!file.includes('..')&&(license||Object.hasOwn(types,ext)),404,'Onbekend bestand.');
        const bytes=await fs.promises.readFile(path.join(root,file));
        res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
        res.writeHead(200,{'Content-Type':license?'text/plain; charset=utf-8':types[ext]+(ext.match(/html|css|js|txt/)?'; charset=utf-8':''),'Content-Length':bytes.length,'Cache-Control':'no-cache'});
        return res.end(bytes);
      }
      const origin=headers.origin;
      if(origin){
        check(['capacitor://localhost','https://localhost','https://'+headers.host,'http://'+headers.host].includes(origin));
        res.setHeader('Access-Control-Allow-Origin',origin);
        res.setHeader('Vary','Origin');
        res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Room-Version');
        res.setHeader('Access-Control-Expose-Headers','X-Room-Version');
        res.setHeader('Access-Control-Allow-Methods','GET, PUT, PATCH, DELETE, OPTIONS');
      }
      if(method==='OPTIONS')return send(null,204);
      const ip=req.socket.remoteAddress;
      limit(ip,1800,1000);
      check(/^Bearer [a-f0-9]{64}$/.test(headers.authorization||''),401);
      const uid=createHash('sha256').update(headers.authorization).digest('hex').slice(0,32);
      if(pathname==='/api/me')return send({uid});
      const match=pathname.match(/^\/api\/rooms\/([A-Z0-9]{6})(?:\/([A-Za-z0-9/]+))?\.json$/);
      check(match,404,'Ongeldige kamercode.');
      const [,code,route='']=match;
      const create=route==='session'&&method==='PUT';
      const data=['PATCH','PUT'].includes(method)?await body(req,route==='session'?500000:route==='kartRace'||route==='kartRace/snapshot'?160000:16384):null;
      let r=rooms.get(code);
      if(r&&expired(r)){rooms.delete(code);r=null;}
      if(create){
        limit('start'+ip,40,60000);
        check(!r,409,'Kamercode al in gebruik. Probeer het nog een keer.');
        check(rooms.size<250,503,'Alle kamers zijn bezet.');
        check(data?.hostUid===uid&&validName(data.roomMode?.hostName));
        const active=!!data.roomMode.hostParticipates;
        const language=['nl','en','de','fr','es'].includes(data.roomMode.language)?data.roomMode.language:'nl';
        const s={createdAt:Date.now(),hostUid:uid,hostId:uid,roomMode:{hostName:data.roomMode.hostName,hostParticipates:active,language},
          players:active?{[uid]:profile(data.players?.[uid],uid)}:{},spectators:{},removedMembers:{},actions:{},turnIndex:0,turnNumber:0,gameEpoch:0,turnUid:active?uid:null};
        rooms.set(code,{s,seen:Date.now(),version:1,race:{inputs:{}}});
        return send(true);
      }
      if(route==='session/createdAt')limit('join'+ip,90,60000);
      if(!r&&method==='GET'&&(route==='session'||route==='kartRace/snapshot'))return send();
      check(r,404,'Kamer niet gevonden. Controleer de code en de verbinding.');
      const s=r.s,host=s.hostUid===uid,member=host||s.players[uid]||s.spectators[uid];
      if(host)r.seen=Date.now();
      if(method==='GET'&&route==='session/removedMembers/'+uid)return send(!!s.removedMembers[uid]);
      check(!s.removedMembers[uid],403,'Je bent uit de kamer verwijderd.');
      if(method==='GET'&&route==='session/createdAt')return send(s.createdAt);
      if(method==='DELETE'&&!route&&host){rooms.delete(code);return send(true);}
      if(method==='GET'&&route==='session'){
        check(member);
        const version=String(r.version);
        res.setHeader('X-Room-Version',version);
        if(headers['x-room-version']===version)return send(null,204);
        // De spelleider telt de stemmen. Geef andere spelers alleen de openbare stand.
        const {actions,privateWords,...shared}=s;
        if(host)shared.actions=actions;
        if(timedGames.has(s.gameId)&&s.gameData?.running){
          shared.timeLeft=Math.max(0,r.deadline-Date.now());
          if(s.turnUid===uid&&s.players[uid]&&shared.timeLeft>0)shared.privateWords=privateWords;
        }
        return send(shared);
      }
      if(method==='PATCH'&&route==='session'){
        check(host&&object(data));
        const changes=Object.entries(data);
        for(const [key,value] of changes){
          const remove=key.match(/^(players|spectators|quizVotes|removedMembers)\/([a-f0-9]{32})$/);
          if(remove){check(remove[2]!==uid&&(remove[1]==='removedMembers'?Number.isFinite(value):value===null));continue;}
          check(fields.has(key));
          if(key==='actions')check(value===null);
          if(key==='gameData'&&value!==null){
            check(object(value)&&groupGames.has(value.id)&&value.id===(data.gameId||s.gameId));
            check(Number.isSafeInteger(value.rev)&&value.epoch===(data.gameEpoch??s.gameEpoch));
          }
          if(key==='privateWords'&&value!==null){
            const game=data.gameId||s.gameId;
            const size=game==='verbodenWoord'&&(data.gameData||s.gameData)?.difficulty==='normaal'?2:5;
            check(timedGames.has(game)&&Array.isArray(value)&&value.length===size&&value.every(w=>typeof w==='string'&&w.length<=160));
          }
          if(key==='gameId'||key==='startingGameId')check(value===null||games.has(value));
          if(key==='stageHtml')check(value===null||typeof value==='string');
          if(key==='playersSnapshot')check(Array.isArray(value)&&value.length<=32&&value.every(p=>validName(p?.name)));
        }
        for(const [key,value] of changes){
          if(key.includes('/')){
            const [group,id]=key.split('/');
            if(group==='removedMembers'){s.removedMembers[id]=Date.now();delete s.actions[id];delete r.race.inputs[id];}
            else if(s[group])delete s[group][id];
          }else if(key==='actions')s.actions={};
          else s[key]=value;
        }
        if(data.gameId===null){
          r.race={inputs:{}};
          delete s.gameData;delete s.privateWords;
        }
        if(Object.hasOwn(data,'gameData')){
          s.actions={};
          r.deadline=Date.now()+Math.max(0,Math.min(60000,Number(s.gameData?.remaining)||0));
        }
      }else if(method==='PUT'&&['session/players/'+uid,'session/spectators/'+uid].includes(route)){
        check(!host);
        const group=route.split('/')[1];
        if(data===null){
          delete s[group][uid];delete s.actions[uid];delete r.race.inputs[uid];
        }else{
          limit('signup'+ip,90,60000);
          const p=profile(data,uid);
          check(group!=='players'||(!s.gameId&&!s.startingGameId),409,'Het spel is al begonnen. Kijk mee of wacht tot de volgende ronde.');
          const everyone=[...Object.values(s.players),...Object.values(s.spectators)];
          check(everyone.length<32,409,'Kamer vol.');
          check(!everyone.some(x=>x.uid!==uid&&x.name.toLowerCase()===p.name.toLowerCase())&&p.name.toLowerCase()!==s.roomMode.hostName.toLowerCase(),409,'Deze naam is al gekozen.');
          check(!member,409,'Je bent al verbonden.');
          s[group][uid]=p;
        }
      }else if(method==='PUT'&&route==='session/actions/'+uid){
        check(s.players[uid]&&s.gameId&&s.turnUid===uid&&data?.playerId===uid&&data.turnNumber===s.turnNumber&&Number.isFinite(data.ts));
        if(groupGames.has(s.gameId))check(data.type==='groep'&&data.rev===s.gameData?.rev&&data.epoch===s.gameEpoch&&typeof data.op==='string');
        s.actions[uid]={...data,name:s.players[uid].name};
      }else if(method==='DELETE'&&host&&/^session\/actions\/[a-f0-9]{32}$/.test(route)){
        delete s.actions[route.split('/')[2]];
      }else if(method==='PUT'&&host&&/^session\/(actionReceipt|boardNotice|fishState)$/.test(route)){
        s[route.split('/')[1]]=data;
      }else if(/^kartRace(\/|$)/.test(route)){
        check(member);
        // De laatste aanvraag van een rijder kan na het eindsignaal aankomen.
        if(s.gameId!=='kartRace'&&s.startingGameId!=='kartRace')return send();
        if(method==='GET'&&route==='kartRace/snapshot')return send(r.race.snapshot);
        if(method==='GET'&&route==='kartRace/inputs'&&host)return send(r.race.inputs);
        check(method==='PUT'&&object(data));
        if(host&&route==='kartRace')r.race={snapshot:data.snapshot,inputs:{}};
        else if(host&&route==='kartRace/snapshot')r.race.snapshot=data;
        else if(s.players[uid]&&route==='kartRace/inputs/'+uid)r.race.inputs[uid]=data;
        else check(false);
        return send(true);
      }else check(false);
      r.version++;return send(true);
    }catch(error){
      if(!res.headersSent)send({error:error.status?error.message:'Niet beschikbaar.'},error.status||(error.code==='ENOENT'?404:500));
    }
  });
  server.on('close',()=>clearInterval(timer));
  return server;
}
module.exports={createServer};
if(require.main===module){
  const lan=process.argv.includes('--lan');
  const ips=Object.entries(networkInterfaces()).sort(([a],[b])=>Number(/wi-?fi|wlan/i.test(b))-Number(/wi-?fi|wlan/i.test(a)))
    .flatMap(([,nets])=>nets).filter(i=>i.family==='IPv4'&&!i.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address));
  const address=process.env.HOST||(lan&&ips[0]?.address)||'127.0.0.1';
  let port=Number(process.env.PORT||8787);
  let url=`http://${address}:${port}/`;
  const server=createServer();
  const open=()=>{if(process.argv.includes('--open')&&process.platform==='win32')require('node:child_process').execFile('explorer.exe',[url]);};
  server.on('error',async e=>{
    if(e.code==='EADDRINUSE'&&lan){
      try{
        const existing=await fetch(url,{signal:AbortSignal.timeout(2500),redirect:'error'});
        if(existing.ok&&(await existing.text()).includes('<title>Slokkie – ')){
          if(existing.headers.get('X-Slokkie-Protocol')===protocol){
            console.log('Slokkie draait al op '+url);open();return;
          }
          // Een oudere kamerserver mag zijn lopende partijen afmaken.
          if(!process.env.PORT&&port===8787){
            port=8788;
            url=`http://${address}:${port}/`;
            console.log('Er draait nog een oudere versie. Gebruik voor de nieuwe spellen dit adres.');
            server.listen(port,address);return;
          }
        }
      }catch{}
    }
    console.error(e.code==='EADDRINUSE'?'Deze poort is bezet. Controleer of Slokkie al open is op '+url:e.message);
    process.exitCode=1;
  });
  server.once('listening',()=>{
    console.log('Slokkie  •  '+url+'\nLaat dit venster open tijdens het spelen. Sluit af met Ctrl+C.');
    if(lan)console.log(address==='127.0.0.1'?'Geen privé-netwerk gevonden. Verbind eerst met wifi voor QR.':'Gebruik voor deze test dezelfde vertrouwde wifi op alle apparaten.');
    open();
  });
  server.listen(port,address);
}
