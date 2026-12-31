function initGanzenbord() {
  let gbBoardType = state.ganzenbordType || 'normaalDrank';
  let boardChosenThisGame = true;

  const BOARD_OPTIONS = [
    { id: 'normaalKlassiek', title: slText("🪿 Ganzen & slokken"), desc: slText("Neem of deel een slok uit op de klassieke route met ganzen, brug, herberg en put.") },
    { id: 'normaalDrank', title: slText("🍻 Drankmodus Bord van Issues"), desc: slText("Feestbord met slokken, proost, speler links/rechts & drinkbuddies") },
    { id: 'slokken4', title: slText("🥃 Alleen Slokken (1-4) + 2 Buddies"), desc: slText("Alleen 1, 2, 3 of 4 slokken en 2 Drinkbuddy-vakjes") },
    { id: 'alleenVragen', title: slText("🥂 Vragen & slokken"), desc: slText("Beantwoord een vraag uit Vraag Maar Raak en deel een slok uit of proost samen.") }
  ];

  function buildSequence(bType) {
    const baseCoords = [
      [0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],
      [1,8],
      [2,8],[2,7],[2,6],[2,5],[2,4],[2,3],[2,2],[2,1],[2,0],
      [3,0],
      [4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6],[4,7],[4,8],
      [5,8],
      [6,8],[6,7],[6,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
      [7,0],
      [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,6],[8,7],[8,8]
    ];

    if (bType === 'normaalKlassiek') {
      // Klassiek ganzenbord op 49 vakjes (index 0 t/m 48):
      // Ganzen op 4, 8, 13, 17, 22, 26, 31, 35, 40, 44
      // Brug op 5 (-> 12), Herberg op 14 (1 beurt overslaan), Put op 24 (wachten),
      // Doolhof op 33 (-> terug naar 25), Gevangenis op 41 (2 beurten overslaan), Dood/Start op 45 (-> terug naar 0)
      const gooseSet = new Set([4, 8, 13, 17, 22, 26, 31, 35, 40, 44]);
      const drinks = ['giveSip', 'sip1', 'proost', 'giveSip', 'sip1'];
      return baseCoords.map(([r, c], i) => {
        if (i === 0) return { r, c, type: 'start' };
        if (i === baseCoords.length - 1) return { r, c, type: 'finish' };
        if (i === 5) return { r, c, type: 'bridge' };
        if (i === 14) return { r, c, type: 'inn' };
        if (i === 24) return { r, c, type: 'well' };
        if (i === 33) return { r, c, type: 'maze' };
        if (i === 41) return { r, c, type: 'classicPrison' };
        if (i === 45) return { r, c, type: 'death' };
        if (gooseSet.has(i)) return { r, c, type: 'goose' };
        return { r, c, type: drinks[i % drinks.length] };
      });
    }

    if (bType === 'slokken4') {
      const sipPool = ['sip1', 'sip2', 'sip3', 'sip4'];
      return baseCoords.map(([r, c], i) => {
        if (i === 0) return { r, c, type: 'start' };
        if (i === baseCoords.length - 1) return { r, c, type: 'finish' };
        if (i === 12 || i === 33) return { r, c, type: 'buddy' };
        return { r, c, type: sipPool[i % sipPool.length] };
      });
    }

    if (bType === 'alleenVragen') {
      const cards = ['vmrTogether', 'vmrQuestion', 'vmrLeft', 'vmrQuestion', 'vmrRight'];
      return baseCoords.map(([r, c], i) => {
        if (i === 0) return { r, c, type: 'start' };
        if (i === baseCoords.length - 1) return { r, c, type: 'finish' };
        return { r, c, type: cards[i % cards.length] };
      });
    }

    return [
      { r: 0, c: 0, type: 'start' },
      { r: 0, c: 1, type: 'sips2' },
      { r: 0, c: 2, type: 'left' },
      { r: 0, c: 3, type: 'right' },
      { r: 0, c: 4, type: 'proost' },
      { r: 0, c: 5, type: 'spicy' },
      { r: 0, c: 6, type: 'buddy' },
      { r: 0, c: 7, type: 'sips2' },
      { r: 0, c: 8, type: 'raadje' },
      { r: 1, c: 8, type: 'left' },
      { r: 2, c: 8, type: 'right' },
      { r: 2, c: 7, type: 'spicy' },
      { r: 2, c: 6, type: 'buddy' },
      { r: 2, c: 5, type: 'prison' },
      { r: 2, c: 4, type: 'sips2' },
      { r: 2, c: 3, type: 'left' },
      { r: 2, c: 2, type: 'right' },
      { r: 2, c: 1, type: 'raadje' },
      { r: 2, c: 0, type: 'buddy' },
      { r: 3, c: 0, type: 'sips2' },
      { r: 4, c: 0, type: 'left' },
      { r: 4, c: 1, type: 'spicy' },
      { r: 4, c: 2, type: 'right' },
      { r: 4, c: 3, type: 'sips2' },
      { r: 4, c: 4, type: 'raadje' },
      { r: 4, c: 5, type: 'buddy' },
      { r: 4, c: 6, type: 'prison' },
      { r: 4, c: 7, type: 'sips2' },
      { r: 4, c: 8, type: 'left' },
      { r: 5, c: 8, type: 'right' },
      { r: 6, c: 8, type: 'spicy' },
      { r: 6, c: 7, type: 'raadje' },
      { r: 6, c: 6, type: 'buddy' },
      { r: 6, c: 5, type: 'sips2' },
      { r: 6, c: 4, type: 'left' },
      { r: 6, c: 3, type: 'right' },
      { r: 6, c: 2, type: 'proost' },
      { r: 6, c: 1, type: 'buddy' },
      { r: 6, c: 0, type: 'sips2' },
      { r: 7, c: 0, type: 'spicy' },
      { r: 8, c: 0, type: 'left' },
      { r: 8, c: 1, type: 'right' },
      { r: 8, c: 2, type: 'raadje' },
      { r: 8, c: 3, type: 'sips2' },
      { r: 8, c: 4, type: 'buddy' },
      { r: 8, c: 5, type: 'raadje' },
      { r: 8, c: 6, type: 'sips2' },
      { r: 8, c: 7, type: 'left' },
      { r: 8, c: 8, type: 'finish' }
    ];
  }

  const TILE_TYPES = {
    start:         { bg: '#5aa81c', fg: '#0a0f05', icon: '🏁', label: slText("START") },
    giveSip:       { bg: '#2ee8b6', fg: '#041c15', icon: '🎁', label: slText("DEEL 1 UIT") },
    goose:         { bg: '#38bdf8', fg: '#04131c', icon: '🪿', label: slText("GANS +4") },
    bridge:        { bg: '#0ea5e9', fg: '#ffffff', icon: '🌉', label: slText("BRUG → 12") },
    inn:           { bg: '#f59e0b', fg: '#140c00', icon: '🏨', label: slText("HERBERG") },
    well:          { bg: '#6366f1', fg: '#ffffff', icon: '🕳️', label: slText("DE PUT") },
    maze:          { bg: '#a855f7', fg: '#ffffff', icon: '🌀', label: slText("DOOLHOF") },
    classicPrison: { bg: '#ef4444', fg: '#ffffff', icon: '⛓️', label: slText("GEVANGENIS") },
    death:         { bg: '#111827', fg: '#f87171', icon: '💀', label: slText("TERUG START") },
    sips2:         { bg: '#ffdf2b', fg: '#141102', icon: '🍻', label: slText("2 SLOKKEN") },
    sip1:          { bg: '#fde047', fg: '#141102', icon: '🍺', label: slText("1 SLOK") },
    sip2:          { bg: '#facc15', fg: '#141102', icon: '🍻', label: slText("2 SLOKKEN") },
    sip3:          { bg: '#fb923c', fg: '#140800', icon: '🥃', label: slText("3 SLOKKEN") },
    sip4:          { bg: '#f87171', fg: '#ffffff', icon: '🔥', label: slText("4 SLOKKEN") },
    vmrQuestion:   { bg: '#38bdf8', fg: '#04131c', icon: '❓', label: slText("DEEL 1 UIT") },
    vmrLeft:       { bg: '#2ee8b6', fg: '#041c15', icon: '⬅️', label: slText("VRAAG") },
    vmrRight:      { bg: '#ff8a2b', fg: '#1c0a00', icon: '➡️', label: slText("VRAAG") },
    vmrTogether:   { bg: '#ff8baa', fg: '#24112a', icon: '🥂', label: slText("VRAAG") },
    left:          { bg: '#2ee8b6', fg: '#041c15', icon: '⬅️', label: slText("SPELER LINKS") },
    right:         { bg: '#ff8a2b', fg: '#1c0a00', icon: '➡️', label: slText("SPELER RECHTS") },
    proost:        { bg: '#f87171', fg: '#ffffff', icon: '🥂', label: slText("PROOST") },
    spicy:         { bg: '#ef2348', fg: '#ffffff', icon: '🌶️', label: slText("SPICY VRAAG") },
    buddy:         { bg: '#c084fc', fg: '#130524', icon: '👯', label: slText("DRINKBUDDY") },
    raadje:        { bg: '#d884fc', fg: '#130524', icon: '🎡', label: slText("RAADJE DRAAI") },
    prison:        { bg: '#fb7185', fg: '#ffffff', icon: '⛓️', label: slText("GEVANGENIS") },
    finish:        { bg: '#22c55e', fg: '#031a0b', icon: '👑', label: slText("FINISH") }
  };

  // De gast kan een smaller scherm hebben dan de spelleider. Stuur beide
  // teksten mee en laat elk bord zelf bepalen welke variant past.
  const shortLabels = {
    nl: ['Start','Deel 1','+4','→ 12','Hotel','Put','Doolhof','Cel','Terug','Vraag','Links','Rechts','Proost','Spicy','Buddy','Draai','Finish'],
    en: ['Start','Give 1','+4','→ 12','Inn','Well','Maze','Jail','Back','Ask','Left','Right','Cheers','Spicy','Buddy','Spin','Finish'],
    de: ['Start','Gib 1','+4','→ 12','Hotel','Brunnen','Irrweg','Haft','Zurück','Frage','Links','Rechts','Prost','Heiß','Buddy','Dreh','Ziel'],
    fr: ['Départ','Donne 1','+4','→ 12','Hôtel','Puits','Dédale','Prison','Retour','Défi ?','Gauche','Droite','Santé','Hot','Duo','Roue','Fin'],
    es: ['Salida','Da 1','+4','→ 12','Hotel','Pozo','Laber.','Celda','Inicio','¿?','Izq.','Der.','Salud','Hot','Pareja','Gira','Meta']
  };
  const compact = Object.fromEntries('start giveSip goose bridge inn well maze prison death vmrTogether left right proost spicy buddy raadje finish'
    .split(' ').map((type,i)=>[type,shortLabels[SlokziLang.current][i]]));
  Object.assign(compact,{classicPrison:compact.prison,vmrQuestion:compact.giveSip,vmrLeft:compact.vmrTogether,
    vmrRight:compact.vmrTogether,sips2:'2×',sip1:'1×',sip2:'2×',sip3:'3×',sip4:'4×'});
  let BOARD_SEQ = buildSequence(gbBoardType);
  let LAST_IDX = BOARD_SEQ.length - 1;
  const gPlayers = state.players.map(p => ({ name: p.name, avatar: p.avatar, pos: 0, skipTurns: 0, inWell: false }));
  const chosenBuddyMap = {};
  state.buddies = [];
  let gTurn = 0;
  let isRolling = false;
  state.turnIndex = 0;

  // De kaart geeft een vraag, het vak bepaalt de slokopdracht.
  const boardQuestions = {};
  function drawFromVmr() {
    const cats = Object.keys(VMR_POOL).filter(id => {
      boardQuestions[id] ??= VMR_POOL[id].filter(card => card.includes('?'));
      return hasUnusedQuestion('gb_vmr_' + id, boardQuestions[id]);
    });
    if (!cats.length) return null;
    const cid = cats[Math.floor(Math.random() * cats.length)];
    return drawUnique('gb_vmr_' + cid, boardQuestions[cid]);
  }

  function syncBuddiesArray() {
    state.buddies = Object.entries(chosenBuddyMap).map(([chooserIdx, targetIdx]) => {
      const c = gPlayers[Number(chooserIdx)];
      const t = gPlayers[Number(targetIdx)];
      return { p1: `${c.avatar} ${c.name}`, p2: `${t.avatar} ${t.name}` };
    });
  }

  function updateBuddiesModal() {
    syncBuddiesArray();
    const list = document.getElementById('buddies-list');
    if (state.buddies.length === 0) {
      list.innerHTML = `<div style="color:var(--text-muted);text-align:center;padding:12px;">${slHtml("Nog geen drinkbuddies gekoppeld!")}</div>`;
    } else {
      list.innerHTML = state.buddies.map(b => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:rgba(192,132,252,0.14);border:1px solid rgba(192,132,252,0.4);border-radius:14px;">
          <span><strong>${b.p1}</strong> ${slHtml("koos")}</span>
          <span style="color:#c084fc;font-weight:900;">👯</span>
          <span><strong>${b.p2}</strong></span>
        </div>
      `).join('');
    }
  }

  const buddyBtnEl = document.getElementById('buddy-btn');
  if (buddyBtnEl) {
    buddyBtnEl.onclick = () => {
      updateBuddiesModal();
      document.getElementById('buddies-modal').classList.add('open');
    };
  }

  window.pickGooseBoardVariant = (bId) => {
    if(isRolling) return;
    for (const key of Object.keys(chosenBuddyMap)) delete chosenBuddyMap[key];
    gbBoardType = bId;
    state.ganzenbordType = bId;
    boardChosenThisGame = true;
    BOARD_SEQ = buildSequence(gbBoardType);
    LAST_IDX = BOARD_SEQ.length - 1;
    gPlayers.forEach(pl => { pl.pos = 0; pl.skipTurns = 0; pl.inWell = false; });
    gTurn = 0;
    state.turnIndex = 0;
    if (window.roomEngine?.connected && window.roomSession?.isHost) window.roomEngine.publishTurn().catch(() => {});
    const bBtn = document.getElementById('buddy-btn');
    if (bBtn) {
      bBtn.style.display = (bId === 'normaalDrank' || bId === 'slokken4') ? 'inline-flex' : 'none';
    }
    playTone(680, 'triangle', 0.12);
    render();
  };

  window.openGooseBoardPicker = () => {
    if(isRolling) return;
    boardChosenThisGame = false;
    render();
  };

  function render() {
    const bBtn = document.getElementById('buddy-btn');
    if (bBtn) {
      bBtn.style.display = (boardChosenThisGame && (gbBoardType === 'normaalDrank' || gbBoardType === 'slokken4')) ? 'inline-flex' : 'none';
    }

    if (!boardChosenThisGame) {
      document.getElementById('game-stage').innerHTML = `
        <div class="turn-pill"><span>🍻</span><span><strong>${slHtml("Kies je drankbord")}</strong></span></div>
        <div style="display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center;">
          ${BOARD_OPTIONS.map(opt => `
            <button onclick="pickGooseBoardVariant('${opt.id}')" style="text-align:left;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,0.06);border:1.5px solid rgba(0,245,212,0.35);color:#fff;cursor:pointer;">
              <div style="font-family:'Fredoka',sans-serif;font-size:1.08rem;color:var(--neon-yellow);">${opt.title}</div>
              <div style="font-size:0.78rem;color:#cbd5e1;margin-top:2px;">${opt.desc}</div>
            </button>
          `).join('')}
        </div>
      `;
      return;
    }

    const cur = gPlayers[gTurn];
    let gridHtml = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const idx = BOARD_SEQ.findIndex(item => item.r === r && item.c === c);
        if (idx === -1) {
          gridHtml += `<div></div>`;
          continue;
        }
        const cell = BOARD_SEQ[idx];
        const meta = TILE_TYPES[cell.type];
        const here = gPlayers.filter(pl => pl.pos === idx);
        const isCurHere = cur.pos === idx;

        gridHtml += `
          <div class="goose-tile ${isCurHere ? 'active-target' : ''}" style="background:${meta.bg};color:${meta.fg};">
            <div class="goose-tile-icon">${meta.icon}</div>
            <div class="goose-tile-label" title="${meta.label}">${meta.label}</div>
            <div class="goose-short" aria-hidden="true" title="${meta.label}">${compact[cell.type]}</div>
            ${here.length > 0 ? `
              <div class="goose-pawns-cluster">
                ${here.map(pl => `<span class="goose-pawn">${pl.avatar}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }
    }

    const activeBoardOpt = BOARD_OPTIONS.find(o => o.id === gbBoardType) || BOARD_OPTIONS[0];
    document.getElementById('game-stage').innerHTML = `
      <div class="goose-header" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <div class="turn-pill">
          <span>${cur.avatar}</span>
          <span>${slHtml("Beurt:")} <strong style="color:var(--neon-yellow);">${cur.name}</strong></span>
          <span style="font-size:0.72rem;color:var(--neon-cyan);font-weight:800;">${activeBoardOpt.title}</span>
        </div>
        <button class="preset-chip" onclick="openGooseBoardPicker()">${slHtml("4 Borden 🔄")}</button>
      </div>

      <div class="goose-hint">
        <span>🎲</span>
        <span>${slHtml("Tik op het bord om te gooien")}</span>
      </div>

      <div class="goose-board-frame" onclick="rollGooseBoard()">
        <div class="goose-snake-grid">${gridHtml}</div>
      </div>
    `;
  }

  function showTileModal(player, type) {
    const modal = document.getElementById('goose-action-modal');
    const iconEl = document.getElementById('goose-modal-icon');
    const titleEl = document.getElementById('goose-modal-title');
    const textEl = document.getElementById('goose-modal-text');
    const extraEl = document.getElementById('goose-modal-extra');
    const okBtn = document.getElementById('goose-modal-ok-btn');
    let returnTwoSpaces = false;
    extraEl.innerHTML = '';
    okBtn.disabled = false;
    okBtn.style.display = '';

    if (type === 'finish') {
      playAlarmBellSound();
      modal.classList.remove('open');
      Uitslag.show({title:slText("Gewonnen!"),player,detail:slText("Als eerste op vak {0}. Proost!",LAST_IDX)});
      return;
    }

    if (type === 'goose') {
      iconEl.textContent = '🪿';
      titleEl.textContent = slText("GANS! +4 VAKJES");
      textEl.textContent = slText("{0} {1}, deel 1 slok uit en ga 4 vakjes vooruit!",player.avatar,player.name);
      okBtn.textContent = slText("Loop 4 vakjes vooruit →");
      okBtn.onclick = () => {
        modal.classList.remove('open');
        // Een tweede gans geeft nog vier vakjes. Ook dan kan de speler finishen.
        do {
          player.pos = Math.min(LAST_IDX, player.pos + 4);
        } while (BOARD_SEQ[player.pos].type === 'goose');
        render();
        if (player.pos === LAST_IDX) showTileModal(player, 'finish');
        else advanceGooseTurn();
      };
      modal.classList.add('open');
      return;
    }

    if (type === 'bridge') {
      iconEl.textContent = '🌉';
      titleEl.textContent = slText("DE BRUG!");
      textEl.textContent = slText("{0} {1}, proost met je linkerbuur, neem samen 1 slok en steek over naar vak 12!",player.avatar,player.name);
      okBtn.textContent = slText("Oversteken naar vak 12 →");
      okBtn.onclick = () => {
        modal.classList.remove('open');
        player.pos = 12;
        render();
        advanceGooseTurn();
      };
      modal.classList.add('open');
      return;
    }

    if (type === 'inn') {
      player.skipTurns = 1;
      iconEl.textContent = '🏨';
      titleEl.textContent = slText("DE HERBERG");
      textEl.textContent = slText("{0} {1}, neem 1 slok in de herberg en sla 1 beurt over.",player.avatar,player.name);
    } else if (type === 'well') {
      gPlayers.forEach(pl => { if (pl.inWell) pl.skipTurns = 0; pl.inWell = false; });
      player.inWell = true;
      iconEl.textContent = '🕳️';
      titleEl.textContent = slText("IN DE PUT!");
      textEl.textContent = slText("{0} {1}, neem 1 slok en wacht tot iemand anders in de put valt. Je wacht maximaal 2 beurten.",player.avatar,player.name);
      player.skipTurns = 2;
    } else if (type === 'maze') {
      iconEl.textContent = '🌀';
      titleEl.textContent = slText("HET DOOLHOF!");
      textEl.textContent = slText("{0} {1}, je bent verdwaald! Neem 1 slok en ga terug naar vak 25.",player.avatar,player.name);
      okBtn.textContent = slText("Terug naar vak 25 →");
      okBtn.onclick = () => {
        modal.classList.remove('open');
        player.pos = 25;
        render();
        advanceGooseTurn();
      };
      modal.classList.add('open');
      return;
    } else if (type === 'classicPrison') {
      player.skipTurns = 2;
      iconEl.textContent = '⛓️';
      titleEl.textContent = slText("GEVANGENIS!");
      textEl.textContent = slText("{0} {1}, deel 1 slok uit aan je bewaker en sla 2 beurten over.",player.avatar,player.name);
    } else if (type === 'death') {
      iconEl.textContent = '💀';
      titleEl.textContent = slText("TERUG NAAR START!");
      textEl.textContent = slText("{0} {1}, proost met de groep, neem samen 1 slok en ga terug naar START!",player.avatar,player.name);
      okBtn.textContent = slText("Terug naar START →");
      okBtn.onclick = () => {
        modal.classList.remove('open');
        player.pos = 0;
        render();
        advanceGooseTurn();
      };
      modal.classList.add('open');
      return;
    } else if (type === 'giveSip') {
      iconEl.textContent = '🎁';
      titleEl.textContent = slText("DEEL 1 SLOK UIT!");
      textEl.textContent = slText("{0} {1}, wie krijgt jouw slok?",player.avatar,player.name);
    } else if (/^sip[1-4]$/.test(type)) {
      const nSips = Number(type.replace('sip', '')) || 2;
      iconEl.textContent = '🍻';
      titleEl.textContent = `${nSips} ${nSips === 1 ? slText("SLOK") : slText("SLOKKEN")}!`;
      returnTwoSpaces = nSips === 2;
      textEl.textContent = slText("{0} {1} neemt {2} {3}!{4}",player.avatar,player.name,nSips,nSips === 1 ? slText("slok") : slText("slokken"),returnTwoSpaces ? ` ${slText("Daarna ga je 2 vakjes terug.")}` : '');
    } else if (type.startsWith('vmr') || type === 'spicy') {
      const spicy = type === 'spicy';
      const draw = spicy ? () => drawUnique('vmr_spicy', VMR_POOL.spicy) : drawFromVmr;
      const question = draw();
      if (!question) return endQuestionGame();
      iconEl.textContent = TILE_TYPES[type].icon;
      titleEl.textContent = spicy ? slText("SPICY VRAAG!") : slText("VRAGEN & SLOKKEN");
      const tasks = {
        vmrQuestion: slText("beantwoord de vraag en deel 1 slok uit."),
        vmrTogether: slText("beantwoord de vraag. Proost daarna met de hele groep en neem samen 1 slok."),
        vmrLeft: slText("beantwoord de vraag en neem samen met je linkerbuur 1 slok."),
        vmrRight: slText("beantwoord de vraag en neem samen met je rechterbuur 1 slok.")
      };
      textEl.textContent = spicy ? slText("{0} {1} trekt een vraagkaart.",player.avatar,player.name)
        : slText("{0} {1}, {2} Passen mag.",player.avatar,player.name,tasks[type]);
      extraEl.innerHTML = `
        <div class="goose-question-card${spicy ? ' spicy' : ''}">
          <strong id="goose-question-content" aria-live="polite"></strong>
        </div>
        <button type="button" class="sub-btn" id="goose-swap-question">${slHtml("🔄 Andere vraag (1×)")}</button>`;
      const content = extraEl.querySelector('#goose-question-content');
      const swap = extraEl.querySelector('#goose-swap-question');
      content.textContent = question;
      // Eén wissel per getrokken kaart, ook als de zet vanaf een telefoon komt.
      swap.onclick = () => {
        if (swap.disabled || !swap.isConnected || !modal.classList.contains('open')) return;
        swap.disabled = true;
        const replacement = draw();
        if (replacement) content.textContent = replacement;
        swap.textContent = replacement ? slText("✓ Vraag gewisseld") : slText("Geen andere vraag beschikbaar");
      };
    } else if (type === 'sips2') {
      iconEl.textContent = '🍻';
      titleEl.textContent = slText("2 SLOKKEN UITDELEN!");
      textEl.textContent = slText("{0} {1}, kies iemand aan tafel om mee te proosten!",player.avatar,player.name);
    } else if (type === 'left' || type === 'right') {
      const side = type === 'left' ? slText("links") : slText("rechts");
      iconEl.textContent = type === 'left' ? '⬅️' : '➡️';
      titleEl.textContent = slText("SPELER {0}!",side.toUpperCase());
      textEl.textContent = slText("Zit je {0} naast de speler die aan de beurt is? Dan neem je 2 slokken!",side);
    } else if (type === 'proost') {
      iconEl.textContent = '🥂';
      titleEl.textContent = slText("PROOST!");
      textEl.textContent = slText("Iedereen heft zijn glas, zegt PROOST en neemt tegelijk een slok!");
    } else if (type === 'raadje') {
      const slots = Array.from({ length: 8 }, (_, i) => {
        const value = state.raadjeCustomSlots?.[i];
        return value && String(value).trim() ? String(value).trim() : slText("Optie {0}",i + 1);
      });
      const defaultSlots = [slText("Neem 2 slokken"), slText("Deel 3 slokken uit"), slText("Doe 10 push-ups"), slText("Spreek met accent"), slText("Laat laatste foto zien"), slText("Iedereen drinkt!"), slText("Wissel met buur"), slText("Vrije keuze!")];
      if (slots.every((s, i) => s === defaultSlots[i])) {
        const choices = [...new Set(RAADJE_CATEGORIES.flatMap(c => c.slots).filter(s => !/^Vak \d+$/.test(s)))];
        for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
        slots.splice(0, slots.length, ...choices.slice(0, 8));
      }
      const wheelColors = ['#ff2a85', '#00f5d4', '#fee440', '#9d4edd', '#00e676', '#ff6b35', '#38bdf8', '#f472b6'];
      const escapeWheelText = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
      const wheelSlices = slots.map((slot, i) => {
        const a1 = (i / 8) * Math.PI * 2 - Math.PI / 2 - Math.PI / 8;
        const a2 = a1 + Math.PI / 4;
        const x1 = 120 + Math.cos(a1) * 112, y1 = 120 + Math.sin(a1) * 112;
        const x2 = 120 + Math.cos(a2) * 112, y2 = 120 + Math.sin(a2) * 112;
        const mid = (a1 + a2) / 2;
        const tx = 120 + Math.cos(mid) * 69, ty = 120 + Math.sin(mid) * 69;
        let angle = mid * 180 / Math.PI;
        if (angle > 90 && angle < 270) angle += 180;
        const label = escapeWheelText(slot.length > 16 ? slot.slice(0, 15) + '…' : slot);
        const dark = ['#00f5d4', '#fee440', '#00e676', '#38bdf8', '#f472b6'].includes(wheelColors[i]);
        return `<path d="M120 120 L${x1.toFixed(1)} ${y1.toFixed(1)} A112 112 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${wheelColors[i]}" stroke="#09090f" stroke-width="2.5"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="${dark ? '#09090f' : '#fff'}" font-family="Nunito" font-size="8" font-weight="900" transform="rotate(${angle.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${label}</text>`;
      }).join('');
      iconEl.textContent = '🎡';
      titleEl.textContent = slText("RAADJE DRAAI!");
      textEl.textContent = slText("{0} {1} is op het radje-vakje. Draai aan het rad:",player.avatar,player.name);
      extraEl.innerHTML = `
        <div class="goose-wheel-modal">
          <div class="goose-wheel-pointer">▼</div>
          <div id="goose-wheel-disc" class="goose-wheel-disc">
            <svg viewBox="0 0 240 240" aria-label="${slHtml("Radje Draai")}"><circle cx="120" cy="120" r="116" fill="#09090f"/>${wheelSlices}<circle cx="120" cy="120" r="24" fill="#09090f" stroke="#fff" stroke-width="3"/><text x="120" y="126" text-anchor="middle" font-size="16">🎡</text></svg>
          </div>
        </div>
        <button id="goose-wheel-spin-btn" type="button" class="primary-btn" style="background:linear-gradient(90deg,#ff2a85,#9d4edd);margin:8px auto;" onclick="window.spinGooseBoardWheel()">${slHtml("🎡 Draai het rad")}</button>
        <div id="goose-wheel-result" class="goose-wheel-result">${slHtml("De opdracht verschijnt hier na het draaien.")}</div>
        <button type="button" class="sub-btn" onclick="window.newGooseWheel()">${slHtml("🔄 Ander rad")}</button>
      `;
      okBtn.disabled = true;
      okBtn.textContent = slText("Draai eerst het rad");
      window.newGooseWheel = () => showTileModal(player, 'raadje');
      let wheelSpinning = false;
      let wheelRotation = 0;
      let lastWheelChoice = -1;
      window.spinGooseBoardWheel = () => {
        if (wheelSpinning) return;
        wheelSpinning = true;
        const spinBtn = document.getElementById('goose-wheel-spin-btn');
        const disc = document.getElementById('goose-wheel-disc');
        const resultEl = document.getElementById('goose-wheel-result');
        const chosen = (lastWheelChoice + 1 + Math.floor(Math.random() * (slots.length - 1))) % slots.length;
        lastWheelChoice = chosen;
        const current = ((wheelRotation % 360) + 360) % 360;
        const target = (360 - chosen * 45 + 360 - current) % 360;
        wheelRotation += 360 * 6 + target;
        if (spinBtn) { spinBtn.disabled = true; spinBtn.textContent = slText("🎡 Het rad draait…"); }
        if (resultEl) resultEl.textContent = slText("Even kijken waar het rad stopt…");
        if (disc) {
          disc.style.transition = 'transform 3s cubic-bezier(.12,.8,.2,1)';
          disc.style.transform = `rotate(${wheelRotation}deg)`;
        }
        setTrackedTimeout(() => {
          wheelSpinning = false;
          if (spinBtn) { spinBtn.disabled = false; spinBtn.textContent = slText("🔄 Nog een keer draaien"); }
          if (resultEl) resultEl.textContent = `${player.avatar} ${player.name}: ${slots[chosen]}`;
          okBtn.disabled = false;
          okBtn.textContent = slText("Opdracht gedaan — verder →");
        }, 3050);
      };
    } else if (type === 'prison') {
      player.skipTurns = 3;
      iconEl.textContent = '⛓️';
      titleEl.textContent = slText("DRANK GEVANGENIS!");
      textEl.textContent = slText("{0} {1} zit in de gevangenis! Sla drie beurten over of bedenk een toost om meteen vrij te komen.",player.avatar,player.name);
      extraEl.innerHTML = `
        <button class="preset-chip" style="border-color:var(--neon-green);color:var(--neon-green);padding:8px 14px;" onclick="freeFromGoosePrison(${gTurn})">
          ${slHtml("🥂 Toost uitgebracht · direct vrij!")}
        </button>
      `;
    } else if (type === 'buddy') {
      const existingTargetIdx = chosenBuddyMap[gTurn];
      const existingBuddy = existingTargetIdx !== undefined ? gPlayers[existingTargetIdx] : null;
      iconEl.textContent = '👯';
      titleEl.textContent = existingBuddy ? slText("DRINKBUDDY WISSELEN!") : slText("DRINKBUDDY KIEZEN!");
      textEl.textContent = existingBuddy
        ? slText("{0} {1} heeft al {2} {3} als buddy. Je mag maximaal 1 buddy hebben — kies hieronder of je wilt wisselen!",player.avatar,player.name,existingBuddy.avatar,existingBuddy.name)
        : slText("{0} {1}, kies jouw 1 drinkbuddy! Elke keer dat jij drinkt, drinkt je buddy mee.",player.avatar,player.name);
      const others = gPlayers.map((pl, idx) => ({ pl, idx })).filter(item => item.idx !== gTurn);
      extraEl.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
        ${others.map(o => `
          <button class="preset-chip" style="border-color:#c084fc;padding:8px 14px;${existingTargetIdx === o.idx ? 'background:rgba(192,132,252,0.28);' : ''}" onclick="pickGooseBuddy(${gTurn}, ${o.idx})">
            ${o.pl.avatar} ${o.pl.name} ${existingTargetIdx === o.idx ? slText("(huidig)") : ''}
          </button>
        `).join('')}
      </div>`;
    } else {
      iconEl.textContent = '🎲';
      titleEl.textContent = slText("VOLGENDE BEURT");
      textEl.textContent = slText("{0} {1} staat veilig!",player.avatar,player.name);
    }

    if (type !== 'raadje') okBtn.textContent = returnTwoSpaces ? slText("2 vakjes terug — verder →") : slText("Verder spelen →");

    okBtn.onclick = () => {
      modal.classList.remove('open');
      if (returnTwoSpaces) {
        player.pos = Math.max(0, player.pos - 2);
        render();
      }
      advanceGooseTurn();
    };
    modal.classList.add('open');
  }

  window.freeFromGoosePrison = (pIdx) => {
    gPlayers[pIdx].skipTurns = 0;
    showToast(slText("🍻 {0} is weer vrij!",gPlayers[pIdx].name));
    document.getElementById('goose-action-modal').classList.remove('open');
    advanceGooseTurn();
  };

  window.pickGooseBuddy = (chooserIdx, targetIdx) => {
    chosenBuddyMap[chooserIdx] = targetIdx;
    syncBuddiesArray();
    const c = gPlayers[chooserIdx];
    const t = gPlayers[targetIdx];
    showToast(slText("👯 {0} {1} koos {2} {3} als drinkbuddy!",c.avatar,c.name,t.avatar,t.name));
    document.getElementById('goose-action-modal').classList.remove('open');
    advanceGooseTurn();
  };

  function advanceGooseTurn() {
    for (let i = 0; i < 4*gPlayers.length; i++) {
      gTurn = (gTurn + 1) % gPlayers.length;
      if (gPlayers[gTurn].skipTurns > 0) {
        gPlayers[gTurn].skipTurns--;
        const rem = gPlayers[gTurn].skipTurns;
        showToast(slText("⏸️ {0} slaat deze beurt over (nog {1} over)!",gPlayers[gTurn].name,rem));
      } else {
        gPlayers[gTurn].inWell = false;
        break;
      }
    }
    state.turnIndex = gTurn;
    render();
    if (window.roomEngine?.connected && window.roomSession?.isHost) window.roomEngine.publishTurn().catch(() => {});
  }

  window.rollGooseBoard = () => {
    if (isRolling) return;
    isRolling = true;
    const cur = gPlayers[gTurn];
    const roll = Math.floor(Math.random() * 6) + 1;
    playTone(620, 'triangle', 0.14);

    const overlay = document.getElementById('goose-dice-overlay');
    const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    document.getElementById('goose-dice-val').textContent = diceFaces[roll - 1];
    document.getElementById('goose-dice-sub').textContent = slText("{0} {1} gooide {2}!",cur.avatar,cur.name,roll);
    overlay.classList.add('show');

    let stepsLeft = roll;
    let dir = 1;

    const stepInterval = setInterval(() => {
      cur.pos += dir;
      if (cur.pos >= LAST_IDX) {
        cur.pos = LAST_IDX;
        if (stepsLeft > 1) dir = -1;
      }
      playTone(540 + cur.pos * 6, 'sine', 0.05, 0.08);
      render();
      stepsLeft--;

      if (stepsLeft <= 0) {
        clearInterval(stepInterval);
        setTrackedTimeout(() => {
          overlay.classList.remove('show');
          isRolling = false;
          const landedType = BOARD_SEQ[cur.pos].type;
          showTileModal(cur, landedType);
        }, 380);
      }
    }, 170);
    activeTimers.push(stepInterval);
  };

  render();
}
function initVierkant() {
  // De middelste kaart blijft vanaf het begin open.
  const ACTIVE_COORDS = [
    // Bovenste arm (rij 0)
    [0,1],[0,2],[0,3],[0,4],[0,5],
    // Rij 1
    [1,0],[1,3],[1,6],
    // Rij 2
    [2,0],[2,3],[2,6],
    // Middelste horizontale balk (rij 3)
    [3,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],
    // Rij 4
    [4,0],[4,3],[4,6],
    // Rij 5
    [5,0],[5,3],[5,6],
    // Onderste arm (rij 6)
    [6,1],[6,2],[6,3],[6,4],[6,5]
  ];

  const coordToIdx = {};
  const cards = ACTIVE_COORDS.map(([r, c], i) => {
    coordToIdx[`${r},${c}`] = i;
    const isCenter = (r === 3 && c === 3);
    return {
      r,
      c,
      val: Math.floor(Math.random() * 12) + 1,
      open: isCenter,
      justOpened: false
    };
  });

  let selectedIdx = null;
  let compareFromIdx = null;
  let streakCount = 0;
  let failed = false;
  let complete = false;
  let statusMsg = slText("Kies een roze kaart naast de open kaart of geef de beurt door.");

  function getAdjacentIndices(idx) {
    const { r, c } = cards[idx];
    const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
    const res = [];
    dirs.forEach(([dr, dc]) => {
      const k = `${r + dr},${c + dc}`;
      if (coordToIdx[k] !== undefined) res.push(coordToIdx[k]);
    });
    return res;
  }

  function isSelectableClosed(idx) {
    if (failed || complete || cards[idx].open) return false;
    return getAdjacentIndices(idx).some(n => cards[n].open);
  }

  function render() {
    const p = currentPlayer();
    const stakeNum = Math.min(2,streakCount+1);
    const stakeLabel = slText("Inzet: {0} {1}",stakeNum,stakeNum === 1 ? slText("slok") : slText("slokken"));

    let gridHtml = '';
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const idx = coordToIdx[`${r},${c}`];
        if (idx === undefined) {
          gridHtml += `<div></div>`;
          continue;
        }
        const card = cards[idx];
        const canPick = isSelectableClosed(idx);
        const isSel = selectedIdx === idx;
        const isRef = compareFromIdx === idx;

        let cls = 'vk-tile ';
        if (card.open) cls += 'open';
        else if (canPick) cls += 'adjacent';
        else cls += 'closed';

        if (isSel) cls += ' selected';
        if (isRef) cls += ' ref-highlight';

        gridHtml += `<div class="${cls}" onclick="event.stopPropagation();clickVkTile(${idx})">${card.open ? card.val : ''}</div>`;
      }
    }

    document.getElementById('game-stage').innerHTML = `
      <div class="turn-pill" style="border-color:rgba(255,255,255,0.16);">
        <span>${p.avatar}</span>
        <span>${slHtml("Beurt:")} <strong>${p.name}</strong></span>
        <span style="color:var(--neon-yellow);font-weight:900;">• ${stakeLabel}</span>
      </div>

      <div class="vk-board-panel">
        <div class="vk-7x7-grid">${gridHtml}</div>
      </div>

      <div id="vk-msg-box" class="vk-status-bar" role="status">${statusMsg}</div>

      ${!complete ? `<div class="vk-actions">
        ${selectedIdx!==null ? `<div class="btn-row">
          <button class="primary-btn cyan" onclick="guessVkTile('lower')">${slHtml("↓ Lager dan {0}",cards[compareFromIdx].val)}</button>
          <button class="primary-btn" onclick="guessVkTile('higher')">${slHtml("↑ Hoger dan {0}",cards[compareFromIdx].val)}</button>
        </div>` : ''}
        <button class="primary-btn green" onclick="passVkTurn()">${slHtml("Beurt doorgeven →")}</button>
      </div>` : ''}
    `;
  }

  window.clickVkTile = (idx) => {
    if (failed || complete || !cards[idx]) return;
    const card = cards[idx];
    if (card.open) {
      if (selectedIdx !== null) {
        const adj = getAdjacentIndices(selectedIdx);
        if (adj.includes(idx)) {
          compareFromIdx = idx;
          statusMsg = slText("Wordt de kaart hoger of lager dan {0}?",card.val);
          render();
        }
      }
      return;
    }

    if (!isSelectableClosed(idx)) {
      showToast(slText("Kies een oplichtende kaart naast een open kaart!"));
      return;
    }

    const openAdj = getAdjacentIndices(idx).filter(n => cards[n].open);
    selectedIdx = idx;
    compareFromIdx = openAdj[0];
    statusMsg = openAdj.length > 1
      ? slText("Hoger of lager dan {0}? Je kunt ook een andere open buurkaart kiezen.",cards[openAdj[0]].val)
      : slText("Wordt de kaart Hoger of Lager dan {0}?",cards[openAdj[0]].val);
    render();
  };

  window.guessVkTile = (dir) => {
    if (failed || complete || selectedIdx===null || compareFromIdx===null || !['lower','higher'].includes(dir)) return;
    const target = cards[selectedIdx];
    const refVal = cards[compareFromIdx].val;
    const ok = (dir === 'higher' && target.val > refVal) || (dir === 'lower' && target.val < refVal);

    target.open = true;
    target.justOpened = true;

    selectedIdx = compareFromIdx = null;
    if (ok) {
      streakCount++;
      complete = cards.every(c=>c.open);
      if (complete) {
        statusMsg = slText("Alle kaarten zijn open! {0} draaide de laatste kaart om.",currentPlayer().name);
        window.Playfield?.celebrate();
      } else {
        playTone(720, 'triangle', 0.14);
        statusMsg = slText("Goed, het was {0}! Kies nog een kaart of geef de beurt door.",target.val);
      }
    } else {
      failed = true;
      playExplosionSound();
      const pen = Math.min(2,streakCount+1);
      const p = currentPlayer();
      statusMsg = slText("Fout, het was {0}. {1} neemt {2} {3}.",target.val,p.name,pen,pen===1?slText("slok"):slText("slokken"));
    }
    render();
    if(complete)Uitslag.show({title:slText("Gewonnen!"),player:currentPlayer(),detail:slText("De laatste kaart is omgedraaid. Het hele vierkant ligt open!")});
  };

  window.passVkTurn = () => {
    if (complete) return;
    // Alleen kaarten uit deze beurt gaan bij een fout weer dicht.
    for(const c of cards){
      if(failed && c.justOpened){
        c.open=false;
        c.val=Math.floor(Math.random()*12)+1;
      }
      c.justOpened=false;
    }
    failed=false;
    streakCount = 0;
    selectedIdx = null;
    compareFromIdx = null;
    nextTurn();
    statusMsg = slText("{0} is aan de beurt. Kies een roze kaart.",currentPlayer().name);
    render();
  };

  render();
}
function releaseGameWebGL() {
  const release = window._releaseGameWebGL;
  window._releaseGameWebGL = null;
  if (release) release();
}
function trackGameWebGL(renderer, scene, canvas, onLost) {
  releaseGameWebGL();
  const lost = event => { event.preventDefault(); releaseGameWebGL(); onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  window._releaseGameWebGL = () => {
    canvas.removeEventListener('webglcontextlost', lost);
    const geometries = new Set(), materials = new Set(), textures = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      const list = Array.isArray(object.material) ? object.material : [object.material];
      list.forEach(material => {
        if (!material) return;
        materials.add(material);
        if (material.map) textures.add(material.map);
      });
    });
    textures.forEach(texture => texture.dispose());
    materials.forEach(material => material.dispose());
    geometries.forEach(geometry => geometry.dispose());
    renderer.dispose();
    renderer.forceContextLoss?.();
  };
}

function initKrokodil(roomMirror = false) {

  clearActiveTimers();
  releaseGameWebGL();
  const totalTeeth = 10;
  let teethLeft = totalTeeth;
  let badTooth = Math.floor(Math.random() * totalTeeth);
  let snapped = false;
  const fishRound = String(Date.now()) + Math.random().toString(36).slice(2);
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let prevX = 0;

  function updateHeader(msgHtml) {
    const p = currentPlayer();
    const pill = document.getElementById('croc-turn-pill');
    if (pill) {
      pill.innerHTML = `
        <span>${partyText(p.avatar)}</span>
        <span>${slHtml("Beurt:")} <strong>${partyText(p.name)}</strong></span>
        <span style="color:var(--neon-cyan);font-weight:900;">${slHtml("• {0}/{1} tanden",teethLeft,totalTeeth)}</span>
      `;
    }
    const badge = document.getElementById('croc-top-badge');
    if (badge) {
      badge.textContent = snapped ? slText("💥 HAP! De goudvis beet!") : slText("🦷 Tik op een tand ({0} over)",teethLeft);
    }
    if (msgHtml) {
      const msgEl = document.getElementById('croc-msg');
      if (msgEl) msgEl.innerHTML = msgHtml;
    }
  }

  document.getElementById('game-stage').innerHTML = `
    <div id="croc-turn-pill" class="turn-pill" style="border-color:rgba(255,255,255,0.16);"></div>

    <div id="croc-stage" class="canvas-stage" style="border:1.5px solid rgba(245,158,11,0.48);background:radial-gradient(circle at 50% 42%, #30200b 0%, #06080d 78%);">
      <div id="croc-top-badge" style="position:absolute;top:12px;left:50%;transform:translateX(-50%);background:rgba(12,16,22,0.88);border:1.5px solid rgba(245,158,11,0.65);color:#f3f4f6;padding:6px 14px;border-radius:999px;font-size:0.78rem;font-weight:800;white-space:nowrap;z-index:4;box-shadow:0 4px 14px rgba(0,0,0,0.6);">
        ${slHtml("🦷 Tik op een tand (10 over)")}
      </div>

      <canvas id="croc-canvas"></canvas>

      <div style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(12,16,22,0.88);border:1.5px solid rgba(0,245,212,0.45);color:#cbd5e1;padding:6px 14px;border-radius:999px;font-size:0.74rem;font-weight:800;white-space:nowrap;z-index:4;box-shadow:0 4px 14px rgba(0,0,0,0.6);">
        ${slHtml("🔄 Sleep om de vis te draaien")}
      </div>
    </div>

    <div id="croc-msg" style="background:rgba(13,18,28,0.92);border:1.5px solid rgba(0,245,212,0.55);border-radius:18px;padding:11px 14px;font-size:0.84rem;font-weight:800;text-align:center;color:#f8fafc;box-shadow:0 0 18px rgba(0,245,212,0.14);">
      ${slHtml("{0} {1} begint! Draai de goudvis of tik op een tand.",currentPlayer().avatar,currentPlayer().name)}
    </div>

    <div class="btn-row">
      <button class="sub-btn" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);font-weight:700;" onclick="initKrokodil()">${slHtml("Nieuwe Ronde 🔄")}</button>
      <button class="sub-btn" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);font-weight:700;" onclick="openRules('krokodil')">${slHtml("📖 Blub Bijt-info")}</button>
    </div>
  `;

  updateHeader();

  const wrap = document.getElementById('croc-stage');
  const canvas = document.getElementById('croc-canvas');
  const teeth = [];
  const touchTeeth = Array.from({ length: totalTeeth }, (_, index) => ({ userData: { index, pressed: false } }));

  function setToothVisual(index, pressed, disabled = pressed) {
    const model = touchTeeth[index];
    if (!model) return;
    model.userData.pressed = pressed;
    const tooth = teeth[index];
    if (tooth) {
      tooth.userData.pressed = pressed;
      tooth.userData.targetY = pressed ? -0.035 : 0.34;
    }
    const fallbackTooth = wrap.querySelector('[data-fish-tooth="' + index + '"]');
    if (fallbackTooth) {
      fallbackTooth.classList.toggle('is-pressed', pressed);
      fallbackTooth.setAttribute('aria-disabled', String(disabled));
      fallbackTooth.setAttribute('tabindex', disabled ? '-1' : '0');
    }
  }

  window.pressFishTooth = (i, fromRoom = false) => {
    if (!Number.isInteger(i) || i < 0 || i >= totalTeeth || snapped || touchTeeth[i].userData.pressed) return;
    const room = window.roomEngine;
    const stage = document.getElementById('game-stage');
    if (!fromRoom && room?.connected && window.liveRoom?.code) {
      const session = window.roomSession;
      const active = currentPlayer();
      const myName = session.isHost ? session.hostName : session.myPlayerName;
      const isMyTurn = active?.uid ? active.uid === room.authUid :
        Boolean(active && myName && active.name.toLowerCase() === myName.toLowerCase());
      if (!isMyTurn || (session.isHost ? !session.hostParticipates : session.myParticipates === false) ||
          stage?.dataset.turnLocked === 'true' || stage?.dataset.actionPending === 'true') return;
    }
    if (roomMirror) {
      if (!room?.connected) return;
      room.submitAction({ type: 'fish', index: i }).catch(() => showToast(slText("Zet doorsturen is niet gelukt. Probeer opnieuw.")));
      return;
    }
    pressFishTooth(touchTeeth[i]);
  };
  function publishFishState() {
    const room = window.roomEngine;
    if (roomMirror || !room?.connected || !window.roomSession?.isHost) return;
    const loser = snapped ? currentPlayer() : null;
    const data = { round: fishRound, epoch: room.gameEpoch, pressed: touchTeeth.filter(t => t.userData.pressed).map(t => t.userData.index), snapped,
      loser: loser ? { name: loser.name, avatar: loser.avatar } : null };
    const epoch = room.gameEpoch;
    room.fishWriteQueue = (room.fishWriteQueue || Promise.resolve()).catch(() => {}).then(() => {
      if (room.connected && room.gameEpoch === epoch && state.currentGameId === 'krokodil')
        return room.writeSessionChild('fishState', data);
    }).catch(error => console.error('Goudvisstatus opslaan mislukt', error));
  }
  if (roomMirror) {
    window.applyRoomFishState = data => {
      if (!data) return;
      const pressedIndices = Array.isArray(data.pressed) ? data.pressed : [];
      touchTeeth.forEach(t => {
        const i = t.userData.index, pressed = pressedIndices.includes(i);
        setToothVisual(i, pressed, pressed || Boolean(data.snapped));
      });
      teethLeft = totalTeeth - pressedIndices.length;
      snapped = Boolean(data.snapped);
      updateHeader(snapped ? `${slText("💥 HAP!")} ` + partyText(data.loser?.name || slText("Speler")) + ` ${slText("heeft verloren.")}` : slText("Kies een vrije tand als je aan de beurt bent."));
      if (snapped) Uitslag.blub(data.loser, true);
      else document.getElementById('croc-loser-banner')?.remove();
    };
  } else {
    publishFishState();
  }
  function mountFishFallback() {
    canvas.style.display = 'none';
    if (wrap.querySelector('.fish-interactive-fallback')) return;
    const panel = document.createElement('div');
    panel.className = 'fish-interactive-fallback';
    const toothShapes = Array.from({ length: totalTeeth }, (_, i) => {
      const t = i / (totalTeeth - 1);
      const x = 102 + t * 216;
      const y = 158 + Math.sin(t * Math.PI) * 34;
      const angle = (t - 0.5) * -20;
      return '<g class="fish-fallback-tooth" data-fish-tooth="' + i + '" role="button" tabindex="0" aria-label="' + slHtml("Tand {0}",i+1) + '" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' +
        '<g class="fish-fallback-tooth-core"><path d="M-10 5 Q-11 -7 -5 -11 Q0 -15 5 -11 Q11 -7 10 5 L8 12 Q0 16 -8 12Z" fill="url(#fishFallbackTooth)" stroke="#b8aeb0" stroke-width="1.2"/>' +
        '<path d="M-5 -7 Q-2 -10 1 -10" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></g></g>';
    }).join('');
    panel.innerHTML = `<svg viewBox="0 0 420 268" role="group" aria-label="${slHtml("Goudvis met aanklikbare tanden")}">` +
      '<defs>' +
      '<radialGradient id="fishFallbackGold" cx="30%" cy="20%" r="80%"><stop stop-color="#ffe2a1"/><stop offset=".38" stop-color="#ff9227"/><stop offset=".78" stop-color="#fa5c0b"/><stop offset="1" stop-color="#ad3204"/></radialGradient>' +
      '<linearGradient id="fishFallbackMouth" x2="0" y2="1"><stop stop-color="#5a101c"/><stop offset=".65" stop-color="#bf2541"/><stop offset="1" stop-color="#f35d64"/></linearGradient>' +
      '<linearGradient id="fishFallbackTooth" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f6f1e8"/><stop offset="1" stop-color="#a9b5c3"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="210" cy="236" rx="162" ry="19" fill="#141b25" stroke="#00d9c4" stroke-width="4"/>' +
      '<path d="M145 91 Q112 40 77 30 Q80 68 104 94 Q79 115 76 151 Q113 131 148 113Z" fill="url(#fishFallbackGold)" stroke="#d86a0d" stroke-width="3"/>' +
      '<path d="M168 56 Q184 22 211 22 Q206 42 233 59Z" fill="url(#fishFallbackGold)" stroke="#dd7717" stroke-width="2"/>' +
      '<ellipse cx="210" cy="119" rx="113" ry="87" fill="url(#fishFallbackGold)" stroke="#db7210" stroke-width="3"/>' +
      '<ellipse cx="210" cy="156" rx="109" ry="57" fill="#ff8019" stroke="#ad420a" stroke-width="3"/>' +
      '<ellipse cx="210" cy="153" rx="99" ry="49" fill="url(#fishFallbackMouth)" stroke="#e87316" stroke-width="4"/>' +
      '<path d="M142 166 Q210 143 278 166 Q245 198 210 198 Q170 196 142 166Z" fill="#e24d59" opacity=".65"/>' +
      '<ellipse cx="151" cy="79" rx="23" ry="29" fill="#e88419"/><ellipse cx="151" cy="76" rx="18" ry="23" fill="url(#fishFallbackTooth)"/><ellipse cx="154" cy="76" rx="9" ry="13" fill="#232128"/><circle cx="157" cy="71" r="3.5" fill="#fff"/>' +
      '<ellipse cx="269" cy="79" rx="23" ry="29" fill="#e88419"/><ellipse cx="269" cy="76" rx="18" ry="23" fill="url(#fishFallbackTooth)"/><ellipse cx="272" cy="76" rx="9" ry="13" fill="#232128"/><circle cx="275" cy="71" r="3.5" fill="#fff"/>' +
      '<path d="M115 113 Q210 95 305 113 L302 131 Q210 118 118 131Z" fill="url(#fishFallbackGold)" stroke="#d46a10" stroke-width="3"/>' +
      '<ellipse cx="197" cy="105" rx="5" ry="2.5" fill="#7a390f"/><ellipse cx="223" cy="105" rx="5" ry="2.5" fill="#7a390f"/>' +
      toothShapes + '</svg>';
    wrap.appendChild(panel);
    panel.addEventListener('click', event => {
      const tooth = event.target.closest('[data-fish-tooth]');
      if (tooth && tooth.getAttribute('aria-disabled') !== 'true') window.pressFishTooth(Number(tooth.dataset.fishTooth));
    });
    panel.addEventListener('keydown', event => {
      const tooth = event.target.closest('[data-fish-tooth]');
      if (!tooth || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      tooth.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    touchTeeth.forEach(t => setToothVisual(t.userData.index, t.userData.pressed, t.userData.pressed || snapped));
  }

  function pressFishTooth(tooth) {
      if (!tooth || tooth.userData.pressed) return;
      if (snapped) return;
      const index = tooth.userData.index;
      setToothVisual(index, true);
      teethLeft--;

      if (tooth.userData.index === badTooth) {
        snapped = true;
        touchTeeth.forEach(t => setToothVisual(t.userData.index, t.userData.pressed, true));
        playExplosionSound();
        const loser = currentPlayer();
        const penaltyTxt = slText("{0} mag één slok nemen of passen!",loser.name);
        updateHeader(`💥 <strong>${slHtml("HAP!!")}</strong> ${slHtml("Rotte kies geraakt! {0}",partyText(penaltyTxt))}`);
        Uitslag.blub(loser, false);
        publishFishState();
        if (window.roomEngine?.connected && window.roomSession?.isHost) window.roomEngine.publishTurn().catch(() => {});
      } else {
        playTone(740, 'triangle', 0.11);
        nextTurn();
        const nxt = currentPlayer();
        updateHeader(`${slHtml("✅ Veilige tand! Nu is {0}",partyText(nxt.avatar))} <strong>${partyText(nxt.name)}</strong> ${slHtml("aan de beurt.")}`);
        publishFishState();
      }
  }


  if (!window.THREE) { mountFishFallback(); return; }

  const W = wrap.clientWidth || 340;
  const H = wrap.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
  camera.position.set(0, 2.45, 6.30);
  camera.lookAt(0, 0.40, 0.45);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (error) { mountFishFallback(); return; }
  trackGameWebGL(renderer, scene, canvas, () => { clearActiveTimers(); mountFishFallback(); });
  renderer.setPixelRatio(window.roomEngine?.connected
    ? Math.min(window.devicePixelRatio || 1, 1.35)
    : Math.min(window.devicePixelRatio || 1, 2));
  // WebKit kan de vis na een draai onzichtbaar maken als de WebGL-buffer
  // van formaat verandert. Op een aanraakscherm schalen CSS en de camera
  // mee met het speelveld, terwijl de buffer van de ronde behouden blijft.
  const fixedFishBuffer = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  renderer.setSize(W, H, false);

  // Warme studio-belichting voor de glanzende oranje speelgoedvis.
  scene.add(new THREE.HemisphereLight(0xfff2d1, 0x21150b, 0.56));
  const keyLight = new THREE.DirectionalLight(0xfff5dc, 0.8);
  keyLight.position.set(3.5, 8.5, 6.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffb84d, 0.36);
  fillLight.position.set(-5, 4, 3);
  scene.add(fillLight);

  const pinkGlow = new THREE.PointLight(0xff2a85, 0.85, 6.5);
  pinkGlow.position.set(0, -0.25, 2.55);
  scene.add(pinkGlow);

  const crocGroup = new THREE.Group();
  crocGroup.rotation.y = 0;
  scene.add(crocGroup);

  // 1. RONDE DRAAISCHIJF MET CYAN NEON RING
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 3.0, 0.34, 48),
    new THREE.MeshStandardMaterial({ color: 0x151b28, metalness: 0.35, roughness: 0.42 })
  );
  baseDisc.position.y = -0.82;
  crocGroup.add(baseDisc);

  const neonRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.86, 0.06, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00c9a7, emissiveIntensity: 0.75, roughness: 0.2 })
  );
  neonRing.rotation.x = Math.PI / 2;
  neonRing.position.y = -0.64;
  crocGroup.add(neonRing);

  for (let m = 0; m < 12; m++) {
    const ang = (m / 12) * Math.PI * 2;
    const tickMat = new THREE.MeshStandardMaterial({
      color: m === 0 ? 0xfee440 : 0x38bdf8,
      emissive: m === 0 ? 0xf59e0b : 0x0284c7,
      emissiveIntensity: 0.65
    });
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.32), tickMat);
    tick.position.set(Math.sin(ang) * 2.52, -0.63, Math.cos(ang) * 2.52);
    tick.rotation.y = ang;
    crocGroup.add(tick);
  }

  // Speelgoedmaterialen voor een goudvis met een open bek en porseleinen tanden.
  const goldPlastic = new THREE.MeshPhongMaterial({ color: 0xfa5c0e, shininess: 72, specular: 0xffbf89 });
  const goldShade = new THREE.MeshPhongMaterial({ color: 0xc13b05, shininess: 58, specular: 0xffad59 });
  const bellyGold = new THREE.MeshPhongMaterial({ color: 0xff9f3b, shininess: 44, specular: 0xffe9b3 });
  const gumRed = new THREE.MeshPhongMaterial({ color: 0xb01222, shininess: 30, specular: 0x692930 });
  const throatDarkRed = new THREE.MeshPhongMaterial({ color: 0x8f0d1a, shininess: 45 });
  const toothWhite = new THREE.MeshPhongMaterial({ color: 0xe8ecf2, shininess: 28, specular: 0x4a5260 });
  const nostrilDark = new THREE.MeshPhongMaterial({ color: 0x26292e, shininess: 35 });
  const irisPurple = new THREE.MeshPhongMaterial({ color: 0xe87516, shininess: 80 });
  const pupilBlack = new THREE.MeshPhongMaterial({ color: 0x14151a, shininess: 120 });

  // Helper: U-vormige extrusie voor onderkaak, tandvlees en bovenkaak
  function createUShapeExtrude(width, straightLen, depth, bevelSize) {
    const hw = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, straightLen);
    shape.absarc(0, straightLen, hw, Math.PI, 0, true);
    shape.lineTo(hw, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: bevelSize,
      bevelThickness: bevelSize
    });
    geo.rotateX(Math.PI / 2); // Ligt nu vlak in XZ-vlak, neus wijst naar +Z
    return geo;
  }

  // 2. GOUDVIS-LICHAAM, VINNEN EN ONDERLIP
  const lowerJawGroup = new THREE.Group();
  lowerJawGroup.position.set(0, -0.34, -0.25);
  crocGroup.add(lowerJawGroup);

  // Ronde, goudkleurige speelgoedvis achter de open bek.
  const fishBody = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 32), goldPlastic);
  fishBody.scale.set(1.34, 1.02, 1.34);
  fishBody.position.set(0, 0.37, -0.68);
  lowerJawGroup.add(fishBody);

  const fishBelly = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 28), bellyGold);
  fishBelly.scale.set(1.00, 0.54, 1.02);
  fishBelly.position.set(0, -0.13, -0.47);
  lowerJawGroup.add(fishBelly);

  // De onderlip blijft openstaan zodat de tanden goed zichtbaar zijn.
  const lowerOuterGeo = createUShapeExtrude(2.02, 0.98, 0.32, 0.11);
  const lowerOuterMesh = new THREE.Mesh(lowerOuterGeo, goldPlastic);
  lowerOuterMesh.position.set(0, 0.12, 0);
  lowerJawGroup.add(lowerOuterMesh);

  const innerRedGeo = createUShapeExtrude(1.78, 0.91, 0.16, 0.06);
  const innerRedMesh = new THREE.Mesh(innerRedGeo, gumRed);
  innerRedMesh.position.set(0, 0.24, 0.04);
  lowerJawGroup.add(innerRedMesh);

  const tonguePad = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 18), throatDarkRed);
  tonguePad.scale.set(1.15, 0.12, 1.5);
  tonguePad.position.set(0, 0.30, 0.86);
  lowerJawGroup.add(tonguePad);

  [-1.12, 1.12].forEach(hx => {
    const hingeOuter = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), goldShade);
    hingeOuter.scale.set(0.42, 1, 1.12);
    hingeOuter.position.set(hx, 0.26, 0.04);
    lowerJawGroup.add(hingeOuter);
  });

  // Gespleten staartvin, rugvin en twee zijvinnen maken de goudvis herkenbaar.
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.bezierCurveTo(-0.26, 0.10, -0.58, 0.72, -1.02, 0.88);
  tailShape.bezierCurveTo(-1.22, 0.94, -1.13, 0.45, -0.72, 0.08);
  tailShape.bezierCurveTo(-1.10, 0.06, -1.34, 0.02, -1.42, 0);
  tailShape.bezierCurveTo(-1.34, -0.02, -1.10, -0.06, -0.72, -0.08);
  tailShape.bezierCurveTo(-1.13, -0.45, -1.22, -0.94, -1.02, -0.88);
  tailShape.bezierCurveTo(-0.58, -0.72, -0.26, -0.10, 0, 0);
  tailShape.closePath();
  const tailFin = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.16, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.06, bevelThickness: 0.05 }), new THREE.MeshPhongMaterial({ color: 0xf97316, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
  tailFin.position.set(0, 0.37, -1.82);
  lowerJawGroup.add(tailFin);

  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(-0.62, 0);
  dorsalShape.bezierCurveTo(-0.50, 0.26, -0.44, 0.68, -0.18, 0.73);
  dorsalShape.bezierCurveTo(0.02, 0.76, 0.02, 0.42, 0.20, 0.38);
  dorsalShape.bezierCurveTo(0.38, 0.34, 0.42, 0.62, 0.52, 0.56);
  dorsalShape.bezierCurveTo(0.65, 0.48, 0.62, 0.20, 0.66, 0);
  dorsalShape.closePath();
  const dorsalFin = new THREE.Mesh(new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.13, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.05, bevelThickness: 0.04 }), new THREE.MeshPhongMaterial({ color: 0xef6c12, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
  dorsalFin.position.set(0, 1.02, -0.82);
  lowerJawGroup.add(dorsalFin);

  const sideFinShape = new THREE.Shape();
  sideFinShape.moveTo(0, 0.06);
  sideFinShape.bezierCurveTo(-0.18, 0.34, -0.82, 0.62, -0.88, 0.30);
  sideFinShape.bezierCurveTo(-0.91, 0.12, -0.60, 0.03, -0.49, 0);
  sideFinShape.bezierCurveTo(-0.64, -0.12, -0.86, -0.45, -0.66, -0.51);
  sideFinShape.bezierCurveTo(-0.38, -0.57, -0.12, -0.18, 0, -0.08);
  sideFinShape.closePath();
  [-1, 1].forEach(side => {
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(sideFinShape, { depth: 0.11, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.045, bevelThickness: 0.035 }), new THREE.MeshPhongMaterial({ color: 0xf97316, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
    fin.rotation.y = side * Math.PI / 2;
    fin.position.set(side * 1.13, 0.28, -0.38);
    lowerJawGroup.add(fin);
  });

  // Drie gebogen kieuwlijntjes aan beide zijden.
  [-1, 1].forEach(side => {
    for (let g = 0; g < 3; g++) {
      const gill = new THREE.Mesh(new THREE.TorusGeometry(0.30 - g * 0.025, 0.022, 8, 24, Math.PI * 0.78), goldShade);
      gill.rotation.y = side * Math.PI / 2;
      gill.rotation.z = Math.PI * 0.12;
      gill.position.set(side * 1.12, 0.28, -0.12 - g * 0.12);
      lowerJawGroup.add(gill);
    }
  });

  // 3. GOUDKLEURIGE BOVENKOP, BOLLE OGEN EN BEWEGENDE BOVENLIP
  const upperHeadPivot = new THREE.Group();
  upperHeadPivot.position.set(0, 0.22, -0.05);
  const openAngle = -0.46;
  upperHeadPivot.rotation.x = openAngle;
  lowerJawGroup.add(upperHeadPivot);

  const fishHead = new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 32), goldPlastic);
  fishHead.scale.set(1.16, 0.96, 0.92);
  fishHead.position.set(0, 0.56, -0.25);
  upperHeadPivot.add(fishHead);

  // Bolle wangen en een korte, ronde kop geven het silhouet een echte goudvisvorm.
  [-1, 1].forEach(side => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), bellyGold);
    cheek.scale.set(0.74, 0.82, 0.60);
    cheek.position.set(side * 0.73, 0.43, 0.35);
    upperHeadPivot.add(cheek);
  });

  const upperLipGeo = createUShapeExtrude(2.0, 0.96, 0.26, 0.11);
  const upperLip = new THREE.Mesh(upperLipGeo, goldPlastic);
  upperLip.position.set(0, 0.30, 0.02);
  upperHeadPivot.add(upperLip);

  const palateGeo = createUShapeExtrude(1.72, 0.88, 0.07, 0.035);
  const palateMesh = new THREE.Mesh(palateGeo, throatDarkRed);
  palateMesh.position.set(0, 0.12, 0.07);
  upperHeadPivot.add(palateMesh);

  // Kleine neusgaatjes boven de lip.
  [-0.20, 0.20].forEach(nx => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), nostrilDark);
    nostril.scale.set(1.25, 0.42, 0.7);
    nostril.position.set(nx, 0.51, 0.82);
    upperHeadPivot.add(nostril);
  });

  // Grote, vriendelijke goudvisogen aan weerszijden van de kop.
  [-0.72, 0.72].forEach(ex => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.43, 26, 22), goldShade);
    socket.scale.set(0.78, 1.02, 0.9);
    socket.position.set(ex, 0.99, 0.02);
    upperHeadPivot.add(socket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 26, 22), toothWhite);
    eyeball.scale.set(0.78, 1.0, 0.72);
    eyeball.position.set(ex * 1.02, 1.0, 0.29);
    upperHeadPivot.add(eyeball);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), irisPurple);
    iris.scale.set(0.82, 1, 0.58);
    iris.position.set(ex * 1.04, 0.99, 0.46);
    upperHeadPivot.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 18), pupilBlack);
    pupil.position.set(ex * 1.05, 0.98, 0.55);
    upperHeadPivot.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), toothWhite);
    glint.position.set(ex * 1.05 - 0.05, 1.05, 0.60);
    upperHeadPivot.add(glint);
  });

  // 4. 10 AFGERONDE WITTE TANDEN IN DE OPEN VISSENBEK
  for (let i = 0; i < totalTeeth; i++) {
    const t = i / (totalTeeth - 1);
    const across = t * 2 - 1;
    const tx = across * 0.83;
    const tz = 1.55 - 0.50 * across * across;

    const toothGroup = new THREE.Group();
    const toothMaterial = toothWhite.clone();
    const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 18), toothMaterial);
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), toothMaterial);
    topCap.scale.set(1, 0.72, 1);
    topCap.position.y = 0.11;
    toothGroup.add(baseCyl);
    toothGroup.add(topCap);

    toothGroup.position.set(tx, 0.34, tz);
    toothGroup.scale.set(0.60, 1.10, 0.60); // Afzonderlijke tanden op de voorrand van de bek.
    toothGroup.userData = { index: i, pressed: touchTeeth[i].userData.pressed, targetY: touchTeeth[i].userData.pressed ? -0.035 : 0.34, toothMaterial };
    if (toothGroup.userData.pressed) toothGroup.position.y = -0.035;
    baseCyl.userData.parentTooth = toothGroup;
    topCap.userData.parentTooth = toothGroup;

    lowerJawGroup.add(toothGroup);
    teeth.push(toothGroup);
  }
  lowerJawGroup.scale.setScalar(1.12); // De goudvis vult het mobiele speelvlak iets beter.
  // Rechtstreeks tikken op de tanden van het 3D-model.
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', slText("Goudvis. Kies een tand met de pijltjestoetsen en druk op Enter."));
  let pointerId = null, startY = 0, lastX = 0, keyboardTooth = -1;
  function showKeyboardTooth(index) {
    keyboardTooth = index;
    teeth.forEach((t, i) => {
      const mat = t.userData.toothMaterial;
      if (mat) mat.emissive.setHex(i === index && !t.userData.pressed ? 0x805000 : 0x000000);
    });
    const badge = document.getElementById('croc-top-badge');
    if (badge && !snapped) badge.textContent = index >= 0 ? `${slText("🦷 Tand")} ` + (index + 1) + ` ${slText("geselecteerd")}` : slText("🦷 Tik op een tand (") + teethLeft + ` ${slText("over)")}`;
  }
  canvas.addEventListener('focus', () => {
    const first = touchTeeth.findIndex(t => !t.userData.pressed);
    if (first >= 0) showKeyboardTooth(first);
  });
  canvas.addEventListener('blur', () => showKeyboardTooth(-1));
  canvas.addEventListener('keydown', event => {
    if (snapped) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      let next = keyboardTooth < 0 ? 0 : keyboardTooth;
      for (let n = 0; n < totalTeeth; n++) {
        next = (next + step + totalTeeth) % totalTeeth;
        if (!touchTeeth[next].userData.pressed) { showKeyboardTooth(next); break; }
      }
    } else if (['Enter', ' '].includes(event.key) && keyboardTooth >= 0) {
      event.preventDefault(); window.pressFishTooth(keyboardTooth);
    }
  });
  function findToothAt(clientX, clientY, touch) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    function hitAt(x, y) {
      ray.setFromCamera(new THREE.Vector2((x - rect.left) / rect.width * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1), camera);
      const hit = ray.intersectObject(lowerJawGroup, true)[0];
      return hit?.object.userData.parentTooth || null;
    }
    const direct = hitAt(clientX, clientY);
    // Bewaar ook het oorspronkelijke raakvlak van ingedrukte tanden.
    const radius = touch ? 13 : 7;
    let nearest = null, distance = radius, center = null;
    for (const tooth of teeth) {
      const point = new THREE.Vector3(tooth.position.x, 0.34 + 0.06 * tooth.scale.y, tooth.position.z)
        .applyMatrix4(tooth.parent.matrixWorld).project(camera);
      const x = rect.left + (point.x + 1) * rect.width / 2;
      const y = rect.top + (1 - point.y) * rect.height / 2;
      const d = Math.hypot(clientX - x, clientY - y);
      if (d < distance) { nearest = tooth; distance = d; center = { x, y }; }
    }
    if (nearest?.userData.pressed) return null;
    if (direct) return direct.userData.pressed ? null : direct;
    if (nearest && hitAt(center.x, center.y) === nearest) return nearest;
    return null;
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId; isDragging = true; dragMoved = false;
    dragStartX = lastX = prevX = event.clientX; startY = event.clientY;
    try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
  });
  canvas.addEventListener('pointermove', event => {
    if (!isDragging || event.pointerId !== pointerId) return;
    if (Math.hypot(event.clientX - dragStartX, event.clientY - startY) > 9) dragMoved = true;
    if (dragMoved) crocGroup.rotation.y += (event.clientX - lastX) * 0.013;
    lastX = event.clientX;
  });
  canvas.addEventListener('pointerup', event => {
    if (event.pointerId !== pointerId) return;
    const wasClick = isDragging && !dragMoved && Math.hypot(event.clientX - dragStartX, event.clientY - startY) <= 9;
    isDragging = false; pointerId = null;
    if (!wasClick || snapped) return;
    const tooth = findToothAt(event.clientX, event.clientY, event.pointerType === 'touch');
    if (tooth) window.pressFishTooth(tooth.userData.index);
  });
  canvas.addEventListener('pointercancel', () => { isDragging = false; pointerId = null; });
  canvas.addEventListener('lostpointercapture', () => { isDragging = false; pointerId = null; });

  let renderWidth = W, renderHeight = H;
  let targetJawRot = openAngle;
  function animate() {
    const width = wrap.clientWidth, height = wrap.clientHeight;
    if (width > 0 && height > 0 && (width !== renderWidth || height !== renderHeight)) {
      renderWidth = width; renderHeight = height; camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (!fixedFishBuffer) renderer.setSize(width, height, false);
    }
    if (snapped) targetJawRot = -0.02;
    upperHeadPivot.rotation.x += (targetJawRot - upperHeadPivot.rotation.x) * 0.25;

    teeth.forEach(t => {
      t.position.y += (t.userData.targetY - t.position.y) * 0.28;
    });

    renderer.render(scene, camera);
    requestTrackedAnimationFrame(animate);
  }
  animate();
}
window.mountRoomFish = function(data) {
  if (!data || !data.round || Number(data.epoch) !== Number(window.roomEngine?.gameEpoch)) return;
  if (window._roomFishRound !== data.round || !document.getElementById('croc-canvas')) {
    initKrokodil(true);
    window._roomFishRound = data.round;
  }
  window.applyRoomFishState?.(data);
};
