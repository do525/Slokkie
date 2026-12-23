/* De volgorde per rij komt overeen met de vier illustratiebladen. */
window.Spotlight=(()=>{
  const $=id=>document.getElementById(id);
  const items=[
    'pimpampet truthOrDare vraagMaarRaak verbodenWoord thirtySeconds triviant wieBenIk charades ganzenbord krokodil vierkant mensErgerJeNiet kingsen bussen pesten rumikub',
    'hogerLager weerwolven mexen kettingreactie airhockey raadjeDraai fruitNinja kopOfMunt galgje schaken kahoot vierOpEenRij boterKaasEieren weetjes300 lingo yahtzee',
    'memory impostor deDealer presidential picolo kartRace wieZou tweeWaarheden geheimeMissie rangschik tekenen tekenketting wieSchreef minigolf zeeslag dammen',
    'domino kwartet emojiQuiz paardenrace roulette eenentwintig fruitautomaat zeven balletjeBalletje kaartduel lotto plinko prijs slot groep feest'
  ].flatMap(ids=>ids.split(' '));
  const palette=[
    'ff6e25 ff3760 ffa211 e83973  ff732a 9343ef 369ef3 ee509b  18a9a7 ef2635 894ce7 3b88f5  bf51df ed591e 634af9 14a197',
    '0ca899 714be9 e12849 f18a14  2f9ef3 f34474 0cb1b2 f28220  248cbd 7564ee f13e48 277deb  c149e9 1588ec 00a590 a241db',
    '794af5 7435c8 274edf eb3453  d231aa 4752ff ff9429 fd6d27  813dda f57424 8756f9 e84991  eb3481 06aa85 1981f5 8a50dd',
    '4083e7 ee4628 e87024 d25927  cd243c 0a9886 cd3aa5 854de4  ec462f 3961db 218cc9 8a42ee  e88920 ff6630 31a7b0 7132db'
  ].join(' ').split(/\s+/);
  const color=id=>id==='tijdbom'?'#ff481f':'#'+(palette[items.indexOf(id)]||'af51f9');
  function art(id){
    if(id==='tijdbom')return '<img class="sp-bomb" src="layouts/tijdbom.webp" alt="">';
    const idx=items.indexOf(id);
    if(idx<0)return GAME_ART[id]||'';
    const sheet=1+Math.floor(idx/16), row=Math.floor(idx/4)%4;
    const y=sheet===4?[4.4,35,67.1,100][row]:row*100/3;
    const position=`background-position:${idx%4*100/3}% ${y}%`;
    if(id==='krokodil')return `<span class="sp-art" aria-hidden="true"><span class="blub-skin sheet-${sheet}" style="${position}"></span></span>`;
    return `<span class="sp-art sheet-${sheet}" aria-hidden="true" style="${position}"></span>`;
  }
  const tips={
    rangschik:slText("Zet de beste match bovenaan en bewaar je ranglijst. Pas na de laatste speler zien jullie de uitslag."),
    wieSchreef:slText("Schrijf een antwoord zonder je naam. Daarna raadt iedereen wie wat schreef."),
    verbodenWoord:slText("Houd de kaart voor jezelf. Zodra de groep het begrip raadt, is de volgende aan de beurt. De klok loopt door!"),
    truthOrDare:slText("Kies een vraag of opdracht. Vraag toestemming als je iemand erbij betrekt. Passen mag altijd. Kies ⋯ en dan Ronde afronden om te stoppen."),
    thirtySeconds:slText("Laat de groep raden en tik goede antwoorden aan. Na één beurt per speler zien jullie de uitslag."),
    vraagMaarRaak:slText("Tik op de kaart voor de volgende vraag. Passen mag altijd. Kies ⋯ en dan Ronde afronden om te stoppen."),
    ganzenbord:slText("Tik op het bord om te gooien en volg de opdracht van het vak waarop je landt."),
    krokodil:slText("Draai de vis om een vrije tand te vinden. Druk er één per beurt in."),
    vierkant:slText("Na een goede gok kun je doorspelen. Met Beurt doorgeven blijven je goede kaarten open."),
    kingsen:slText("Trek om de beurt een kaart. Via Buddies zie je welke afspraken nog gelden."),
    bussen:slText("Dubbele waarde in de piramide? Speel die kaart eerst en tik dan op Extra kaart. In de bus is kaart 4 je checkpoint."),
    kartRace:slText("Tik op Stoppen. Houd bij 0 km/u Drinken vast tot je virtuele glas leeg is. Pas dan kun je finishen!"),
    paardenrace:slText("Kies een aas. Elke omgedraaide kaart helpt de aas van dezelfde soort vooruit."),
  };
  const enabled=()=>document.body.classList.contains('spotlight');
  const current=()=>GAMES.find(g=>g.id===state.currentGameId);
  const inRoom=()=>Boolean(window.roomEngine?.connected);
  const qrOnly=id=>['kahoot','kartRace'].includes(id);
  const controls={
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    small:'<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
    edit:'<path d="m4 15 12-12 5 5-12 12-6 1zM14 5l5 5"/>',
    back:'<path d="M21 12H3m8-8-8 8 8 8"/>',
    dots:'<path d="M4 12h.2m7.7 0h.2m7.7 0h.2" stroke-width="4"/>',
    bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z" fill="currentColor"/>'
  };
  const icon=id=>`<svg aria-hidden="true" class="sp-icon" viewBox="0 0 24 24">${controls[id]}</svg>`;
  const tag=text=>`<span class="sp-tag">${icon('bolt')}${partyText(text)}</span>`;
  function refreshSetup(){
    if(!enabled())return;
    const g=current(), n=state.players.length;
    const connected=inRoom();
    $('sp-players').innerHTML=`<span class="sp-avatar">${art('groep')}</span><span><b>${n} ${n===1?slText("speler"):slText("spelers")}</b>
      <small>${state.players.map(p=>partyText(p.name)).join(' · ')||slText("Wacht op deelnemers")}</small></span>${icon('edit')}`;
    $('sp-players').setAttribute('aria-label',slText("Spelers bekijken en aanpassen"));
    const practice=g.id==='kartRace'&&!connected;
    $('kart-practice').hidden=!practice;
    $('sp-group-label').textContent=connected?slText("QR-kamer"):practice?slText("Solo of met vrienden"):qrOnly(g.id)?slText("Alleen QR-code"):slText("Jullie groep");
    $('sp-players').hidden=qrOnly(g.id)&&!connected;
    $('sp-connection').hidden=qrOnly(g.id)&&!connected;
    $('sp-connection').textContent=connected?slText("Kamer beheren"):slText("QR koppelen");
    const hint=Festival.needsGroup(g.id)&&n<2?slText("Voor dit spel heb je minstens twee spelers nodig."):'';
    $('sp-hint').dataset.adjust=hint?'yes':'no';
    $('sp-hint').textContent=hint||(practice?slText("Oefen tegen drie computerrijders. Met vrienden race je via de QR-code, ieder op een eigen telefoon."):!connected&&qrOnly(g.id)?slText("Iedereen speelt tegelijk op een eigen telefoon. Maak een kamer en laat de anderen de QR-code scannen."):'');
    $('start-game-btn').textContent=hint?(connected?slText("Spelers uitnodigen"):slText("Spelers aanpassen")):!connected&&qrOnly(g.id)?slText("QR-kamer openen"):g.id==='kartRace'?slText("Naar de garage"):slText("▶ Start spel");
  }
  function show(id){
    if(!enabled())return;
    const g=current(), game=id==='game-screen', setup=id==='setup-screen';
    const stage=$('game-stage');
    $('sp-tools').hidePopover();
    if(!game&&!setup)return;
    const screen=$(id);
    screen.dataset.game=g.id;
    screen.style.setProperty('--beam',color(g.id));
    const tile=items.indexOf(g.id);
    if(tile!==-1){
      screen.style.setProperty('--card-sheet',`url("assets/spotlight/set-${1+Math.floor(tile/16)}.webp")`);
      screen.style.setProperty('--card-position',`${tile%4*100/3}% ${Math.floor(tile/4)%4*100/3}%`);
    }
    if(setup){
      $('setup-art').innerHTML=art(g.id);
      $('sp-badge').innerHTML=tag(g.badge);
      $('setup-title').classList.toggle('long',g.title.length>15);
      $('sp-intro').innerHTML=partyText(tips[g.id]);
      refreshSetup();
      return;
    }
    $('sp-emblem').innerHTML=art(g.id);
    $('sp-game-art').innerHTML=art(g.id==='tijdbom'?'prijs':g.id);
    $('sp-game-tip').textContent=tips[g.id];
    $('sp-game-type').innerHTML=tag(g.badge);
    $('sp-again').hidden=inRoom();
    stage.scrollTop=0;
    if(window.roomSession?.isHost!==false)window.Spotlight.onSelect?.(g.id);
  }
  function syncTools(){
    const full=Boolean(document.fullscreenElement);
    $('sp-full').hidden=!document.fullscreenEnabled;
    $('sp-full').innerHTML=icon(full?'small':'full')+(full?slText("Kleiner scherm"):slText("Volledig scherm"));
    $('sp-sound').innerHTML=icon(state.soundOn?'sound':'mute')+(state.soundOn?slText("Geluid uitzetten"):slText("Geluid aanzetten"));
  }
  function confirmAction(title,text,label,action){
    const dialog=$('sp-confirm');
    $('sp-confirm-title').textContent=title;
    $('sp-confirm-text').textContent=text;
    $('sp-ok').textContent=label;
    $('sp-ok').onclick=()=>{dialog.close();action();};
    dialog.showModal();
  }
  function install(){
    document.body.classList.add('spotlight');
    document.querySelector('.ready-art').innerHTML=`<div><img class="slokkie-mark" src="assets/slokkie.svg" alt=""></div><i>${art('kingsen')}</i><i>${art('bussen')}</i><i>${art('krokodil')}</i>`;
    const setup=$('setup-screen'), scroll=setup.querySelector('.setup-scroll'), hero=scroll.querySelector('.setup-header');
    hero.querySelector('#setup-title').insertAdjacentHTML('beforebegin','<div id="sp-badge"></div>');
    const panel=document.createElement('div');
    panel.className='sp-settings';
    setup.append(hero,panel);
    panel.append(scroll,$('kart-practice'),$('start-game-btn'));
    scroll.insertAdjacentHTML('afterbegin',`
      <div class="sp-roster">
        <div class="sp-between"><h2 id="sp-group-label"></h2><button id="sp-connection"></button></div>
        <button id="sp-players" aria-haspopup="dialog"></button>
        <p id="sp-hint" role="status"></p>
        <small class="sp-pas">${slHtml("Kies zelf je drankje. Alcoholvrij kan altijd. Passen mag.")}</small>
      </div>`);
    scroll.insertAdjacentHTML('beforeend',`<aside class="sp-how"><h2>${slHtml("Zo speel je")}</h2><p id="sp-intro"></p></aside>`);
    $('sp-players').onclick=openPlayersModal;
    $('sp-connection').onclick=()=>window.openQrModal();
    const game=$('game-screen');
    $('game-back-btn').innerHTML=icon('back');
    $('active-game-title').insertAdjacentHTML('beforebegin','<span id="sp-emblem"></span>');
    game.querySelector('.top-actions').insertAdjacentHTML('beforeend',`
      <button class="circle-icon-btn" title="${slHtml("Spelopties")}" aria-label="${slHtml("Spelopties")}" popovertarget="sp-tools">${icon('dots')}</button>
      <div id="sp-tools" popover>
        <button id="sp-sound"></button>
        <label class="sp-volume" for="sp-volume">${slHtml("Volume")} <output id="sp-level" for="sp-volume"></output>
          <input id="sp-volume" type="range" min="1" max="100" step="1" aria-label="${slHtml("Volume van het spel")}">
        </label>
        <button id="sp-full"></button>
        <button id="sp-finish" hidden>${slHtml("⚑ Ronde afronden")}</button>
        <button id="sp-again">${slHtml("↻ Opnieuw instellen")}</button>
      </div>`);
    game.insertAdjacentHTML('beforeend',`
      <aside class="sp-side">
        <div id="sp-game-art" aria-hidden="true"></div>
        <div id="sp-game-type"></div>
        <p id="sp-game-tip"></p>
      </aside>`);
    document.body.insertAdjacentHTML('beforeend',`<dialog id="sp-confirm" aria-labelledby="sp-confirm-title">
      <h2 id="sp-confirm-title"></h2><p id="sp-confirm-text"></p>
      <form method="dialog"><button class="sub-btn" autofocus>${slHtml("Annuleren")}</button><button type="button" class="primary-btn" id="sp-ok"></button></form>
    </dialog>`);
    $('sp-tools').addEventListener('beforetoggle',e=>{
      if(e.newState==='open'){
        syncTools();$('sp-again').hidden=inRoom();
        $('sp-finish').hidden=(inRoom()&&!window.roomSession.isHost)||
          !(state.currentGameId==='truthOrDare'||Festival.canEndCards());
      }
    });
    $('sp-finish').onclick=()=>{
      $('sp-tools').hidePopover();
      if(inRoom()&&!window.roomSession.isHost)return;
      if(state.currentGameId==='truthOrDare')endQuestionGame(true);
      else Festival.endCards();
    };
    $('sp-sound').onclick=()=>{window.toggleSoundMute();syncTools();};
    $('sp-full').onclick=async()=>{
      $('sp-tools').hidePopover();
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{showToast(slText("Volledig scherm is niet beschikbaar."));}
    };
    $('sp-again').onclick=()=>{
      $('sp-tools').hidePopover();
      if(inRoom())return;
      confirmAction(slText("Opnieuw instellen?"),slText("De huidige ronde stopt."),slText("Instellen"),()=>openSetup(state.currentGameId));
    };
    $('rules-modal-title').insertAdjacentHTML('beforebegin','<span class="sp-avatar" id="sp-rules-art"></span>');
    const rosterObserver=new MutationObserver(()=>{
      if(setup.classList.contains('active'))refreshSetup();
    });
    for(const id of ['players-modal','qr-modal'])rosterObserver.observe($(id),{attributes:true,attributeFilter:['class']});
    document.addEventListener('keydown',e=>{
      if(!game.classList.contains('active')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.defaultPrevented||
        e.target.closest('input,textarea,select,[contenteditable=true]')||document.querySelector('dialog[open],:popover-open,.modal-backdrop.open,#game-stage [role=dialog]'))return;
      const key=e.key.toUpperCase(), id=state.currentGameId;
      if(id==='airhockey'&&/^(ARROW(LEFT|UP|DOWN|RIGHT)|[WASD])$/.test(key)){
        e.preventDefault();$('ah-canvas')?.movePaddle?.(key);return;
      }
      if(e.repeat||$('game-stage').dataset.turnLocked==='true')return;
      if(id==='lingo'&&/^(BACKSPACE|ENTER|[A-Z])$/.test(key)&&document.querySelector('.lingo-keys')){
        e.preventDefault();upgradeDraftKey(key==='BACKSPACE'?'⌫':key==='ENTER'?'OK':key);return;
      }
      if(id==='galgje'&&/^[A-Z]$/.test(key)){
        const keyButton=[...game.querySelectorAll('button[onclick^="guessHangman"]')].find(b=>b.textContent===key);
        keyButton?.click();return;
      }
      if(id==='vierOpEenRij'&&/^[1-7]$/.test(key))game.querySelectorAll('.up-col')[Number(key)-1]?.click();
      if(e.target.closest('button,[role=button],a,canvas'))return;
      if(key===' '||key==='ENTER'){
        const target=id==='pimpampet'?game.querySelector('.wheel-stage'):game.querySelector('.fp-btn[data-op=pass],.fp-btn[data-op=ignite],.prompt-card[onclick]');
        if(target){e.preventDefault();target.click();}
      }
    });
    document.addEventListener('keydown',e=>{
      if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open],:popover-open'))return;
      const open=[...document.querySelectorAll('.modal-backdrop.open')].at(-1);
      if(!open)return;
      if(open.id==='players-modal')closePlayersModal();
      else if(open.id==='qr-modal')window.closeQrModal();
      else if(['rules-modal','char-picker-modal'].includes(open.id))open.classList.remove('open');
    });
  }
  return {install,show,art,color,tips,refreshSetup,enabled,confirmAction};
})();
