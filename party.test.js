'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Game=require('../docs/game');
const Board=require('../docs/board');
const act=(g,id,kind,value)=>Game.act(g,id,{kind,value,turn:g.turn});
function make(mode){
  const g=Game.create({mode,rounds:6});
  for(const name of ['Jan','Bo','Kim']) Game.add(g,name);
  act(g,'p1','start');
  return g;
}
function rolled(g,value){
  const before=Math.random;
  Math.random=()=> (value-.5)/6;
  try {act(g,g.match.player,'roll');} finally {Math.random=before;}
}
test('Alleen het aaneengesloten drankbord met twee Blub-vakken',()=>{
  assert.equal(Board.track.length,49);
  const tiles=t=>Board.track.flatMap((s,i)=>s.type===t?[i]:[]);
  assert.deepEqual(tiles('blub'),[10,35]);
  assert.deepEqual(tiles('prison'),[13,26]);
  assert.equal(tiles('left').length+tiles('right').length,4);
  assert.equal(tiles('sips1').length,9);
  assert.equal(tiles('sips2').length,9);
  Board.track.slice(1).forEach(({row,col},i)=>{
    const prev=Board.track[i];
    assert.equal(Math.abs(prev.col-col)+Math.abs(prev.row-row),1);
  });
});
test('Een tand is geheim. Alleen de actieve speler mag kiezen en elke tand kan maar één keer.',()=>{
  const g=make('blub');
  g.match.fish.bad=9;
  assert(!('bad' in Game.view(g,'p2').match.fish));
  assert.throws(()=>act(g,'p2','tooth',1));
  assert.throws(()=>act(g,'p1','tooth',-1));
  for(let i=0;i<10;i++){
    act(g,g.match.fish.active,'tooth',i);
    assert.throws(()=>act(g,g.match.fish.active,'tooth',i));
  }
  assert.equal(g.match.stage,'bite');
  assert.deepEqual(g.players.map(p=>p.score),[0,1,1]);
  act(g,'p1','continue');
  assert.equal(g.match.fish.active,'p2');
  assert.deepEqual(g.match.fish.pressed,[]);
  for(let i=2;i<=6;i++)act(g,g.host,'skip');
  assert.equal(g.phase,'end');
});
test('Het bord kaatst terug bij een te hoge worp en eindigt alleen precies op 48',()=>{
  const g=make('board');
  g.players[0].score=47;
  rolled(g,6);assert.equal(g.players[0].score,43);
  act(g,g.host,'skip');
  g.players[1].score=44;
  rolled(g,4);
  assert.equal(g.phase,'end');
  assert.equal(g.players[1].score,48);
});
test('Blub op het bord zet de gebeten speler twee vakken terug, daarna gaat het bord verder',()=>{
  const g=make('board');
  g.players[0].score=7;g.players[1].score=5;
  rolled(g,3);g.match.fish.bad=1;
  act(g,'p1','tooth',0);act(g,'p2','tooth',1);
  assert.deepEqual(g.players.map(p=>p.score),[10,3,0]);
  act(g,'p1','continue');
  assert.equal(g.match.player,'p2');
  assert.equal(g.match.stage,'roll');
});
test('Een drinkbuddy blijft gekoppeld en verdwijnt als die de kamer verlaat',()=>{
  const g=make('board');
  rolled(g,6);assert.throws(()=>act(g,'p1','pick','p1'));
  act(g,'p1','pick','p3');
  act(g,'p1','continue');
  rolled(g,2);
  assert(g.match.message.includes('Kim'));
  Game.leave(g,'p3');
  assert.deepEqual(g.match.links,{});
});
test('Elke worp en draai mag één keer, een andere speler kan de taak niet overnemen',()=>{
  const g=make('board');
  g.players[0].score=6;
  rolled(g,2);
  assert.throws(()=>rolled(g,1));
  assert.throws(()=>act(g,'p2','spin'));
  act(g,'p1','spin');
  assert.throws(()=>act(g,'p1','spin'));
  assert(g.match.message);
});
test('Dubbele punten worden per speler verwerkt, passen blijft gratis',()=>{
  for (const mode of ['quiz','higher']) {
    const g=make(mode);
    const correct=g.round.correct;
    [correct, (correct+1)%g.round.options.length,-1].forEach((value,i)=>Game.act(g,g.players[i].id,{kind:'answer',turn:g.turn,value,double:true}));
    assert.deepEqual(g.players.map(p=>p.score),[g.round.result.points*2,-1,0]);
  }
});
