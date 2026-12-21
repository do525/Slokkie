# Vormgeving van Slokkie

Een stapel kaarten op de startpagina laat zien welke vragen en opdrachten je kunt verwachten. De voorbeeldkaarten, het logo en de illustraties zijn getekend met CSS en SVG. De negen spellen hebben elk een eigen kleur, afbeelding en naam. Het getekende biertje staat naast Slokkie en op de proostvakjes. Na het uitdelen van twee slokken klinken twee glazen tegen elkaar.

## Overgenomen uit Achtste versie

[Blub Bijt](docs/blub.js) gebruikt het model van de goudvis uit games-board.js, de besturing van de tanden en de klikbare SVG voor browsers zonder WebGL. Three.js r128 is lokaal meegeleverd met de [MIT-licentie](docs/assets/three-LICENSE.txt).

[Het drankbord](docs/board.js) heeft de oorspronkelijke route van normaalDrank. Op 13 en 26 staat de gevangenis. Blub Bijt staat op 10 en 35. Er zijn vier pijlen, negen vakjes om één slok uit te delen en negen om twee slokken uit te delen. De route, opdrachten en beurtwissels worden bij spelen op wifi op de server berekend.

## Lokaal meegeleverde onderdelen

- De lettertypen Anton en DM Sans vallen onder de SIL Open Font License. De licentieteksten staan in [docs/assets](docs/assets).
- De QR-code wordt lokaal berekend met [qrcode-generator 2.0.4](https://www.npmjs.com/package/qrcode-generator) van Kazuhiko Arase, beschikbaar onder de MIT-licentie.
