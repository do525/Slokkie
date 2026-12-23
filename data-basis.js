/* =========================
   js/data-basis.js
   Basisstructuur, speldefinities, state en lege containers
   ========================= */
function validPlayerName(name) {
  return typeof name === 'string' && name.trim().length > 0 && name.length <= 16 &&
    !/[<>"'&`\\\u0000-\u001f\u007f]/.test(name);
}
function partyText(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'", '&#39;');
}
function playerAvatarForName(name, fallback = '🦁') {
  return String(name ?? '').trim().toLowerCase() === 'do' ? '🤓' : fallback;
}

const AVATARS = [
  "🦁", "🦊", "🐼", "🐸", "🐯", "🦄", "🐙", "🐲", "🐺", "🐨",
  "🐵", "🐷", "🐮", "🐧", "🦉", "🦈", "🦖", "🤖", "👻", "👽",
  "🤠", "🥷", "🧙‍♂️", "🦸‍♀️", "🐶", "🐱", "🐹", "🐰", "🐻", "🦅"
];

const state = {
  currentGameId: 'vierkant',
  players: [
    { name: 'Speler 1', defaultName:'Speler 1', avatar: '🦁' },
    { name: 'Speler 2', defaultName:'Speler 2', avatar: '🦊' }
  ],
  turnIndex: 0,
  selectedAvatar: '🦁',
  soundOn: true,
  vmrSelectedCats: [],
  verbodenDiff: 'normaal',
  verbodenDiff: 'normaal',
  booimitVariant: 'snelOpnoemen',
  raadjeCatId: 'partyMix',
  raadjeCustomSlots: [
    slText("Neem 2 slokken"), slText("Deel 3 slokken uit"), slText("Doe 10 push-ups"), slText("Spreek met accent"),
    slText("Laat laatste foto zien"), slText("Iedereen drinkt!"), slText("Wissel met buur"), slText("Vrije keuze!")
  ]
};

const GAME_ART = {};
const GAMES = [
{ id: 'vierkant', title: slText("Vierkant"), badge: slText("Hoger of lager"), color: '#9d4edd', sub: slText("Hoe lang durf je door te spelen voordat je de beurt doorgeeft?"), rules: slText("1. Tik op een roze kaart. Kies eventueel een andere open buurkaart om mee te vergelijken.\n2. Raad hoger of lager. Gelijk telt als fout. Na een goed antwoord kun je doorgaan of de beurt doorgeven.\n3. Bij een fout gaan de kaarten van deze beurt weer dicht zodra je de beurt doorgeeft. De inzet stijgt met elke juiste gok.\n4. Het spel eindigt zodra alle kaarten open liggen.") },
{ id: 'bussen', title: slText("Slokkenrit"), badge: slText("Ride the Bus"), color: '#38bdf8', sub: slText("Verzamel vier kaarten en speel ze weg op de piramide!"), rules: slText("1. Raad om de beurt de kleur, hoger of lager, binnen of buiten en het symbool. Elke speler verzamelt vier kaarten.\n2. Tik in de piramide op een kaart van de onderste dichte rij. Speel de rij uit voordat je naar boven gaat.\n3. Sleep een handkaart met dezelfde waarde op het bord. Kies daarna aan wie je uitdeelt. Tikken op de handkaart werkt ook. Per rij deel je één tot vier slokken uit.\n4. Komt een waarde opnieuw in de piramide voor? Speel die kaart eerst uit. Tik dan op Extra kaart om er één nieuwe kaart op te leggen. Die geeft nog één kans om evenveel slokken uit te delen.\n5. Wie de meeste kaarten overhoudt, gaat de bus in. Raad alle zeven kaarten. Na vier goede kaarten heb je een checkpoint. Bij een fout begin je dan weer bij kaart 5. Vóór het checkpoint begin je opnieuw bij kaart 1.") },
{ id: 'kartRace', title: 'No Drink and Drive', badge: slText("Solo of QR"), color: '#ff2a85', sub: slText("Kies je kart en stuur. Race twee rondes en leeg je virtuele glas tijdens een stop!"), rules: slText("1. Oefen tegen drie computerrijders of race via QR. Kies je kart, figuurtje en besturing. De spelleider kiest de baan. Gasten tikken op Ik ben klaar.\n2. Sleep aan het stuur of gebruik de pijltjes. Zet Pedalen aan om zelf gas te geven. Anders rijdt je kart automatisch. Op het toetsenbord stuur je met ← en →, rem je met ↓ en geef je gas met ↑.\n3. Tik op Stoppen of druk op G. Pas bij 0 km/u kun je Drinken of G ingedrukt houden. Het glas water bestaat alleen in het spel. Je kunt tussendoor met Gas verder rijden.\n4. Het glas moet leeg zijn vóór de finish. Anders remt je kart vanzelf en moet je de drinkstop afmaken. Wie na twee rondes als eerste over de streep komt, wint.\n5. Houd Drift (Shift) vast in de bocht en laat los bij gele vonken. Turbo (spatie) en gele pijlen geven extra snelheid. Roze pijlen laten je springen.") },
{ id: 'ganzenbord', title: slText("Bord van Issues"), badge: slText("4 drankborden"), color: '#00e676', sub: slText("Kies een drankbord en race naar de finish!"), rules: slText("Tik op het bord om te gooien. Via 4 Borden kun je een nieuw bord kiezen. Wie precies op de finish komt, wint.\n\n🪿 Ganzen & slokken. Volg de klassieke route met slokken en proostmomenten. Een gans stuurt je vier vakjes vooruit.\n🍻 Drankmodus. Proost met de groep of kies een buddy. Links en rechts zijn je buren aan tafel.\n🥃 Alleen Slokken. Op de vakjes staan één tot vier slokken of een drinkbuddy.\n❓ Vragen & slokken. Beantwoord de vraag en deel één slok uit. Je mag elke vraag één keer wisselen, ook bij spicy vragen. Passen mag altijd.") },
{ id: 'krokodil', title: slText("Blub Bijt"), badge: slText("Realistisch 3D"), color: '#ef2635', sub: slText("Druk om de beurt een tand in zonder dat hij HAP doet!"), rules: slText("1. Tik op een tand; 1 kies is rot!") },
{ id: 'kingsen', title: slText("Kingsen"), badge: slText("King's Cup"), color: '#fb7185', sub: slText("Trek een kaart en verzin samen gekke regels."), rules: slText("Trek om de beurt een kaart. Bij de vierde koning doet iedereen mee aan een groepsproost. Je mag altijd passen.") },
  { id:'paardenrace',title:slText("Paardenrace"),badge:slText("Kies je aas"),color:'#5de5bd',sub:slText("Welk paard haalt als eerste de finish?"),rules:slText("Kies een aas en je inzet. Elke kaart zet het paard met hetzelfde symbool één stap vooruit. Na zeven stappen wint je paard en mag je de inzet uitdelen. Er is geen geld in het spel.") },
{ id:'vraagMaarRaak', title:slText("Vraag Maar Raak!"), badge:slText("6 spelkeuzes"), color:'#fee440', sub:slText("Kies je vragenkaarten of speel een van de vijf groepsspellen."), rules:slText("Kies een of meer thema’s voor de vragenkaarten. Trek om de beurt een kaart. Bij Wie zou het meest… kun je samen in het geheim stemmen. Wie de meeste stemmen krijgt, mag 1 slok uitdelen. Je mag altijd passen. Kies in de spelopties (⋯) Ronde afronden om de uitslag te zien.") },
{ id:'rangschik', parent:'vraagMaarRaak', title:slText("Rangschik"), badge:slText("Groepsstem"), color:'#ffb663', sub:slText("Wie staat er bovenaan? Maak je eigen ranglijst van de groep."), rules:slText("Zet de namen met de pijltjes op volgorde. De beste match komt bovenaan. Iedere speler maakt een eigen lijst. Wie gemiddeld het hoogst eindigt, mag één slok uitdelen.") },
{ id:'wieSchreef', parent:'vraagMaarRaak', title:slText("Wie schreef dit?"), badge:slText("Herken de schrijver"), color:'#ff799e', sub:slText("Schrijf je antwoord op. Herkennen jullie elkaar terug?"), rules:slText("Iedereen beantwoordt dezelfde vraag. De antwoorden komen zonder naam in willekeurige volgorde langs. Raad steeds de schrijver. Je eigen antwoord telt niet mee. Wie de meeste schrijvers goed raadt, mag één slok uitdelen. Aan het einde zie je wie wat schreef.") },
{ id:'verbodenWoord', parent:'vraagMaarRaak', title:slText("Verboden Woord"), badge:slText("60 seconden"), color:'#e83973', sub:slText("Laat de groep het woord raden zonder de verboden woorden te noemen!"), rules:slText("Kies Normaal voor één verboden woord of Extreem voor vier. Alleen wie omschrijft mag de kaart zien. Noem het begrip zelf ook niet.\n\nTik op Geraden zodra de groep het weet, of kies Passen. De volgende speler krijgt een nieuw woord. De klok loopt door, ook bij het doorgeven.\n\nWie na 60 seconden aan de beurt is, mag één slok nemen of passen.") },
{ id:'truthOrDare', parent:'vraagMaarRaak', title:slText("Truth or Dare"), badge:slText("Vraag of opdracht"), color:'#ff2a85', sub:slText("Ga jij voor de waarheid of voor een opdracht?"), rules:slText("Kies Truth voor een vraag of Dare voor een opdracht. Doe alleen mee als iedereen dat wil. Tik op Voltooid of pas zonder straf. Geef daarna de beurt door. In de spelopties (⋯) kun je de ronde afronden.") },
{ id:'thirtySeconds', parent:'vraagMaarRaak', title:slText("Woordensprint"), badge:slText("Tegen de klok"), color:'#f97316', sub:slText("Omschrijf vijf begrippen in 60 seconden!"), rules:slText("Alleen de speler aan de beurt bekijkt de kaart. Omschrijf de woorden zonder ze te noemen en tik ieder goed geraden woord aan. Na 60 seconden of bij Afronden gaat de beurt naar de volgende speler. Zodra iedereen één beurt heeft gehad, zien jullie de uitslag. Bij één of meer goede antwoorden mag je één slok uitdelen.") }
];
const VRAAG_SPELLEN=GAMES.filter(g=>g.id==='vraagMaarRaak'||g.parent==='vraagMaarRaak');
const RAADJE_CATEGORIES = [{"id":"partyMix","name":slText("Party Mix"),"emoji":"🎉","slots":[slText("Neem 2 slokken"),slText("Deel 3 slokken uit"),slText("Doe 10 push-ups"),slText("Spreek met accent"),slText("Laat laatste foto zien"),slText("Iedereen drinkt!"),slText("Wissel met buur"),slText("Vrije keuze!")]},{"id":"drankOpdrachten","name":slText("Drank Opdrachten"),"emoji":"🍻","slots":[slText("1 slok"),slText("2 slokken"),slText("3 slokken"),slText("Deel 2 uit"),slText("Deel 4 uit"),slText("Pauze!"),slText("Doe de wave!"),slText("Safe / Vrij!")]},{"id":"spicyUitdaging","name":slText("Spicy Uitdaging"),"emoji":"🌶️","slots":[slText("Laat laatste DM zien"),slText("Zoekgeschiedenis check"),slText("Eerlijke bekentenis"),slText("Stuur emoji naar crush"),slText("30s oogcontact"),slText("Kies iemand voor 3 slokken"),slText("Truth of 3 slokken"),slText("Spicy dilemma!")]},{"id":"gekkeActies","name":slText("Gekke Acties"),"emoji":"🤪","slots":[slText("Catwalk loopje"),slText("Zing een refrein"),slText("Dier nadoen"),slText("Dans 15 seconden"),slText("Praat als nieuwslezer"),slText("10 squats"),slText("Gekke pose"),slText("Compliment voor groep")]},{"id":"vragenRonde","name":slText("Vragenronde"),"emoji":"❓","slots":[slText("Grootste blunder?"),slText("Guilty pleasure?"),slText("Beste date ooit?"),slText("Bucketlist top 1?"),slText("Slechte gewoonte?"),slText("Wie vertrouw je blind?"),slText("Gekste droom?"),slText("Vrije vraag!")]},{"id":"vriendenRoast","name":slText("Vrienden Roast"),"emoji":"🎯","slots":[slText("Wie is het meest dramatisch?"),slText("Slechtste smaak in dates?"),slText("Meest vergeetachtig?"),slText("Eerste in horrorfilm?"),slText("Meeste geld aan onzin?"),slText("Langzaamste eter?"),slText("Grootste opschepper?"),slText("Roast iemand!")]},{"id":"tegenDeKlok","name":slText("Tegen de Klok"),"emoji":"⏱️","slots":[slText("Noem 5 merken in 10s"),slText("3 landen in 5s"),slText("Rijmwoord in 5s"),slText("Alphabet challenge"),slText("Tongbreker 3x snel"),slText("Noem 4 kleuren"),slText("Tel terug vanaf 15"),slText("Snelle reactie!")]},{"id":"helemaalZelf","name":slText("Helemaal Zelf"),"emoji":"✏️","slots":[slText("Vak 1"),slText("Vak 2"),slText("Vak 3"),slText("Vak 4"),slText("Vak 5"),slText("Vak 6"),slText("Vak 7"),slText("Vak 8")]}];
const VMR_CATEGORIES = [
  {
    "id": "grappigeVragen",
    "name": slText("Grappig"),
    "emoji": "😂",
    "color": "#ffca22"
  },
  {
    "id": "spicy",
    "name": slText("Spicy"),
    "emoji": "🌶️",
    "color": "#fa253e"
  },
  {
    "id": "extreem",
    "name": slText("Extreem"),
    "emoji": "🔥",
    "color": "#ff6915"
  },
  {
    "id": "diepeVragen",
    "name": slText("Diepe vragen"),
    "emoji": "💭",
    "color": "#2880ff"
  },
  {
    "id": "opbiechten",
    "name": slText("Opbiechten"),
    "emoji": "🤫",
    "color": "#a449ff"
  },
  {
    "id": "watAls",
    "name": slText("Wat als…"),
    "emoji": "🛸",
    "color": "#00c5b7"
  },
  {
    "id": "datesFlirts",
    "name": slText("Dates & flirts"),
    "emoji": "💘",
    "color": "#ff40ae"
  },
  {
    "id": "wieZou",
    "name": slText("Wie zou het meest…"),
    "emoji": "👉",
    "color": "#72cb26"
  }
];
