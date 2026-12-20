'use strict'
const oldGroups=['banks','categories','incomes','expenses','pots','spentItems','goals']
const asCents=v=>Math.round(Number(v)*100)
const oldDot=c=>`<span class="budgetDot" style="background:${/^#[\da-f]{6}$/i.test(c)?c:'#507567'}"></span>`
function validBudget(b){
  if(!b||!oldGroups.every(k=>Array.isArray(b[k])&&b[k].every(x=>x&&typeof x.name==='string')))return false
  const amounts={incomes:['now','april'],expenses:['amount'],pots:['budget'],spentItems:['amount'],goals:['target','current']}
  return ['now','april'].includes(b.scenario)&&Object.entries(amounts).every(([k,fields])=>b[k].every(x=>fields.every(f=>Number.isSafeInteger(asCents(x[f])))))&&b.spentItems.every(x=>b.pots.some(p=>p.id===x.potId))
}
function transferBudget(v,b){
  if(v.budget||!validBudget(b))throw Error('Ongeldige of eerder ingelezen begroting')
  v.budget=structuredClone(b)
  for(const x of b.expenses){
    const d=parseInt(x.day,10)
    v.fixed.push({id:uid(),name:x.name,day:d>0&&d<=31?d:1,dayText:x.day||'',amount:asCents(x.amount),cat:x.category,bank:x.bank,color:x.color,paid:x.paid,budgetId:x.id})
  }
  for(const x of b.goals)v.goals.push({name:x.name,target:asCents(x.target),saved:asCents(x.current),budgetId:x.id,color:x.color})
  return verify(v)
}
function importBudget(){
  modal('Mijn Budget & Spaardoelen',`<p>Voeg de JSON-back-up van je oude budgetapp toe. Bestaande Dagritme-gegevens blijven behouden. Potuitgaven en inkomens zonder datum blijven apart van je geboekte transacties.</p>
    <label>Budgetback-up kiezen<input type="file" id="budgetFile" accept=".json"></label><div id="previewBudget"></div>`)
  $('#budgetFile').onchange=async e=>{
    const preview=$('#previewBudget')
    preview.replaceChildren()
    const file=e.target.files[0]
    if(!file)return
    try{
      const b=JSON.parse(await file.text())
      if(!validBudget(b))throw Error()
      preview.innerHTML=`<p class="notice">${b.incomes.length} inkomens · ${b.expenses.length} vaste lasten · ${b.pots.length} potjes · ${b.spentItems.length} uitgaven · ${b.goals.length} spaardoelen · ${b.banks.length} banken · ${b.categories.length} categorieën</p><button class="primary" id="transfer">Budget toevoegen</button>`
      $('#transfer').onclick=()=>{
        if(locked||data.budget)return alert('De opslag is niet beschikbaar of het budget is al toegevoegd.')
        try{
          const candidate=transferBudget(structuredClone(data),b)
          localStorage.setItem(key,JSON.stringify(candidate))
          data=candidate;go(1,4);notify('Budget toegevoegd')
        }catch{alert('De gegevens konden niet worden toegevoegd. De huidige opslag is ongewijzigd.')}
      }
    }catch{preview.textContent='Kies een geldige JSON-back-up van Mijn Budget & Spaardoelen.'}
  }
}
function budgetTotals(){
  const b=data.budget
  const income=sum(b.incomes.map(x=>asCents(x[b.scenario])))
  const fixed=sum(data.fixed.map(x=>x.amount))
  const reserved=sum(b.pots.map(x=>asCents(x.budget)))
  const spent=sum(b.spentItems.map(x=>asCents(x.amount)))
  return {income,fixed,reserved,spent,available:income-fixed-reserved}
}
function budgetOverview(){
  const b=data.budget
  if(!b)return `<div class="panel"><h2>Mijn Budget & Spaardoelen</h2><p>Voeg je oude maandbegroting en alle potjes toe.</p><button class="primary section" onclick="importBudget()">Budget importeren</button></div>`
  const {income,fixed,reserved,spent,available}=budgetTotals()
  const bills=data.fixed.filter(x=>x.budgetId!=null)
  return `<div class="row section"><h2>Mijn begroting</h2><div class="buttons">${['now','april'].map((s,i)=>`<button class="${s===b.scenario?'active':''}" onclick="data.budget.scenario='${s}';save()">${i?'Vanaf april (Alliander)':'Nu (huidig werk)'}</button>`).join('')}</div></div>
    <div class="grid three"><div class="panel dark">Vrij na vaste lasten en potjes<strong>${euro(available)}</strong></div><div class="panel">Inkomsten<strong>${euro(income)}</strong></div><div class="panel">Vaste lasten en potjes<strong>${euro(fixed+reserved)}</strong></div></div>
    <p class="notice">Deze begroting bevat ook posten zonder datum. Je maandtransacties blijven apart. De vinkjes geven de betaalstatus in de begroting aan.</p>
    <div class="grid two"><div class="panel"><h3>Inkomsten</h3>${b.incomes.map((x,i)=>`<div class="line"><div>${oldDot(x.color)}${esc(x.name)}<br><small>Nu ${euro(asCents(x.now))} · Vanaf april ${euro(asCents(x.april))}</small></div>${pencil('editIncome('+i+')')}</div>`).join('')}${add('Inkomen','editIncome()')}</div>
    <div class="panel"><h3>Banken en categorieën</h3>${b.banks.map(x=>`<div class="line"><span>${oldDot(x.color)}${esc(x.name)}</span><b>${euro(sum(bills.filter(y=>y.bank===x.name).map(y=>y.amount))+(x.name==='Rabobank'?reserved:0))}</b></div>`).join('')}<small>Inclusief potbudget bij Rabobank</small><div class="buttons section">${b.categories.map(x=>`<small>${oldDot(x.color)}${esc(x.name)}</small>`).join('')}</div></div></div>
    <div class="row section"><h2>Potjes · ${b.spentItems.length} uitgaven</h2>${add('Potje','editPot()')}</div>
    <p>${euro(reserved)} begroot · ${euro(spent)} uitgegeven · ${euro(reserved-spent)} over</p>
    <div class="grid two">${b.pots.map((x,i)=>{
      const list=b.spentItems.filter(y=>y.potId===x.id)
      const used=sum(list.map(y=>asCents(y.amount))),limit=asCents(x.budget)
      return `<div class="panel"><div class="row"><h3>${oldDot(x.color)}${esc(x.emoji)} ${esc(x.name)}</h3>${pencil('editPot('+i+')')}</div>
      ${progress(used,limit)}<small>${euro(used)} van ${euro(limit)} · ${euro(limit-used)} over</small>
      ${list.map(y=>`<div class="line"><div>${oldDot(y.color||x.color)}${esc(y.name)}</div><b>${euro(asCents(y.amount))}</b>${pencil('editSpent('+i+','+b.spentItems.indexOf(y)+')')}</div>`).join('')}
      ${pencil('editSpent('+i+')','+ Uitgave')}</div>`
    }).join('')}</div>
    <div class="row section"><h2>Betaald · ${bills.filter(x=>x.paid).length} / ${bills.length}</h2>${pencil('tab=2;render()','Vaste lasten '+icon('arrow'))}</div>
    <div class="panel">${bills.map(x=>`<label class="check"><input type="checkbox" ${x.paid?'checked':''} onchange="data.fixed[${data.fixed.indexOf(x)}].paid=this.checked;save()"><span>${oldDot(x.color||b.categories.find(c=>c.name===x.cat)?.color)}${esc(x.name)} · ${euro(x.amount)}<br><small>${esc(x.bank)} · ${esc(x.cat)} · ${esc(x.dayText||'Dag onbekend')}</small></span></label>`).join('')}</div>
    ${goals()}`
}
function editIncome(i=-1){
  const a=data.budget.incomes,x=a[i]||{id:uid()}
  form('Inkomen',nameField('Omschrijving',x.name)+amountField('now',asCents(x.now||0),'Nu')+amountField('april',asCents(x.april||0),'Vanaf april'),y=>{
    a[i<0?a.length:i]={...x,name:y.name,now:cents(y.now)/100,april:cents(y.april)/100};save()
  },i<0?null:()=>{a.splice(i,1);save()})
}
function editPot(i=-1){
  const a=data.budget.pots,x=a[i]||{id:uid()}
  form('Potje',nameField('Naam',x.name)+field('Symbool','emoji',x.emoji)+amountField('budget',asCents(x.budget||0),'Budget'),y=>{
    a[i<0?a.length:i]={...x,...y,budget:cents(y.budget)/100};save()
  })
}
function editSpent(p,i=-1){
  const b=data.budget,a=b.spentItems,x=a[i]||{id:uid()}
  form('Potuitgave',nameField('Omschrijving',x.name)+amountField('amount',asCents(x.amount||0))+select('Potje','pot',b.pots.map((x,j)=>[j,x.name]),p),y=>{
    a[i<0?a.length:i]={...x,name:y.name,amount:cents(y.amount)/100,potId:b.pots[+y.pot].id};save()
  },i<0?null:()=>{a.splice(i,1);save()})
}
