'use strict'
const $=s=>document.querySelector(s), box=$('dialog'), key='dagritme1'
const names=['Start','Geldzaken','Sport','Koken','Mijn dag']
const icons={
  Start:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  Geldzaken:'M21 8H5a2 2 0 010-4h13v4M3 6v12q0 2 2 2h16V8M21 12h-6v4h6',
  Sport:'M2 10v4m3-8v12m3-10v8m0-4h8m0-4v8m3-10v12m3-8v4',
  Koken:'M5 15a5 5 0 012-10q5-7 10 0a5 5 0 012 10v6H5z M5 17h14',
  'Mijn dag':'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4',
  plus:'M5 12h14M12 5v14', arrow:'M4 12h16m-6-6 6 6-6 6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  settings:'M3 6h4m4 0h10M7 4h4v4H7zM3 17h10m4 0h4m-8-2h4v4h-4z',
  heart:'M12 21S2 14 2 8a5.5 5.5 0 0110-3A5.5 5.5 0 0122 8c0 6-10 13-10 13Z',
  clock:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 6v6l4 2',
  search:'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14M15 15l6 6',
  check:'M4 12l5 5 11-11',basket:'M2 9h20l-3 11H5zM7 9l4-6m6 6-4-6m-3 10v3m4-3v3'
}
const icon=(i,fill=false)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const today=()=>iso(new Date()), asDate=d=>new Date(d+'T12:00')
const offset=(d,n)=>{let a=asDate(d);a.setDate(a.getDate()+n);return iso(a)}
const fmt=(d,long=false)=>asDate(d).toLocaleDateString('nl-NL',long?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'short'})
const week=d=>Array.from({length:7},(_,i)=>offset(d,i-(asDate(d).getDay()+6)%7))
const shortDays=['Ma','Di','Wo','Do','Vr','Za','Zo']
const euro=n=>(n/100).toLocaleString('nl-NL',{style:'currency',currency:'EUR'}),sum=arr=>arr.reduce((a,b)=>a+b,0)
const uid=()=>crypto.randomUUID(),dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&iso(asDate(d))===d
let page=0,tab=0,day=today(),menuDay=today(),month=day.slice(0,7),data,toastId,locked=false
let filter='Alles',query='',favs=false,fast=false
function normalize(v){
  const fresh={version:2,library:1,money:[],sport:[],recipes:structuredClone(standaard),plan:{},shop:[],tasks:[],journal:{},habits:[],limits:{},goals:[],fixed:[],routines:[],minutes:120,people:2,stars:[],clocks:[]}
  fresh.recipeEdition=3
  if(!v)return fresh
  if(v.version===2){
    if((v.recipeEdition||1)<fresh.recipeEdition){
      const known=new Set(v.recipes.map(x=>x.name))
      const additions=v.recipeEdition===2?wereldkeuken:[...kookboek,...wereldkeuken]
      v.recipes.push(...structuredClone(additions.filter(x=>!known.has(x.name))))
      v.recipeEdition=fresh.recipeEdition
    }
    return {...fresh,...v}
  }
  if(!v.library)for(const x of dishes)if(!v.recipes.some(y=>y.name===x.name))v.recipes.push(x)
  for(const x of standaard.slice(24))if(!v.recipes.some(y=>y.name===x.name))v.recipes.push(x)
  let plan={}
  for(const [d,id] of Object.entries(v.plan))plan[d+'|2']={id,n:2}
  return {...fresh,recipes:v.recipes,money:v.money,sport:v.sport,plan}
}
function verify(v){
  const ensure=b=>{if(!b)throw Error('Ongeldige back-up')}
  if(v.budget)ensure(validBudget(v.budget))
  const str=s=>typeof s==='string',num=n=>Number.isSafeInteger(n)&&n>=0,ids=a=>Array.isArray(a)&&a.length&&a.every(i=>num(i)&&moves[i])
  for(const k of ['money','sport','recipes','shop','tasks','habits','goals','fixed','routines'])ensure(Array.isArray(v[k])&&v[k].every(x=>x&&str(x.name)))
  for(const k of ['journal','limits','plan'])ensure(v[k]&&typeof v[k]==='object'&&!Array.isArray(v[k]))
  for(const x of v.recipes)ensure(str(x.items)&&str(x.steps)&&num(x.min)&&(!x.photo||/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.photo)))
  for(const x of [...v.money,...v.sport])ensure(dateOK(x.date)&&str(x.kind))
  for(const x of v.money.concat(v.fixed))ensure(num(x.amount))
  for(const x of v.fixed)ensure(num(x.day)&&x.day>=1&&x.day<=31&&str(x.id))
  for(const x of v.tasks)ensure(!x.time||str(x.time))
  for(const x of v.shop)ensure(x.qty==null||Number.isFinite(x.qty))
  for(const limit of Object.values(v.limits))ensure(num(limit))
  for(const x of v.sport)ensure(num(x.min))
  for(const [k,x] of Object.entries(v.plan))ensure(dateOK(k.slice(0,10))&&/^\|[0-3]$/.test(k.slice(10))&&num(x.id)&&v.recipes[x.id]&&num(x.n)&&x.n>=1&&x.n<=20)
  for(const x of v.habits.concat(v.tasks))ensure(Array.isArray(x.done)&&x.done.every(dateOK)&&dateOK(x.date)&&(!x.ids||ids(x.ids)))
  for(const x of v.routines)ensure(ids(x.ids))
  for(const x of v.goals)ensure(num(x.target)&&num(x.saved))
  ensure(Array.isArray(v.stars)&&v.stars.every(str)&&num(v.minutes)&&num(v.people)&&v.people>0&&v.people<=20)
  ensure(Array.isArray(v.clocks)&&v.clocks.every(c=>str(c.name)&&num(c.end)))
  for(const [k,val] of Object.entries(v.journal))ensure(dateOK(k)&&val&&typeof val==='object'&&(!val.water||num(val.water))&&(val.sleep==null||Number.isFinite(val.sleep)))
  return v
}
function init(){
  try{const raw=localStorage.getItem(key);data=verify(normalize(raw?JSON.parse(raw):null))}
  catch{locked=true;data=normalize();alert('Opslag niet leesbaar. Bestaande gegevens blijven staan. Wijzigingen zijn tijdelijk tot je een geldige back-up terugzet.')}
  $('#backup').innerHTML=icon('settings')+'<span>Instellingen</span>'
  let date=today()
  render();tick();setInterval(()=>{
    if(today()!==date&&!box.open){
      if(day===date)day=today()
      if(menuDay===date)menuDay=today()
      if(sportDay===date)sportDay=today()
      if(month===date.slice(0,7))month=today().slice(0,7)
      date=today();render()
    }
    tick()
  },500)
}
function persist(){
  try{if(locked)throw Error();localStorage.setItem(key,JSON.stringify(data));return true}
  catch{alert('Wijzigingen zijn alleen tijdelijk. Download een back-up via Instellingen.');return false}
}
function notify(text){
  const el=$('#toast');el.textContent=text;el.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>el.hidden=true,3200)
}
function save(msg){closeBox();const ok=persist();render();if(msg&&ok)notify(msg)}
function closeBox(){if(box.open)box.close()}
function modal(title,content){
  $('#title').textContent=title;$('#body').innerHTML=content
  if(!box.open)box.showModal()
  box.scrollTop=0
}
function go(i,t=0,d){
  closeBox();page=i;tab=t;filter='Alles';query='';fast=favs=false
  if(i===4)day=d||today()
  if(i===3)menuDay=d||today()
  render();scrollTo(0,0)
}
function render(){
  document.body.dataset.page=page;document.title=names[page]+' · Dagritme'
  $('nav').innerHTML=[0,4,3,2,1].map(i=>`<button class="${page===i?'active':''}" onclick="go(${i})">${icon(names[i])}${names[i]}</button>`).join('')
  $('main').innerHTML=[start,moneyPage,sportPage,kitchenPage,dayPage][page]()
  if($('#results'))browse()
  tick()
}
function heading(title,btn='',subtitle=fmt(today(),true)){
  return `<div class="row heading"><div><div class="overline">${esc(subtitle)}</div><h1>${esc(title)}</h1></div>${btn}</div>`
}
const tabs=list=>`<div class="tabs">${list.map((n,i)=>`<button class="${tab===i?'selected':''}" onclick="tab=${i};render()">${esc(n)}</button>`).join('')}</div>`
const field=(label,key,value='',type='text',extra='')=>`<label>${esc(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${extra} ></label>`
const select=(label,key,options,value)=>`<label>${esc(label)}<select name="${key}">${options.map(o=>{let [v,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(n)}</option>`}).join('')}</select></label>`
const textarea=(label,k,v='',extra='')=>`<label>${label}<textarea name="${k}" ${extra}>${esc(v)}</textarea></label>`
const nameField=(label,value)=>field(label,'name',value,'text','required maxlength="95" pattern=".*\\S.*"')
const dateField=d=>field('Datum','date',d,'date','required min="1900-01-01" max="9999-12-31"')
const numberField=(label,k,v,min=1,max=1440)=>field(label,k,v,'number',`required min="${min}" max="${max}"`)
const progress=(n,total)=>`<progress value="${Math.max(n,0)}" max="${Math.max(total,1)}"></progress>`
const add=(label,action)=>`<button class="primary" onclick="${action}">${icon('plus')}${label}</button>`
const empty=text=>`<div class="empty">${text}</div>`
const pencil=(action,label='Wijzig')=>`<button class="plain" onclick="${action}">${label}</button>`
function form(title,content,submit,remove,btn='Opslaan'){
  modal(title,`<form id="form">${content}<div class="row actions"><button class="primary">${btn}</button>${remove?'<button type="button" class="danger" id="remove">Verwijderen</button>':''}</div></form>`)
  $('#form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)),e.target)}
  if(remove)$('#remove').onclick=()=>{if(confirm('Wil je dit verwijderen?'))remove()}
}
function start(){
  const cards=[['Mijn dag','Planning en gewoontes','#ffe8a6'],['Koken','Recepten en boodschappen','#ffdac6'],['Sporten','Oefeningen en schema’s','#dedaff'],['Geldzaken','Budget en spaardoelen','#c2e9da']]
  return `<div class="welcome"><div class="overline">${fmt(today(),true)}</div><h1>Wat wil je doen?</h1></div>
    <div class="choices">${cards.map(([name,sub,color],i)=>`<button class="choice" style="--bg:${color}" onclick="go(${4-i})">
    <svg viewBox="0 0 360 260" class="art" aria-hidden="true"><circle cx="180" cy="137" r="115" fill="white" opacity=".29"/><ellipse cx="180" cy="232" rx="101" ry="10" opacity=".07"/>${drawings[3-i]}</svg>
    <div><h2>${name}${icon('arrow')}</h2><p>${sub}</p></div></button>`).join('')}</div>
    <div class="row section"><h2>Vandaag</h2>${pencil('go(4)','Mijn dag '+icon('arrow'))}</div>
    <div class="panel homeStats">${homeSummary()}</div>`
}
const plainSearch=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim()
function browse(){
  const sport=page===2,items=sport?moves:data.recipes
  let n=0
  const order=sport?sportOrder:variedOrder(items)
  $('#results').innerHTML=order.map(i=>{
    const x=items[i]
    const g=sport?x.group:groupOf(x),star=data.stars.includes(page+'-'+i)
    const tags=sport?[]:foodTags(x)
    if((!sport&&blocked(x))||(filter!=='Alles'&&g!==filter&&!tags.includes(filter))||(favs&&!star)||(fast&&x.min>20)||!plainSearch([x.name,x.items,g,...tags].join(' ')).includes(plainSearch(query)))return ''
    n++
    return `<article class="card"><button class="openCard" onclick="${sport?'exercise':'readRecipe'}(${i})">
      ${sport?pose(i):foodPic(x)}
      <div class="caption"><div class="meta">${esc(g)} <span>·</span> ${sport?x.reps:x.min+' min'}</div><h3>${esc(x.name)}</h3></div></button>
      <button class="fav ${star?'liked':''}" aria-label="Favoriet ${esc(x.name)}" aria-pressed="${star}" onclick="starItem(${i})">${icon('heart',star)}</button></article>`
  }).join('')||empty('Geen resultaten. Kies een ander filter of wis je zoekterm.')
  $('#count').textContent=n+(sport?' oefeningen':' recepten')
}
function starItem(i){
  let k=page+'-'+i
  data.stars=data.stars.includes(k)?data.stars.filter(a=>a!==k):[...data.stars,k]
  persist();browse()
}
function library(sport){
  const groups=sport?[...new Set(moves.map(m=>m.group))]:['Mexicaans','Kip','Vis','Vlees',...slots,'Eigen']
  return `<div class="search"><div>${icon('search')}<input type="search" placeholder="${sport?'Zoek op oefening of spiergroep':'Zoek op gerecht of ingrediënt'}" value="${esc(query)}" oninput="query=this.value;browse()"></div>
  <button class="${favs?'active':''}" onclick="favs=!favs;render()">${icon('heart',favs)} Favorieten</button>
  ${sport?'':`<button class="${fast?'active':''}" onclick="fast=!fast;render()">${icon('clock')} Tot 20 min</button>`}</div>
  <div class="row filters"><div class="buttons">${['Alles',...groups].map(g=>`<button class="${filter===g?'active':''}" onclick="filter=this.textContent;render()">${g}</button>`).join('')}</div><small id="count"></small></div>
  <div id="results" class="grid"></div>`
}
function timer(name,secs){
  data.clocks.push({name,end:Date.now()+1000*secs});persist();tick()
}
function timerDialog(name='Focus',min=25){
  form('Timer starten',nameField('Naam',name)+numberField('Minuten','min',min),x=>{timer(x.name,+x.min*60);closeBox()},null,'Start')
}
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function tick(){
  const area=box.open?box:document.body
  const el=$('#clocks')
  if(!area.contains(el)||(!box.open&&el.parentElement!==document.body))area.append(el)
  data.clocks.forEach((c,i)=>{
    const s=Math.max(0,Math.ceil((c.end-Date.now())/1000))
    let b=el.children[i]
    if(!b){b=document.createElement('button');el.append(b)}
    b.textContent=c.name+' · '+(s?clockText(s):'Klaar!')+'  ×'
    b.className=s?'':'ready'
    b.onclick=()=>{if(s&& !confirm('Timer stoppen?'))return;data.clocks.splice(i,1);persist();tick()}
  })
  while(el.children.length>data.clocks.length)el.lastChild.remove()
  if($('#elapsed'))updateSession()
}
function settings(){
  modal('Instellingen',`<p>Je gegevens blijven in deze browser op dit apparaat. Download regelmatig een back-up. Dit bestand bevat ook je persoonlijke gegevens.</p>
  <div class="buttons section"><button class="primary" onclick="download()">Back-up downloaden</button></div><label>Back-up terugzetten<input type="file" accept=".json" id="restore"></label>
  <hr><h3>Voorkeuren</h3><form id="prefs">${numberField('Standaard aantal personen','people',data.people,1,20)}${numberField('Eigen sportdoel per week (minuten)','minutes',data.minutes,1,10080)}<button class="primary">Opslaan</button></form>
  <hr><small>Timers geven een melding in de geopende app. Dagritme verstuurt geen meldingen op de achtergrond.</small>`)
  $('#prefs').onsubmit=e=>{e.preventDefault();data.people=+e.target.elements.people.value;data.minutes=+e.target.elements.minutes.value;save()}
  $('#restore').onchange=async e=>{
    if(!e.target.files[0])return
    try{
      const raw=JSON.parse(await e.target.files[0].text())
      if(!raw?.recipes||!raw.money||!raw.sport||!raw.plan||raw.version&&raw.version!==2)throw Error()
      const v=verify(normalize(raw))
      if(v.recipes.some(blocked))return alert('Import gestopt. Een recept bevat een term voor mosterd, noten, pinda’s of een risicoproduct.')
      if(confirm('Wil je de huidige gegevens vervangen door deze back-up?')){
        data=v;locked=false;session=null;persist();go(0)
      }
    }catch{alert('Ongeldige back-up. Controleer het bestand.')}
  }
}
function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.download='Dagritme-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
