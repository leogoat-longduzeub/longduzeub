// Les personnages : figurines 3D faites avec source/objets-3d/personnages.py, images dans personnages/<rôle>.png (sans fond).
//   Dessins.role("undercover") -> texte SVG (100 x 100) autour de l'image
const Dessins = (() => {
  const ROLES_DESSINES = ["civil", "undercover", "blanc", "juge", "fantome", "vengeur", "mime", "amoureux", "bouffon"];
  const role = r => `<svg viewBox="0 0 100 100" aria-hidden="true"><image href="personnages/${ROLES_DESSINES.includes(r) ? r : "civil"}.png" width="100" height="100"/></svg>`;
  return { role };
})();
