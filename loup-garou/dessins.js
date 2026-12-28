// Les cartes : figurines 3D faites avec source/objets-3d/personnages.py, images dans cartes/<rôle>.jpg (400 x 520).
//   Dessins.role("loup") -> texte SVG autour de l'image ; Dessins.dos() -> dos de carte
const Dessins = (() => {
  const image = (href, l, h, plus = "") => `<svg class="dessin" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><image href="${href}" ${plus || `width="${l}" height="${h}"`}/></svg>`;
  const role = r => image(`cartes/${typeof ROLES !== "undefined" && ROLES[r] ? r : "villageois"}.jpg`, 200, 260);
  // Le dos : la photo du jeu, cadrée sur la tête de loup.
  const dos = () => image("../commun/photos/loup-garou.jpg", 200, 280, 'x="-8" y="-24" width="216" height="468"');
  const potion = (vie, vide) => `<img src="cartes/potion-${vide ? "vide" : vie ? "vie" : "mort"}.png" alt="" width="96" height="96" draggable="false">`;
  return { role, dos, potion };
})();
