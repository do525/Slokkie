const {createServer}=require('../server.cjs'),{randomBytes}=require('node:crypto'),assert=require('node:assert/strict');
const host=randomBytes(32).toString('hex'),guest=randomBytes(32).toString('hex'),outsider=randomBytes(32).toString('hex');
const server=createServer();
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port;
 const room='/api/rooms/ABCD57';
 async function api(token,method,path,data,expected=200,origin='capacitor://localhost'){
   const r=await fetch(base+path,{method,headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)});
   assert.equal(r.status,expected,method+' '+path+' '+r.status);
   if(expected===200)assert.equal(r.headers.get('access-control-allow-origin'),origin);
   return r.json();
 }
 try{
   const {uid}=await api(host,'GET','/api/me'),{uid:g}=await api(guest,'GET','/api/me',undefined,200,'https://localhost');
   const session=room+'/session.json',guestPath=room+'/session/players/'+g+'.json';
   const profile={uid:g,name:'Gast',avatar:'🦊'};
   const newRoom={hostUid:uid,roomMode:{hostName:'Tess',hostParticipates:true},players:{[uid]:{uid,name:'Tess',avatar:'🦁'}}};
   await api(host,'PUT',session,newRoom);
   await api(guest,'PUT',session,newRoom,409);
   await api(outsider,'GET',session,undefined,403);
   await api(guest,'PUT',guestPath,{...profile,name:'<bad>'},400);
   await api(guest,'PUT',guestPath,profile);
   await api(guest,'GET',session);
   await api(guest,'PATCH',session,{turnUid:g},403);
   await api(host,'PATCH',session,{gameId:'ander'},403);
   await api(host,'PATCH',session,{gameId:'vraagMaarRaak',gameData:{id:'vraagMaarRaak',rev:1,epoch:0}});
   const action={turnNumber:0,playerId:g,ts:123,type:'groep',op:'next',rev:1,epoch:0};
   await api(guest,'PUT',room+'/session/actions/'+g+'.json',action,403);
   await api(host,'PATCH',session,{turnUid:g});
   await api(guest,'PUT',room+'/session/actions/'+g+'.json',{...action,rev:0},403);
   await api(guest,'PUT',room+'/session/actions/'+g+'.json',action);
   await api(host,'PATCH',session,{gameId:'verbodenWoord',gameData:{id:'verbodenWoord',rev:2,epoch:0,running:true,difficulty:'normaal',remaining:50000},privateWords:['Fiets','Trappers']});
   assert.deepEqual((await api(guest,'GET',session)).privateWords,['Fiets','Trappers']);
   assert.equal((await api(host,'GET',session)).privateWords,undefined);
   await api(host,'PATCH',session,{privateWords:['Test']},403);
   await api(guest,'DELETE',room+'.json',undefined,403);
   await api(host,'PATCH',session,{['players/'+g]:null,['removedMembers/'+g]:Date.now()});
   await api(guest,'GET',session,undefined,403);
   await api(guest,'PUT',guestPath,profile,403);
   await api(host,'GET',session,undefined,403,'https://example.com');
   await api(host,'DELETE',room+'.json');
   assert.equal(await api(guest,'GET',session),null);
   assert.equal((await fetch(base+'/server.cjs')).status,404);
   console.log('Toegang, kamereigendom, namen, beurten, verwijdering en afsluiting gecontroleerd.');
 }catch(e){console.error(e.message);process.exitCode=1;}finally{server.close();}
});
