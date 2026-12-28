// Les images 3D du Fugitif : pouvoirs, camps, modes. Icones.html("radar", 40) donne une image de 40 pixels.
// Elles sont dans images/, calculées avec Blender (voir source/objets-3d/petits.py).
const Icones = (() => {
  const NOMS = ["fugitif", "chasseur", "brouilleur", "leurre", "radar", "bouclier", "scan", "drone", "piege", "masque", "blackout", "trousse", "caisse", "coeur", "piece", "poche", "capture", "code", "pouvoirs", "equipe", "trophee", "gel", "sardines", "bombe", "assassin", "meteore", "drapeau", "drapeau-f"];
  const html = (nom, taille = 32) => { if (nom === "drapeau-c") nom = "drapeau"; return NOMS.includes(nom) ? `<img class="ic" src="images/${nom}.png" width="${taille}" height="${taille}" alt="" draggable="false">` : ""; };
  return { html, noms: [...NOMS, "drapeau-c"] };
})();
