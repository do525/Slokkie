'use strict'
// Per receptgroep staan de gedeelde ingrediënten en stappen op de eerste regel.
// Elke volgende regel beschrijft één gerecht, in de volgorde van de beeldroosters.
const kookboek=`#90 g havermout;400 ml melk|Breng de melk met de havermout aan de kook. Laat 7 minuten zacht koken en roer geregeld.
12|Banaan-cacaopap|1 banaan;2 tl cacao|Prak de helft van de banaan met de cacao door de warme pap. Verdeel de rest in plakjes erover.
12|Perenpap met rozijnen|1 peer;30 g rozijnen;½ tl kaneel|Roer de rozijnen door de pap en laat 2 minuten staan. Snijd de peer in dunne partjes en leg erop met kaneel.
10|Havermout met perzik en framboos|2 perziken;100 g frambozen|Ontpit de perziken en snijd in partjes. Plet de helft van de frambozen door de pap en verdeel de rest van het fruit erover.
15|Wortelpap met sinaasappel|80 g wortel;1 sinaasappel|Rasp de wortel fijn en kook 3 minuten mee. Schil de sinaasappel boven de pan en schep de partjes op de pap.

#|Verdeel de zuivel over kommen.
7|Kiwiyoghurt met geroosterde haver|400 g yoghurt;2 kiwi’s;40 g havermout|Rooster de haver 3 minuten in een droge pan. Schep met de geschilde kiwiplakjes vlak voor het eten op de yoghurt.
5|Citroenkwark met blauwe bessen|400 g kwark;150 g blauwe bessen;1 tl citroenrasp;1 el honing|Roer de rasp en honing door de kwark. Was de bessen en strooi ze erover.
6|Mango-passievruchtyoghurt|400 g yoghurt;1 mango;2 passievruchten|Schil en ontpit de mango, snijd het vruchtvlees in blokjes. Lepel de passievruchten leeg boven de yoghurt en voeg mango toe.
10|Warme pruimen op yoghurt|400 g yoghurt;4 pruimen;½ tl kaneel;2 el water|Stoof de ontpitte pruimen in partjes 5 minuten met kaneel en water. Schep het fruit en sap over de yoghurt.

#|Was het fruit en zet een blender klaar.|Mix tot een gladde drank en schenk in glazen.
6|Groene appel-spinaziesmoothie|1 appel;60 g spinazie;1 banaan;250 ml water;1 el citroensap|Verwijder het klokhuis en pel de banaan. Doe beide in stukken met gewassen spinazie, water en citroensap in de blender.
5|Aardbei-bananensmoothie|200 g aardbeien;1 banaan;250 ml yoghurt|Verwijder de kroontjes. Doe het fruit met de gepelde banaan en yoghurt in de blender.
8|Ananas-sinaasappelsmoothie|250 g ananasblokjes;3 sinaasappels;1 cm gember|Pers de sinaasappels uit. Doe het sap met de ananas en geschilde, geraspte gember in de blender.
10|Bosbessenshake met haver|150 g blauwe bessen;40 g havermout;350 ml melk|Laat de haver 5 minuten weken in de melk. Voeg de bessen toe en giet alles in de blender.

#40 g chiazaad;300 ml melk|Roer het chiazaad door de melk. Roer na 10 minuten opnieuw en laat afgedekt 4 uur in de koelkast opstijven.
255|Chiapudding met frambozen|150 g frambozen;1 el honing|Prak de helft van de frambozen met honing. Schep op de pudding en werk af met hele vruchten.
255|Chocoladechia met banaan|2 tl cacao;1 banaan|Meng cacao met een lepel pudding tot een papje en roer door de rest. Beleg met banaan.
255|Chiapudding met mango en limoen|1 mango;½ limoen|Schil de mango en snijd het vruchtvlees in blokjes. Meng met limoensap en verdeel over de pudding.
255|Chiapudding met aardbeien|200 g aardbeien;4 blaadjes munt|Was en snijd de aardbeien in waaiers. Leg op de pudding en voeg gescheurde munt toe.

#120 g bloem;2 eieren;220 ml melk;1 el olie|Klop de bloem, eieren en melk tot een glad beslag.
20|Bosbessenpannenkoekjes|120 g blauwe bessen|Schep kleine rondjes beslag in een pan met olie. Verdeel de bessen erover en bak op halfhoog vuur aan beide kanten gaar.
25|Appelringen in beslag|2 appels;1 tl kaneel|Boor de klokhuizen uit en snijd de appels in dunne ringen. Bestuif met kaneel, haal door het beslag en bak in olie aan beide kanten goudbruin en gaar.
20|Crêpes met aardbeienkwark|150 g kwark;150 g aardbeien;60 ml water|Roer het water door het beslag. Bak dunne crêpes in olie aan beide kanten gaar. Vul met kwark en gesneden aardbeien en rol op.
25|Spinazieflensjes met feta|100 g spinazie;80 g feta|Pureer de gewassen spinazie door het beslag. Bak in olie kleine flensjes aan beide kanten gaar en strooi de feta erover.

#4 sneetjes witbrood;2 eieren;120 ml melk;15 g boter|Klop de eieren los met de melk. Haal het brood door het mengsel en bak in boter op middelhoog vuur aan beide kanten goudbruin en gaar.
15|Wentelteefjes met gebakken banaan|2 bananen;½ tl kaneel|Halveer de bananen in de lengte. Bak in dezelfde pan kort op beide kanten en serveer met kaneel op het brood.
15|Wentelteefjes met frambozensaus|150 g frambozen;1 el suiker|Laat de frambozen 4 minuten met de suiker pruttelen en druk lichtjes plat. Lepel de saus over het brood.
20|Wentelteefjes met appelcompote|2 appels;2 el water;½ tl kaneel|Stoof geschilde appelblokjes met water en kaneel in 8 minuten zacht. Prak grof en serveer op het brood.
15|Wentelteefjes met perzik en honing|2 perziken;1 el honing|Ontpit de perziken, gril de partjes kort in een hete pan en leg op het brood. Druppel er honing over.

#4 sneetjes volkorenbrood|Rooster het brood krokant.
8|Avocadotoast met tomaat|1 avocado;2 tomaten;½ limoen|Prak het vruchtvlees van de avocado met limoensap. Bestrijk de toast en leg de plakjes tomaat erop.
7|Ricottatoast met peer|150 g ricotta;1 peer;1 el honing|Bestrijk met ricotta en beleg met dunne plakjes peer. Druppel de honing erover.
7|Toast met radijs en hüttenkäse|150 g hüttenkäse;6 radijzen;6 sprieten bieslook|Snijd de radijs in plakjes. Verdeel de kaas en radijs op de toast en knip de bieslook erboven.
12|Champignontoast met tijm|250 g champignons;1 tl tijm;1 el olijfolie|Bak de champignonplakjes met tijm in de olie in 7 minuten bruin. Verdeel over de warme toast.

#4 eieren;1 el olijfolie|Klop de eieren los en verwarm de olie in een koekenpan.|Schenk de eieren over de groenten. Bak afgedekt op laag vuur tot volledig gestold en klap dubbel.
12|Omelet met spinazie en knoflook|150 g spinazie;1 teen knoflook|Bak de gehakte knoflook kort. Voeg de gewassen spinazie toe en laat slinken en uitdampen.
12|Paprika-kaasomelet|1 rode paprika;60 g geraspte kaas|Bak de paprikablokjes 5 minuten. Roer de kaas door het eimengsel.
15|Paddenstoelenomelet|200 g champignons;4 takjes peterselie|Bak de champignons in dunne plakjes tot het vocht verdampt is. Roer de gehakte peterselie erdoor.
14|Courgetteomelet met feta|½ courgette;60 g feta|Bak de courgette in halve maantjes in 5 minuten lichtbruin. Verkruimel de feta erover.

#1 ui;1 el olijfolie;1 snuf zout|Snipper de ui en fruit 3 minuten met het zout in olie.
25|Tomatensoep met basilicum|600 g tomaten;200 ml water;10 blaadjes basilicum|Voeg de tomaten in stukken en het water toe. Kook 15 minuten en pureer met de basilicum.
18|Erwtensoep met munt|350 g diepvrieserwten;400 ml water;8 blaadjes munt|Breng het water met de erwten aan de kook en kook in 8 minuten gaar. Pureer met munt.
30|Bloemkoolsoep met bieslook|450 g bloemkool;450 ml water;60 ml room;6 sprieten bieslook|Kook de roosjes in het water in 18 minuten zacht. Pureer met room en serveer met geknipte bieslook.
30|Rode linzensoep met citroen|150 g rode linzen;650 ml water;1 tl komijn;½ citroen|Roer de komijn door de ui. Voeg de afgespoelde linzen en het water toe, kook 20 minuten tot gaar en pureer. Voeg het citroensap toe.

#1 teen knoflook;1 el olijfolie;1 snuf zout|Fruit de gehakte knoflook met het zout kort in olie.
25|Broccolisoep met oude kaas|400 g broccoli;450 ml water;60 g oude kaas|Snijd de steel in kleine blokjes en verdeel de rest in roosjes. Kook met het water 15 minuten en pureer. Smelt de geraspte kaas erin.
30|Aardappel-preisoep|250 g aardappelen;1 prei;500 ml water|Was de preiringen en bak ze 4 minuten mee. Voeg water en geschilde aardappelblokjes toe. Kook 18 minuten en pureer.
25|Romige champignonsoep|400 g champignons;350 ml water;100 ml room|Bak de gesneden champignons 8 minuten en bewaar enkele plakjes apart. Kook de rest met water 8 minuten. Pureer met room en garneer met de plakjes.
40|Soep van geroosterde paprika|3 rode paprika’s;300 ml water;2 tomaten|Rooster de ontpitte paprikahelften 22 minuten op 220 °C. Voeg met het water en de tomatenblokjes toe aan de knoflook. Kook 8 minuten en pureer.

#1 ui;1 el olijfolie;500 ml water;1 snuf zout|Fruit de gesnipperde ui in de olie. Schenk het water erbij en breng met het zout aan de kook.
20|Wittebonensoep met spinazie|300 g gekookte witte bonen;150 g spinazie;1 tl tijm|Voeg bonen en tijm toe en kook 8 minuten. Prak een deel van de bonen fijn en laat de spinazie in de soep slinken.
25|Groentesoep met macaroni|80 g macaroni;200 g tomatenblokjes;1 wortel;½ courgette|Kook de fijngesneden wortel met de tomaten 6 minuten. Voeg de macaroni en kleine courgetteblokjes toe en kook tot de pasta gaar is.
18|Heldere noedelsoep met gember|90 g rijstvermicelli;2 wortels;2 cm gember;2 bosuitjes|Kook de wortels in reepjes met de geraspte gember 7 minuten. Bereid de vermicelli volgens de verpakking. Verdeel over kommen en voeg de soep en bosuiringetjes toe.
30|Maïssoep met aardappel|250 g aardappelen;300 g gekookte maïs;80 ml room|Kook de geschilde aardappelblokjes 16 minuten. Warm de maïs 4 minuten mee. Pureer de helft en roer de room erdoor.

#1 el olijfolie;1 snuf zout|Zet een blender klaar.|Pureer met de olijfolie en het zout. Laat de soep 30 minuten afgedekt in de koelkast koelen.
40|Gazpacho met tomaat en paprika|500 g tomaten;½ komkommer;1 rode paprika;1 el wijnazijn|Verwijder de zaadlijsten van de paprika. Snijd alle groenten in stukken en doe met de azijn in de blender.
38|Koude komkommersoep met dille|1 komkommer;300 g yoghurt;4 takjes dille;1 el citroensap|Snijd de komkommer in stukken. Voeg de yoghurt, citroensap en geplukte dille toe.
38|Roze bietensoep|350 g gekookte bieten;200 g yoghurt;100 ml water;1 el citroensap|Snijd de bieten in blokjes en doe met yoghurt, water en citroensap in de blender.
38|Koude avocado-limoensoep|2 avocado’s;1 limoen;300 ml water;6 takjes koriander|Schep het avocadovruchtvlees in de blender. Voeg limoensap, water en koriander toe.

#130 g couscous;1 el olijfolie|Bereid de couscous met kokend water volgens de verpakking. Roer met een vork en de olie los.
15|Couscous met munt en komkommer|1 komkommer;10 blaadjes munt;½ citroen|Snijd de komkommer in blokjes en hak de munt fijn. Schep door de couscous en knijp de citroen erboven uit.
35|Pompoencouscous met feta|300 g pompoenblokjes;80 g feta;1 el olie|Rooster de pompoen met olie 25 minuten op 210 °C. Schep door de couscous en strooi de feta erover.
15|Couscous met tomaat en kikkererwten|200 g gekookte kikkererwten;200 g cherrytomaten;1 tl komijn|Spoel de kikkererwten en halveer de tomaten. Schep met de komijn door de couscous.
15|Couscous met abrikozen en wortel|70 g gedroogde abrikozen;2 wortels;½ sinaasappel|Snijd de abrikozen fijn en week 5 minuten in vers sinaasappelsap. Rasp de wortels en meng met de abrikozen, het sap en de couscous.

#130 g quinoa;1 el olijfolie;1 el citroensap|Spoel de quinoa, kook volgens de verpakking en giet af. Meng met de olie en het citroensap.
25|Quinoa met avocado en maïs|1 avocado;150 g gekookte maïs;2 bosuitjes|Snijd het vruchtvlees van de avocado in blokjes. Meng met de maïs, fijngesneden bosui en quinoa.
25|Quinoasalade met biet en feta|250 g gekookte bieten;80 g feta;40 g veldsla|Snijd de bieten in partjes. Schep de quinoa op de veldsla en beleg met biet en verkruimelde feta.
22|Quinoa met tomaat en mozzarella|200 g cherrytomaten;125 g mozzarella;8 blaadjes basilicum|Halveer de tomaten en scheur de mozzarella. Meng met de basilicum door de lauwe quinoa.
25|Quinoa met erwtjes en radijs|150 g diepvrieserwten;8 radijzen;4 takjes dille|Kook de erwten gaar en giet af. Meng met de quinoa, dunne radijsplakjes en gehakte dille.

#1 el olijfolie|Kook de pasta volgens de verpakking, giet af en spoel koud. Meng met olijfolie.
18|Fusillisalade met olijven|160 g fusilli;200 g tomaten;60 g ontpitte olijven;1 tl oregano|Snijd de tomaten in blokjes en de olijven in ringen. Meng met oregano door de fusilli.
18|Strikjespasta met komkommer en dille|160 g farfalle;½ komkommer;100 g yoghurt;4 takjes dille|Rasp de komkommer en knijp het vocht eruit. Meng met yoghurt en fijngesneden dille door de pasta.
25|Pennesalade met gegrilde courgette|160 g penne;1 courgette;60 g feta;½ citroen|Gril dunne plakken courgette aan beide kanten bruin. Meng met de penne, feta en citroensap.
18|Macaronisalade met maïs|160 g macaroni;1 rode paprika;150 g gekookte maïs;2 bosuitjes|Ontpit en snijd de paprika in blokjes. Meng met de maïs en bosuiringetjes door de macaroni.

#300 g gekookte linzen;1 el olijfolie;1 el citroensap|Spoel de linzen af en laat ze uitlekken. Meng met olie en citroensap.
10|Linzensalade met appel en selderij|1 appel;2 stengels bleekselderij;4 takjes peterselie|Verwijder het klokhuis. Snijd de appel en selderij fijn en meng met gehakte peterselie door de linzen.
30|Linzen met geroosterde wortel|300 g wortels;1 tl komijn;1 el olie;100 g yoghurt|Rooster wortelrepen met komijn en olie 22 minuten op 210 °C. Schep op de linzen en verdeel de yoghurt erover.
10|Linzen met komkommer en feta|½ komkommer;100 g feta;½ rode ui|Snijd de ui in dunne ringen en de komkommer in blokjes. Meng door de linzen en verkruimel de feta erboven.
30|Linzensalade met rode paprika|2 rode paprika’s;6 takjes peterselie;1 teen knoflook|Rooster de ontpitte paprikahelften 20 minuten op 210 °C. Snijd in repen en schep met gehakte peterselie en geraspte knoflook door de linzen.

#2 grote naturel tortilla’s|Verwarm de tortilla’s volgens de verpakking.|Verdeel de vulling over de tortilla’s, vouw de zijkanten naar binnen en rol stevig op.
12|Wrap met zwarte bonen en maïs|180 g gekookte zwarte bonen;100 g gekookte maïs;1 tomaat;1 el limoensap|Spoel de bonen, snijd de tomaat in blokjes en meng met maïs en limoensap.
8|Wrap met spinazie en roomkaas|80 g jonge spinazie;100 g roomkaas;½ komkommer|Bestrijk de tortilla’s met roomkaas. Was de spinazie en schaaf de komkommer in linten.
10|Wortelwrap met kikkererwten|200 g gekookte kikkererwten;1 wortel;2 el yoghurt;1 tl komijn|Prak de kikkererwten met yoghurt en komijn. Rasp de wortel en roer erdoor.
18|Wrap met gegrilde courgette en feta|1 courgette;80 g feta;1 el olijfolie|Snijd de courgette in linten en bestrijk met olie. Gril 2 minuten per kant en verkruimel de feta erover.

#4 sneetjes volkorenbrood;10 g boter|Bestrijk het brood aan één kant met boter en leg met de boterkant omlaag.|Klap de boterhammen met de beboterde kant naar buiten op elkaar. Bak de tosti’s in een pan aan beide kanten goudbruin tot de kaas smelt.
10|Tosti kaas en tomaat|80 g jonge kaas;1 tomaat;1 tl oregano|Snijd de tomaat in dunne plakjes. Verdeel met de kaas en oregano over de helft van de sneetjes.
10|Appeltosti met cheddar|1 appel;80 g cheddar|Verwijder het klokhuis en schaaf de appel dun. Beleg de helft van het brood met cheddar en appel.
18|Tosti met champignons en mozzarella|150 g champignons;100 g mozzarella|Bak dunne plakjes champignon droog tot het vocht verdampt is. Leg met uitgelekte plakjes mozzarella op de helft van het brood.
15|Tosti met feta en spinazie|100 g spinazie;60 g feta;40 g geraspte kaas|Laat de spinazie in een hete pan slinken en uitlekken. Beleg de helft van het brood met de spinazie en beide kazen.

#1 el olijfolie|Verwarm de oven voor op 210 °C. Boen de aardappelen schoon, prik ze in, wrijf in met olie en pof 45 tot 60 minuten tot ze zacht zijn. Snijd in de lengte open.
70|Gepofte aardappel met kruidenkwark|2 grote aardappelen;180 g kwark;8 sprieten bieslook;1 el citroensap|Roer de fijngesneden bieslook en het sap door de kwark. Schep op de hete aardappelen.
75|Broccoli-kaasaardappel|2 grote aardappelen;200 g broccoli;70 g geraspte kaas|Kook kleine broccoliroosjes in 5 minuten gaar en laat uitlekken. Vul de aardappelen met broccoli en kaas en zet nog 5 minuten in de oven.
70|Gepofte zoete aardappel met bonen|2 grote zoete aardappelen;200 g gekookte zwarte bonen;1 tl komijn;2 el yoghurt|Warm de bonen met komijn op en schep in de aardappelen. Verdeel de yoghurt erover.
70|Gepofte aardappel met salsa|2 grote aardappelen;1 avocado;2 tomaten;½ limoen|Snijd tomaat en avocadovruchtvlees in kleine blokjes. Meng met limoensap en vul de aardappelen.

#4 sneetjes volkorenbrood;1 el citroensap|Rooster het brood licht.
15|Boterham met erwtenpuree en radijs|200 g diepvrieserwten;6 radijzen;4 blaadjes munt|Kook de erwten gaar en giet af. Prak met munt en citroensap, verdeel op het brood en beleg met radijsplakjes.
8|Wittebonenspread met tomaat|200 g gekookte witte bonen;2 tomaten;1 el olijfolie|Pureer de bonen met olie en citroen. Besmeer het brood en beleg met tomatenplakken.
8|Brood met bietencrème en feta|180 g gekookte bieten;60 g roomkaas;60 g feta|Pureer de biet met roomkaas en citroensap. Bestrijk het brood en strooi de verkruimelde feta erover.
8|Brood met kikkererwten en komkommer|200 g gekookte kikkererwten;½ komkommer;2 el yoghurt|Prak de kikkererwten grof met citroen en yoghurt. Smeer op het brood en verdeel de komkommerplakjes erover.

#180 g spaghetti;1 el olijfolie|Kook de spaghetti volgens de verpakking. Bewaar wat kookwater en giet af.|Schep de spaghetti erdoor en voeg zo nodig een scheutje kookwater toe.
15|Spaghetti met knoflook en peterselie|3 tenen knoflook;6 takjes peterselie;1 snuf chilivlokken|Verwarm dunne knoflookplakjes en chili 2 minuten zacht in olie. Roer van het vuur af de gehakte peterselie erdoor.
18|Citroenspaghetti met doperwten|180 g diepvrieserwten;1 citroen;40 g Parmezaanse kaas|Kook de erwten gaar en giet af. Meng met olie, geraspte citroenschil, een scheut citroensap en fijn geraspte kaas.
20|Spaghetti met champignonroom|300 g champignons;100 ml room;1 tl tijm|Bak de champignonplakjes 7 minuten in olie. Voeg room en tijm toe en laat 3 minuten inkoken.
25|Spaghetti met linzenragout|200 g gekookte linzen;300 g tomatenblokjes;1 ui;1 tl oregano|Fruit de gesnipperde ui in olie. Voeg linzen, tomaat en oregano toe en laat 12 minuten pruttelen.

#180 g penne;1 el olijfolie|Kook de penne beetgaar volgens de verpakking en giet af.|Meng de penne met de groenten en warm nog even door.
20|Penne met broccoli en roomkaas|300 g broccoli;100 g roomkaas;1 teen knoflook|Kook de broccoliroosjes 6 minuten. Fruit gehakte knoflook in olie en prak er de uitgelekte broccoli met roomkaas door.
25|Penne met paprikacrème|2 rode paprika’s;1 ui;80 ml room|Snijd ui en paprika fijn en bak 12 minuten in olie tot ze zacht zijn. Pureer met room tot een gladde saus.
30|Penne met aubergine en basilicum|1 aubergine;300 g tomatenblokjes;8 blaadjes basilicum|Bak kleine aubergineblokjes in olie 10 minuten. Voeg de tomaten toe en stoof nog 10 minuten tot de aubergine zacht is. Scheur de basilicum erover.
20|Penne met groene asperges|300 g groene asperges;1 teen knoflook;1 el citroensap|Verwijder de harde uiteinden. Bak de asperges in stukjes in olie 7 minuten en voeg op het laatst gehakte knoflook en citroensap toe.

#160 g orzo;1 el olijfolie|Kook de orzo volgens de verpakking en giet af.|Roer de warme orzo erdoor.
18|Orzo met romige tomatensaus|250 g passata;60 ml room;1 ui|Fruit de gesnipperde ui in olie. Laat de passata 8 minuten inkoken en voeg de room toe.
15|Citroenorzo met spinazie|250 g spinazie;½ citroen;40 g geraspte kaas|Laat de spinazie in olie slinken. Meng met geraspte citroenschil, citroensap en kaas.
25|Orzo met pompoen en salie|300 g pompoenblokjes;6 blaadjes salie;80 ml water|Bak de pompoen en salie 5 minuten in olie. Voeg water toe en stoof afgedekt in 12 minuten gaar.
16|Orzo met erwtjes en feta|160 g diepvrieserwten;100 g feta;6 blaadjes munt|Kook de erwten gaar en giet af. Schep om met olie, verkruimelde feta en fijngesneden munt.

#400 g naturel aardappelgnocchi;1 el olijfolie|Kook de gnocchi volgens de verpakking en laat goed uitlekken.
20|Gnocchi met tomaat en mozzarella|250 g cherrytomaten;125 g mozzarella;1 teen knoflook|Bak gehalveerde tomaatjes en gehakte knoflook in olie 6 minuten. Schep de gnocchi en gescheurde mozzarella erdoor en laat de kaas smelten.
20|Gebakken gnocchi met courgette|1 courgette;1 tl paprikapoeder|Bak de gnocchi 5 minuten in olie krokant. Bak kleine courgetteblokjes en paprikapoeder nog 6 minuten mee.
15|Gnocchi met spinazie en ricotta|250 g spinazie;150 g ricotta;1 el citroensap|Laat spinazie in olie slinken en giet overtollig vocht af. Roer ricotta, citroensap en gnocchi erdoor en warm door.
20|Gnocchi met tijm en paddenstoelen|300 g champignons;1 tl tijm;1 sjalot|Fruit de sjalot in olie. Bak de champignons in plakjes met tijm goudbruin en bak de gnocchi nog 4 minuten mee.

#160 g risottorijst;1 ui;2 el olijfolie;650 ml heet water;40 g Parmezaanse kaas;1 snuf zout|Fruit de gesnipperde ui met zout in de helft van de olie. Bak de rijst 2 minuten mee. Voeg al roerend steeds wat heet water toe tot de rijst in circa 20 minuten gaar is.|Roer de geraspte kaas erdoor en laat afgedekt 2 minuten rusten.
40|Paddenstoelenrisotto|300 g kastanjechampignons;1 tl tijm|Bak de champignons in plakjes met de tijm in de resterende olie goudbruin. Meng door de rijst.
45|Risotto met pompoen|300 g pompoenblokjes;4 blaadjes salie|Bak kleine pompoenblokjes met salie in de resterende olie op laag vuur in 15 minuten zacht. Prak de helft en meng alles met de rijst.
35|Rodebietenrisotto|250 g gekookte bieten;1 el citroensap|Rasp de bieten grof en verwarm in de resterende olie. Meng met het citroensap door de rijst.
40|Tomatenrisotto met basilicum|300 g cherrytomaten;10 blaadjes basilicum|Bak gehalveerde tomaten zacht in de resterende olie tot ze uit elkaar vallen. Meng met gescheurde basilicum door de rijst.

#150 g langkorrelrijst;1 el olie;1 el sojasaus|Kook de rijst volgens de verpakking. Giet af en laat kort uitdampen.|Voeg rijst en sojasaus toe en roerbak nog 3 minuten op hoog vuur.
25|Gebakken rijst met ei en wortel|2 eieren;1 wortel;100 g diepvrieserwten|Roerbak geraspte wortel en erwten in olie tot gaar. Schuif opzij en roerbak de geklutste eieren tot ze volledig gestold zijn.
22|Ananasrijst met paprika|180 g ananasblokjes;1 rode paprika;2 bosuitjes|Roerbak de paprika in reepjes 5 minuten in olie. Bak de ananas en bosuiringetjes kort mee.
30|Gebakken rijst met broccoli en tofu|200 g naturel tofu;250 g broccoli;1 cm gember|Kook kleine broccoliroosjes 4 minuten en laat uitlekken. Bak tofublokjes in olie gaar en krokant. Voeg broccoli en geraspte gember toe.
25|Champignonrijst met bosui|250 g champignons;3 bosuitjes;1 teen knoflook|Bak de champignonplakjes bruin in de olie. Voeg de fijngesneden bosui en knoflook toe en bak 1 minuut mee.

#150 g rijst;1 el limoensap|Bereid de rijst volgens de verpakking en meng met limoensap. Verdeel over kommen.
20|Rijstbowl met zwarte bonen|200 g gekookte zwarte bonen;1 avocado;1 tomaat;1 tl komijn|Warm de bonen met komijn op. Schep met stukjes tomaat en plakjes avocado op de rijst.
30|Rijstbowl met zoete aardappel|300 g zoete aardappel;150 g spinazie;1 el olie|Bak kleine zoeteaardappelblokjes afgedekt in olie in 15 minuten gaar. Laat de spinazie meeslinken en verdeel over de rijst.
22|Rijstbowl met tofu en komkommer|200 g naturel tofu;½ komkommer;1 el sojasaus;1 el olie|Bak de tofu in blokjes in olie gaar en bruin. Blus af met sojasaus en serveer met komkommerlinten op de rijst.
20|Rijstbowl met biet en feta|250 g gekookte bieten;100 g feta;40 g veldsla|Snijd de bieten in blokjes en verkruimel de feta. Verdeel met de veldsla over de rijst.

#160 g rijstnoedels;1 el olie;2 el sojasaus|Bereid de noedels volgens de verpakking en giet af.|Roerbak de noedels en sojasaus 2 minuten met de groenten.
20|Noedels met spitskool en wortel|250 g spitskool;2 wortels;1 cm gember|Snijd de kool en wortel in dunne reepjes. Wok met geraspte gember in de olie in 7 minuten beetgaar.
20|Paprikanoedels met tofu|200 g naturel tofu;2 rode paprika’s|Bak de tofublokjes in olie krokant en gaar. Voeg de paprikarepen toe en bak 5 minuten mee.
18|Broccolinoedels met limoen|300 g broccoli;1 teen knoflook;½ limoen|Kook de roosjes 4 minuten en giet af. Wok kort met knoflook in olie en knijp de limoen erboven uit.
18|Noedels met paksoi en champignons|1 paksoi;200 g champignons|Snijd de paksoi en houd blad en stelen apart. Wok de champignonplakken en de stelen 6 minuten in olie. Voeg het blad toe en laat slinken.

#300 g gekookte kikkererwten;1 ui;1 el olijfolie;1 tl komijn|Fruit de gesnipperde ui met komijn in olie. Spoel de kikkererwten en laat uitlekken.
25|Kikkererwten in kruidige tomatensaus|400 g tomatenblokjes;1 teen knoflook;1 tl paprikapoeder|Bak de gehakte knoflook en paprika kort mee. Voeg tomaten en kikkererwten toe en stoof 15 minuten.
20|Kikkererwten met spinazie en citroen|300 g spinazie;½ citroen;100 ml water|Stoof de kikkererwten 8 minuten in het water met de ui. Voeg de spinazie in delen toe en laat slinken. Knijp de citroen erboven uit.
30|Pompoenstoof met kikkererwten|350 g pompoenblokjes;200 ml water;½ tl kaneel|Roer de pompoen en kaneel door de ui. Voeg het water toe en stoof 15 minuten. Laat de kikkererwten nog 5 minuten meepruttelen.
35|Auberginestoof met kikkererwten|1 aubergine;1 rode paprika;250 g passata|Bak blokjes aubergine en paprika 8 minuten mee. Voeg passata en kikkererwten toe en stoof afgedekt 18 minuten tot de groenten zacht zijn.

#1 ui;1 el olijfolie;1 teen knoflook|Fruit de gesnipperde ui en fijngehakte knoflook in de olie.
25|Groene linzen met wortel|300 g gekookte groene linzen;3 wortels;1 tl tijm;150 ml water|Stoof dunne wortelschijfjes met tijm en water 14 minuten. Voeg de linzen toe en warm 5 minuten door.
35|Rode linzen met zoete aardappel|140 g rode linzen;300 g zoete aardappel;550 ml water;1 tl komijn|Voeg de geschilde aardappelblokjes, afgespoelde linzen, komijn en water toe. Laat 25 minuten zacht koken tot alles gaar is en roer regelmatig.
25|Linzen met prei en champignons|300 g gekookte linzen;1 prei;200 g champignons;60 ml room|Bak de gewassen preiringen en champignonplakjes 10 minuten mee. Voeg de linzen en room toe en laat 5 minuten indikken.
35|Linzenpot met boerenkool|250 g gekookte linzen;300 g aardappelen;150 g boerenkool;300 ml water|Laat de geschilde aardappelblokjes en fijngesneden boerenkool met het water 20 minuten stoven. Roer de linzen erdoor en warm goed door.

#1 el olijfolie;1 ui|Fruit de gesnipperde ui 4 minuten in de olie.
22|Witte bonen in tomatensaus|350 g gekookte witte bonen;300 g tomatenblokjes;1 tl oregano|Voeg de afgespoelde bonen, tomaten en oregano toe. Laat 15 minuten sudderen zonder deksel.
25|Romige witte bonen met salie|350 g gekookte witte bonen;1 prei;6 blaadjes salie;100 ml room|Bak de gewassen preiringen met fijngehakte salie 8 minuten mee. Voeg de bonen en room toe en laat 6 minuten pruttelen.
25|Chili met kidneybonen en maïs|300 g gekookte kidneybonen;150 g gekookte maïs;300 g passata;½ tl chilipoeder|Spoel de bonen en laat met maïs, chili en passata 15 minuten zacht koken. Roer af en toe.
28|Zwartebonenstoof met paprika|350 g gekookte zwarte bonen;2 paprika’s;1 tl gerookt paprikapoeder;150 ml water|Bak de paprikablokjes en het paprikapoeder 6 minuten mee. Stoof met de bonen en water nog 12 minuten. Prak een deel voor een dikkere saus.

#1 ui;1 el olijfolie;1 teen knoflook|Snipper de ui en hak de knoflook fijn. Fruit samen 3 minuten in olie in een stoofpan.
40|Ratatouille|1 courgette;1 aubergine;1 paprika;400 g tomatenblokjes;1 tl tijm|Snijd de groenten in gelijkmatige blokjes. Bak de aubergine en paprika 7 minuten mee. Voeg de overige ingrediënten toe en stoof 22 minuten tot alles zacht is.
35|Bloemkool-aardappelstoof|350 g aardappelen;300 g bloemkool;1 tl kurkuma;300 ml water|Snijd de aardappelen in kleine stukken. Laat met het water en de kurkuma 10 minuten koken. Voeg de roosjes toe en stoof nog 12 minuten tot gaar.
35|Wortelstoof met abrikozen|400 g wortels;80 g gedroogde abrikozen;1 tl komijn;250 ml water;150 g gekookte kikkererwten|Snijd wortels in plakken en abrikozen in repen. Voeg toe met komijn en water, stoof 20 minuten en warm de kikkererwten 5 minuten mee.
35|Aardappelen met tomaat en doperwten|400 g aardappelen;250 g tomatenblokjes;200 g diepvrieserwten;150 ml water|Kook de aardappelblokjes 16 minuten met water en tomaat. Laat de erwten nog 8 minuten meekoken tot alles gaar is.

#500 g kruimige aardappelen;80 ml melk;15 g boter|Schil de aardappelen en snijd in gelijke stukken. Kook in 20 minuten gaar en giet af. Stamp met warme melk en boter.
35|Boerenkoolstamppot|300 g gesneden boerenkool;1 snuf peper|Kook de boerenkool in een aparte pan in 20 minuten gaar. Giet af, schep door de puree en breng op smaak met peper.
35|Hutspot met gekaramelliseerde ui|300 g wortels;2 uien;1 el olie|Kook wortelschijfjes in 15 minuten gaar. Bak de uiringen langzaam bruin in de olie. Stamp de uitgelekte wortels en ui door de puree.
25|Stamppot rauwe andijvie|250 g andijvie;80 g oude kaas|Was en snijd de andijvie fijn. Schep met de geraspte kaas door de hete puree en serveer direct.
30|Bietenstamppot met appel|300 g gekookte bieten;1 appel;1 el appelazijn|Rasp de bieten en verwarm ze met de azijn. Verwijder het klokhuis en stamp de appel in blokjes met de bieten door de puree.

#500 g aardappelen;100 ml room|Verwarm de oven voor op 200 °C. Snijd geschilde aardappelen in dunne schijfjes. Kook ze 8 minuten voor en giet af.|Schenk de room erover en bak ongeveer 25 minuten in de oven tot de aardappelen gaar en goudbruin zijn.
45|Aardappelgratin met prei|1 prei;80 g geraspte kaas;1 el boter|Bak gewassen preiringen in boter zacht. Leg met de aardappelen in laagjes in een ovenschaal en verdeel de kaas erover.
45|Italiaanse aardappelschotel|3 tomaten;125 g mozzarella;1 tl oregano|Snijd de tomaten en mozzarella in plakken. Leg afwisselend met de aardappel in een ovenschaal en bestrooi met oregano.
45|Broccoli-kaasgratin|250 g broccoli;80 g geraspte kaas|Kook kleine broccoliroosjes 4 minuten en laat ze uitlekken. Meng met de aardappelen in een ovenschaal en strooi de kaas erover.
45|Spinaziegratin met feta|300 g spinazie;100 g feta|Laat de spinazie in een hete pan slinken en uitlekken. Wissel laagjes spinazie en aardappel af in een ovenschaal. Verkruimel de feta erover.

#2 el olijfolie;1 snuf zout|Verwarm de oven voor op 210 °C. Bekleed een bakplaat met bakpapier.
45|Ovenkrieltjes met rozemarijn|600 g krieltjes;2 rode uien;2 takjes rozemarijn|Halveer de krieltjes en snijd de uien in parten. Meng met olie, zout en rozemarijnnaaldjes. Rooster 35 minuten en keer halverwege.
35|Groenteplaat met kikkererwten|250 g gekookte kikkererwten;1 courgette;1 paprika;2 wortels;1 tl komijn|Droog de kikkererwten. Snijd de groenten in blokjes en de wortel in dunne plakjes. Meng alles met komijn, olie en zout en rooster 25 minuten.
40|Ovenpompoen met rode ui en feta|500 g pompoen;2 rode uien;120 g feta|Snijd de pompoen en ui in parten. Meng met zout en olie en rooster 25 minuten. Strooi de feta erover en bak nog 5 minuten.
35|Bloemkool met paprikayoghurt|600 g bloemkool;2 tl paprikapoeder;150 g yoghurt;1 el citroensap|Meng kleine roosjes met olie, zout en de helft van het paprikapoeder. Rooster 25 minuten. Serveer met de yoghurt gemengd met citroen en de rest van het paprikapoeder.

#2 eieren;50 g bloem;2 el olie;1 snuf zout|Klop de eieren met bloem en zout tot een dik beslag.|Verhit de olie in een pan. Vorm kleine dunne koekjes en bak op matig vuur ongeveer 5 minuten per kant tot de binnenkant gaar is.
30|Aardappelkoekjes met bieslook|350 g aardappelen;10 sprieten bieslook|Rasp de geschilde aardappelen fijn en knijp stevig uit in een schone doek. Meng met fijngeknipte bieslook door het beslag.
25|Courgettekoekjes met yoghurt|1 courgette;100 g yoghurt;4 takjes dille|Rasp de courgette en knijp het vocht eruit. Schep door het beslag. Meng de yoghurt met dille en zet apart als dip.
25|Wortelkoekjes met komijn|300 g wortels;1 tl komijn;1 bosui|Rasp de wortels fijn. Meng met de komijn en fijngesneden bosui door het beslag.
22|Krokante maïskoekjes|300 g gekookte maïs;½ tl paprikapoeder|Laat de maïs goed uitlekken en prak de helft grof. Roer alle maïs en paprikapoeder door het beslag.

#1 el olijfolie;1 ui|Verwarm de oven voor op 200 °C. Fruit de gesnipperde ui in de olie.
45|Courgettebootjes met tomatenrijst|2 courgettes;120 g rijst;200 g tomatenblokjes;50 g geraspte kaas|Kook de rijst volgens de verpakking. Halveer de courgettes en hol uit. Bak het vruchtvlees 5 minuten met de ui en tomaten. Meng met de rijst, vul de courgettes en bestrooi met kaas. Bak 25 minuten.
55|Gevulde aubergine met linzen|2 aubergines;250 g gekookte linzen;2 tomaten;1 tl komijn|Halveer de aubergines, kerf het vruchtvlees in en bak 25 minuten in de oven. Schep het zachte vruchtvlees eruit en bak met ui, tomatenblokjes, komijn en linzen. Vul de helften en bak nog 15 minuten.
35|Vleestomaten met couscous|4 vleestomaten;120 g couscous;80 g feta;5 takjes peterselie|Bereid de couscous volgens de verpakking. Hol de tomaten uit. Roer het vruchtvlees met de ui, feta en gehakte peterselie door de couscous. Vul de tomaten en bak 20 minuten.
30|Portobello met spinazie en kaas|4 portobello’s;250 g spinazie;80 g geraspte kaas|Verwijder de stelen en hak ze fijn. Bak met de ui en spinazie tot het vocht verdampt is. Vul de hoeden, strooi er kaas over en bak 18 minuten.

#2 dunne naturel pizzabodems;150 g passata|Verwarm de oven voor volgens de verpakking en bestrijk de bodems met de passata.|Bak de pizza’s volgens de aanwijzingen op de verpakking tot de bodem gaar en knapperig is.
25|Pizza margherita|150 g mozzarella;10 blaadjes basilicum|Laat de mozzarella uitlekken, scheur in stukken en verdeel over de saus. Bewaar de basilicum om na het bakken over de pizza te strooien.
30|Pizza funghi|200 g champignons;125 g mozzarella;1 tl oregano|Bak de champignonplakjes in een droge pan tot ze slinken. Verdeel met plakjes mozzarella en oregano over de bodems.
35|Pizza met gegrilde groenten|1 courgette;1 rode paprika;125 g mozzarella;1 el olijfolie|Snijd de groenten in dunne plakken en gril kort met olie. Beleg de pizza’s met groenten en mozzarella.
30|Pizza spinazie en feta|250 g spinazie;100 g feta;1 teen knoflook|Laat de spinazie met geperste knoflook in een pan slinken. Knijp uit en verdeel met de verkruimelde feta over de bodems.

#4 naturel tortilla’s|Leg de tortilla’s op een werkblad.|Klap dubbel en bak zonder olie op middelhoog vuur ongeveer 3 minuten per kant tot de kaas gesmolten is. Snijd in punten.
15|Quesadilla met zwarte bonen|200 g gekookte zwarte bonen;100 g geraspte kaas;1 tl komijn|Prak de bonen met komijn en verdeel over de helft van iedere tortilla. Strooi de kaas erover.
15|Quesadilla met maïs en paprika|150 g gekookte maïs;1 rode paprika;100 g cheddar|Snijd de paprika in kleine blokjes. Beleg de helft van elke tortilla met paprika, uitgelekte maïs en geraspte cheddar.
20|Quesadilla met spinazie en mozzarella|250 g spinazie;150 g mozzarella|Bak de spinazie tot hij slinkt en laat goed uitlekken. Beleg een helft van elke tortilla met spinazie en gescheurde mozzarella.
20|Quesadilla met champignons|250 g champignons;100 g cheddar;1 bosui|Bak de champignons in dunne plakken droog en bruin. Verdeel met bosuiringetjes en geraspte cheddar over de helft van elke tortilla.

#4 eieren;1 el olijfolie|Zet een ruime koekenpan met de olie op middelhoog vuur.|Laat met het deksel op de pan op laag vuur garen tot het eiwit en de dooier volledig gestold zijn.
30|Shakshuka met paprika|400 g tomatenblokjes;1 rode paprika;1 ui;1 tl komijn|Fruit de ui en paprika in blokjes met komijn 6 minuten. Laat de tomaten 10 minuten inkoken. Maak kuiltjes in de saus en breek in elk een ei.
20|Eieren in spinazienestjes|350 g spinazie;1 teen knoflook;60 g feta|Bak de spinazie met gehakte knoflook tot het vocht verdampt is. Maak nestjes in de spinazie en breek de eieren erin. Verkruimel de feta rondom.
25|Eierpan met prei en kaas|2 preien;80 g geraspte kaas|Bak de goed gewassen preiringen 10 minuten zacht. Maak kuiltjes en breek de eieren erin. Strooi er kaas over.
25|Paprikabakjes met ei|2 grote paprika’s;60 g geraspte kaas;4 sprieten bieslook|Halveer de paprika’s in de lengte, verwijder de zaadlijsten en bak 6 minuten op de snijkant. Keer om, verdeel kaas en eieren over de holtes en voeg bieslook toe.

#|Was het fruit.
8|Appelpartjes met kaneeldip|2 appels;100 g yoghurt;½ tl kaneel;1 tl honing|Meng de yoghurt met kaneel en honing. Snijd de appels zonder klokhuis in parten en serveer met de dip.
10|Ananas-muntspiesjes|250 g verse ananas;10 blaadjes munt;½ limoen|Snijd de ananas in blokjes en rijg met munt aan prikkers. Besprenkel met limoensap.
8|Fruitspiesjes met banaan en aardbei|1 banaan;150 g aardbeien;1 tl citroensap|Snijd de gepelde banaan in dikke plakjes en besprenkel met citroensap. Verwijder de kroontjes en rijg afwisselend aardbei en banaan aan prikkers.
6|Sinaasappel met kaneel|2 sinaasappels;½ tl kaneel;1 tl honing|Schil de sinaasappels en snijd in ronde plakken. Leg dakpansgewijs op een bord en verdeel honing en kaneel erover.

#1 el limoensap|Was het fruit en zet een schaal klaar.|Schep om met het limoensap en serveer koel.
8|Watermeloen-aardbeiensalade|300 g watermeloen;150 g aardbeien|Snijd het vruchtvlees van de meloen in driehoekjes. Verwijder de kroontjes en halveer de aardbeien.
10|Tropische ananas-mangosalade|200 g ananas;1 mango|Schil en ontpit de mango. Verwijder de harde kern van de ananas en snijd beide vruchten in blokjes.
7|Bessensalade met munt|100 g frambozen;100 g blauwe bessen;100 g aardbeien;6 blaadjes munt|Halveer de aardbeien en meng voorzichtig met de bessen en frambozen. Scheur de munt erboven.
10|Fruitsalade met druiven en kiwi|150 g druiven;2 kiwi’s;1 appel|Halveer de druiven, schil en snijd de kiwi’s en snijd de appel zonder klokhuis in blokjes.

#|Zet ijsvormpjes met stokjes klaar.|Verdeel over de vormpjes en steek de stokjes erin. Laat minstens 6 uur in de vriezer volledig bevriezen.
370|Kiwi-druivenijsjes|2 kiwi’s;200 g groene druiven;1 el limoensap|Schil de kiwi en bewaar enkele plakjes voor de zijkant van de vormpjes. Pureer de rest met gewassen pitloze druiven en limoensap.
370|Aardbeien-yoghurtijsjes|200 g aardbeien;150 g yoghurt;1 el honing|Was de aardbeien en verwijder de kroontjes. Pureer met honing en roer losjes door de yoghurt voor een marmereffect.
370|Mango-sinaasappelijsjes|200 g mangoblokjes;2 sinaasappels|Pers de sinaasappels uit. Pureer de mango met het sap en laat een paar kleine stukjes heel.
370|Bosbessen-yoghurtijsjes|150 g blauwe bessen;200 g yoghurt;1 tl citroenrasp|Prak de gewassen bessen grof. Meng de yoghurt met de rasp en schep de bessen erdoor.

#|Gebruik een krachtige blender die geschikt is voor bevroren fruit.|Mix in korte pulsen tot een romige massa. Schep in schaaltjes en serveer meteen.
8|Banaan-cacao-ijs|250 g bevroren banaanplakjes;1 el cacao;3 el melk|Laat de banaan 5 minuten zachter worden. Roer de cacao door de melk en voeg bij de banaan.
8|Aardbeienijs met kwark|250 g bevroren aardbeien;100 g kwark;1 el honing|Laat de aardbeien 5 minuten zachter worden. Voeg de kwark en honing toe.
8|Perzikijs met yoghurt|250 g bevroren perzikstukjes;120 g yoghurt;1 tl citroensap|Laat de perzik 5 minuten zachter worden. Roer het sap door de yoghurt en voeg toe.
8|Paars bessen-bananenijs|150 g bevroren blauwe bessen;1 banaan;2 el yoghurt|Pel de banaan en breek in stukken. Voeg de yoghurt toe en daarna de licht ontdooide bessen.

#1 el citroensap|Zet een kom voor de dip klaar.
10|Wortel met kikkererwtendip|2 wortels;150 g gekookte kikkererwten;1 el olie;2 el water;½ tl komijn|Pureer de kikkererwten met olie, water, komijn en citroensap. Schil de wortels en snijd in repen om te dippen.
10|Paprikarepen met wittebonendip|2 paprika’s;180 g gekookte witte bonen;1 el olijfolie;1 teen knoflook|Pureer de bonen met citroen, olie en geperste knoflook. Verwijder de zaadlijsten en snijd de paprika’s in repen.
12|Pita met roze bietendip|2 naturel pitabroodjes;150 g gekookte bieten;80 g yoghurt|Pureer de bieten met citroensap en yoghurt. Bak de pita’s volgens de verpakking en snijd in driehoekjes.
8|Radijs met kruidenkaasdip|12 radijzen;150 g hüttenkäse;6 sprieten bieslook;3 takjes peterselie|Meng de kaas met citroensap en gehakte kruiden. Was en halveer de radijzen en serveer met de dip.

#60 g pofmaïs;1 el zonnebloemolie|Verhit de olie met de pofmaïs in een ruime pan met deksel. Schud de gesloten pan af en toe op middelhoog vuur. Haal de pan van het vuur als er enkele seconden tussen de plofjes zitten en wacht tot het poffen stopt.
10|Popcorn met gerookte paprika|1 tl gerookt paprikapoeder;1 snuf zout|Meng paprikapoeder en zout. Strooi op de warme popcorn en schud om.
10|Kaneelpopcorn|1 tl kaneel;2 tl poedersuiker|Meng de kaneel met poedersuiker. Zeef het mengsel boven de warme popcorn en schep om.
10|Parmezaanpopcorn|25 g Parmezaanse kaas;1 snuf peper|Rasp de kaas zeer fijn. Schep direct met een snuf peper door de nog warme popcorn.
10|Popcorn met oregano|1 tl gedroogde oregano;1 snuf zout;1 tl olijfolie|Wrijf de oregano fijn. Sprenkel de olijfolie over de popcorn en hussel met oregano en zout.

#90 g havermout|Verwarm de oven voor op 180 °C en bekleed een bakplaat met bakpapier.|Maak platte hoopjes op de plaat. Bak in 18 tot 22 minuten stevig en laat op een rooster afkoelen.
30|Zachte banaan-haverkoekjes|2 rijpe bananen;½ tl kaneel|Prak de gepelde bananen glad. Meng met de kaneel en havermout en laat 5 minuten wellen.
35|Appel-rozijnenkoekjes|1 appel;30 g rozijnen;1 ei|Rasp de appel zonder klokhuis. Klop het ei los en roer met de rozijnen, appel en haver tot een kleverig mengsel.
30|Cacao-haverkoekjes|2 rijpe bananen;1 el cacao|Prak de bananen met de cacao. Kneed de haver erdoor en laat het mengsel 5 minuten rusten.
35|Haverkoekjes met abrikozen|60 g gedroogde abrikozen;1 banaan;1 el honing|Snijd de abrikozen heel fijn. Meng met de geprakte banaan, honing en havermout.

#|Was de groenten en dep droog.
8|Tomaat-mozzarellaspiesjes|12 cherrytomaten;12 bolletjes mozzarella;12 blaadjes basilicum|Laat de mozzarella uitlekken. Rijg om en om met tomaatjes en gevouwen basilicumblaadjes aan prikkers.
8|Komkommerhapjes met dille|1 komkommer;100 g roomkaas;4 takjes dille|Snijd de komkommer in dikke plakken. Roer de helft van de gehakte dille door de kaas en schep op de plakjes. Garneer met de rest.
10|Mini-paprika’s met ricotta|6 mini-paprika’s;150 g ricotta;5 takjes peterselie;1 tl citroenrasp|Halveer de paprika’s en verwijder de zaadjes. Roer peterselie en rasp door de ricotta en schep in de helften.
20|Courgetterolletjes met feta|1 courgette;100 g feta;2 el yoghurt;1 el olie|Schaaf lange linten van de courgette. Bestrijk met olie en gril 2 minuten per kant. Laat afkoelen, bestrijk met de feta geprakt met yoghurt en rol op.`.split('\n\n').flatMap((set,row)=>{
  const [basis,...varianten]=set.split('\n')
  const [common,start,end]=basis.slice(1).split('|')
  const group=row<8?'Ontbijt':row<20?'Lunch':row<40?'Avondeten':'Snack'
  return varianten.map(line=>{
    const [min,name,extra,method]=line.split('|')
    const items=[common,extra].filter(Boolean).join(';').replaceAll(';','\n')
    const steps=[start,method,end].filter(Boolean).join('\n')
    return {name,min:Number(min),items,steps,group}
  })
})
standaard.push(...kookboek)
