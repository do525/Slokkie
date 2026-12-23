/* Het spelfilter werkt ook zonder netwerk. Favorieten blijven op dit apparaat. */
(() => {
  const layout='spotlight',catalog=GAMES,aliases={paardenrace:slText("paardrace"),vraagMaarRaak:slText("vragenkaarten dates flirts wie zou het meest"),rangschik:slText("rangschik de groep"),truthOrDare:slText("waarheid durven doen")},luckIds=[];
  const tags=[['all',slText("Alle spellen")],['fav',slText("Favorieten")],['party',slText("Party"),'krokodil '+VRAAG_SPELLEN.map(g=>g.id).join(' ')],['cards',slText("Kaartspellen"),'vierkant bussen kingsen paardenrace'],['board',slText("Bordspellen"),'ganzenbord'],['arcade',slText("Arcade"),'kartRace krokodil'],['qr',slText("QR-multiplayer"),catalog.map(g=>g.id).join(' ')]];
  SlokkieLang.labels(aliases);
  tags.forEach(tag=>SlokkieLang.labels(tag));
  const key='slokkie.favorieten.v1';
  const favorites=new Set();
  try { for(const id of JSON.parse(localStorage.getItem(key)||'[]')) favorites.add(id==='wieZou'?'vraagMaarRaak':id); } catch {}
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  let active=null;
  const $=id=>document.getElementById(id);
  const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z"/></svg>';
  // Illustraties in dezelfde kleuren als de spelkaarten.
  const categories={
    party:['#ff65a8',`
      <path d="M12 73 28 24l34 33-46 20q-6 2-4-4" fill="#ffb63d"/>
      <path d="M13 69 55 47l7 10-46 20q-6 2-3-8" fill="#ff7839"/>
      <path d="m22 42 13-9 10 9-27 14ZM14 66l37-21 8 8-47 20Z" fill="#ff4c89"/>
      <ellipse cx="45" cy="41" rx="25" ry="10" transform="rotate(44 45 41)" fill="#9d2c75" stroke="#ff95b4" stroke-width="3"/>
      <path d="M44 38c2-12 17-11 12-22s-19 4-6 6 19-1 18-14" fill="none" stroke="#5bf2db" stroke-width="4" stroke-linecap="round"/>
      <path d="M54 45q13-15 29-8M36 34q3-13-5-21" fill="none" stroke="#ffd862" stroke-width="4" stroke-linecap="round"/>
      <path d="M67 52l6-3 5 7-6 3zM14 20l5-3 4 7-5 3z" fill="#a590ff"/>
      <path d="m78 12 3 6 7 3-7 3-3 7-3-7-6-3 6-3Z" fill="#ff86bd"/>
      <circle cx="11" cy="39" r="3" fill="#72ecff"/><circle cx="85" cy="46" r="2.7" fill="#ffe783"/>`],
    cards:['#39e0ce',`
      <g transform="rotate(-20 35 42)"><rect x="14" y="12" width="43" height="59" rx="7" fill="#29619e"/><rect x="14" y="9" width="43" height="59" rx="7" fill="#60dad6"/>
      <rect x="18" y="13" width="35" height="51" rx="4" fill="#26668b" stroke="#ccfcfc" stroke-width="2"/><path d="m35 21 11 17-11 18-11-18z" fill="#66e4ee"/></g>
      <g transform="rotate(13 59 42)"><rect x="35" y="12" width="46" height="62" rx="7" fill="#88a8cd"/><rect x="35" y="9" width="46" height="62" rx="7" fill="#fffdf7"/>
      <path d="M58 54 46 42c-8-10 5-18 12-10 7-8 20 0 12 10Z" fill="#ff4267"/>
      <path d="M41 23l3-8 3 8m-5-2h4M69 57l3 8 3-8m-5 2h4" fill="none" stroke="#e52551" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`],
    board:['#ae8bff',`
      <path d="M5 51 48 32l43 19v8L48 79 5 59Z" fill="#8664d9"/><path d="m48 71 43-20v8L48 79Z" fill="#593fa0"/>
      <g transform="matrix(1 .46 -1 .46 48 31)"><path d="M0 0h43v43H0z" fill="#efefff"/><path d="M0 0h14v14H0z M29 0h14v14H29z M14 14h15v15H14z M0 29h14v14H0z M29 29h14v14H29z" fill="#af98fc"/></g>
      <g fill="#ff6181"><ellipse cx="33" cy="51" rx="14" ry="6" fill="#953361"/><path d="M28 34h10c0 11 9 10 9 16s-28 6-28 0 9-6 9-16"/><circle cx="33" cy="28" r="11"/></g>
      <circle cx="29" cy="24" r="3" fill="#ffbecc"/>
      <g fill="#45dec6"><ellipse cx="63" cy="43" rx="14" ry="6" fill="#147c8e"/><path d="M58 25h10c0 11 9 10 9 16s-28 6-28 0 9-6 9-16"/><circle cx="63" cy="19" r="11"/></g>
      <circle cx="59" cy="15" r="3" fill="#d2fff3"/>`],
    luck:['#ffb251',`
      <g fill="#ea8732" stroke="#995126" stroke-width="1.5"><rect x="50" y="54" width="39" height="15" rx="7"/><rect x="50" y="47" width="39" height="15" rx="7"/><rect x="50" y="40" width="39" height="15" rx="7"/></g>
      <ellipse cx="69.5" cy="41" rx="19" ry="7" fill="#ffcb40" stroke="#ffeb85" stroke-width="3"/>
      <g transform="rotate(-15 36 39)"><path d="M8 25 31 10l32 10v35L40 71 8 59Z" fill="#ef315b" stroke="#f05268" stroke-linejoin="round" stroke-width="4"/>
      <path d="M40 36 63 20v35L40 71Z" fill="#af2354"/><path d="M8 25 31 10l32 10-23 16Z" fill="#ff8590"/>
      <g fill="#fff8e9"><ellipse cx="35" cy="23" rx="5" ry="3"/><ellipse cx="18" cy="37" rx="3.5" ry="4"/><ellipse cx="24" cy="47" rx="3.5" ry="4"/><ellipse cx="30" cy="57" rx="3.5" ry="4"/>
      <ellipse cx="48" cy="41" rx="2.8" ry="4"/><ellipse cx="56" cy="36" rx="2.8" ry="4"/><ellipse cx="48" cy="56" rx="2.8" ry="4"/><ellipse cx="56" cy="51" rx="2.8" ry="4"/></g></g>
      <path d="m76 6 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffdb6c"/>`],
    arcade:['#6d9cff',`
      <path d="M46 30c2-14 16-6 14-17-2-9-24 2-25-8" fill="none" stroke="#7989f6" stroke-width="5" stroke-linecap="round"/>
      <path d="M30 25h36q12 0 17 13l7 24c3 15-10 20-20 11L59 62H37L26 73C16 82 3 77 6 62l7-24q5-13 17-13" fill="#5147bc"/>
      <path d="M30 21h36q12 0 17 13l7 24c3 13-10 18-20 9L59 56H37L26 67C16 76 3 71 6 58l7-24q5-13 17-13" fill="#879ffc"/>
      <path d="M15 35q4-11 15-11h36q9 0 13 7" fill="none" stroke="#d4e4ff" stroke-width="3" stroke-linecap="round"/>
      <path d="M25 30h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#22234f"/>
      <circle cx="63" cy="46" r="6" fill="#524da8"/><circle cx="75" cy="38" r="6" fill="#524da8"/><circle cx="63" cy="44" r="5.6" fill="#64f8db"/><circle cx="75" cy="36" r="5.6" fill="#ff5c9e"/>
      <rect x="44" y="31" width="9" height="4" rx="2" fill="#46418d"/>`],
    quiz:['#ffdc62',`
      <path d="M35 60c0-11-12-13-12-29a25 25 0 0 1 50 0c0 16-12 18-12 29Z" fill="#ffb831"/>
      <path d="M39 59c0-13-14-17-14-28a23 23 0 0 1 46 0c0 11-14 15-14 28Z" fill="#ffe36b"/>
      <path d="M39 29a9 9 0 1 1 16 6l-7 6" fill="none" stroke="#854122" stroke-width="6" stroke-linecap="round"/><circle cx="48" cy="50" r="3.5" fill="#854122"/>
      <rect x="36" y="59" width="24" height="15" rx="5" fill="#91aaea"/><path d="M37 64h21M37 70h21" stroke="#e7eeff" stroke-width="3" stroke-linecap="round"/><path d="M41 74q7 10 14 0" fill="#7486c4"/>
      <path d="m11 10 5 6 M5 32h9m-3 21 7-6m67-37-5 6m11 16h-9m3 21-7-6" fill="none" stroke="#ffe484" stroke-width="4" stroke-linecap="round"/>`],
    qr:['#34d9b4',`
      <g transform="rotate(9 50 43)"><rect x="27" y="9" width="44" height="69" rx="9" fill="#247879"/>
      <rect x="27" y="5" width="44" height="69" rx="9" fill="#59ecd3"/><rect x="31" y="9" width="36" height="61" rx="6" fill="#1e334e"/>
      <path d="M44 14h10 M45 65h8" stroke="#bafefa" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 26h10v10H36z M52 26h10v10H52z M36 42h10v10H36z M52 42h5v5h5v6h-5 M52 49v4 M62 42v.1" fill="none" stroke="#edfffa" stroke-width="3"/>
      <path d="M41 31h.1M57 31h.1M41 47h.1" stroke="#effffc" stroke-linecap="round" stroke-width="3"/></g>
      <path d="M21 27q-10 10-3 21M13 21Q-2 34 8 53M77 36q7 10-3 19m11-24q10 16-3 29" fill="none" stroke="#7cf5dd" stroke-width="3.5" stroke-linecap="round"/>`],
    duel:['#ff7186',`
      <g><path d="M13 8 29 12 70 56 60 65 17 24Z" fill="#d9e7ff"/><path d="M13 8 65 60 60 65 17 24Z" fill="#879eda"/>
      <path d="m63 59 15 15" stroke="#ad6353" stroke-width="9"/><path d="m55 68 18-18m2 26 6-6" stroke="#ffd670" stroke-width="7" stroke-linecap="round"/></g>
      <g transform="translate(96) scale(-1 1)"><path d="M13 8 29 12 70 56 60 65 17 24Z" fill="#f3f6ff"/><path d="M13 8 65 60 60 65 17 24Z" fill="#a1b9f1"/>
      <path d="m63 59 15 15" stroke="#97475b" stroke-width="9"/><path d="m55 68 18-18m2 26 6-6" stroke="#ff6f8e" stroke-width="7" stroke-linecap="round"/></g>
      <path d="m47 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#ffda74"/>`]
  };
  const shortcuts={
    all:'<rect x="4" y="4" width="9" height="9" rx="2"/><rect x="19" y="4" width="9" height="9" rx="2"/><rect x="4" y="19" width="9" height="9" rx="2"/><rect x="19" y="19" width="9" height="9" rx="2"/>',
    new:'<path d="m15 4 3 9 9 3-9 3-3 9-3-9-9-3 9-3z M25 2v7 M21.5 5.5h7"/>'
  };
  function gamesIn(category,search=''){
    const query=fold(search);
    const members=tags.find(t=>t[0]===category)[2]?.split(' ');
    const choices=category==='luck'?luckIds.map(id=>GAMES.find(g=>g.id===id)):catalog.filter(g=>{
      if(category==='all')return true;
      if(category==='fav')return favorites.has(g.id);
      if(category==='new')return g.fresh;
      return members.includes(g.id);
    });
    return choices.filter(g=>fold(g.title+' '+g.badge+' '+(aliases[g.id]||'')+(GOKSPELLEN[g.id]?` ${slText("gokspellen")}`:'')).includes(query));
  }
  function toggleFavorite(id){
    if(favorites.has(id))favorites.delete(id);else favorites.add(id);
    try{localStorage.setItem(key,JSON.stringify([...favorites]));}catch{showToast(slText("Favorieten blijven alleen deze sessie bewaard."));}
  }
  window.buildGameLibrary=()=>{
    if(layout!=='klassiek'){
      if(!$('hub-screen').dataset.menu){
        if(layout==='spotlight')Spotlight.install();
        window.installMenu({layout,tags,categories,gamesIn,favorites,toggleFavorite});
      }
      return;
    }
  };
})();
