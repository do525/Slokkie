# Slokkie

13 spellen voor volwassenen in het Nederlands, Engels, Duits, Frans en Spaans. De webversie bevat alle vragen, spelregels en afbeeldingen. Kies een taal via de wereldbol. In een kamer volgt iedereen de taal van de spelleider.

## Uploaden naar GitHub

1. Maak op [GitHub](https://github.com/new) een lege repository met de naam `slokkie`. Kies **Private** als je de code en de vragen voor jezelf wilt houden.
2. Open de map `Slokkie-GitHub` op je computer. Gebruik bij een zip eerst **Alles uitpakken**.
3. Klik in de lege repository op **uploading an existing file**. Bij een bestaande repository kies je **Add file → Upload files**.
4. Selecteer in de geopende map alles met **Ctrl+A** en sleep de inhoud in het uploadvak. Laat de mappen `Slokkie` en `controle` intact. Kies **Commit changes**.

Na het [uploaden](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) staan `index.html`, `server.cjs`, `package.json` en de map `Slokkie` direct naast elkaar bovenaan in de repository.

## Spelen met QR-codes en kamers

Koppel de repository aan een webhost met **Docker** of **Node.js 24**. Start in de hoofdmap. Gebruik voor alle spelers het HTTPS-adres van de draaiende webdienst.

| Instelling | Waarde |
| --- | --- |
| Docker | Gebruik het meegeleverde `Dockerfile` |
| Node.js | Start met `node server.cjs` of `npm start` |
| Omgevingsvariabele `HOST` | `0.0.0.0` op de webhost |
| Omgevingsvariabele `PORT` | De poort van je webhost, standaard `8787` |
| Aantal instanties | 1 |

De webdienst serveert het spel en de kamers op hetzelfde adres. Laat `siteUrl` in `Slokkie/release-config.js` hiervoor leeg. Er zijn geen externe Node-pakketten nodig. Een herstart sluit de actieve kamers. Vul vóór publiek gebruik de uitgever en contactinformatie in en controleer de privacypagina.

Open de webdienst op de eerste telefoon. Kies **QR koppelen** en **Kamer aanmaken**. Scan de code met een tweede telefoon en controleer of beide spelers zichtbaar zijn.

## Spelen op één scherm

Open lokaal `Slokkie.html` of publiceer de hoofdmap via [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). De startpagina stuurt je door naar het spel. GitHub Pages levert statische bestanden. Voor QR-kamers gebruik je het adres van de Node.js-webdienst.

## Lokaal ontwikkelen

- Start op Windows met `START SLOKKIE.cmd` voor een spel op je eigen wifi. Zie [LEES MIJ](LEES%20MIJ.txt).
- Voer `node controle/api.cjs` uit om de kamerserver te testen.
- Voer na het wijzigen van spelbestanden `node offline.cjs` uit en neem de nieuwe `Slokkie/sw.js` mee in je volgende upload.

Deze repository bevat de webversie en de kamerserver. De projecten voor Android en iOS staan in het afzonderlijke broncodepakket.
