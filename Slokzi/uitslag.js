/* Eén uitslag voor de spelleider, de spelers en de kijkers in de kamer. */
window.Uitslag=(()=>{
  const refresh='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10a8 8 0 1 0-1.6 7M20 4v6h-6"/></svg>';
  const person=player=>[player?.avatar,player?.name].filter(Boolean).join(' ');
  const winners=players=>players.length>2?players.length+` ${slText("winnaars")}`:players.map(person).join(' ');
  function add(parent,tag,text,id){
    const node=document.createElement(tag);
    if(id)node.id=id;
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function restart(){
    resetQuestionSession();
    return startCurrentGame();
  }
  function show({title,player,headline,detail,hint,rows=[],...options}){
    const body=document.createElement('section');
    body.className='end-body';
    add(body,'h2',title,'end-title');
    add(body,'strong',headline||person(player),'end-player');
    if(detail)add(body,'p',detail,'end-detail');
    if(rows.length){
      const list=add(body,'ul','');
      list.className='end-list';
      list.tabIndex=0;
      list.setAttribute('aria-label',slText("Uitslag per speler"));
      for(const {label,value,note,mine} of rows){
        const row=add(list,'li','');
        if(mine)row.className='mine';
        add(row,'span',label);
        if(value)add(row,'b',value);
        if(note)add(row,'small',note);
      }
    }
    if(hint)add(body,'small',hint).className='end-hint';
    mount(body,options);
  }
  // Het gedeelde spelbord bevat alleen de gezuiverde inhoud. Iedere telefoon
  // opent zelf een modaal venster met de juiste bediening.
  function mount(body,{guest=false,again=restart,retryLabel='Opnieuw spelen',color,track,winner}={}){
    const stage=document.getElementById('game-stage');
    const game=state.currentGameId;
    if(stage.querySelector('dialog.end-stage'))return;
    const dialog=document.createElement('dialog');
    dialog.id=game==='krokodil'?'croc-loser-banner':'game-result';
    dialog.className='end-stage';
    if(game==='krokodil')dialog.classList.add('end-reef');
    if(color)dialog.style.setProperty('--beam',color);
    if(body.querySelector('.end-list'))dialog.classList.add('end-ranked');
    if(body.querySelector('h2')?.textContent.length>11)dialog.classList.add('end-long');
    dialog.setAttribute('aria-labelledby','end-title end-player');
    if(body.querySelector('#end-detail'))dialog.setAttribute('aria-describedby','end-detail');
    const art=game==='kartRace'&&winner?KartArt.paint(winner.driver,winner.kart):Spotlight.art(game);
    dialog.innerHTML=`<div class="end-decor" aria-hidden="true"><div class="end-hero">${art}</div></div>`;
    if(game==='kartRace'&&Number.isInteger(track)){
      const scene=KartArt.image(track).cloneNode();
      scene.alt='';
      scene.className='end-course';
      dialog.classList.add('end-circuit');
      dialog.prepend(scene);
    }
    dialog.append(body);
    if(guest){
      add(body,'small',slText("Wacht op de nieuwe ronde van de spelleider."));
    }else{
      const retry=add(body,'button',retryLabel);
      retry.className='primary-btn end-retry';
      retry.insertAdjacentHTML('afterbegin',refresh);
      retry.autofocus=true;
      const back=add(body,'button',slText("Terug naar spellen"));
      back.className='end-other';
      for(const button of [retry,back]){
        button.type='button';
        button.dataset.roomHostOnly='true';
      }
      retry.onclick=async()=>{
        retry.disabled=back.disabled=true;
        try{await again();}
        finally{retry.disabled=back.disabled=false;}
      };
      back.onclick=()=>document.getElementById('game-back-btn').click();
    }
    dialog.oncancel=e=>{
      e.preventDefault();
      dialog.querySelector('.end-other')?.click();
    };
    stage.append(dialog);
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function blub(player,guest){
    show({title:slText("Verloren!"),player,guest,detail:slText("Rotte tand! Eén slok of pas."),again:()=>{
      initKrokodil();
      enforceMyTurnOnStage();
    }});
  }
  return {show,person,winners,blub,mirror:body=>mount(body,{guest:true})};
})();
