// Dessins des « Mini-jeux en rafale », partagés par la TV et les téléphones. Vieux JavaScript (ES5) pour les TV anciennes.
var Dessins = (function () {
  "use strict";
  var TONS = { r: ["#ffc2bb", "#f2475a", "#8a1038"], b: ["#bfe2ff", "#3a8bf5", "#1a2d96"], v: ["#c5ffd9", "#1fbf7d", "#06594f"], j: ["#fff6b8", "#ffbf2b", "#c06a08"], n: ["#ffffff", "#e2e6f5", "#8c93b8"], p: ["#ffe0ea", "#ff8db4", "#b8396f"], o: ["#ffdcae", "#ff8a2b", "#a83c0c"], t: ["#b8fff0", "#17c3a5", "#06524f"], g: ["#6d6f9c", "#3a3b63", "#1d1d38"], m: ["#e3c8ff", "#9a5cf0", "#43199a"] };
  // À placer une fois dans la page : toutes les images s'en servent.
  function defs() { var s = "", k; for (k in TONS) s += '<radialGradient id="ra-' + k + '" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="' + TONS[k][0] + '"/><stop offset=".45" stop-color="' + TONS[k][1] + '"/><stop offset="1" stop-color="' + TONS[k][2] + '"/></radialGradient>'; return '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + s + "</defs></svg>"; }
  function svg(contenu, plus) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" ' + (plus || "") + ">" + contenu + "</svg>"; }
  function f(t) { return 'fill="url(#ra-' + t + ')"'; }
  function reflet(d, l, o) { return '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="' + (o || .75) + '" stroke-width="' + (l || 5) + '" stroke-linecap="round"/>'; }

  // Les quatre couleurs ont chacune leur forme : on peut jouer sans bien distinguer les couleurs.
  var FORMES = [
    function (t) { return '<circle cx="50" cy="50" r="40" ' + f(t) + "/>" + reflet("M21 41Q26 25 42 20"); },
    function (t) { return '<rect x="13" y="13" width="74" height="74" rx="17" ' + f(t) + "/>" + reflet("M22 42V34Q22 22 34 22H46"); },
    function (t) { return '<path d="M50 14 90 82H10Z" ' + f(t) + ' stroke="' + TONS[t][1] + '" stroke-width="10" stroke-linejoin="round"/>' + reflet("M27 66 45 34"); },
    function (t) { return '<path d="M50 9 62 37 92 40 69 60 76 90 50 74 24 90 31 60 8 40 38 37Z" ' + f(t) + ' stroke="' + TONS[t][1] + '" stroke-width="7" stroke-linejoin="round"/>' + reflet("M20 44 42 41 48 26", 4); }];
  var TONS4 = ["r", "b", "v", "j"], ENCRES = ["#ff5265", "#4d9dff", "#2fd68c", "#ffc93c"], MOTS = ["ROUGE", "BLEU", "VERT", "JAUNE"];
  function forme(i, ton) { return FORMES[i](ton || TONS4[i]); }

  var oeil = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#23203a"/><circle cx="' + (x - 1.2) + '" cy="' + (y - 1.4) + '" r="1.300" fill="#fff"/>'; };
  var pied = function (x, t) { return '<rect x="' + x + '" y="76" width="9" height="16" rx="4.500" fill="' + t + '"/>'; };
  var BETES = [
    function () { return pied(30, "#c04a7c") + pied(60, "#c04a7c") + '<path d="M26 34 24 13 43 24ZM74 34 76 13 57 24Z" fill="#e0608f"/><ellipse cx="50" cy="53" rx="37" ry="32" ' + f("p") + "/>" + '<ellipse cx="50" cy="59" rx="14" ry="10.500" fill="#ff6d9f" stroke="#d14a80" stroke-width="1.500"/><ellipse cx="45" cy="59" rx="2.400" ry="4" fill="#8a2350"/><ellipse cx="55" cy="59" rx="2.400" ry="4" fill="#8a2350"/>' + oeil(33, 45) + oeil(67, 45) + reflet("M21 45Q25 32 38 27", 4, .6); },
    function () { return pied(35, "#ea7a12") + pied(56, "#ea7a12") + '<path d="M45 20Q43 8 53 6Q51 12 57 19Z" fill="#f0a313"/><ellipse cx="50" cy="52" rx="33" ry="35" ' + f("j") + '/><path d="M19 52Q8 60 17 70Q27 68 28 56ZM81 52Q92 60 83 70Q73 68 72 56Z" fill="#ea9a10"/><path d="M50 50 62 57 50 65 38 57Z" fill="#ff7a1a" stroke="#c9540a" stroke-width="1.500" stroke-linejoin="round"/>' + oeil(36, 43) + oeil(64, 43) + reflet("M24 42Q28 27 40 22", 4); },
    function () { var i, s = "", a; for (i = 0; i < 11; i++) { a = i / 11 * 2 * Math.PI; s += '<circle cx="' + (50 + 30 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 26 * Math.sin(a)).toFixed(1) + '" r="13" fill="#eef0fb" stroke="#b9bfdc" stroke-width="1.500"/>'; } return pied(31, "#35345a") + pied(60, "#35345a") + s + '<ellipse cx="50" cy="50" rx="31" ry="27" fill="#f7f8ff"/><path d="M29 47Q14 46 15 57Q25 61 31 54ZM71 47Q86 46 85 57Q75 61 69 54Z" fill="#46456f"/><ellipse cx="50" cy="55" rx="20" ry="22" ' + f("g") + '/><circle cx="42" cy="51" r="4.600" fill="#fff"/><circle cx="58" cy="51" r="4.600" fill="#fff"/><circle cx="42.500" cy="51.500" r="2.300" fill="#17152b"/><circle cx="57.500" cy="51.500" r="2.300" fill="#17152b"/><path d="M45 65Q50 69 55 65" fill="none" stroke="#c7c9ec" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="31" r="8" fill="#fff"/><circle cx="56" cy="30" r="9" fill="#fff"/>'; }];
  function bete(i) { return BETES[i](); }
  // Vue de côté, tournée vers la droite, posée en bas de l'image.
  function voiture(couleur) { return '<path d="M5 73Q3 55 18 52L28 34Q31 29 38 29H60Q66 29 70 34L79 50 90 53Q97 56 96 73Z" fill="' + couleur + '"/><path d="M5 73Q3 55 18 52L79 50 90 53Q97 56 96 73Z" fill="#000" fill-opacity=".14"/><path d="M33 37H48V50H25ZM53 37H61L70 50H53Z" fill="#cfeeff"/><circle cx="90" cy="61" r="3.500" fill="#fff6b8"/>' + '<circle cx="27" cy="74" r="12" fill="#17172c"/><circle cx="27" cy="74" r="5.500" fill="#d9def2"/><circle cx="74" cy="74" r="12" fill="#17172c"/><circle cx="74" cy="74" r="5.500" fill="#d9def2"/>' + reflet("M15 58Q19 55 27 55", 3, .7); }
  function coeur(plein) { return '<path d="M50 88C8 58 8 36 18 24C29 12 44 17 50 30C56 17 71 12 82 24C92 36 92 58 50 88Z" ' + (plein ? f("r") : 'fill="#33345a"') + "/>" + (plein ? reflet("M22 42Q21 29 32 27", 6) : ""); }
  function fantome() { return '<path d="M17 90V48Q17 11 50 11T83 48V90L72 80 61 90 50 80 39 90 28 80Z" ' + f("n") + '/><ellipse cx="38" cy="45" rx="5.500" ry="8" fill="#2a2a48"/><ellipse cx="62" cy="45" rx="5.500" ry="8" fill="#2a2a48"/><ellipse cx="50" cy="63" rx="6" ry="5" fill="#2a2a48"/>'; }
  function cadran(x, y, r, a) { return '<rect x="' + (x - 7) + '" y="' + (y - r - 11) + '" width="14" height="13" rx="4" ' + f("r") + '/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + f("t") + '/><circle cx="' + x + '" cy="' + y + '" r="' + r * .76 + '" fill="#f6f8ff"/><path d="M' + x + " " + y + "l" + r * .5 * Math.sin(a) + " " + -r * .5 * Math.cos(a) + '" stroke="#e8344f" stroke-width="6" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="#23203a"/>'; }
  function a(x, y, e, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')">' + s + "</g>"; }
  var tuile = function (x, y, t, n) { return '<rect x="' + x + '" y="' + y + '" width="40" height="40" rx="11" ' + f(t) + '/><text x="' + (x + 20) + '" y="' + (y + 30) + '" font-size="29" font-weight="800" text-anchor="middle" fill="#fff" font-family="Host Grotesk,Arial,sans-serif">' + n + "</text>"; };
  var ICONES = {
    feu: function () { return '<rect x="28" y="4" width="44" height="92" rx="19" ' + f("g") + '/><circle cx="50" cy="23" r="12" fill="#5a2036"/><circle cx="50" cy="50" r="12" fill="#5c4520"/><circle cx="50" cy="77" r="19" fill="#2fff9c" fill-opacity=".28"/><circle cx="50" cy="77" r="13" ' + f("v") + "/>" + reflet("M42 74Q44 69 49 68", 3) + reflet("M35 28V20Q35 12 43 11", 3, .5); },
    martele: function () { return '<rect x="8" y="62" width="84" height="32" rx="14" ' + f("g") + '/><path d="M20 58a30 12 0 0 1 60 0v9a30 12 0 0 1-60 0Z" fill="#8a1038"/><ellipse cx="50" cy="57" rx="30" ry="12" ' + f("r") + '/><g stroke="#ffd45e" stroke-width="6" stroke-linecap="round"><path d="M50 8V34M22 14 33 37M78 14 67 37"/></g>' + reflet("M31 55Q38 49 50 49", 3.5); },
    suite: function () { return a(3, 3, .45, forme(0)) + a(52, 3, .45, forme(1)) + a(3, 52, .45, forme(2)) + a(52, 52, .45, forme(3)); },
    troupeau: function () { return a(38, 2, .6, bete(2)) + a(0, 16, .58, bete(0)) + a(40, 46, .54, bete(1)); },
    chrono: function () { return cadran(50, 55, 38, .9); },
    couleurs: function () { return '<rect x="5" y="20" width="90" height="60" rx="18" ' + f("n") + '/><text x="50" y="61" font-size="30" font-weight="800" text-anchor="middle" fill="#2374e8" font-family="Host Grotesk,Arial,sans-serif">VERT</text>'; },
    intrus: function () { var s = "", i; for (i = 0; i < 9; i++) s += a(2 + i % 3 * 33, 2 + Math.floor(i / 3) * 33, .3, i === 5 ? forme(3) : forme(0, "b")); return s; },
    ordre: function () { return tuile(6, 6, "b", 1) + tuile(54, 6, "m", 3) + tuile(6, 54, "o", 4) + tuile(54, 54, "v", 2); },
    vide: function () { return '<path d="M0 74H66L60 100H0Z" ' + f("o") + "/>" + a(4, 4, .78, voiture("#ff4f62")) + '<g stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"><path d="M84 80v12M93 72v14"/></g>'; } };
  function icone(jeu) { return svg(ICONES[jeu]()); }
  // Une case de la grille de l'intrus : i = numéro de la case, g = la grille tirée.
  function caseIntrus(g, i) {
    var x = i === g.ou, ton = TONS4[g.forme], s = forme(x && g.genre === "forme" ? g.autre : g.forme, x && g.genre === "teinte" ? { r: "p", b: "t", v: "j", j: "o" }[ton] : ton);
    if (g.genre === "tourne") return forme(2, ton).replace("<path", '<g transform="rotate(' + (x ? 180 : 0) + ' 50 54)"><path') + "</g>";
    return x && g.genre === "taille" ? a(14, 14, .72, s) : s;
  }
  return { defs: defs, svg: svg, forme: forme, bete: bete, voiture: voiture, coeur: coeur, fantome: fantome, icone: icone, caseIntrus: caseIntrus, TONS: TONS4, ENCRES: ENCRES, MOTS: MOTS };
})();
if (typeof module !== "undefined") module.exports = Dessins;
