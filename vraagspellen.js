function renderTruthOrDare() {
  const pool=DATA_POOLS.truthOrDare;
  const truths = pool.filter(x => x && x.type === 'TRUTH');
  const dares = pool.filter(x => x && x.type === 'DARE');
  let activeChoice = null; // null = moet nog kiezen tussen TRUTH of DARE
  let currentCard = null;

  function pickByType(chosenType) {
    const subPool = chosenType === 'TRUTH'
      ? (truths.length ? truths : [{ type: 'TRUTH', text: slText("Wat is het stoutste appje dat je ooit hebt gestuurd?") }])
      : (dares.length ? dares : [{ type: 'DARE', text: slText("Geef de persoon links van je een compliment van 10 seconden!") }]);

    const poolKey = 'tod_' + chosenType;
    return drawUnique(poolKey, subPool);
  }

  window.chooseTodType = (chosenType) => {
    if (activeChoice || !['TRUTH','DARE'].includes(chosenType)) return;
    activeChoice = chosenType;
    currentCard = pickByType(chosenType);
    if (!currentCard) return endQuestionGame();
    playTone(chosenType === 'TRUTH' ? 660 : 760, 'triangle', 0.12);
    render();
  };

  window.todCompleted = () => {
    shareSip();
    nextTurn();
    activeChoice = null;
    currentCard = null;
    render();
  };
  window.todForfeit = () => {
    showToast(slText("Gepast. Volgende speler!"));
    nextTurn();
    activeChoice = null;
    currentCard = null;
    render();
  };

  function render() {
    const p = currentPlayer();

    if (!activeChoice || !currentCard) {
      document.getElementById('game-stage').innerHTML = `
        ${headerPillHtml()}
        <div class="prompt-card" style="gap:16px;">
          <div class="sp-prompt-art">${window.Spotlight?.enabled()?Spotlight.art('truthOrDare'):'🎭'}</div>
          <div class="prompt-category" style="color:var(--neon-yellow);">${slHtml("MAAK JE KEUZE")}</div>
          <div class="prompt-text" style="font-size:1.5rem;">${slHtml("{0} {1}, kies je voor Truth of Dare?",p.avatar,p.name)}</div>
          <p style="font-size:0.9rem;color:var(--text-muted);">${slHtml("Kies een vraag of een opdracht. Je mag altijd passen.")}</p>
          <div class="btn-row" style="margin-top:6px;">
            <button
              onclick="chooseTodType('TRUTH')"
              style="padding:18px 12px;border-radius:18px;border:2px solid #00f5d4;background:rgba(0,245,212,0.16);color:#00f5d4;font-family:'Fredoka',sans-serif;font-size:1.25rem;font-weight:700;cursor:pointer;box-shadow:0 0 20px rgba(0,245,212,0.22);"
            >
              ${slHtml("🤔 TRUTH")}
            </button>
            <button
              onclick="chooseTodType('DARE')"
              style="padding:18px 12px;border-radius:18px;border:2px solid #ff2a85;background:rgba(255,42,133,0.18);color:#ff70ad;font-family:'Fredoka',sans-serif;font-size:1.25rem;font-weight:700;cursor:pointer;box-shadow:0 0 20px rgba(255,42,133,0.25);"
            >
              ${slHtml("🔥 DARE")}
            </button>
          </div>
        </div>
      `;
      return;
    }

    const col = activeChoice === 'TRUTH' ? '#00f5d4' : '#ff2a85';
    const doneLabel=slText("Voltooid · deel 1 slok uit");
    const skipLabel=slText("Passen");

    document.getElementById('game-stage').innerHTML = `
      ${headerPillHtml()}
      <div class="prompt-card" style="border-color:${col}66;gap:10px;">
        <div class="prompt-category" style="color:${col};font-size:0.9rem;">${activeChoice === 'TRUTH' ? slText("🤔 TRUTH") : slText("🔥 DARE")}</div>
        <div class="prompt-text">${partyText(currentCard.text)}</div>
      </div>
      <div class="btn-row">
        <button class="sub-btn" style="border-color:rgba(255,42,133,0.5);color:#ff85b8;" onclick="todForfeit()">${skipLabel}</button>
        <button class="primary-btn green" onclick="todCompleted()">${doneLabel}</button>
      </div>
    `;
  }

  render();
}

// Bij doorgeven is de volgende beurt afgedekt. In een kamer tekent iedere telefoon
// zijn eigen scherm. Alleen de spelleider telt de stemmen en verzamelt de antwoorden.
window.Festival=(()=>{
  const games=new Map(), stage=()=>document.getElementById('game-stage');
  const room=()=>Boolean(window.roomEngine?.connected && window.liveRoom?.code);
  const host=()=>!room()||window.roomSession.isHost;
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
  const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const range=n=>Array.from({length:n},(_,i)=>i);
  const btn=(label,op,value='',style='',off=false)=>`<button type="button" class="fp-btn ${style}" data-op="${op}" data-v="${esc(value)}" ${off?'disabled':''}>${label}</button>`;
  const name=i=>esc(state.players[i]?.name||`${slText("Speler")} `+(i+1));
  function finish(data,winners,title,detail=''){
    const unique=[...new Set(winners)];
    data.result={winners:unique,title,detail};
    if(unique.length)Playfield.celebrate();
    data.cover=false;
  }
  const register=(id,game)=>games.set(id,game);
  const has=id=>games.has(id);
  const person=i=>esc(state.players[i]?.avatar)+' '+name(i);
  const live=()=>d&&state.currentGameId===d.id&&document.getElementById('game-screen').classList.contains('active');
  let d=null,secrets={},temp={},busy=false,failed=false,clock=null,until=0;
  const ownsTurn=()=>!room()||state.players[d.turn]?.uid===window.roomEngine.authUid;
  const canAct=()=>live()&&!busy&&!failed&&!d.result&&ownsTurn()&&(!d.cover||room()||temp.shown);
  function cleanup(){clearInterval(clock);clock=null;}
  function leave(){
    cleanup();
    d=null;secrets={};temp={};busy=failed=false;until=0;
  }
  function setup(id,rev,round,turn=0){
    leave();
    d={id,rev,round,turn,n:state.players.length,epoch:window.roomEngine?.gameEpoch||0};
    games.get(id).init(d,secrets);
    state.turnIndex=d.turn;
  }
  function start(id){setup(id,0,1);render();}
  function snapshot(){
    if(!live()||!host())return {gameData:null,privateWords:null};
    const timed=Boolean(d.running);
    return {
      gameData:timed?{...d,remaining:Math.max(0,until-Date.now())}:d,
      privateWords:timed?secrets.words:null
    };
  }
  function receive(session){
    const next=session.gameData;
    if(host()||!next||!has(next.id)||next.id!==state.currentGameId||next.epoch!==session.gameEpoch)return;
    if(d?.id===next.id&&next.epoch===d.epoch&&next.rev<=d.rev)return;
    cleanup();
    d=next;temp={};busy=failed=false;state.turnIndex=d.turn;
    secrets={words:session.privateWords};
    if(d.running)until=Date.now()+Math.max(0,Math.min(60000,session.timeLeft||0));
    render();
  }
  async function publish(){
    if(!live())return;
    const same=temp.shown&&state.turnIndex===d.turn;
    state.turnIndex=d.turn;
    temp={shown:same};failed=false;
    if(!room())return render();
    const round=d;
    busy=true;render();
    try{await roomEngine.publishTurn();}
    catch{if(d===round)failed=true;}
    finally{if(d===round){busy=false;render();}}
  }
  function advance(op,v){
    if(!live()||!host()||d.result||busy||failed)return;
    if(!games.get(d.id).play(d,secrets,op,v))return;
    d.rev++;publish();
  }
  function remote(action){
    if(!live()||action?.type!=='groep'||action.rev!==d.rev||action.epoch!==d.epoch||action.op==='timeout')return;
    advance(action.op,action.value);
  }
  function act(op,value){
    if(!canAct())return;
    if(host())return advance(op,value);
    roomEngine.submitAction({type:'groep',op,value,rev:d.rev,epoch:d.epoch}).catch(()=>showToast(slText("Verzenden mislukt. Probeer het nog eens.")));
  }
  function canEndCards(){
    return live()&&host()&&d.id==='vraagMaarRaak'&&!d.voting&&!d.result&&!busy&&!failed;
  }
  function endCards(){
    if(!canEndCards())return;
    finish(d,[],slText("Ronde klaar!"),d.round===1?slText("1 kaart gespeeld."):d.round+` ${slText("kaarten gespeeld.")}`);
    d.rev++;publish();
  }
  function again(){
    if(!live()||!host()||!d.result||busy)return;
    if(d.exhausted)resetQuestionSession();
    const turn=d.voting||d.id==='verbodenWoord'?(d.turn+1)%d.n:0;
    const round=d.exhausted||(d.id==='vraagMaarRaak'&&!d.voting)?1:d.round+1;
    setup(d.id,d.rev+1,round,turn);
    return publish();
  }
  function showResult(game,category){
    const {title,detail,winners}=d.result;
    const headline=Uitslag.winners(winners.map(i=>state.players[i]))||GAMES.find(g=>g.id===d.id).title;
    stage().replaceChildren();
    Uitslag.show({
      title,headline,detail,guest:!host(),again,
      color:category?.color,retryLabel:d.voting?slText("Volgende kaart"):slText("Opnieuw spelen"),
      hint:winners.length?(winners.length===1?slText("De winnaar mag 1 slok uitdelen."):slText("Jullie mogen elk 1 slok uitdelen.")):null,
      ...game.result?.(d)
    });
  }
  function render(){
    if(!live())return;
    cleanup();
    const game=games.get(d.id), can=canAct(), actor=ownsTurn(), container=stage();
    const p=can?secrets:{};
    const category=d.category&&VMR_CATEGORIES.find(c=>c.id===d.category);
    if(d.result&&!failed){
      if(!busy)showResult(game,category);
      return;
    }
    if(game.card&&category&&!d.voting&&!failed){
      container.innerHTML=game.card(d,can,category);
      for(const button of container.querySelectorAll('button[data-op]')){
        button.disabled=!can;
        button.onclick=()=>act(button.dataset.op);
      }
      return;
    }
    const hidden=d.cover&&!can;
    const wait=busy?slText("Even wachten…"):!actor?`${slText("Wacht op")} `+name(d.turn):slText("Beurt ophalen…");
    let body;
    if(failed)body=`<h2>${slHtml("Delen is niet gelukt")}</h2>${btn(slText("Opnieuw proberen"),'retry','','main')}`;
    
    else if(hidden){
      body=`<div class="fp-lock">${d.running?'<div class="fp-sprint"><time>60s</time></div>':''}${Spotlight.art(d.id)}<h2>${person(d.turn)}</h2>${room()?`<p>${wait}</p>`:`<p>${slHtml("Geef het scherm aan {0}.",name(d.turn))}</p>${btn(slText("Toon mijn beurt"),'show','','main')}`}</div>`;
    }else{
      body=game.view(d,can?p:{},temp,can);
    }
    container.innerHTML=`<div class="fp" data-pack="${d.id}">
      <header><span>${person(d.turn)}</span><b>${esc(d.label||`${slText("Ronde")} `+d.round)}</b></header>
      <section class="fp-panel">${body}</section>
      ${!hidden&&!can&&!d.result&&!failed?`<div class="fp-note" role="status">${wait}</div>`:''}</div>`;
    const root=container.firstElementChild;
    if(category)root.style.setProperty('--vmr-color',category.color);
    root.onclick=e=>{
      const b=e.target.closest('button[data-op]');
      if(!b||b.disabled)return;
      const {op,v}=b.dataset;
      if(op==='show'&&!room()){temp.shown=true;return render();}
      if(op==='retry'&&host())return publish();
      if(!canAct())return;
      if(game.local?.(d,p,temp,op,v,root))return;
      act(op,v);
    };
    const input=root.querySelector('.fp-input');
    if(input)input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();root.querySelector('[data-op=write]')?.click();}
    };
    if(d.running&&!failed)runClock(root);
    if(!hidden&&!failed){
      if(!can)root.querySelectorAll('button[data-op],input,textarea,select').forEach(el=>el.disabled=true);
    }
  }

  // De klok van de spelleider loopt ook tijdens het doorgeven van de telefoon.
  function runClock(root){
    const time=root.querySelector('time');
    if(!time)return;
    let previous;
    const tick=()=>{
      if(!live()||!d.running)return cleanup();
      const left=Math.max(0,Math.ceil((until-Date.now())/1000));
      if(left!==previous){
        time.textContent=left+'s';
        time.classList.toggle('urgent',left<=10);
        if(previous!=null&&left>0&&left<=10&&ownsTurn())playTone(780,'sine',0.04,0.06);
        previous=left;
      }
      if(!left&&!busy){
        cleanup();
        if(host())advance('timeout');
        else for(const b of root.querySelectorAll('button'))b.disabled=true;
      }
    };
    clock=setInterval(tick,160);tick();
  }

  register('verbodenWoord',{
    init(data){
      data.difficulty=state.verbodenDiff;
      data.label=data.difficulty==='extreem'?slText("Extreem"):slText("Normaal");
      data.running=false;
    },
    result:data=>data.exhausted?{}:{headline:Uitslag.person(state.players[data.turn])},
    view(data,p,t,can){
      const extreme=data.difficulty==='extreem';
      if(!data.running){
        return `<div class="fp-sprint">${Spotlight.art(data.id)}</div>
          <h2>${can?slText("Klaar om te omschrijven?"):name(data.turn)+` ${slText("begint")}`}</h2>
          <p>${slHtml("{0}. De klok loopt 60 seconden door, ook als je de beurt doorgeeft.",extreme?slText("Vier verboden woorden"):slText("Eén verboden woord"))}</p>
          ${can?btn(slText("Toon woord en start"),'open','','main'):''}`;
      }
      const timer='<div class="fp-sprint"><time>60s</time></div>';
      if(!can||!p.words)return timer+`<div class="fp-sprint">${Spotlight.art(data.id)}</div><h2>${slHtml("Raad het woord!")}</h2><p>${slHtml("{0} geeft de hints.",person(data.turn))}</p>`;
      const [word,...forbidden]=p.words;
      return `${timer}<div class="vw-card">
        <h3>${slHtml("Omschrijf")}</h3><h2 class="vw-word">${esc(word)}</h2>
        <div class="vw-forbidden"><h3>${slHtml("Niet zeggen")}</h3>
          ${forbidden.map(w=>`<span>${esc(w)}</span>`).join('')}
        </div></div>
        <div class="fp-options">${btn(slText("Passen"),'pass')}${btn(slText("Geraden! →"),'guessed','','main')}</div>`;
    },
    play(data,s,op){
      if(data.running&&Date.now()>=until)op='timeout';
      if(!data.running){
        if(op!=='open')return;
        data.running=true;
        until=Date.now()+60000;
      }else if(op==='timeout'){
        data.running=false;
        s.words=null;
        playAlarmBellSound();
        finish(data,[],slText("Tijd om!"),slText("Je was aan de beurt. Neem 1 slok of pas."));
        return true;
      }else if(op==='guessed'||op==='pass'){
        data.turn=(data.turn+1)%data.n;
        data.cover=!room();
      }else return;
      const card=drawUnique('verbodenWoord',DATA_POOLS.verbodenWoord);
      if(!card){
        data.running=false;
        s.words=null;
        data.exhausted=true;
        finish(data,[],slText("Stapel op!"),slText("Alle woorden zijn gespeeld."));
        return true;
      }
      s.words=card.slice(0,data.difficulty==='extreem'?5:2);
      playTone(680,'triangle',0.12);
      return true;
    }
  });

  register('thirtySeconds',{
    init(data){data.running=false;data.checked=[false,false,false,false,false];data.sprints=[];},
    result(data){
      if(!data.sprints.length)return {};
      const correct=data.sprints.reduce((total,s)=>total+s.correct,0);
      return {
        headline:correct+` ${slText("van")} `+(data.sprints.length*5)+` ${slText("goed")}`,
        rows:data.sprints.map(s=>({label:Uitslag.person(state.players[s.player]),value:s.correct+` ${slText("van 5 goed")}`})),
        hint:correct?slText("Wie minstens één begrip goed had, mag 1 slok uitdelen."):null
      };
    },
    view(data,p,t,can){
      const count=data.checked.filter(Boolean).length;
      if(!data.running){
        const prev=data.previous;
        const feedback=prev?`<p class="sprint-feedback">${slHtml("{0} · {1} van 5 goed{2}",person(prev.player),Number(prev.correct),prev.correct>0?` ${slText("· 1 slok uitdelen")}`:'')}</p>`:'';
        return `<div class="fp-sprint">${Spotlight.art(data.id)}</div>${feedback}
          <h2>${can?slText("Klaar voor de sprint?"):name(data.turn)+` ${slText("gaat omschrijven")}`}</h2>
          <p>${can?slText("Houd de woorden voor jezelf. Je hebt 60 seconden om vijf begrippen te omschrijven. Tik elk goed antwoord aan."):slText("Raad zo veel mogelijk woorden in 60 seconden.")}</p>
          ${can?btn(slText("Toon de vijf begrippen"),'open','','main'):''}`;
      }
      const words=p.words||[];
      return `<div class="fp-sprint"><time>60s</time>
        <div class="thirty-list">${data.checked.map((checked,i)=>`
          <button type="button" class="thirty-item ${checked?'checked':''}" data-op="check" data-v="${i}" aria-pressed="${checked}">
            <span>${can?esc(words[i]):`${slText("Begrip")} `+(i+1)}</span><span>${checked?'✅':'⬜'}</span>
          </button>`).join('')}</div></div>
        ${can?btn(`${slText("Afronden ·")} `+count+` ${slText("goed")}`,'finish','','main'):`<p>${slHtml("{0} van 5 goed geraden",count)}</p>`}`;
    },
    play(data,s,op,v){
      if(!data.running){
        if(op!=='open')return;
        const words=drawUnique('thirtySeconds',DATA_POOLS.thirtySeconds);
        if(!words){data.exhausted=true;finish(data,[],slText("Stapel op!"),slText("Alle kaarten zijn gespeeld."));return true;}
        s.words=words;
        until=Date.now()+60000;data.running=true;
        playTone(680,'triangle',0.12);
        return true;
      }
      if(Date.now()>=until)op='timeout';
      if(op==='check'&&Number.isInteger(+v)&&+v>=0&&+v<5){
        data.checked[+v]=!data.checked[+v];playTone(620,'sine',0.08);return true;
      }
      if(op!=='finish'&&op!=='timeout')return;
      if(op==='timeout')playAlarmBellSound();
      data.previous={player:data.turn,correct:data.checked.filter(Boolean).length};
      data.sprints.push(data.previous);
      data.turn=(data.turn+1)%data.n;
      data.running=false;data.checked.fill(false);s.words=null;
      if(!data.turn)finish(data,[],op==='timeout'?slText("Tijd om!"):slText("Sprint klaar!"));
      return true;
    }
  });
  const needsGroup=id=>games.has(id)&&!games.get(id).solo;
  return {register,has,needsGroup,active:()=>!!d,start,leave,receive,snapshot,remote,btn,esc,person,range,shuffle,finish,render,act,canEndCards,endCards};
})();
(() => {
  const {register,btn,esc,person,range,shuffle,finish,render,act}=Festival;
  const lists={
    rangschik:slText("Wie overleeft het langst in de jungle?|Wie vertelt de beste grappen?|Wie pakt de grootste koffer voor één nachtje weg?|Wie kent de meeste songteksten?|Wie kan het beste een verrassing geheimhouden?|Wie heeft het meeste geluk?|Wie is de grootste nachtbraker?|Wie maakt de lekkerste snacks?|Wie raakt het snelst verdwaald?|Wie is het meest competitief?|Wie kan het beste onderhandelen?|Wie zou de beste burgemeester zijn?"),
    wieSchreef:slText("Wat is je vreemdste gewoonte?|Welke bijnaam zou je jezelf geven?|Wat koop je als eerste na het winnen van de loterij?|Wat is je meest nutteloze talent?|Hoe zou jouw autobiografie heten?|Waar zou je vannacht naartoe willen vliegen?|Wat zou je willen kunnen zonder te oefenen?|Waar kun je onverwacht boos om worden?|Wat is je ultieme troosteten?|Welk liedje zing je hard mee onder de douche?|Wat wilde je vroeger worden?|Wat zou jij meenemen naar een onbewoond eiland?"),
  };
  SlokziLang.labels(lists);
  const pools={};
  window.addEventListener("sl-language",()=>{for(const key of Object.keys(pools))delete pools[key];});
  function prompt(id){
    const list = pools[id] ??= lists[id].split('|');
    // Deze korte stapels lopen door na de laatste stemronde.
    if (!hasUnusedQuestion(id, list)) resetQuestionSession();
    return drawUnique(id, list);
  }
  const clean=(v,n=130)=>typeof v==='string'?v.trim().slice(0,n):'';
  const field=(hint,n=130)=>`<input class="fp-input" maxlength="${n}" placeholder="${hint}" aria-label="${hint}" autocomplete="off" enterkeyhint="send">`;
  const choices=(n,op)=>`<div class="fp-options">${range(n).map(i=>btn(person(i),op,i)).join('')}</div>`;
  const textInput=(root)=>root.querySelector('input').value.trim();
  function tally(d,values,unit,title){
    d.standings=range(d.n).sort((a,b)=>values[b]-values[a]);
    d.values=values;d.unit=unit;
    finish(d,d.standings.filter(i=>values[i]===values[d.standings[0]]),title);
  }
  function summary(d){
    let place=0;
    const rows=d.standings.map((i,index)=>{
      if(!index || d.values[i]!==d.values[d.standings[index-1]])place=index+1;
      const label=Uitslag.person(state.players[i]);
      if(d.id==='rangschik')return {label:place+'. '+label};
      return {label,value:d.values[i]+' '+d.unit,note:d.entries?.[i]};
    });
    return {detail:d.question,rows};
  }
  function drawCard(d){
    const categories=state.vmrSelectedCats.filter(id=>hasUnusedQuestion('vmr_'+id,VMR_POOL[id]));
    if(!categories.length){
      d.exhausted=true;
      finish(d,[],slText("Stapel op!"),slText("Alle kaarten uit de gekozen thema’s zijn gespeeld."));
      return;
    }
    d.category=categories[Math.floor(Math.random()*categories.length)];
    d.question=drawUnique('vmr_'+d.category,VMR_POOL[d.category]);
    d.reader=d.turn;
  }
  register('vraagMaarRaak',{
    solo:true,
    init:drawCard,
    result:d=>d.voting?summary(d):{},
    card(d,can,cat){
      const vote=d.category==='wieZou'&&d.n>1;
      return `<div class="turn-pill">${slHtml("Aan de beurt")} <strong>${person(d.turn)}</strong></div>
        <button type="button" class="prompt-card vmr-card" data-op="next" data-theme="${cat.id}" style="--vmr-color:${cat.color}">
          <span class="prompt-category">${cat.emoji} ${cat.name}</span>
          <span class="prompt-text">${esc(d.question)}</span>
          <span class="vmr-hint">${can?slText("Tik voor de volgende kaart · Passen mag altijd"):`${slText("Wacht op")} `+person(d.turn)}</span>
        </button>
        ${can?(vote?`<button class="primary-btn" data-op="poll">${slHtml("🗳️ Geheim stemmen")}</button>`:`<button class="primary-btn" data-op="sip">${slHtml("🍻 Deel 1 slok uit")}</button>`):''}`;
    },
    view(d){
      const question=`<h2>${esc(d.question)}</h2>`;
      return question+`<p>${slHtml("Stem op één speler. Ook je eigen naam mag.")}</p>`+choices(d.n,'vote');
    },
    play(d,s,op,v){
      if(!d.voting){
        if(op==='poll'&&d.category==='wieZou'&&d.n>1){
          d.voting=d.cover=true;
          s.counts=range(d.n).map(()=>0);
          return true;
        }
        if(op!=='next'&&op!=='sip')return;
        if(op==='sip')shareSip();
        else playTone(620,'sine',0.08);
        d.turn=(d.turn+1)%d.n;
        d.round++;
        drawCard(d);
        return true;
      }
      if(op!=='vote'||!range(d.n).includes(+v))return;
      s.counts[+v]++;
      d.turn=(d.turn+1)%d.n;
      if(d.turn===d.reader)tally(d,s.counts,'×',slText("Meeste stemmen"));
      return true;
    }
  });
  register('rangschik',{
    init(d,s){d.cover=true;d.question=prompt(d.id);s.counts=range(d.n).map(()=>0);},
    result:summary,
    view(d,p,t){
      const q=`<h2>${esc(d.question)}</h2>`;
      t.order??=range(d.n);
      return q+`<p>${slHtml("Zet de beste match bovenaan.")}</p><div class="fp-list">${t.order.map((i,j)=>
        `<div><span>${j+1}. ${person(i)}</span><aside>${btn('↑','up',j,'',!j)}${btn('↓','down',j,'',j===d.n-1)}</aside></div>`).join('')}</div>${btn(slText("Bewaar ranglijst"),'save','','main')}`;
    },
    local(d,p,t,op,v){
      if(op==='save'){act('rank',t.order);return true;}
      const i=+v,j=i+(op==='up'?-1:1);
      [t.order[i],t.order[j]]=[t.order[j],t.order[i]];render();return true;
    },
    play(d,s,op,v){
      if(op!=='rank'||!Array.isArray(v)||v.length!==d.n||!range(d.n).every(i=>v.includes(i)))return;
      v.forEach((i,j)=>s.counts[i]+=d.n-j);
      if(d.turn+1<d.n)d.turn++;
      else tally(d,s.counts,'',slText("Bovenaan de lijst"));
      return true;
    }
  });
  register('wieSchreef',{
    init(d,s){d.question=prompt(d.id);d.cover=true;s.answers=[];s.correct=range(d.n).map(()=>0);},
    result:summary,
    view(d){
      return `<h2>${esc(d.question)}</h2>`+(d.answer?
        `<blockquote>${esc(d.answer)}</blockquote><p>${slHtml("Wie schreef dit? Kies jezelf als dit jouw antwoord is.")}</p>${choices(d.n,'guess')}`:
        `<p>${slHtml("Laat je naam weg. Na het raden zien jullie wie wat schreef.")}</p>${field(slText("Jouw antwoord"))}${btn(slText("Antwoord insturen"),'write','','main')}`);
    },
    local(d,p,t,op,v,root){
      if(op!=='write')return;
      const text=textInput(root);if(text)act('write',text);else showToast(slText("Vul een antwoord in."));return true;
    },
    play(d,s,op,v){
      if(!d.answer){
        if(op!=='write'||!clean(v))return;
        s.answers.push(clean(v));d.turn=(d.turn+1)%d.n;
        if(!d.turn){s.order=shuffle(range(d.n));d.answer=s.answers[s.order[0]];d.label=`${slText("Antwoord 1 /")} `+d.n;}
      }else{
        if(op!=='guess'||!range(d.n).includes(+v))return;
        if(d.turn!==s.order[0]&&+v===s.order[0])s.correct[d.turn]++;
        d.turn=(d.turn+1)%d.n;
        if(!d.turn){
          s.order.shift();
          if(s.order.length){d.answer=s.answers[s.order[0]];d.label=slText("Antwoord {0} / {1}",d.n-s.order.length+1,d.n);}
          else{d.entries=s.answers;tally(d,s.correct,slText("goed"),slText("Beste speurneus"));}
        }
      }
      return true;
    }
  });
})();

