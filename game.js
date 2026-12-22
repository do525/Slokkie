'use strict';

const Game = (() => {
  const decks = typeof module === 'undefined' ? Questions : require('./questions.js');
  const special = typeof module === 'undefined' ? Board : require('./board.js');
  const modes = {
    mix: { name: 'Partymix', rule: 'Zes korte spellen door elkaar, inclusief 18+ vragen. Na elke zes rondes schudden we opnieuw.' },
    vote: { name: 'Wie van ons?', rule: 'Kies wie het best bij de vraag past. Stem je op de populairste naam? Dan krijg je een punt. Je mag ook jezelf kiezen.' },
    higher: { name: 'Hoger of lager', rule: 'Raad of de volgende kaart hoger of lager is. Een aas is het hoogst. De twee kaarten hebben altijd een andere waarde. Goed gegokt is één punt.' },
    dilemma: { name: 'Dilemma’s', rule: 'Twee keuzes, één punt. Kies wat jij liever zou willen. Zit je bij de grootste groep, dan scoor je. Bij gelijkspel scoren beide groepen.' },
    adult: { name: '18+ vragen', rule: 'Kies in het geheim ja of nee. Iedereen die antwoordt krijgt een punt. Jullie zien de aantallen en krijgen een vraag om samen over door te praten.' },
    never: { name: 'Nooit heb ik', rule: 'Geef eerlijk aan of je het ooit hebt gedaan. Iedereen die antwoordt krijgt één punt. Alleen de totalen worden getoond.' },
    quiz: { name: 'Quiztijd', rule: 'Kies het juiste antwoord uit drie opties. Elk goed antwoord is één punt waard.' }
  };
  const types = Object.keys(modes).slice(1);
  const endless = mode => ['dilemma','adult','truth','never'].includes(mode);
  Object.assign(modes,special.modes);
  modes.truth={name:'Truth or Dare',rule:'Kies om de beurt een eerlijke vraag of een opdracht. Voltooi je kaart voor één punt. Je mag een andere kaart trekken of passen.'};
  const ranks = ['2','3','4','5','6','7','8','9','10','B','V','H','A'];
  const suits = ['♠','♥','♦','♣'];
  const rand = n => Math.floor(Math.random() * n);
  const sample = list => list[rand(list.length)];
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Schud per stapel en voorkom herhaling over de grens van twee stapels.
  function draw(room,type) {
    room.lastDrawn ??= {};
    if(!room.cards[type]?.length){
      const stack=room.cards[type]=shuffle(decks[type]);
      if(stack.length>1 && JSON.stringify(stack.at(-1))===room.lastDrawn[type]){
        const index=rand(stack.length-1);
        [stack[index],stack[stack.length-1]]=[stack.at(-1),stack[index]];
      }
    }
    const card=room.cards[type].pop();
    room.lastDrawn[type]=JSON.stringify(card);
    return card;
  }
  function check(condition, message = 'Deze actie kan nu niet.') {
    if (!condition) throw new Error(message);
  }
  function create(settings = {}) {
    const room = { phase: 'lobby', players: [], host: null, counter: 0,
      settings: { mode: 'mix', rounds: 12, sips: true }, turn: 0, round: null };
    configure(room, settings);
    return room;
  }
  function configure(room, settings) {
    check(room.phase === 'lobby');
    const {mode, rounds, sips} = {...room.settings, ...settings};
    check(Object.hasOwn(modes, mode) && typeof mode === 'string' &&
      [6,12,18].includes(rounds) && typeof sips === 'boolean', 'Ongeldige spelinstellingen.');
    room.settings = {mode, rounds, sips};
  }
  function add(room, raw) {
    check(room.phase === 'lobby', 'Dit spel is al begonnen. Wacht tot de volgende partij.');
    check(room.players.length < 12, 'De kamer zit vol. Er kunnen 12 spelers meedoen.');
    const name = typeof raw === 'string' ? raw.trim().replace(/\s+/gu, ' ') : '';
    check(name && name.length <= 18 && !/[\p{Cc}\p{Cf}]/u.test(name.replaceAll('\u200d','')), 'Vul een naam van maximaal 18 tekens in.');
    check(!room.players.some(p => p.name.toLowerCase() === name.toLowerCase()), 'Die naam doet al mee. Kies een andere naam.');
    const id = 'p' + ++room.counter;
    const color = Array.from({length:12}, (_,i) => i).find(i => !room.players.some(p => p.color === i));
    room.players.push({id, name, color, score: 0});
    room.host ??= id;
    return id;
  }
  function leave(room, id) {
    const index = room.players.findIndex(p=>p.id===id);
    room.players = room.players.filter(p => p.id !== id);
    if (room.host === id) room.host = room.players[0]?.id || null;
    if (room.phase === 'lobby' || room.phase === 'end') return;
    if (room.players.length < 2) { reset(room); return; }
    if (room.phase === 'special') {
      if (room.settings.mode==='truth') {
        if (room.match.player===id) beginChallenge(room,(room.players[index]||room.players[0]).id);
      } else special.leave(room,id,index);
      return;
    }
    const r = room.round;
    if (room.phase === 'play') {
      delete r.answers[id];
      if (r.type === 'vote') {
        const i = r.ids.indexOf(id);
        r.ids.splice(i, 1);
        r.options.splice(i, 1);
        for (const [k,v] of Object.entries(r.answers)) {
          if (v === i) delete r.answers[k];
          if (v > i) r.answers[k]--;
        }
        room.turn++;
      }
      if (complete(room)) reveal(room);
    } else if (r.dealer === id && !r.target) r.dealer = null;
  }
  const complete = room => room.players.every(p => p.id in room.round.answers);
  function reset(room) {
    room.phase = 'lobby';
    room.round = null;
    room.match = null;
    room.players.forEach(p => p.score = 0);
  }
  function beginChallenge(room,player) {
    room.turn++;
    room.number++;
    room.phase='special';
    room.match={player,stage:'choice'};
  }
  function challengeAction(room,id,{kind,value,turn}) {
    const m=room.match, active=m.player===id, host=room.host===id;
    const index=room.players.findIndex(p=>p.id===m.player);
    check(turn===room.turn,'Deze beurt is al veranderd.');
    if(kind==='skip'||kind==='continue'){
      check((active||host) && (kind==='skip'||m.stage==='done'));
      return beginChallenge(room,room.players[(index+1)%room.players.length].id);
    }
    check(active,'Wacht op je eigen beurt.');
    if(kind==='challenge'){
      check(m.stage==='choice'&&['truth','dare'].includes(value));
      m.stage='card';
      m.side=value;
      m.text=draw(room,value);
      m.canSwap=true;
    }else if(kind==='swap-card'){
      check(m.stage==='card'&&m.canSwap);
      m.text=draw(room,m.side);
      m.canSwap=false;
    }else if(kind==='done'){
      check(m.stage==='card');
      room.players[index].score++;
      m.stage='done';
    }else if(kind==='reward'){
      const target=room.players.find(p=>p.id===value);
      check(m.stage==='done'&&room.settings.sips&&!m.recipient&&target&&target.id!==id);
      m.recipient=target.name;
    }else check(false);
    room.turn++;
  }
  function start(room) {
    check(room.phase === 'lobby' && room.players.length >= 2, 'Je hebt minstens twee spelers nodig.');
    const {mode, rounds} = room.settings;
    if (Object.hasOwn(special.modes,mode)) return special.start(room);
    room.cards={};
    room.lastDrawn={};
    room.number=0;
    if(mode==='truth') return beginChallenge(room,room.players[0].id);
    room.order = [];
    while (!endless(mode) && room.order.length < rounds) {
      const batch = mode === 'mix' ? shuffle(types) : [mode];
      if (batch.length > 1 && batch[0] === room.order.at(-1)) batch.reverse();
      room.order.push(...batch);
    }
    next(room);
  }
  const playingCard = value => ({rank: ranks[value], suit: sample(suits)});
  function next(room) {
    const mode=room.settings.mode;
    if (!endless(mode) && room.number >= room.settings.rounds) { room.phase = 'end'; return; }
    const type = endless(mode) ? mode : room.order[room.number];
    room.number++;
    room.turn++;
    room.phase = 'play';
    const item = decks[type] ? draw(room,type) : null;
    const r = room.round = {type, answers: {}, stakes: {}, dealer: null, target: null};
    switch(type) {
      case 'vote':
        r.question = item;
        r.options = room.players.map(p => p.name);
        r.ids = room.players.map(p => p.id);
        break;
      case 'dilemma':
        r.question = 'Wat kies je liever?';
        r.options = item;
        break;
      case 'never':
        r.question = 'Nooit heb ik ' + item;
        r.options = ['Wel gedaan', 'Nooit gedaan'];
        break;
      case 'quiz':
        r.question = item[0];
        r.options = shuffle(item.slice(1));
        r.correct = r.options.indexOf(item[1]);
        break;
      case 'higher': {
        const a = 1 + rand(11);
        const b = (a + 1 + rand(12)) % 13;
        r.question = 'Is de volgende kaart hoger of lager?';
        r.options = ['Hoger', 'Lager'];
        r.card = playingCard(a);
        r.hidden = playingCard(b);
        r.correct = b > a ? 0 : 1;
        break;
      }
      case 'adult':
        [r.question,r.followUp] = item;
        r.options = ['Ja','Nee'];
        break;
    }
  }
  function reveal(room) {
    const r = room.round;
    const counts = r.options.map(() => 0);
    for (const v of Object.values(r.answers)) if (v >= 0) counts[v]++;
    const top = Math.max(...counts);
    const personal = r.type==='never' || r.type==='adult';
    const good = counts.map((n,i) => personal ? true :
      r.correct !== undefined ? i === r.correct : top > 0 && n === top);
    const points = 1;
    const winners = room.players.filter(p => good[r.answers[p.id]]);
    for (const p of room.players) {
      if (winners.includes(p)) p.score += points * (r.stakes[p.id]?2:1);
      else if (r.stakes[p.id]) p.score--;
    }
    r.result = {counts, good, points, followUp:r.followUp, hidden:r.hidden};
    if (room.settings.sips && !personal && winners.length) {
      r.dealer = sample(winners).id;
    }
    room.phase = 'result';
  }
  function act(room, id, action) {
    check(room.players.some(p => p.id === id), 'Je zit niet meer in de kamer.');
    const r = room.round;
    const host = id === room.host;
    const {kind, value, turn} = action;
    if(kind==='finish'){
      check(host && endless(room.settings.mode) && ['play','result','special'].includes(room.phase) && turn===room.turn);
      room.phase='end';
      room.turn++;
      return;
    }
    if (room.phase==='special' && kind!=='reset') {
      if(room.settings.mode==='truth')return challengeAction(room,id,action);
      return special.act(room,id,action,check);
    }
    if (['answer','reveal','give','next'].includes(kind)) check(turn === room.turn, 'De ronde is veranderd.');
    switch(kind) {
      case 'configure': check(host); configure(room, value); break;
      case 'start': check(host); start(room); break;
      case 'answer':
        check(room.phase === 'play' && !(id in r.answers));
        check(Number.isInteger(value) && value >= -1 && value < r.options.length);
        if(action.double && value>=0 && ['higher','quiz'].includes(r.type)) r.stakes[id]=true;
        r.answers[id] = value;
        if (complete(room)) reveal(room);
        break;
      case 'reveal':
        check(host && room.phase === 'play' && Object.keys(r.answers).length);
        reveal(room);
        break;
      case 'give':
        check(room.phase === 'result' && id === r.dealer && !r.target);
        check(value === 'pass' || (value !== id && room.players.some(p => p.id === value)));
        r.target = value === 'pass' ? 'pass' : room.players.find(p => p.id === value).id;
        break;
      case 'next':
        check(host && room.phase === 'result'); next(room); break;
      case 'reset':
        check(host && room.phase !== 'lobby'); reset(room); break;
      default: throw new Error('Onbekende spelactie.');
    }
  }
  // Project only public fields and the viewer's own vote. Never send the shuffled deck.
  function view(room, id) {
    const {phase, host, settings, players, number, turn} = room;
    const v = {phase, host, settings, players, number, turn, me:id};
    if (phase==='special') v.match=settings.mode==='truth'?{...room.match}:special.view(room);
    const r = room.round;
    if (r && phase !== 'end') {
      const {type, question, options, card, ids, dealer, target, result} = r;
      v.round = {type, question, options, card, ids, dealer, target, result,
        mine:r.answers[id], doubled:!!r.stakes[id], answered:Object.keys(r.answers).length};
    }
    return v;
  }
  return {modes, types, endless, create, add, leave, act, view};
})();
if (typeof module !== 'undefined') module.exports = Game;
