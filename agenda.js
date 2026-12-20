'use strict'
function overdue(){
  const old=data.tasks.filter(x=>x.date<today()&&x.repeat==='Eenmalig'&&!x.done.includes(x.date))
  if(!old.length)return ''
  return `<details class="section"><summary>Nog open van eerdere dagen (${old.length})</summary>
    ${old.map(x=>`<div class="line"><div>${esc(x.name)}<br><small>${fmt(x.date)}</small></div>
      ${pencil('data.tasks['+data.tasks.indexOf(x)+'].date=today();save()','Naar vandaag')}
      ${pencil('editTask('+data.tasks.indexOf(x)+')')}</div>`).join('')}</details>`
}
function exportWeek(){
  const w=week(day)
  form('Week naar je agenda',`<p>Download de planning van ${fmt(w[0])} tot en met ${fmt(w[6])}. Importeer het bestand zelf in je agenda. Latere wijzigingen worden niet gesynchroniseerd.</p>
    <label class="check"><input type="checkbox" name="tasks" checked>Taken en trainingen</label>
    <label class="check"><input type="checkbox" name="meals" checked>Maaltijden als dagactiviteiten</label>
    <label class="check"><input type="checkbox" name="alarm">Herinnering 15 minuten voor taken met een tijd</label>
    <small>De ondersteuning van herinneringen verschilt per agenda-app.</small>`,x=>{
      const content=calendarText(w,x)
      if(!content)return alert('Geen activiteiten voor deze keuze.')
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}))
      a.download='Dagritme-week-'+w[0]+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);closeBox()
    },null,'Download week')
}
function calendarText(w,opts){
  const events=[]
  const timestamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const encode=s=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,'\\$&')
  const compact=d=>d.replaceAll('-','')
  function event(d,time,name){
    const timed=/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    events.push('BEGIN:VEVENT','UID:'+uid()+'@dagritme.local','DTSTAMP:'+timestamp,
      timed?'DTSTART:'+compact(d)+'T'+time.replace(':','')+'00':'DTSTART;VALUE=DATE:'+compact(d),
      timed?'DURATION:PT30M':'DURATION:P1D','SUMMARY:'+encode(name))
    if(timed&&opts.alarm)events.push('BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:'+encode(name),'END:VALARM')
    events.push('END:VEVENT')
  }
  for(const d of w){
    if(opts.tasks)for(const task of tasksOn(d))event(d,task.time,task.name)
    if(opts.meals)slots.forEach((g,s)=>{
      const r=planned(d,s)
      if(r)event(d,null,g+' · '+data.recipes[r.id].name)
    })
  }
  if(!events.length)return ''
  const encoder=new TextEncoder()
  function fold(line){
    let out='',length=0
    for(const c of line){
      const size=encoder.encode(c).length
      if(length+size>75){out+='\r\n ';length=1}
      out+=c;length+=size
    }
    return out
  }
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dagritme//NL',...events,'END:VCALENDAR',''].map(fold).join('\r\n')
}
