const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:3210/';
const errors=[];
const shot=async(p,id)=>p.screenshot({path:'test-'+id+'.png',fullPage:true});
const click=(p,cmd)=>p.locator('[data-do="'+cmd+'"]').first().click();
const fill=async(p,name)=>{await p.fill('#name',name);await p.locator('#name').press('Enter')};
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
async function page(width,height,to=url){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});
 p.setDefaultTimeout(5800);
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)});
 await p.goto(to);
 await p.evaluate(()=>document.fonts.ready);
 return p;
}

const p=await page(390,844);
await p.evaluate(()=>{
 const old=THREE.WebGLRenderer;
 THREE.WebGLRenderer=function(...args){
   const r=new old(...args),original=r.render.bind(r);
   r.render=(s,c)=>{window.fishScene=s;window.fishCamera=c;original(s,c)};
   return r;
 }
});
await click(p,'local'); await fill(p,'Jan');await fill(p,'Isabel');await click(p,'local-lobby');
await p.selectOption('#mode','blub');await click(p,'start');
await p.waitForTimeout(600);
await shot(p,'gold');
const coords=await p.evaluate(()=>{
  local.match.fish.bad=9;
  const canvas=document.querySelector('.fish-wrap canvas'),rect=canvas.getBoundingClientRect();
  const out=[];fishScene.updateMatrixWorld(true);fishCamera.updateMatrixWorld(true);
  fishScene.traverse(t=>{
    if(!t.isGroup||!Number.isInteger(t.userData.index)||!('targetY' in t.userData))return;
    const v=new THREE.Vector3(0,.06,0).applyMatrix4(t.matrixWorld).project(fishCamera);
    const x=rect.left+(v.x+1)*rect.width/2,y=rect.top+(1-v.y)*rect.height/2;
    const ray=new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(v.x,v.y),fishCamera);
    if(ray.intersectObject(t.parent,true)[0]?.object.userData.parentTooth===t)out.push([x,y]);
  });
  return out;
});
assert.equal(coords.length,10);
for(let i=0;i<10;i++){
 await p.touchscreen.tap(...coords[i]);
 await p.waitForFunction(count=>state.match.fish.pressed.length===count,i+1);
}
await p.waitForTimeout(400);
await shot(p,'bite');
console.log('10 tanden aangeraakt', await p.locator('.question').innerText());
await click(p,'continue');
await click(p,'scores'); await click(p,'stop');await click(p,'reset');
await p.selectOption('#mode','board');await click(p,'start');
assert.equal(await p.locator('.logo svg.mug:visible').count(),1);
assert.equal(await p.locator('.track .t-proost svg.mug:visible').count(),3);
await click(p,'board-key');
assert.equal(await p.locator('.legend .t-proost svg.mug:visible').count(),1);
await click(p,'close');
await p.evaluate(()=>{local.players[0].score=4;Math.random=()=>.9999;});
await p.locator('.track .t-proost').first().tap();await p.waitForSelector('.fish-wrap');
await p.evaluate(()=>local.match.fish.bad=0);await p.touchscreen.tap(...coords[0]);
await p.waitForSelector('[data-do=continue]');await click(p,'continue');
assert.equal(await p.evaluate(()=>state.players[0].score),8);
await p.evaluate(()=>{local.players[1].score=2;});
await click(p,'roll');await click(p,'spin');await p.waitForSelector('.task-outcome button:visible');await shot(p,'wheel');
await click(p,'continue');
await p.evaluate(()=>local.players[0].score=7);
await click(p,'roll');await p.waitForSelector('.jailed');await shot(p,'prison');await click(p,'continue');
await p.evaluate(()=>local.players[1].score=3);
await click(p,'roll');await click(p,'pick');await p.waitForSelector('.cheers.raise');
assert.equal(await p.locator('.cheers svg.mug:visible').count(),1);
await click(p,'continue');
await p.waitForSelector('.skipped');
assert.equal(await p.evaluate(()=>state.match.player),'p2');
await p.evaluate(()=>local.players[1].score=8);
await click(p,'roll');await click(p,'pick');await p.waitForSelector('.cheers.clink');
assert.equal(await p.locator('.cheers svg.mug:visible').count(),2);
await p.locator('.cheers').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
await shot(p,'mugs');await click(p,'continue');
await p.evaluate(()=>local.players[0].score=42);
await click(p,'roll');
await p.waitForSelector('.final');
console.log('bord finish',await p.locator('.final h2').innerText());
await click(p,'reset');
await p.selectOption('#mode','truth');
assert.equal(await p.locator('[data-do=rounds]').count(),0);
await click(p,'start');await click(p,'challenge');await click(p,'swap-card');
await click(p,'done');await click(p,'continue');
assert.equal(await p.evaluate(()=>state.match.player),'p2');
await click(p,'finish');await click(p,'finish-yes');
await p.waitForSelector('.final');
console.log('Doorlopende Truth or Dare gestopt door de host');
await p.close();
const host=await page(1050,825);
await host.locator('.game-tile.blub').click();await host.locator('#modal [data-do=create]').click();await fill(host,'Jan');
const code=await host.locator('.roomcode').innerText();
const peer=await page(375,780,url+'?kamer='+code);await fill(peer,'Liv');await click(host,'start');
await peer.waitForSelector('.fish-wrap');
await host.locator('.fish-wrap canvas').focus();await host.keyboard.press('Enter');
await peer.waitForFunction(()=>state.match?.fish?.pressed.length===1);
assert.deepEqual(await peer.evaluate(()=>state.match.fish),await host.evaluate(()=>state.match.fish));
console.log('tand in twee browsers gesynchroniseerd');
await click(host,'scores');await click(host,'stop');await click(host,'reset');await peer.waitForSelector('.lobby');
await host.selectOption('#mode','board');await host.waitForFunction(()=>state.settings.mode==='board');
await click(host,'start');await peer.waitForSelector('.board-panel');
assert.equal(await peer.locator('[data-do=roll]').count(),0);
assert.equal(await peer.locator('[data-do=roll-board]').count(),0);
await peer.locator('.track').tap();
await host.locator('.track').click();await peer.waitForFunction(()=>state.match.roll>0);
assert.equal(await host.locator('[data-do=roll-board]').count(),0);
assert.deepEqual(await peer.evaluate(()=>state.players),await host.evaluate(()=>state.players));
console.log('bord gesynchroniseerd');
await click(peer,'exit');await click(peer,'leave');await host.waitForSelector('.lobby');
await click(host,'exit');await click(host,'leave');
await host.waitForTimeout(200);
assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
