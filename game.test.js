'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../docs/game.js');
const Questions = require('../docs/questions.js');
const {createServer} = require('../server.js');
const act = (g, id, kind, value) => Game.act(g, id, {kind,value,turn:g.turn});
function game(mode, n=3, settings={}) {
  const g = Game.create({mode,...settings});
  for (let i=0; i<n; i++) Game.add(g,'Speler '+(i+1));
  act(g,g.host,'start');
  return g;
}
test('Alle zeven stapels hebben unieke kaarten',()=>{
  assert.equal(Object.keys(Questions).length,7);
  for (const deck of Object.values(Questions)) {
    assert(deck.length>=30);
    assert.equal(new Set(deck.map(v=>JSON.stringify(v))).size,deck.length);
  }
  for(const [, ...choices] of Questions.quiz) assert.equal(new Set(choices).size,3);
});
test('Elke spelvorm werkt voor 12 spelers en 18 rondes, ook als iedereen past',()=>{
  for (const mode of ['mix',...Game.types]) {
    const g=game(mode,12,{rounds:18});
    const seen=new Set();
    for(let n=0;n<18;n++) {
      if(mode==='mix' && n%6===0) assert.equal(new Set(g.order.slice(n,n+6)).size,6);
      if(Questions[g.round.type]){
        const key=JSON.stringify([g.round.question,g.round.options]);
        assert(!seen.has(key)); seen.add(key);
      }
      if(g.round.type==='higher')assert.notEqual(g.round.card.rank,g.round.hidden.rank);
      for(const p of g.players)act(g,p.id,'answer',-1);
      assert.equal(g.phase,'result');
      assert.equal(g.round.dealer,null);
      act(g,g.host,'next');
    }
    assert.equal(g.phase,Game.endless(mode)?'play':'end');
    assert(g.players.every(p=>p.score===0));
  }
});
test('Kamergrens, dubbele namen en hostrechten',()=>{
  const g=Game.create();
  Game.add(g,'Sam');
  assert.throws(()=>Game.add(g,'  sam '));
  assert.throws(()=>act(g,g.host,'start'));
  for(let i=1;i<12;i++)Game.add(g,'x'+i);
  assert.throws(()=>Game.add(g,'Extra'));
  assert.throws(()=>act(g,'p2','start'));
  assert.throws(()=>act(g,'p2','configure',{rounds:6}));
  Game.leave(g,g.host);
  assert.equal(g.host,'p2');
});
test('Meerderheid geeft een punt, één winnaar mag één keer uitdelen',()=>{
  const g=game('vote');
  act(g,'p1','answer',1);
  assert.throws(()=>act(g,'p1','answer',2));
  act(g,'p2','answer',1);
  act(g,'p3','answer',0);
  assert.deepEqual(g.players.map(p=>p.score),[1,1,0]);
  assert.throws(()=>act(g,'p3','give','p1'));
  const d=g.round.dealer;
  assert.throws(()=>act(g,d,'give',d));
  act(g,d,'give','p3');
  assert.throws(()=>act(g,d,'give','pass'));
  act(g,'p1','next');
  assert.throws(()=>Game.act(g,'p1',{kind:'answer',value:1,turn:1}));
});
test('Puntenmodus, overgeslagen en te vroege antwoorden',()=>{
  const g=game('quiz',3,{sips:false});
  g.round.correct=2;
  act(g,'p2','answer',2);
  assert.throws(()=>act(g,'p2','reveal'));
  act(g,'p3','answer',0);
  act(g,'p1','reveal');
  assert.deepEqual(g.players.map(p=>p.score),[0,1,0]);
  assert.equal(g.round.dealer,null);
  assert.throws(()=>act(g,'p1','answer',0));
});
test('Vóór de uitslag blijven andere antwoorden en kaartwaarden verborgen',()=>{
  for (const mode of Game.types){
    const g=game(mode);
    act(g,'p1','answer',0);
    const v=JSON.parse(JSON.stringify(Game.view(g,'p2')));
    for(const key of ['answers','roll','correct','hidden','result','mine'])assert(!(key in v.round));
    assert(!v.cards);
    assert.equal(v.round.answered,1);
    assert.equal(Game.view(g,'p1').round.mine,0);
  }
});
test('Stemmen blijven bij de juiste speler als iemand vertrekt',()=>{
  const g=game('vote',4);
  act(g,'p1','answer',2);
  act(g,'p3','answer',1);
  Game.leave(g,'p2');
  assert.equal(g.round.answers.p1,1);
  assert.equal(g.round.answers.p3,undefined);
  assert.equal(g.round.options[1],'Speler 3');
  act(g,'p3','answer',1);
  Game.leave(g,'p4');
  assert.equal(g.phase,'result');
  Game.leave(g,'p1');
  assert.equal(g.phase,'lobby');
});
test('Twee http-clients kunnen aan een kamer deelnemen en alleen de host kan starten',async t=>{
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const post=async(path,payload)=> {
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
    });
    return res.json();
  };
  const host=await post('create',{name:'Sam',settings:{mode:'higher'}});
  const guest=await post('join',{code:host.code,name:'Bo'});
  assert.equal(guest.state.players.length,2);
  assert.notEqual(guest.token,host.token);
  const credentials = ({code,token}) => ({code,token});
  assert((await post('action',{...credentials(guest),action:{kind:'start'}})).error);
  assert((await post('state',{code:host.code,token:'invalid'})).error);
  const a=await post('action',{...credentials(host),action:{kind:'start'}});
  const b=await post('state',credentials(guest));
  assert.equal(b.state.phase,'play');
  assert.deepEqual(a.state.round.card,b.state.round.card);
  await post('leave',credentials(guest));
  await post('leave',credentials(host));
});
