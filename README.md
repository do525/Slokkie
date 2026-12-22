# Slokkie!

Een Nederlands partyspel voor 2 tot 12 volwassenen. Kies een van de negen spellen of speel zes korte spellen door elkaar in Partymix. Je kunt altijd passen of met water of fris meedoen.

## Online met telefoons

Open de gepubliceerde Slokkie-site op een telefoon. Kies **Kamer maken**, vul een naam in en laat de andere spelers de QR-code scannen. Tik op de QR-code om hem te vergroten. Je kunt ook de link kopiëren of op een andere telefoon via **Meedoen** de zescijferige code invullen.

De telefoons mogen verschillende wifi- of mobiele verbindingen gebruiken. Een laptop is tijdens het spelen overbodig. De host houdt de pagina open op de voorgrond en kan in hetzelfde tabblad vernieuwen. Als de host de kamer verlaat, sluit die voor iedereen. Wie op één telefoon speelt, kan het toestel doorgeven.

## Publiceren op GitHub Pages

1. Pak de zip uit. Upload alleen [index.html](index.html) uit de **hoofdmap** naar de hoofdmap van je repository. Dit bestand bevat het hele spel, de afbeeldingen, lettertypen en de QR-codebibliotheek. De kleinere versie in de submap `docs` werkt alleen met de bijbehorende bestanden en mappen.
2. Bij een nieuwe installatie kies je onder **Settings → Pages** voor **Deploy from a branch**, **main** en **/(root)**. Klik op **Save**.
3. Open na de publicatie de HTTPS-link van [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). De QR-code gebruikt dezelfde link, inclusief de naam van de repository.

De site gebruikt voor online kamers de publieke Firebase-webconfiguratie van de achtste versie in [docs/firebase-config.js](docs/firebase-config.js). De Firebase-bibliotheken worden pas geladen als je een online kamer opent. Het spel gebruikt anonieme aanmelding en Realtime Database op het pad `rooms/slokkie-v1-<code>`. De bestaande toegangsregels voor `session`, `session/players` en `privateHands` worden gebruikt. De host verwerkt de spelregels. Iedere gast krijgt alleen de eigen spelweergave. Speel met mensen die je vertrouwt en gebruik bijnamen. De hosttelefoon verwerkt ook de antwoorden bij geheime keuzes. Een beheersleutel of serviceaccount hoort nooit in de webmap.

## Kies je spel

- **Bord van Issues** heeft een zwarte achtergrond en de opdracht boven het bord op je telefoon. Tik als je aan de beurt bent op een vakje, de ruimte ertussen of de gooiknop. Wie precies op 48 landt, wint. Tel een te hoge worp terug. Op 10 en 35 speelt iedereen Blub Bijt. De gebeten speler gaat twee vakjes terug. Op 13 en 26 sla je één beurt over. De gele vakjes met 1 of 2 laten je dat aantal slokken uitdelen. Bij pijlen bepaalt de spelerslijst wie links en rechts zit. Kijk bij **De vakjes** voor alle opdrachten.
- **Dilemma’s**, **18+ vragen**, **Truth or Dare** en **Nooit heb ik** hebben geen rondelimiet. Elke stapel bevat 80 kaarten en wordt opnieuw geschud zodra hij op is. Daarbij kan de laatste kaart niet direct terugkomen. De host kiest **Stoppen → Toon eindstand** om met behoud van de punten af te sluiten.
- Bij **Truth or Dare** kies je om de beurt een vraag of een opdracht. Beide stapels worden apart geschud. Je mag per beurt één keer wisselen, passen of je kaart afronden voor een punt.
- Bij **18+ vragen** kies je ja, nee of pas. De groep ziet aantallen per antwoord en een vervolgvraag. Je bepaalt zelf wat je wilt vertellen.
- Bij **Blub Bijt** heeft de vis tien tanden. Draai de vis door te slepen en tik om de beurt een tand in. Bij de verkeerde tand klapt de bek dicht en krijgen de andere spelers een punt. Gebruik met een toetsenbord de pijltjestoetsen en Enter.
- **Partymix** wisselt Wie van ons, Hoger of lager, Dilemma’s, 18+ vragen, Nooit heb ik en Quiztijd af. Voor Partymix, Wie van ons, Hoger of lager, Quiztijd en Blub Bijt blijft er keuze uit 6, 12 of 18 rondes.

## Tijdens het spel

- Bij de zes korte spellen kiest iedereen tegelijk op de eigen telefoon. Bij een gedeelde telefoon kiest iedereen om de beurt. De laatste keuze activeert de uitslag.
- Bij Hoger of lager en Quiztijd kun je kiezen voor dubbele punten. Het goede antwoord levert tweemaal de normale punten op. Fout kost één punt en passen blijft gratis.
- De host kan na een eerste antwoord de uitslag eerder tonen. Via de beker bekijk je de tussenstand. De host kan daar ook een speler verwijderen of het spel afbreken.
- In de slokkenstand mag één willekeurige winnaar van een korte ronde één slok weggeven of overslaan. Bij Nooit heb ik en 18+ vragen wordt geen slok uitgedeeld. Er is geen geldinzet.
- De kamer sluit bij de start voor nieuwe spelers. Na de eindstand kan de host iedereen weer naar de kamer brengen.

## Lokale alternatieven

Voor één telefoon kun je [docs/index.html](docs/index.html) rechtstreeks openen. Kies **Speel op één telefoon** en voeg de spelers toe.

Op een vertrouwd thuisnetwerk kun je ook zonder Firebase spelen. Start met Node.js 20 of hoger via **Start Slokkie.cmd** of `node server.js`. Open op een telefoon het wifi-adres uit de terminal en maak een kamer. Andere spelers scannen de QR-code op dezelfde wifi of vullen de vier cijfers in. Alleen bij deze lokale speelwijze moet de computer aanblijven. De server gebruikt lokaal HTTP en poort 3210. Bij langdurige inactiviteit van de host kan een andere speler host worden. Sluit de server na afloop met Ctrl+C.

## Ontwikkeling

De lokale server vereist geen pakketinstallatie. Kies eventueel een andere poort via de omgevingsvariabele `PORT`.

- Wijzig het spel in `docs`. Voer na iedere wijziging `node build-pages.cjs` uit om de zelfstandige `index.html` in de hoofdmap te vernieuwen.
- `node --test test/game.test.js test/party.test.js test/cards.test.js test/pages.test.js` controleert de stapels, spelregels, afgeschermde antwoorden, het kamerverkeer en het publicatiebestand.
- `node check-party.cjs` test de tien tanden met gesimuleerde aanrakingen, tikken op het bord, Truth or Dare en de synchronisatie tussen twee browsersessies.
- `node check-ui.cjs` speelt een partij met drie afzonderlijke browsersessies en een tweede met één gedeelde telefoon. Voor de browsertests moeten de lokale server op poort 3210, Chrome en Playwright beschikbaar zijn. Deze tests maken schermafbeeldingen.
- [Illustratie en lettertypen](ONTWERP.md)

