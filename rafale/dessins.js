// Dessins des « Mini-jeux en rafale », partagés par la TV et les téléphones. Vieux JavaScript (ES5) pour les TV anciennes.
// Les objets sont des images 3D (images/, calculées avec Blender, voir source/objets-3d/petits.py), posées dans un SVG de 100 sur 100.
var Dessins = (function () {
  "use strict";
  // Un autre jeu peut se servir de ces dessins : il pose avant IMAGES_RAFALE = "../rafale/images/" (voir tournoi/).
  var DOSSIER = typeof IMAGES_RAFALE === "string" ? IMAGES_RAFALE : "images/";
  function img(nom, x, y, l) { return '<image xlink:href="' + (nom.indexOf("/") < 0 ? DOSSIER + nom : nom) + '.png" x="' + (x || 0) + '" y="' + (y || 0) + '" width="' + (l || 100) + '" height="' + (l || 100) + '"/>'; }
  function svg(contenu, plus) { return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100" aria-hidden="true" ' + (plus || "") + ">" + contenu + "</svg>"; }

  // Les quatre couleurs ont chacune leur forme : on peut jouer sans bien distinguer les couleurs.
  var FORMES = ["rond", "carre", "triangle", "etoile"];
  var TONS4 = ["r", "b", "v", "j"], ENCRES = ["#ff5265", "#4d9dff", "#2fd68c", "#ffc93c"], MOTS = ["ROUGE", "BLEU", "VERT", "JAUNE"];
  function forme(i, ton) { return img(FORMES[i] + "-" + (ton || TONS4[i])); }

  function bete(i) { return img(["cochon", "poussin", "mouton"][i]); }
  // Vue de côté, tournée vers la droite, posée en bas de l'image. La couleur est une des douze teintes d'infos.js.
  function voiture(couleur) { return img("voiture-" + couleur.slice(1).toLowerCase(), 0, 13); }
  function coeur(plein) { return plein ? img("coeur") : '<g opacity=".18">' + img("coeur") + "</g>"; }
  function fantome() { return img("fantome"); }
  function a(x, y, e, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')">' + s + "</g>"; }
  var tuile = function (x, y, t, n) { return img("carre-" + t, x - 3, y - 3, 46) + '<text x="' + (x + 19) + '" y="' + (y + 30) + '" font-size="27" font-weight="800" text-anchor="middle" fill="#fff" font-family="Host Grotesk,Arial,sans-serif">' + n + "</text>"; };
  var ICONES = {
    feu: function () { return img("feu"); },
    martele: function () { return img("martele"); },
    suite: function () { return a(1, 1, .48, forme(0)) + a(51, 1, .48, forme(1)) + a(1, 51, .48, forme(2)) + a(51, 51, .48, forme(3)); },
    troupeau: function () { return a(38, 0, .6, bete(2)) + a(0, 14, .58, bete(0)) + a(38, 44, .56, bete(1)); },
    chrono: function () { return img("chrono"); },
    couleurs: function () { return '<rect x="5" y="20" width="90" height="60" rx="18" fill="#f3ece0"/><text x="50" y="61" font-size="30" font-weight="800" text-anchor="middle" fill="#2374e8" font-family="Host Grotesk,Arial,sans-serif">VERT</text>'; },
    intrus: function () { var s = "", i; for (i = 0; i < 9; i++) s += a(1 + i % 3 * 33, 1 + Math.floor(i / 3) * 33, .32, i === 5 ? forme(3) : forme(0, "b")); return s; },
    ordre: function () { return tuile(6, 6, "b", 1) + tuile(54, 6, "r", 3) + tuile(6, 54, "j", 4) + tuile(54, 54, "v", 2); },
    vide: function () { return img("vide"); },
    taupe: function () { return img("carre-v") + a(15, 13, .68, bete(0)); },
    calcul: function () { return tuile(6, 6, "b", "7") + tuile(54, 6, "j", "+") + tuile(6, 54, "r", "5") + tuile(54, 54, "v", "="); },
    fleches: function () { return fleche(0); },
    cible: function () { return img("../commun/objets/plus-proche"); },
    secouer: function () { return img("../fugitif/images/poche", 10, 10, 80) + '<path d="M12 30Q2 50 12 72M88 28Q98 50 88 72" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'; },
    equilibre: function () { return '<circle cx="50" cy="50" r="46" fill="#1b2036"/><circle cx="50" cy="50" r="44" fill="none" stroke="#d9a55a" stroke-width="4"/><circle cx="50" cy="50" r="17" fill="none" stroke="#fff" stroke-width="4"/>' + img("rond-j", 46, 26, 32); }
  };
  // Une flèche sur une boule : s = 0 droite, 1 bas, 2 gauche, 3 haut ; barree = il faut aller à l'opposé.
  function fleche(s, barree) { return img(barree ? "rond-r" : "rond-b") + '<path transform="rotate(' + s * 90 + ' 50 50)" d="M22 42H52V24L82 50 52 76V58H22Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' + (barree ? '<path d="M18 82 82 18" stroke="#2b0512" stroke-width="13" stroke-linecap="round"/>' : ""); }
  function icone(jeu) { return svg(ICONES[jeu]()); }
  // Une case de la grille de l'intrus : i = numéro de la case, g = la grille tirée.
  function caseIntrus(g, i) {
    var x = i === g.ou, ton = TONS4[g.forme], s = forme(x && g.genre === "forme" ? g.autre : g.forme, x && g.genre === "teinte" ? { r: "p", b: "t", v: "j", j: "o" }[ton] : ton);
    if (g.genre === "tourne") return forme(2, ton).replace("<image", '<g transform="rotate(' + (x ? 180 : 0) + ' 50 50)"><image') + "</g>";
    return x && g.genre === "taille" ? a(14, 14, .72, s) : s;
  }
  return { svg: svg, forme: forme, bete: bete, voiture: voiture, coeur: coeur, fantome: fantome, icone: icone, fleche: fleche, caseIntrus: caseIntrus, TONS: TONS4, ENCRES: ENCRES, MOTS: MOTS };
})();
if (typeof module !== "undefined") module.exports = Dessins;
