// Course de fous : les circuits et la conduite. La TV fait tourner ce fichier, les téléphones n'en lisent que les listes.
// ES5 (navigateurs de TV anciens). Le monde fait 1600 x 900, les vitesses sont en unités par seconde, les angles en radians.
var Moteur = (function () {
  "use strict";
  var PAS = 1 / 60, POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
  var COULEURS = ["#ff4d5e", "#3d8bff", "#ffc92e", "#3ddc6a", "#a45cff", "#ff8a2a", "#ff6fc4", "#2fdce0"];
  var OBJETS = {
    turbo: { nom: "Turbo", aide: "Un grand coup de vitesse" },
    banane: { nom: "Banane", aide: "Tombe derrière toi" },
    poule: { nom: "Poule folle", aide: "Fonce sur la voiture de devant" },
    eclair: { nom: "Éclair", aide: "Rétrécit tous ceux de devant" },
    tornade: { nom: "Tornade", aide: "Inverse le volant du premier" },
    bouclier: { nom: "Bouclier", aide: "Rien ne te touche" }
  };
  var FOLIES = {
    vaches: { nom: "Des vaches !", aide: "Évite-les", duree: 9 },
    verglas: { nom: "Verglas !", aide: "Tout le monde glisse", duree: 8 },
    geant: { nom: "Voitures géantes !", aide: "Pousse les autres", duree: 9 },
    turbo: { nom: "Turbo pour tous !", aide: "Accroche-toi", duree: 5 }
  };
  // Le grand tableau (chrono, tours, record) tient dans un creux du circuit.
  // Points de passage dans le sens de la course. Le départ est au premier point.
  var CIRCUITS = {
    prairie: { nom: "La prairie", tableau: [1170, 540], demi: 56, tours: 5, points: [[620, 775], [1000, 780], [1330, 750], [1475, 590], [1420, 380], [1230, 225], [1000, 260], [900, 430], [740, 540], [560, 460], [480, 290], [310, 190], [150, 300], [130, 520], [260, 720]], accel: [.12, .62], huile: [.4] },
    desert: { nom: "Le désert", tableau: [1390, 195], demi: 54, tours: 4, points: [[560, 790], [960, 795], [1310, 785], [1475, 655], [1370, 510], [1170, 470], [1080, 300], [900, 195], [720, 290], [698, 460], [650, 575], [565, 620], [480, 575], [432, 460], [392, 285], [250, 205], [125, 330], [125, 560], [180, 725], [340, 785]], accel: [.1, .55], huile: [.33, .74] },
    banquise: { nom: "La banquise", tableau: [1150, 520], demi: 62, tours: 5, glisse: 3.2, points: [[640, 780], [930, 725], [1210, 785], [1430, 700], [1465, 470], [1340, 270], [1140, 215], [950, 300], [780, 430], [600, 310], [390, 210], [185, 290], [155, 490], [215, 690], [400, 780]], accel: [.05, .5], huile: [] },
    ville: { nom: "La ville de nuit", tableau: [390, 500], demi: 54, tours: 5, points: [[330, 780], [560, 715], [800, 490], [1040, 265], [1290, 190], [1470, 320], [1480, 560], [1370, 750], [1120, 760], [800, 490], [540, 265], [300, 190], [130, 320], [120, 600], [180, 740]], accel: [.08, .58], huile: [.35] },
    foret: { nom: "La forêt", tableau: [1010, 590], demi: 54, tours: 4, points: [[560, 790], [950, 795], [1300, 780], [1470, 660], [1440, 480], [1250, 430], [1180, 300], [1000, 200], [820, 260], [800, 420], [700, 560], [560, 540], [500, 390], [400, 240], [220, 220], [120, 360], [130, 580], [250, 750]], accel: [.7], huile: [.36], sauts: [.11], racc: [{ de: [905, 216], a: [385, 226], points: [[760, 205], [560, 190]] }] },
    plage: { nom: "La plage", tableau: [1050, 597], demi: 50, tours: 4, points: [[560, 795], [960, 795], [1320, 785], [1475, 650], [1420, 460], [1200, 400], [900, 400], [600, 400], [330, 395], [165, 310], [240, 195], [450, 185], [610, 270], [655, 420], [620, 570], [470, 630], [300, 585], [165, 605], [110, 690], [165, 772], [300, 797]], accel: [.05, .56], huile: [.27], sauts: [.405] },
    canyon: { nom: "Le canyon", tableau: [760, 592], demi: 52, tours: 4, points: [[500, 795], [820, 790], [1070, 700], [1230, 780], [1410, 760], [1490, 600], [1390, 440], [1480, 290], [1330, 190], [1060, 210], [940, 350], [760, 420], [620, 300], [430, 200], [200, 240], [140, 430], [235, 525], [262, 605], [215, 690], [250, 765], [350, 793]], accel: [.3, .47], huile: [.6], sauts: [.036], racc: [{ de: [455, 206], a: [264, 600], points: [[360, 310], [300, 460]] }] }
  };
  // Un raccourci (racc) est un sentier étroit et boueux : plus court, mais on y roule moins vite. Un saut fait passer par-dessus tout le reste.
  var SENTIER = 27, BOUE = .74, VOL = .8;

  function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ecart(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }

  // La ligne du milieu : un point tous les 8 environ, avec sa direction.
  var gardees = {};
  function piste(id) {
    if (gardees[id]) return gardees[id];
    var c = CIRCUITS[id], P = c.points, m = P.length, brut = [], i, k, t, a, b, d, e, l = [0], n, L, r = [], j = 0, u;
    for (i = 0; i < m; i++) for (k = 0; k < 40; k++) {
      t = k / 40; a = P[(i + m - 1) % m]; b = P[i]; d = P[(i + 1) % m]; e = P[(i + 2) % m];
      brut.push([0, 1].map(function (q) { return .5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t); }));
    }
    brut.push(brut[0]); for (i = 1; i < brut.length; i++) l.push(l[i - 1] + Math.sqrt(Math.pow(brut[i][0] - brut[i - 1][0], 2) + Math.pow(brut[i][1] - brut[i - 1][1], 2)));
    L = l[l.length - 1]; n = Math.round(L / 8);
    for (i = 0; i < n; i++) { u = L * i / n; while (l[j + 1] < u) j++; t = (u - l[j]) / (l[j + 1] - l[j]); r.push({ x: brut[j][0] + (brut[j + 1][0] - brut[j][0]) * t, y: brut[j][1] + (brut[j + 1][1] - brut[j][1]) * t }); }
    for (i = 0; i < n; i++) { a = r[(i + n - 1) % n]; b = r[(i + 1) % n]; d = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)); r[i].tx = (b.x - a.x) / d; r[i].ty = (b.y - a.y) / d; r[i].a = Math.atan2(r[i].ty, r[i].tx); }
    return gardees[id] = { id: id, nom: c.nom, p: r, n: n, longueur: L, demi: c.demi, glisse: c.glisse || 7, tours: c.tours, tableau: c.tableau, accel: c.accel, huile: c.huile, sauts: c.sauts || [], racc: (c.racc || []).map(function (q) { return sentier(r, n, q); }) };
  }
  // Le point de la piste le plus proche d'un lieu.
  function voisin(r, n, x, y) { var i, d, m = 1e9, b = 0; for (i = 0; i < n; i++) { d = (r[i].x - x) * (r[i].x - x) + (r[i].y - y) * (r[i].y - y); if (d < m) { m = d; b = i; } } return b; }
  // Le sentier, un point tous les 8 : il part de la piste au point « i » et la retrouve « saute » points plus loin.
  function sentier(r, n, q) {
    var a = voisin(r, n, q.de[0], q.de[1]), b = voisin(r, n, q.a[0], q.a[1]), P = [r[(a + n - 12) % n], r[a]].concat(q.points.map(function (z) { return { x: z[0], y: z[1] }; })).concat([r[b], r[(b + 12) % n]]), l = [], s = [], i, k, t, g, m;
    function c(z) { return .5 * (2 * P[i][z] + (P[i + 1][z] - P[i - 1][z]) * t + (2 * P[i - 1][z] - 5 * P[i][z] + 4 * P[i + 1][z] - P[i + 2][z]) * t * t + (3 * P[i][z] - P[i - 1][z] - 3 * P[i + 1][z] + P[i + 2][z]) * t * t * t); }
    for (i = 1; i < P.length - 2; i++) for (k = 0; k < 60; k++) { t = k / 60; l.push({ x: c("x"), y: c("y") }); } l.push(r[b]);
    for (i = 0, g = -8; i < l.length; i++) { if (i) g += Math.sqrt(Math.pow(l[i].x - l[i - 1].x, 2) + Math.pow(l[i].y - l[i - 1].y, 2)); if (g >= 0 || !i) { s.push({ x: l[i].x, y: l[i].y }); g = -8; } }
    m = s.length; for (i = 0; i < m; i++) { k = s[Math.max(0, i - 1)]; t = s[Math.min(m - 1, i + 1)]; g = Math.sqrt((t.x - k.x) * (t.x - k.x) + (t.y - k.y) * (t.y - k.y)) || 1; s[i].tx = (t.x - k.x) / g; s[i].ty = (t.y - k.y) / g; s[i].a = Math.atan2(s[i].ty, s[i].tx); }
    return { i: a, saute: (b - a + n) % n, p: s, n: m, demi: SENTIER };
  }

  // o : { circuit, tours, joueurs: [{ id, robot }], aide, folies, hasard }
  function course(o) {
    var T = piste(o.circuit), P = T.p, n = T.n, D = T.demi, alea = o.hasard || Math.random, elan = o.elan !== false;
    var C = { piste: T, tours: o.tours || T.tours, temps: 0, voitures: [], caisses: [], bananes: [], poules: [], vaches: [], folie: null, finie: false, arrivees: 0, evenements: [] };
    var prochaine = 13 + alea() * 4, avant = "", reste = 0, premier = 0, parId = {};
    function dire(type, plus) { plus = plus || {}; plus.type = type; C.evenements.push(plus); }
    function lieu(part, cote) { var q = P[((Math.round(part * n) % n) + n) % n]; return { x: q.x - q.ty * cote, y: q.y + q.tx * cote, a: q.a }; }

    o.joueurs.forEach(function (j, i) {
      var recul = 9 + Math.floor(i / 2) * 9 + (i % 2) * 4, l = lieu((n - recul) / n, (i % 2 ? 1 : -1) * D * .42);
      var v = { id: j.id, robot: !!j.robot, auto: !!j.robot, rang: i, x: l.x, y: l.y, a: l.a, vx: 0, vy: 0, v: 0, i: n - recul, prog: -recul, cote: 0, d: 0, f: false, ordre: 0, objet: null, place: i + 1, tour: 1, fini: 0, taille: 1,
        turbo: 0, tourne: 0, abri: 0, bouclier: 0, mini: 0, tournis: 0, huile: 0, envers: 0, attente: 0, visee: (alea() - .5) * D, talent: .86 + alea() * .1, vol: 0, racc: null, k: 0, tente: -1, angle: 0, horsPiste: false, tours: 0, debutTour: 0, tourAuto: false, meilleur: 0 };
      C.voitures.push(v); parId[j.id] = v;
    });
    [.2, .47, .8].forEach(function (part) { [-.6, 0, .6].forEach(function (k) { var l = lieu(part, k * D); C.caisses.push({ x: l.x, y: l.y, retour: 0 }); }); });
    C.accels = T.accel.map(function (q) { return lieu(q, 0); }); C.sauts = T.sauts.map(function (q) { return lieu(q, 0); }); C.huiles = T.huile.map(function (q, i) { return lieu(q, (i % 2 ? -1 : 1) * D * .4); });

    C.voiture = function (id) { return parId[id]; };
    C.commande = function (id, d, f) { var v = parId[id]; if (v) { v.ordre = borne(+d || 0, -1, 1); v.f = !!f; } };
    C.auto = function (id, oui) { var v = parId[id]; if (v && !v.robot && !v.fini) v.auto = oui; };

    function toucher(v, par, quoi) {
      if (v.tourne > 0 || v.abri > 0 || v.vol > 0 || v.fini) return false;
      if (v.bouclier > 0) { v.bouclier = 0; v.abri = .8; dire("pare", { id: v.id }); return false; }
      v.tourne = 1.05; v.abri = 2.4; v.turbo = 0; v.vx *= .3; v.vy *= .3; dire("touche", { id: v.id, par: par, quoi: quoi, x: v.x, y: v.y }); return true;
    }
    function tirer(v) {
      var r = C.voitures.length > 1 ? elan ? (v.place - 1) / (C.voitures.length - 1) : .5 : .5, l, s = 0, i, x;
      l = [["turbo", 1.2 + 3 * r], ["banane", 3 - 2 * r], ["bouclier", 2 - 1.2 * r], ["poule", v.place > 1 ? 2.2 : 0], ["eclair", r > .4 ? 1.6 * r : 0], ["tornade", v.place > 1 ? 1.2 : 0]];
      for (i = 0; i < l.length; i++) s += l[i][1]; x = alea() * s; for (i = 0; i < l.length; i++) if ((x -= l[i][1]) <= 0) return l[i][0]; return "turbo";
    }
    C.utiliser = function (id) {
      var v = parId[id], q, i, w, cible = null; if (!v || !v.objet || v.fini || v.tourne > 0) return false; q = v.objet; v.objet = null;
      for (i = 0; i < C.voitures.length; i++) { w = C.voitures[i]; if (!w.fini && w.place < v.place && (!cible || (q === "tornade" ? w.place < cible.place : w.place > cible.place))) cible = w; }
      dire("objet", { id: id, objet: q, x: v.x, y: v.y });
      if (q === "turbo") v.turbo = 1.7;
      if (q === "bouclier") v.bouclier = 8;
      if (q === "banane") { C.bananes.push({ x: v.x - Math.cos(v.a) * 46, y: v.y - Math.sin(v.a) * 46, de: id, age: 0 }); if (C.bananes.length > 14) C.bananes.shift(); }
      if (q === "poule") C.poules.push({ x: v.x, y: v.y, i: v.i, cote: v.cote, de: id, cible: cible ? cible.id : "", vie: 7 });
      if (q === "tornade" && cible) { if (cible.bouclier > 0) { cible.bouclier = 0; dire("pare", { id: cible.id }); } else { cible.tournis = 4; dire("tournis", { id: cible.id, par: id, x: cible.x, y: cible.y }); } }
      if (q === "eclair") for (i = 0; i < C.voitures.length; i++) { w = C.voitures[i]; if (w.fini || w.place >= v.place) continue; if (w.bouclier > 0) { w.bouclier = 0; dire("pare", { id: w.id }); } else { w.mini = 4; w.turbo = 0; dire("foudre", { id: w.id, par: id, x: w.x, y: w.y }); } }
      return true;
    };
    C.lancerFolie = function (nom) {
      var i, q, l, c; C.folie = { nom: nom, reste: FOLIES[nom].duree }; dire("folie", { nom: nom });
      if (nom === "vaches") for (i = 0; i < 4; i++) { q = Math.floor(n * (i + .2 + alea() * .6) / 4); l = P[q]; c = alea() < .5 ? -1 : 1; C.vaches.push({ x: l.x - l.ty * c * (D + 34), y: l.y + l.tx * c * (D + 34), vx: l.ty * c, vy: -l.tx * c, reste: 2 * D + 68, vol: 0, saut: alea() * 6 }); }
    };

    // Le point situé « k » pas devant, en suivant le sentier quand on est dessus.
    function devant(v, k) { var r = v.racc; if (!r) return P[(v.i + k + n) % n]; k += v.k; return k < r.n ? r.p[k] : P[(r.i + r.saute + k - r.n + 1) % n]; }

    // Un robot, un absent ou une voiture arrivée : elle vise un point plus loin sur la piste.
    function piloter(v, dt) {
      var pas = 13 + Math.round(v.v / 32), q = devant(v, pas), c = v.racc ? 0 : borne(v.visee, -D * .6, D * .6), r, e, k, b, dx, dy, av, la;
      // Un robot sur trois environ tente le raccourci, décidé à l'approche.
      for (k = 0; k < T.racc.length && v.robot && !v.racc; k++) { r = T.racc[k]; e = (r.i - v.i + n) % n; if (e > 40 || e < 1) { if (v.tente === k) v.tente = -1; continue; } if (v.tente !== k && v.tente !== -2 - k) v.tente = alea() < .35 ? k : -2 - k; if (v.tente === k && pas > e - 4) { q = r.p[Math.min(r.n - 1, Math.max(6, pas - e + 6))]; c = 0; } }
      if (alea() < dt * .5) v.visee = (alea() - .5) * D * 1.1;
      for (k = 0; k < C.bananes.length; k++) { b = C.bananes[k]; dx = b.x - v.x; dy = b.y - v.y; av = dx * Math.cos(v.a) + dy * Math.sin(v.a); la = -dx * Math.sin(v.a) + dy * Math.cos(v.a); if (av > 0 && av < 130 && Math.abs(la) < 26 && v.talent > .92) c += la > 0 ? -32 : 32; }
      v.d = borne(ecart(Math.atan2(q.y + q.tx * c - v.y, q.x - q.ty * c - v.x) - v.a) * 2.6, -1, 1); v.f = false;
      if (v.robot && v.objet && !v.fini) { v.attente -= dt; if (v.attente <= 0) C.utiliser(v.id); }
    }

    function bouger(v, dt) {
      var ch, sh, av, la, but, g, q, best, bi, k, d, dx, dy, max, err, aide, large, dehors;
      ["turbo", "tourne", "abri", "bouclier", "mini", "tournis", "huile", "vol"].forEach(function (e) { if (v[e] > 0) v[e] = Math.max(0, v[e] - dt); });
      if (v.auto) { v.tourAuto = true; piloter(v, dt); } else v.d = v.tournis > 0 ? -v.ordre : v.ordre;
      if (v.vol > 0) v.d *= .25;
      if (v.tourne > 0) { v.d = 0; v.angle += 13 * dt; } else v.angle = 0;
      but = 1; if (v.mini > 0) but = .66; if (C.folie && C.folie.nom === "geant" && !v.mini) but = 1.45;
      v.taille += (but - v.taille) * Math.min(1, 7 * dt);

      // Le volant, puis l'aide qui remet doucement la voiture dans le sens de la piste.
      v.a += v.d * (v.f ? 4 : 3.05) * borne(v.v / 150, 0, 1) * dt;
      q = devant(v, 6 + Math.round(v.v / 60)); err = ecart(q.a - v.a);
      aide = v.auto ? 0 : o.aide ? 2.5 * (1 - .65 * Math.abs(v.d)) : 0;
      if (Math.abs(ecart(devant(v, 0).a - v.a)) > 1.75) v.envers += dt; else v.envers = 0; if (v.envers > 1.1) aide = 5;
      if (aide) v.a += borne(err, -1, 1) * aide * dt; v.a = ecart(v.a);

      // La vitesse : l'avant suit le moteur, le travers s'efface plus ou moins vite selon la glisse.
      ch = Math.cos(v.a); sh = Math.sin(v.a); av = v.vx * ch + v.vy * sh; la = -v.vx * sh + v.vy * ch;
      max = 285 * (v.robot ? v.talent * (v.prog > C.voitures.gens + 12 ? .92 : 1) : 1); if (elan && v.place > 1 && !v.fini) max *= 1 + Math.min(.1, (C.voitures.tete - v.prog) / n * .35); if (v.auto && !v.robot && !v.fini) max *= .88;
      v.horsPiste = !v.racc && !v.vol && Math.abs(v.cote) > D + 4; if (v.racc && !(v.turbo > 0)) max *= BOUE; if (v.horsPiste && !(v.turbo > 0)) max *= .55; if (v.mini > 0) max *= .62; if (v.turbo > 0) max *= 1.6; if (C.folie && C.folie.nom === "turbo") max *= 1.35; if (v.f) max *= .5; if (v.tourne > 0) max = 25; if (v.fini) max *= .6;
      av += (max - av) * (max > av ? v.turbo > 0 ? 5 : 1.7 : 2.6) * dt;
      g = v.huile > 0 ? 1 : C.folie && C.folie.nom === "verglas" ? 1.7 : T.glisse; if (v.f) g = Math.min(g, 3.4); if (v.vol > 0) g = 0; la *= Math.exp(-g * dt);
      v.vx = av * ch - la * sh; v.vy = av * sh + la * ch; v.derive = la; v.x += v.vx * dt; v.y += v.vy * dt;

      // Où en est-elle sur la piste ? On ne cherche qu'autour : le circuit peut se croiser.
      if (v.racc) {
        g = v.racc; best = 1e9; for (k = Math.max(0, v.k - 8); k <= Math.min(g.n - 1, v.k + 12); k++) { q = g.p[k]; dx = v.x - q.x; dy = v.y - q.y; d = dx * dx + dy * dy; if (d < best) { best = d; bi = k; } }
        v.k = bi; q = g.p[bi]; k = v.base + Math.round(bi / (g.n - 1) * g.saute); v.i = ((v.i + k - v.prog) % n + n) % n; v.prog = k;
        if (bi >= g.n - 2 || !bi) v.racc = null;
      }
      if (!v.racc) {
        best = 1e9; bi = 0; for (k = -10; k <= 14; k++) { q = P[(v.i + k + n) % n]; dx = v.x - q.x; dy = v.y - q.y; d = dx * dx + dy * dy; if (d < best) { best = d; bi = k; } }
        v.i = (v.i + bi + n) % n; v.prog += bi; q = P[v.i]; v.cote = -(v.x - q.x) * q.ty + (v.y - q.y) * q.tx;
        // On quitte la piste par un raccourci dès qu'on est plus près du sentier que de la ligne du milieu.
        for (g = 0; g < T.racc.length && !v.racc; g++) { q = T.racc[g]; k = (v.i - q.i + n) % n; if (k < 3 || k > 34 || v.vol > 0) continue; for (d = 4; d < Math.min(q.n, 44); d++) { dx = v.x - q.p[d].x; dy = v.y - q.p[d].y; if (Math.sqrt(dx * dx + dy * dy) < SENTIER && Math.sqrt(best) > D * .55 && dx * dx + dy * dy < best && Math.cos(q.p[d].a - v.a) > .3) { v.racc = q; v.k = d; v.base = v.prog - k; if (!v.fini) dire("raccourci", { id: v.id, x: v.x, y: v.y }); break; } } }
        q = P[v.i];
      }
      if (v.racc) { q = v.racc.p[v.k]; v.cote = -(v.x - q.x) * q.ty + (v.y - q.y) * q.tx; }
      large = v.racc ? SENTIER + 8 : D + 34; dehors = Math.abs(v.cote) - large; if (dehors > 0) { k = v.cote > 0 ? 1 : -1; v.x += q.ty * k * dehors; v.y -= q.tx * k * dehors; d = (-v.vx * q.ty + v.vy * q.tx) * k; if (d > 0) { v.vx += q.ty * k * d * 1.35; v.vy -= q.tx * k * d * 1.35; if (d > 130) dire("mur", { id: v.id, x: v.x, y: v.y }); } v.cote = k * large; }
      v.v = Math.sqrt(v.vx * v.vx + v.vy * v.vy);
      // Le temps de chaque tour, au passage exact de la ligne. Un tour fait en pilote automatique ne donne pas de record.
      if (!v.fini && v.prog >= (v.tours + 1) * n) {
        v.tours++; k = C.temps - (v.prog - v.tours * n) * 8 / Math.max(60, v.v); d = k - v.debutTour; v.debutTour = k;
        if (!v.tourAuto && (!v.meilleur || d < v.meilleur)) v.meilleur = d;
        dire("chrono", { id: v.id, temps: d, auto: v.tourAuto, numero: v.tours }); v.tourAuto = false;
      }
      k = borne(Math.floor(v.prog / n) + 1, 1, C.tours); if (k > v.tour) { v.tour = k; dire("tour", { id: v.id, tour: k }); }
      if (!v.fini && v.prog >= C.tours * n) { v.fini = C.temps - (v.prog - C.tours * n) * 8 / Math.max(60, v.v); v.auto = true; v.objet = null; v.arrivee = ++C.arrivees; dire("arrivee", { id: v.id, place: v.arrivee, x: v.x, y: v.y }); }
    }

    function pres(a, b, r) { var x = a.x - b.x, y = a.y - b.y; return x * x + y * y < r * r; }
    function rencontres(v, dt) {
      var k, b;
      if (v.vol > 0) return;
      for (k = 0; k < C.sauts.length; k++) if (pres(v, C.sauts[k], 40) && v.v > 140 && !v.tourne) { v.vol = VOL; v.turbo = Math.max(v.turbo, .35); dire("saut", { id: v.id, x: v.x, y: v.y }); return; }
      for (k = 0; k < C.caisses.length; k++) { b = C.caisses[k]; if (!b.retour && pres(v, b, 34 * Math.max(1, v.taille)) && !v.fini) { b.retour = 3.5; dire("caisse", { id: v.id, x: b.x, y: b.y }); if (!v.objet) { v.objet = tirer(v); v.attente = .8 + alea() * 4; } } }
      for (k = C.bananes.length - 1; k >= 0; k--) { b = C.bananes[k]; if ((b.de !== v.id || b.age > 1) && pres(v, b, 25 * v.taille) && !v.fini && !v.abri) { C.bananes.splice(k, 1); toucher(v, b.de, "banane"); } }
      for (k = 0; k < C.accels.length; k++) if (pres(v, C.accels[k], 42) && v.turbo < .3 && !v.tourne) { v.turbo = .75; dire("accel", { id: v.id }); }
      for (k = 0; k < C.huiles.length; k++) if (pres(v, C.huiles[k], 30) && !v.huile) v.huile = .9;
      for (k = 0; k < C.vaches.length; k++) { b = C.vaches[k]; if (!b.vol && !v.fini && pres(v, b, 34 * v.taille) && !v.abri) { b.vol = .01; b.vx = v.vx; b.vy = v.vy; toucher(v, "", "vache"); } }
    }
    function chocs() {
      var i, j, a, b, dx, dy, d, r, m, ma, mb, p, V = C.voitures;
      for (i = 0; i < V.length; i++) for (j = i + 1; j < V.length; j++) {
        a = V[i]; b = V[j]; dx = b.x - a.x; dy = b.y - a.y; r = 19 * (a.taille + b.taille); d = Math.sqrt(dx * dx + dy * dy); if (d >= r || a.fini || b.fini || a.vol > 0 !== b.vol > 0) continue; if (!d) { dx = 1; d = 1; }
        dx /= d; dy /= d; ma = a.taille * a.taille; mb = b.taille * b.taille; m = ma + mb; p = r - d; a.x -= dx * p * mb / m; a.y -= dy * p * mb / m; b.x += dx * p * ma / m; b.y += dy * p * ma / m;
        p = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy; if (p <= 0) continue; p *= 1.5; a.vx -= dx * p * mb / m; a.vy -= dy * p * mb / m; b.vx += dx * p * ma / m; b.vy += dy * p * ma / m;
        if (p > 90) dire("choc", { a: a.id, b: b.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      }
    }
    function choses(dt) {
      var k, b, q, w, i;
      for (k = 0; k < C.caisses.length; k++) C.caisses[k].retour = Math.max(0, C.caisses[k].retour - dt);
      for (k = 0; k < C.bananes.length; k++) C.bananes[k].age += dt;
      for (k = C.poules.length - 1; k >= 0; k--) {
        b = C.poules[k]; b.vie -= dt; b.i += 540 * dt / 8; i = Math.floor(b.i) % n; q = P[i]; w = parId[b.cible];
        if (w && Math.abs(((w.i - i + n + n / 2) % n) - n / 2) < 30) b.cote += borne(w.cote - b.cote, -260 * dt, 260 * dt); else b.cote *= 1 - dt;
        b.x = q.x - q.ty * b.cote; b.y = q.y + q.tx * b.cote; b.a = q.a;
        if (w && !w.fini && !w.vol && pres(b, w, 34)) { toucher(w, b.de, "poule"); C.poules.splice(k, 1); } else if (b.vie <= 0 || w && w.fini || !w) C.poules.splice(k, 1);
      }
      for (k = C.vaches.length - 1; k >= 0; k--) { b = C.vaches[k]; if (b.vol) { b.vol += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vol > 1.1) C.vaches.splice(k, 1); } else { b.x += b.vx * 46 * dt; b.y += b.vy * 46 * dt; b.reste -= 46 * dt; if (b.reste <= 0) C.vaches.splice(k, 1); } }
      if (C.folie) { C.folie.reste -= dt; if (C.folie.reste <= 0) C.folie = null; }
      else if (o.folies && C.temps > prochaine && !C.arrivees) { q = ["vaches", "verglas", "geant", "turbo"].filter(function (x) { return x !== avant && !(x === "verglas" && T.id === "banquise"); }); avant = q[Math.floor(alea() * q.length)]; C.lancerFolie(avant); prochaine = C.temps + 19 + alea() * 6; }
    }
    function classer() {
      var l = C.voitures.slice().sort(function (a, b) { return a.fini && b.fini ? a.fini - b.fini : a.fini ? -1 : b.fini ? 1 : b.prog - a.prog || a.rang - b.rang; }), i;
      for (i = 0; i < l.length; i++) l[i].place = i + 1; C.voitures.tete = l[0].prog; C.ordre = l;
      C.voitures.gens = -1e9; for (i = 0; i < l.length; i++) if (!l[i].robot) C.voitures.gens = Math.max(C.voitures.gens, l[i].prog); // un robot en tête lève un peu le pied
    }
    function pas(dt) {
      var i, gens = 0; C.temps += dt; for (i = 0; i < C.voitures.length; i++) { bouger(C.voitures[i], dt); rencontres(C.voitures[i], dt); } chocs(); choses(dt); classer();
      for (i = 0; i < C.voitures.length; i++) if (!C.voitures[i].robot && !C.voitures[i].fini) gens++;
      if (C.arrivees && !premier) premier = C.temps; C.limite = premier ? Math.max(0, 25 - (C.temps - premier)) : 0;
      if (!C.finie && (!gens && premier || premier && !C.limite)) { C.finie = true; dire("fin"); }
    }
    C.avancer = function (dt) { reste += Math.min(dt, .25); while (reste >= PAS) { reste -= PAS; pas(PAS); } };
    classer(); return C;
  }
  // 72.34 -> « 1:12,3 » ; 12.34 -> « 12,3 »
  function duree(t) { var d = Math.round(t * 10), m = Math.floor(d / 600), s = Math.floor(d / 10) % 60; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s + "," + d % 10; }
  return { duree: duree, CIRCUITS: CIRCUITS, OBJETS: OBJETS, FOLIES: FOLIES, COULEURS: COULEURS, POINTS: POINTS, VOL: VOL, piste: piste, course: course };
})();
if (typeof module !== "undefined") module.exports = Moteur;
