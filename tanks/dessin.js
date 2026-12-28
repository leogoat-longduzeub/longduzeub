// Les dessins de « Bataille de tanks » : l'arène sur la TV, et le tank du joueur sur son téléphone. Vieux JavaScript (ES5) exprès.
//   var d = Dessin.creer(canvas); d.dessiner(partie, fiches, dt)   fiches : { id: { photo } }
//   Dessin.tank(ctx, x, y, angle, canon, couleur, taille)          un tank seul
var Dessin = (function () {
  "use strict";
  var M = Moteur, T = M.T, L = 1600, H = 900, OX = 50, OY = 106, HAUT = 11, TOUR = Math.PI * 2;
  var COULEURS = ["#ff4d5e", "#3f9bff", "#3ddc84", "#ffc93c", "#b06bff", "#ff8a2b", "#ff6fc4", "#2fd9e6"];
  var CAMPS = [["#ff8a2b", "#ff5a3c", "#ffb84d", "#e8662a"], ["#3f9bff", "#2fc6f0", "#6f7dff", "#2b78e0"]], NOMS_CAMPS = ["Équipe orange", "Équipe bleue"];
  function couleurDe(p, k) { return p.equipes ? CAMPS[k.camp][Math.floor(k.rang / 2) % 4] : COULEURS[k.rang % 8]; }
  function couleurCamp(p, c) { return p.equipes ? CAMPS[c][0] : COULEURS[c % 8]; }
  function nomCamp(p, c) { return p.equipes ? NOMS_CAMPS[c] : p.tanks[c].pseudo; }

  function rvb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  // melange("#ff0000", "#000000", 0.3) : 30 % de noir dans le rouge
  function melange(a, b, q) { a = rvb(a); b = rvb(b); return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * q) + "," + Math.round(a[1] + (b[1] - a[1]) * q) + "," + Math.round(a[2] + (b[2] - a[2]) * q) + ")"; }
  function toile(l, h, e) { var c = document.createElement("canvas"); c.width = Math.ceil(l * e); c.height = Math.ceil(h * e); var x = c.getContext("2d"); x.scale(e, e); return { c: c, x: x, l: l, h: h }; }
  function arrondi(x, a, b, l, h, r) { r = Math.min(r, l / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + l - r, b); x.quadraticCurveTo(a + l, b, a + l, b + r); x.lineTo(a + l, b + h - r); x.quadraticCurveTo(a + l, b + h, a + l - r, b + h); x.lineTo(a + r, b + h); x.quadraticCurveTo(a, b + h, a, b + h - r); x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b); x.closePath(); }
  function boite(x, a, b, l, h, r, f) { arrondi(x, a, b, l, h, r); x.fillStyle = f; x.fill(); }
  function rond(x, a, b, r, f) { x.beginPath(); x.arc(a, b, r, 0, TOUR); x.fillStyle = f; x.fill(); }
  function pente(x, a, b, c, d, h1, h2) { var g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, h1); g.addColorStop(1, h2); return g; }
  function boule(x, a, b, r, clair, moyen, fonce) { var g = x.createRadialGradient(a - r * 0.35, b - r * 0.4, r * 0.05, a, b, r * 1.05); g.addColorStop(0, clair); g.addColorStop(0.45, moyen); g.addColorStop(1, fonce); rond(x, a, b, r, g); }
  function hasardFixe(c, l) { var v = Math.sin(c * 127.1 + l * 311.7) * 43758.5453; return v - Math.floor(v); }

  // ---- Le tank, dessiné pointé vers la droite, centré en 0, rayon 23
  function caisse(x, coul, pas) {
    var i, s, y;
    for (s = -1; s <= 1; s += 2) {
      y = s < 0 ? -23 : 11; boite(x, -25, y, 50, 12, 5, "#14170d"); x.save(); arrondi(x, -25, y, 50, 12, 5); x.clip(); x.fillStyle = "#454b37";
      for (i = -30 + pas * 4; i < 28; i += 8) x.fillRect(i, y, 3.4, 12); x.restore(); x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(-22, y + 1.500, 44, 2);
    }
    boite(x, -23, -16, 46, 32, 9, pente(x, 0, -16, 0, 16, melange(coul, "#ffffff", 0.42), melange(coul, "#111702", 0.42)));
    boite(x, -20, -13, 40, 26, 7, pente(x, -20, -13, 16, 14, melange(coul, "#ffffff", 0.16), melange(coul, "#111702", 0.18)));
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); x.moveTo(-14, -10.500); x.lineTo(12, -10.500); x.stroke();
    x.fillStyle = "rgba(17,23,2,.35)"; for (i = 0; i < 3; i++) x.fillRect(-18 + i * 4, -5, 2.2, 10);
    rond(x, 19, -9, 2.600, "#fff6c9"); rond(x, 19, 9, 2.600, "#fff6c9");
  }
  function tourelle(x, coul) {
    boite(x, 6, -5, 31, 10, 4, pente(x, 0, -5, 0, 5, melange(coul, "#ffffff", 0.5), melange(coul, "#111702", 0.5)));
    boite(x, 31, -7, 9, 14, 3.500, pente(x, 0, -7, 0, 7, melange(coul, "#ffffff", 0.35), melange(coul, "#111702", 0.6)));
    rond(x, 0, 1.500, 14, "rgba(12,17,2,.4)"); boule(x, 0, 0, 13, melange(coul, "#ffffff", 0.75), melange(coul, "#ffffff", 0.06), melange(coul, "#111702", 0.45));
    x.beginPath(); x.ellipse ? x.ellipse(-4, -5.500, 4.500, 2.600, -0.600, 0, TOUR) : x.arc(-4, -5.500, 3, 0, TOUR); x.fillStyle = "rgba(255,255,255,.8)"; x.fill();
  }
  function tank(x, px, py, a, canon, coul, taille) { x.save(); x.translate(px, py); x.scale(taille / 60, taille / 60); x.save(); x.rotate(a); caisse(x, coul, 0); x.restore(); x.rotate(canon); tourelle(x, coul); x.restore(); }

  // ---- Les bonus, dessinés dans un rond de rayon 21
  var TEINTES = { triple: "#ff8a2b", bouclier: "#3f9bff", turbo: "#ffc93c", rebond: "#b06bff", reparation: "#3ddc84" };
  var NOMS = { triple: "Triple tir", bouclier: "Bouclier", turbo: "Turbo", rebond: "Obus rebondissants", reparation: "Réparation" };
  function bonus(x, type, px, py, r) {
    var t = TEINTES[type], i; x.save(); x.translate(px, py); x.scale(r / 21, r / 21);
    boule(x, 0, 0, 21, melange(t, "#ffffff", 0.7), t, melange(t, "#111702", 0.45)); x.fillStyle = x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = x.lineJoin = "round"; x.beginPath();
    if (type === "triple") { for (i = -1; i <= 1; i++) { x.moveTo(-7, i * 3); x.lineTo(9, i * 8); } x.stroke(); }
    else if (type === "bouclier") { x.moveTo(0, -11); x.lineTo(9, -7); x.quadraticCurveTo(9, 6, 0, 12); x.quadraticCurveTo(-9, 6, -9, -7); x.closePath(); x.fill(); }
    else if (type === "turbo") { x.moveTo(3, -12); x.lineTo(-8, 2); x.lineTo(-1, 2); x.lineTo(-3, 12); x.lineTo(8, -2); x.lineTo(1, -2); x.closePath(); x.fill(); }
    else if (type === "rebond") { x.moveTo(-10, -7); x.lineTo(-2, 8); x.lineTo(9, -7); x.stroke(); x.beginPath(); x.moveTo(2, -8); x.lineTo(10, -8); x.lineTo(10, 0); x.stroke(); }
    else { x.moveTo(0, -9); x.lineTo(0, 9); x.moveTo(-9, 0); x.lineTo(9, 0); x.lineWidth = 6; x.stroke(); }
    x.restore();
  }
  function coeur(x, px, py, t, plein) { x.save(); x.translate(px, py); x.scale(t / 20, t / 20); x.beginPath(); x.moveTo(0, 8); x.bezierCurveTo(-14, -2, -8, -12, 0, -5); x.bezierCurveTo(8, -12, 14, -2, 0, 8); x.fillStyle = plein ? "#ff5b70" : "rgba(255,255,255,.17)"; x.fill(); x.restore(); }

  // ---- Le décor
  function bloc(x, c, l, g) {
    var a = c * T, b = l * T, t = g[l][c], h = hasardFixe(c, l), i;
    if (t === "#") {
      boite(x, a, b + 4, T, T - 4, 8, "#212613"); boite(x, a, b - HAUT, T, T, 9, pente(x, 0, b - HAUT, 0, b + T - HAUT, "#b4b9a2", "#5c6645"));
      boite(x, a + 5, b - HAUT + 5, T - 10, T - 10, 6, pente(x, a, b, a + T, b + T, "#8d9578", "#646e4d")); x.fillStyle = "rgba(255,255,255,.5)"; x.fillRect(a + 9, b - HAUT + 2, T - 18, 2);
      for (i = 0; i < 4; i++) rond(x, a + (i % 2 ? T - 13 : 13), b - HAUT + (i > 1 ? T - 13 : 13), 2.700, "#ccd3c1");
    } else if (t === "x") {
      boite(x, a + 1, b + 4, T - 2, T - 5, 7, "#4d1b30"); boite(x, a + 1, b - HAUT, T - 2, T - 1, 8, "#7a2f3c");
      var y = b - HAUT; for (i = 0; i < 3; i++) { var d = i % 2 ? 0 : 1, n = d ? 2 : 3, k, lg = [[27, 27], [14, 26, 12]][d ? 0 : 1], px = a + 3; for (k = 0; k < n; k++) { boite(x, px, y + 3 + i * 18.500, lg[k], 16, 4, pente(x, 0, y + i * 18.500, 0, y + 18 + i * 18.500, h > 0.5 ? "#f08a68" : "#e87f66", "#b8494f")); x.fillStyle = "rgba(255,255,255,.28)"; x.fillRect(px + 4, y + 4.500 + i * 18.500, lg[k] - 8, 1.800); px += lg[k] + 1.500; } }
    }
  }
  function buisson(x, c, l) { var a = c * T + 30, b = l * T + 30, i, h, pts = [[-15, -12, 19], [15, -13, 19], [-16, 12, 19], [16, 13, 19], [0, 0, 22]]; for (i = 0; i < 5; i++) { h = (hasardFixe(c * 5 + i, l) - 0.5) * 6; boule(x, a + pts[i][0] + h, b + pts[i][1] - h - 4, pts[i][2], "#a7f3a0", "#35b56a", "#0f5f4a"); } }
  function sol(x, p) {
    var c, l, g = p.grille, a, b, e; boite(x, OX - 12, OY - 12, M.L + 24, M.H + 24, 22, "#66714f"); boite(x, OX - 12, OY - 8, M.L + 24, M.H + 20, 22, "#31391d"); boite(x, OX - 2, OY - 2, M.L + 4, M.H + 4, 10, "#1e250f");
    x.save(); x.translate(OX, OY);
    for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) { a = c * T; b = l * T; x.fillStyle = (c + l) % 2 ? "#272e16" : "#2c3419"; x.fillRect(a, b, T, T); if (hasardFixe(c, l) > 0.86) { rond(x, a + 14 + hasardFixe(l, c) * 30, b + 20 + hasardFixe(l + 3, c) * 20, 3.500, "#363f20"); rond(x, a + 34, b + 40, 2.500, "#363f20"); } }
    e = x.createRadialGradient(M.L / 2, M.H / 2, 150, M.L / 2, M.H / 2, 950); e.addColorStop(0, "rgba(200,215,140,.14)"); e.addColorStop(1, "rgba(8,12,1,.42)"); x.fillStyle = e; x.fillRect(0, 0, M.L, M.H);
    // l'eau, d'un seul tenant
    x.fillStyle = "#181f04"; for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (g[l][c] === "~") x.fillRect(c * T - 4, l * T - 4, T + 8, T + 8);
    for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (g[l][c] === "~") { x.fillStyle = l && g[l - 1][c] === "~" ? "#2a86d8" : pente(x, 0, l * T, 0, l * T + 30, "#1a4f9e", "#2a86d8"); x.fillRect(c * T, l * T, T + 0.500, T + 0.500); }
    x.strokeStyle = "rgba(190,235,255,.55)"; x.lineWidth = 3; x.lineCap = "round"; for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (g[l][c] === "~") { a = c * T + 12 + hasardFixe(c, l) * 14; b = l * T + 20 + hasardFixe(l, c) * 24; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 7, b - 6, a + 14, b); x.quadraticCurveTo(a + 21, b + 6, a + 28, b); x.stroke(); }
    // ombre portée des murs
    x.fillStyle = "rgba(6,9,1,.34)"; for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (g[l][c] === "#") { arrondi(x, c * T + 6, l * T + 6, T + 4, T + 4, 8); x.fill(); }
    x.restore();
  }
  function anneau(c, l) { return Math.min(c, l, M.COLS - 1 - c, M.LIGS - 1 - l); }
  function lave(x, n) {
    var c, l, a, b, h; x.save(); x.translate(OX, OY);
    for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (anneau(c, l) === n) { a = c * T; b = l * T; h = hasardFixe(c, l); x.fillStyle = pente(x, a, b, a + T, b + T, h > 0.5 ? "#ff7a2a" : "#ff5a2e", h > 0.5 ? "#e8333f" : "#ff8f2f"); x.fillRect(a, b, T + 0.500, T + 0.500); x.fillStyle = "#5c1631"; arrondi(x, a + 6 + h * 10, b + 8 + h * 14, 22, 15, 6); x.fill(); arrondi(x, a + 34 - h * 8, b + 36 - h * 6, 17, 13, 5); x.fill(); rond(x, a + 44, b + 14 + h * 8, 4, "#ffd76a"); }
    x.restore();
  }

  function creer(canvas) {
    var x = canvas.getContext("2d"), ech = 1, couche = {}, images = {}, photos = {}, vu = null, grains = [], secousse = 0, horloge = 0, annonces = [], trace = 0, lents = 0, qualite = 1, laveVue = 0, compte = 0;
    function taille() {
      var l = window.innerWidth, h = window.innerHeight, w = Math.min(l, h * 16 / 9), dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.style.width = Math.round(w) + "px"; canvas.style.height = Math.round(w * 9 / 16) + "px";
      var e = Math.max(0.4, Math.min(1.2, w * dpr / L) * qualite); if (Math.abs(e - ech) < 0.01 && couche.sol) return; ech = e; canvas.width = Math.round(L * ech); canvas.height = Math.round(H * ech); couche = {}; images = {}; vu = null;
    }
    function image(cle, l, h, fn) { if (!images[cle]) { var t = toile(l, h, ech); t.x.translate(l / 2, h / 2); fn(t.x); images[cle] = t; } return images[cle]; }
    function poser(t, px, py, a, e) { x.save(); x.translate(px, py); if (a) x.rotate(a); if (e) x.scale(e, e); x.drawImage(t.c, -t.l / 2, -t.h / 2, t.l, t.h); x.restore(); }
    function preparer(p) {
      vu = p.grille; laveVue = 0; grains = []; annonces = []; couche.sol = toile(L, H, ech); couche.murs = toile(L, H, ech); sol(couche.sol.x, p); murs(p);
    }
    function murs(p) {
      var m = couche.murs, c, l; m.x.clearRect(0, 0, L, H); m.x.save(); m.x.translate(OX, OY);
      m.x.fillStyle = "rgba(6,9,1,.34)"; for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (p.grille[l][c] === "x") { arrondi(m.x, c * T + 6, l * T + 6, T + 4, T + 4, 8); m.x.fill(); }
      for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) bloc(m.x, c, l, p.grille);
      for (l = 0; l < M.LIGS; l++) for (c = 0; c < M.COLS; c++) if (p.grille[l][c] === "b") buisson(m.x, c, l); m.x.restore();
    }
    function grain(px, py, n, coul, force, vie, r) { var i, a, v; for (i = 0; i < n && grains.length < 260; i++) { a = Math.random() * TOUR; v = force * (0.3 + Math.random()); grains.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vie: vie * (0.6 + Math.random() * 0.6), r: r * (0.5 + Math.random()), c: coul[i % coul.length] }); } }
    function onde(px, py, r, coul) { grains.push({ onde: true, x: px, y: py, vx: 0, vy: 0, t: 0, vie: 0.45, r: r, c: coul }); }
    function annoncer(t, coul) { annonces.push({ t: t, c: coul || "#fff", age: 0 }); if (annonces.length > 2) annonces.shift(); }
    function brulure(px, py, r) { var s = couche.sol.x, g = s.createRadialGradient(OX + px, OY + py, 2, OX + px, OY + py, r); g.addColorStop(0, "rgba(6,8,2,.6)"); g.addColorStop(1, "rgba(6,8,2,0)"); rond(s, OX + px, OY + py, r, g); }

    // À appeler après chaque pas du moteur : transforme ses évènements en effets.
    function reagir(p) {
      var i, e, k, a, coul, refaire = false; if (p.grille !== vu || !couche.sol) return;
      for (i = 0; i < p.evenements.length; i++) {
        e = p.evenements[i]; k = e.id ? M.trouver(p, e.id) : null; coul = k ? couleurDe(p, k) : "#fff";
        if (e.t === "tir") grain(e.x, e.y, 5, ["#fff3b0", "#ffb347", "#daddd3"], 90, 0.25, 6);
        else if (e.t === "eclat") grain(e.x, e.y, 6, ["#ffd97a", "#ff9a3c", "#cacdc2"], 130, 0.3, 4);
        else if (e.t === "rebond") grain(e.x, e.y, 3, ["#fff", "#ccd3c1"], 110, 0.2, 3);
        else if (e.t === "brique") { grain(e.x, e.y, 14, ["#e87f66", "#b8494f", "#7a2f3c"], 170, 0.55, 8); refaire = true; }
        else if (e.t === "touche") { grain(e.x, e.y, 14, [coul, "#fff", "#ffb347"], 210, 0.45, 6); onde(e.x, e.y, 48, "#fff"); secousse = Math.max(secousse, 5); }
        else if (e.t === "bouclier") { onde(e.x, e.y, 60, "#7cc0ff"); grain(e.x, e.y, 10, ["#bfe2ff", "#3f9bff"], 200, 0.4, 5); }
        else if (e.t === "mort") { grain(e.x, e.y, 26, ["#fff3b0", "#ffb347", "#ff5a2e"], 260, 0.7, 15); grain(e.x, e.y, 16, [coul, melange(coul, "#111702", 0.5)], 330, 0.8, 8); onde(e.x, e.y, 105, "#ffd97a"); brulure(e.x, e.y, 58); secousse = 15; a = e.par && e.par !== e.id ? M.trouver(p, e.par) : null; annoncer(a ? a.pseudo + " détruit " + k.pseudo : k.pseudo + (e.par ? " s'est détruit tout seul" : " a fondu dans la lave"), a ? couleurDe(p, a) : coul); }
        else if (e.t === "bombe") { grain(e.x, e.y, 24, ["#fff3b0", "#ff9a3c", "#8b9180"], 240, 0.6, 15); onde(e.x, e.y, M.RAYON_BOMBE, "#ffb347"); brulure(e.x, e.y, 70); secousse = Math.max(secousse, 9); }
        else if (e.t === "bonus") { onde(e.x, e.y, 55, TEINTES[e.type]); grains.push({ mot: NOMS[e.type], x: e.x, y: e.y - 46, vx: 0, vy: -34, t: 0, vie: 1.1, r: 0, c: "#fff" }); }
        else if (e.t === "lave") { while (laveVue < e.n) lave(couche.sol.x, laveVue++); if (e.n === 1) annoncer("La lave arrive, restez au centre !", "#ff8f2f"); secousse = Math.max(secousse, 5); }
        else if (e.t === "partez") annonces = [];
      }
      if (refaire) murs(p);
    }

    function texte(t, px, py, s, coul, ou, poids) { x.font = (poids || 700) + " " + s + "px 'Host Grotesk', Arial, sans-serif"; x.textAlign = ou || "center"; x.fillStyle = coul; x.fillText(t, px, py); }
    function couper(t, s, max, poids) { x.font = (poids || 700) + " " + s + "px 'Host Grotesk', Arial, sans-serif"; if (x.measureText(t).width <= max) return t; while (t.length > 1 && x.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; }
    function portrait(p, k, fiches, px, py, r) {
      var f = fiches && fiches[k.id], s = f && f.photo, i = s && (photos[k.id] || (photos[k.id] = { s: "" })), coul = couleurDe(p, k);
      rond(x, px, py, r, coul); if (i && i.s !== s) { i.s = s; i.i = new Image(); i.i.src = s; }
      if (i && i.i.complete && i.i.naturalWidth) { x.save(); x.beginPath(); x.arc(px, py, r - 3, 0, TOUR); x.clip(); x.drawImage(i.i, px - r, py - r, 2 * r, 2 * r); x.restore(); }
      else poser(image("t" + coul, 60, 60, function (y) { tank(y, -3, 0, 0, 0, "#ffffff", 46); }), px, py, -0.6, r / 26);
    }
    function bandeau(p, fiches) {
      var n = p.tanks.length, l = Math.min(300, 1500 / n), i, k, px, y = 12, h = 74, f, coul, j, ordre = p.tanks.slice(); if (p.equipes) ordre.sort(function (a, b) { return a.camp - b.camp || a.rang - b.rang; });
      for (i = 0; i < n; i++) {
        k = ordre[i]; px = 800 + (i - n / 2) * l + 5; f = l - 10; coul = couleurDe(p, k); x.globalAlpha = k.vivant ? 1 : 0.5; boite(x, px, y, f, h, 20, "#262d16"); boite(x, px, y + h - 6, f, 6, 3, coul); x.globalAlpha = 1;
        portrait(p, k, fiches, px + 36, y + 35, 25); 
        texte(couper(k.pseudo, 24, f - 78), px + 70, y + 32, 24, k.vivant ? "#fff" : "#abb0a1", "left");
        if (k.vivant && !k.absent) for (j = 0; j < M.VIES; j++) coeur(x, px + 78 + j * 23, y + 52, 20, j < k.vies); else texte(k.absent ? "Absent" : "Détruit", px + 70, y + 57, 19, "#abb0a1", "left", 500);
        if (!p.equipes) texte(p.camps[k.camp].points, px + f - 14, y + 62, 32, coul, "right", 800);
      }
    }
    function nom(p, k, py) { var s = 23, t = k.pseudo; x.font = "700 " + s + "px 'Host Grotesk', Arial, sans-serif"; var l = x.measureText(t).width; boite(x, k.x - l / 2 - 9, py - 20, l + 18, 27, 13, "rgba(15,20,4,.72)"); texte(t, k.x, py + 1, s, melange(couleurDe(p, k), "#ffffff", 0.45)); }

    function dessiner(p, fiches, dt) {
      var i, k, o, g, a, q, coul, b; taille(); if (p.grille !== vu || !couche.sol) { preparer(p); while (laveVue < p.lave) lave(couche.sol.x, laveVue++); }
      horloge += dt;
      // TV lente : on baisse la finesse de l'image plutôt que la fluidité
      if (dt > 0.04 && dt < 0.25) lents++; else lents = Math.max(0, lents - 0.35); if (++compte > 90 && lents > 45 && qualite > 0.5) { qualite -= 0.2; lents = 0; compte = 0; couche.sol = null; taille(); preparer(p); while (laveVue < p.lave) lave(couche.sol.x, laveVue++); }
      x.setTransform(ech, 0, 0, ech, 0, 0); x.fillStyle = "#181b10"; x.fillRect(0, 0, L, H); secousse = Math.max(0, secousse - dt * 32);
      x.save(); if (secousse > 0.3) x.translate((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse); x.drawImage(couche.sol.c, 0, 0, L, H); x.translate(OX, OY);
      // prochaine bande de lave : elle clignote avant de tomber
      a = M.prochaineLave(p); if (a !== null && a < 3 && p.phase === "jeu") { x.fillStyle = "rgba(255,90,46," + (0.18 + 0.16 * Math.sin(horloge * 11)) + ")"; q = p.lave * T; x.fillRect(q, q, M.L - 2 * q, T); x.fillRect(q, M.H - q - T, M.L - 2 * q, T); x.fillRect(q, q + T, T, M.H - 2 * q - 2 * T); x.fillRect(M.L - q - T, q + T, T, M.H - 2 * q - 2 * T); }
      for (i = 0; i < p.caisses.length; i++) { k = p.caisses[i]; a = Math.min(1, k.age * 4); rond(x, k.x, k.y + 20, 17 * a, "rgba(6,9,1,.35)"); poser(image("b" + k.type, 52, 52, function (y) { bonus(y, k.type, 0, 0, 22); }), k.x, k.y - 4 + Math.sin(horloge * 4 + k.x) * 3, 0, a); }
      // traces de chenilles, gardées sur le sol
      trace += dt; if (trace > 0.09) { trace = 0; b = couche.sol.x; b.fillStyle = "rgba(8,12,2,.2)"; for (i = 0; i < p.tanks.length; i++) { k = p.tanks[i]; if (!k.vivant || k.tx !== undefined && Math.abs(k.tx - k.x) + Math.abs(k.ty - k.y) < 3) continue; k.tx = k.x; k.ty = k.y; b.save(); b.translate(OX + k.x, OY + k.y); b.rotate(k.a); b.fillRect(-20, -22, 6, 9); b.fillRect(-20, 13, 6, 9); b.restore(); } }
      for (i = 0; i < p.tanks.length; i++) {
        k = p.tanks[i]; if (!k.vivant) continue; coul = couleurDe(p, k); q = Math.floor(k.marche / 4) % 2;
        rond(x, k.x + 4, k.y + 7, 25, "rgba(6,9,1,.38)"); if (k.turbo > 0) { rond(x, k.x - Math.cos(k.a) * 26, k.y - Math.sin(k.a) * 26, 9 + Math.random() * 5, "rgba(255,201,60,.8)"); }
        poser(image("c" + q + coul, 60, 60, (function (c, z) { return function (y) { caisse(y, c, z); }; })(coul, q)), k.x, k.y, k.a, 1.12);
        poser(image("o" + coul, 90, 90, (function (c) { return function (y) { tourelle(y, c); }; })(coul)), k.x - Math.cos(k.canon) * k.recul * 5, k.y - Math.sin(k.canon) * k.recul * 5, k.canon, 1.12);
        if (k.abri > 0.2) rond(x, k.x, k.y, 26, "rgba(255,255,255," + (k.abri * 1.2) + ")");
        if (k.bouclier) { rond(x, k.x, k.y, 34, "rgba(99,180,255,.2)"); x.strokeStyle = "rgba(170,220,255,.95)"; x.lineWidth = 3; x.stroke(); }
      }
      for (i = 0; i < p.obus.length; i++) { o = p.obus[i]; coul = o.or ? "#d9b0ff" : "#ffe08a"; x.strokeStyle = o.or ? "rgba(176,107,255,.5)" : "rgba(255,179,71,.5)"; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(o.x - o.vx * 0.045, o.y - o.vy * 0.045); x.lineTo(o.x, o.y); x.stroke(); rond(x, o.x, o.y, 7.500, coul); rond(x, o.x - 1.500, o.y - 2, 3.200, "#fff"); }
      x.drawImage(couche.murs.c, -OX, -OY, L, H);
      for (i = 0; i < p.bombes.length; i++) { b = p.bombes[i]; a = 1 - b.t / 1.25; x.strokeStyle = "#ff5a2e"; x.lineWidth = 4; rond(x, b.x, b.y, M.RAYON_BOMBE, "rgba(255,70,50,.2)"); x.stroke(); rond(x, b.x, b.y, M.RAYON_BOMBE * a, "rgba(255,70,50,.3)"); q = (1 - a) * 190; rond(x, b.x + 4, b.y - q, 13, "#14170d"); rond(x, b.x + 1, b.y - q - 4, 4, "#8b9180"); }
      for (i = grains.length - 1; i >= 0; i--) {
        g = grains[i]; g.t += dt; a = g.t / g.vie; if (a >= 1) { grains.splice(i, 1); continue; } g.x += g.vx * dt; g.y += g.vy * dt; if (!g.mot) { g.vx *= 1 - 2.5 * dt; g.vy *= 1 - 2.5 * dt; } x.globalAlpha = 1 - a;
        if (g.onde) { x.strokeStyle = g.c; x.lineWidth = 7 * (1 - a); x.beginPath(); x.arc(g.x, g.y, g.r * Math.sqrt(a), 0, TOUR); x.stroke(); } else if (g.mot) texte(g.mot, g.x, g.y, 26, "#fff", "center", 800); else rond(x, g.x, g.y, g.r * (1 - a * 0.6), g.c); x.globalAlpha = 1;
      }
      for (i = 0; i < p.tanks.length; i++) {
        k = p.tanks[i]; coul = couleurDe(p, k);
        if (k.vivant) { b = Math.floor(k.x / T); q = Math.floor(k.y / T); if ((p.grille[q] || [])[b] !== "b" || p.phase === "compte") nom(p, k, k.y > 70 ? k.y - 40 : k.y + 56); if (p.phase === "compte") { a = 34 + 10 * Math.abs(Math.sin(horloge * 5)); x.strokeStyle = coul; x.lineWidth = 5; x.beginPath(); x.arc(k.x, k.y, a, 0, TOUR); x.stroke(); } }
        else if (p.phase === "jeu" && !k.robot) { x.strokeStyle = coul; x.lineWidth = 4; x.globalAlpha = k.recharge > 0 ? 0.45 : 1; x.beginPath(); x.arc(k.viseurX, k.viseurY, 22, 0, TOUR); for (a = 0; a < 4; a++) { q = a * Math.PI / 2; x.moveTo(k.viseurX + Math.cos(q) * 14, k.viseurY + Math.sin(q) * 14); x.lineTo(k.viseurX + Math.cos(q) * 32, k.viseurY + Math.sin(q) * 32); } x.stroke(); texte(k.pseudo, k.viseurX, k.viseurY - 38, 20, coul); x.globalAlpha = 1; }
      }
      x.restore(); if (p.demo) return; bandeau(p, fiches);
      b = 838; o = -46; for (i = 0; i < p.tanks.length; i++) { k = p.tanks[i]; if (k.vivant && k.y > 640 && k.x > 430 && k.x < 1070) { b = 118; o = 46; } } // jamais par-dessus un tank
      for (i = annonces.length - 1; i >= 0; i--) { a = annonces[i]; a.age += dt; if (a.age > 3) { annonces.splice(i, 1); continue; } x.globalAlpha = Math.min(1, (3 - a.age) * 2); x.font = "700 26px 'Host Grotesk', Arial, sans-serif"; q = x.measureText(a.t).width; boite(x, 800 - q / 2 - 22, b + (annonces.length - 1 - i) * o, q + 44, 40, 20, "rgba(15,20,4,.86)"); texte(a.t, 800, b + 29 + (annonces.length - 1 - i) * o, 26, a.c); x.globalAlpha = 1; }
      if (p.phase === "compte") depart(p); else if (p.phase === "bilan" && p.attente < 4) bilan(p, fiches, false); else if (p.phase === "fin") bilan(p, fiches, true);
    }
    function depart(p) {
      var n = Math.max(1, Math.ceil(p.attente)), q = 1 - (n - p.attente); if (n > 3) { n = 3; q = 1; }
      boite(x, 520, 300, 560, 330, 40, "rgba(19,25,6,.9)"); texte(p.manche > p.manches ? "Manche décisive" : "Manche " + p.manche + " sur " + p.manches, 800, 366, 44, "#fff"); texte(p.nom, 800, 410, 30, "#b5bba9", "center", 500);
      x.save(); x.translate(800, 535); q = 0.8 + 0.35 * Math.max(0, q); x.scale(q, q); texte(n, 0, 58, 170, "#ffc93c", "center", 900); x.restore();
    }
    function bilan(p, fiches, fin) {
      var l = [], i, k, y, n, h, titre, coul = "#fff", max = 1, g, j, m, px; for (i = 0; i < p.camps.length; i++) { l.push(i); max = Math.max(max, p.camps[i].points); } l.sort(function (a, b) { return p.camps[b].points - p.camps[a].points; });
      x.fillStyle = "rgba(11,15,3,.66)"; x.fillRect(0, 0, L, H); n = l.length; h = Math.min(80, 540 / n); y = 450 - (n * h + 150) / 2;
      if (fin) { m = M.meilleurs(p); titre = m.length > 1 ? "Égalité !" : nomCamp(p, m[0]) + (p.equipes ? " gagne la partie !" : " gagne la partie !"); coul = m.length > 1 ? "#fff" : couleurCamp(p, m[0]); } else { titre = p.gagnant === null ? "Tout le monde a explosé !" : nomCamp(p, p.gagnant) + " gagne la manche"; coul = p.gagnant === null ? "#fff" : couleurCamp(p, p.gagnant); }
      boite(x, 300, y - 24, 1000, n * h + 190, 44, "#212712"); texte(couper(titre, 56, 920, 800), 800, y + 52, 56, coul, "center", 800);
      for (i = 0; i < n; i++) {
        k = l[i]; g = y + 96 + i * h; coul = couleurCamp(p, k); px = 350; boite(x, px, g, 900, h - 10, 18, "#2d351a"); boite(x, px, g, 110 + 790 * p.camps[k].points / max, h - 10, 18, melange(coul, "#191f0b", 0.45));
        if (p.equipes) { m = 0; for (j = 0; j < p.tanks.length; j++) if (p.tanks[j].camp === k) { portrait(p, p.tanks[j], fiches, px + 42 + m * 56, g + (h - 10) / 2, (h - 10) / 2 - 7); m++; } texte(nomCamp(p, k), px + 60 + m * 56, g + (h - 10) / 2 + 12, 34, "#fff", "left"); }
        else { portrait(p, p.tanks[k], fiches, px + 42, g + (h - 10) / 2, (h - 10) / 2 - 6); texte(couper(p.tanks[k].pseudo, 34, 420), px + 90, g + (h - 10) / 2 + 12, 34, "#fff", "left"); texte(p.tanks[k].detruits + (p.tanks[k].detruits > 1 ? " tanks détruits" : " tank détruit"), 1160, g + (h - 10) / 2 + 9, 24, "#d6d9ce", "right", 500); }
        texte(p.camps[k].points, 1228, g + (h - 10) / 2 + 14, 42, "#fff", "right", 800);
      }
      texte(fin ? "L'hôte peut lancer une revanche sur son téléphone" : "Tank détruit : 1 point.  Dernier debout : 3 points.", 800, y + n * h + 138, 27, "#b5bba9", "center", 500);
    }
    taille(); return { dessiner: dessiner, reagir: reagir };
  }
  return { creer: creer, tank: tank, bonus: bonus, COULEURS: COULEURS, couleurDe: couleurDe, couleurCamp: couleurCamp, nomCamp: nomCamp, NOMS: NOMS, TEINTES: TEINTES };
})();
