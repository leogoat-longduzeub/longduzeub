// Les cartes : figurines 3D faites avec source/objets-3d/personnages.py, images dans cartes/<rôle>.jpg (400 x 520).
//   Dessins.role("loup") -> texte SVG autour de l'image ; Dessins.dos() -> dos de carte
const Dessins = (() => {
  const image = (href, l, h, plus = "") => `<svg class="dessin" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${href}" ${plus || `width="${l}" height="${h}"`}/></svg>`;
  const role = r => image(`cartes/${typeof ROLES !== "undefined" && ROLES[r] ? r : "villageois"}.jpg`, 200, 260);
  // Le dos : la photo du jeu, cadrée sur la tête de loup.
  const dos = () => image("../commun/photos/loup-garou.jpg", 200, 280, 'x="-8" y="-24" width="216" height="468"');
  const potion = (vie, vide) => `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M23 14h14v16l14 26c5 11-2 20-12 20H21C11 76 4 67 9 56l14-26Z" fill="${vie ? "#d8fff0" : "#ffe0ea"}" opacity=".3"/>${vide ? "" : `<path d="M15 45h30l6 11c5 11-2 20-12 20H21C11 76 4 67 9 56Z" fill="${vie ? "#45e08a" : "#e8365c"}"/><circle cx="24" cy="58" r="4" fill="#fff" opacity=".55"/><circle cx="36" cy="65" r="3" fill="#fff" opacity=".45"/><circle cx="34" cy="52" r="2" fill="#fff" opacity=".45"/>`}<path d="M17 58Q15 66 21 70" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="19" y="5" width="22" height="12" rx="4" fill="#9a6a3c"/></svg>`;
  return { role, dos, potion };
})();
