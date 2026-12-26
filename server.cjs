'use strict';
// Slokzi. Eén proces houdt de kamers alleen in het geheugen.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {networkInterfaces}=require('node:os');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'Slokzi');
const protocol='slokzi-3';
const roomLogic=require('./Slokzi/kamer.js');
const types={html:'text/html',css:'text/css',js:'application/javascript',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2',ttf:'font/ttf',txt:'text/plain',jpg:'image/jpeg'};
function check(ok,status=403,message='Geen toegang tot deze kamer.'){
  if(!ok)throw Object.assign(new Error(message),{status});
}
async function body(req,limit){
  let length=0;const chunks=[];
  for await(const part of req){length+=part.length;check(length<=limit,413,'Te groot bericht.');chunks.push(part);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
  catch{check(false,400,'Ongeldig bericht.');}
}
function createServer(plus=null){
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
      res.setHeader('X-Slokzi-Protocol',protocol);
      res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('X-Frame-Options','DENY');
      res.setHeader('Cache-Control','no-store');
      if(plus && await plus.handle(req,res,{rooms,expired,limit,send,body,check}))return;
      if(!pathname.startsWith('/api/')){
        check(method==='GET'||method==='HEAD',405);
        const file=pathname==='/'?'index.html':pathname.slice(1);
        const ext=path.extname(file).slice(1);
        const license=/^assets\/(nunito|fredoka|dompurify)\/LICENSE(-MPL)?$/.test(file);
        check(/^[\w.-]+(?:\/[\w.-]+)*$/.test(file)&&!file.includes('..')&&(license||Object.hasOwn(types,ext)),404,'Onbekend bestand.');
        const bytes=await fs.promises.readFile(path.join(root,file));
        res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
        res.writeHead(200,{'Content-Type':license?'text/plain; charset=utf-8':types[ext]+(ext.match(/html|css|js|txt/)?'; charset=utf-8':''),'Content-Length':bytes.length,'Cache-Control':plus?'private, no-store':'no-cache'});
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
        const account=plus?.host(req);
        check(!r,409,'Kamercode al in gebruik. Probeer het nog een keer.');
        check(rooms.size<250,503,'Alle kamers zijn bezet.');
        const room=roomLogic.create(uid,data);
        if(plus)room.account=account;
        rooms.set(code,room);
        return send(true);
      }
      if(route==='session/createdAt')limit('join'+ip,90,60000);
      if(!r&&method==='GET'&&(route==='session'||route==='kartRace/snapshot'))return send();
      check(r,404,'Kamer niet gevonden. Controleer de code en de verbinding.');
      if(plus && r.s.hostUid===uid && method!=='DELETE')check(plus.host(req)===r.account);
      if(method==='DELETE'&&!route&&r.s.hostUid===uid){rooms.delete(code);return send(true);}
      if(method==='PUT'&&data&&['session/players/'+uid,'session/spectators/'+uid].includes(route))limit('signup'+ip,90,60000);
      const result=roomLogic.request(r,uid,route,method,data,headers['x-room-version']);
      if(result.version)res.setHeader('X-Room-Version',result.version);
      return send(result.value,result.status);
    }catch(error){
      if(!res.headersSent)send({error:error.status?error.message:'Niet beschikbaar.'},error.status||(error.code==='ENOENT'?404:500));
    }
  });
  server.on('close',()=>{clearInterval(timer);plus?.close();});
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
    if(e.code==='EADDRINUSE'&&(lan||address==='127.0.0.1')){
      try{
        const existing=await fetch(url,{signal:AbortSignal.timeout(2500),redirect:'error'});
        const title=existing.ok?(await existing.text()).match(/<title>([^<]*)<\/title>/i)?.[1]:'';
        if(title?.startsWith('Slokzi – ')||(existing.headers.get('X-Slokkie-Protocol')==='slokkie-3'&&title?.startsWith('Slokkie – '))){
          if(existing.headers.get('X-Slokzi-Protocol')===protocol){
            console.log('Slokzi draait al op '+url);open();return;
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
    console.error(e.code==='EADDRINUSE'?'Deze poort is bezet. Controleer of Slokzi al open is op '+url:e.message);
    process.exitCode=1;
  });
  server.once('listening',()=>{
    console.log('Slokzi  •  '+url+'\nLaat dit venster open tijdens het spelen. Sluit af met Ctrl+C.');
    if(lan)console.log(address==='127.0.0.1'?'Geen privé-netwerk gevonden. Verbind eerst met wifi voor QR.':'Gebruik voor deze test dezelfde vertrouwde wifi op alle apparaten.');
    open();
  });
  server.listen(port,address);
}
