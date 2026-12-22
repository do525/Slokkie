'use strict';
// Gebruik dezelfde tekening uit de koptekst voor het bord en de animaties.
const beerMug=document.querySelector('header .logo .mug').outerHTML;
document.querySelector('link[rel="icon"]').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(beerMug);
const examples=[
  ['Wie van ons?', 'Wie zegt “ik ben er bijna” en staat nog <em>onder de douche?</em>'],
  ['Blub Bijt','Tien tanden. Eén foute. <em>Welke durf jij?</em>'],
  ['Truth or Dare','Doe een aanzoek aan een kussen. Gebruik het woord <em>belastingdienst.</em>'],
  ['Bord van Issues','Je landt op het rad. Wie staat er straks <em>op jouw plek?</em>'],
  ['18+ vragen','Zou je je ex nog één nacht <em>terug willen?</em>'],
  ['Wie van ons?', 'Wie zou z’n eigen <em>verrassingsfeest</em> verpesten?']
];
let exampleIndex=0;
function sampleDeck(){
  const [label,copy]=examples[exampleIndex];
  return `<button class="deck" data-do="example" aria-label="Volgende voorbeeldkaart">
    <span class="paper back-pink" aria-hidden="true"></span>
    <span class="paper back-lilac" aria-hidden="true"></span>
    <span class="paper front-card">
      <span class="card-top"><b>${label}</b> <span>0${exampleIndex+1} / 0${examples.length}</span></span>
      <span class="preview-text" aria-live="polite">${copy}</span>
      <span class="card-base"><span class="display">Slokkie!</span><span class="turn-card">${icon('arrow',25)}</span></span>
    </span>
  </button>`;
}
function cycleExample(){
  exampleIndex=(exampleIndex+1)%examples.length;
  const focus=$('.deck').matches(':focus-visible');
  $('.deck').outerHTML=sampleDeck();
  if (focus) $('.deck').focus({preventScroll:true});
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.front-card').animate([{transform:'translate(18%, -6%) rotate(16deg)',opacity:.4},{transform:'rotate(6deg)',opacity:1}],{duration:270,easing:'ease-out'});
}
const stamps={
  blub:`<path d="M37 73Q25 55 6 55l5 22-4 19q17-2 28-14M65 36q3-18 25-22l-3 15 13-1-3 13M34 79C15 32 78 13 113 43l18 11-27 21 24 16c-36 33-80 17-94-12Z"/>
  <path d="M127 54q-35-9-53 20 18 24 50 17M91 59l7 10 5-15 9 10 4-11M92 88l7-10 6 12 7-11 5 11" fill="none" stroke-width="4"/>
  <circle cx="80" cy="45" r="13"/><circle fill="currentColor" cx="85" cy="46" r="5"/>
  <path d="M58 62q-17-1-19 18l19-6m1 19 5 12m-13-14 3 8M111 28l7-14m5 22 13-7"/>`,
  board:`<path d="M16 111h108V16H16Z"/><path d="M16 46h108M16 78h108M51 16v95M88 16v95M18 45l32-28m40 92 32-29M19 108l31-29M90 45l32-28" stroke-width="4"/>
    <path d="M55 50a21 21 0 1 1 29 0c0 12 4 19 12 26q6 4 2 10H42q-3-7 3-10 11-10 10-26Z" fill="#fffae8"/>
    <rect x="34" y="85" width="72" height="15" rx="6" fill="#fffae8"/>`,
  vote:`<path d="M17 76 41 52l23 5 38-41c10-11 24 0 16 12L93 59l12 6 7 11 4 9-14 22q-5 9-17 9l-37-4Z"/>
    <path d="m93 59-10 11m20-5-8 13m17-2L100 88M43 52 33 37m21 3-4-20M21 57 7 49"/>
    <rect x="16" y="68" width="21" height="63" rx="4" transform="rotate(-45 26 99)"/>`,
  higher:`<g transform="rotate(-14 52 62)"><rect x="14" y="19" width="75" height="93" rx="7"/><path d="M25 35h15L27 57" fill="none"/></g>
    <g transform="rotate(12 84 68)"><rect x="49" y="16" width="71" height="100" rx="7" fill="#fff9e7"/><path d="m59 45 8-18 8 18m-13-6h10" stroke-width="4"/><path d="M85 65Q64 41 64 66q0 11 21 25 21-14 21-25 0-25-21-1" fill="currentColor"/></g>`,
  dilemma:'<path d="M20 31q58-33 100 4L85 69l32 32q-47 34-99 5l29-38Z"/><path d="M70 34v68M23 51 9 69l14 16m91-34 16 18-16 16"/>',
  adult:'<circle cx="71" cy="67" r="53"/><path d="M37 18q-16-2-22-12 0 21 9 30m81-18q16-2 22-12 0 21-9 30" fill="currentColor"/><text x="71" y="87" font-family="Anton, Impact, sans-serif" font-size="52" text-anchor="middle" fill="currentColor" stroke="none">18+</text>',
  truth:'<path d="m67 114-52-54C-7 14 49 2 68 39c20-37 74-25 55 21Z" fill="#fffbed"/><path d="m88 38-41 37h21l-9 25 36-39H74Z" fill="currentColor"/>',
  never:'<ellipse cx="46" cy="68" rx="31" ry="43"/><ellipse cx="99" cy="68" rx="31" ry="43"/><g fill="currentColor"><ellipse cx="33" cy="74" rx="13" ry="22"/><ellipse cx="88" cy="74" rx="13" ry="22"/></g>',
  quiz:'<path d="M41 47c-6-44 66-44 64 0 0 26-35 22-35 41" fill="none" stroke-width="23"/><circle cx="70" cy="111" r="10" fill="currentColor"/>'
};
function printArt(k) {
  return `<svg class="art" viewBox="0 0 142 134" aria-hidden="true" fill="var(--paper)" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round">${stamps[k]}</svg>`;
}

// Het speelvlak blijft bestaan tijdens de beurtwissel. Zo blijft de stand van de vis behouden.
let fishModel,fishWrap;
function releaseBlub(){
  fishModel?.destroy();
  fishModel=fishWrap=null;
}
const canPlay=id=>local||state.me===id;
function actionButton(kind,label,extra=''){
  return `<button class="btn lime full" data-do="${kind}" ${extra}>${label}</button>`;
}
function pending(id){
  return `<p class="wait">Wachten op ${nameOf(id)}…</p>`;
}
function skipControl(id){
  return canPlay(id)||isHost()?'<button class="link center" data-do="skip">Beurt overslaan</button>':'';
}
function blubPane(m,board){
  const f=m.fish, playing=canPlay(f.active), bitten=m.stage==='bite';
  const player=me(f.active);
  const title=bitten?'Hap! '+nameOf(f.loser)+' is gebeten.':nameOf(f.active)+' is aan de beurt';
  return `<div class="panel fish-panel">
    <div class="space round-label"><span>${board?'Bord van Issues · '+nameOf(m.player):'Ronde '+state.number+' / '+state.settings.rounds}</span><span>${10-f.pressed.length} / 10 tanden</span></div>
    <h2 class="question">${bitten?'':playerChip(player)} ${title}</h2>
    <div class="aquarium"></div>
    ${bitten?`<p>${board?'De gebeten speler gaat twee vakjes terug.':'De andere spelers krijgen elk één punt.'}${state.settings.sips?' Een slok is optioneel.':''}</p>
      ${isHost()||canPlay(m.player)?actionButton('continue',board?'Terug naar het bord':state.number===state.settings.rounds?'Eindstand':'Volgende ronde'):pending(m.player)}`:
       `<p class="fish-tip">${playing?'Tik op een tand. Eén tand laat Blub bijten.':'Kijk mee tot je aan de beurt bent.'}</p>
       <p class="hint fish-help"></p>${skipControl(f.active)}`}
    </div>`;
}
function drawFish(m,board){
  if (!fishWrap) {
    fishWrap=document.createElement('div');
    fishWrap.className='fish-wrap';
    fishWrap.innerHTML='<canvas aria-label="Tik op een tand van Blub"></canvas>';
  }
  $('.aquarium').append(fishWrap);
  fishModel??=mountBlub(fishWrap, i=>act('tooth',i));
  fishModel.update(m.fish,canPlay(m.fish.active));
  if($('.fish-help')) $('.fish-help').textContent=(fishWrap.querySelector('canvas').style.display==='none'?'': 'Sleep om de vis te draaien. ')+(board?'Bij een beet ga je twee vakjes terug.':'');
}
const symbols={start:'▶',finish:'★',left:'←',right:'→',spicy:'?',buddy:'♡',raadje:'✳'};
function cheers(count){
  return `<div class="cheers ${count===2?'clink':'raise'}" aria-hidden="true">${beerMug.repeat(count)}<svg class="spark" width="32" height="19" viewBox="0 0 32 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M16 10V2M7 14 2 9m23 5 5-5"/></svg></div>`;
}
function tileLabel(type){
  if(!state.settings.sips && ['sips1','sips2'].includes(type))return 'Kies een toastpartner';
  return Board.labels[type];
}
function tileIcon(type) {
  if(type==='blub') return printArt('blub');
  if(type==='proost')return beerMug;
  if(type==='prison')return '<svg class="bars" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 3v18M12 3v18M19 3v18M2 6h20M2 18h20"/></svg>';
  if(type==='sips1'||type==='sips2')return state.settings.sips?`<span class="deal">${type==='sips1'?1:2}<span>UIT</span></span>`:'<b>!</b>';
  return `<b>${symbols[type]}</b>`;
}
function mapHtml(m) {
  const roll=m.stage==='roll'&&canPlay(m.player);
  const tag=roll?'button':'div';
  return `<${tag} class="track" ${roll?'type="button" data-do="roll-board" aria-label="Tik op het bord om te gooien"':'aria-label="Speelbord met 49 vakjes"'}>${Board.track.map(({row,col,type},i)=>{
    const here=state.players.filter(p=>p.score===i);
    const active=here.some(p=>p.id===m.player);
    return `<span class="square t-${type} ${active?'here':''}" style="grid-area:${row+1}/${col+1}" aria-label="Vak ${i} · ${tileLabel(type)}${here.map(p=>', '+esc(p.name)).join('')}" title="${i} · ${tileLabel(type)}">
       <small>${i}</small>${tileIcon(type)}
       ${here.length?`<span class="pawns">${playerChip(active?me(m.player):here[0])}${here.length>1?`<sup>+${here.length-1}</sup>`:''}</span>`:''}
    </span>`;
  }).join('')}</${tag}>`;
}
function boardKey(){
  const rules={
    start:'Vertrek vanaf hier.',finish:'Land precies op 48. Tel een te hoge worp terug.',
    sips1:'Kies wie één slok krijgt.',sips2:'Kies wie twee slokken krijgt.',
    prison:'Op vak 13 en 26 sla je automatisch je volgende beurt over. Daarna ben je weer vrij.',
    left:'De vorige speler in de lijst krijgt twee slokken.',right:'De volgende speler in de lijst krijgt twee slokken.',
    buddy:'Kies één buddy. Die proost mee als jij een slok krijgt.',raadje:'Draai voor een opdracht of verplaatsing.',
    blub:'Speel een ronde Blub Bijt. De gebeten speler gaat twee vakjes terug.',proost:'Breng samen een toast uit.',spicy:'Vertel je verhaal of trek een andere vraag.'
  };
  if(!state.settings.sips) Object.assign(rules,{sips1:'Proost met iemand naar keuze.',sips2:'Proost met iemand naar keuze.',left:'Proost met je linkerbuur.',right:'Proost met je rechterbuur.',buddy:'Kies iemand om samen mee te proosten.'});
  show('De vakjes',`<p>Speel op je eigen tempo. Passen of fris mag altijd.</p>${Object.keys(Board.labels).map(k=>`<div class="legend"><span class="square t-${k}">${tileIcon(k)}</span><div><b>${tileLabel(k)}</b><span>${esc(rules[k])}</span></div></div>`).join('')}`);
}
function wheelHtml(m) {
  return `<div class="wheel-box"><div class="spinner" style="--spin:${m.selected===null?0:1440-45*m.selected}deg">${Board.wheel.map(([label],i)=>`<b style="--slice:${45*i}deg">${label}</b>`).join('')}</div></div>`;
}
function sticker(content) {
  return `<div class="sticker" aria-hidden="true">
    <svg viewBox="0 0 164 152" class="sunburst">
      <path fill="#ffe458" stroke="#1b1326" stroke-width="2.4" stroke-linejoin="round" d="M80 20 99 4 104 30 134 14 129 40 158 41 140 68 159 84 135 92 143 122 113 114 108 146 87 125 64 148 55 121 24 134 32 107 3 98 21 78 3 58 31 53 24 24 52 33 60 7Z"/>
      <path fill="#1b1326" d="M17 16q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10m125-14 2 6 6 2-6 2-2 7-2-7-6-2 6-2zm7 119q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11"/>
    </svg>${content}</div>`;
}
function ticketBody(m,p,active) {
  const title=(line,accent)=>`<div class="print-title">${esc(line)}<br><em>${esc(accent)}</em></div>`;
  if(m.stage==='roll'){
    return `${title(p.name,'is aan zet!')}${sticker('<div class="big-die">'+boardDie(5)+'</div>')}`;
  }
  if(m.tile==='raadje') return `<div class="spin-task">${wheelHtml(m)}${m.message?'<p>'+esc(m.message)+'</p>':''}</div>`;
  if(m.stage==='pick'){
    const buddy=m.tile==='buddy';
    const prompt=buddy?'Wie wordt je buddy?':!state.settings.sips?'Met wie wil je proosten?':m.tile==='sips1'?'Aan wie geef je één slok?':'Aan wie geef je twee slokken?';
    return `<div class="pick-task"><p>${prompt}</p>${active?`<div class="recipients">${state.players.filter(o=>o!==p).map(o=>`<button class="name-tag" data-do="pick" data-value="${o.id}">${playerChip(o)}${esc(o.name)}</button>`).join('')}</div>`:''}</div>`;
  }
  if(m.stage==='question')return `<div><p class="prompt">${esc(m.question)}</p>${active?'<button class="link center" data-do="draw">Andere vraag</button>':''}</div>`;
  const sip=m.message.match(/^(.+) krijgt (één slok|twee slokken)\.(.*)$/u);
  if(sip) return `<div>${title(sip[1]+' krijgt',sip[2]==='één slok'?'1 slok!':'2 slokken!')}${sip[3]?'<p class="distance">'+esc(sip[3])+'</p>':''}</div>${sticker(cheers(sip[2]==='één slok'?1:2))}`;
  const art=['prison','buddy'].includes(m.tile)?'<div class="ticket-icon">'+tileIcon(m.tile)+'</div>':cheers(2);
  return `<p class="card-message">${esc(m.message)}</p>${sticker(art)}`;
}
function boardPane(m){
  const player=me(m.player), active=canPlay(m.player);
  const done=['question','outcome','wheel-bite'].includes(m.stage);
  const position=m.from+m.roll;
  const heading=m.stage==='roll' ? playerChip(player)+'<strong>Vak '+player.score+'</strong><i></i>'+(active?'Tik op het bord om te gooien':'Land precies op 48') :
    boardDie(m.roll)+'<strong>'+esc(player.name)+' gooide '+m.roll+'</strong><i></i>Vak '+(position>48?96-position:position)+' · '+tileLabel(m.tile);
  let control='';
  if(done)control=active||isHost()?actionButton('continue',m.stage==='wheel-bite'?'Speel Blub Bijt':'Volgende beurt '+icon('arrow')):pending(player.id);
  else if(!active)control=pending(player.id);
  else if(m.stage==='roll')control=actionButton('roll',icon('shuffle')+' Gooi de dobbelsteen');
  else if(m.stage==='spin')control=actionButton('spin','Draai het rad');
  return `<div class="board-panes">
    <div class="task-panel">
      <div class="ticket ${m.stage==='spin'||m.tile==='raadje'&&m.stage!=='roll'?'with-wheel':''}">
        <div class="ticket-top">${heading}</div>
        <div class="ticket-body" aria-live="polite">${ticketBody(m,player,active)}</div>
      </div>
      ${m.stage==='roll'&&m.skipped?.length?`<p class="skipped" role="status">${m.skipped.map(esc).join(', ')} ${m.skipped.length===1?'slaat':'slaan'} één beurt over.</p>`:''}
    </div>
    <div class="board-panel">
      <div class="turn-info"><b class="display">Beurt ${state.number}</b>
        <div class="board-roster">${state.players.map(p=>`<span class="${p.id===m.player?'active':''}">${playerChip(p)}<span>${esc(p.name)}</span><b>${p.score}</b>${m.jailed?.includes(p.id)?'<small class="jailed">1 beurt vast</small>':''}</span>`).join('')}</div>
      </div>
      ${mapHtml(m)}
      <div class="underboard">
        <button class="logo display" data-do="home" aria-label="Slokkie, naar start">${beerMug}Slokkie<span>!</span></button>
        <div class="tools">${iconButton('scores','trophy','Tussenstand')}<button class="link" data-do="board-key">${icon('help',17)} De vakjes</button></div>
      </div>
      ${Object.keys(m.links).length?`<div class="buddy-list">${Object.entries(m.links).map(([a,b])=>`<p>${nameOf(a)} ♡ ${nameOf(b)}</p>`).join('')}</div>`:''}
    </div>
    <div class="board-controls ${done?'task-outcome':''}">${control}${!done&&(active||isHost())?'<button class="pass" data-do="skip" aria-label="Beurt overslaan">Pas</button>':''}</div>
  </div>`;
}
function challengePane(m){
  const active=canPlay(m.player),player=me(m.player);
  let content='';
  if(m.stage==='choice'){
    content=`<h2 class="question">Wat kies je?</h2>
      <div class="challenge-options">
        <button data-do="challenge" data-value="truth" ${active?'':'disabled'}>${icon('heart',34)}<b class="display">Truth</b><span>De waarheid</span></button>
        <button data-do="challenge" data-value="dare" ${active?'':'disabled'}>${icon('bolt',34)}<b class="display">Dare</b><span>Een opdracht</span></button>
      </div>`;
  }else if(m.stage==='card'){
    content=`<div class="challenge-card ${m.side}"><b class="display">${m.side}</b><h2 class="question">${esc(m.text)}</h2></div>
      ${active?actionButton('done',icon('check')+(m.side==='dare'?'Gedaan':'Beantwoord')):''}
      ${active&&m.canSwap?'<button class="link center" data-do="swap-card">Andere kaart</button>':''}`;
  }else{
    content=`<h2 class="display result-title">+1 punt</h2>`;
    if(state.settings.sips){
      if(m.recipient)content+=`${cheers(1)}<p>${esc(m.recipient)} krijgt één slok. Passen mag altijd.</p>`;
      else if(active)content+=`<p>Je mag één slok uitdelen.</p><div class="recipients">${state.players.filter(p=>p.id!==m.player).map(p=>`<button class="name-tag" data-do="reward" data-value="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
    }
    if(active||isHost())content+=actionButton('continue','Volgende speler '+icon('arrow'));
  }
  return `<div class="panel round challenge">
    ${endlessHeader(player.score+' pt')}
    <div class="challenge-player">${playerChip(player)}${nameOf(m.player)}</div>
    ${content}
    ${!active&&!(m.stage==='done'&&isHost())?pending(m.player):''}
    ${m.stage!=='done'?skipControl(m.player):''}
  </div>`;
}
function renderParty(previous){
  const m=state.match,board=state.settings.mode==='board', blub=!!m.fish;
  const challenge=state.settings.mode==='truth';
  if(!blub)releaseBlub();
  const last=previous?.match;
  const rolling=last?.stage==='roll'&&m.roll;
  const spinning=last?.stage==='spin'&&m.selected!==null;
  if (!!last?.fish!==blub) window.scrollTo(0,0);
  const ticket=board&&!blub;
  document.body.classList.toggle('on-board',ticket);
  app.innerHTML=`<section class="room party-room ${ticket?'board-room':''} ${spinning?'spinning':''} ${rolling?'rolling':''}">
    ${ticket?`<div class="space room-head">${iconButton('exit','left','Kamer verlaten')}<h1 class="display">Bord van Issues</h1>${iconButton('sound','sound','Geluid')}</div>`:`
    <div class="space room-head"><h1 class="display">${blub?'Blub Bijt':modes[state.settings.mode].name}</h1>
      <div class="tools">${iconButton('scores','trophy','Tussenstand')}${iconButton('exit','out','Kamer verlaten')}</div>
    </div>`}
    ${challenge?challengePane(m):blub?blubPane(m,board):boardPane(m)}
  </section>`;
  if(ticket) soundButton();
  if (blub) drawFish(m,board);
  if(m.stage==='bite'&&last?.stage!=='bite')ping([392,220,110]);
  else if(rolling||spinning)ping([310,410,510]);
  if(rolling&&!blub && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pos=me(m.player).score;
    const target=$('.square.here .pawns');
    const slots=document.querySelectorAll('.track .square');
    const end=slots[pos].getBoundingClientRect();
    const steps=Array.from({length:m.roll+1},(_,i)=>{
      const idx=m.from+i;
      const rect=slots[idx>48?96-idx:idx].getBoundingClientRect();
      return {transform:'translate('+(rect.x-end.x)+'px,'+(rect.y-end.y)+'px)'};
    });
    target.animate(steps,{duration:m.roll*115,delay:260,fill:'backwards',easing:'ease-in-out'});
  }
  if((rolling||spinning)&&!blub && matchMedia('(max-width:740px)').matches) $('.task-panel').scrollIntoView({block:'nearest'});
}
