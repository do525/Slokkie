'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Game=require('../docs/game');
const act=(g,id,kind,value)=>Game.act(g,id,{kind,value,turn:g.turn});
function make(mode,rounds=6){
  const g=Game.create({mode,rounds});
  ['Jan','Bo','Kim'].forEach(n=>Game.add(g,n));
  act(g,'p1','start');
  return g;
}
function roll(g,n) {
  const rand=Math.random;
  Math.random=()=>(n-.5)/6;
  try {act(g,g.match.player,'roll');} finally {Math.random=rand;}
}
test('Elke gevangenis kost precies de eerstvolgende beurt',()=>{
  for(const prison of [13,26]){
    const g=make('board');
    g.players[0].score=prison-1;
    roll(g,1);
    assert.deepEqual(g.match.jailed,['p1']);
    act(g,'p1','continue');
    assert.equal(g.match.player,'p2');
    act(g,'p2','skip');act(g,'p3','skip');
    assert.deepEqual(g.match.skipped,['Jan']);
    assert.equal(g.match.player,'p2');
    assert.deepEqual(g.match.jailed,[]);
    act(g,'p2','skip');act(g,'p3','skip');
    assert.equal(g.match.player,'p1');
  }
});
test('Als iedereen vastzit komt iedereen na één gemiste beurt vrij',()=>{
  const g=make('board');
  for(const p of g.players) {
    p.score=12;roll(g,1);act(g,p.id,'continue');
  }
  assert.deepEqual(g.match.jailed,[]);
  assert.deepEqual(g.match.skipped,['Jan','Bo','Kim']);
  assert.equal(g.match.player,'p1');
});
test('Een speler kan de gevangenis niet ontwijken doordat een ander vertrekt',()=>{
  const g=make('board');
  g.players[0].score=12;roll(g,1);act(g,'p1','continue');
  act(g,'p2','skip');
  Game.leave(g,'p3');
  assert.equal(g.match.player,'p2');
  assert.deepEqual(g.match.skipped,['Jan']);
});
test('Vak 1 deelt één slok uit en vak 3 twee, ook zichtbaar bij de ontvanger',()=>{
  for (const [n,amount] of [[1,'één slok'],[3,'twee slokken']]){
    const g=make('board');roll(g,n);
    act(g,'p1','pick','p3');
    assert.equal(Game.view(g,'p3').match.message,'Kim krijgt '+amount+'.');
  }
});
test('18+ deelt alleen aantallen en pas na de uitslag de vervolgvraag',()=>{
  const g=make('adult');
  assert.equal(Game.types.length,6);
  assert(!('dice' in Game.modes));
  act(g,'p1','answer',1);
  const peer=Game.view(g,'p2').round;
  assert.equal(peer.followUp,undefined);
  assert.equal(peer.mine,undefined);
  act(g,'p2','answer',0);act(g,'p3','answer',-1);
  const r=Game.view(g,'p1').round;
  assert.deepEqual(r.result.counts,[1,1]);
  assert(r.result.followUp.endsWith('?'));
  assert.equal(r.dealer,null);
  assert.deepEqual(g.players.map(p=>p.score),[1,1,0]);
});
test('Truth or Dare wisselt spelers, beloont één keer en ondersteunt passen',()=>{
  const g=make('truth');
  assert.throws(()=>act(g,'p2','challenge','dare'));
  act(g,'p1','challenge','truth');
  const first=g.match.text;
  act(g,'p1','swap-card');
  assert.notEqual(g.match.text,first);
  assert.throws(()=>act(g,'p1','swap-card'));
  act(g,'p1','done');
  assert.throws(()=>act(g,'p1','done'));
  act(g,'p1','reward','p3');
  assert.equal(g.match.recipient,'Kim');
  assert.throws(()=>act(g,'p1','reward','p2'));
  act(g,'p1','continue');act(g,'p2','challenge','dare');
  assert(g.match.text);act(g,'p2','skip');
  assert.equal(g.match.player,'p3');
  assert.deepEqual(g.players.map(p=>p.score),[1,0,0]);
});
const decks=require('../docs/questions');
test('Truth en dare schudden apart door, ook bij elke beurt wisselen',()=>{
  for(const side of ['truth','dare']){
    const g=make('truth',18),seen=new Set();
    let previous;
    function checkCard(){
      const current=g.match.text;
      assert(current && !seen.has(current));
      assert.notEqual(current,previous);
      previous=current;
      seen.add(current);
      if(seen.size===decks[side].length)seen.clear();
    }
    for(let n=0;n<decks[side].length*2;n++){
      const id=g.match.player;
      act(g,id,'challenge',side);
      checkCard();
      act(g,id,'swap-card'); checkCard();
      act(g,id,'done');act(g,id,'continue');
    }
    assert.equal(g.phase,'special');
    assert.throws(()=>act(g,'p2','finish'));
    act(g,g.host,'finish');
    assert.equal(g.phase,'end');
  }
});
test('Drie vragenspellen gaan onbeperkt door tot de host stopt',()=>{
  for(const mode of ['dilemma','never','adult']){
    const g=make(mode),seen=new Set();
    let previous;
    for(let n=0;n<decks[mode].length*4;n++){
      assert.equal(g.phase,'play');
      const card=mode==='dilemma'?g.round.options.join('|'):g.round.question;
      assert(card && !seen.has(card));
      assert.notEqual(card,previous);
      previous=card;
      seen.add(card);
      if(seen.size===decks[mode].length)seen.clear();
      for (const p of g.players)act(g,p.id,'answer',n%2);
      act(g,g.host,'next');
    }
    assert.throws(()=>act(g,'p2','finish'));
    act(g,g.host,'finish');
    assert.equal(g.phase,'end');
    act(g,g.host,'reset');
    assert.equal(g.phase,'lobby');
  }
});
