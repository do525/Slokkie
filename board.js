'use strict';

// Het normaalDrank-pad uit Achtste versie, met de gevangenissen op 13 en 26.
const track = [
  {row:0, col:0, type:'start'},
  {row:0, col:1, type:'sips1'},
  {row:0, col:2, type:'left'},
  {row:0, col:3, type:'sips2'},
  {row:0, col:4, type:'proost'},
  {row:0, col:5, type:'spicy'},
  {row:0, col:6, type:'buddy'},
  {row:0, col:7, type:'sips2'},
  {row:0, col:8, type:'raadje'},
  {row:1, col:8, type:'sips1'},
  {row:2, col:8, type:'blub'},
  {row:2, col:7, type:'spicy'},
  {row:2, col:6, type:'buddy'},
  {row:2, col:5, type:'prison'},
  {row:2, col:4, type:'sips2'},
  {row:2, col:3, type:'sips1'},
  {row:2, col:2, type:'right'},
  {row:2, col:1, type:'raadje'},
  {row:2, col:0, type:'buddy'},
  {row:3, col:0, type:'proost'},
  {row:4, col:0, type:'sips1'},
  {row:4, col:1, type:'spicy'},
  {row:4, col:2, type:'sips1'},
  {row:4, col:3, type:'sips2'},
  {row:4, col:4, type:'raadje'},
  {row:4, col:5, type:'buddy'},
  {row:4, col:6, type:'prison'},
  {row:4, col:7, type:'sips2'},
  {row:4, col:8, type:'left'},
  {row:5, col:8, type:'sips1'},
  {row:6, col:8, type:'spicy'},
  {row:6, col:7, type:'raadje'},
  {row:6, col:6, type:'buddy'},
  {row:6, col:5, type:'sips2'},
  {row:6, col:4, type:'sips1'},
  {row:6, col:3, type:'blub'},
  {row:6, col:2, type:'proost'},
  {row:6, col:1, type:'buddy'},
  {row:6, col:0, type:'sips2'},
  {row:7, col:0, type:'spicy'},
  {row:8, col:0, type:'sips1'},
  {row:8, col:1, type:'right'},
  {row:8, col:2, type:'raadje'},
  {row:8, col:3, type:'sips2'},
  {row:8, col:4, type:'buddy'},
  {row:8, col:5, type:'raadje'},
  {row:8, col:6, type:'sips2'},
  {row:8, col:7, type:'sips1'},
  {row:8, col:8, type:'finish'}
];

// Een draai levert één gezamenlijke opdracht op, ook bij het spelen via wifi.
const Board = (() => {
  const modes = {
    blub: {name:'Blub Bijt',rule:'Tik om de beurt een tand in. Eén van de tien laat Blub bijten. Iedereen behalve de gebeten speler krijgt een punt. Elke ronde begint iemand anders.'},
    board: {name:'Bord van Issues',rule:'Land precies op vak 48 om te winnen. Tel een te hoge worp terug. Deel één of twee slokken uit, draai aan het rad of speel Blub Bijt. In de gevangenis sla je één beurt over.'}
  };
  const labels = {
    start:'Start', sips1:'1 slok uitdelen', sips2:'2 slokken uitdelen', prison:'Gevangenis', left:'Links', right:'Rechts', proost:'Proost',
    spicy:'Pittige vraag', buddy:'Buddy', raadje:'Draai het rad', blub:'Blub Bijt', finish:'Finish'
  };
  const prompts = [
    'Wie in deze kamer heeft volgens jou de beste zoenskills?',
    'Wat is de spannendste plek waar je ooit met iemand hebt gezoend?',
    'Met wie uit deze groep zou je op een onbewoond eiland willen zitten?',
    'Welke smoes heb je ooit gebruikt om een date af te kappen?',
    'Van wie zou je stiekem nog een appje willen krijgen?',
    'Wat was jouw meest mislukte poging om te flirten?',
    'Welke eigenschap maakt iemand meteen aantrekkelijk voor jou?',
    'Wat heb je ooit gedaan om indruk te maken waar je nu om moet lachen?',
    'Wie zou jij absoluut geen openingszin voor je laten bedenken?',
    'Welke eerste indruk van iemand hier klopte totaal niet?',
    'Wat zou je nooit in je datingprofiel zetten, ook al is het waar?',
    'Welke rode vlag heb je eens voor het gemak genegeerd?',
    'Wat was de slechtste plek waar je ooit een date hebt gehad?',
    'Wat is de ongemakkelijkste manier waarop je een ex bent tegengekomen?',
    'Wat is de gekste plek waar je een nummer hebt gekregen?',
    'Wie hier zou je een blind date voor je laten regelen?',
    'Welke crush had echt niemand achter jou gezocht?',
    'Wie in de groep herkent het als eerste dat jij verliefd bent?',
    'Wat is je grootste afknapper in een eerste bericht?',
    'Wat is het meest gewaagde bericht dat je nét niet hebt verstuurd?'
  ];
  const wheel = [
    ['Mime','Beeld iemand uit de groep uit. Wie raadt het als eerste?'],
    ['Ruil','Ruil van plek op het bord met de speler die het verst achter je staat. Sta je zelf achteraan, dan ruil je met de koploper.'],
    ['Duet','Zing samen met je linkerbuur een refrein dat iedereen kent.'],
    ['+2','Ga twee vakjes vooruit, tot maximaal vak 47.'],
    ['Blub','Iedereen speelt Blub Bijt. De gebeten speler gaat twee vakjes terug.'],
    ['Praat','Verkoop het eerste voorwerp dat je ziet alsof het een luxeproduct is.'],
    ['−2','Ga twee vakjes terug.'],
    ['Rijm','Zeg een woord. De rest rijmt om de beurt tot iemand vastloopt.']
  ];
  const random = n => Math.floor(Math.random()*n);
  const get = (g,id) => g.players.find(p=>p.id===id);
  function neighbor(g,id,step=1) {
    return g.players[(g.players.findIndex(p=>p.id===id)+step+g.players.length)%g.players.length];
  }
  function fish(g,player) {
    g.match.stage='teeth';
    g.match.fish={active:player,pressed:[],bad:random(10),loser:null};
  }
  function start(g) {
    g.turn++;
    g.phase='special';
    g.number=1;
    g.match={stage:'roll',player:g.players[0].id,roll:0,links:{},selected:null,message:'',question:''};
    if (g.settings.mode==='blub') fish(g,g.match.player);
    else {
      g.pool=[];
      g.match.jailed=[];
      g.match.skipped=[];
    }
  }
  function view(g) {
    const {fish,...match}=g.match;
    if (fish) match.fish={active:fish.active,pressed:fish.pressed,loser:fish.loser};
    return match;
  }
  function chooseBoardPlayer(g,candidate) {
    const m=g.match;
    m.skipped=[];
    // Elke overgeslagen speler komt direct vrij, ook als iedereen vastzit.
    while (m.jailed?.includes(candidate.id)) {
      m.jailed=m.jailed.filter(id=>id!==candidate.id);
      m.skipped.push(candidate.name);
      g.number++;
      candidate=neighbor(g,candidate.id);
    }
    m.player=candidate.id;
  }
  function next(g) {
    const m=g.match;
    if (g.settings.mode==='blub' && g.number>=g.settings.rounds) {
      g.phase='end'; return;
    }
    g.number++;
    const candidate=neighbor(g,m.player);
    if(g.settings.mode==='board') chooseBoardPlayer(g,candidate);
    else m.player=candidate.id;
    Object.assign(m,{stage:'roll',roll:0,fish:null,selected:null,message:'',question:''});
    if (g.settings.mode==='blub') fish(g,m.player);
  }
  function toastFor(g,p,amount=2) {
    const buddy=get(g,g.match.links[p.id]);
    if (!g.settings.sips) return p.name+' krijgt de proost. Hef samen het glas!';
    return p.name+' krijgt '+(amount===1?'één slok.':'twee slokken.')+(buddy?' Buddy '+buddy.name+' proost mee.':'');
  }
  function draw(g) {
    if(!g.pool.length) g.pool=[...prompts];
    g.match.question=g.pool.splice(random(g.pool.length),1)[0];
  }
  function land(g,p) {
    const m=g.match;
    m.roll=random(6)+1;
    m.from=p.score;
    const dest=p.score+m.roll;
    p.score=dest>48?96-dest:dest;
    m.tile=track[p.score].type;
    m.stage='outcome';
    switch(m.tile){
      case 'finish':g.phase='end'; break;
      case 'left':m.message=toastFor(g,neighbor(g,p.id,-1));break;
      case 'right':m.message=toastFor(g,neighbor(g,p.id));break;
      case 'proost':m.message='Iedereen heft het glas. '+p.name+' brengt een toast uit op de groep!';break;
      case 'spicy':m.stage='question';draw(g);break;
      case 'sips1':case 'sips2':case 'buddy':m.stage='pick';break;
      case 'prison':
        (m.jailed??=[]).push(p.id);
        m.message=p.name+' zit in de gevangenis en slaat de volgende beurt over.';
        break;
      case 'raadje':m.stage='spin';break;
      case 'blub':fish(g,p.id);break;
    }
  }
  function spin(g,p) {
    const m=g.match;
    m.selected=random(wheel.length);
    m.stage='outcome';
    m.message=wheel[m.selected][1];
    switch(wheel[m.selected][0]) {
      case 'Ruil': {
        const others=g.players.filter(o=>o!==p).sort((a,b)=>a.score-b.score);
        const rival=others[0].score<p.score?others[0]:others.at(-1);
        [p.score,rival.score]=[rival.score,p.score];
        m.message=p.name+' en '+rival.name+' ruilen van plek op het bord!';
        break;
      }
      case '+2':p.score=Math.min(47,p.score+2);break;
      case '−2':p.score=Math.max(0,p.score-2);break;
      case 'Blub':m.stage='wheel-bite';break;
    }
  }
  function act(g,id,{kind,value,turn},check) {
    const m=g.match,f=m.fish;
    const player=get(g,m.player);
    const active=m.stage==='teeth'?f.active:m.player;
    check(turn===g.turn,'Er is al een nieuwe beurt.');
    if (kind==='skip') {
      check(id===g.host||id===active);
      next(g);
    } else if (kind==='continue') {
      check(['bite','question','outcome','wheel-bite'].includes(m.stage) && (id===g.host || id===active));
      if (m.stage==='wheel-bite') fish(g,player.id);
      else next(g);
    } else {
      check(id===active,'Nu is iemand anders aan de beurt.');
      switch(kind){
        case 'roll':check(m.stage==='roll');land(g,player);break;
        case 'draw':check(m.stage==='question');draw(g);break;
        case 'pick': {
          const other=get(g,value);
          check(m.stage==='pick' && other && other!==player);
          if(m.tile==='buddy') {
            m.links[id]=value;
            m.message=other.name+' is nu de buddy van '+player.name+'. Vanaf nu proosten jullie samen.';
          } else m.message=toastFor(g,other,m.tile==='sips1'?1:2);
          m.stage='outcome';
          break;
        }
        case 'spin':check(m.stage==='spin');spin(g,player);break;
        case 'tooth':
          check(m.stage==='teeth' && Number.isInteger(value) && value>=0 && value<10 && !f.pressed.includes(value),'Kies een vrije tand.');
          f.pressed.push(value);
          if (value===f.bad) {
            f.loser=id;
            m.stage='bite';
            if(g.settings.mode==='board') {
              const loser=get(g,id);
              loser.score=Math.max(0,loser.score-2);
            } else g.players.forEach(p=>{if(p.id!==id)p.score++;});
          } else f.active=neighbor(g,id).id;
          break;
        default:check(false);
      }
    }
    g.turn++;
  }
  function leave(g,id,index) {
    const m=g.match;
    if(m.jailed) m.jailed=m.jailed.filter(locked=>locked!==id);
    for(const [a,b] of Object.entries(m.links)) if(a===id||b===id)delete m.links[a];
    if(m.player===id){
      const replacement=g.players[index]||g.players[0];
      if(g.settings.mode==='board') chooseBoardPlayer(g,replacement);
      else m.player=replacement.id;
      if(!m.fish) Object.assign(m,{stage:'roll',roll:0,selected:null,message:''});
    }
    if(m.fish?.active===id)m.fish.active=m.player;
    g.turn++;
  }
  return {modes,labels,track,wheel,start,view,act,leave};
})();
if (typeof module!=='undefined') module.exports=Board;
