'use strict'
const tasksOn=d=>data.tasks.filter(x=>x.date===d||x.date<d&&(x.repeat==='Dagelijks'||x.repeat==='Wekelijks'&&asDate(d).getDay()===asDate(x.date).getDay()))
  .sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'))
const habitsOn=d=>data.habits.filter(x=>x.date<=d)
const logDay=d=>data.journal[d]||{}
function homeSummary(){
  const d=today(),tasks=tasksOn(d),meals=slots.filter((_,s)=>planned(d,s))
  return [
    ['Mijn dag',tasks.filter(x=>x.done.includes(d)).length+' / '+tasks.length+' taken','go(4)'],
    ['Koken',meals.length+' maaltijden','go(3,1)'],
    ['Sport',sportMins(d)+' min bewogen','go(2,2)'],
    ['basket',data.shop.filter(x=>!x.done).length+' boodschappen','go(3,2)']
  ].map(([ic,t,a])=>`<button onclick="${a}">${icon(ic)}${t}</button>`).join('')
}
function dayPage(){
  const w=week(day),tasks=tasksOn(day),habits=habitsOn(day),j=logDay(day)
  const top=heading('Mijn dag',add('Taak','editTask()'),fmt(day,true))+
    tabs(['Dagplanning','Kalender','Gewoontes','Dagboek','Weekoverzicht'])
  if(tab===1)return top+monthCalendar()
  return top+
    `<div class="row section"><div class="buttons"><input aria-label="Kies dag" type="date" value="${day}" min="1900-01-01" max="9999-12-31" onchange="if(this.value){day=this.value;render()}">${pencil("day=today();render()","Vandaag")}</div>${weekNav(day,'day')}</div>
    <div class="daystrip">${w.map((d,i)=>`<button class="${d===day?'active':''}" onclick="day='${d}';render()">${shortDays[i]} <b>${+d.slice(8)}</b><i class="${tasksOn(d).length?'dot':''}"></i></button>`).join('')}</div>`+
    [()=>`<div class="grid two"><div class="stack"><div class="panel"><div class="row"><h2>Taken en afspraken</h2>${pencil("timerDialog()",icon('clock')+" Focus")}</div>
      ${tasks.length?progress(tasks.filter(x=>x.done.includes(day)).length,tasks.length):''}
      ${tasks.map(x=>{
        const i=data.tasks.indexOf(x)
        return `<div class="line"><label class="check"><input type="checkbox" ${x.done.includes(day)?'checked':''} onchange="toggleDone('tasks',${i})"><span><small>${esc([x.time,x.repeat==='Eenmalig'?'':x.repeat,x.ids?'Training':''].filter(Boolean).join(' · '))}</small><br>${esc(x.name)}</span></label>
        ${x.ids?`<button class="primary" onclick="startTraining(data.tasks[${i}],{x:data.tasks[${i}],d:day})">Start</button>`:''}${pencil('editTask('+i+')')}</div>`
      }).join('')||empty('Nog geen taken. Plan een afspraak of een training.')}
      <div class="buttons">${pencil('editTask()','+ Taak')}${pencil('chooseWorkout()','+ Training')}</div>
      ${day===today()?overdue():''}
      </div>
      <div class="panel"><div class="row"><h2>Gewoontes</h2>${pencil('editHabit()','+ Nieuwe')}</div>${habitList(habits,false)}</div></div>
      <div class="stack"><div class="panel"><div class="row"><h2>Maaltijden</h2>${pencil("go(3,1,day)","Weekmenu "+icon('arrow'))}</div>
      ${slots.map((_,s)=>mealRow(day,s)).join('')}</div>
      <div class="panel"><div class="row"><h2>Dagboek</h2>${pencil('tab=3;render()','Openen')}</div>
      <p>${esc(j.mood||'Nog geen stemming')} · ${j.sleep!=null?esc(j.sleep)+' uur slaap':'Slaap invullen'}</p>${waterRow(j)}
      <small>${sportMins(day)} minuten beweging · ${data.shop.filter(x=>!x.done).length} openstaande boodschappen</small></div></div></div>`,
      ()=>`<div class="panel"><div class="row"><h2>Dagelijkse gewoontes</h2>${add('Gewoonte','editHabit()')}</div>${habitList(habits,true)}</div>`,
      ()=>`<div class="panel"><div class="row"><h2>Hoe gaat het?</h2>${pencil('journalForm()','Invullen')}</div>
      ${waterRow(j)}<div class="line">Stemming<b>${esc(j.mood||'–')}</b></div><div class="line">Slaap<b>${j.sleep!=null?esc(j.sleep)+' uur':'–'}</b></div>
      <h3 class="section">Notities</h3><p class="pre">${esc(j.notes||'Nog geen notitie voor deze dag.')}</p></div>`,
      ()=>summary(w)][tab>1?tab-1:0]()
}
function shiftMonth(delta){
  const d=asDate(day)
  d.setMonth(d.getMonth()+delta,1)
  if(d.getFullYear()<1900||d.getFullYear()>9999)return
  const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
  d.setDate(Math.min(last,asDate(day).getDate()))
  day=iso(d);render()
}
function monthCalendar(){
  const selected=asDate(day),first=day.slice(0,7)+'-01',start=week(first)[0]
  const size=new Date(selected.getFullYear(),selected.getMonth()+1,0).getDate()
  const count=7*Math.ceil(((asDate(first).getDay()+6)%7+size)/7)
  const now=today(),title=selected.toLocaleDateString('nl-NL',{month:'long',year:'numeric'})
  const cells=Array.from({length:count},(_,i)=>{
    const d=offset(start,i)
    if(!dateOK(d)||d<'1900-01-01')return '<span></span>'
    const tasks=tasksOn(d),meals=slots.filter((_,s)=>planned(d,s)).length
    const marks=[]
    if(tasks.some(x=>!x.ids))marks.push('task')
    if(tasks.some(x=>x.ids)||sportMins(d))marks.push('training')
    if(meals)marks.push('dinner')
    const info=[fmt(d,true),...tasks.map(x=>[x.time,x.name].filter(Boolean).join(' '))]
    if(meals)info.push(meals+' maaltijden')
    if(sportMins(d))info.push(sportMins(d)+' min sport')
    return `<button type="button" class="calDay ${d.slice(0,7)===first.slice(0,7)?'':'outside'} ${d===now?'now':''}" aria-label="${esc(info.join(', '))}" title="${esc(info.join(' · '))}" aria-pressed="${d===day}" data-date="${d}" onclick="day='${d}';render()">
      <b>${+d.slice(8)}</b><span>${marks.map(m=>`<i class="${m}"></i>`).join('')}</span></button>`
  }).join('')
  return `<div class="calendarLayout"><section class="panel calendar">
    <div class="row"><button aria-label="Vorige maand" onclick="shiftMonth(-1)">${icon('prev')}</button>
    <h2 aria-live="polite">${title}</h2><button aria-label="Volgende maand" onclick="shiftMonth(1)">${icon('next')}</button></div>
    <div class="calGrid">${shortDays.map(d=>`<small>${d}</small>`).join('')}${cells}</div>
    <div class="legend"><span><i class="task"></i>Taken</span><span><i class="training"></i>Sport</span><span><i class="dinner"></i>Maaltijden</span></div>
    <div class="row"><input aria-label="Ga naar datum" type="date" min="1900-01-01" max="9999-12-31" value="${day}" onchange="if(this.value&&this.validity.valid){day=this.value;render()}">
    <button onclick="day=today();render()">Vandaag</button></div></section>
    <section class="panel dateAgenda"><div class="overline">${day===now?'Vandaag':'Geselecteerde dag'}</div>
    <h2>${fmt(day,true)}</h2>
    ${tasksOn(day).map(x=>{
      const i=data.tasks.indexOf(x)
      return `<div class="line"><label class="check"><input type="checkbox" ${x.done.includes(day)?'checked':''} onchange="toggleDone('tasks',${i})"><span><small>${esc(x.time||'Hele dag')}${x.ids?' · Sport':''}</small><br>${esc(x.name)}</span></label>${pencil('editTask('+i+')')}</div>`
    }).join('')||empty('Nog niets ingepland.')}
    <div class="buttons">${pencil('editTask()','+ Taak')}${pencil('chooseWorkout()','+ Training')}</div>
    ${sportMins(day)?`<p>${sportMins(day)} min gesport</p>`:''}
    <h3 class="section">Maaltijden</h3>${slots.map((_,s)=>mealRow(day,s)).join('')}
    <button class="primary" onclick="go(4,0,day)">Dagplanning openen ${icon('arrow')}</button></section></div>`
}
function chooseWorkout(){
  modal('Training plannen',routines().map((x,i)=>`<button class="line" onclick="editTask(-1,{...routines()[${i}],date:day})">${esc(x.name)} ${icon('plus')}</button>`).join(''))
}
function editTask(i=-1,initial={}){
  const x=data.tasks[i]||initial
  form(x.ids?'Training plannen':'Taak of afspraak',nameField('Naam',x.name)+dateField(x.date||day)+field('Tijd (optioneel)','time',x.time,'time')+select('Herhalen','repeat',['Eenmalig','Dagelijks','Wekelijks'],x.repeat)+(i>=0&&x.repeat!=='Eenmalig'?'<small>Wijzigen of verwijderen geldt voor de hele reeks.</small>':''),y=>{
    y.done=x.done||[];if(x.ids)y.ids=x.ids
    data.tasks[i<0?data.tasks.length:i]=y;day=y.date;save('Gepland op '+fmt(day))
  },i<0?null:()=>{data.tasks.splice(i,1);save()})
}
function toggleDone(type,i){
  const x=data[type][i]
  x.done=x.done.includes(day)?x.done.filter(d=>d!==day):[...x.done,day]
  save()
}
function habitList(habits,full){
  return habits.map(x=>{
    const i=data.habits.indexOf(x)
    const days=week(day).filter(d=>x.done.includes(d)).length
    return `<div class="line"><label class="check"><input type="checkbox" ${x.done.includes(day)?'checked':''} onchange="toggleDone('habits',${i})"><span>${esc(x.name)}</span></label>
      ${full?`<div><small>${days} van ${esc(x.goal)} dagen per week</small>${progress(days,x.goal)}</div>${pencil('editHabit('+i+')')}`:`<small>${days} / ${esc(x.goal)} dagen</small>`}</div>`
  }).join('')||empty('Maak een gewoonte aan, zoals lezen of wandelen.')
}
function editHabit(i=-1){
  const x=data.habits[i]||{}
  form('Gewoonte',nameField('Wat wil je vaker doen?',x.name)+numberField('Doel in dagen per week','goal',x.goal||7,1,7)+field('Startdatum','date',x.date||day,'date','required'),y=>{
    y.goal=+y.goal;y.done=x.done||[];data.habits[i<0?data.habits.length:i]=y;save()
  },i<0?null:()=>{data.habits.splice(i,1);save()})
}
function waterRow(j){
  return `<div class="line"><span>Water · ${esc(j.water||0)} glazen</span><div class="buttons end"><button aria-label="Glas minder" onclick="water(-1)">−</button><button aria-label="Glas meer" onclick="water(1)">+</button></div></div>`
}
function water(n){
  const j=logDay(day);j.water=Math.max(0,(j.water||0)+n);data.journal[day]=j;save()
}
function journalForm(){
  const j=logDay(day)
  form('Dagboek · '+fmt(day),select('Hoe voel je je?','mood',['','Heel goed','Goed','Neutraal','Matig','Slecht'],j.mood)+field('Uren slaap','sleep',j.sleep,'number','min="0" max="24" step="0.25"')+numberField('Glazen water','water',j.water||0,0,1000)+textarea('Notities','notes',j.notes),x=>{
    x.sleep=x.sleep===''?null:+x.sleep;x.water=+x.water;data.journal[day]=x;save()
  })
}
function summary(w){
  const tasks=w.flatMap(d=>tasksOn(d).map(x=>x.done.includes(d)))
  const sleep=w.map(d=>logDay(d).sleep).filter(s=>s!=null)
  const spent=totalMoney(data.money.filter(x=>w.includes(x.date)),'Uitgave')
  return `<div class="row section"><h2>Mijn week</h2><button class="primary" onclick="exportWeek()">${icon('Mijn dag')} Naar agenda (.ics)</button></div>
    <div class="grid two"><div class="panel"><h3>Beweging · ${sum(w.map(sportMins))} minuten</h3>${weekChart(w.map(sportMins))}</div>
    <div class="panel"><h3>Deze week</h3>
    <div class="line">Taken afgerond<b>${tasks.filter(Boolean).length} / ${tasks.length}</b></div>
    <div class="line">Maaltijden gepland<b>${sum(w.map(d=>slots.filter((g,i)=>planned(d,i)).length))}</b></div>
    <div class="line">Uitgaven<b>${euro(spent)}</b></div>
    <div class="line">Gemiddelde slaap<b>${sleep.length?(sum(sleep)/sleep.length).toLocaleString('nl-NL',{maximumFractionDigits:1})+' uur':'–'}</b></div>
    <div class="line">Water<b>${sum(w.map(d=>logDay(d).water||0))} glazen</b></div></div></div>
    <div class="panel">${w.map(d=>`<div class="line"><div><b>${fmt(d,true)}</b><br><small>${tasksOn(d).map(x=>(x.done.includes(d)?'✓ ':'')+esc(x.time||'')+' '+esc(x.name)).join(' · ')||'Geen taken'}</small></div>${pencil(`day='${d}';tab=0;render()`,'Openen')}</div>`).join('')}</div>`
}
