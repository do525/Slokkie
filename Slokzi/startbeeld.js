// Toon de eerste tekst en illustraties tegelijk, onafhankelijk van de speldata.
function showStartArtwork(logo, backgrounds) {
  const pending = [];
  if (document.fonts) pending.push(document.fonts.load('1000 1em Nunito'));
  if (logo?.decode) pending.push(logo.decode());
  for (const element of backgrounds) {
    if (!element) continue;
    const url = getComputedStyle(element).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
    if (!url) continue;
    const image = new Image();
    image.src = url[1];
    if (image.decode) pending.push(image.decode());
  }
  // Ook bij een haperende download moeten de knoppen bereikbaar blijven.
  const reveal = () => document.documentElement.classList.remove('loading-art');
  const fallback = setTimeout(reveal, 2500);
  Promise.allSettled(pending).then(() => {
    clearTimeout(fallback);
    reveal();
  });
}
document.documentElement.classList.add('loading-art');
