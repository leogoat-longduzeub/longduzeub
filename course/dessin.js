// Course de fous : les dessins. Partagé par la TV et les téléphones, en ES5.
// Le décor est peint une seule fois, les voitures sont des images prêtes à poser : la TV n'a presque rien à redessiner.
var Dessin = (function () {
  "use strict";
  var IMAGES = {}, NOMS = ["turbo", "banane", "poule", "eclair", "tornade", "bouclier", "cadeau", "vache", "verglas", "geant", "robot", "trophee"];
  function image(nom) { if (!IMAGES[nom]) { IMAGES[nom] = new Image(); IMAGES[nom].src = "images/" + nom + ".png"; } return IMAGES[nom]; }
  function pose(c, nom, x, y, t) { var i = image(nom); if (i.complete && i.naturalWidth) c.drawImage(i, x - t / 2, y - t / 2, t, t * i.naturalHeight / i.naturalWidth); }
  // Attend que les images soient là, sans jamais bloquer plus de 4 secondes.
  function charger(noms, fn) {
    var reste = noms.length, fini = false; function fin() { if (!fini) { fini = true; fn(); } } function un() { if (--reste <= 0) fin(); }
    if (!reste) return fin(); setTimeout(fin, 4000);
    noms.forEach(function (n) { var i = image(n); if (i.complete && i.naturalWidth) un(); else { i.addEventListener("load", un); i.addEventListener("error", un); } });
  }

  var THEMES = {
    prairie: { sol: ["#79d160", "#3f9f4c"], tache: "#ffffff", force: .07, bas: "#6fbf57", route: "#4d5068", clair: "#5c607b", bord: ["#ffffff", "#f0394f"], ligne: "#ffffff", decor: [["maison", 118, 3], ["arbre", 104, 9], ["sapin", 92, 5], ["tente", 84, 1], ["tournesol", 50, 16], ["rocher", 44, 4]] },
    desert: { sol: ["#f7cd84", "#d98f4c"], tache: "#a85a22", force: .09, bas: "#e5ab63", route: "#73584f", clair: "#846759", bord: ["#fff4dc", "#ff7a2f"], ligne: "#ffe9b8", decor: [["moai", 120, 3], ["palmier", 116, 7], ["cactus", 82, 9], ["chameau", 88, 3], ["rocher", 60, 8]] },
    banquise: { sol: ["#f4fbff", "#a5cdef"], tache: "#5d9ad6", force: .1, bas: "#cbe4f7", route: "#6d9bd0", clair: "#86b1df", bord: ["#ffffff", "#2f62d8"], ligne: "#eaf6ff", decor: [["montagne", 150, 3], ["sapin", 98, 8], ["bonhomme", 84, 3], ["glace", 66, 5], ["manchot", 60, 7]] },
    ville: { sol: ["#2a2b63", "#14153a"], tache: "#7c5cff", force: .1, bas: "#23245a", route: "#33365e", clair: "#40446f", bord: ["#ff4fb4", "#35e0ff"], ligne: "#ffe45c", decor: [["immeuble", 136, 6], ["hotel", 128, 4], ["magasin", 128, 3], ["arbre", 74, 5], ["taxi", 56, 5]] }
  };

  function graine(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function tracer(c, P) { c.beginPath(); c.moveTo(P[0].x, P[0].y); for (var i = 1; i < P.length; i++) c.lineTo(P[i].x, P[i].y); c.closePath(); }

  // Le circuit entier, dans un repère de 1600 x 900.
  function fond(c, T) {
    var t = THEMES[T.id], P = T.p, D = T.demi, h = graine(T.id.length * 977 + 11), i, j, k, g, x, y, r, l = [], ok, essais, q, d;
    g = c.createLinearGradient(0, 0, 500, 900); g.addColorStop(0, t.sol[0]); g.addColorStop(1, t.sol[1]); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = t.tache; for (i = 0; i < 46; i++) { c.globalAlpha = t.force * (.4 + h() * .6); x = h() * 1600; y = h() * 900; r = 30 + h() * 110; c.beginPath(); if (c.ellipse) c.ellipse(x, y, r, r * .55, 0, 0, 7); else c.arc(x, y, r * .6, 0, 7); c.fill(); }
    if (T.id === "ville") { c.globalAlpha = .13; c.strokeStyle = "#8f8bff"; c.lineWidth = 2; for (x = 40; x < 1600; x += 80) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 900); c.stroke(); } for (y = 20; y < 900; y += 80) { c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); } }
    c.globalAlpha = 1; c.lineJoin = c.lineCap = "round";

    // La route : bas-côté, ombre, bordure en damier, goudron.
    tracer(c, P); c.lineWidth = 2 * D + 84; c.strokeStyle = t.bas; c.globalAlpha = .75; c.stroke(); c.globalAlpha = 1;
    c.save(); c.translate(0, 9); tracer(c, P); c.lineWidth = 2 * D + 18; c.strokeStyle = "rgba(20,16,50,.3)"; c.stroke(); c.restore();
    tracer(c, P); c.lineWidth = 2 * D + 18; c.strokeStyle = t.bord[0]; c.stroke();
    if (c.setLineDash) { c.lineCap = "butt"; c.setLineDash([26, 26]); c.strokeStyle = t.bord[1]; c.stroke(); c.setLineDash([]); c.lineCap = "round"; }
    tracer(c, P); c.lineWidth = 2 * D; c.strokeStyle = t.route; c.stroke(); c.lineWidth = 2 * D - 34; c.strokeStyle = t.clair; c.stroke(); c.lineWidth = 2 * D - 60; c.strokeStyle = t.route; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1;
    if (c.setLineDash) { c.lineCap = "butt"; c.setLineDash([22, 30]); c.lineWidth = 4; c.strokeStyle = t.ligne; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; c.setLineDash([]); }

    // La ligne de départ.
    c.save(); c.translate(P[0].x, P[0].y); c.rotate(P[0].a); for (i = 0; i < 3; i++) for (j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? "#fff" : "#1b1b30"; c.fillRect(-18 + i * 12, -D + j * D / 4, 12, D / 4); } c.restore();
    // Quelques flèches pour le sens de la course.
    c.fillStyle = "#fff"; c.globalAlpha = .3; for (k = 1; k < 7; k++) { q = P[Math.floor(T.n * (k + .1) / 7)]; for (i = 0; i < 2; i++) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.beginPath(); c.moveTo(18 - i * 24, 0); c.lineTo(-4 - i * 24, -20); c.lineTo(-14 - i * 24, -20); c.lineTo(8 - i * 24, 0); c.lineTo(-14 - i * 24, 20); c.lineTo(-4 - i * 24, 20); c.closePath(); c.fill(); c.restore(); } } c.globalAlpha = 1;

    // Le décor, jamais sur la piste ni sous le bandeau.
    t.decor.forEach(function (m) {
      for (i = 0; i < m[2]; i++) for (essais = 0; essais < 60; essais++) {
        r = m[1] * (.85 + h() * .3); x = 30 + h() * 1540; y = 110 + h() * 770; ok = y + r * .5 < 896 && y - r * .5 > 88 && (Math.abs(x - T.tableau[0]) > 170 + r * .5 || Math.abs(y - T.tableau[1]) > 90 + r * .5);
        for (k = 0; ok && k < T.n; k += 4) { d = Math.pow(P[k].x - x, 2) + Math.pow(P[k].y - y, 2); if (d < Math.pow(D + 32 + r * .5, 2)) ok = false; }
        for (k = 0; ok && k < l.length; k++) if (Math.pow(l[k].x - x, 2) + Math.pow(l[k].y - y, 2) < Math.pow((l[k].r + r) * .46, 2)) ok = false;
        if (ok) { l.push({ x: x, y: y, r: r, n: m[0] }); break; }
      }
    });
    l.sort(function (a, b) { return a.y + a.r / 2 - b.y - b.r / 2; });
    l.forEach(function (e) { c.fillStyle = "rgba(20,16,50,.2)"; c.beginPath(); if (c.ellipse) c.ellipse(e.x + e.r * .06, e.y + e.r * .42, e.r * .42, e.r * .13, 0, 0, 7); else c.arc(e.x, e.y + e.r * .3, e.r * .3, 0, 7); c.fill(); pose(c, e.n, e.x, e.y, e.r); });
  }

  // Le grand tableau de la course, au bord de la piste. Le texte est redessiné à chaque image par la TV.
  function tableau(c, T) {
    var x = T.tableau[0], y = T.tableau[1]; c.fillStyle = "rgba(20,16,50,.25)"; rond(c, x - 156, y - 66, 320, 160, 20); c.fill();
    c.fillStyle = "#4a4a72"; c.fillRect(x - 120, y + 70, 14, 26); c.fillRect(x + 106, y + 70, 14, 26);
    c.fillStyle = "#fff"; rond(c, x - 162, y - 82, 324, 164, 22); c.fill(); c.fillStyle = "#17172b"; rond(c, x - 155, y - 75, 310, 150, 16); c.fill();
  }

  function teinte(h, k) { var n = parseInt(h.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255].map(function (x) { return Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k)); }); return "rgb(" + v.join(",") + ")"; }
  function rond(c, x, y, l, h, r) { r = Math.min(r, l / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + l, y, x + l, y + h, r); c.arcTo(x + l, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + l, y, r); c.closePath(); }
  // Une voiture vue de dessus, nez à droite, dans un carré de 64.
  function voiture(couleur, echelle) {
    var t = document.createElement("canvas"), c = t.getContext("2d"), g; t.width = t.height = Math.ceil(64 * echelle); c.scale(echelle, echelle); c.translate(32, 32);
    c.fillStyle = "#17172b"; [[-20, -18], [-20, 10], [10, -18], [10, 10]].forEach(function (r) { rond(c, r[0], r[1], 14, 8, 3); c.fill(); });
    c.fillStyle = teinte(couleur, -.45); rond(c, -29, -13, 7, 26, 3); c.fill();
    g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, teinte(couleur, .45)); g.addColorStop(.35, couleur); g.addColorStop(1, teinte(couleur, -.38));
    c.fillStyle = g; c.beginPath(); c.moveTo(-25, -11); c.quadraticCurveTo(-26, -14, -18, -14); c.lineTo(8, -14); c.quadraticCurveTo(29, -12, 30, 0); c.quadraticCurveTo(29, 12, 8, 14); c.lineTo(-18, 14); c.quadraticCurveTo(-26, 14, -25, 11); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.92)"; c.fillRect(-25, -3.5, 14, 7); c.beginPath(); c.moveTo(14, -3.5); c.lineTo(29, -2.5); c.lineTo(29, 2.5); c.lineTo(14, 3.5); c.closePath(); c.fill();
    g = c.createLinearGradient(-10, -9, 12, 9); g.addColorStop(0, "#5b6ba8"); g.addColorStop(.5, "#232748"); g.addColorStop(1, "#11132a"); c.fillStyle = g; rond(c, -12, -9.5, 25, 19, 8); c.fill();
    c.fillStyle = teinte(couleur, .12); rond(c, -7, -6.5, 12, 13, 4); c.fill();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(-17, -10.8); c.lineTo(6, -10.8); c.stroke();
    c.fillStyle = "#fff6c9"; [-9, 9].forEach(function (y) { c.beginPath(); c.arc(23.5, y, 2.4, 0, 7); c.fill(); });
    return t;
  }
  return { IMAGES: IMAGES, NOMS: NOMS, THEMES: THEMES, image: image, pose: pose, charger: charger, fond: fond, tableau: tableau, voiture: voiture, teinte: teinte, rond: rond };
})();
