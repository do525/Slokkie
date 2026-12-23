const GOK_PAARDEN = [
  {suit:'S', sym:'♠', name:slText("Schoppen"), color:'#67e8f9'},
  {suit:'C', sym:'♣', name:slText("Klaveren"), color:'#86efac'},
  {suit:'H', sym:'♥', name:slText("Harten"), color:'#fda4af'},
  {suit:'D', sym:'♦', name:slText("Ruiten"), color:'#fde047'}
];

const GOKSPELLEN = {
  paardenrace: {id:'race', icon:'🏇', title:slText("Paardenrace"), color:'#5de5bd', sub:slText("Kies je aas"), rule:slText("Elke kaart zet de bijbehorende aas één stap vooruit. Wie haalt als eerste de finish?"), get options(){return GOK_PAARDEN.map(h => 'A'+h.sym+' '+h.name);}},
};

function initGokspellen() {
  const gameId = state.currentGameId;
  const game = GOKSPELLEN[gameId];
  const stage = document.getElementById("game-stage");
  const horses = GOK_PAARDEN;
  const finish = 7;
  const safe = name => String(name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  let phase, bets, choice, stake, deck, positions, card, bank, hand, result;
  const amount = n => n + (n === 1 ? ` ${slText("slok")}` : ` ${slText("slokken")}`);
  const connected = () => window.roomEngine?.connected;
  const publish = () => {
    if (connected()) window.roomEngine.publishTurn().catch(() => showToast(slText("Kon de spelstand niet delen.")));
  };

  function show(content) {
    const previous = stage.querySelector('[data-gok-phase]')?.dataset.gokPhase;
    stage.innerHTML = `<section class="gok" data-gok-phase="${phase}" style="--accent:${game.color}">${content}</section>`;
    if (previous !== phase) stage.scrollTop = 0;
    if (connected()) enforceMyTurnOnStage();
  }

  function start() {
    phase = 'bets';
    bets = [];
    state.turnIndex = 0;
    choice = 0;
    stake = 1;
    result = null;
    card = null;
    positions = horses.map(() => 0);
    deck=createDeck52();render();
  }
  function confirm(){record();}
  function record(){
    const bet={player:currentPlayer(), choice, stake};
    bets.push(bet);
    if (bets.length < state.players.length) {
      choice = 0;
      stake = 1;
      phase = 'bets';
      nextTurn();
      render();
      return;
    }
    phase = 'reveal';
    Playfield.cue('card');render();later(drawRace,900);
  }
  function later(fn, ms) {
    setTrackedTimeout(() => {
      if (state.currentGameId === gameId && window.gokActie === act && phase === 'reveal') fn();
    }, ms);
  }

  function drawRace() {
    card = deck.pop();
    const i = horses.findIndex(h => h.suit === card.suit);
    positions[i]++;
    playTone(580, 'triangle', 0.07);
    if (positions[i] === finish) {
      result = {label:horses[i].name + ` ${slText("wint!")}`, wins:b => b.choice === i};
      finishRound();
    } else {
      render();
      later(drawRace, 1400);
    }
  }
  function finishRound() {
    phase = 'done';
    for (const b of bets) {
      b.outcome = result.tie || result.equal?.(b) ? 0 : result.wins(b) ? 1 : -1;
    }
    if(bets.some(b=>b.outcome>0))window.Playfield?.celebrate();else window.Playfield?.cue('move');
    render();
    const winners=bets.filter(b=>b.outcome>0);
    Uitslag.show({
      title:result.label,
      headline:Uitslag.winners(winners.map(b=>b.player))||slText("Geen winnaar"),
      detail:winners.length?slText("Wie goed zat, mag de inzet uitdelen."):slText("Niemand koos de winnende aas."),
      rows:bets.map(b=>({label:Uitslag.person(b.player)+' · '+game.options[b.choice],value:b.outcome>0?amount(b.stake):slText("Mis")}))
    });
    publish();
  }

  function raceBoard() {
    return `<div class="race-lanes">${horses.map((h,i) => `
      <div class="race-lane" style="--horse-color:${h.color}"><strong>A${h.sym}</strong><div class="race-track">
        ${Array.from({length:finish+1}, (_,j) => `<span class="race-step ${positions[i] === j ? 'occupied' : ''}">${positions[i] === j ? '🐎' : j === finish ? '🏁' : j || 'S'}</span>`).join('')}
      </div></div>`).join('')}</div>
      ${card ? `<div class="race-card-show">${renderPlayingCardHtml(card)}<strong>${card.suitName} +1</strong></div>` : ''}`;
  }
  function board(){return raceBoard();}
  function betControls() {
    const picking = phase === 'bets';
    return `<section class="gok-form">
      <h3>${safe(currentPlayer().name)} <small>${bets.length + 1} / ${state.players.length}</small></h3>
      ${picking ? `
        ${game.options ? `<div class="gok-options gok-${game.id}-options">${game.options.map((o,i) =>
          `<button aria-pressed="${choice===i}" onclick="gokActie('pick',${i})">${o}</button>`).join('')}</div>` : ''}
        <div class="gok-stake">${slHtml("Inzet · {0}",amount(stake))}</div>
        <div class="gok-options">${[1,2,3,4,5].map(n => `<button aria-pressed="${stake===n}" onclick="gokActie('stake',${n})">${n}</button>`).join('')}</div>
        <button class="primary-btn cyan" onclick="gokActie('confirm')">${game.id === 'twenty' ? slText("Kaarten delen") : slText("Inzet bevestigen")} →</button>` :
        `<div class="gok-options"><button onclick="gokActie('hit')">${slHtml("Kaart erbij")}</button><button onclick="gokActie('stand')">${slHtml("Passen")}</button></div>`}
    </section>`;
  }

  function betRow(b) {
    const pick = game.id === 'twenty' ? b.value + (b.value > 21 ? ` ${slText("(te hoog)")}` : '') : game.options[b.choice];
    let status = amount(b.stake);
    if (phase === 'done') {
      if (!b.outcome) status = slText("Gelijk");
      else status = b.outcome > 0 ? status + ` ${slText("uitdelen")}` : slText("Mis");
    }
    return `<div class="gok-bet" data-outcome="${b.outcome ?? ''}"><span>${safe(b.player.name)} · ${pick}${b.cards ? `<small>${b.cards}</small>` : ''}</span><b>${status}</b></div>`;
  }

  function render() {
    const playing = phase === 'bets' || phase === 'hand';
    show(`
      ${playing ? `<p class="gok-hint">${game.rule}</p>` : ''}
      <div class="gok-board">${board()}</div>
      ${playing ? betControls() : `<h2 role="status">${phase === 'done' ? result.label : game.id === 'race' ? slText("De race loopt…") : slText("De uitslag komt eraan…")}</h2>`}
      ${bets.length ? `<div class="gok-bets">${bets.map(betRow).join('')}</div>` : ''}`);
  }

  function act(action, n) {
    if (state.currentGameId !== gameId || (connected() && !window.roomSession.isHost)) return;
    if (phase === 'reveal' || phase === 'done') return;
    if (phase === 'hand') {
      if (action === 'stand') return record();
      if (action === 'hit') {
        hand.push(takeCard());
        if (total(hand) >= 21) return record();
        render();
      }
    } else {
      if (action === 'confirm') return confirm();
      if (action === 'pick' && game.options?.[n] !== undefined) choice = n;
      if (action === 'stake' && Number.isInteger(n) && n >= 1 && n <= 5) stake = n;
      render();
    }
  }
  window.gokActie = act;
  start();
}
