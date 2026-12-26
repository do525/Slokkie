/* =========================
   js/app.js
   Hoofdbesturing, Audio, Carrousel & Setup (1 apparaat + multi-device)
   ========================= */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}

function playTone(freq = 520, type = 'sine', dur = 0.12, gainVal = 0.12) {
  if (!state.soundOn) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(Playfield.output());
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function playAlarmBellSound() {
  [880, 1174, 1567].forEach((f, idx) => setTimeout(() => playTone(f, 'triangle', 0.25, 0.14), idx * 90));
}

function playExplosionSound() {
  [160, 110, 75].forEach((f, idx) => setTimeout(() => playTone(f, 'sawtooth', 0.28, 0.18), idx * 70));
}

const questionHistory = new Set();
const questionDecks = new Map();
const recentPrompts = [];
// Een potje telt zijn eigen beurten. De volgorde van gespeelde kaarten blijft
// per taal en stapel bewaard, ook als je via het menu een nieuw potje begint.
const playedDecks = new Map();
const sentenceHistory = new Map();

function questionIdentity(item) {
  let value = item;
  if (Array.isArray(item)) value = typeof item[0] === 'boolean' ? item[1] : JSON.stringify(item);
  else if (item && typeof item === 'object') value = item.text ?? item.question ?? item.q ?? item.prompt ?? item.word ?? item.value ?? JSON.stringify(item);
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase(SlokziLang.current)
    .replace(/[\p{P}\s]+/gu, ' ').trim();
}
function resetQuestionSession() {
  questionHistory.clear();
  questionDecks.clear();
  recentPrompts.length = 0;
  state.questionGameEnded = false;
}
function markPlayed(memory, id) {
  memory.played.add(id);
  memory.last = id;
  const parts = memory.rows?.[id];
  if (!parts) return;
  // Dezelfde zinnen hebben in alle vijf talen een vaste index. Een nieuwe
  // combinatie van twee bekende zinnen voelt vaak als dezelfde vraag.
  const turn = ++memory.sentences.turn;
  memory.sentences.seen.set(parts[0], turn);
  memory.sentences.seen.set(parts.at(-1), turn);
}
function questionMemory(poolKey, list) {
  // Het vragenbord bevat een gefilterde versie van dezelfde themastapel.
  const pool = poolKey.replace(/^gb_vmr_/, 'vmr_');
  const lang = SlokziLang.current;
  const name = 'slokzi.questions.v1.' + lang + '.' + pool;
  if (playedDecks.has(name)) return playedDecks.get(name);
  const theme = pool.startsWith('vmr_') ? pool.slice(4) : null;
  const rows = theme && slCardIndex[theme];
  const count = rows?.length ?? list.length;
  // Grappig, Spicy, Extreem en Diep delen een deel van hun slotvragen.
  if (!sentenceHistory.has(lang)) sentenceHistory.set(lang, {seen:new Map(), turn:0});
  const memory = {name, rows, count, played:new Set(), sentences:sentenceHistory.get(lang), cycleStart:0, last:-1};
  try {
    const saved = JSON.parse(localStorage.getItem(name));
    if (Array.isArray(saved) && saved.length <= count) {
      for (const id of saved) {
        if (Number.isInteger(id) && id >= 0 && id < count) markPlayed(memory, id);
      }
    }
  } catch {} // Blijf ook spelen als de browser lokale opslag blokkeert.
  playedDecks.set(name, memory);
  return memory;
}

function remainingQuestions(poolKey, list) {
  let deck = questionDecks.get(poolKey);
  if (!deck || deck.list !== list || deck.size !== list.length) {
    const memory = questionMemory(poolKey, list);
    const original = poolKey.startsWith('gb_vmr_') ? VMR_POOL[poolKey.slice('gb_vmr_'.length)] : null;
    const ids = original && new Map(original.map((item, i) => [item, i]));
    const cards = [];
    const copies = new Map();
    list.forEach((item, index) => {
      const key = questionIdentity(item);
      if (!key || questionHistory.has(key)) return;
      const id = ids ? ids.get(item) : index;
      const parts = memory.rows?.[id];
      const last = parts?.at(-1);
      if (last != null) copies.set(last, (copies.get(last) || 0) + 1);
      const words = key.split(' ');
      cards.push({index, id, key, first:parts?.[0], last,
        start:words.slice(0, 5).join(' '), end:words.slice(-5).join(' ')});
    });
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    deck = {list, size:list.length, cards, memory, copies, ids};
    questionDecks.set(poolKey, deck);
  }
  // Eén kaart kan zowel bij een vraagvak als bij een spicy vak horen.
  const cards = deck.cards;
  while (cards.length && questionHistory.has(cards[cards.length - 1].key)) cards.pop();
  return cards;
}
function hasUnusedQuestion(poolKey, list) {
  return Array.isArray(list) && remainingQuestions(poolKey, list).length > 0;
}
function drawUnique(poolKey, list) {
  if (state.questionGameEnded || !Array.isArray(list)) return null;
  const cards = remainingQuestions(poolKey, list);
  if (!cards.length) return null;
  const {memory, copies, ids} = questionDecks.get(poolKey);
  const {played, sentences:{seen, turn}} = memory;
  // Pas na de laatste beschikbare kaart een nieuwe cyclus beginnen. Laat
  // de overige thema's en de kaarten van het huidige potje met rust.
  if (!cards.some(c => !played.has(c.id) && !questionHistory.has(c.key))) {
    if (ids) list.forEach(item => played.delete(ids.get(item)));
    else played.clear();
    memory.cycleStart = turn;
  }
  const starts = new Set(recentPrompts.map(c => c.start));
  const ends = new Set(recentPrompts.map(c => c.end));
  const recentQuestions = new Set(recentPrompts.map(c => c.last));
  let chosen = -1, bestRank = Infinity, bestGap = -1;
  for (let i = cards.length - 1; i >= 0; i--) {
    const card = cards[i];
    if (played.has(card.id) || questionHistory.has(card.key)) continue;
    // Eerst nieuwe situaties én slotvragen. Ook tussen thema's dezelfde
    // vraagvorm liever niet direct opnieuw tonen.
    const lastUse = Math.max(seen.get(card.first) || 0, seen.get(card.last) || 0);
    const recency = lastUse > memory.cycleStart ? lastUse : 0;
    const similar = starts.has(card.start) || ends.has(card.end) ||
      (card.last != null && recentQuestions.has(card.last));
    const rank = card.id === memory.last ? 4 : Number(recency > 0) * 2 + Number(similar);
    // Veelgebruikte slotvragen eerder spreiden, zodat ze niet allemaal
    // overblijven voor de laatste beurten. Bij gelijke stand beslist de shuffle.
    const gap = (turn + 1 - recency) * (copies.get(card.last) || 1);
    if (rank < bestRank || (rank === bestRank && gap > bestGap)) {
      chosen = i;
      bestRank = rank;
      bestGap = gap;
      if (!rank) break;
    }
  }
  if (chosen < 0) return null;
  const [card] = cards.splice(chosen, 1);
  if (card.last != null) copies.set(card.last, copies.get(card.last) - 1);
  questionHistory.add(card.key);
  markPlayed(memory, card.id);
  try {
    // Eigen kaarten staan achter de vaste stapel en blijven alleen in het geheugen.
    localStorage.setItem(memory.name, JSON.stringify([...played].filter(id => id < memory.count)));
  } catch {}
  recentPrompts.push(card);
  if (recentPrompts.length > 12) recentPrompts.shift();
  return list[card.index];
}
function endQuestionGame(manual=false) {
  state.questionGameEnded = true;
  clearActiveTimers();
  document.getElementById('goose-action-modal')?.classList.remove('open');
  document.getElementById('goose-dice-overlay')?.classList.remove('show');
  const count=questionHistory.size;
  Uitslag.show({
    title:manual?slText("Ronde klaar!"):slText("Stapel op!"),
    headline:GAMES.find(g=>g.id===state.currentGameId).title,
    detail:count===1?slText("1 kaart gespeeld."):count+` ${slText("kaarten gespeeld.")}`
  });
}


function currentPlayer() {
  return state.players[state.turnIndex % state.players.length];
}

function nextTurn() {
  state.turnIndex = (state.turnIndex + 1) % state.players.length;
  if (window.roomEngine && window.roomEngine.connected && window.roomSession.isHost) {
    window.roomEngine.publishTurn();
  }
  if (typeof enforceMyTurnOnStage === 'function') {
    setTimeout(enforceMyTurnOnStage, 30);
  }
}

function shareSip() {
  showToast(slText("🍻 {0} mag 1 slok uitdelen!",currentPlayer().name));
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

let activeTimers = [];
function clearActiveTimers() {
  activeTimers.forEach(id => { clearInterval(id); clearTimeout(id); cancelAnimationFrame(id); });
  activeTimers = [];
}

function requestTrackedAnimationFrame(callback) {
  let frameId;
  frameId = requestAnimationFrame((time) => {
    const index = activeTimers.indexOf(frameId);
    if (index >= 0) activeTimers.splice(index, 1);
    callback(time);
  });
  activeTimers.push(frameId);
  return frameId;
}

function setTrackedTimeout(callback, delay) {
  let timerId;
  timerId = setTimeout(() => {
    const index = activeTimers.indexOf(timerId);
    if (index >= 0) activeTimers.splice(index, 1);
    callback();
  }, delay);
  activeTimers.push(timerId);
  return timerId;
}

function showScreen(id) {
  document.querySelector('.play-sparks')?.remove();
  if(id!=='game-screen')document.querySelector('#game-stage .end-stage')?.remove();
  if(id!=='game-screen' && window.Festival?.active()) Festival.leave();
  if (typeof releaseGameWebGL === 'function') releaseGameWebGL();
  if (id !== 'game-screen' && document.getElementById('game-screen')?.classList.contains('active')) {
    window.stopKartRace?.();
    if (window.roomEngine?.connected && window.roomSession?.isHost && window.roomEngine.publishedGameId) {
      window.roomEngine.leavingGame=window.roomEngine.prepareGameStart().catch(() => showToast(slText("Kon het spel niet afsluiten. Controleer je verbinding.")));
    }
  }
  clearActiveTimers();
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.inert = s.id !== id;
  });
  const target = document.getElementById(id);
  if (id === 'game-screen') {
    const game = GAMES.find(g => g.id === state.currentGameId);
    target.dataset.game = state.currentGameId;
    target.style.setProperty('--game-color', game?.color || '#00f5d4');
    document.getElementById('game-stage').scrollTop = 0;
  }
  if (target) target.classList.add('active');
  Spotlight.show(id);
  if(id==='game-screen')Playfield.cue('start');
}

window.enterHub = function() {
  playTone(620, 'triangle', 0.14);
  if(document.getElementById('splash-screen').classList.contains('active') && document.querySelector('.library .lib-grid')) buildGameLibrary();
  showScreen('hub-screen');
};

window.toggleSoundMute = function(btnEl) {
  state.soundOn = !state.soundOn;
  Playfield.sync();
  if(state.soundOn)Playfield.cue('tap');
  const target = btnEl || document.getElementById('sound-toggle-btn');
  if (target) {
    target.textContent = state.soundOn ? '🔊' : '🔇';
    target.setAttribute('aria-pressed', String(state.soundOn));
  }
  showToast(state.soundOn ? slText("Geluid aan 🔊") : slText("Geluid uit 🔇"));
};

window.openAllGamesOverview = function() {
  const panel = document.getElementById('all-games-modal-panel');
  const grid = document.getElementById('all-games-modal-grid');
  if (grid) {
    grid.innerHTML = GAMES.map((g, idx) => `
      <div class="quick-game-tile" style="border-color:${g.color}55;" onclick="event.stopPropagation();closeAllGamesOverview();openSetup('${g.id}')">
        <span class="quick-tile-num" style="color:${g.color};">#${idx + 1}</span>
        ${GAME_ART[g.id] || ''}
        <div class="quick-tile-name">${g.title}</div>
      </div>
    `).join('');
  }
  if (panel) panel.classList.add('open');
  if (grid) grid.scrollTop = 0;
};

window.closeAllGamesOverview = function() {
  document.getElementById('all-games-modal-panel')?.classList.remove('open');
};

function renderCarousel() {
  buildGameLibrary();
}

function openRules(gameId) {
  const g = GAMES.find(x => x.id === gameId) || GAMES[0];
  if(Spotlight.enabled())document.getElementById('sp-rules-art').innerHTML=Spotlight.art(g.id);
  document.getElementById('rules-modal-title').textContent = slText("{0} — Spelregels",g.title);
  document.getElementById('rules-modal-text').textContent = g.rules;
  document.getElementById('rules-modal').classList.add('open');
}

function openSetup(gameId) {
  // Alleen blokkeren als je in een QR-kamer zit als gast (niet de host)
  if (window.liveRoom && window.liveRoom.code && window.roomSession && !window.roomSession.isHost) {
    showToast(slText("👑 Alleen de spelleider (Host) kiest het spel!"));
    return;
  }

  resetQuestionSession();
  if(!GAMES.some(g=>g.id===gameId))return;
  state.currentGameId = gameId;
  const g = GAMES.find(x => x.id === gameId) || GAMES[0];
  document.getElementById('setup-art').innerHTML = GAME_ART[gameId] || '';
  document.getElementById('setup-title').textContent = g.title;
  const sub = document.getElementById('setup-sub');
  sub.textContent = g.sub;
  document.getElementById('kart-practice').hidden=gameId!=='kartRace'||!!window.roomEngine?.connected;
  const isFacts=false;
  document.getElementById('start-game-btn').hidden = isFacts;
  document.getElementById('start-game-btn').disabled = false;
  document.getElementById('setup-screen').classList.toggle('fact-setup', isFacts);
  document.getElementById('setup-screen').classList.toggle('vmr-setup', gameId === 'vraagMaarRaak');
  const group = document.getElementById('vraag-keuze');
  group.hidden = !VRAAG_SPELLEN.includes(g);
  for (const option of group.querySelectorAll('[data-vraag-spel]')) {
    option.setAttribute('aria-pressed',String(option.dataset.vraagSpel===gameId));
  }
  document.getElementById('vmr-categories-section').style.display = gameId === 'vraagMaarRaak' ? 'block' : 'none';
  if (gameId === 'vraagMaarRaak') renderVmrCategorySelector();
  document.getElementById('verboden-diff-section').hidden = gameId !== 'verbodenWoord';
  const settings = document.querySelector('#setup-screen .setup-scroll');
  settings.scrollTop = 0;
  settings.classList.toggle('simple-setup', group.hidden && !isFacts && ![...settings.querySelectorAll(':scope > .section-box')].some(s => s.style.display !== 'none'));
  showScreen('setup-screen');
}

let vmrGroup = 'basis';
function renderVmrCategorySelector() {
  const grid = document.getElementById('vmr-cat-grid');
  grid.innerHTML = VMR_CATEGORIES.filter(c => (c.group || 'basis') === vmrGroup).map(c => `
    <button class="vmr-cat-chip" type="button" data-vmr-cat="${c.id}" style="--vmr-color:${c.color}">
      <span aria-hidden="true">${c.emoji}</span><span>${c.name.replace('Jeugdsentiment','Jeugd&shy;sentiment')}</span>
    </button>`).join('');
  updateVmrSelection();
}

function updateVmrSelection() {
  const selected = new Set(state.vmrSelectedCats);
  for (const button of document.querySelectorAll('[data-vmr-group]')) {
    const group = button.dataset.vmrGroup;
    const categories = VMR_CATEGORIES.filter(c => (c.group || 'basis') === group);
    const count = categories.filter(c => selected.has(c.id)).length;
    button.querySelector('span').textContent = count + '/' + categories.length;
    button.setAttribute('aria-pressed', String(vmrGroup === group));
  }
  for (const button of document.querySelectorAll('[data-vmr-cat]')) {
    const active = selected.has(button.dataset.vmrCat);
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  const amount=Array.from(selected).reduce((sum,id)=>sum+VMR_POOL[id].length,0);
  document.getElementById('vmr-count').textContent = selected.size ? amount.toLocaleString(SlokziLang.current) + ` ${slText("kaarten")}` : slText("Kies minimaal 1");
  document.getElementById('vmr-toggle-all-btn').disabled = selected.size === VMR_CATEGORIES.length;
  document.getElementById('vmr-clear').disabled = !selected.size;
  document.getElementById('start-game-btn').disabled = !selected.size;
}

function setupVmrPicker() {
  const levels=document.querySelectorAll('[data-vw-diff]');
  for(const button of levels) button.onclick=()=>{
    state.verbodenDiff=button.dataset.vwDiff;
    for(const level of levels)level.setAttribute('aria-pressed',String(level===button));
  };
  const choices = document.getElementById('vraag-spellen');
  for(const game of VRAAG_SPELLEN){
    const option=document.createElement('button');
    option.type='button';
    option.dataset.vraagSpel=game.id;
    option.innerHTML=Spotlight.art(game.id);
    const label=document.createElement('span');
    label.textContent=game.parent?game.title:slText("Vragenkaarten");
    option.append(label);
    option.onclick=()=>{if(state.currentGameId!==game.id)openSetup(game.id);};
    choices.append(option);
  }
  for (const button of document.querySelectorAll('[data-vmr-group]')) {
    button.onclick = () => {
      vmrGroup = button.dataset.vmrGroup;
      renderVmrCategorySelector();
    };
  }
  document.getElementById('vmr-cat-grid').onclick = event => {
    const id = event.target.closest('[data-vmr-cat]')?.dataset.vmrCat;
    if (!id) return;
    const selected = state.vmrSelectedCats;
    if (selected.includes(id)) selected.splice(selected.indexOf(id), 1);
    else selected.push(id);
    updateVmrSelection();
  };
  document.getElementById('vmr-toggle-all-btn').onclick = () => {
    state.vmrSelectedCats = VMR_CATEGORIES.map(c => c.id);
    updateVmrSelection();
  };
  document.getElementById('vmr-clear').onclick = () => {
    state.vmrSelectedCats = [];
    updateVmrSelection();
  };
  const select = document.getElementById('custom-q-cat-select');
  for (const c of VMR_CATEGORIES) {
    select.add(new Option(c.emoji + ' ' + c.name + (c.id === 'nooitHebIkOoit' ? ' (18+)' : ''), c.id));
  }
  select.value = 'grappigeVragen';
}

let editingPlayer = null;
function editPlayer(player) {
  editingPlayer = player;
  const input = document.getElementById('player-name-input');
  input.value = player?.name || '';
  state.selectedAvatar = player?.avatar || AVATARS[0];
  document.getElementById('selected-char-btn-icon').textContent = state.selectedAvatar;
  const save = document.getElementById('add-player-btn');
  save.textContent = player ? '✓' : '+';
  save.setAttribute('aria-label', player ? slText("Wijzigingen opslaan") : slText("Speler toevoegen"));
  document.getElementById('cancel-player-edit').hidden = !player;
  if (player) input.select();
}

function openPlayersModal() {
  editPlayer(null);
  renderPlayerChips();
  document.getElementById('players-modal').classList.add('open');
  document.querySelector('#players-modal .circle-icon-btn').focus();
}

function closePlayersModal() {
  document.getElementById('players-modal').classList.remove('open');
  (document.querySelector('#setup-screen.active #sp-players')||document.getElementById('players-btn')).focus();
}

function renderPlayerChips() {
  const inRoom=Boolean(window.roomEngine?.connected && window.liveRoom?.code);
  document.getElementById('local-roster').hidden = inRoom;
  document.getElementById('room-roster-hint').hidden = !inRoom;
  document.getElementById('player-count-badge').textContent = state.players.length;
  const list = document.getElementById('player-chips');
  list.replaceChildren();
  state.players.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'player-chip';
    const name = document.createElement(inRoom ? 'span' : 'button');
    name.textContent = player.avatar + '  ' + player.name;
    if (!inRoom) {
      name.type = 'button';
      name.onclick = () => editPlayer(player);
      name.setAttribute('aria-label', player.name + ` ${slText("wijzigen")}`);
    }
    row.append(name);
    if (!inRoom && state.players.length > 2) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'chip-remove';
      remove.setAttribute('aria-label', player.name + ` ${slText("verwijderen")}`);
      remove.textContent = '✕';
      remove.onclick = () => removePlayer(index);
      row.append(remove);
    }
    list.append(row);
  });
}

window.removePlayer = (idx) => {
  if(window.roomEngine?.connected) return;
  if (state.players.length <= 2) return;
  if (editingPlayer === state.players[idx]) editPlayer(null);
  state.players.splice(idx, 1);
  renderPlayerChips();
};

window.openCharPickerModal = () => {
  const grid = document.getElementById('char-picker-30-grid');
  if (grid) {
    grid.innerHTML = AVATARS.map(av => `<button type="button" onclick="state.selectedAvatar='${av}';document.getElementById('selected-char-btn-icon').textContent='${av}';document.getElementById('char-picker-modal').classList.remove('open');" style="height:44px;border-radius:12px;border:1.5px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.05);font-size:1.35rem;cursor:pointer;">${av}</button>`).join('');
  }
  document.getElementById('char-picker-modal').classList.add('open');
};

function addPlayerFromInput() {
  if(window.roomEngine?.connected){showToast(slText("Gebruik QR Koppel om spelers toe te voegen."));return;}
  const inp = document.getElementById('player-name-input');
  const val = inp.value.trim();
  if (!validPlayerName(val)) { showToast(slText("Kies een naam van maximaal 16 tekens zonder speciale tekens.")); return; }
  const profile = { name: val, avatar: state.selectedAvatar || '🦁' };
  if (editingPlayer) {
    if (editingPlayer.name !== val) delete editingPlayer.defaultName;
    Object.assign(editingPlayer, profile);
  }
  else state.players.push({ ...profile });
  editPlayer(null);
  renderPlayerChips();
  inp.focus();
}

window._baseStartCurrentGame = function() {
  const g = GAMES.find(x => x.id === state.currentGameId) || GAMES[0];
  document.getElementById('active-game-title').textContent = g.title.toUpperCase();
  showScreen('game-screen');

  try {
  const runners={kartRace:window.initKartRace,ganzenbord:initGanzenbord,krokodil:initKrokodil,vierkant:initVierkant,kingsen:initKingsen,bussen:initBussen,paardenrace:initGokspellen};
  if(Festival.has(g.id))Festival.start(g.id);
  else if(g.id==='truthOrDare')renderTruthOrDare();
  else runners[g.id]();
  } catch (err) {
    console.error('Spel kon niet worden getekend:', err);
    const stage = document.getElementById('game-stage');
    if (stage) {
      const card = document.createElement('div');
      card.className = 'prompt-card';
      card.style.cssText = 'margin:auto;max-width:560px;text-align:center;border-color:var(--neon-pink);';
      const title = document.createElement('div');
      title.className = 'prompt-category';
      title.textContent = slText("SPEL KON NIET STARTEN");
      const message = document.createElement('div');
      message.className = 'prompt-text';
      message.style.cssText = 'font-size:.9rem;overflow-wrap:anywhere;';
      message.textContent = `${err.name || slText("Fout")}: ${err.message || err}`;
      card.append(title, message);
      stage.replaceChildren(card);
    }
  }
};

let gameStartPending = false;
async function startCurrentGame() {
  if (gameStartPending) return;
  gameStartPending = true;
  try { await startCurrentGameInternal(); } finally { gameStartPending = false; }
}
async function startCurrentGameInternal() {
  if(Spotlight.enabled()&&document.getElementById('setup-screen').classList.contains('active')&&document.getElementById('sp-hint').dataset.adjust==='yes'){
    if(window.roomEngine?.connected)return openQrModal();
    openPlayersModal();return;
  }
  if (state.currentGameId === 'vraagMaarRaak' && !state.vmrSelectedCats.length) return showToast(slText("Kies minstens één thema."));
  if(Festival.needsGroup(state.currentGameId)&&state.players.length<2)return showToast(slText("Voeg eerst een tweede speler toe."));
  if (state.currentGameId === 'kartRace' && !(window.roomEngine?.connected && window.roomSession?.isHost)) {
    showToast(slText("📱 Maak eerst een QR-kamer en laat je vrienden joinen."));
    window.openQrModal?.();
    return;
  }
  const inRoomAsHost = Boolean(window.roomEngine?.connected && window.roomSession?.isHost);
  if (inRoomAsHost) {
    if(!state.players.length)return showToast(slText("Wacht tot er minstens één speler in de kamer is."));
    state.turnIndex=0;
    try {
      await window.roomEngine.leavingGame;
      await window.roomEngine.prepareGameStart(state.currentGameId);
    } catch (error) {
      showToast(slText("⚠️ De kamer kon niet veilig naar een nieuw spel wisselen. Probeer opnieuw."));
      return;
    }
  }
  // Ook op 1 apparaat direct speelbaar!
  state.turnIndex=0;
  window._baseStartCurrentGame();
  if (window.roomEngine && window.roomEngine.connected && window.roomSession.isHost) {
    try { await window.roomEngine.publishGame(); }
    catch (error) {
      await window.roomEngine.prepareGameStart().catch(() => {});
      showToast(slText("⚠️ Spelstatus kon niet worden gedeeld. Probeer opnieuw."));
    }
  }
  if (typeof enforceMyTurnOnStage === 'function') {
    enforceMyTurnOnStage();
  }
}

function renderCustomQuestionCounts() {
  const grid = document.getElementById('cat-counts-grid');
  if (!grid || typeof VMR_CATEGORIES === 'undefined') return;
  grid.innerHTML = VMR_CATEGORIES.map(category => {
    const count = Array.isArray(VMR_POOL[category.id]) ? VMR_POOL[category.id].length : 0;
    return `<div>${category.emoji} ${category.name} <strong>(${count})</strong></div>`;
  }).join('');
}

window.saveCustomQuestions = function() {
  const categoryId = document.getElementById('custom-q-cat-select')?.value;
  const textarea = document.getElementById('custom-q-textarea');
  const lines = (textarea?.value || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!categoryId || !lines.length) { showToast(slText("⚠️ Vul minimaal één vraag in!")); return; }
  if (!Array.isArray(VMR_POOL[categoryId])) VMR_POOL[categoryId] = [];
  const known = new Set(Object.values(VMR_POOL).flat().map(questionIdentity));
  let added = 0;
  lines.forEach(line => {
    const key = questionIdentity(line);
    if (key && !known.has(key)) {
      known.add(key);
      VMR_POOL[categoryId].push(line);
      added++;
    }
  });
  if (textarea) textarea.value = '';
  renderCustomQuestionCounts();
  if (state.currentGameId === 'vraagMaarRaak') updateVmrSelection();
  document.getElementById('add-questions-modal')?.classList.remove('open');
  showToast(added ? slText("✅ {0} vraag{1} toegevoegd!",added,SlokziLang.current !== 'nl' || added === 1 ? '' : 'en') : slText("ℹ️ Deze vragen staan al in het spel."));
};

window.openAddQuestionsModal = () => {
  renderCustomQuestionCounts();
  document.getElementById('add-questions-modal').classList.add('open');
};

function bootApp() {
  renderCarousel();
  Playfield.init();
  setupVmrPicker();
  SlokziLang.init();

  document.querySelectorAll('.screen').forEach(s => { s.inert = !s.classList.contains('active'); });
  document.getElementById('ready-count').textContent = GAMES.length;
  document.getElementById('splash-screen').onclick = event => {
    if (event.target.closest('footer, #ready-join, .sl-language')) return;
    enterHub();
    if (event.detail === 0) document.querySelector('[data-filter=party],#on-stage .go,.feature-wrap .go,.boards button')?.focus({preventScroll:true});
  };
  document.getElementById('ready-join').onclick = () => {
    enterHub();
    window.openQrModal();
    const input = document.getElementById('join-room-code-input');
    if (!window.roomEngine.connected && input) input.focus();
  };

  document.getElementById('players-btn').addEventListener('click', openPlayersModal);
  document.getElementById('player-form').addEventListener('submit', event => {
    event.preventDefault();
    addPlayerFromInput();
  });
  document.getElementById('cancel-player-edit').addEventListener('click', () => editPlayer(null));
  document.getElementById('kart-practice')?.addEventListener('click', window.practiceKartRace);
  document.getElementById('start-game-btn')?.addEventListener('click', startCurrentGame);
  document.getElementById('game-back-btn')?.addEventListener('click', () => showScreen('hub-screen'));
  document.getElementById('active-rules-btn')?.addEventListener('click', () => openRules(state.currentGameId));
  document.getElementById('close-rules-btn')?.addEventListener('click', () => document.getElementById('rules-modal').classList.remove('open'));
  document.getElementById('close-buddies-btn')?.addEventListener('click', () => document.getElementById('buddies-modal').classList.remove('open'));
  document.getElementById('close-add-q-btn')?.addEventListener('click', () => document.getElementById('add-questions-modal').classList.remove('open'));
  startScreen.removeEventListener('click',earlyChoice,true);
  const pending=startScreen.querySelector('button[aria-busy]');
  pending?.removeAttribute('aria-busy');
  if(pending&&!roomSession.pendingRoomCode)pending.click();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}

