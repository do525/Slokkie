// Dezelfde spelregels voor de Node-server en de spelleider op GitHub Pages.
const SlokziRoom = (()=>{
  const timedGames=new Set(['verbodenWoord','thirtySeconds']);
  const groupGames=new Set(['rangschik','wieSchreef','vraagMaarRaak',...timedGames]);
  const games=new Set(['vierkant','bussen','kartRace','ganzenbord','krokodil','kingsen','paardenrace','truthOrDare',...groupGames]);
  const fields=new Set('gameId startingGameId gameEpoch turnNumber turnIndex turnUid stageHtml actions actionReceipt fishState boardNotice playersSnapshot startedAt gameData privateWords'.split(' '));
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
  function create(uid,data){
    check(data?.hostUid===uid&&validName(data.roomMode?.hostName));
    const active=!!data.roomMode.hostParticipates;
    const language=['nl','en','de','fr','es'].includes(data.roomMode.language)?data.roomMode.language:'nl';
    const s={createdAt:Date.now(),hostUid:uid,hostId:uid,roomMode:{hostName:data.roomMode.hostName,hostParticipates:active,language},
      players:active?{[uid]:profile(data.players?.[uid],uid)}:{},spectators:{},removedMembers:{},actions:{},turnIndex:0,turnNumber:0,gameEpoch:0,turnUid:active?uid:null};
    return {s,seen:Date.now(),version:1,race:{inputs:{}}};
  }
  function request(r,uid,route,method,data,knownVersion){
    const send=(value=null,status=200,version)=>({value,status,version});
    const s=r.s,host=s.hostUid===uid,member=host||s.players[uid]||s.spectators[uid];
    if(host)r.seen=Date.now();
    if(method==='GET'&&route==='session/removedMembers/'+uid)return send(!!s.removedMembers[uid]);
    check(!s.removedMembers[uid],403,'Je bent uit de kamer verwijderd.');
    if(method==='GET'&&route==='session/createdAt')return send(s.createdAt);
    if(method==='GET'&&route==='session'){
      check(member);
      const version=String(r.version);

      if(knownVersion===version)return send(null,204,version);
      // De spelleider telt de stemmen. Geef andere spelers alleen de openbare stand.
      const {actions,privateWords,...shared}=s;
      if(host)shared.actions=actions;
      if(timedGames.has(s.gameId)&&s.gameData?.running){
        shared.timeLeft=Math.max(0,r.deadline-Date.now());
        if(s.turnUid===uid&&s.players[uid]&&shared.timeLeft>0)shared.privateWords=privateWords;
      }
      return send(shared,200,version);
    }
    if(method==='PATCH'&&route==='session'){
      check(host&&object(data));
      const changes=Object.entries(data);
      for(const [key,value] of changes){
        const remove=key.match(/^(players|spectators|quizVotes|removedMembers)\/([A-Za-z0-9_-]{20,128})$/);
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
    }else if(method==='DELETE'&&host&&/^session\/actions\/[A-Za-z0-9_-]{20,128}$/.test(route)){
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
  }
  return {create,request};
})();
if(typeof module!=='undefined' && module.exports)module.exports=SlokziRoom;
