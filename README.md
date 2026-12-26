# Slokzi

13 spellen voor volwassenen in het Nederlands, Engels, Duits, Frans en Spaans. De webversie bevat alle vragen, spelregels en afbeeldingen. Kies een taal via de wereldbol. In een kamer volgt iedereen de taal van de spelleider.

## Spelen op GitHub Pages

Open de map `Slokzi-Pages` en kies **index.html**. Ook het bovenste bestand `index.html` in de GitHub-map is deze zelfstandige spelversie. Het bevat de afbeeldingen, lettertypen, vragen en spelcode. Gebruik bij een update hetzelfde bestand op dezelfde plaats.

1. Open je repository en kies **Add file → Upload files**.
2. Sleep alleen dat bestand naar de hoofdmap van de repository en kies **Commit changes**. De overige bestanden kunnen blijven staan.
3. Open na de publicatie het adres van je GitHub Pages-site. Op het paarse startscherm staan het Slokzi-logo en de taalkeuze. Ververs de pagina met **Ctrl+F5** als de oude versie nog zichtbaar is.
4. Kies **Kies een spel → QR koppelen**, geef een bijnaam op en kies **Kamer aanmaken**. Laat het scherm van de spelleider open. Andere spelers scannen de QR-code of kiezen **Meedoen met code** op dezelfde website. Sluit af met **Kamer verlaten**.

De HTTPS-versie op GitHub Pages gebruikt Google Firebase voor QR-kamers. De telefoons hebben internet nodig en mogen verschillende netwerken gebruiken. Bij het maken of betreden van een kamer laadt Slokzi de Firebase-webbibliotheek en meldt het de telefoon anoniem aan. Het spel op één scherm gebruikt geen Firebase.

De webconfiguratie in `Slokzi/firebase-config.js` is openbaar. Upload nooit een privésleutel, een serviceaccount of een beheerbestand. De spelleider controleert de zetten. Iedere telefoon ontvangt zijn eigen versleutelde spelweergave. Bij het sluiten of wegvallen van de spelleider wordt de kamer opgeruimd. Na herladen maakt de spelleider een nieuwe kamer.

## Uploaden met de kamerserver

1. Maak op [GitHub](https://github.com/new) een lege repository met de naam `slokzi`. Kies **Private** als je de code en de vragen voor jezelf wilt houden.
2. Open de map `Slokzi-GitHub` op je computer. Gebruik bij een zip eerst **Alles uitpakken**.
3. Klik in de lege repository op **uploading an existing file**. Bij een bestaande repository kies je **Add file → Upload files**.
4. Sleep de inhoud van de map naar het uploadvak. Laat de mappen `Slokzi` en `controle` intact. Controleer of je `Slokzi/index.html` en `controle/api.cjs` mét de mapnaam ziet. Kies dan **Commit changes**.

Na het [uploaden](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) staan `index.html`, `server.cjs`, `package.json` en de map `Slokzi` direct naast elkaar bovenaan in de repository.

## Optioneel een eigen Node-server gebruiken

Koppel de repository aan een webhost met **Docker** of **Node.js 24**. Start in de hoofdmap. Gebruik voor alle spelers het HTTPS-adres van de draaiende webdienst.

| Instelling | Waarde |
| --- | --- |
| Docker | Gebruik het meegeleverde `Dockerfile` |
| Node.js | Start met `node server.cjs` of `npm start` |
| Omgevingsvariabele `HOST` | `0.0.0.0` op de webhost |
| Omgevingsvariabele `PORT` | De poort van je webhost, standaard `8787` |
| Aantal instanties | 1 |

De webdienst serveert het spel en de kamers op hetzelfde adres. Laat `siteUrl` in `Slokzi/release-config.js` hiervoor leeg. Er zijn geen externe Node-pakketten nodig. Een herstart sluit de actieve kamers. Vul vóór publiek gebruik de uitgever en contactinformatie in en controleer de privacypagina.

Open de webdienst op de eerste telefoon. Kies **QR koppelen** en **Kamer aanmaken**. Scan de code met een tweede telefoon en controleer of beide spelers zichtbaar zijn.

## Spelen op één scherm

Open lokaal `Slokzi.html` of gebruik [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Als je een HTML-bestand rechtstreeks van schijf opent, zijn online kamers uitgeschakeld.

## Lokaal ontwikkelen

- Start op Windows met `START SLOKZI.cmd` voor een spel op je eigen wifi. Zie [LEES MIJ](LEES%20MIJ.txt).
- Voer `node controle/api.cjs` uit om de kamerserver te testen.
- Voer na het wijzigen van spelbestanden van de kamerserver `node offline.cjs` uit en neem de nieuwe `Slokzi/sw.js` mee in je volgende upload. De zelfstandige pagina bouw je vanuit het volledige broncodepakket met `node maak-pages.cjs`.

Deze repository bevat de webversie en de kamerserver. De projecten voor Android en iOS staan in het afzonderlijke broncodepakket.
