function renderPlayingCardHtml(card) {
  if (!card) {
    return `<div class="playing-card" style="background:repeating-linear-gradient(45deg,#1e1b4b 0 10px,#312e81 10px 20px);border-color:var(--neon-cyan);align-items:center;justify-content:center;"><span style="font-size:3rem;">🃏</span></div>`;
  }
  return `
    <div class="playing-card ${card.color}">
      <div class="playing-card-corner"><span>${card.txt}</span><span>${card.sym}</span></div>
      <div class="playing-card-center">${card.sym}</div>
      <div class="playing-card-corner bot"><span>${card.txt}</span><span>${card.sym}</span></div>
    </div>
  `;
}

function createDeck52(excludeAces = false) {
  const ranks = {nl:'BVK', en:'JQK', de:'BDK', fr:'VDR', es:'JQK'}[SlokkieLang.current];
  const suits = [
    { id: 'H', sym: '♥', color: 'red', name: slText("Harten") },
    { id: 'D', sym: '♦', color: 'red', name: slText("Ruiten") },
    { id: 'S', sym: '♠', color: 'black', name: slText("Schoppen") },
    { id: 'C', sym: '♣', color: 'black', name: slText("Klaveren") }
  ];
  const labels = [
    { val: 2, txt: '2' }, { val: 3, txt: '3' }, { val: 4, txt: '4' },
    { val: 5, txt: '5' }, { val: 6, txt: '6' }, { val: 7, txt: '7' },
    { val: 8, txt: '8' }, { val: 9, txt: '9' }, { val: 10, txt: '10' },
    { val: 11, txt: ranks[0] }, { val: 12, txt: ranks[1] }, { val: 13, txt: ranks[2] },
    { val: 14, txt: 'A' }
  ];
  const deck = [];
  suits.forEach(s => {
    labels.forEach(l => {
      if (excludeAces && l.val === 14) return;
      deck.push({ suit: s.id, sym: s.sym, color: s.color, suitName: s.name, val: l.val, txt: l.txt });
    });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/* =========================
   js/games-party.js
   Party-, woord-, dobbel- & kaartspellen
   ========================= */
function headerPillHtml() {
  const p = currentPlayer();
  return `<div class="turn-pill"><span>${p.avatar}</span><span>${slHtml("Aan de beurt:")} <strong style="color:var(--neon-yellow);">${p.name}</strong></span></div>`;
}

function initKingsen() {
  const RULES = {
    2: { title: slText("2 • Jij"), desc: slText("Kies iemand in de groep die met je wil proosten!") },
    3: { title: slText("3 • Ik"), desc: slText("Neem zelf één slok!") },
    4: { title: slText("4 • Floor"), desc: slText("Iedereen legt zo snel mogelijk zijn hand op tafel. De laatste drinkt één slok!") },
    5: { title: slText("5 • Mannen"), desc: slText("Alle mannen aan tafel nemen één slok!") },
    6: { title: slText("6 • Vrouwen"), desc: slText("Alle vrouwen aan tafel nemen één slok!") },
    7: { title: slText("7 • Heaven"), desc: slText("Steek je hand in de lucht! Wie als laatste wijst neemt één slok.") },
    8: { title: slText("8 • Mate (Drinkbuddy)"), desc: slText("Kies een drinkbuddy: elke keer als jij drinkt, drinkt diegene mee!") },
    9: { title: slText("9 • Rijmwoord"), desc: slText("Noem een woord; om de beurt rijmen. Wie niet meer weet neemt één slok!") },
    10: { title: slText("10 • Categorie"), desc: slText("Kies een categorie (bijv. biermerken). Wie blijft hangen drinkt één slok!") },
    11: { title: slText("Boer • Regel Verzinnen"), desc: slText("Verzin een nieuwe spelregel! Vul hem hieronder in zodat iedereen hem kan terugzien.") },
    12: { title: slText("Vrouw • Vragenronde"), desc: slText("Stel een vraag aan iemand. Die mag alleen antwoorden met een nieuwe vraag!") },
    13: { title: slText("Koning • King's Cup!"), desc: slText("Bedenk een toost. Bij de vierde koning proosten jullie samen!") },
    14: { title: slText("Aas • De wave!"), desc: slText("Steek om de beurt je armen omhoog en maak een wave rond de tafel!") }
  };

  let deck = createDeck52(false);
  let currentCard = null;
  let kingsDrawn = 0;
  let customRules = [];
  let kingsBuddies = [];

  window.openKingsenInfoModal = () => {
    const modal = document.getElementById('goose-action-modal');
    document.getElementById('goose-modal-icon').textContent = '👯📜';
    document.getElementById('goose-modal-title').textContent = slText("Drinkbuddies & Nieuwe Regels");
    const bHtml = kingsBuddies.length
      ? kingsBuddies.map(b => `<div style="padding:6px 10px;border-radius:10px;background:rgba(192,132,252,0.16);margin-bottom:4px;">${b.from} 👯 ${b.to}</div>`).join('')
      : `<div style="color:var(--text-muted);font-size:0.8rem;">${slHtml("Nog geen drinkbuddies gekozen.")}</div>`;
    const rHtml = customRules.length
      ? customRules.map((r, i) => `<div style="padding:6px 10px;border-radius:10px;background:rgba(0,245,212,0.12);margin-bottom:4px;">#${i + 1}: ${r}</div>`).join('')
      : `<div style="color:var(--text-muted);font-size:0.8rem;">${slHtml("Nog geen nieuwe regels verzonnen.")}</div>`;
    document.getElementById('goose-modal-text').innerHTML = `
      <div style="text-align:left;margin-bottom:10px;"><strong style="color:#c084fc;">${slHtml("👯 Drinkbuddies:")}</strong>${bHtml}</div>
      <div style="text-align:left;"><strong style="color:#00f5d4;">${slHtml("📜 Verzonnen Regels:")}</strong>${rHtml}</div>
    `;
    document.getElementById('goose-modal-extra').innerHTML = '';
    document.getElementById('goose-modal-ok-btn').textContent = slText("Sluiten");
    document.getElementById('goose-modal-ok-btn').onclick = () => modal.classList.remove('open');
    modal.classList.add('open');
  };

  window.pickKingsenMate = (mateName) => {
    const cur = currentPlayer();
    kingsBuddies.push({ from: `${cur.avatar} ${cur.name}`, to: mateName });
    playTone(720, 'triangle', 0.1);
    showToast(slText("👯 {0} koos {1} als drinkbuddy!",cur.name,mateName));
    render();
  };

  window.saveKingsenCustomRule = () => {
    const inp = document.getElementById('kingsen-rule-input');
    if (!inp || !inp.value.trim()) return;
    customRules.push(partyText(inp.value.trim()));
    inp.value = '';
    playTone(700, 'triangle', 0.1);
    showToast(slText("📜 Nieuwe regel opgeslagen!"));
    render();
  };

  function render() {
    const p = currentPlayer();
    const rule = currentCard ? RULES[currentCard.val] : null;
    const isFourthKing = currentCard && currentCard.val === 13 && kingsDrawn === 4;

    let extraInteractiveHtml = '';
    if (currentCard && currentCard.val === 8) {
      const others = state.players.filter((_, idx) => idx !== (state.turnIndex % state.players.length));
      extraInteractiveHtml = `
        <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">
          ${others.map(o => `<button class="preset-chip" style="border-color:#c084fc;" onclick="event.stopPropagation();pickKingsenMate('${o.avatar} ${o.name}')">👯 ${o.avatar} ${o.name}</button>`).join('')}
        </div>
      `;
    } else if (currentCard && currentCard.val === 11) {
      extraInteractiveHtml = `
        <div style="margin-top:8px;display:flex;gap:6px;" onclick="event.stopPropagation()">
          <input id="kingsen-rule-input" class="text-input" style="padding:7px 10px;font-size:0.8rem;" placeholder="${slHtml("Typ nieuwe regel...")}" maxlength="70" />
          <button class="add-btn" style="font-size:0.85rem;padding:0 12px;" data-rule-save="1" onclick="saveKingsenCustomRule()">${slHtml("Opslaan")}</button>
        </div>
      `;
    }

    document.getElementById('game-stage').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <div class="turn-pill">
          <span>${p.avatar}</span>
          <span>${slHtml("Beurt:")} <strong>${p.name}</strong></span>
          <span style="color:var(--neon-yellow);">• 👑 ${kingsDrawn}/4</span>
        </div>
        <button class="preset-chip" style="border-color:#c084fc;" onclick="openKingsenInfoModal()">${slHtml("👯 Buddies & Regels")}</button>
      </div>

      <div onclick="drawKingsenCard()" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:0;cursor:pointer;">
        <div>
          ${renderPlayingCardHtml(currentCard)}
        </div>

        <div style="width:100%;background:var(--bg-card);border:1.5px solid ${isFourthKing ? '#ff3b30' : 'rgba(254,228,64,0.35)'};border-radius:18px;padding:12px;text-align:center;">
          <div style="font-family:'Fredoka',sans-serif;font-size:1.15rem;color:${isFourthKing ? '#ff453a' : 'var(--neon-yellow)'};">
            ${isFourthKing ? slText("Vierde koning! Proost!") : rule ? rule.title : slText("Tik op de kaart om te trekken")}
          </div>
          <div style="font-size:0.84rem;color:#e2e8f0;margin-top:4px;">
            ${rule ? rule.desc : slText("Proost met wat je wilt. Passen mag altijd.")}
          </div>
          ${extraInteractiveHtml}
        </div>
        <div style="font-size:0.75rem;color:var(--neon-cyan);font-weight:800;">${isFourthKing?'':slText("👆 Tik op de kaart voor een nieuwe kaart")}</div>
      </div>
    `;
    if(isFourthKing)Uitslag.show({title:slText("Proost!"),player:p,detail:slText("De vierde koning! Bedenk een toost en proost met de groep.")});
  }

  window.drawKingsenCard = () => {
    if(kingsDrawn===4)return;
    if (deck.length === 0) {
      deck = createDeck52(false);
      kingsDrawn = 0;
    }
    if(currentCard)nextTurn();
    currentCard = deck.pop();
    if (currentCard.val === 13) {
      kingsDrawn = Math.min(4, kingsDrawn + 1);
    }
    playTone(640, 'triangle', 0.1);
    render();
  };

  render();
}

function initBussen() {
  state.turnIndex=0;
  if(window.roomEngine?.connected && roomSession.isHost && roomEngine.publishedGameId==='bussen') roomEngine.publishTurn().catch(()=>{});
  let deck = createDeck52(false);
  const bPlayers = state.players.map(p => ({ name: p.name, avatar: p.avatar, cards: [] }));
  // Houd bij grote groepen ook tien kaarten voor de piramide over.
  while (deck.length < bPlayers.length*4+10) deck.push(...createDeck52(false));
  let stage = 'prelim';
  let prelimRound = 0;
  let prelimPlayerIdx = 0;
  let lastFeedback = slText("Raad de kleur van je eerste kaart.");

  const pyramidCards = [];
  let pyramid;

  let busPlayerIdx = 0;
  const busCards = [];
  const BUS_LENGTH = 7;
  const CHECKPOINT = 4;

  function drawPyramidCard() {
    if (!deck.length) deck = createDeck52(false);
    const card = deck.shift();
    pyramidCards.push(card);
    return card;
  }

  function cardMiniHtml(c, hidden = false) {
    if (hidden) return `<div class="mini-card back">?</div>`;
    return `<div class="mini-card ${c.color}"><span>${c.txt}${c.sym}</span></div>`;
  }

  function render() {
    const el = document.getElementById('game-stage');

    if (stage === 'prelim') {
      const p = bPlayers[prelimPlayerIdx];
      const roundTitles = [slText("Rood of zwart?"), slText("Hoger of lager?"), slText("Binnen of buiten?"), slText("Welk symbool?")];

      let buttonsHtml = '';
      if (prelimRound === 0) {
        buttonsHtml = `
          <div class="btn-row">
            <button class="primary-btn" style="background:#e11d48;" onclick="bussenPrelimGuess('red')">${slHtml("♥️♦️ ROOD")}</button>
            <button class="primary-btn" style="background:#334155;" onclick="bussenPrelimGuess('black')">${slHtml("♠️♣️ ZWART")}</button>
          </div>`;
      } else if (prelimRound === 1) {
        buttonsHtml = `
          <div class="btn-row">
            <button class="primary-btn cyan" onclick="bussenPrelimGuess('lower')">${slHtml("⬇️ LAGER dan {0}",p.cards[0].txt)}</button>
            <button class="primary-btn" onclick="bussenPrelimGuess('higher')">${slHtml("⬆️ HOGER dan {0}",p.cards[0].txt)}</button>
          </div>`;
      } else if (prelimRound === 2) {
        const lo = Math.min(p.cards[0].val, p.cards[1].val);
        const hi = Math.max(p.cards[0].val, p.cards[1].val);
        buttonsHtml = `
          <div class="btn-row">
            <button class="primary-btn green" onclick="bussenPrelimGuess('in')">${slHtml("↔️ BINNEN ({0}-{1})",lo,hi)}</button>
            <button class="primary-btn gold" onclick="bussenPrelimGuess('out')">${slHtml("↕️ BUITEN ({0}-{1})",lo,hi)}</button>
          </div>`;
      } else {
        buttonsHtml = `
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
            <button class="sub-btn" style="color:#fb7185;font-size:1.25rem;" onclick="bussenPrelimGuess('H')">♥</button>
            <button class="sub-btn" style="color:#fb7185;font-size:1.25rem;" onclick="bussenPrelimGuess('D')">♦</button>
            <button class="sub-btn" style="color:#fff;font-size:1.25rem;" onclick="bussenPrelimGuess('S')">♠</button>
            <button class="sub-btn" style="color:#fff;font-size:1.25rem;" onclick="bussenPrelimGuess('C')">♣</button>
          </div>`;
      }

      el.innerHTML = `<section class="sr-prelim">
        <header><span>${slHtml("Voorronde {0} / 4",prelimRound+1)}</span><strong>${p.avatar} ${partyText(p.name)}</strong></header>
        <div class="sr-question">
          <h2>${roundTitles[prelimRound]}</h2>
          <div class="sr-deal">${[0,1,2,3].map(i=>Slokkenrit.card(p.cards[i])).join('')}</div>
        </div>
        <div class="sr-guess">
          <div class="sr-note" role="status">${lastFeedback}</div>
          ${buttonsHtml}
        </div>
        ${Slokkenrit.hands(bPlayers,{active:prelimPlayerIdx})}
      </section>`;
      return;
    }

    if (stage === 'pyramid') {
      pyramid.render();
      return;
    }

    if (stage === 'bus') {
      const loser = bPlayers[busPlayerIdx];
      const busStep = busCards.length;
      const saved = busStep >= CHECKPOINT;
      const busPrompts = Array.from({ length: BUS_LENGTH }, (_, idx) => `${slText("Stap")} ` + (idx + 1) + '/' + BUS_LENGTH + ': ' + [slText("Rood of zwart?"), slText("Hoger of lager?"), slText("Binnen of buiten?"), slText("Welk symbool?")][idx % 4]);

      let busBtns = '';
      if (busStep % 4 === 0) {
        busBtns = `
          <div class="btn-row">
            <button class="primary-btn" style="background:#e11d48;" onclick="bussenBusGuess('red')">${slHtml("♥️♦️ ROOD")}</button>
            <button class="primary-btn" style="background:#334155;" onclick="bussenBusGuess('black')">${slHtml("♠️♣️ ZWART")}</button>
          </div>`;
      } else if (busStep % 4 === 1) {
        busBtns = `
          <div class="btn-row">
            <button class="primary-btn cyan" onclick="bussenBusGuess('lower')">${slHtml("⬇️ LAGER dan {0}",busCards[busStep - busStep % 4].txt)}</button>
            <button class="primary-btn" onclick="bussenBusGuess('higher')">${slHtml("⬆️ HOGER dan {0}",busCards[busStep - busStep % 4].txt)}</button>
          </div>`;
      } else if (busStep % 4 === 2) {
        const lo = Math.min(busCards[busStep - busStep % 4].val, busCards[busStep - busStep % 4 + 1].val);
        const hi = Math.max(busCards[busStep - busStep % 4].val, busCards[busStep - busStep % 4 + 1].val);
        busBtns = `
          <div class="btn-row">
            <button class="primary-btn green" onclick="bussenBusGuess('in')">${slHtml("↔️ BINNEN ({0}-{1})",lo,hi)}</button>
            <button class="primary-btn gold" onclick="bussenBusGuess('out')">${slHtml("↕️ BUITEN ({0}-{1})",lo,hi)}</button>
          </div>`;
      } else {
        busBtns = `
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
            <button class="sub-btn" style="color:#fb7185;font-size:1.25rem;" onclick="bussenBusGuess('H')">♥</button>
            <button class="sub-btn" style="color:#fb7185;font-size:1.25rem;" onclick="bussenBusGuess('D')">♦</button>
            <button class="sub-btn" style="color:#fff;font-size:1.25rem;" onclick="bussenBusGuess('S')">♠</button>
            <button class="sub-btn" style="color:#fff;font-size:1.25rem;" onclick="bussenBusGuess('C')">♣</button>
          </div>`;
      }

      el.innerHTML = `
        <div class="turn-pill">
          <span>🚌</span>
          <span>${slHtml("IN DE BUS:")} <strong>${loser.avatar} ${loser.name}</strong></span>
        </div>

        <div style="text-align:center;font-family:'Fredoka',sans-serif;font-size:1.2rem;color:var(--neon-pink);">
          ${busPrompts[busStep]}
        </div>

        <div class="sr-route" data-checkpoint="${saved?'saved':'ahead'}">
          ${Array.from({ length: BUS_LENGTH }, (_, i) => busCards[i] ? cardMiniHtml(busCards[i]) : cardMiniHtml(null, true)).join('')}
          <span class="sr-checkpoint">${saved?slText("✓ Checkpoint gehaald"):slText("⚑ Checkpoint · kaart 4")}</span>
        </div>

        <div class="vk-status-bar" role="status">${lastFeedback}</div>
        ${busBtns}
      `;
      return;
    }

    if (stage === 'done') {
      Uitslag.show({title:slText("Uit de bus!"),player:bPlayers[busPlayerIdx],detail:slText("Alle {0} kaarten goed geraden!",BUS_LENGTH)});
    }
  }

  window.bussenPrelimGuess = (choice) => {
    if(stage!=='prelim')return;
    const p = bPlayers[prelimPlayerIdx];
    const card = deck.pop();
    let ok = false;

    if (prelimRound === 0) ok = (card.color === choice);
    else if (prelimRound === 1) {
      const prev = p.cards[0].val;
      ok = (choice === 'higher' && card.val > prev) || (choice === 'lower' && card.val < prev);
    } else if (prelimRound === 2) {
      const lo = Math.min(p.cards[0].val, p.cards[1].val);
      const hi = Math.max(p.cards[0].val, p.cards[1].val);
      ok = (choice === 'in' && card.val > lo && card.val < hi) || (choice === 'out' && (card.val < lo || card.val > hi));
    } else ok = (card.suit === choice);

    p.cards.push(card);
    if (ok) {
      playTone(720, 'triangle', 0.12);
      lastFeedback = slText("✅ Goed! {0} trok {1}{2}.",p.name,card.txt,card.sym);
    } else {
      playTone(200, 'sawtooth', 0.18);
      lastFeedback = slText("❌ Fout! Het was {0}{1}. Eén slok of pas.",card.txt,card.sym);
    }

    prelimPlayerIdx++;
    if (prelimPlayerIdx >= bPlayers.length) {
      prelimPlayerIdx = 0;
      prelimRound++;
      if (prelimRound >= 4) {
        const base = Array.from({length:10},drawPyramidCard);
        stage = 'pyramid';
        pyramid = Slokkenrit.table(bPlayers,base,drawPyramidCard,()=>window.bussenStartBus(),lastFeedback);
      }
    }
    state.turnIndex = prelimPlayerIdx;
    if (window.roomEngine?.connected && window.roomSession?.isHost) window.roomEngine.publishTurn().catch(() => {});
    render();
  };

  window.bussenStartBus = () => {
    if(stage!=='pyramid'||!pyramid.finished())return;
    let maxCards = -1;
    busPlayerIdx = 0;
    bPlayers.forEach((pl, idx) => {
      if (pl.cards.length > maxCards) {
        maxCards = pl.cards.length;
        busPlayerIdx = idx;
      }
    });
    if (deck.length < BUS_LENGTH) {
      const used = new Set([...bPlayers.flatMap(p => p.cards), ...pyramidCards].map(c => c.val + c.suit));
      deck = createDeck52(false).filter(c => !used.has(c.val + c.suit));
      if(deck.length<BUS_LENGTH)deck=createDeck52(false);
    }
    state.turnIndex = busPlayerIdx;
    if (window.roomEngine?.connected && window.roomSession?.isHost) window.roomEngine.publishTurn().catch(() => {});
    stage = 'bus';
    lastFeedback = slText("{0} {1} heeft de meeste kaarten ({2}) en moet de bus in!",bPlayers[busPlayerIdx].avatar,bPlayers[busPlayerIdx].name,maxCards);
    render();
  };

  window.bussenBusGuess = (choice) => {
    if(stage!=='bus')return;
    const busStep = busCards.length;
    if (!deck.length) {
      const inUse = new Set([...bPlayers.flatMap(p => p.cards), ...pyramidCards, ...busCards].map(c => c.val + c.suit));
      deck = createDeck52(false).filter(c => !inUse.has(c.val + c.suit));
    }
    if (!deck.length) deck=createDeck52(false).filter(c=>!busCards.some(b=>b.val===c.val&&b.suit===c.suit));
    const card = deck.pop();
    let ok = false;

    if (busStep % 4 === 0) ok = (card.color === choice);
    else if (busStep % 4 === 1) ok = (choice === 'higher' && card.val > busCards[busStep - busStep % 4].val) || (choice === 'lower' && card.val < busCards[busStep - busStep % 4].val);
    else if (busStep % 4 === 2) {
      const lo = Math.min(busCards[busStep - busStep % 4].val, busCards[busStep - busStep % 4 + 1].val);
      const hi = Math.max(busCards[busStep - busStep % 4].val, busCards[busStep - busStep % 4 + 1].val);
      ok = (choice === 'in' && card.val > lo && card.val < hi) || (choice === 'out' && (card.val < lo || card.val > hi));
    } else ok = (card.suit === choice);

    if (ok) {
      busCards.push(card);
      playTone(740, 'triangle', 0.14);
      if (busCards.length === BUS_LENGTH) stage = 'done';
      else if (busCards.length === CHECKPOINT) {
        lastFeedback = slText("🏁 Checkpoint gehaald! Bij een fout ga je terug naar kaart 5.");
        Playfield.cue('goal');
      } else lastFeedback = slText("✅ Goed! {0}{1} — Door naar stap {2}/{3}!",card.txt,card.sym,busCards.length + 1,BUS_LENGTH);
    } else {
      playTone(180, 'sawtooth', 0.25);
      busCards.length = busStep >= CHECKPOINT ? CHECKPOINT : 0;
      lastFeedback = slText("❌ Het was {0}{1}. {2} Deze rit is zonder slokken.",card.txt,card.sym,busCards.length ? slText("Checkpoint behouden! Verder vanaf kaart 5.") : slText("Opnieuw vanaf kaart 1."));
    }
    render();
  };

  render();
}
