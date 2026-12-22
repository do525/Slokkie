'use strict';
const $ = selector => document.querySelector(selector);
const app = $('#app'), modal = $('#modal');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {modes, types:games} = Game;
const library=['blub','board','adult','truth',...games.filter(k=>k!=='adult')];
const colors = ['#b589ff','#ff80ac','#62ddfa','#ffe14f','#94e892','#fc986b','#e6aefb','#72fac5','#ff97e0','#91aaff','#fbca9f','#d9fa68'];
const isStatic = location.protocol==='file:' || location.hostname.endsWith('.github.io') || document.documentElement.hasAttribute('data-static');
const useFirebase = isStatic && location.protocol!=='file:' && window.isSecureContext;
const offlineFile = isStatic && !useFirebase;
const codeLength = useFirebase ? 6 : 4;
let cloudRoom;
let remote, local, state, timer, toastTimer, audio, busy = false, pickedMode = 'mix', activeLocal, handover;
let muted = localStorage.getItem('muted') === 'yes';
let lastName = localStorage.getItem('name') || '';
let names = [];
const me = id => state.players.find(p => p.id === id);
const isHost = () => local || state.host === state.me;
const nameOf = id => esc(me(id)?.name || 'Vertrokken speler');
const lengthText = n => n + (n === 1 ? ' speler' : ' spelers');
const iconButton = (action, symbol, label, extra='') => `<button class="circle tool" data-do="${action}" aria-label="${label}" ${extra}>${icon(symbol)}</button>`;
function soundButton() {
  for (const button of document.querySelectorAll('[data-do=sound]')) {
    button.innerHTML = icon(muted ? 'muted' : 'sound');
    button.setAttribute('aria-label', muted ? 'Geluid aanzetten' : 'Geluid uitzetten');
    button.title = button.ariaLabel;
  }
}
function ping(notes=[490]) {
  if (muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    notes.forEach((f,i)=>{
      const o = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + i * .085;
      o.frequency.value = f;
      o.type = 'sine';
      o.connect(gain); gain.connect(audio.destination);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.075,t+.01);
      gain.gain.exponentialRampToValueAtTime(.001,t+.15);
      o.start(t); o.stop(t+.16);
    });
  } catch {}
}
function toast(message) {
  const box = $('#toast');
  if (modal.open) modal.append(box);
  else document.body.append(box);
  box.textContent = message;
  box.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>box.classList.remove('visible'),3000);
}
function show(title, content, wide=false) {
  if (modal.contains($('#toast'))) document.body.append($('#toast'));
  modal.className = wide ? 'wide' : '';
  modal.innerHTML = `<div class="space"><h2 class="display" id="modal-title">${title}</h2>${iconButton('close','close','Sluiten')}</div>${content}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function close() {
  if (modal.contains($('#toast'))) document.body.append($('#toast'));
  modal.close();
}
modal.addEventListener('cancel',e => {e.preventDefault(); close();});
modal.addEventListener('click', e => {
  const b = modal.getBoundingClientRect();
  if (e.target === modal && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) close();
});
function help() {
  show('Spelregels', `<div class="rules">
    <p>${icon('people')} <strong>2–12 spelers</strong> ${icon('clock')} <strong>Eigen tempo</strong></p>
    <h3>1. Verzamel je vrienden</h3>
    <p>Maak een kamer en scan de QR-code met de andere telefoons${useFirebase ? '. Laat de host het spel openhouden' : ' op dezelfde wifi'}. Of open op elk toestel de spelsite en kies ‘Meedoen’. Je kunt ook één telefoon doorgeven.</p>
    <h3>2. Kies je spel</h3>
    <p>Bij Blub Bijt, Bord van Issues en Truth or Dare spelen jullie om de beurt. In de zes spellen van Partymix kiest iedereen in het geheim. Je kunt altijd passen.</p>
    <p>Bij Hoger of lager en Quiztijd kun je voor dubbele punten gaan. Met een goed antwoord verdubbel je de winst van die ronde. Fout kost één punt.</p>
    <h3>3. Deel een slok uit</h3>
    <p>Bij de meeste spellen mag één willekeurige winnaar één slok weggeven. Dat mag ook fris of water zijn. Overslaan kan altijd. Speel je alleen om punten? Zet dan de slokken uit in de kamer.</p>
    <h3>4. Pak de winst</h3>
    <p>Dilemma’s, 18+ vragen, Truth or Dare en Nooit heb ik gaan door totdat de host op Stoppen tikt. Elke stapel wordt na de laatste kaart opnieuw geschud.</p>
    <p>De meeste punten winnen. Op het bord wint de eerste speler die precies op de finish landt. De volgorde in de kamer bepaalt wie links en rechts zit. Slokken zijn altijd vrijblijvend.</p>
    ${library.map(k=>`<details><summary>${modes[k].name}</summary><p>${modes[k].rule}</p></details>`).join('')}
    </div><button class="btn lime full" data-do="close">Begrepen ${icon('check')}</button>`, true);
}
function home() {
  releaseBlub();
  cloudRoom?.stop();
  cloudRoom = null;
  state = local = remote = null;
  clearTimeout(timer);
  sessionStorage.removeItem('slokkie');
  $('#network').hidden = true;
  document.body.className = 'home';
  app.innerHTML = `
    <section class="hero">
      <div class="intro">
        <h1 class="display">Wie deelt<br><span>slokken uit?</span></h1>
        <p>${icon('people',20)} 2–12 spelers <i></i> ${icon('phone',18)} Eén of meer telefoons</p>
        ${offlineFile?`<div class="actions"><button class="btn lime" data-do="local">${icon('phone')}Speel op één telefoon</button></div>
        <button class="link single" data-do="create">${icon('people',20)} Samen spelen ${icon('arrow',18)}</button>`:`<div class="actions">
          <button class="btn lime" data-do="create">${icon('plus',25)}Kamer maken</button>
          <button class="btn purple" data-do="join">${icon('join',24)}Meedoen</button>
        </div>
        <button class="link single" data-do="local">${icon('phone',19)} Speel op één telefoon ${icon('arrow',18)}</button>`}
      </div>
      ${sampleDeck()}
    </section>
    <section class="games">
      <div class="space">
        <h2 class="display">Spellen</h2>
        <div class="tools">${iconButton('previous','left','Vorige spellen')}${iconButton('more','right','Volgende spellen')}</div>
      </div>
      <div class="rail">${library.map(k=>`
        <button class="game-tile ${k}" data-do="info" data-value="${k}" aria-label="${modes[k].name} bekijken">
          <span class="tile-title display">${modes[k].name.replace(' van ', ' van<br>').replace(' of ', ' of<br>').replace('Blub ','Blub<br>').replace('18+ ','18+<br>').replace(' or ',' or<br>')}</span>
          <span class="go">${icon('next',22)}</span>${printArt(k)}
        </button>`).join('')}
      </div>
    </section>`;
  const rail = $('.rail');
  function arrows() {
    $('[data-do=previous]').disabled = rail.scrollLeft < 2;
    $('[data-do=more]').disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  rail.onscroll = arrows;
  window.onresize = arrows;
  arrows();
  window.scrollTo(0,0);
}
function gameInfo(k) {
  show(modes[k].name, `
    <div class="feature game-tile ${k}">${printArt(k)}</div>
    <p>${modes[k].rule}${Game.endless(k)?' Jullie spelen door tot je zelf stopt.':''}</p>
    ${offlineFile?`<button class="btn lime full" data-do="local" data-value="${k}">${icon('phone')}Speel op één telefoon</button>`:`
    <button class="btn lime full" data-do="create" data-value="${k}">${icon('plus')}Kamer maken</button>
    <button class="link center" data-do="join">${icon('join',18)}Meedoen met code</button>
    <button class="link center" data-do="local" data-value="${k}">${icon('phone',18)}Speel op één telefoon</button>`}`);
}
function setup(kind, mode, code='') {
  pickedMode = mode || 'mix';
  const single = kind === 'local', join = kind === 'join';
  if (!single && offlineFile) {
    show('Samen spelen', `<p>Open de gepubliceerde HTTPS-link van Slokkie op je telefoon om online een kamer te maken. Heeft een vriend al een kamer? Scan dan de QR-code.</p><p>Thuis kun je ook <strong>Start Slokkie.cmd</strong> gebruiken voor een kamer op je eigen wifi.</p><button class="btn lime full" data-do="local" data-value="${pickedMode}">Speel op één telefoon</button>`);
    return;
  }
  names = [];
  const label = single ? 'Eén telefoon' : join ? 'Meedoen' : 'Kamer maken';
  show(label, `
    <p>${single ? 'Voeg 2 tot 12 spelers toe. Geef de telefoon na elke keuze door.' : join ? 'Vul de code uit de kamer en je naam in.' : 'Kies je naam. Daarna nodig je je vrienden uit met een QR-code of kamercode.'}</p>
    <form id="setup" data-kind="${kind}">
      ${join ? `<label for="code">Kamercode</label><input id="code" class="code" type="text" inputmode="numeric" pattern="[0-9]{${codeLength}}" maxlength="${codeLength}" placeholder="${'0'.repeat(codeLength)}" value="${esc(code)}" autocomplete="off" required ${code?'':'autofocus'}>` : ''}
      <label for="name">${single ? 'Naam van de speler' : 'Jouw naam'}</label>
      <div class="field"><input id="name" autocomplete="off" placeholder="Bijv. Sam" value="${single?'':esc(lastName)}" maxlength="18" required ${join && !code ? '':'autofocus'}>${single?`<button class="btn purple add" aria-label="Speler toevoegen">${icon('plus')}</button>`:''}</div>
      <div id="error" role="alert"></div>
      ${single ? '<div id="names"></div><button type="button" class="btn lime full" data-do="local-lobby" disabled>Verder '+icon('arrow')+'</button>' : `<button class="btn lime full">${join?'Meedoen':'Kamer maken'} ${icon('arrow')}</button>`}
    </form>`);
}
function playerChip(p) {
  return `<span class="avatar" style="--color:${colors[p.color]}">${esc([...p.name][0].toUpperCase())}</span>`;
}
function listNames() {
  $('#names').innerHTML = names.map((n,i)=>`<button type="button" class="name-tag" data-do="delete" data-value="${i}" aria-label="${esc(n)} verwijderen">${esc(n)} ${icon('close',17)}</button>`).join('');
  $('[data-do=local-lobby]').disabled = names.length < 2 && !(names.length === 1 && $('#name').value.trim());
}
modal.addEventListener('input',e=>{
  if ($('#error')) $('#error').textContent = '';
  if (e.target.id === 'code') e.target.value = e.target.value.replace(/\D/g,'');
  if ($('#names')) listNames();
});
function addLocal() {
  const test = Game.create();
  names.forEach(n => Game.add(test,n));
  try {
    Game.add(test, $('#name').value);
    names.push(test.players.at(-1).name);
    $('#name').value = '';
    $('#error').textContent = '';
    listNames();
    $('#name').focus();
    return true;
  } catch(e) { $('#error').textContent = e.message; return false; }
}
modal.addEventListener('submit',async e=>{
  e.preventDefault();
  if (busy) return;
  const kind = e.target.dataset.kind;
  if (kind === 'local') return addLocal();
  const name = $('#name').value.trim();
  const button = e.target.querySelector('button');
  busy = button.disabled = true;
  const label = button.innerHTML;
  if(useFirebase) button.textContent = kind==='join'?'Kamer openen…':'Kamer maken…';
  try {
    const data = await request(kind,{name, code:$('#code')?.value, settings:{mode:pickedMode}});
    if (!modal.open || !e.target.isConnected) {request('leave', {token:data.token,code:data.code}).catch(()=>{}); return;}
    localStorage.setItem('name',lastName = name);
    remote = useFirebase ? onlineSession(data) : {code:data.code,token:data.token,base:data.base || location.origin,version:0};
    close();
    if (location.search) history.replaceState(null,'', location.pathname);
    applyRemote(data); schedule();
    ping([400,650]);
  } catch(err) { if ($('#error')) $('#error').textContent = err.message; }
  finally {busy = button.disabled = false; button.innerHTML=label;}
});
function onlineSession({code,id,uid,owner}) {
  const page = new URL(location.pathname, location.origin);
  return {code,id,uid,owner,base:page.href,version:0};
}
async function openOnline(kind,data) {
  let room;
  room=await OnlineRooms.open(kind,data,{
    update(next){ if(room && cloudRoom===room && remote) applyRemote(next); },
    network(connected){
      if(!room || cloudRoom!==room) return;
      $('#network').textContent=room.connected && !room.online ? 'De host is offline. Laat de host Slokkie weer openen.' : 'Verbinding weg. We proberen het opnieuw…';
      $('#network').hidden=connected;
    },
    closed(message){ if(room && cloudRoom===room){close(); home(); toast(message);} }
  });
  cloudRoom=room;
  $('#network').hidden=room.connected && room.online;
  return room.snapshot();
}
async function request(path,data) {
  if(useFirebase){
    if(path==='create'||path==='join') return openOnline(path,data);
    if(path==='leave') return cloudRoom?.leave();
    if(path==='action'){
      const current=cloudRoom;
      await current.action(data.action);
      return current.snapshot();
    }
    throw new Error('Onbekend verzoek.');
  }
  const controller = new AbortController();
  const limit = setTimeout(()=>controller.abort(),6000);
  try {
    const res = await fetch('/api/'+path, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data), signal:controller.signal});
    if (res.headers.get('content-type')?.includes('application/json')) {
      const result = await res.json();
      if (result.error) {
        const err = new Error(result.error);
        err.status = res.status;
        throw err;
      }
      return result;
    }
  } catch(err) { if (err.status) throw err; }
  finally {clearTimeout(limit);}
  throw new Error('Geen verbinding met het spel. Controleer je wifi en de spelserver.');
}
function applyRemote(data) {
  if (data.version <= remote.version || !data.state) return;
  remote.version = data.version;
  update(data.state);
}
function schedule(delay=900) {
  clearTimeout(timer);
  if (remote && !useFirebase) timer = setTimeout(poll,delay);
}
async function poll() {
  const current = remote;
  if (!current) return;
  try {
    const data = await request('state',current);
    if (current !== remote) return;
    $('#network').hidden = true;
    applyRemote(data);
  } catch(err) {
    if (current !== remote) return;
    if (err.status === 401) {close(); home(); toast(err.message); return;}
    $('#network').hidden = false;
  }
  if (current === remote) schedule(document.hidden ? 4000 : 900);
}
document.addEventListener('visibilitychange',()=> {if(!document.hidden) schedule(0);});
async function act(kind,value) {
  if (busy || !state) return;
  const action = {kind,value,turn:state.turn,double:kind==='answer' && !!$('#double')?.checked};
  const current = remote;
  busy = true;
  try {
    if (local) {
      if (kind === 'remove') Game.leave(local,value);
      else {
        const specialPlayer = state.match?.stage==='teeth'?state.match.fish.active:state.match?.player;
        const actor = kind==='answer'?activeLocal:kind==='give'?state.round.dealer:['reset','finish'].includes(kind)?local.host:specialPlayer||local.host;
        Game.act(local,actor,action);
      }
      localView();
    } else {
      const data = await request('action',{...remote,action});
      if (remote === current) applyRemote(data);
    }
  } catch(err) { toast(err.message); schedule(0); }
  finally {busy=false;}
}
function localView() {
  activeLocal = local.host;
  handover = false;
  if (local.phase === 'play') {
    activeLocal = local.players.find(p => !(p.id in local.round.answers)).id;
    handover = true;
  }
  update(Game.view(local,activeLocal));
}
function update(next) {
  const change = state?.phase !== next.phase || (next.phase!=='special' && state?.turn !== next.turn) || state?.number !== next.number;
  const previous = state;
  const keepDouble = !change && $('#double')?.checked;
  if (change) {
    close(); window.scrollTo(0,0);
    if (next.phase === 'result' || next.phase === 'end') ping([523,659,784,1047]);
  }
  state = next;
  sessionStorage.setItem('slokkie',JSON.stringify(local ? {local} : {remote}));
  render(previous);
  if(keepDouble && $('#double')) $('#double').checked=true;
  if (change && next.phase === 'result') $('.round').classList.add('reveal');
}
function inviteURL() {
  const url = new URL(remote.base);
  url.searchParams.set('kamer',remote.code);
  return url.href;
}
function qr() {
  const q = qrcode(0,'M');
  q.addData(inviteURL());
  q.make();
  return q.createSvgTag({cellSize:4, margin:16, scalable:true});
}
function roster(removable=false) {
  return `<div class="roster">${state.players.map(p=>`<div class="player">${playerChip(p)}<strong>${esc(p.name)}</strong>
    ${!local && p.id === state.me ? '<small>jij</small>':''}
    ${!local && p.id === state.host ? '<small class="tag">Host</small>' : removable && p.id !== state.host ? iconButton('remove','close','Speler verwijderen', 'data-value="'+p.id+'"'):''}</div>`).join('')}</div>`;
}
function options(key,items) {
  return `<div class="segments">${items.map(([v,label])=>`<button data-do="${key}" data-value="${v}" aria-pressed="${v===state.settings[key]}">${label}</button>`).join('')}</div>`;
}
function settings() {
  const s = state.settings;
  const open=Game.endless(s.mode);
  return `<h3>Spelinstellingen</h3>${isHost()?`
    <label for="mode">Spel</label>
    <select id="mode">${['mix',...library].map(k=>`<option value="${k}" ${k===s.mode?'selected':''}>${modes[k].name}</option>`).join('')}</select>
    <p class="hint">${modes[s.mode].rule}</p>
    ${open?'<p class="endless-note">'+icon('infinity',21)+' Speel door tot je zelf stopt.</p>':s.mode==='board'?'':'<label>Rondes</label>'+options('rounds',[[6,'6'],[12,'12'],[18,'18']])}
    <label>Speelwijze</label>${options('sips',[[true,'Met slokken'],[false,s.mode==='board'?'Zonder slokken':'Alleen punten']])}
    <button class="btn lime full" data-do="start" ${state.players.length<2?'disabled':''}>${state.players.length<2?'Wacht op een speler…':'Start het spel '+icon('arrow')}</button>
    `: `<p>${modes[s.mode].name} · ${open?'Onbeperkt':s.mode==='board'?'49 vakjes':s.rounds+' rondes'} · ${s.sips?'Met slokken':'Zonder slokken'}</p><p>${modes[s.mode].rule}</p><div class="wait">Wachten tot ${nameOf(state.host)} start…</div>`}`;
}
function lobby() {
  return `<div class="lobby">
    <div class="panel">
      ${remote ? `<div class="share${useFirebase?' online':''}">
        <button class="qr" data-do="qr" aria-label="QR-code vergroten">${qr()}</button>
        <div><label>Kamercode</label><strong class="display roomcode">${remote.code}</strong>
          <button class="link" data-do="copy">${icon('copy',17)} Kopieer link</button></div>
        </div>
        <p class="hint">${useFirebase?'Scan de QR-code of kies ‘Meedoen’ op de spelsite. Laat de host dit scherm openhouden. Iedereen kan via wifi of mobiele data spelen.':'Scan op dezelfde wifi of ga naar <strong>'+esc(remote.base.replace(/^https?:\/\//,''))+'</strong> en kies ‘Meedoen’.'}</p>`
       : `<p>Geef de telefoon na elk antwoord door. Bij de uitslag kijkt iedereen mee.</p>`}
      <div class="space"><h3>Spelers</h3><span class="count">${state.players.length} / 12</span></div>
      ${roster(isHost() && !local)}
      ${local ? '<button class="link" data-do="edit-names">'+icon('people',18)+' Spelers aanpassen</button>':''}
    </div>
    <div class="panel">${settings()}</div>
  </div>`;
}
function boardDie(value) {
  const pip = n => '<i style="grid-area:'+(1+Math.floor(n/3))+'/'+(1+n%3)+'"></i>';
  const positions = [[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  return `<div class="cube" aria-label="Worp ${value}">${positions[value].map(pip).join('')}</div>`;
}
function card(c) {
  return c ? `<div class="playing-card ${'♥♦'.includes(c.suit)?'red':''}"><small>${esc(c.rank)}</small>${esc(c.suit)}<small>${esc(c.rank)}</small></div>` : '<div class="playing-card back">?</div>';
}
function visual(r) {
  if (r.type === 'higher') return `<div class="visual">${card(r.card)}${card(r.result?.hidden)}</div>`;
  return '';
}
function play() {
  const r = state.round;
  if (handover) return `<div class="turn">${playerChip(me(activeLocal))}<p>Geef de telefoon aan</p><h2>${nameOf(activeLocal)}</h2><button class="btn lime full" data-do="ready">Ik ben ${nameOf(activeLocal)} ${icon('arrow')}</button></div>`;
  const voted = r.mine !== undefined, many = r.options.length>5;
  return `<h2 class="question">${esc(r.question)}</h2>${visual(r)}
    <p class="hint">${modes[r.type].rule}</p>
    ${!voted && ['quiz','higher'].includes(r.type)?'<label class="risk"><input type="checkbox" id="double"><span>Dubbele punten <small>Fout? Dan verlies je 1 punt.</small></span></label>':''}
    <div class="answers ${many?'many':''}">
    ${r.options.map((o,i)=>`<button class="answer" data-do="answer" data-value="${i}" aria-pressed="${r.mine===i}" ${voted?'disabled':''}>
      ${r.ids ? playerChip(me(r.ids[i])) : r.type==='higher' ? icon(i?'down':'up') : '<b class="letter">'+('ABC'[i])+'</b>'}
      <strong>${esc(o)}</strong>${r.mine===i?icon('check'):''}</button>`).join('')}
    </div>
    ${voted?`<p class="wait">${r.mine===-1?'Gepast.':'Keuze opgeslagen!'} Wacht op de anderen…</p>`
      :'<button class="link center" data-do="answer" data-value="-1">Ik pas</button>'}
    <div class="space progress-label"><span>${r.answered} van ${state.players.length} gekozen</span>
      ${isHost() && !local && r.answered ? '<button class="link" data-do="early">Toon uitslag '+icon('right',17)+'</button>':''}
    </div>`;
}
function result() {
  const r = state.round, {counts,good,points} = r.result;
  const total = counts.reduce((x,y)=>x+y,0);
  const mine = r.mine;
  const personal = ['never','adult'].includes(r.type);
  const headline = !total ? 'Iedereen heeft gepast' : local || personal ? 'De uitslag' : r.doubled ? (good[mine]?'Raak! +'+points*2+' punten':'Mis! −1 punt') :
    good[mine] ? 'Raak! +'+points+(points===1?' punt':' punten') : (mine==null || mine===-1) ? 'De uitslag' : 'Helaas, geen punt';
  const dealer = me(r.dealer);
  const mayGive = local || r.dealer === state.me;
  const target = me(r.target);
  const label=Game.endless(state.settings.mode)?(r.type==='dilemma'?'Volgend dilemma':'Volgende vraag'):state.number===state.settings.rounds?'Naar de eindstand':'Volgende ronde';
  return `<h2 class="display result-title">${headline}</h2><p>${esc(r.question)}</p>${visual(r)}
    <div class="results">
      ${r.options.map((o,i)=>`<div class="bar ${good[i]&&!personal?'correct':''}" style="--pct:${100*counts[i]/(total||1)}%">
      <span>${esc(o)}</span><strong>${counts[i]}</strong>${good[i]&&!personal?icon('check',19):''}</div>`).join('')}
    </div>
    <p class="hint">${total} ${total === 1?'stem':'stemmen'} · ${personal?'Iedereen die antwoordde krijgt 1 punt.': r.doubled&&!local?'Je speelde voor dubbele punten.':'Goed gekozen? +'+points+(points===1?' punt':' punten')}</p>
    ${total && r.result.followUp?`<div class="follow-up"><b>Voor wie wil vertellen</b>${esc(r.result.followUp)}</div>`:''}
    ${dealer ? `<div class="give">
      ${r.target ? (target?`${cheers(1)}<strong>${nameOf(dealer.id)} geeft ${nameOf(r.target)} één slok.</strong><p>Fris, water of passen mag altijd.</p>`:'Slok overgeslagen.') :
        `<strong>${nameOf(dealer.id)} mag één slok uitdelen.</strong>
        ${mayGive?`<div class="recipients">${state.players.filter(p=>p.id!==r.dealer).map(p=>`<button class="name-tag" data-do="give" data-value="${p.id}">${esc(p.name)}</button>`).join('')}</div><button class="link" data-do="give" data-value="pass">Overslaan</button>`:'<p>Even wachten op de keuze…</p>'}`}
    </div>`:''}
    ${isHost()?`<button class="btn lime full" data-do="next">${label} ${icon('arrow')}</button>`:`<div class="wait">Wachten op ${nameOf(state.host)}…</div>`}`;
}
function endlessHeader(detail) {
  return `<div class="space round-label endless-head"><span>${icon('infinity',24)} ${detail}</span>${isHost()?'<button class="link" data-do="finish">Stoppen</button>':''}</div>`;
}
function scoreboard() {
  const sorted = [...state.players].sort((a,b)=>b.score-a.score);
  return `<div class="roster scores">${sorted.map(p=>`<div class="player"><b>${sorted.findIndex(t=>t.score===p.score)+1}.</b>${playerChip(p)}<strong>${esc(p.name)}</strong><span>${state.settings.mode==='board'?'Vak '+p.score:p.score+' pt'}</span></div>`).join('')}</div>`;
}
function standings() {
  const top = Math.max(...state.players.map(p=>p.score));
  const winners = state.players.filter(p=>p.score===top);
  return `<div class="panel final"><div class="cup">${icon('trophy',60)}</div>
    <h2>${state.players.some(p=>p.score!==0) ? winners.map(p=>esc(p.name)).join(' & ')+(winners.length>1?' winnen!':' wint!') : 'Geen punten deze keer'}</h2>
    ${scoreboard()}
    ${isHost()?'<button class="btn lime full" data-do="reset">Nog een potje '+icon('arrow')+'</button>':'<p>De host kan een nieuw spel starten.</p>'}
    <button class="link center" data-do="exit">Terug naar start</button></div>`;
}
function render(previous) {
  window.onresize = null;
  document.body.className = 'inside';
  const phase = state.phase;
  if (phase==='special') return renderParty(previous);
  releaseBlub();
  const heading = phase === 'lobby' ? (local?'Eén telefoon':'Wachtkamer') : phase === 'end'?'Eindstand':modes[state.round.type].name;
  const playing = ['play','result'].includes(phase);
  app.innerHTML = `<section class="room ${phase==='lobby'?'broad':''}">
    <div class="space room-head"><h1 class="display">${heading}</h1><div class="tools">
      ${playing ? iconButton('scores','trophy','Tussenstand'):''}
      ${iconButton('exit','out','Kamer verlaten')}</div></div>
    ${phase==='lobby'?lobby():phase==='end'?standings():`
      <div class="panel round ${state.round.type}">
        ${Game.endless(state.settings.mode)?endlessHeader(local?'Eén telefoon':nameOf(state.me)+' · '+me(state.me).score+' pt'):`<div class="space round-label"><span>Ronde ${state.number} / ${state.settings.rounds}</span>
          <span>${local?'Eén telefoon':nameOf(state.me)+' · '+me(state.me).score+' pt'}</span>
        </div>
        <div class="meter"><div style="width:${state.number/state.settings.rounds*100}%"></div></div>`}
        ${phase==='play'?play():result()}
      </div>`}
    </section>`;
}
function confirmAction(title,text,label,action,value='') {
  show(title,`<p>${text}</p><button class="btn lime full" data-do="${action}" data-value="${value}">${label}</button><button class="link center" data-do="close">Annuleren</button>`);
}
async function copyLink() {
  const url = inviteURL();
  try {
    if (navigator.clipboard) await navigator.clipboard.writeText(url);
    else {
      const area = document.createElement('textarea');
      area.value = url; document.body.append(area); area.select();
      const ok = document.execCommand('copy'); area.remove();
      if (!ok) throw new Error();
    }
    toast('Kamerlink gekopieerd!');
  } catch {
    show('Kamerlink',`<p>Houd de link ingedrukt om hem te kopiëren.</p><input readonly value="${esc(url)}">`);
    modal.querySelector('input').select();
  }
}
document.addEventListener('change',e=>{ if(e.target.id==='mode') act('configure',{mode:e.target.value}); });
document.addEventListener('click',async e=>{
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const {do:cmd,value} = b.dataset;
  if (cmd !== 'sound') ping([cmd==='answer'?650:450]);
  switch(cmd) {
    case 'sound':
      muted = !muted; localStorage.setItem('muted',muted?'yes':'no'); soundButton();ping([540,720]);break;
    case 'rules':help();break;
    case 'close':close();break;
    case 'more': case 'previous': {
      const rail = $('.rail'), tiles = rail.children;
      rail.scrollBy({left:(tiles[1].offsetLeft-tiles[0].offsetLeft)*(cmd==='more'?1:-1)*2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      break;
    }
    case 'example':cycleExample();break;
    case 'info':gameInfo(value);break;
    case 'roll-board':act('roll');break;
    case 'challenge':case 'done':case 'reward':case 'swap-card':
    case 'roll':case 'spin':case 'pick':case 'draw':case 'continue':act(cmd,value);break;
    case 'skip':confirmAction('Beurt overslaan?','De volgende speler is dan aan de beurt.','Overslaan','pass-turn');break;
    case 'pass-turn':close();act('skip');break;
    case 'board-key':boardKey();break;
    case 'create':case 'join':case 'local':setup(cmd,value);break;
    case 'delete':names.splice(+value,1); listNames();break;
    case 'edit-names':
      setup('local',local.settings.mode);
      names = local.players.map(p=>p.name); listNames();break;
    case 'local-lobby':{
      if ($('#name').value.trim() && !addLocal()) break;
      if (names.length<2) break;
      local = Game.create(local?.settings || {mode:pickedMode});
      names.forEach(n=>Game.add(local,n));
      close(); localView();break;
    }
    case 'rounds':case 'sips':act('configure',{[cmd]:cmd==='sips'?value==='true':+value});break;
    case 'copy':copyLink();break;
    case 'qr':show('Scan om mee te doen',`<div class="big-qr">${qr()}</div><p class="center">Kamercode <strong>${remote.code}</strong></p><p class="hint center">${esc(inviteURL())}</p>`);break;
    case 'ready':handover=false;render();break;
    case 'answer':act('answer',+value);break;
    case 'give':act('give',value);break;
    case 'start': case 'reset':act(cmd);break;
    case 'finish':confirmAction('Klaar met spelen?','De punten blijven staan. Iedereen krijgt de eindstand te zien.','Toon eindstand','finish-yes');break;
    case 'finish-yes':close();act('finish');break;
    case 'next':
      if (state.round.dealer && !state.round.target) confirmAction('Slok overslaan?','Er is nog geen slok uitgedeeld. Wil je direct verder?','Ja, ga verder','confirmed-next');
      else act(cmd);
      break;
    case 'confirmed-next':close();act('next');break;
    case 'scores':
      show('Tussenstand',scoreboard()+(isHost()&&remote?'<details><summary>Spelers beheren</summary>'+roster(true)+'</details>':'')+(isHost()?'<button class="link center" data-do="stop">Spel afbreken</button>':''));
      break;
    case 'stop':confirmAction('Spel afbreken?','De punten vervallen. Jullie gaan samen terug naar de wachtkamer.','Terug naar de kamer','reset');break;
    case 'remove':confirmAction('Speler verwijderen?',nameOf(value)+' verlaat de kamer.','Verwijderen','remove-yes',value);break;
    case 'remove-yes':close();act('remove',value);break;
    case 'early':confirmAction('Uitslag tonen?','Nog niet iedereen heeft gekozen. De openstaande beurten vervallen.','Toon de uitslag','reveal');break;
    case 'reveal':close();act('reveal');break;
    case 'home':if (!state) {window.scrollTo(0,0);break;}
    case 'exit':
      confirmAction('Spel verlaten?',local?'Dit beëindigt het spel op deze telefoon.':(useFirebase&&isHost()?'Als host sluit je de kamer voor iedereen.':isHost()&&state.players.length>1?'Een andere speler wordt de host. Je verliest je punten.':'Je verlaat de kamer en verliest je punten.'),'Verlaten','leave');break;
    case 'leave':
      close();
      if (remote && useFirebase && cloudRoom?.connected) {
        busy=true;
        try { await request('leave',remote); } catch {toast('Verbinding verbroken.');} finally {busy=false;}
      } else if (remote && !useFirebase) request('leave', remote).catch(()=>{});
      home();break;
  }
});
soundButton();
$('#rules').innerHTML = icon('help',20)+' Spelregels';
const linkCode = new URLSearchParams(location.search).get('kamer');
let saved;
try { saved = JSON.parse(sessionStorage.getItem('slokkie')); } catch {}
if (saved?.local && !linkCode) { local = saved.local; localView(); }
else if (saved?.remote && !offlineFile && !!saved.remote.uid===useFirebase && (!linkCode || linkCode === saved.remote.code)) {
  remote = {...saved.remote,version:0};
  app.innerHTML = '<div class="turn"><p>Kamer ophalen…</p><button class="link" data-do="leave">Terug naar start</button></div>';
  if(useFirebase){
    const current=remote;
    openOnline('resume',remote).then(data=>{
      if(remote===current) applyRemote(data); else cloudRoom?.stop();
    }).catch(err=>{
      if(remote!==current) return;
      if(err.status===401){home();toast(err.message);return;}
      app.innerHTML='<div class="turn"><p>'+esc(err.message)+'</p><button class="btn lime full" data-do="reconnect">Opnieuw verbinden</button><button class="link center" data-do="leave">Terug naar start</button></div>';
      $('[data-do=reconnect]').onclick=()=>location.reload();
    });
  } else poll();
} else {
  home();
  if (useFirebase?OnlineRooms.validCode(linkCode):/^\d{4}$/.test(linkCode)) setup('join','mix',linkCode);
}
