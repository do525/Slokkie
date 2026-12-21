const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const errors=[];
const url='http://127.0.0.1:3210/';
const shot=async(p,id)=>p.screenshot({path:'test-'+id+'.png',fullPage:true});
const button=(p,cmd)=>p.locator('[data-do="'+cmd+'"]').first();
const click=async(p,cmd)=>button(p,cmd).click();
const fill=async(p,name)=>{await p.fill('#name',name);await p.locator('#name').press('Enter')};
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
async function page(width,height,to=url){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});
 p.setDefaultTimeout(7500);
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)});
 await p.goto(to);
 await p.evaluate(()=>document.fonts.ready);
 return p;
}
const a=await page(1366,768);
await shot(a,'desktop');
await click(a,'more');
await a.waitForTimeout(600);
await click(a,'info');await click(a,'close');
await click(a,'create');await fill(a,'Mila');
const code=await a.locator('.roomcode').innerText();
await a.locator('.qr svg').waitFor();
const lan=await a.locator('.hint strong').first().innerText();
console.log('kamer '+code+' via '+lan);
const b=await page(375,812,'http://'+lan+'/?kamer='+code);
assert.equal(await b.inputValue('#code'),code);
await fill(b,'Sam');
const c=await page(412,830);
await click(c,'join');await c.fill('#code',code);await fill(c,'Daan');
await a.locator('.player').nth(2).waitFor();
await a.locator('[data-do=rounds][data-value="6"]').click();
await b.waitForSelector('text=/6 rondes/');
await shot(a,'lobby');await shot(b,'mobilelobby');
await click(a,'start');
const pages=[a,b,c];
for(let r=1;r<=6;r++){
 await Promise.all(pages.map(p=>p.waitForSelector('.answers')));
 console.log('ronde',r,await a.locator('.room-head h1').innerText());
 if(r===1){await b.reload();await b.waitForSelector('.answers');}
 await shot(b,'mobilestep'+r);
 await Promise.all(pages.map((p,i)=>p.locator('.answer').nth(i%2).click()));
 await Promise.all(pages.map(p=>p.waitForSelector('.result-title')));
 assert.equal(new Set(await Promise.all(pages.map(p=>p.locator('.results').innerText()))).size,1);
 let giver;
 for(const p of pages) if(await p.locator('.recipients').count())giver=p;
 if(giver) {
  await click(giver,'give');
  await a.waitForSelector('.give >> text=/geeft/');
 }
 if(r===4)await shot(b,'res');
 await click(a,'next');
}
await Promise.all(pages.map(p=>p.waitForSelector('.final')));
assert.equal(new Set(await Promise.all(pages.map(p=>p.locator('.scores').innerText()))).size,1);
await shot(b,'final');
await click(a,'reset');
await Promise.all(pages.map(p=>p.waitForSelector('.lobby')));
for(const p of [c,b,a]){
 await click(p,'exit');await click(p,'leave');await p.waitForTimeout(200);
}
console.log('multiplayer ok');
const d=await page(390,844);
await shot(d,'mobile');
await click(d,'local'); await fill(d,'Noa');await d.fill('#name','Kees');await click(d,'local-lobby');
await d.selectOption('#mode','higher');
await d.locator('[data-do=sips][data-value=false]').click();await d.locator('[data-do=rounds][data-value="6"]').click();
await shot(d,'local');
await click(d,'start');
for(let r=0;r<6;r++){
 await click(d,'ready');await click(d,'answer');
 if(r===1)await d.reload();
 await click(d,'ready');await click(d,'answer');
 await d.waitForSelector('.result-title');assert.equal(await d.locator('.give').count(),0);
 await click(d,'next');
}
await d.waitForSelector('.final');
console.log('local ok');
assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
