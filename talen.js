// Dutch is the source language. Only app-owned labels are bound at startup.
// Names, custom cards, chatty answers and HTML received from a host are never scanned.
const SlokkieLang = (() => {
  const names = {nl:'Nederlands', en:'English', de:'Deutsch', fr:'Français', es:'Español'};
  const titles = {nl:'Taal', en:'Language', de:'Sprache', fr:'Langue', es:'Idioma'};
  const packs = {nl:{ui:{}}};
  const key = 'slokkie.language';
  const params = new URLSearchParams(location.search);
  const bindings = [];
  const controls = [];
  const valid = code => Object.hasOwn(names, code);
  let current = 'nl', preferred = 'nl';
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) preferred = saved;
  } catch {}
  const requested = params.get('lang');
  if (!params.has('r') && valid(requested)) preferred = requested;
  function register(code, ui) {
    packs[code] = {ui};
  }
  // The same situations and follow-up questions recur on many cards. Store each
  // sentence once per language and assemble the deck only when first selected.
  function cards(code, sentences, pools) {
    Object.assign(packs[code], {sentences, pools});
  }
  function deck(pack) {
    if (!pack.vmr) {
      pack.vmr = {};
      for (const [theme,rows] of Object.entries(slCardIndex)) {
        pack.vmr[theme] = rows.map(row => row.map(i=>pack.sentences[i]).join(' '));
      }
    }
    return pack.vmr;
  }
  function message(source) {
    const ui = packs[current].ui;
    return Object.hasOwn(ui, source) ? ui[source] : source;
  }
  function format(source, args, html) {
    const value = message(source);
    // Escape the translated literal, keeping explicitly supplied markup (e.g. SVG icons).
    const template = html ? partyText(value) : value;
    return args.length ? template.replace(/\{(\d+)\}/g, (_,i) => args[i] ?? '') : template;
  }
  function bind(original, set) {
    const source = original.trim().replace(/[ \t\u00a0]+/g, ' ');
    if (!Object.hasOwn(packs.en.ui,source)) return;
    const prefix = original.match(/^\s*/)[0], suffix = original.match(/\s*$/)[0];
    bindings.push(() => set(prefix + message(source) + suffix));
  }
  function labels(object) {
    for (const [k,v] of Object.entries(object)) {
      if (typeof v === 'string') bind(v, text => {object[k] = text;});
    }
  }
  function bindPage() {
    bind(document.title, value => {document.title = value;});
    const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('script,style,noscript,svg,select,.sl-language,#carousel-track,#game-stage')) continue;
      bind(node.data, value => {node.data = value;});
    }
    for (const attr of ['aria-label','title','placeholder','alt']) {
      document.querySelectorAll('['+attr+']').forEach(el => {
        if (!el.closest('.sl-language,#carousel-track,#game-stage')) {
          bind(el.getAttribute(attr), value => el.setAttribute(attr,value));
        }
      });
    }
  }
  function selector(id) {
    const label = document.createElement('label');
    label.className = 'sl-language';
    label.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg><select></select>';
    const select = label.querySelector('select');
    select.id = id;
    for (const [code,name] of Object.entries(names)) {
      const option = new Option(name,code);
      option.lang = code;
      select.add(option);
    }
    controls.push(select);
    select.onchange = () => {
      if (window.liveRoom?.code || !valid(select.value)) {
        select.value = current;
        return;
      }
      preferred = select.value;
      let saved = false;
      try { localStorage.setItem(key,preferred); saved = true; } catch {}
      const url = new URL(location.href);
      if (saved) url.searchParams.delete('lang');
      else url.searchParams.set('lang',preferred);
      try { history.replaceState(history.state,'',url); } catch {}
      apply(preferred);
    };
    return label;
  }
  function apply(code) {
    if (!valid(code) || !packs[code]) return;
    const previous = current;
    const game = typeof VMR_POOL !== 'undefined';
    // During a room session, the host owns all player names.
    current = code;
    document.documentElement.lang = code;
    bindings.forEach(update => update());
    for (const select of controls) {
      select.value = code;
      select.setAttribute('aria-label',titles[code]);
    }
    if (!game) return;
    const pack = packs[code];
    Object.assign(VMR_POOL,deck(pack));
    Object.assign(DATA_POOLS,pack.pools);
    for (const option of document.querySelectorAll('#custom-q-cat-select option')) {
      const cat = VMR_CATEGORIES.find(c=>c.id===option.value);
      if (cat) option.textContent = cat.emoji+' '+cat.name;
    }
    if (!window.liveRoom?.code) {
      for (const player of state.players) {
        if (player.defaultName) player.name = message(player.defaultName);
      }
    }
    const mixSize = VMR_POOL.datesFlirts.length;
    document.getElementById('mix-total').textContent = mixSize.toLocaleString(code);
    document.getElementById('mix-size').textContent = (mixSize / document.querySelectorAll('#mix-dialog li').length).toLocaleString(code);
    const privacy = document.querySelector('a[href^="privacy.html"]');
    if (privacy) privacy.href = 'privacy.html?lang='+code;
    if (previous !== current) {
      resetQuestionSession();
      window.dispatchEvent(new Event('sl-language'));
    }
  }
  function init() {
    if (typeof VMR_POOL !== 'undefined') {
      packs.nl.vmr = {...VMR_POOL};
      packs.nl.pools = {...DATA_POOLS};
      [...GAMES,...VMR_CATEGORIES,...GOK_PAARDEN,GOKSPELLEN.paardenrace,Spotlight.tips,
        ...Circuits.types,...Circuits.tracks].forEach(labels);
      document.getElementById('splash-screen').prepend(selector('start-language'));
    }
    bindPage();
    apply(params.has('r') ? (valid(requested) ? requested : 'nl') : preferred);
  }
  return {register,cards,init,labels,selector,format,get current(){return current;},
    follow(code){ if (code !== current && valid(code)) apply(code); },
    restore(){ if (current !== preferred) apply(preferred); },
    lock(active){ controls.forEach(select=>{select.disabled=active;}); }
  };
})();
function slText(source,...args) {return SlokkieLang.format(source,args,false);}
function slHtml(source,...args) {return SlokkieLang.format(source,args,true);}
