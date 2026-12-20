'use strict'
const baseCats=['Wonen','Boodschappen','Vervoer','Zorg','Sport','Vrije tijd','Abonnementen','Kleding','Overig']
let categories=baseCats
const monthRows=m=>data.money.filter(x=>x.date.slice(0,7)===m)
const totalMoney=(rows,kind)=>sum(rows.filter(x=>x.kind===kind).map(x=>x.amount))
const cents=s=>Math.round(Number(s.replace(',','.'))*100)
const amountField=(name,value,label='Bedrag in euro')=>field(label,name,value==null?'':(value/100).toFixed(2).replace('.',','),'text','required inputmode="decimal" pattern="[0-9]{1,10}([,.][0-9]{1,2})?" placeholder="0,00"')
function overviewBudget(){
  const {income,fixed,reserved,spent,available}=budgetTotals()
  const b=data.budget
  return `<section id="overviewBudget">
    <div class="row section"><h2>Maandbegroting</h2>
      <button onclick="tab=4;render()">Mijn begroting ${icon('arrow')}</button>
    </div>
    <div class="grid three">
      <div class="panel dark"><p>Vrij te besteden</p><strong>${euro(available)}</strong>Na vaste lasten en potjes</div>
      <div class="panel"><p>Begrote inkomsten</p><strong class="green">${euro(income)}</strong><small>${b.scenario==='now'?'Nu (huidig werk)':'Vanaf april (Alliander)'}</small></div>
      <div class="panel"><p>Begrote uitgaven</p><strong class="danger">${euro(fixed+reserved)}</strong><small>Vaste lasten ${euro(fixed)} · Potjes ${euro(reserved)}</small></div>
    </div>
    <details class="panel"><summary>Potjes · ${euro(spent)} uitgegeven van ${euro(reserved)}</summary>
      ${b.pots.map(x=>{
        const used=sum(b.spentItems.filter(y=>y.potId===x.id).map(y=>asCents(y.amount)))
        return `<div class="line"><div>${oldDot(x.color)}${esc(x.name)}</div><span>${euro(used)} van ${euro(asCents(x.budget))}</span></div>`
      }).join('')}
      <small>Deze uitgaven vallen binnen de potjes en worden niet nog eens van je begroting afgetrokken.</small>
    </details>
  </section>`
}
function moneyPage(){
  categories=[...new Set([...baseCats,...(data.budget?.categories||[]).map(c=>c.name)])]
  const top=heading('Geldzaken',add('Transactie','editMoney()'))+tabs(['Overzicht','Budgetten','Vaste lasten','Spaardoelen','Mijn begroting'])
  if(tab===4)return top+budgetOverview()
  const m=monthRows(month),plus=totalMoney(m,'Inkomen'),minus=totalMoney(m,'Uitgave')
  return top+(tab===0&&data.budget?overviewBudget():'')+
    (tab!==3?`<div class="row section"><h2>${['Geboekt in deze maand','Per categorie','Maandelijkse uitgaven'][tab]}</h2><input aria-label="Maand" type="month" value="${month}" min="1900-01" max="9999-12" onchange="month=this.value||today().slice(0,7);render()"></div>`:'')+
    (tab===0?(m.length?`<div class="grid three"><div class="panel dark"><p>Maandsaldo</p><strong>${euro(plus-minus)}</strong></div><div class="panel"><p>Inkomsten</p><strong class="green">${euro(plus)}</strong></div><div class="panel"><p>Uitgaven</p><strong class="danger">${euro(minus)}</strong></div></div>
      <div class="row section"><h2>Transacties</h2><input type="search" placeholder="Zoek een transactie" oninput="$('#records').innerHTML=records(this.value)"></div><div class="panel" id="records">${records('')}</div>`:
      `<div class="panel"><h3>Nog geen transacties voor deze maand</h3><p>${data.budget?'De begroting hierboven geldt per maand. Alleen transacties met een boekingsdatum tellen hier mee.':'Voeg je eerste inkomsten of uitgaven toe.'}</p>
        <div class="buttons section">${add('Transactie toevoegen','editMoney()')}${data.fixed.length?pencil('tab=2;render()','Vaste lasten boeken'):''}</div></div>`)+trends():
    tab===1?budgets(m):tab===2?fixedCosts(m):goals())
}
function trends(){
  const months=Array.from({length:6},(_,i)=>{
    const date=asDate(month+'-01');date.setMonth(date.getMonth()+i-5)
    const m=iso(date).slice(0,7),rows=monthRows(m)
    return {m,label:date.toLocaleDateString('nl-NL',{month:'short',year:'2-digit'}),income:totalMoney(rows,'Inkomen'),cost:totalMoney(rows,'Uitgave')}
  })
  const max=Math.max(1,...months.flatMap(x=>[x.income,x.cost]))
  if(!months.some(x=>x.income||x.cost))return ''
  return `<h2 class="section">Zes maanden in beeld</h2><div class="panel">
    <p><b class="green">● Inkomsten</b> · <b class="danger">● Uitgaven</b></p>
    ${months.map(x=>`<button class="trend" onclick="month='${x.m}';render();scrollTo(0,0)">
      <span>${x.label}</span><div><i style="width:${100*x.income/max}%"></i><i style="width:${100*x.cost/max}%"></i></div>
      <small>${euro(x.income)}<br>${euro(x.cost)}</small></button>`).join('')}</div>`
}
function records(q){
  return monthRows(month).filter(x=>[x.name,x.cat,x.kind].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="line"><div><b>${esc(x.name)}</b><br><small>${fmt(x.date)} · ${esc(x.kind==='Inkomen'?'Inkomen':x.cat||'Overig')}</small></div>
    <b class="${x.kind==='Inkomen'?'green':'danger'}">${x.kind==='Inkomen'?'+':'−'} ${euro(x.amount)}</b>${pencil('editMoney('+data.money.indexOf(x)+')')}</div>`).join('')||empty('Geen transacties gevonden voor deze maand.')
}
function editMoney(i=-1,groceries=false){
  const x=data.money[i]||(groceries?{name:'Boodschappen',cat:'Boodschappen',date:today()}:{})
  form('Transactie',select('Soort','kind',['Uitgave','Inkomen'],x.kind)+nameField('Omschrijving',x.name)+
   amountField('amount',x.amount)+dateField(x.date||(month===today().slice(0,7)?today():month+'-01'))+select('Uitgavencategorie','cat',categories,x.cat||'Overig'),y=>{
    y.amount=cents(y.amount);if(!y.amount)return alert('Vul een bedrag boven nul in.')
    if(x.fixedId)y.fixedId=x.fixedId
    data.money[i<0?data.money.length:i]=y;month=y.date.slice(0,7);save('Transactie opgeslagen')
  },i<0?null:()=>{data.money.splice(i,1);save()})
  const formEl=$('#form').elements
  formEl.kind.onchange=()=>formEl.cat.parentElement.hidden=formEl.kind.value==='Inkomen'
  formEl.kind.onchange()
}
function budgets(m){
  const items=categories.map(cat=>({cat,spent:totalMoney(m.filter(x=>(x.cat||'Overig')===cat),'Uitgave')})).sort((a,b)=>b.spent-a.spent)
  const total=totalMoney(m,'Uitgave')
  return `<p>Stel per categorie een vast maandbudget in. Hetzelfde budget geldt voor elke maand.</p>
    <div class="grid three">${items.map(({cat,spent})=>{
      const limit=data.limits[cat]
      return `<div class="panel"><div class="row"><h3>${esc(cat)}</h3>${pencil('budget('+categories.indexOf(cat)+')',limit?'Wijzig':'+ Budget')}</div>
      <strong>${euro(spent)}</strong>${progress(spent,limit||total)}
      ${limit?`<small class="${spent>limit?'danger':''}">${euro(Math.abs(limit-spent))} ${spent>limit?'boven budget':'over'} · budget ${euro(limit)}</small>`:`<small>${total?Math.round(spent/total*100):0}% van de uitgaven</small>`}</div>`
    }).join('')}</div>`
}
function budget(i){
  const k=categories[i]
  form(k,amountField('amount',data.limits[k],'Maandbudget in euro'),x=>{
    data.limits[k]=cents(x.amount);save()
  },data.limits[k]?()=>{delete data.limits[k];save()}:null)
}
function fixedCosts(m){
  return `<div class="row section"><p>${euro(sum(data.fixed.map(x=>x.amount)))} gepland per maand</p>${add('Vaste last','editFixed()')}</div>
    <div class="panel">${data.fixed.map((x,i)=>{
      const booked=m.some(y=>y.fixedId===x.id)
      return `<div class="line"><div><b>${esc(x.name)}</b><br><small>${esc(x.budgetId!=null?[x.bank,x.dayText||'Dag onbekend',x.paid?'Afgevinkt':'Open'].join(' · '):'Dag '+x.day)} · ${esc(x.cat)}</small></div><b>${euro(x.amount)}</b>${booked?'<small>Geboekt</small>':`<button class="primary" onclick="book(${i})">Boek</button>`}${pencil('editFixed('+i+')')}</div>`
    }).join('')||empty('Voeg bijvoorbeeld je huur of een abonnement toe.')}</div>
    <p class="notice">Boek een vaste last per maand zodra je wilt dat die meetelt. Aanpassingen aan een vaste last veranderen eerder geboekte transacties niet.</p>`
}
function editFixed(i=-1){
  const x=data.fixed[i]||{}
  form('Vaste last',nameField('Naam',x.name)+amountField('amount',x.amount)+numberField('Dag van de maand','day',x.day||1,1,31)+select('Categorie','cat',categories,x.cat),y=>{
    y.amount=cents(y.amount);if(!y.amount)return alert('Vul een bedrag boven nul in.')
    y.day=+y.day;y.id=x.id||uid();if(x.budgetId!=null&&y.day!==x.day)y.dayText=String(y.day);data.fixed[i<0?data.fixed.length:i]={...x,...y};save()
  },i<0?null:()=>{data.fixed.splice(i,1);save()})
}
function book(i){
  const x=data.fixed[i]
  if(monthRows(month).some(y=>y.fixedId===x.id))return
  if(x.budgetId!=null&&!x.dayText){
    form('Boekingsdatum',dateField(month+'-01'),y=>{if(y.date.slice(0,7)!==month)return alert('Kies een datum in de gekozen maand.');data.money.push({kind:'Uitgave',name:x.name,amount:x.amount,cat:x.cat,fixedId:x.id,date:y.date});save('Vaste last geboekt')});return
  }
  const last=asDate(month+'-01');last.setMonth(last.getMonth()+1,0)
  data.money.push({kind:'Uitgave',name:x.name,amount:x.amount,cat:x.cat,fixedId:x.id,date:month+'-'+String(Math.min(x.day,last.getDate())).padStart(2,'0')})
  save('Vaste last geboekt')
}
function goals(){
  return `<div class="row section"><h2>Spaardoelen</h2>${add('Spaardoel','goal()')}</div><p>Houd hier je spaarstand bij, los van je inkomsten en uitgaven.</p>
    <div class="grid two">${data.goals.map((x,i)=>`<div class="panel"><div class="row"><h3>${x.color?oldDot(x.color):''}${esc(x.name)}</h3>${pencil('goal('+i+')')}</div><strong>${euro(x.saved)}</strong>${progress(x.saved,x.target)}<small>${x.saved>=x.target?'Doel behaald!':'Nog '+euro(x.target-x.saved)} · Doel ${euro(x.target)}</small></div>`).join('')||empty('Waar wil je voor sparen?')}</div>`
}
function goal(i=-1){
  const x=data.goals[i]||{}
  form('Spaardoel',nameField('Waarvoor?',x.name)+amountField('target',x.target,'Doelbedrag in euro')+amountField('saved',x.saved||0,'Al gespaard in euro'),y=>{
    y.target=cents(y.target);y.saved=cents(y.saved)
    if(!y.target)return alert('Vul een doel boven nul in.')
    data.goals[i<0?data.goals.length:i]={...x,...y};save()
  },i<0?null:()=>{data.goals.splice(i,1);save()})
}
