// Les dessins du « Braquage », partagés par les téléphones et par l'écran TV.
// Écrit en vieux JavaScript (ES5) exprès : les navigateurs de TV ont souvent plusieurs années de retard.
// Decor.scene(etat, options) -> { l, h, svg } ; options.mobile = version pour petit écran, options.lasers = lasers à montrer.
var Decor = (function () {
  "use strict";
  var TEINTES = { rouge: ["#ffa29a", "#f0353f", "#8c0f35"], bleu: ["#a5dcff", "#2f8cf5", "#123f9e"], vert: ["#c9ff8a", "#3fcb57", "#0b7a52"], jaune: ["#fff3a0", "#ffc526", "#b96a08"], violet: ["#e3baff", "#9a4df0", "#4b1a9c"], blanc: ["#ffffff", "#dcdcf0", "#8582ae"], or: ["#fff2ab", "#f7b52c", "#96540b"], argent: ["#ffffff", "#b9bfdc", "#5e6390"], acier: ["#7f88b8", "#454b76", "#222442"], eteint: ["#50527c", "#36375a", "#212138"] };
  function defs() {
    var s = "<defs>", k;
    for (k in TEINTES) {
      s += '<radialGradient id="d-' + k + '" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="' + TEINTES[k][0] + '"/><stop offset=".45" stop-color="' + TEINTES[k][1] + '"/><stop offset="1" stop-color="' + TEINTES[k][2] + '"/></radialGradient>';
      s += '<linearGradient id="v-' + k + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + TEINTES[k][2] + '"/><stop offset=".35" stop-color="' + TEINTES[k][0] + '"/><stop offset=".6" stop-color="' + TEINTES[k][1] + '"/><stop offset="1" stop-color="' + TEINTES[k][2] + '"/></linearGradient>';
    }
    s += '<linearGradient id="d-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d66"/><stop offset="1" stop-color="#20213d"/></linearGradient>';
    s += '<linearGradient id="d-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2b2a"/><stop offset="1" stop-color="#061516"/></linearGradient>';
    s += '<radialGradient id="d-halo"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffc526" stop-opacity="0"/></radialGradient>';
    s += '<radialGradient id="d-alerte"><stop offset="0" stop-color="#ff3b4b" stop-opacity=".8"/><stop offset="1" stop-color="#ff3b4b" stop-opacity="0"/></radialGradient>';
    s += '<radialGradient id="d-police"><stop offset="0" stop-color="#3b7bff" stop-opacity=".85"/><stop offset="1" stop-color="#3b7bff" stop-opacity="0"/></radialGradient>';
    return s + "</defs>";
  }
  function propre(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function texte(x, y, t, taille, plus) { return '<text x="' + x + '" y="' + y + '" font-size="' + taille + '" ' + (plus || "") + ">" + propre(t) + "</text>"; }
  function rect(x, y, l, h, r, plus) { return '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="' + r + '" ' + (plus || "") + "/>"; }
  function rond(x, y, r, plus) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + (plus || "") + "/>"; }
  function trait(d, plus) { return '<path d="' + d + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ' + (plus || "") + "/>"; }
  function place(x, y, e, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')">' + s + "</g>"; }
  var MIL = 'text-anchor="middle" ', C = 'text-anchor="middle" fill="#fff" ';

  // Dessins des médaillons et des voyants, dans un carré de 100 centré en 0.
  var SIGNES = {
    etoile: "M0-44L13-15 44-12 20 9 28 40 0 23-28 40-20 9-44-12-13-15Z",
    lune: "M14-42A43 43 0 1 0 40 18 35 35 0 0 1 14-42Z",
    soleil: "M0-24A24 24 0 1 1 0 24 24 24 0 0 1 0-24ZM-5-45H5V-31H-5ZM-5 31H5V45H-5ZM-45-5H-31V5H-45ZM31-5H45V5H31ZM-35-28L-28-35-18-25-25-18ZM35-28L28-35 18-25 25-18ZM-35 28L-28 35-18 25-25 18ZM35 28L28 35 18 25 25 18Z",
    couronne: "M-42 32L-44-22-20 2 0-36 20 2 44-22 42 32Z",
    cle: "M-22-22A22 22 0 1 0-1 6H18V22H28V6H34V18H44V-6H-1A22 22 0 0 0-22-22ZM-22-9A9 9 0 1 1-22 9 9 9 0 1 1-22-9Z",
    eclair: "M12-46L-28 8H-4L-14 46 28-10H4Z",
    goutte: "M0-46C16-22 30-4 30 14A30 30 0 0 1-30 14C-30-4-16-22 0-46Z",
    trefle: "M-5 44C-2 32-3 22-4 16A20 20 0 1 1-20-12 20 20 0 1 1 20-12 20 20 0 1 1 4 16C3 22 2 32 5 44Z"
  };
  function signe(nom, plus) { return '<path d="' + (SIGNES[nom] || "") + '" fill-rule="evenodd" ' + (plus || 'fill="#fff"') + "/>"; }

  // Vingt signes secrets, faciles à dessiner et amusants à décrire.
  var GLYPHES = [
    "M-30 30L0-32 30 30ZM0-4V14", "M-32-32H32V32H-32ZM-32 32L32-32", "M0-36V36M-28-14H28M-18 18H18", "M-34 0A34 34 0 0 1 34 0M-18 14H18M0 0V34",
    "M-32-20Q-16-44 0-20T32-20M-32 16Q-16-8 0 16T32 16", "M30-30H-26V30H30M-26 0H16", "M0-34A20 20 0 1 1 0 6V36M-18 36H18", "M-30-32L30 32M30-32L-30 32M-34 0H-20M20 0H34",
    "M-32-28H32L0 6ZM0 6V36", "M-28-34V20A14 14 0 0 0 0 20V-34M0 20A14 14 0 0 0 28 20V-34", "M-34 0L0-34 34 0 0 34ZM-12 0H12", "M22-32A36 36 0 1 0 22 32M6-12A14 14 0 1 0 6 12",
    "M-24-36V36M24-36V36M-24 0H24M0-20V20", "M-34 26H34M-22 26V-6H22V26M0-6V-34M-12-34H12", "M0-34V34M0-34L-24-12M0-34L24-12M0 34L-24 12M0 34L24 12", "M-32 0A32 32 0 1 0 32 0 32 32 0 1 0-32 0M-32 0H32",
    "M-30-30H10V10H-30ZM-10-10H30V30H-10Z", "M-34-24L-12 24 0-8 12 24 34-24", "M0 36V-4M0-4L-28-32M0-4L28-32M-14 36H14", "M-32 32V-6L0-34 32-6V32M-10 32V8H10V32"
  ];
  function glyphe(n, couleur) { return trait(GLYPHES[n] || "", 'stroke="' + couleur + '" stroke-width="9"'); }

  // Runes anciennes, codons d'ADN, couples d'ampoules et cases du tableau périodique : d'autres façons de cacher une lettre.
  var RUNES = ["M-16 36V-36M-16-12L22-32M-16 10L22-10", "M-22 36V-36L22-8V36", "M-14 36V-36M-14-18L18 0-14 18", "M-16 36V-36L20-16M-16-8L20 12", "M-20 36V-36L18-18-20 2 20 36", "M16-32L-18 0 16 32", "M-26-34L26 34M26-34L-26 34", "M-14 36V-36L18-18-14 0", "M-22 36V-36M22 36V-36M-22-10L22 12", "M0 36V-36M-20-12L20 12", "M0 36V-36", "M-4-34L-24-12-4 10M4-10L24 12 4 34", "M20-18L0-36V36L-20 18", "M-20 36V-36L2-16 22-36M-20 36L2 16 22 36", "M0 36V-36M0 0L-24-30M0 0L24-30", "M18-36L-16-12 16 10-18 36", "M0 36V-36M-22-14L0-36 22-14", "M-18 36V-36L16-18-18 0 16 18-18 36", "M-24 36V-32L0-8 24-32V36", "M-26 32V-32L26 32V-32Z"];
  var CODONS = ["GAT", "CAT", "TAG", "ACT", "GCA", "TTC", "AAG", "CGT", "ATA", "GGC", "TCA", "CCT", "AGA", "TGT", "GTC", "CAA", "ACG", "TAT", "GGA", "CTC"], BASES = { A: "#2fae4a", T: "#e0353f", G: "#d99a10", C: "#2f7fe8" }, LAMPES = ["rouge", "bleu", "vert", "jaune", "violet"];
  function secret(style, n) {
    var s = "", i, c;
    if (style === "runes") return trait(RUNES[n] || "", 'stroke="#ffe3a3" stroke-width="9"');
    if (style === "adn") { for (i = 0; i < 3; i++) { c = CODONS[n].charAt(i); s += rect(-48 + i * 33, -28, 30, 56, 7, 'fill="' + BASES[c] + '"') + texte(-33 + i * 33, 12, c, 34, MIL + 'font-weight="800" fill="#fff"'); } return s; }
    if (style === "ampoules") { for (i = 0; i < 2; i++) { c = LAMPES[i ? n % 5 : Math.floor(n / 5)]; s += trait("M" + (i ? 24 : -24) + "-44V-20", 'stroke="#0c0d1f" stroke-width="7"') + '<path d="M' + (i ? 24 : -24) + '-26C' + (i ? 46 : -2) + "-14 " + (i ? 44 : -4) + " 14 " + (i ? 24 : -24) + " 34 " + (i ? 4 : -44) + " 14 " + (i ? 2 : -46) + "-14 " + (i ? 24 : -24) + '-26Z" fill="url(#d-' + c + ')"/>'; } return s; }
    if (style === "elements") return rect(-42, -42, 84, 84, 12, 'fill="#e8f0b0"') + texte(0, 16, n, 46, MIL + 'font-weight="800" fill="#26330c"');
    return glyphe(n, "#a4ffd2");
  }
  function image(nom, x, y, t, plus) { return '<image href="photos/' + nom + '.png" xlink:href="photos/' + nom + '.png" x="' + (x - t / 2) + '" y="' + (y - t / 2) + '" width="' + t + '" height="' + t + '" ' + (plus || "") + "/>"; }
  // La photo de fond de l'étape en cours, ou celle de l'univers.
  function photo(e, petite) { var u = univers(e), n = e && e.phase === "jeu" && u.scenes[e.type]; return "photos/fonds/" + (UNIVERS[e && e.univers] ? e.univers : "classique") + (n ? "-" + n : "") + (petite ? "-p" : "") + ".jpg"; }
  function eclat(x, y, t) { return '<path d="M' + x + " " + (y - t) + "Q" + x + " " + y + " " + (x + t) + " " + y + "Q" + x + " " + y + " " + x + " " + (y + t) + "Q" + x + " " + y + " " + (x - t) + " " + y + "Q" + x + " " + y + " " + x + " " + (y - t) + 'Z" fill="#fff3b8"/>'; }
  function univers(e) { return UNIVERS[e && e.univers] || UNIVERS.classique; }
  function lignes(t, max) { var m = String(t).split(" "), l = [], c = "", i; for (i = 0; i < m.length; i++) { if (c && (c + " " + m[i]).length > max) { l.push(c); c = m[i]; } else c += (c ? " " : "") + m[i]; } if (c) l.push(c); return l; }
  // Fiole, œuf ou cristal, dans une case de 100 de large ; pied en y = 0.
  function objet(o, forme) {
    var h = o.g ? 1.25 : .85, s = image(forme + "-" + o.c, 0, -68, 146);
    if (o.r) s += rect(-22, -46, 44, 24, 5, 'fill="#fff"') + rect(-14, -36, 28, 4, 2, 'fill="#7b7ea5"');
    return '<g transform="scale(' + h + ')">' + s + "</g>";
  }

  function initiale(p) { var c = String(p || "?"); return (c.length > 1 && c.charCodeAt(0) >= 0xd800 && c.charCodeAt(0) <= 0xdbff ? c.slice(0, 2) : c.charAt(0)).toUpperCase(); }
  function heure(i) { var m = i * 5; return "2\u00a0h\u00a0" + (m < 10 ? "0" : "") + m; }

  /* ---------- Les personnes sur les badges ---------- */
  function visage(g) {
    var peau = ["#f7d3b0", "#e0a878", "#a86d43", "#8d5a38"][g.peau], cheveux = { brun: "#4a2a18", blond: "#ffd766", roux: "#f07a22", gris: "#c9cbdb" }[g.cheveux], cravate = { rouge: "#f0353f", bleue: "#2f8cf5", verte: "#3fcb57", jaune: "#ffc526" }[g.cravate], s = "";
    s += '<path d="M-52 100C-52 62-30 52 0 52S52 62 52 100Z" fill="#f3f3fb"/><path d="M-52 100C-52 66-34 55-18 53L-4 100ZM52 100C52 66 34 55 18 53L4 100Z" fill="#15152a"/>';
    s += '<path d="M-8 56H8L5 66 11 100H-11L-5 66Z" fill="' + cravate + '"/>';
    s += '<path d="M-41-8C-46-50-24-64 0-64S46-50 41-8L36 24H-36Z" fill="' + cheveux + '"/>' + rect(-12, 30, 24, 26, 10, 'fill="' + peau + '"');
    s += '<path d="M-31-14C-31-34 31-34 31-14V10C31 30 16 42 0 42S-31 30-31 10Z" fill="' + peau + '"/><path d="M-33-10C-32-40-12-44 6-42 22-42 34-34 33-10 22-14 14-22 8-30 0-20-18-14-33-10Z" fill="' + cheveux + '"/>';
    s += rond(-12, 0, 4, 'fill="#1a1a2c"') + rond(12, 0, 4, 'fill="#1a1a2c"');
    if (g.boucles) s += rond(-36, 19, 7, 'fill="#ffd23d" stroke="#8a5a00" stroke-width="2"') + rond(36, 19, 7, 'fill="#ffd23d" stroke="#8a5a00" stroke-width="2"');
    if (g.lunettes) s += '<g fill="#bfe6ff" fill-opacity=".35" stroke="#11111f" stroke-width="5">' + rond(-13, 0, 11) + rond(13, 0, 11) + '<path d="M-3 0H3M-24-2H-32M24-2H32"/></g>';
    if (g.moustache) s += '<path d="M0 15C-6 9-22 12-25 22-14 26-4 24 0 20 4 24 14 26 25 22 22 12 6 9 0 15Z" fill="#241309"/>'; else s += trait("M-9 24Q0 30 9 24", 'stroke="#7a2f2f" stroke-width="3.500"');
    if (g.chapeau) s += '<ellipse cx="0" cy="-36" rx="54" ry="10" fill="#6d47c9"/><path d="M-32-38C-32-80-20-82 0-78 20-82 32-80 32-38Z" fill="#8f63f0"/><path d="M-32-46H32V-37H-32Z" fill="#2c1766"/>';
    return s;
  }

  /* ---------- Les scènes ---------- */
  function fils(c) {
      var n = c.couleurs.length, pas = 940 / n, s = rect(5, 5, 990, 550, 40, 'fill="url(#d-acier)"') + rect(24, 24, 952, 512, 28, 'fill="#12132a"'), i, x, coupe, t;
      for (i = 0; i < n; i++) {
        x = 30 + pas * (i + .5); coupe = c.coupes.indexOf(i) >= 0; t = c.couleurs[i];
        if (coupe) s += '<g stroke="url(#v-' + t + ')" stroke-width="1"><path d="M' + (x - 17) + " 150H" + (x + 17) + "V262L" + (x + 4) + " 246 " + (x - 6) + " 266 " + (x - 17) + ' 250Z" fill="url(#v-' + t + ')"/><path d="M' + (x - 17) + " 440H" + (x + 17) + "V346L" + (x + 5) + " 360 " + (x - 7) + " 340 " + (x - 17) + ' 356Z" fill="url(#v-' + t + ')"/></g>';
        else s += rect(x - 17, 145, 34, 300, 0, 'fill="url(#v-' + t + ')"');
        s += rond(x, 95, 62, 'fill="url(#d-acier)"') + rond(x, 95, 52, 'fill="#0c0d1f"') + place(x, 95, .72, signe(c.signes[i], 'fill="' + (coupe ? "#4a4c74" : "#ffe08a") + '"'));
        s += rect(x - 30, 432, 60, 26, 8, 'fill="url(#d-argent)"') + texte(x, 508, t, 40, MIL + 'font-weight="600" fill="' + (coupe ? "#777aa8" : "#fff") + '"');
      }
      return { l: 1000, h: 560, svg: s };
    }
  var SCENES = {
    ronde: function (c, o, e) {
      var s = "", i, x, y, a, im = univers(e).ronde.image;
      for (i = 0; i < 12; i++) {
        x = 10 + (i % 4) * 248; y = 10 + Math.floor(i / 4) * 184; a = c.cameras.indexOf(i) >= 0;
        s += rect(x, y, 236, 172, 22, 'fill="url(#d-mur)"') + rect(x + 10, y + 10, 216, 152, 14, a ? 'fill="#4d1024" stroke="#ff4a55" stroke-width="5"' : 'fill="#10112a"');
        s += texte(x + 118, y + 138, heure(i), 56, C + 'font-weight="700"' + (a ? ' fill-opacity=".6"' : ""));
        if (im && a) s += image(im, x + 118, y + 52, 84); else if (!im) s += place(x + 118, y + 50, .8, '<g fill="' + (a ? "#ff6a73" : "#55588a") + '">' + rect(-44, -24, 62, 44, 9) + '<path d="M22-6L46-22V18L22 2Z"/></g>' + (a ? rond(-26, -6, 8, 'fill="#fff" class="clignote"') : trait("M-50 30L50-34", 'stroke="#8d90bf" stroke-width="8"'))); else s += trait("M" + (x + 98) + " " + (y + 54) + "L" + (x + 112) + " " + (y + 68) + " " + (x + 140) + " " + (y + 36), 'stroke="#55588a" stroke-width="9"');
      }
      return { l: 1000, h: 560, svg: s };
    },
    digicode: function (c) {
      var s = rect(250, 5, 500, 550, 44, 'fill="url(#d-acier)"') + rect(262, 17, 476, 526, 36, 'fill="url(#d-mur)"') + rect(300, 45, 400, 84, 16, 'fill="url(#d-ecran)" stroke="#0a0b18" stroke-width="6"'), i, n, x, y, u, k;
      for (i = 0; i < 4; i++) s += rect(338 + i * 88, 105, 60, 8, 4, 'fill="#4fffa8"');
      var T = [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, ""];
      for (i = 0; i < 12; i++) {
        if (T[i] === "") continue; n = T[i]; x = 300 + (i % 3) * 138; y = 146 + Math.floor(i / 3) * 98; u = c.usees.indexOf(n) >= 0;
        s += rect(x, y + 6, 124, 86, 18, 'fill="#0d0e20"') + rect(x, y, 124, 86, 18, u ? 'fill="url(#d-or)"' : 'fill="url(#d-acier)"');
        if (u) { s += '<g opacity=".4" transform="translate(' + (x + 62) + " " + (y + 43) + ') rotate(' + (n * 31 % 50 - 25) + ')">'; for (k = 0; k < 4; k++) s += '<ellipse rx="' + (13 + k * 11) + '" ry="' + (9 + k * 9) + '" fill="none" stroke="#7a3d00" stroke-width="4"/>'; s += "</g>"; }
        s += texte(x + 62, y + 62, n, 56, MIL + 'font-weight="800" fill="' + (u ? "#3b1d00" : "#9ba0cc") + '"');
      }
      return { l: 1000, h: 560, svg: s };
    },
    badge: function (c, o) {
      var col = o.mobile ? 4 : 6, l = o.mobile ? 250 : 166, h = o.mobile ? 330 : 280, s = "", i, x, y;
      for (i = 0; i < c.gens.length; i++) {
        x = (i % col) * l; y = Math.floor(i / col) * h;
        s += rect(x + 6, y + 6, l - 12, h - 12, 20, 'fill="#ececf8"') + rect(x + 16, y + 16, l - 32, h - (o.mobile ? 90 : 78), 12, 'fill="#8fa2dc"');
        s += place(x + l / 2, y + (o.mobile ? 142 : 122), o.mobile ? 1.12 : .94, visage(c.gens[i])) + rect(x + 6, y + h - 66, l - 12, 14, 0, 'fill="#ececf8"') + texte(x + l / 2, y + h - 18, i + 1, 48, MIL + 'font-weight="800" fill="#1b1b30"');
      }
      return { l: 1000, h: h * Math.ceil(c.gens.length / col), svg: s };
    },
    terminal: function (c, o) {
      var st = c.style || "glyphes", n = c.signes.length, lig = o.mobile && n > 4 ? 2 : 1, par = Math.ceil(n / lig), pas = Math.min(o.mobile ? 200 : 112, 880 / par), e = pas / 100, h = lig * 100 * e + 190, i, s;
      s = rect(10, 10, 980, h, 40, 'fill="url(#d-acier)"') + rect(34, 34, 932, h - 48, 26, 'fill="url(#d-ecran)" stroke="#0a0b18" stroke-width="6"');
      s += texte(110, 92, { runes: "RUNES", adn: "SÉQUENCE", ampoules: "SUR LE MUR", elements: "FORMULE" }[st] || "MOT DE PASSE", 40, 'fill="#4fffa8" font-weight="600" letter-spacing="4"') + rect(70, 62, 22, 34, 2, 'fill="#4fffa8" class="clignote"');
      for (i = 0; i < n; i++) s += place(500 + ((i % par) - (Math.min(par, n - Math.floor(i / par) * par) - 1) / 2) * pas, 118 + 50 * e + Math.floor(i / par) * 100 * e, e * .92, secret(st, c.signes[i]));
      return { l: 1000, h: h + 20, svg: s };
    },
    ordre: function (c, o, e) {
      var u = univers(e); if (!u.ordre) return fils(c);
      var n = c.couleurs.length, pas = 980 / n, s = "", i, x, ob, fait, r = Math.min(pas * .46, 88);
      for (i = 0; i < n; i++) {
        x = 10 + pas * (i + .5); ob = u.ordre.objets[c.couleurs[i]]; fait = c.coupes.indexOf(i);
        s += '<ellipse cx="' + x + '" cy="262" rx="' + r * .95 + '" ry="24" fill="#000" fill-opacity=".4"/>' + rond(x, 160, r, 'fill="' + (fait < 0 ? "url(#d-acier)" : "#1d1e38") + '"') + image(ob[1], x, 160, r * 1.5, fait < 0 ? "" : 'opacity=".2"');
        if (fait >= 0) s += rond(x, 160, 40, 'fill="url(#d-vert)"') + texte(x, 178, fait + 1, 50, C + 'font-weight="800"');
        var l = lignes(ob[0].replace(/^(la |le |les |l')/, ""), 11); for (var k = 0; k < l.length; k++) s += texte(x, 336 + k * 42, l[k], 36, MIL + 'font-weight="600" fill="' + (fait < 0 ? "#fff" : "#8d90bf") + '"');
      }
      return { l: 1000, h: 440, svg: s };
    },
    quiz: function (c, o, e) {
      var u = univers(e), l = lignes(c.question.replace(/ ([?!:»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"), 26), s = rect(5, 5, 990, 510, 44, 'fill="url(#d-acier)"') + rect(20, 20, 960, 480, 32, 'fill="#12132a"') + image(u.image, 500, 110, 150), i, y = 262 + (3 - l.length) * 34;
      for (i = 0; i < l.length; i++) s += texte(500, y + i * 72, l[i], 62, C + 'font-weight="700"');
      for (i = 0; i < 3; i++) s += rond(440 + i * 60, 470, 16, 'fill="' + (i < c.i ? "url(#d-vert)" : i === c.i ? "url(#d-or)" : "#3a3b60") + '"');
      return { l: 1000, h: 520, svg: s };
    },
    rangee: function (c) {
      var s = rect(0, 250, 1000, 34, 12, 'fill="url(#d-acier)"') + rect(0, 276, 1000, 14, 7, 'fill="#0d0e20"'), i, x;
      for (i = 0; i < c.l.length; i++) { x = 62.5 + i * 125; s += place(x, 252, 1.22, objet(c.l[i], c.forme)) + rond(x, 342, 38, 'fill="url(#d-acier)"') + texte(x, 360, i + 1, 50, C + 'font-weight="800"') + texte(x, 416, c.l[i].c, 34, C + 'font-weight="600"'); }
      return { l: 1000, h: 430, svg: s };
    },
    places: function (c, o, e) {
      var u = univers(e), n = c.lieux.length, pas = 1000 / n, s = "", i, k, x, l, li;
      for (i = 0; i < n; i++) {
        x = pas * i; li = u.places.lieux[c.lieux[i]]; s += rect(x + 6, 6, pas - 12, 390, 26, 'fill="url(#d-acier)"') + rect(x + 16, 16, pas - 32, 370, 18, 'fill="#14152f"') + image(li[1], x + pas / 2, 110, Math.min(pas - 50, 150)) + rond(x + pas / 2, 226, 34, 'fill="url(#d-or)"') + texte(x + pas / 2, 243, i + 1, 48, MIL + 'font-weight="800" fill="#3b1d00"');
        l = lignes(li[0].replace(/^(la |le |les |l')/, ""), 11); for (k = 0; k < l.length; k++) s += texte(x + pas / 2, 300 + k * 38, l[k], 33, C);
      }
      return { l: 1000, h: 402, svg: s };
    },
    pas: function (c, o, e) {
      var n = c.but, pas = 960 / n, t = Math.min(pas * 1.05, 120), s = '<path d="M0 260C200 200 340 300 520 250S840 190 1000 250V400H0Z" fill="#c9782f" fill-opacity=".55"/><path d="M0 310C240 260 420 350 640 300S900 270 1000 310V400H0Z" fill="#8a4a1e"/>', i;
      for (i = 0; i < n; i++) s += rond(20 + pas * (i + .5), 200 + (i % 2) * 70, t * .5, 'fill="' + (i < c.faits ? "url(#d-or)" : "#000") + '"' + (i < c.faits ? "" : ' fill-opacity=".3"')) + image("footprints", 20 + pas * (i + .5), 200 + (i % 2) * 70, t * .7, i < c.faits ? "" : 'opacity=".35"');
      s += image("worm", 880, 80, 150) + texte(40, 70, c.faits + " pas sur " + n, 56, 'fill="#fff" font-weight="800"') + (c.ecarts.length ? texte(40, 126, "Dernière attente : " + String(c.ecarts[c.ecarts.length - 1]).replace(".", ",") + " s", 42, 'fill="#ffe0b8"') : "");
      return { l: 1000, h: 400, svg: s };
    },
    courant: function (c, o, e) {
      var im = (univers(e).courant || {}).image;
      var n = c.lampes.length, pas = 960 / n, s = rect(5, 330, 990, 120, 30, 'fill="url(#d-acier)"') + rect(5, 420, 990, 30, 15, 'fill="#1a1b35"'), i, x, a;
      for (i = 0; i < n; i++) {
        x = 20 + pas * (i + .5); a = c.lampes[i];
        if (a) s += rond(x, 160, 150, 'fill="url(#d-halo)"');
        if (im) { s += image(im, x, 190, Math.min(pas, 190), a ? "" : 'opacity=".22"') + texte(x, 400, a ? "allumé" : "éteint", 34, MIL + 'fill="' + (a ? "#ffe08a" : "#a9acd6") + '"'); continue; }
        s += rect(x - 34, 235, 68, 110, 10, 'fill="url(#v-argent)"') + '<path d="M' + (x - 34) + " 262H" + (x + 34) + "M" + (x - 34) + " 288H" + (x + 34) + "M" + (x - 34) + " 314H" + (x + 34) + '" stroke="#4d5280" stroke-width="7"/>';
        s += rond(x, 160, 74, 'fill="url(#d-' + (a ? "jaune" : "eteint") + ')"') + '<ellipse cx="' + (x - 26) + '" cy="126" rx="18" ry="12" fill="#fff" fill-opacity="' + (a ? .85 : .25) + '" transform="rotate(-35 ' + (x - 26) + ' 126)"/>' + trait("M" + (x - 16) + " 232L" + (x - 20) + " 180 " + x + " 196 " + (x + 20) + " 180 " + (x + 16) + " 232", 'stroke="' + (a ? "#fff" : "#6c6f9e") + '" stroke-width="6"');
        s += texte(x, 400, a ? "allumée" : "éteinte", 32, MIL + 'fill="' + (a ? "#ffe08a" : "#a9acd6") + '"');
      }
      if (c.dernier) s += texte(500, 510, "Dernier interrupteur touché : " + c.dernier, 40, C);
      return { l: 1000, h: 530, svg: s };
    },
    lasers: function (c, o, e) {
      var th = univers(e).lasers;
      var p = 128, gx = 70, gy = 60, s = rect(0, 0, 1000, 715, 30, 'fill="url(#d-mur)"'), x, y, i, m = o.lasers || [], L = "ABCDEFG";
      for (y = 0; y < c.ligs; y++) { s += texte(36, gy + p * y + 82, y + 1, 46, C + 'font-weight="700"'); for (x = 0; x < c.cols; x++) s += rect(gx + p * x + 4, gy + p * y + 4, p - 8, p - 8, 14, 'fill="' + ((x + y) % 2 ? "#14152f" : "#1a1c3b") + '"'); }
      for (x = 0; x < c.cols; x++) s += texte(gx + p * x + p / 2, 46, L.charAt(x), 46, C + 'font-weight="700"');
      function coin(q) { return [gx + p * q[0], gy + p * q[1]]; }
      var a = coin(c.depart), b = coin(c.sortie);
      s += rect(a[0] + 8, a[1] + 8, p - 16, p - 16, 12, 'fill="none" stroke="#7fb8ff" stroke-width="7" stroke-dasharray="16 12"');
      s += rect(b[0] + 4, b[1] + 4, p - 8, p - 8, 14, 'fill="url(#d-vert)"') + (th.sortie ? image(th.sortie, b[0] + p / 2, b[1] + p / 2, 96) : '<path d="M' + (b[0] + 36) + " " + (b[1] + 108) + "V" + (b[1] + 26) + "H" + (b[0] + 92) + "V" + (b[1] + 108) + 'Z" fill="#083a28"/>' + rond(b[0] + 80, b[1] + 70, 6, 'fill="#fff"'));
      function laser(q, vu) { var z = coin(q); if (th.danger[2]) return rect(z[0] + 4, z[1] + 4, p - 8, p - 8, 14, 'fill="#7a1530"' + (vu ? ' opacity=".6"' : "")) + image(th.danger[2], z[0] + p / 2, z[1] + p / 2, 92, vu ? 'opacity=".7"' : ""); return '<g' + (vu ? ' opacity=".75"' : "") + ">" + rect(z[0] + 4, z[1] + 4, p - 8, p - 8, 14, 'fill="#5a0f26"') + trait("M" + (z[0] + 20) + " " + (z[1] + 20) + "L" + (z[0] + p - 20) + " " + (z[1] + p - 20) + "M" + (z[0] + p - 20) + " " + (z[1] + 20) + "L" + (z[0] + 20) + " " + (z[1] + p - 20), 'stroke="#ff3b4b" stroke-width="16"') + trait("M" + (z[0] + 20) + " " + (z[1] + 20) + "L" + (z[0] + p - 20) + " " + (z[1] + p - 20) + "M" + (z[0] + p - 20) + " " + (z[1] + 20) + "L" + (z[0] + 20) + " " + (z[1] + p - 20), 'stroke="#ffd0d3" stroke-width="5"') + "</g>"; }
      for (i = 0; i < c.vus.length; i++) s += laser(c.vus[i], true);
      for (i = 0; i < m.length; i++) s += laser(m[i]);
      if (!o.sansPion) { var q = coin(c.pion); s += th.pion ? rond(q[0] + p / 2, q[1] + p / 2, 60, 'fill="url(#d-jaune)"') + image(th.pion, q[0] + p / 2, q[1] + p / 2, 90) : place(q[0] + p / 2, q[1] + p / 2, 1, '<ellipse cx="0" cy="44" rx="38" ry="11" fill="#000" fill-opacity=".45"/><path d="M-34 44C-30 14-16 6-12-6H12C16 6 30 14 34 44Z" fill="url(#d-jaune)"/>' + rond(0, -22, 25, 'fill="url(#d-jaune)"') + '<path d="M-25-28H25V-15H-25Z" fill="#1b1b30"/>' + rond(-9, -21, 4.5, 'fill="#fff"') + rond(9, -21, 4.5, 'fill="#fff"')); }
      return { l: 1000, h: 715, svg: s };
    },
    cles: function (c, o, e) {
      var im = univers(e).cles.image, g = e.gens.filter(function (j) { return !j.parti; }), n = g.length, par = Math.min(n, 5), lig = Math.ceil(n / par), pas = 1000 / Math.max(par, 3), s = "", i, x, y, a, dans, t = ["bleu", "rouge", "vert", "jaune", "violet"];
      for (i = 0; i < n; i++) {
        dans = Math.min(par, n - Math.floor(i / par) * par); x = 500 + (i % par - (dans - 1) / 2) * pas; y = 130 + Math.floor(i / par) * 260; a = c.tours[g[i].id];
        if (a) s += rond(x, y, 130, 'fill="url(#d-halo)"');
        if (im) { s += rond(x, y, 92, 'fill="url(#d-' + (a ? "jaune" : "acier") + ')"') + image(im, x, y, 130, a ? "" : 'opacity=".45"') + texte(x, y + 142, String(g[i].pseudo).slice(0, 10), 40, C + 'font-weight="600"'); continue; }
        s += rond(x, y, 92, 'fill="url(#d-acier)"') + rond(x, y, 78, 'fill="#10112a"') + '<g transform="translate(' + x + " " + y + ") rotate(" + (a ? 90 : 0) + ')">' + rond(0, -30, 30, 'fill="url(#d-' + t[i % 5] + ')"') + rond(0, -30, 11, 'fill="#10112a"') + '<path d="M-8-4H8V26H20V38H8V46H26V60H-8Z" fill="' + TEINTES[t[i % 5]][1] + '"/></g>';
        s += texte(x, y + 142, String(g[i].pseudo).slice(0, 10), 40, C + 'font-weight="600"');
      }
      if (c.ecart != null) s += texte(500, 130 + lig * 260, "Raté, " + String(c.ecart).replace(".", ",") + " s d'écart. Recommencez !", 42, MIL + 'fill="#ff9a9f" font-weight="600"');
      return { l: 1000, h: 60 + lig * 260 + (c.ecart != null ? 100 : 0), svg: s };
    },
    immobile: function (c, o, e) {
      var u = univers(e), n = 0, k = 0, i, s, tous = c.depuis != null; for (i = 0; i < e.gens.length; i++) if (!e.gens[i].parti) { n++; if (c.tenus[e.gens[i].id]) k++; }
      s = rond(500, 210, 190, 'fill="url(#d-halo)" opacity="' + (tous ? 1 : .4) + '"') + image(u.fige, 500, 200, 280);
      for (i = 0; i < n; i++) s += rond(500 + (i - (n - 1) / 2) * 62, 400, 22, i < k ? 'fill="#3fd08b"' : 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5"');
      if (tous) s += rect(150, 450, 700, 26, 13, 'fill="#ffffff2e"') + '<g transform="translate(150 450)"><rect class="compteur" width="700" height="26" rx="13" fill="#3fd08b" style="-webkit-animation-duration:' + c.dure + 's;animation-duration:' + c.dure + 's"/></g>';
      else s += texte(500, 480, k + " sur " + n + " en place", 46, MIL + 'fill="#fff" font-weight="600"');
      return { l: 1000, h: 510, svg: s };
    },
    coffre: function (c, o, e) {
      var u = univers(e);
      var s = "", i, x, m, a, r;
      s += rond(500, 640, 372, 'fill="#0d0e20"') + rond(500, 640, 360, 'fill="url(#d-acier)"') + rond(500, 640, 312, 'fill="url(#d-mur)" stroke="#15162e" stroke-width="8"');
      for (i = 0; i < 9; i++) { a = Math.PI * (1.12 + i * .095); s += rond(Math.round(500 + 336 * Math.cos(a)), Math.round(640 + 336 * Math.sin(a)), 13, 'fill="url(#d-argent)"'); }
      for (i = 0; i < 20; i++) { a = -Math.PI / 2 + i * Math.PI / 10; if (Math.sin(a) > .1) continue; r = 215; s += trait("M" + Math.round(500 + r * Math.cos(a)) + " " + Math.round(640 + r * Math.sin(a)) + "L" + Math.round(500 + (r - 26) * Math.cos(a)) + " " + Math.round(640 + (r - 26) * Math.sin(a)), 'stroke="#c8cbea" stroke-width="7"'); }
      s += rond(500, 640, 165, 'fill="url(#d-or)"') + rond(500, 640, 120, 'fill="url(#d-acier)"') + '<path d="M486 486H514L500 520Z" fill="#7a3d00"/>';
      for (i = 0; i < 4; i++) {
        m = c.meds[i]; x = 125 + i * 250; if (m.rouge) s += rond(x, 122, 118, 'fill="#ff3b4b"');
        s += rond(x, 122, m.rouge ? 98 : 108, 'fill="#0d0e20"') + rond(x, 122, 96, 'fill="url(#d-' + (m.or ? "or" : "argent") + ')"') + rond(x, 122, 80, 'fill="none" stroke="' + (m.or ? "#96540b" : "#5e6390") + '" stroke-width="5"') + (u.signes ? image(u.signes[m.s][1], x, 122, 122) : place(x, 122, 1.12, signe(m.s, 'fill="' + (m.or ? "#5c2e00" : "#272a50") + '"')));
      }
      return { l: 1000, h: 560, svg: s };
    }
  };
  // Début et fin : les objets de l'univers, le butin ou la menace.
  function porte(ouverte, perdu, e) {
    var u = univers(e);
    if (perdu) return { l: 1000, h: 560, svg: '<g class="gyro">' + rond(330, 280, 270, 'fill="url(#d-alerte)"') + '</g><g class="gyro autre">' + rond(670, 280, 270, 'fill="url(#d-alerte)"') + "</g>" + image(u.images.perdu, 500, 280, 420) };
    if (ouverte) return { l: 1000, h: 560, svg: rond(500, 280, 330, 'fill="url(#d-halo)"') + eclat(240, 130, 70) + eclat(780, 400, 90) + eclat(740, 90, 40) + image(u.images.gagne, 500, 280, 420) };
    return { l: 1000, h: 560, svg: rond(500, 280, 320, 'fill="url(#d-halo)" opacity=".5"') + image(u.decor[0], 190, 370, 260) + image(u.decor[1], 810, 370, 260) + image(u.image, 500, 270, 440) };
  }
  // Voile posé sur la photo de fond de l'écran TV, pour que les textes restent lisibles.
  function fond(e, rouge) {
    var n = rouge ? "#4a0718" : univers(e).fond[1];
    return '<defs><linearGradient id="voile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + n + '" stop-opacity=".88"/><stop offset=".28" stop-color="' + n + '" stop-opacity=".5"/><stop offset=".7" stop-color="' + n + '" stop-opacity=".5"/><stop offset="1" stop-color="' + n + '" stop-opacity=".9"/></linearGradient></defs>' + rect(-1600, 0, 4800, 900, 0, 'fill="url(#voile)"') + rect(-1600, -900, 4800, 900, 0, 'fill="' + n + '" fill-opacity=".88"') + rect(-1600, 900, 4800, 900, 0, 'fill="' + n + '" fill-opacity=".9"');
  }
  function scene(e, o) { o = o || {}; if (!e || e.phase === "plan" || !e.phase) return porte(false, false, e); if (e.phase === "fin") return porte(e.gagne, !e.gagne, e); return SCENES[e.type](e.commun, o, e); }
  function dessiner(s, classe) { return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + s.l + " " + s.h + '" class="' + (classe || "") + '" aria-hidden="true">' + defs() + s.svg + "</svg>"; }
  function minutes(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function argent(n, unite) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0" + (unite || "€"); }

  return { scene: scene, porte: porte, dessiner: dessiner, defs: defs, signe: signe, glyphe: glyphe, secret: secret, image: image, univers: univers, lignes: lignes, objet: objet, fond: fond, photo: photo, propre: propre, texte: texte, rect: rect, rond: rond, place: place, initiale: initiale, minutes: minutes, argent: argent };
})();
