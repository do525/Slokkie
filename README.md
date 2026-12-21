# Slokkie!

Een Nederlands partyspel voor 2 tot 12 volwassenen. Kies een van de negen spellen of speel de zes korte spellen door elkaar in Partymix. Je kunt altijd passen of met water of fris meedoen.

## Op GitHub zetten

1. Upload de **inhoud** van deze map naar de hoofdmap van je repository. Laat de mappen **docs** en **test** intact. Pak een eventuele zip eerst uit.
2. Open **Settings → Pages**. Selecteer **Deploy from a branch**.
3. Kies de branch met je bestanden, bijvoorbeeld **main**, en kies **/docs**. Klik op **Save** en open de link die GitHub toont.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) serveert de statische versie voor één gedeelde telefoon. Alle negen spellen zijn daar speelbaar. Voor kamers met meerdere telefoons is ook de Node.js-server nodig.

## Samen spelen via wifi

Installeer Node.js 20 of hoger op de computer. Open een terminal in de projectmap en voer `node server.js` uit. Er zijn geen pakketten om te installeren. Open het getoonde adres op je computer of telefoon. Windows-gebruikers kunnen ook het startbestand hieronder gebruiken.

## Kies je spel

Tik op een spelkaart op de startpagina. Je kunt daarna een kamer maken of één telefoon doorgeven. In een bestaande kamer kan de host het spel kiezen onder **Spelinstellingen**.

- **Blub Bijt** heeft tien tanden. Draai de vis door te slepen en tik om de beurt een tand in. Bij de verkeerde tand klapt de bek dicht en krijgen de andere spelers een punt. De eerste speler wisselt iedere ronde. Met een toetsenbord kun je met de pijltjes een tand kiezen en met Enter bevestigen.
- **Bord van Issues** eindigt als iemand precies op vak 48 komt. Tel een te hoge worp terug. Op vak 10 en 35 speelt iedereen Blub Bijt. De gebeten speler gaat twee vakjes terug. Op vak 13 en 26 zit je één beurt in de gevangenis. Je komt daarna automatisch vrij. De gele vakjes met 1 of 2 laten je dat aantal slokken uitdelen. Bij de vier pijlvakjes bepaalt de spelerslijst wie links en rechts zit. Kijk bij **De vakjes** voor alle opdrachten.
- **18+ vragen** bevat 30 persoonlijke vragen over flirten, intimiteit en relaties. Kies ja, nee of pas. De groep ziet aantallen per antwoord en een vervolgvraag. Je bepaalt zelf wat je wilt vertellen.
- **Truth or Dare** heeft 30 vragen en 30 opdrachten. De speler die aan de beurt is kiest een kant en kan de kaart afronden of passen. Een voltooide kaart levert één punt op. Wisselen kan zolang er genoeg kaarten overblijven voor de rest van de partij.
- **Partymix** wisselt Wie van ons, Hoger of lager, Dilemma’s, 18+ vragen, Nooit heb ik en Quiztijd af. Deze spellen zijn ook afzonderlijk te spelen.

## Starten op Windows

1. Dubbelklik op **Start Slokkie.cmd**. De browser opent [Slokkie](http://localhost:3210/). Als de server al draait, wordt die opnieuw gebruikt.
2. Kies **Kamer maken** en vul je naam in. Je speelt zelf mee als host. De host kan ook op een telefoon spelen door eerst het wifi-adres uit het startvenster op die telefoon te openen.
3. Verbind de andere telefoons met dezelfde wifi. Laat iedereen de QR-code uit de kamer scannen. Tik op de QR-code om hem te vergroten. Je kunt ook de link kopiëren of op het getoonde wifi-adres **Meedoen** kiezen en de vier cijfers invullen.
4. Kies het spel en de speelwijze en druk op **Start het spel**. Het bord eindigt bij de finish. De andere spellen duren 6, 12 of 18 rondes. De kamer sluit bij de start voor nieuwe spelers. Na de eindstand kan de host iedereen weer naar de kamer brengen.
5. Laat de computer aan. Sluit het servervenster met Ctrl+C zodra je klaar bent. Kamers worden alleen in het geheugen bewaard en verdwijnen als de server stopt.

Voor **Speel op één telefoon** kun je ook rechtstreeks [docs/index.html](docs/index.html) openen. Vul elke naam in en tik op +. Geef de telefoon door volgens de aanwijzingen.

## Tijdens het spel

- Bij de zes korte spellen kiest iedereen tegelijk op de eigen telefoon. Bij een gedeelde telefoon kiest iedereen om de beurt. De laatste keuze activeert de uitslag.
- Bij Hoger of lager en Quiztijd kun je kiezen voor dubbele punten. Het goede antwoord levert tweemaal de normale punten op. Fout kost één punt en passen blijft gratis.
- De host kan na een eerste antwoord de uitslag eerder tonen. Via de beker bekijk je de tussenstand. De host kan daar ook een speler verwijderen of het spel afbreken.
- In de slokkenstand mag één willekeurige winnaar van een korte ronde één slok weggeven of overslaan. Bij Nooit heb ik en 18+ vragen wordt geen slok uitgedeeld. Op het drankbord geldt de tekst van het vakje. Er is geen geldinzet.
- De partij blijft in hetzelfde browsertabblad beschikbaar na vernieuwen. Als de host langer dan een minuut geen verbinding heeft, kan een andere actieve speler host worden.

## Verbinding

De webserver luistert op de IPv4-adressen van je computer op poort 3210. Gebruik een vertrouwd thuisnetwerk. De server gebruikt lokaal HTTP en is bedoeld voor groepen op dezelfde wifi. Alleen de gedeelde versie kan op GitHub Pages staan. Er zijn geen externe diensten nodig. Een gastnetwerk dat apparaten van elkaar afschermt of een firewall kan de koppeling blokkeren. Gebruik dan de gedeelde telefoon of een privénetwerk waarop apparaten elkaar kunnen bereiken. Het wifi-adres kan veranderen. De QR-code in de kamer gebruikt het huidige adres.

## Ontwikkeling

Met Node.js 20 of hoger kun je ook `node server.js` uitvoeren. Een pakketinstallatie is niet nodig. De poort is te kiezen via de omgevingsvariabele `PORT`.

- `node --test test/game.test.js test/party.test.js test/cards.test.js` controleert de rondes, spelregels, afgeschermde antwoorden en het kamerverkeer.
- `node check-party.cjs` test de tien tanden met gesimuleerde aanrakingen, de bordacties en de synchronisatie tussen twee browsersessies. Hiervoor gelden dezelfde vereisten als voor de volgende test.
- `node check-ui.cjs` speelt via Chrome een testpartij met drie afzonderlijke browsersessies en een tweede met één gedeelde telefoon. Hiervoor moeten de lokale server op poort 3210, Chrome en de Node-module Playwright beschikbaar zijn. Deze extra test maakt schermafbeeldingen.
- [Illustratie en lettertypen](ONTWERP.md)
