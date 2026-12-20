'use strict'
const recipeIds=new Map(standaard.map((r,i)=>[r.name,i]))
function foodTags(x){
  const tags=[],text=plainSearch(x.items+' '+x.name)
  if(/taco|burrito|enchilada|fajita|quesadilla|nachoschotel|mexicaan/.test(text))tags.push('Mexicaans')
  if(/kip/.test(text))tags.push('Kip')
  if(/vis|kabeljauw|zalm|garnalen|tonijn/.test(text))tags.push('Vis')
  if(/runder|biefstuk|lams|rundvlees|burger|gehakt\b/.test(text)&&!tags.includes('Kip'))tags.push('Vlees')
  return tags
}
const originalKinds='rijst pasta pannenkoek pap yoghurt ei yoghurt shake soep salade ei salade soep salade pasta stoof gevuld stamp risotto oven fruit dip ijs knapperig pasta soep fruit'.split(' ')
const cookbookKinds='pap yoghurt shake chia pannenkoek wentelteefjes toast ei soep soep soep soep salade salade pastasalade salade wrap tosti gepoft toast pasta pasta pasta gnocchi risotto rijst rijst noedels stoof stoof stoof stoof stamp gratin oven koekjes gevuld pizza wrap ei fruit fruit ijs ijs dip knapperig haverkoek hapje'.split(' ')
const newKinds='wrap wrap wrap wrap wrap wrap nachos soep spies rijst curry pita oven schnitzel rijst stoof rijst oven rijst polenta gratin gratin quiche gratin rolletjes noedels pide toast pita curry burger vispakket'.split(' ')
function family(x){
  const id=recipeIds.get(x.name)
  if(id==null)return x.name
  if(id<27)return originalKinds[id]
  if(id<219)return cookbookKinds[Math.floor((id-27)/4)]
  return newKinds[id-219]||x.name
}
function variedOrder(items){
  const priority=[219,220,227,235,0,240,229,236,225,230,242,241,247,233,238]
  const seen=new Map()
  return items.map((x,i)=>{
    const id=recipeIds.get(x.name),key=family(x),row=seen.get(key)||0
    seen.set(key,row+1)
    const rank=priority.indexOf(id)
    return {i,rank:rank>=0?rank-100:row*1000+(id??-1)}
  }).sort((a,b)=>a.rank-b.rank).map(x=>x.i)
}
function safePrep(x){
  return foodTags(x).includes('Kip')?'<p class="notice">Was je handen na contact met rauwe kip. Gebruik een aparte snijplank en controleer met een thermometer of het dikste stuk kip vanbinnen minstens 74 °C is.</p>':''
}
function mixMeals(pool,s,n){
  const days=week(menuDay)
  const used=new Set(days.map(d=>planned(d,s)?.id).filter(id=>id!=null))
  const recent=new Set(days.map(d=>planned(offset(d,-7),s)?.id))
  const kinds=new Set([...used].map(i=>family(data.recipes[i])))
  let count=0
  for(const d of days){
    if(data.plan[d+'|'+s])continue
    let choices=pool.filter(i=>!used.has(i))
    if(!choices.length)choices=pool
    const fresh=choices.filter(i=>!kinds.has(family(data.recipes[i])))
    if(fresh.length)choices=fresh
    const unseen=choices.filter(i=>!recent.has(i))
    if(unseen.length)choices=unseen
    const id=choices[Math.floor(Math.random()*choices.length)]
    used.add(id);kinds.add(family(data.recipes[id]))
    data.plan[d+'|'+s]={id,n};count++
  }
  return count
}
