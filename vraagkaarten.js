// Verboden Woord gebruikt het begrip met één of vier bijbehorende verboden woorden.
const DATA_POOLS = {
  "verbodenWoord": [
    ["Sinterklaas","Mijter","Zwarte Piet","Pakjesavond","Stoomboot"],
    ["Max Verstappen","Formule 1","Red Bull","Racen","Zandvoort"],
    ["Harry Potter","Tovenaar","Zweinstein","Bril","Toverstaf"],
    ["Kapsalon","Shoarma","Friet","Kaas","Knoflooksaus"],
    ["Stroopwafel","Karamel","Wafel","Gouda","Koekje"],
    ["Bitterbal","Snack","Frituur","Mosterd","Borrel"],
    ["Frikandel Speciaal","Saus","Ui","Snackbar","Mayonaise"],
    ["Tulp","Bloem","Bol","Keukenhof","Voorjaar"],
    ["Amsterdam","Gracht","Hoofdstad","Dam","Ajax"],
    ["Rotterdam","Haven","Erasmusbrug","Maas","Feyenoord"],
    ["Snert","Erwten","Soep","Winter","Rookworst"],
    ["Dropje","Zwart","Zoet","Snoep","Zout"],
    ["Kaasschaaf","Plakje","Brood","Gouda","Keuken"],
    ["Klomp","Hout","Voet","Boer","Schoen"],
    ["Windmolen","Wieken","Draaien","Energie","Polder"],
    ["Tikkie","Betalen","Appje","Bedrag","Rekening"],
    ["Appeltaart","Oven","Kaneel","Slagroom","Gebak"],
    ["Batman","Vleermuis","Gotham","Robin","Superheld"],
    ["Mickey Mouse","Disney","Muis","Oren","Minnie"],
    ["Pinguïn","IJs","Vogel","Zwart","Zuidpool"],
    ["Selfie","Camera","Foto","Telefoon","Gezicht"],
    ["Bellenblaas","Zeep","Bubbels","Lucht","Rond"],
    ["Airfryer","Friet","Oven","Snacks","Heet"],
    ["Karaoke","Zingen","Microfoon","Muziek","Tekst"],
    ["Opblaasboot","Water","Varen","Rubber","Peddel"],
    ["Uitslapen","Bed","Wekker","Zondag","Laat"],
    ["Smoothie","Fruit","Blender","Drinken","Banaan"],
    ["Lift","Verdieping","Trap","Knop","Omhoog"],
    ["DJ","Muziek","Draaien","Feest","Koptelefoon"],
    ["Polonaise","Rij","Schouders","Carnaval","Dansen"],
    ["Afstandsbediening","Televisie","Knoppen","Zender","Bank"],
    ["Pizzabezorger","Scooter","Doos","Bestelling","Deur"],
    ["Vrijgezellenfeest","Trouwen","Vrienden","Bruid","Bruidegom"],
    ["Hagelslag","Chocolade","Brood","Strooien","Boter"],
    ["Paraplu","Regen","Nat","Droog","Storm"],
    ["Bruiloft","Trouwen","Ring","Jurk","Feest"],
    ["Voetbal","Doelpunt","Schoppen","Team","Gras"],
    ["Zonnebril","Ogen","Strand","Donker","Zomer"],
    ["Vliegveld","Vliegtuig","Schiphol","Koffer","Reis"],
    ["Tandenborstel","Poetsen","Pasta","Mond","Badkamer"],
    ["Rugzak","Dragen","School","Schouders","Tas"],
    ["Fotohokje","Pasfoto","Gordijn","Lachen","Flits"],
    ["Pannenkoekenhuis","Stroop","Restaurant","Spek","Kinderen"],
    ["Barbecue","Vlees","Tuin","Zomer","Grillen"],
    ["Dierentuin","Leeuw","Kooi","Olifant","Bezoek"],
    ["Kermis","Attractie","Suikerspin","Botsauto","Reuzenrad"],
    ["Eiland","Water","Zee","Strand","Plaat"],
    ["Achtbaan","Pretpark","Snel","Hoog","Looping"],
    ["Tijdmachine","Reizen","Toekomst","Verleden","Klok"],
    ["Groepsapp","Bericht","WhatsApp","Chat","Telefoon"],
    ["Knuffelbeer","Zacht","Speelgoed","Bed","Kind"],
    ["Pindakaas","Brood","Calvé","Pot","Smeren"],
    ["Haarspeld","Kapsel","Vast","Klem","Hoofd"],
    ["Spiegel","Glas","Badkamer","Reflectie","Kijken"],
    ["Kurkentrekker","Fles","Wijn","Openen","Draaien"],
    ["Zandkasteel","Strand","Schep","Emmer","Zee"],
    ["Koptelefoon","Oren","Muziek","Luisteren","Geluid"],
    ["Waterfles","Drinken","Dop","Dorst","Sport"],
    ["Aardbei","Rood","Fruit","Slagroom","Zomer"],
    ["Goochelaar","Truc","Konijn","Hoed","Kaarten"],
    ["Skilift","Sneeuw","Berg","Stoel","Wintersport"],
    ["Detective","Speuren","Misdaad","Politie","Onderzoek"],
    ["Krokodil","Tanden","Groen","Reptiel","Rivier"],
    ["Puzzel","Stukjes","Plaatje","Leggen","Rand"],
    ["Fietsbel","Stuur","Dingdong","Waarschuwen","Geluid"],
    ["Verjaardag","Taart","Kaarsen","Ouder","Cadeau"],
    ["Föhn","Haar","Drogen","Warm","Blazen"],
    ["Huiswerk","School","Leerkracht","Maken","Boeken"],
    ["IJsblokje","Koud","Glas","Smelten","Vriezer"],
    ["Bubbelbad","Water","Bellen","Warm","Jacuzzi"],
    ["Snor","Haar","Lippen","Neus","Baard"],
    ["Mug","Zoemen","Steken","Jeuk","Insect"],
    ["Hangmat","Liggen","Bomen","Slapen","Touw"],
    ["Overhemd","Knopen","Kraag","Stropdas","Dragen"],
    ["Ketting","Sieraad","Hals","Goud","Schakel"],
    ["Picknick","Mand","Kleed","Park","Eten"],
    ["Zaklamp","Donker","Licht","Batterij","Schijnen"],
    ["Verrekijker","Vogels","Zien","Ogen","Afstand"],
    ["Aardappel","Patat","Schil","Puree","Grond"],
    ["Brandweer","Rood","Blussen","Vuur","Slang"],
    ["Bakfiets","Kinderen","Trappen","Vervoer","Wielen"],
    ["Kersttrui","December","Rendier","Fout","Dragen"],
    ["Top 2000","Radio","December","Lijst","Muziek"],
    ["Oliebol","Oud en nieuw","Poedersuiker","Frituur","Rozijnen"],
    ["Verdwaald","Weg","Kaart","Route","Zoeken"],
    ["Pauze","Werk","Rust","Stoppen","School"],
    ["Slokkie","Drankspel","App","Vrienden","Spelen"],
    ["Alkmaar","Kaas","Molen","Fiets","Tulp"],
    ["Queen","Kroon","Gitaar","Stadion","Microfoon"],
    ["Sahara","Zand","Kameel","Hitte","Duin"],
    ["Pinkpop","Tent","Modder","Podium","Gouden Ticket"],
    ["Albert Einstein","Formule","Haar","Nobelprijs","Relativiteit"],
    ["Tour de France","Gele trui","Berg","Fiets","Etappe"],
    ["IJsland","Geiser","Vulkaan","Noorderlicht","Gletsjer"],
    ["KLM","Blauw","Vliegtuig","Schiphol","Wolken"],
    ["Monopoly","Dobbelsteen","Hotel","Straat","Gevangenis"],
    ["Antarctica","Pinguïn","IJs","Sneeuw","Onderzoek"],
    ["Beatles","Liverpool","Zebra","Gitaar","Pop"],
    ["Zwembad","Chloor","Plons","Handdoek","Duikplank"],
    ["Kerstmis","Kerstboom","Cadeaus","Sneeuwvlok","Ster"],
    ["Brazilië","Carnaval","Voetbal","Amazone","Samba"],
    ["Schaken","Paard","Koning","Schaakmat","Bord"],
    ["Camping","Tent","Barbecue","Zaklamp","Slaapzak"],
    ["Mars","Rode planeet","Ruimte","Rover","Krater"],
    ["Efteling","Sprookjesbos","Achtbaan","Langnek","Attractie"],
    ["Pizza","Kaas","Tomatensaus","Oven","Punt"],
    ["Olympische Spelen","Medaille","Vlam","Ringen","Atleet"],
    ["Strand","Zee","Zonnebrand","Schelp","Handdoek"],
    ["Trein","Perron","Spoor","Conducteur","Wagon"],
    ["Bier","Hop","Glas","Schuim","Café"],
    ["Mondriaan","Rood","Geel","Blauw","Lijnen"],
    ["Vulkaan","Lava","Krater","As","Uitbarsting"],
    ["Bioscoop","Popcorn","Donker","Scherm","Kaartje"],
    ["Klaverjassen","Troef","Kaarten","Slag","Punt"],
    ["Egypte","Piramide","Mummie","Nijl","Farao"],
    ["Tandem","Fiets","Twee","Trappers","Stuur"],
    ["Koffie","Boon","Kopje","Cafeïne","Ochtend"],
    ["Vlinder","Rups","Cocon","Vleugels","Bloem"],
    ["Ziekenhuis","Dokter","Ambulance","Zuster","Pleister"],
    ["Griekenland","Olijf","Eiland","Feta","Mythologie"],
    ["Slaapwandelen","Nacht","Droom","Bed","Stil"],
    ["Kaas","Melk","Gaten","Mes","Boterham"],
    ["Vuurtoren","Kust","Licht","Zee","Toren"],
    ["Darts","Pijl","Bord","Dubbel","Score"],
    ["Canada","Esdoornblad","IJsbeer","Ahorn","Koud"],
    ["Tandarts","Boor","Kies","Stoel","Poetsen"],
    ["Sterrenhemel","Ster","Maan","Nacht","Melkweg"],
    ["Pannenkoek","Stroop","Koekenpan","Beslag","Poedersuiker"],
    ["Safari","Jeep","Leeuw","Verrekijker","Savanne"],
    ["Wekker","Ochtend","Bel","Snooze","Slapen"],
    ["Spanje","Tapas","Zon","Siësta","Flamenco"],
    ["Regenboog","Kleuren","Regen","Zon","Boog"],
    ["Bowling","Kegel","Bal","Baan","Strike"],
    ["Bibliotheek","Boeken","Stilte","Pas","Lezen"],
    ["Vuurwerk","Oud en nieuw","Knal","Lucht","Vonken"]
  ],
  "truthOrDare": [
    {
      "type": "TRUTH",
      "text": "Wat is het stoutste appje dat je ooit naar de verkeerde persoon hebt gestuurd?"
    },
    {
      "type": "DARE",
      "text": "Stuur je ex een berichtje met de tekst 'Ik mis je hond' en laat het zien."
    },
    {
      "type": "TRUTH",
      "text": "Wie in deze groep zou je het liefst eens in de boeien slaan?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een sensuele handmassage van 30 seconden."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit stiekem gevoelens gehad voor de partner van een vriend(in)?"
    },
    {
      "type": "DARE",
      "text": "Laat iemand naar keuze je telefoon ontgrendelen en je laatst bekeken app openen."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de raarste plek waar je ooit hebt gezoend?"
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een dronken stewardess bent en geef een veiligheidsdemonstratie."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de ergste fantasie die je ooit hebt gehad over iemand die hier aanwezig is?"
    },
    {
      "type": "DARE",
      "text": "Spreek de rest van het spel met een overdreven Brits accent."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de meest onverwachte plek waar je ooit bent betrapt tijdens een intiem moment?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een verleidelijke knipoog en een kus op de wang."
    },
    {
      "type": "TRUTH",
      "text": "Met wie uit deze groep zou je het snelst een one-night stand hebben als jullie allebei vrijgezel waren?"
    },
    {
      "type": "DARE",
      "text": "Laat de groep een emoji kiezen die jij naar je laatste contact in WhatsApp stuurt."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het wildste dat je ooit hebt gedaan na een avondje flink doorzakken?"
    },
    {
      "type": "DARE",
      "text": "Doe een verleidelijke catwalk-loop door de kamer en eindig met een pose."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit gelogen over je bedprestaties of ervaringen om indruk te maken?"
    },
    {
      "type": "DARE",
      "text": "Houd 15 seconden lang intens oogcontact met de persoon tegenover je zonder te lachen."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het meest pikante dat op dit moment in je nachtkastje of slaapkamer ligt?"
    },
    {
      "type": "DARE",
      "text": "Fluister iets heel stouts in het oor van de speler links van je."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een pikante foto of video van jezelf gemaakt? Zo ja, heb je die nog?"
    },
    {
      "type": "DARE",
      "text": "Laat iemand naast je een tijdelijke tatoeage of tekening op je arm zetten met pen."
    },
    {
      "type": "TRUTH",
      "text": "Wie in deze kamer heeft volgens jou de meeste aantrekkingskracht?"
    },
    {
      "type": "DARE",
      "text": "Doe een imitatie van hoe jij denkt dat de persoon rechts van je flirt in de club."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de grootste afknapper tijdens het zoenen of in bed?"
    },
    {
      "type": "DARE",
      "text": "Trek één kledingstuk of accessoire uit naar keuze (bijv. schoen, sok, horloge of trui)."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit stiekem gedroomd over iemand die hier nu aan tafel zit?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een nekmassage van 20 seconden."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het gekste dat iemand ooit tegen je heeft gezegd tijdens een intiem moment?"
    },
    {
      "type": "DARE",
      "text": "Lees het laatste verzonden spraakbericht of appje op je telefoon hardop voor."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een crush gehad op een leraar, baas of collega?"
    },
    {
      "type": "DARE",
      "text": "Laat de groep een nieuwe bijnaam voor je verzinnen die je de rest van het spel gebruikt."
    },
    {
      "type": "TRUTH",
      "text": "Wat is je grootste guilty pleasure op 18+ gebied?"
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een drankje inschenkt voor een onzichtbare gast."
    },
    {
      "type": "TRUTH",
      "text": "Met hoeveel mensen heb je ooit gezoend op één en dezelfde avond?"
    },
    {
      "type": "DARE",
      "text": "Geef iedereen in de groep een compliment over hun uiterlijk op een zo verleidelijk mogelijke toon."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een datingapp gebruikt tijdens een vakantie of stedentrip?"
    },
    {
      "type": "DARE",
      "text": "Laat de persoon links van je een selfie maken met jouw telefoon op zijn of haar gekst."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de slechtste openingszin die iemand ooit bij jou heeft gebruikt?"
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een reclamespotje inspreekt voor een pikant product."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit iemand geghost na een gezellige avond? Waarom?"
    },
    {
      "type": "DARE",
      "text": "Zit de komende twee rondes op schoot bij de speler rechts van je (of wissel van plek)."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het meest spannende bericht dat je ooit na middernacht hebt ontvangen?"
    },
    {
      "type": "DARE",
      "text": "Laat iemand in de groep jouw zoekgeschiedenis van gisteren bekijken."
    },
    {
      "type": "TRUTH",
      "text": "Zou je liever een avondje doorbrengen met een onbekende knappe vreemde of met een ex?"
    },
    {
      "type": "DARE",
      "text": "Doe een sensuele dans van 15 seconden op een denkbeeldig langzaam nummer."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit in het openbaar iets stouts gedaan waar niemand achter is gekomen?"
    },
    {
      "type": "DARE",
      "text": "Geef je telefoon aan de persoon tegenover je; die mag één foto in je galerij aanwijzen die jij moet uitleggen."
    },
    {
      "type": "TRUTH",
      "text": "Wat is iets wat je altijd al eens hebt willen uitproberen, maar nog nooit hebt gedurfd?"
    },
    {
      "type": "DARE",
      "text": "Daag iemand uit voor een staarwedstrijd. Wie lacht er als eerste?"
    },
    {
      "type": "TRUTH",
      "text": "Wie van je exen had achteraf gezien de beste chemie met jou?"
    },
    {
      "type": "DARE",
      "text": "Laat de speler rechts van je jouw haar stylen zoals hij of zij wil voor de rest van het spel."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit per ongeluk een screenshot gemaakt van iemands profiel of foto en dat doorgestuurd?"
    },
    {
      "type": "DARE",
      "text": "Zeg tegen de persoon links van je waarom hij of zij vanavond het meest onweerstaanbaar is."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de meest gênante situatie waarin je ooit bent beland tijdens een date?"
    },
    {
      "type": "DARE",
      "text": "Doe 10 push-ups of squats terwijl de groep aftelt."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit stiekem naar iemands telefoon gekeken om te zien met wie diegene appte?"
    },
    {
      "type": "DARE",
      "text": "Stuur een hartje naar de 3e persoon in je Instagram- of WhatsApp-lijst."
    },
    {
      "type": "TRUTH",
      "text": "Wat vind je het meest aantrekkelijke lichaamsdeel bij iemand anders?"
    },
    {
      "type": "DARE",
      "text": "Bedenk een naam voor het drankje van de persoon tegenover je."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit gedaan alsof je iets heel leuk vond in bed terwijl dat eigenlijk niet zo was?"
    },
    {
      "type": "DARE",
      "text": "Doe een blinddoek om (of sluit je ogen) en raad door te voelen aan iemands handen wie voor je staat."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de langste periode dat je zonder enige vorm van intimiteit bent geweest?"
    },
    {
      "type": "DARE",
      "text": "Spreek de komende 3 rondes alleen nog maar op een zwoele, fluisterende toon."
    },
    {
      "type": "TRUTH",
      "text": "Welke bekende Nederlander of beroemdheid staat bovenaan jouw 18+ lijstje?"
    },
    {
      "type": "DARE",
      "text": "Laat de groep een pose kiezen waarin jij nu op de foto gaat."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een geheime scharrel gehad waar je vrienden niets van wisten?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een high-five gevolgd door een knuffel van 10 seconden."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het meest spontane dat je ooit voor de liefde of lust hebt gedaan?"
    },
    {
      "type": "DARE",
      "text": "Doe met je ogen dicht alsof je een luxe drankje proeft en beschrijf de smaak."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een zuigzoen moeten verbergen voor je ouders, werk of vrienden?"
    },
    {
      "type": "DARE",
      "text": "Kies een speler uit met wie je voor de komende 2 rondes 'Drinkbuddy' bent."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het stoutste wat je ooit hebt gedaan op een vakantie?"
    },
    {
      "type": "DARE",
      "text": "Doe je beste versiertruc bij de persoon rechts van je."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit op een feestje iemand mee naar huis genomen zonder zijn of haar achternaam te weten?"
    },
    {
      "type": "DARE",
      "text": "Laat iemand in de groep een liedje opzetten waar jij 15 seconden op moet playbacken."
    },
    {
      "type": "TRUTH",
      "text": "Wat is een geheim over je liefdesleven dat nog niemand in deze kamer weet?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een kus op de hand als een echte gentleman of lady."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit spijt gehad van een bericht dat je in een dronken bui hebt verstuurd?"
    },
    {
      "type": "DARE",
      "text": "Wissel voor de komende 2 rondes van stoel met de persoon die je het aantrekkelijkst vindt."
    },
    {
      "type": "TRUTH",
      "text": "Wat is de vreemdste plek waar je ooit in slaap bent gevallen na een wilde nacht?"
    },
    {
      "type": "DARE",
      "text": "Laat de groep een status of notitie op je telefoon typen (zonder te verzenden) en lees hem voor."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit een weddenschap afgesloten met een pikante tegenprestatie?"
    },
    {
      "type": "DARE",
      "text": "Doe een dramatische liefdesverklaring aan een fles drank of glas op tafel."
    },
    {
      "type": "TRUTH",
      "text": "Wat is het eerste waar je naar kijkt als je iemand aantrekkelijk vindt?"
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een schoudermassage van 20 seconden."
    },
    {
      "type": "TRUTH",
      "text": "Heb je ooit met iemand gezoend alleen om iemand anders jaloers te maken?"
    },
    {
      "type": "DARE",
      "text": "Neem een slok terwijl je de persoon tegenover je aankijkt en een verleidelijke blik geeft."
    },
    {
      "type": "DARE",
      "text": "Praat de komende twee rondes alleen nog maar in vragen."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven weersvoorspelling voor de woonkamer of het café alsof je op tv bent."
    },
    {
      "type": "DARE",
      "text": "Laat de groep drie emoji's kiezen en verzin ter plekke een dramatische filmplot rond die drie plaatjes."
    },
    {
      "type": "DARE",
      "text": "Praat de komende minuut met een zware, serieuze stem alsof je een documentaire over een huisdier inspreekt."
    },
    {
      "type": "DARE",
      "text": "Doe de meest overdreven reactie ooit op het feit dat iemand een slok water neemt."
    },
    {
      "type": "DARE",
      "text": "Verzin een pakkende reclameslogan voor het voorwerp dat het dichtst bij je ligt."
    },
    {
      "type": "DARE",
      "text": "Beweeg de komende dertig seconden in slow motion telkens als je iets pakt of neerzet."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een voetbalcommentator bent die verslag doet van hoe iemand aan tafel een chipje of drankje pakt."
    },
    {
      "type": "DARE",
      "text": "Zeg het alfabet zo snel mogelijk achterstevoren. Bij een fout klapt de groep één keer."
    },
    {
      "type": "DARE",
      "text": "Geef een dramatische toespraak van twintig seconden over waarom kaas (of snacks) de belangrijkste uitvinding van de mensheid is."
    },
    {
      "type": "DARE",
      "text": "Praat de komende twee beurten zonder de letter e te gebruiken."
    },
    {
      "type": "DARE",
      "text": "Doe een imitatie van hoe iemand aan tafel eruitziet als diegene net wakker is."
    },
    {
      "type": "DARE",
      "text": "Verzin ter plekke een nieuw woord en geef er een bloedserieuze woordenboekdefinitie van."
    },
    {
      "type": "DARE",
      "text": "Speel een scène van dertig seconden waarin je probeert een onzichtbare, koppige hond uit te laten."
    },
    {
      "type": "DARE",
      "text": "Praat als een overenthousiaste makelaar die de bank of stoel waar je op zit aanprijst als een luxe penthouse."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een robot bent waarvan de batterij langzaam leegloopt terwijl je een zin afmaakt."
    },
    {
      "type": "DARE",
      "text": "Zeg een compliment tegen de persoon links van je, maar dan op de meest chagrijnige toon mogelijk."
    },
    {
      "type": "DARE",
      "text": "Doe een typische \"influencer-tutorial\" van twintig seconden over hoe je een glas optilt."
    },
    {
      "type": "DARE",
      "text": "Geef een epische, middeleeuwse aankondiging voordat iemand aan tafel iets mag zeggen of drinken."
    },
    {
      "type": "DARE",
      "text": "Praat de komende minuut fluisterend alsof er een geheim wordt besproken, zelfs als het over het weer gaat."
    },
    {
      "type": "DARE",
      "text": "Doe een auditie van twintig seconden voor de rol van schurk in een actiefilm."
    },
    {
      "type": "DARE",
      "text": "Verzin een excuus om te laat te komen dat begint met: \"Je gaat dit niet geloven, maar een duif...\""
    },
    {
      "type": "DARE",
      "text": "Doe de meest dramatische zucht en hand op je voorhoofd bij een compleet onbelangrijk bericht."
    },
    {
      "type": "DARE",
      "text": "Praat als een sportcoach die de groep pept voor de volgende ronde van het spel."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een museumgids bent die de persoon rechts van je als een zeldzaam kunstwerk beschrijft."
    },
    {
      "type": "DARE",
      "text": "Zeg drie zinnen achter elkaar alsof je elk woord voor het eerst in je leven hoort."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven enthousiaste \"unboxing\" van een willekeurig voorwerp op tafel."
    },
    {
      "type": "DARE",
      "text": "Praat de komende twee rondes alleen maar in superlatieven (fantastisch, legendarisch, ongekend)."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van hoe iemand eruitziet die een slechte grap vertelt en zelf als enige hard moet lachen."
    },
    {
      "type": "DARE",
      "text": "Verzin een belachelijke, maar zelfverzekerde titel voor jezelf in dit spel."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een kookprogramma presenteert terwijl je een snack of drankje omschrijft."
    },
    {
      "type": "DARE",
      "text": "Praat met een chique, formele toon over de meest alledaagse bezigheid van deze week."
    },
    {
      "type": "DARE",
      "text": "Geef een dramatische bekentenis over welk snack- of drankkeuze je zogenaamd \"nooit meer\" maakt."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een stille filmster bent uit de jaren twintig en beeld een emotie uit zonder geluid."
    },
    {
      "type": "DARE",
      "text": "Praat de komende minuut als een nieuwslezer die een \"breaking news\"-melding brengt over een lege snackkom."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven serieuze analyse van een willekeurig voorwerp in de ruimte."
    },
    {
      "type": "DARE",
      "text": "Zeg de naam van de persoon tegenover je op vijf verschillende manieren qua emotie."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een heel strenge jurylid bent bij een talentenjacht en beoordeel de laatste zet van de groep."
    },
    {
      "type": "DARE",
      "text": "Verzin ter plekke een rijmpje van vier regels over de persoon links van je."
    },
    {
      "type": "DARE",
      "text": "Praat de komende twee beurten alsof je een geheime agent bent die een missie uitlegt."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je net een prijs hebt gewonnen en houd een korte, emotionele dankwoord-speech."
    },
    {
      "type": "DARE",
      "text": "Geef een ongevraagde levensles over het openen van een deur of fles."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven dramatische reactie op het horen van een heel saai feit."
    },
    {
      "type": "DARE",
      "text": "Praat de komende dertig seconden alsof je alles live vertaalt naar een denkbeeldige taal."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een chagrijnige criticus bent die een recensie geeft over deze avond tot nu toe."
    },
    {
      "type": "DARE",
      "text": "Verzin een verzonnen \"feit\" over een dier en vertel het met volle overtuiging."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van iemand die probeert te doen alsof diegene niet luistert, maar alles hoort."
    },
    {
      "type": "DARE",
      "text": "Praat de komende twee beurten alsof je een radio-dj bent met een fluwelen stem."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een toerist bent die voor het eerst in zijn eigen woonplaats of stad is."
    },
    {
      "type": "DARE",
      "text": "Sluit deze ronde af met een korte, overdreven plechtige eed op gezelligheid."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon rechts van je drie recente foto's uit je camerarol kiezen waar je kort iets over vertelt."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend of vriendin (buiten de groep) met alleen de tekst: \"We moeten even praten. Geen paniek.\" — en laat de reactie zien als die komt."
    },
    {
      "type": "DARE",
      "text": "Lees de laatste notificatie hardop voor die op je scherm binnenkomt."
    },
    {
      "type": "DARE",
      "text": "Verzin een zoekopdracht die jij om drie uur ’s nachts zou kunnen doen."
    },
    {
      "type": "DARE",
      "text": "Stuur een spraakbericht van maximaal tien seconden naar iemand met een heel serieuze stem: \"Het is gebeurd.\""
    },
    {
      "type": "DARE",
      "text": "Laat de persoon links van je de laatste verstuurde DM of chat openen en lees de laatste regel voor."
    },
    {
      "type": "DARE",
      "text": "Zet je telefoon voor de rest van deze ronde op de kop in het midden van de tafel."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar de laatst ge-appte persoon met de tekst: \"Ik dacht net ineens aan iets heel geks over jou.\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep je schermtijd van de afgelopen week zien."
    },
    {
      "type": "DARE",
      "text": "Bel iemand uit je contactenlijst en zeg zodra diegene opneemt alleen: \"Ik heb één vraag en ik heb geen tijd\" — en leg daarna de spelvraag uit."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon tegenover je één appje kiezen om te sturen naar iemand naar keuze in jouw contacten."
    },
    {
      "type": "DARE",
      "text": "Lees het oudste ongelezen bericht in je inbox of chat hardop voor."
    },
    {
      "type": "DARE",
      "text": "Zet een status of bio neer voor de rest van de avond die de groep mag kiezen."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar een vriend(in) met de vraag: \"Zou jij mij helpen een alibi te verzinnen als het ooit nodig is?\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep drie contacten uit je lijst kiezen; je moet bij elk noemen wat de eerste gedachte is die bij je opkomt."
    },
    {
      "type": "DARE",
      "text": "Dicteer een boodschappenlijstje alsof je een staatsgeheim onthult."
    },
    {
      "type": "DARE",
      "text": "Stuur een spraakbericht naar iemand met een vrolijke, overdreven toon: \"Goed nieuws, ik weet nog steeds niet wat ik doe, maar ik heb er zin in!\""
    },
    {
      "type": "DARE",
      "text": "Laat de persoon rechts van je je laatste Google-zoekopdracht bekijken."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Mag ik jou even roasten of heb je vandaag al genoeg gehad?\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep zien welk liedje als allerlaatste is afgespeeld op je telefoon."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend(in) met de tekst: \"Wat is volgens jou mijn slechtste eigenschap?\" en deel het antwoord zodra het binnenkomt."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon links van je je laatste drie verstuurde emoji's zien."
    },
    {
      "type": "DARE",
      "text": "Bel iemand op en vraag of diegene één willekeurig cijfer tussen 1 en 10 wil noemen zonder context te geven."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Ik heb net een vraag gekregen over jou in een spel en ik twijfel.\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep de eerste foto zien die verschijnt als je je galerij opent."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend(in) met de tekst: \"Stel dat we nu op de vlucht moesten, wat neem jij als eerste mee?\""
    },
    {
      "type": "DARE",
      "text": "Lees de meest recente herinnering of alarmnaam op je telefoon hardop voor."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon tegenover je de laatste foto zien die je hebt gemaakt."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Ik wil je even bedanken voor iets totaal willekeurigs.\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep je laatste drie uitgezochte of bekeken items in een webshop of app zien."
    },
    {
      "type": "DARE",
      "text": "Stuur een spraakbericht naar een vriend(in) waarin je één zin in het Engels zegt en de rest in het Nederlands."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon rechts van je je lijst met recente oproepen zien."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Geef me één woord om deze avond mee te omschrijven.\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep zien hoeveel open tabbladen je momenteel hebt staan in je browser."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend(in) met de tekst: \"Heb jij ooit iets gedaan waar je nu nog steeds om moet grinniken?\""
    },
    {
      "type": "DARE",
      "text": "Lees de laatste tekst die je hebt gekopieerd (klembord) hardop voor."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Ik heb net beloofd dat ik eerlijk zou zijn, dus: hoe gaat het echt?\""
    },
    {
      "type": "DARE",
      "text": "Laat de persoon links van je je meest gebruikte app (buiten WhatsApp/berichten) zien."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar iemand met de tekst: \"Als je mij nu één opdracht mocht geven, wat zou het zijn?\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep de laatste foto zien waarop jijzelf staat."
    },
    {
      "type": "DARE",
      "text": "Stuur een spraakbericht naar een vriend(in) met de tekst: \"Ik heb net een hele serieuze vraag gekregen, maar ik ga hem toch niet beantwoorden.\""
    },
    {
      "type": "DARE",
      "text": "Laat de persoon tegenover je je laatste verstuurde spraakbericht of bericht zien."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Wat is het meest gênante dat we ooit samen hebben meegemaakt?\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep zien welke playlist of artiest bovenaan je recente luistergeschiedenis staat."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend(in) met de tekst: \"Ik heb hier iemand zitten die zegt dat ik slecht ben in luisteren. Klopt dat?\""
    },
    {
      "type": "DARE",
      "text": "Lees het laatste bericht dat je hebt bewaard of geliket hardop voor."
    },
    {
      "type": "DARE",
      "text": "Stuur een bericht naar iemand met de tekst: \"Stel dat je me nu moest beschrijven in drie woorden, welke kies je?\""
    },
    {
      "type": "DARE",
      "text": "Laat de persoon rechts van je je laatst ontvangen afbeelding of meme zien."
    },
    {
      "type": "DARE",
      "text": "Stuur een appje naar een vriend(in) met de tekst: \"Ik heb net een dare gekregen, maar ik zeg niet welke.\""
    },
    {
      "type": "DARE",
      "text": "Laat de groep de laatste keer zien dat je een bericht hebt getypt en niet verstuurd (als dat zichtbaar is, anders de laatste zin die je hebt getypt)."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een zelfverzekerde, verleidelijke blik van acht seconden zonder te lachen."
    },
    {
      "type": "DARE",
      "text": "Fluister iets verleidelijks of stout in het oor van de persoon links van je."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een compliment over hun uiterlijk of uitstraling met een flirterige ondertoon."
    },
    {
      "type": "DARE",
      "text": "Speel een scène van tien seconden waarin je iemand probeert te verleiden in een bar."
    },
    {
      "type": "DARE",
      "text": "Beschrijf in drie woorden wat jij het meest aantrekkelijk vindt aan een partner."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon links van je aan alsof je net een geheim met diegene deelt dat niemand anders mag weten."
    },
    {
      "type": "DARE",
      "text": "Zeg een dirty talk-zin met een volkomen strak en serieus gezicht."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een intens compliment van minimaal twee zinnen."
    },
    {
      "type": "DARE",
      "text": "Doe alsof je een come-hither-blik geeft naar de persoon rechts van je."
    },
    {
      "type": "DARE",
      "text": "Noem in één woord wat jou het meest aantrekkelijk maakt aan een date."
    },
    {
      "type": "DARE",
      "text": "Fluister een flirterige opmerking naar de persoon rechts van je alsof jullie in een drukke club staan."
    },
    {
      "type": "DARE",
      "text": "Speel in vijf seconden na hoe jij reageert als iemand je heel aantrekkelijk vindt."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een brutaal compliment van één zin."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon tegenover je tien seconden aan zonder te knipperen of weg te kijken."
    },
    {
      "type": "DARE",
      "text": "Vertel op een verleidelijke toon wat jouw ideale setting is voor een spannende avond."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een compliment over hun stijl of houding."
    },
    {
      "type": "DARE",
      "text": "Zeg een openingszin die zo slecht is dat hij bijna weer werkt — met volle overtuiging."
    },
    {
      "type": "DARE",
      "text": "Laat de persoon links van je raden wat jouw grootste turn-on is en reageer met \"warm\" of \"koud\"."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een speelse, uitdagende blik voor de volgende ronde."
    },
    {
      "type": "DARE",
      "text": "Fluister iets grappigs én flirterigs in het oor van de persoon rechts van je."
    },
    {
      "type": "DARE",
      "text": "Beschrijf in twee woorden hoe je iemand verleidt zonder woorden te gebruiken."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon links van je aan met een mysterieuze glimlach van vijf seconden."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een scherp compliment over hun charme."
    },
    {
      "type": "DARE",
      "text": "Zeg een flirterige zin alsof je een filmscene inspreekt."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een compliment over hun stem of lach."
    },
    {
      "type": "DARE",
      "text": "Laat de groep raden wat jouw grootste turn-off is en vertel of ze in de buurt zitten."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon tegenover je aan alsof je net een geheime grap hebt verzonnen over jullie tweeën."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een zelfverzekerd, speels compliment."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van hoe iemand eruitziet die heel subtiel probeert te versieren."
    },
    {
      "type": "DARE",
      "text": "Fluister een compliment in het oor van de persoon links van je."
    },
    {
      "type": "DARE",
      "text": "Noem in één woord wat voor jou de allerbeste eigenschap is aan een zoen."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een compliment over hun energie vanavond."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon tegenover je vijf seconden aan met een uitdagende blik."
    },
    {
      "type": "DARE",
      "text": "Zeg een zin die op een eerste date direct spanning oproept."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een compliment over een klein detail dat je opvalt."
    },
    {
      "type": "DARE",
      "text": "Speel in vijf seconden een dramatisch afscheid na na een spannende date."
    },
    {
      "type": "DARE",
      "text": "Laat de groep één flirterige zin kiezen die jij op de meest serieuze toon moet uitspreken."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een oprecht, warm én licht flirterig compliment."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon rechts van je aan met een blik die zegt: \"Ik weet iets wat jij niet weet.\""
    },
    {
      "type": "DARE",
      "text": "Vertel op een kalme, zelfverzekerde toon wat je als eerste opvalt aan iemand die je aantrekkelijk vindt."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een compliment over hun blik of ogen."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van hoe je reageert op een onverwacht stout compliment."
    },
    {
      "type": "DARE",
      "text": "Fluister een grappige waarschuwing in het oor van de persoon tegenover je."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een compliment over hun uitstraling aan tafel."
    },
    {
      "type": "DARE",
      "text": "Zeg een zin die klinkt als het begin van een spannend verhaal."
    },
    {
      "type": "DARE",
      "text": "Kijk de persoon links van je vijf seconden aan met een zelfverzekerde glimlach."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een speelse uitdaging voor de rest van het spel."
    },
    {
      "type": "DARE",
      "text": "Noem in twee woorden wat voor jou de beste sfeer is voor een date."
    },
    {
      "type": "DARE",
      "text": "Fluister een compliment over de outfit of stijl van de persoon rechts van je."
    },
    {
      "type": "DARE",
      "text": "Sluit deze ronde af met een zelfverzekerde, flirterige zin gericht aan de hele tafel."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een pose of gezichtsuitdrukking voor je kiezen die je tien seconden moet vasthouden."
    },
    {
      "type": "DARE",
      "text": "Geef elke persoon aan tafel binnen dertig seconden één trefwoord dat bij diegene past."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een liedje kiezen; je moet de komende dertig seconden het refrein of de tekst dramatisch voordragen."
    },
    {
      "type": "DARE",
      "text": "Wissel van plek met de persoon tegenover je voor de komende twee rondes."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een onderwerp kiezen waarover je één minuut moet improviseren alsof je een expert bent."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een speelse opdracht voor de volgende beurt."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een regel verzinnen die voor jou geldt tot het einde van deze ronde."
    },
    {
      "type": "DARE",
      "text": "Doe een groepsfoto-pose die iedereen aan tafel moet nadoen."
    },
    {
      "type": "DARE",
      "text": "Laat de groep kiezen of je de komende twee rondes op je knieën, op een andere stoel of staand moet meedoen."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een opdracht die diegene binnen één minuut moet uitvoeren."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een zin verzinnen die jij bij je volgende beurt als eerste moet zeggen."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van de hele groep in één zin."
    },
    {
      "type": "DARE",
      "text": "Laat de groep kiezen welk accent je de komende twee rondes moet gebruiken."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een grappige, onschuldige uitdaging voor de volgende ronde."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een emotie kiezen; je moet de komende dertig seconden op elke vraag met die emotie reageren."
    },
    {
      "type": "DARE",
      "text": "Geef iedereen aan tafel een drankje, snack of compliment uit als \"scheidsrechter\" van deze ronde."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een bijnaam voor je verzinnen die je de rest van de avond moet gebruiken."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven dramatische introductie voor de volgende persoon die aan de beurt is."
    },
    {
      "type": "DARE",
      "text": "Laat de groep kiezen welke vraag uit dit spel jij als volgende moet beantwoorden als een Truth."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een uitdaging waarbij diegene niet mag lachen terwijl jij praat."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een slogan verzinnen over vriendschap of dit spel en zeg die met volle overtuiging op."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van de persoon die het hardst lacht aan tafel."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een verboden woord kiezen dat je de komende twee rondes niet mag zeggen."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een speelse opdracht die met een glimlach uitgevoerd kan worden."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een scène bedenken van twintig seconden waarin jij en één ander persoon aan tafel een rol spelen."
    },
    {
      "type": "DARE",
      "text": "Geef de groep één minuut de tijd om jou te roasten zonder dat je mag terugpraten — en reageer daarna met één zin."
    },
    {
      "type": "DARE",
      "text": "Laat de groep kiezen of je de komende beurt zingend, fluisterend of heel luid moet spreken."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een opdracht die draait om teamwork aan tafel."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een titel verzinnen voor de avond tot nu toe en kondig die aan als een boek."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van hoe de groep reageert als de laatste snack of het laatste drankje op is."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een getal noemen; je moet dat aantal seconden een serieuze gezichtsuitdrukking vasthouden terwijl iedereen probeert je te laten lachen."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een compliment dat de hele groep kan beamen."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een regel bedenken waar iedereen aan tafel zich de komende ronde aan moet houden."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van de persoon die het meest naar zijn of haar telefoon kijkt."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een woord kiezen; je moet het de komende twee rondes zo vaak mogelijk op een natuurlijke manier verwerken."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon rechts van je een opdracht die draait om een snelle reactie."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een denkbeeldige prijs uitreiken aan jou en houd een korte reactie."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van de persoon die als eerste moe wordt of begint te gapen."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een vraag verzinnen die jij als Dare-vervanger moet beantwoorden als je een opdracht overslaat."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon tegenover je een speelse uitdaging voor het einde van het spel."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een toast uitbrengen op een willekeurig, grappig detail van deze avond."
    },
    {
      "type": "DARE",
      "text": "Doe een nabootsing van hoe je de volgende ochtend wakker wordt na deze avond."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een regel bepalen over hoe je je drankje of glas de komende ronde mag vasthouden."
    },
    {
      "type": "DARE",
      "text": "Geef de persoon links van je een opdracht waarbij diegene iets moet raden."
    },
    {
      "type": "DARE",
      "text": "Laat de groep een korte samenvatting geven van hoe jij het doet in dit spel tot nu toe."
    },
    {
      "type": "DARE",
      "text": "Doe een overdreven applaus voor jezelf nadat je een opdracht hebt volbracht."
    },
    {
      "type": "DARE",
      "text": "Laat de groep de allerlaatste opdracht kiezen die jij in deze set doet."
    },
    {
      "type": "DARE",
      "text": "Geef de hele groep één gezamenlijke opdracht voor de volgende minuut."
    },
    {
      "type": "DARE",
      "text": "Laat de groep kiezen of je deze ronde afsluit met een grap, een compliment of een nabootsing."
    },
    {
      "type": "DARE",
      "text": "Sluit deze 200 opdrachten af met een luid, overdreven enthousiast \"Truth or Dare — en we zijn nog lang niet klaar!\""
    }
  ],
  "thirtySeconds": [
    [
      "Amsterdam",
      "Sinterklaas",
      "Fiets",
      "Voetbal",
      "Pannenkoek"
    ],
    [
      "Eiffel",
      "Pizza",
      "Zon",
      "Gitaar",
      "Trein"
    ],
    [
      "Beyoncé",
      "IJsbeer",
      "Kaas",
      "Bioscoop",
      "Koffer"
    ],
    [
      "Rembrandt",
      "Camping",
      "Olifant",
      "Spijkerbroek",
      "Regenboog"
    ],
    [
      "New York",
      "Chocolade",
      "Tandarts",
      "Strand",
      "Klok"
    ],
    [
      "Max Verstappen",
      "Pinguïn",
      "Bibliotheek",
      "Barbecue",
      "Sleutel"
    ],
    [
      "Louvre",
      "Kroket",
      "Vuurtoren",
      "Krokodil",
      "Paraplu"
    ],
    [
      "Ikea",
      "Kerstboom",
      "Zaklamp",
      "Vliegtuig",
      "Tomaat"
    ],
    [
      "Harry Potter",
      "Windmolen",
      "Kameel",
      "Skateboard",
      "Koffie"
    ],
    [
      "Parijs",
      "Zeehond",
      "Bril",
      "Kasteel",
      "Banen"
    ],
    [
      "Koningsdag",
      "Dolfijn",
      "Hoed",
      "Tandpasta",
      "Berg"
    ],
    [
      "Titanic",
      "Cactus",
      "Museum",
      "Kussen",
      "Banaan"
    ],
    [
      "Maradona",
      "Spook",
      "Zeilboot",
      "Wortel",
      "Telefoon"
    ],
    [
      "Brasserie",
      "Kangoeroe",
      "Rits",
      "Kampeerwagen",
      "Appel"
    ],
    [
      "Mozart",
      "Flamingo",
      "Tuinslang",
      "Kompas",
      "Koekje"
    ],
    [
      "Sahara",
      "Schaatsen",
      "Spelcomputer",
      "Honing",
      "Brief"
    ],
    [
      "Batman",
      "Egel",
      "Stoplicht",
      "Aardbei",
      "Zonnebril"
    ],
    [
      "Antwerpen",
      "Walvis",
      "Wekker",
      "Knoop",
      "Pizzaoven"
    ],
    [
      "Vincent van Gogh",
      "Uil",
      "Schaar",
      "Rivier",
      "Popcorn"
    ],
    [
      "Disneyland",
      "Paard",
      "Kofferbak",
      "Peper",
      "Ladder"
    ],
    [
      "Sahara",
      "Zebra",
      "Kaars",
      "Tram",
      "Druif"
    ],
    [
      "Elvis Presley",
      "Schildpad",
      "Rugzak",
      "Zout",
      "Brug"
    ],
    [
      "KLM",
      "Leeuw",
      "Handdoek",
      "Beker",
      "Uien"
    ],
    [
      "Colosseum",
      "Hamster",
      "Strijkijzer",
      "Haven",
      "Snoep"
    ],
    [
      "Sinterklaas",
      "Mier",
      "Tent",
      "Citroen",
      "Horloge"
    ],
    [
      "Londen",
      "Wolf",
      "Sleutelhanger",
      "Bos",
      "Meloen"
    ],
    [
      "Billie Eilish",
      "Vos",
      "Spiegel",
      "Station",
      "Brood"
    ],
    [
      "Heineken",
      "Kraai",
      "Kussen",
      "Golfbaan",
      "Komkommer"
    ],
    [
      "Machu Picchu",
      "Beer",
      "Postzegel",
      "Kade",
      "Taart"
    ],
    [
      "SpongeBob",
      "Eekhoorn",
      "Tandenborstel",
      "Wolkenkrabber",
      "Soep"
    ],
    [
      "Rotterdam",
      "Hagedis",
      "Kofferriem",
      "Weide",
      "Perzik"
    ],
    [
      "Taylor Swift",
      "Duif",
      "Emmer",
      "Tunnel",
      "Boter"
    ],
    [
      "FIFA",
      "Bever",
      "Schep",
      "Markt",
      "Ananas"
    ],
    [
      "Acropolis",
      "Mol",
      "Veters",
      "Boot",
      "Paprika"
    ],
    [
      "Albert Heijn",
      "Das",
      "Boekenplank",
      "Plein",
      "Rijst"
    ],
    [
      "Stonehenge",
      "Reiger",
      "Gietijzer",
      "Strandtent",
      "Kersen"
    ],
    [
      "Lionel Messi",
      "Kip",
      "Deurbel",
      "Dierentuin",
      "Kaasplank"
    ],
    [
      "Vredespaleis",
      "Koe",
      "Thermoskan",
      "Pier",
      "Pruim"
    ],
    [
      "Star Wars",
      "Varken",
      "Paraplubak",
      "Park",
      "Pasta"
    ],
    [
      "Utrecht",
      "Geit",
      "Hamer",
      "Boulevard",
      "Framboos"
    ],
    [
      "Frida Kahlo",
      "Schapen",
      "Kledingkast",
      "Bosrand",
      "Salade"
    ],
    [
      "Lego",
      "Zwaan",
      "Stekkerdoos",
      "Eiland",
      "Peer"
    ],
    [
      "Mount Everest",
      "Koala",
      "Gordijn",
      "Havenhoofd",
      "Worteltaart"
    ],
    [
      "Adele",
      "Luiaard",
      "Kruk",
      "Kust",
      "Yoghurt"
    ],
    [
      "Rijksmuseum",
      "Condor",
      "Zakmes",
      "Weiland",
      "Chocoladereep"
    ],
    [
      "Mario",
      "Otter",
      "Deurmat",
      "Pleintje",
      "Knoflook"
    ],
    [
      "Brussel",
      "Bison",
      "Afstandsbediening",
      "Dijken",
      "Vijg"
    ],
    [
      "Beethoven",
      "Valk",
      "Waterkoker",
      "Bosweg",
      "Muesli"
    ],
    [
      "Spotify",
      "Jaguar",
      "Kussenhoes",
      "Strandpaviljoen",
      "Kiwi"
    ],
    [
      "Tokio",
      "Gier",
      "Kledinghanger",
      "Gracht",
      "Kruidnoten"
    ],
    [
      "Giethoorn",
      "Hyena",
      "Stofzuiger",
      "Zandweg",
      "Kokosnoot"
    ],
    [
      "Sherlock Holmes",
      "Lynx",
      "Lampenkap",
      "Kade",
      "Basilicum"
    ],
    [
      "Porsche",
      "Tapir",
      "Kofferbakmat",
      "Weidegrond",
      "Limoen"
    ],
    [
      "Amazone",
      "Marmot",
      "Klink",
      "Dorpsplein",
      "Olijf"
    ],
    [
      "Pikachu",
      "Pelikaan",
      "Kachel",
      "Vuurtoren",
      "Knoflookbrood"
    ],
    [
      "Eindhoven",
      "Jakhalzen",
      "Waslijn",
      "Kreek",
      "Mango"
    ],
    [
      "Shakespeare",
      "Kwartel",
      "Dekbed",
      "Bergpas",
      "Spruitjes"
    ],
    [
      "Netflix",
      "Orka",
      "Kussen",
      "Havenkom",
      "Amandel"
    ],
    [
      "Donau",
      "Gazelle",
      "Kapstok",
      "Polder",
      "Radijs"
    ],
    [
      "Darth Vader",
      "Alpaca",
      "Koffer",
      "Schiereiland",
      "Hazelnoot"
    ],
    [
      "Den Haag",
      "Flamingo",
      "Strijkplank",
      "Vallei",
      "Pompoen"
    ],
    [
      "Picasso",
      "Meerkoet",
      "Plafondlamp",
      "Gletsjer",
      "Cashewnoot"
    ],
    [
      "Nintendo",
      "Eland",
      "Trapleuning",
      "Krater",
      "Avocado"
    ],
    [
      "Nijl",
      "Pipa",
      "Schoenveter",
      "Oase",
      "Komkommer"
    ],
    [
      "Gandalf",
      "Kariboe",
      "Kussen",
      "Kloof",
      "Koriander"
    ],
    [
      "Haarlem",
      "Zeeleeuw",
      "Radiator",
      "Steppe",
      "Granaatappel"
    ],
    [
      "Vivaldi",
      "Fagot",
      "Balkon",
      "Fjorden",
      "Rozijnen"
    ],
    [
      "YouTube",
      "Stokstaartje",
      "Kist",
      "Moeras",
      "Wortelsap"
    ],
    [
      "Vesuvius",
      "Gnoe",
      "Verlengsnoer",
      "Archipel",
      "Abrikoos"
    ],
    [
      "Shrek",
      "Kaketoe",
      "Kledingrek",
      "Savanne",
      "Bieslook"
    ],
    [
      "Groningen",
      "Condor",
      "Vloerkleed",
      "Riviermonding",
      "Walnoot"
    ],
    [
      "J.K. Rowling",
      "Wombat",
      "Koelkast",
      "Waterval",
      "Melk"
    ],
    [
      "Ferrari",
      "Tarantula",
      "Kussen",
      "Duinpan",
      "Kweepeer"
    ],
    [
      "Rijn",
      "Albatros",
      "Deurklink",
      "Plateau",
      "Dadel"
    ],
    [
      "Yoda",
      "Lemur",
      "Plint",
      "Kaap",
      "Gember"
    ],
    [
      "Maastricht",
      "Narwal",
      "Koffer",
      "Baai",
      "Pistache"
    ],
    [
      "Dalí",
      "Klok",
      "Kruk",
      "Kanaal",
      "Selderij"
    ],
    [
      "PlayStation",
      "Manatee",
      "Ventilator",
      "Geiser",
      "Limoenblad"
    ],
    [
      "Kilimanjaro",
      "Tapir",
      "Schot",
      "Ravijn",
      "Maïs"
    ],
    [
      "Frozen",
      "Rendier",
      "Kussen",
      "Deltagebied",
      "Knoflookpoeder"
    ],
    [
      "Zwolle",
      "Kolibrie",
      "Boek",
      "Heuvelrug",
      "Cranberry"
    ],
    [
      "Agatha Christie",
      "Ibis",
      "Sleutelbos",
      "Kustlijn",
      "Oregano"
    ],
    [
      "TikTok",
      "Quokka",
      "Kussen",
      "Waterreservoir",
      "Pepernoot"
    ],
    [
      "Marianentrog",
      "Narwal",
      "Lamp",
      "Moerasgebied",
      "Kersenpit"
    ],
    [
      "Frodo",
      "Muis",
      "Koffer",
      "Klif",
      "Munt"
    ],
    [
      "Breda",
      "Krokodil",
      "Gordijnroede",
      "Hoogvlakte",
      "Rozemarijn"
    ],
    [
      "Bach",
      "Uil",
      "Kussen",
      "Zandbank",
      "Knoflookteen"
    ],
    [
      "Xbox",
      "Lemming",
      "Kruk",
      "Beek",
      "Tijm"
    ],
    [
      "Oeral",
      "Steenbok",
      "Koffer",
      "Lagoen",
      "Saffraan"
    ],
    [
      "Matrix",
      "Valk",
      "Kussen",
      "Karst",
      "Venkel"
    ],
    [
      "Tilburg",
      "Zeehond",
      "Plint",
      "Atol",
      "Kurkuma"
    ],
    [
      "Orwell",
      "Kraai",
      "Kruk",
      "Riff",
      "Kardemom"
    ],
    [
      "Instagram",
      "Eekhoorn",
      "Kussen",
      "Deltawerken",
      "Kaneel"
    ],
    [
      "Petra",
      "Gier",
      "Koffer",
      "Kreek",
      "Laurier"
    ],
    [
      "James Bond",
      "Otter",
      "Kruk",
      "Kuststrook",
      "Kruidnagel"
    ],
    [
      "Nijmegen",
      "Das",
      "Kussen",
      "Heidelandschap",
      "Komijn"
    ],
    [
      "Tolstoj",
      "Beer",
      "Kruk",
      "Sluizencomplex",
      "Nootmuskaat"
    ],
    [
      "WhatsApp",
      "Mol",
      "Kussen",
      "Polderlandschap",
      "Piment"
    ],
    [
      "Gibraltar",
      "Meeuw",
      "Kruk",
      "Zee",
      "Engte"
    ],
    [
      "Neo",
      "Raaf",
      "Kussen",
      "Vloedvlakte",
      "Salie"
    ],
    [
      "Alkmaar",
      "Kaas",
      "Molen",
      "Fiets",
      "Tulp"
    ],
    [
      "Queen",
      "Kroon",
      "Gitaar",
      "Stadion",
      "Microfoon"
    ],
    [
      "Sahara",
      "Zand",
      "Kameel",
      "Hitte",
      "Duin"
    ],
    [
      "Pinkpop",
      "Tent",
      "Modder",
      "Podium",
      "Gouden Ticket"
    ],
    [
      "Albert Einstein",
      "Formule",
      "Haar",
      "Nobelprijs",
      "Relativiteit"
    ],
    [
      "Tour de France",
      "Gele trui",
      "Berg",
      "Fiets",
      "Etappe"
    ],
    [
      "Sinterklaas",
      "Stoomboot",
      "Pepernoten",
      "Paard",
      "Mijter"
    ],
    [
      "IJsland",
      "Geiser",
      "Vulkaan",
      "Noorderlicht",
      "Gletsjer"
    ],
    [
      "Pac",
      "Man",
      "Doolhof",
      "Spook",
      "Kersen"
    ],
    [
      "KLM",
      "Blauw",
      "Vliegtuig",
      "Schiphol",
      "Wolken"
    ],
    [
      "Monopoly",
      "Dobbelsteen",
      "Hotel",
      "Straat",
      "Gevangenis"
    ],
    [
      "Antarctica",
      "Pinguïn",
      "IJs",
      "Sneeuw",
      "Onderzoek"
    ],
    [
      "Beatles",
      "Liverpool",
      "Zebra",
      "Gitaar",
      "Pop"
    ],
    [
      "Zwembad",
      "Chloor",
      "Plons",
      "Handdoek",
      "Duikplank"
    ],
    [
      "Kerstmis",
      "Kerstboom",
      "Cadeaus",
      "Sneeuwvlok",
      "Ster"
    ],
    [
      "Brazilië",
      "Carnaval",
      "Voetbal",
      "Amazone",
      "Samba"
    ],
    [
      "Schaken",
      "Paard",
      "Koning",
      "Schaakmat",
      "Bord"
    ],
    [
      "Camping",
      "Tent",
      "Barbecue",
      "Zaklamp",
      "Slaapzak"
    ],
    [
      "Mars",
      "Rode planeet",
      "Ruimte",
      "Rover",
      "Krater"
    ],
    [
      "Efteling",
      "Sprookjesbos",
      "Achtbaan",
      "Langnek",
      "Attractie"
    ],
    [
      "Pizza",
      "Kaas",
      "Tomatensaus",
      "Oven",
      "Punt"
    ],
    [
      "Olympische Spelen",
      "Medaille",
      "Vlam",
      "Ringen",
      "Atleet"
    ],
    [
      "Strand",
      "Zee",
      "Zonnebrand",
      "Schelp",
      "Handdoek"
    ],
    [
      "Trein",
      "Perron",
      "Spoor",
      "Conducteur",
      "Wagon"
    ],
    [
      "Bier",
      "Hop",
      "Glas",
      "Schuim",
      "Café"
    ],
    [
      "Mondriaan",
      "Rood",
      "Geel",
      "Blauw",
      "Lijnen"
    ],
    [
      "Vulkaan",
      "Lava",
      "Krater",
      "As",
      "Uitbarsting"
    ],
    [
      "Bioscoop",
      "Popcorn",
      "Donker",
      "Scherm",
      "Kaartje"
    ],
    [
      "Klaverjassen",
      "Troef",
      "Kaarten",
      "Slag",
      "Punt"
    ],
    [
      "Egypte",
      "Piramide",
      "Mummie",
      "Nijl",
      "Farao"
    ],
    [
      "Tandem",
      "Fiets",
      "Twee",
      "Trappers",
      "Stuur"
    ],
    [
      "Koffie",
      "Boon",
      "Kopje",
      "Cafeïne",
      "Ochtend"
    ],
    [
      "Vlinder",
      "Rups",
      "Cocon",
      "Vleugels",
      "Bloem"
    ],
    [
      "Ziekenhuis",
      "Dokter",
      "Ambulance",
      "Zuster",
      "Pleister"
    ],
    [
      "Griekenland",
      "Olijf",
      "Eiland",
      "Feta",
      "Mythologie"
    ],
    [
      "Slaapwandelen",
      "Nacht",
      "Droom",
      "Bed",
      "Stil"
    ],
    [
      "Kaas",
      "Melk",
      "Gaten",
      "Mes",
      "Boterham"
    ],
    [
      "Vuurtoren",
      "Kust",
      "Licht",
      "Zee",
      "Toren"
    ],
    [
      "Darts",
      "Pijl",
      "Bord",
      "Dubbel",
      "Score"
    ],
    [
      "Canada",
      "Esdoornblad",
      "IJsbeer",
      "Ahorn",
      "Koud"
    ],
    [
      "Tandarts",
      "Boor",
      "Kies",
      "Stoel",
      "Poetsen"
    ],
    [
      "Sterrenhemel",
      "Ster",
      "Maan",
      "Nacht",
      "Melkweg"
    ],
    [
      "Pannenkoek",
      "Stroop",
      "Koekenpan",
      "Beslag",
      "Poedersuiker"
    ],
    [
      "Safari",
      "Jeep",
      "Leeuw",
      "Verrekijker",
      "Savanne"
    ],
    [
      "Wekker",
      "Ochtend",
      "Bel",
      "Snooze",
      "Slapen"
    ],
    [
      "Spanje",
      "Tapas",
      "Zon",
      "Siësta",
      "Flamenco"
    ],
    [
      "Regenboog",
      "Kleuren",
      "Regen",
      "Zon",
      "Boog"
    ],
    [
      "Bowling",
      "Kegel",
      "Bal",
      "Baan",
      "Strike"
    ],
    [
      "Bibliotheek",
      "Boeken",
      "Stilte",
      "Pas",
      "Lezen"
    ],
    [
      "Vuurwerk",
      "Oud en nieuw",
      "Knal",
      "Lucht",
      "Vonken"
    ]
  ]
};
