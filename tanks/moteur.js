// Les règles de « Bataille de tanks ». Tout est calculé par la TV, 60 fois par seconde ; rien n'est dessiné ici (voir dessin.js).
// Écrit en vieux JavaScript (ES5) : les navigateurs de TV sont anciens.
//   var p = Moteur.creer({ joueurs: [{ id, pseudo, robot, type }], mode: "solo", manches: 5, force: 1, elan: true, hasard: Math.random });
//   mode : "solo" (chacun pour soi), "equipes", "drapeau", "base" ou "geant" (tous contre un tank géant)
//   Moteur.commander(p, id, { x, y, vx, vy, tir, pv })   x, y : direction du tank ; vx, vy : direction du canon (0 = tout droit) ; pv : pouvoir
//   Moteur.choisir(p, id, "leger")                   type du tank, pris à la manche suivante (ou tout de suite pendant le compte à rebours)
//   Moteur.avancer(p, 1 / 60)                        puis lire p.evenements, vidé à chaque pas
var Moteur = (function () {
  "use strict";
  var T = 60, COLS = 25, LIGS = 13, L = COLS * T, H = LIGS * T, R = 23, VIES = 3, CHOIX = 9, LIMITE = 120, RETOUR = 3;
  var VITESSE = 165, OBUS = 470, RECHARGE = 0.6, DEBUT_LAVE = 45, PAS_LAVE = 8, RAYON_BOMBE = 82;
  var BONUS = ["triple", "bouclier", "turbo", "rebond", "reparation"];
  // Chaque type de tank a ses vies, sa vitesse, sa cadence et un pouvoir (pause : secondes entre deux usages).
  var TYPES = {
    leger: { nom: "Léger", aide: "Rapide", vies: 3, vitesse: 1.3, recharge: 0.65, pouvoir: "Élan", pause: 5 },
    moyen: { nom: "Moyen", aide: "Tire vite", vies: 3, vitesse: 1, recharge: RECHARGE, pouvoir: "Mine", pause: 8 },
    lourd: { nom: "Lourd", aide: "Lent, 4 vies", vies: 4, vitesse: 0.72, recharge: 1.5, pouvoir: "Onde", pause: 10 }
  };
  // Ce que change la force des robots : erreur de visée, attente entre deux tirs, temps de réaction, allure, anticipation.
  var FORCES = [{ erreur: 0.75, tir: 1.4, pense: 0.4, allure: 0.75, vise: 0 }, { erreur: 0.5, tir: 1, pense: 0.3, allure: 0.85, vise: 0 }, { erreur: 0.36, tir: 0.8, pense: 0.24, allure: 0.95, vise: 0.4 }];
  // Un quart de chaque terrain, recopié en miroir. # acier, x brique, b buisson, ~ eau, s départ, . sol
  // D porte qui s'ouvre et se ferme, < > ^ v tapis roulant, m mine
  var TERRAINS = [
    { nom: "Le dépôt", plan: [
      ".............",
      ".s...x...s..b",
      ".....x..##...",
      ".xxx....#....",
      "...b....x...x",
      "#......bb..x#",
      "##..x......x#"] },
    { nom: "Les deux étangs", plan: [
      "......b......",
      ".s..#....s...",
      "....#..x....#",
      "..b...~~~...x",
      "x#....~~~....",
      "....x.~~..#..",
      "b...x.....#.b"] },
    { nom: "Le labyrinthe", plan: [
      "......x......",
      ".s.#..x..s.#.",
      "...#.....###.",
      ".###..#......",
      "......#..xx.x",
      ".xx.###..b...",
      "...........#."] },
    { nom: "Le village", plan: [
      "....b........",
      ".s....xx.s.xx",
      "..xx..xx...xx",
      "..xx.........",
      "......b.xx...",
      "xx.##...xx.#.",
      "bb.#.......b."] },
    { nom: "La forteresse", plan: [
      "...x.........",
      ".s.x...b.s...",
      "...x.........",
      "xx....##xx###",
      ".....b#......",
      "......x..~~..",
      "..#...x..~~.b"] },
    { nom: "L'usine", plan: [
      ".............",
      ".s..#>>>>#.s.",
      "....#....#...",
      ".vv.x....x.##",
      ".vv....##....",
      "....x..#..^^.",
      "##..x..D..^^b"] },
    { nom: "Le champ de mines", plan: [
      "......b......",
      ".s.x....m..s.",
      "...x..#......",
      ".m....#..xx..",
      "...##....m...",
      "b......x...##",
      ".x..m..x....."] },
    { nom: "La prison", plan: [
      ".............",
      ".s...##D##...",
      ".....#...#.s.",
      "..x..D...#...",
      "..x..#####..x",
      "..b.......m.x",
      "##D##..x....D"] },
    { nom: "Le tri postal", plan: [
      "...v.....b...",
      ".s.v.xx.....s",
      "...v....##...",
      "...>>>>>>>v..",
      "x.........v.#",
      "x..#D##...v..",
      "b..#....m...x"] }
  ];
  var MIROIR = { "<": ">", ">": "<" }, RENVERSE = { "^": "v", "v": "^" }, TAPIS = { "<": [-1, 0], ">": [1, 0], "^": [0, -1], "v": [0, 1] };

  function terrain(n) {
    var q = TERRAINS[n].plan, g = [], departs = [], x, y, c;
    for (y = 0; y < LIGS; y++) { g[y] = []; for (x = 0; x < COLS; x++) { c = q[y > 6 ? 12 - y : y].charAt(x > 12 ? 24 - x : x); if (x > 12) c = MIROIR[c] || c; if (y > 6) c = RENVERSE[c] || c; g[y][x] = c === "s" ? "." : c; } }
    for (y = 0; y < 7; y++) for (x = 0; x < 13; x++) if (q[y].charAt(x) === "s") departs.push([x, y]);
    var places = [];
    for (x = 0; x < departs.length; x++) { c = departs[x]; places.push(c, [24 - c[0], 12 - c[1]], [24 - c[0], c[1]], [c[0], 12 - c[1]]); }
    return { grille: g, places: places };
  }

  function creer(o) {
    var mode = o.mode || (o.equipes ? "equipes" : "solo"), joueurs = o.joueurs.slice();
    if (mode === "geant") joueurs.push({ id: "geant", pseudo: "Le Géant", robot: true, camp: 1 });
    var p = { mode: mode, equipes: mode !== "solo", force: o.force === undefined ? 1 : o.force, elan: o.elan !== false, ralenti: 0, pause: false, manches: o.manches || 5, hasard: o.hasard || Math.random, manche: 0, phase: "", temps: 0, evenements: [], tanks: [], camps: [], ordre: [], numero: 1 }, i, j;
    for (i = 0; i < TERRAINS.length; i++) p.ordre.push(i);
    for (i = p.ordre.length - 1; i > 0; i--) { j = Math.floor(p.hasard() * (i + 1)); var t = p.ordre[i]; p.ordre[i] = p.ordre[j]; p.ordre[j] = t; }
    for (i = 0; i < joueurs.length; i++) {
      j = joueurs[i]; var camp = mode === "geant" ? (j.id === "geant" ? 1 : 0) : p.equipes ? (j.camp === 0 || j.camp === 1 ? j.camp : i % 2) : i;
      p.tanks.push({ id: j.id, pseudo: j.pseudo, robot: !!j.robot, absent: false, camp: camp, rang: i, geant: j.id === "geant", type: TYPES[j.type] ? j.type : j.robot ? ["leger", "moyen", "lourd"][Math.floor(p.hasard() * 3)] : "moyen", cmd: { x: 0, y: 0, vx: 0, vy: 0, tir: false, pv: false }, detruits: 0, touches: 0 });
      if (!p.camps[camp]) p.camps[camp] = { points: 0, gagnees: 0 };
    }
    for (i = 0; i < p.camps.length; i++) if (!p.camps[i]) p.camps[i] = { points: 0, gagnees: 0 };
    manche(p); return p;
  }
  function manche(p) {
    var t = terrain(p.ordre[p.manche % p.ordre.length]), i, k, d, decale = Math.floor(p.hasard() * 4), n = p.tanks.length;
    p.terrain = p.ordre[p.manche % p.ordre.length]; p.nom = TERRAINS[p.terrain].nom; p.manche++;
    p.grille = t.grille; p.obus = []; p.bombes = []; p.caisses = []; p.lave = 0; p.temps = 0; p.phase = "compte"; p.attente = p.manche === 1 ? CHOIX : 3.2; p.prochaine = 5; p.ralenti = 0; p.foyer = null; p.mines = []; p.portes = []; p.bases = []; p.drapeaux = []; p.ondes = []; p.gagnant = null; p.dernier = 0;
    for (i = 0; i < n; i++) {
      k = p.tanks[i]; d = p.equipes ? placeEquipe(p, k) : t.places[(i < 4 ? (i + decale) % 4 : 4 + (i + decale) % 4) % t.places.length];
      if (p.equipes) d = t.places[d];
      k.x = (d[0] + 0.5) * T; k.y = (d[1] + 0.5) * T; k.a = Math.atan2(H / 2 - k.y, L / 2 - k.x); k.canon = k.a;
      k.depart = d; k.place = [k.x, k.y]; equiper(p, k); k.vivant = true; k.recharge = 0.4; k.bouclier = false; k.pause = 0; k.elan = 0; k.retour = 0; k.triple = 0; k.turbo = 0; k.rebond = 0; k.abri = 0; k.brule = 0; k.marche = 0; k.recul = 0; k.viseurX = k.x; k.viseurY = k.y; k.ia = null; k.tirait = false;
    }
    installer(p); if (p.elan && p.manche > 1) coupDePouce(p);
    dire(p, { t: "manche" });
  }
  function equiper(p, k) {
    var t = TYPES[k.type], n; k.max = t.vies; k.r = R; k.vitesse = t.vitesse; k.cadence = t.recharge;
    if (k.geant) { n = p.tanks.length - 1; k.max = Math.round(2 + 2 * n + 0.8 * n * n); k.r = 52; k.vitesse = 0.5; k.cadence = n < 3 ? 2.2 : 1.5; } k.vies = k.max;
  }
  // Prépare les pièges du terrain et ce que demande le mode de jeu.
  function installer(p) {
    var c, l, i, g = p.grille, x;
    if (p.mode === "geant") for (i = 0; i < p.tanks.length; i++) if (p.tanks[i].geant) { x = p.tanks[i]; x.x = L / 2; x.y = H / 2; x.a = x.canon = 0; ecraser(p, x, true); }
    if (p.mode === "drapeau" || p.mode === "base") for (i = 0; i < 2; i++) {
      x = i ? COLS - 2 : 1; for (l = 5; l < 8; l++) for (c = x - 1; c <= x + 1; c++) g[l][c] = ".";
      x = { camp: i, x: (x + 0.5) * T, y: H / 2 }; if (p.mode === "base") { x.vie = x.max = 12; p.bases.push(x); } else { x.cx = x.x; x.cy = x.y; x.porteur = null; x.chez = true; x.temps = 0; p.drapeaux.push(x); }
    }
    p.score = [0, 0];
    for (l = 0; l < LIGS; l++) for (c = 0; c < COLS; c++) { if (g[l][c] === "D") p.portes.push([c, l]); if (g[l][c] === "m") { g[l][c] = "."; p.mines.push({ x: (c + 0.5) * T, y: (l + 0.5) * T, par: null, arme: 0 }); } }
  }
  // Le camp nettement dernier (trois points de retard) commence la manche avec un bouclier.
  function coupDePouce(p) {
    var i, n = 0, min = 1e9, max = 0, v; if (p.mode === "geant") return; for (i = 0; i < p.camps.length; i++) { v = p.camps[i].points; if (v < min) { min = v; n = 1; } else if (v === min) n++; max = Math.max(max, v); }
    if (n === 1 && max - min >= 3) for (i = 0; i < p.tanks.length; i++) if (p.camps[p.tanks[i].camp].points === min) p.tanks[i].bouclier = true;
  }
  function choisir(p, id, type) { var k = trouver(p, id); if (!k || !TYPES[type] || k.geant) return; k.type = type; if (p.phase === "compte") equiper(p, k); }
  function revient(p) { return p.mode === "drapeau" || p.mode === "base"; }
  // En équipe, un camp part à gauche et l'autre à droite.
  function placeEquipe(p, k) { var rang = 0, i, cote = [[0, 3, 4, 7], [2, 1, 6, 5]]; for (i = 0; i < p.tanks.length && p.tanks[i] !== k; i++) if (p.tanks[i].camp === k.camp) rang++; return cote[k.camp][rang % 4]; }
  function dire(p, e) { p.evenements.push(e); }
  function trouver(p, id) { for (var i = 0; i < p.tanks.length; i++) if (p.tanks[i].id === id) return p.tanks[i]; return null; }
  function borne(v) { v = +v; return v > 1 ? 1 : v < -1 ? -1 : v || 0; }
  function commander(p, id, c) { var k = trouver(p, id); if (k && c) k.cmd = { x: borne(c.x), y: borne(c.y), vx: borne(c.vx), vy: borne(c.vy), tir: !!c.tir, pv: !!c.pv }; }

  function caseDe(p, x, y) { var c = Math.floor(x / T), l = Math.floor(y / T); return c < 0 || l < 0 || c >= COLS || l >= LIGS ? "#" : p.grille[l][c]; }
  function dur(c) { return c === "#" || c === "x" || c === "D"; }
  function enLave(p, x, y) { if (!p.lave) return false; var c = Math.floor(x / T), l = Math.floor(y / T); return Math.min(c, l, COLS - 1 - c, LIGS - 1 - l) < p.lave; }
  function ecart(a, b) { var d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; }
  function tourner(a, vers, pas) { var d = ecart(a, vers); return Math.abs(d) <= pas ? vers : a + (d > 0 ? pas : -pas); }

  // Repousse le tank hors des murs, de l'eau et du bord.
  function degager(p, k) {
    var R = k.r; if (k.geant) { k.x = Math.max(R, Math.min(L - R, k.x)); k.y = Math.max(R, Math.min(H - R, k.y)); return; }
    var c0 = Math.floor((k.x - R) / T), c1 = Math.floor((k.x + R) / T), l0 = Math.floor((k.y - R) / T), l1 = Math.floor((k.y + R) / T), c, l, px, py, dx, dy, d;
    for (l = l0; l <= l1; l++) for (c = c0; c <= c1; c++) {
      if (c < 0 || l < 0 || c >= COLS || l >= LIGS) continue; d = p.grille[l][c]; if (!dur(d) && d !== "~") continue;
      px = Math.max(c * T, Math.min(k.x, c * T + T)); py = Math.max(l * T, Math.min(k.y, l * T + T)); dx = k.x - px; dy = k.y - py; d = Math.sqrt(dx * dx + dy * dy);
      if (d >= R) continue;
      if (d > 0.01) { k.x += dx / d * (R - d); k.y += dy / d * (R - d); } else { dx = k.x - (c + 0.5) * T; dy = k.y - (l + 0.5) * T; if (Math.abs(dx) > Math.abs(dy)) k.x += dx > 0 ? 4 : -4; else k.y += dy > 0 ? 4 : -4; }
    }
    for (c = 0; c < p.bases.length; c++) { d = p.bases[c]; dx = k.x - d.x; dy = k.y - d.y; px = Math.sqrt(dx * dx + dy * dy) || 1; if (d.vie > 0 && px < R + 34) { k.x += dx / px * (R + 34 - px); k.y += dy / px * (R + 34 - px); } }
    k.x = Math.max(R, Math.min(L - R, k.x)); k.y = Math.max(R, Math.min(H - R, k.y));
  }

  function toucher(p, k, par, force) {
    if (!k.vivant || p.phase !== "jeu" || (k.abri > 0 && !force)) return;
    k.abri = k.geant ? 0.08 : 0.45;
    if (k.bouclier) { k.bouclier = false; dire(p, { t: "bouclier", id: k.id, x: k.x, y: k.y }); return; }
    k.vies--; var a = par === null || par === undefined ? null : p.tanks[par];
    if (k.vies > 0) { dire(p, { t: "touche", id: k.id, x: k.x, y: k.y }); if (a && a !== k) a.touches++; return; }
    k.vivant = false; lacher(p, k); if (revient(p)) k.retour = RETOUR; p.foyer = { x: k.x, y: k.y }; k.viseurX = k.x; k.viseurY = k.y; k.recharge = 2.5; k.mort = p.temps;
    if (a && a.camp !== k.camp) { a.detruits++; if (!revient(p)) p.camps[a.camp].points++; } else a = a === k ? a : null;
    dire(p, { t: "mort", id: k.id, par: a ? a.id : null, x: k.x, y: k.y });
  }
  function casser(p, c, l) { if (c >= 0 && l >= 0 && c < COLS && l < LIGS && p.grille[l][c] === "x") { p.grille[l][c] = "."; dire(p, { t: "brique", c: c, l: l, x: (c + 0.5) * T, y: (l + 0.5) * T }); } }

  function tirer(p, k) {
    var n = k.geant ? 5 : k.triple > 0 ? 3 : 1, i, a, x, y, loin = k.r + 7; if (n === 3) k.triple--;
    for (i = 0; i < n; i++) {
      a = k.canon + (n === 1 ? 0 : (i - (n - 1) / 2) * 0.21); x = k.x + Math.cos(a) * loin; y = k.y + Math.sin(a) * loin;
      p.obus.push({ n: p.numero++, x: k.x, y: k.y, vx: Math.cos(a) * OBUS, vy: Math.sin(a) * OBUS, par: k.rang, rebonds: k.rebond > 0 ? 4 : 1, neuf: true, vie: 4, or: k.rebond > 0 });
      var o = p.obus[p.obus.length - 1]; if (dur(caseDe(p, x, y))) { casser(p, Math.floor(x / T), Math.floor(y / T)); o.vie = 0; o.x = x - Math.cos(a) * 8; o.y = y - Math.sin(a) * 8; } else { o.x = x; o.y = y; }
    }
    if (k.rebond > 0) k.rebond--; k.recharge = k.cadence; k.recul = 1; dire(p, { t: "tir", id: k.id, x: k.x + Math.cos(k.canon) * (k.r + 15), y: k.y + Math.sin(k.canon) * (k.r + 15), a: k.canon });
  }

  function bougerObus(p, dt) {
    var i, j, o, k, nx, ny, c, fin;
    for (i = 0; i < p.obus.length; i++) {
      o = p.obus[i]; o.vie -= dt; fin = o.vie <= 0;
      if (!fin) {
        nx = o.x + o.vx * dt; c = caseDe(p, nx, o.y);
        if (dur(c)) { if (c === "x") { casser(p, Math.floor(nx / T), Math.floor(o.y / T)); fin = true; } else if (o.rebonds-- > 0) { o.vx = -o.vx; o.neuf = false; nx = o.x; dire(p, { t: "rebond", x: o.x, y: o.y }); } else fin = true; }
      }
      if (!fin) {
        ny = o.y + o.vy * dt; c = caseDe(p, nx, ny);
        if (dur(c)) { if (c === "x") { casser(p, Math.floor(nx / T), Math.floor(ny / T)); fin = true; } else if (o.rebonds-- > 0) { o.vy = -o.vy; o.neuf = false; ny = o.y; dire(p, { t: "rebond", x: o.x, y: o.y }); } else fin = true; }
      }
      if (!fin) {
        o.x = nx; o.y = ny;
        for (j = 0; j < p.tanks.length && !fin; j++) {
          k = p.tanks[j]; if (!k.vivant || (j === o.par && o.neuf) || (j !== o.par && p.equipes && k.camp === p.tanks[o.par].camp)) continue;
          if ((k.x - o.x) * (k.x - o.x) + (k.y - o.y) * (k.y - o.y) < (k.r + 7) * (k.r + 7)) { toucher(p, k, o.par); fin = true; }
        }
        for (j = 0; j < p.bases.length && !fin; j++) { k = p.bases[j]; if (k.vie > 0 && (k.x - o.x) * (k.x - o.x) + (k.y - o.y) * (k.y - o.y) < 41 * 41) { if (p.tanks[o.par].camp !== k.camp) { k.vie--; dire(p, { t: "base", camp: k.camp, x: k.x, y: k.y }); } fin = true; } }
        for (j = 0; j < i && !fin; j++) { k = p.obus[j]; if (!k.mort && k.par !== o.par && Math.abs(k.x - o.x) < 13 && Math.abs(k.y - o.y) < 13) { k.mort = true; dire(p, { t: "eclat", x: k.x, y: k.y }); fin = true; } }
      }
      if (fin) { o.mort = true; dire(p, { t: "eclat", x: o.x, y: o.y }); }
    }
    for (i = p.obus.length - 1; i >= 0; i--) if (p.obus[i].mort) p.obus.splice(i, 1);
  }

  function bougerTank(p, k, dt) {
    var c = k.cmd, m = Math.sqrt(c.x * c.x + c.y * c.y), v = 0, vers, w;
    if (m > 0.18) { m = Math.min(1, m); vers = Math.atan2(c.y, c.x); w = Math.cos(ecart(k.a, vers)); k.a = tourner(k.a, vers, 8.5 * dt); v = VITESSE * k.vitesse * (0.35 + 0.65 * m) * Math.max(0, w) * (k.turbo > 0 ? 1.55 : 1) * (porteDrapeau(p, k) ? 0.82 : 1); }
    if (k.elan > 0) { k.elan -= dt; v = 640; }
    k.x += Math.cos(k.a) * v * dt; k.y += Math.sin(k.a) * v * dt; k.marche += v * dt;
    w = k.geant ? null : TAPIS[caseDe(p, k.x, k.y)]; if (w) { k.x += w[0] * 85 * dt; k.y += w[1] * 85 * dt; } if (k.geant) ecraser(p, k);
    vers = Math.sqrt(c.vx * c.vx + c.vy * c.vy) > 0.25 ? Math.atan2(c.vy, c.vx) : k.a; k.canon = tourner(k.canon, vers, 13 * dt);
    k.recharge -= dt; k.abri -= dt; k.turbo -= dt; k.recul = Math.max(0, k.recul - dt * 6); k.pause -= dt; degager(p, k);
    if (c.pv && k.pause <= 0 && !k.geant) pouvoir(p, k);
    if (c.tir && k.recharge <= 0) tirer(p, k);
    if (enLave(p, k.x, k.y) && !k.geant) { k.brule += dt; if (k.brule > 1.3) { k.brule = 0; toucher(p, k, null, true); } } else k.brule = Math.max(0, k.brule - dt);
  }
  function pouvoir(p, k) {
    var i, a, d, n = 0; k.pause = TYPES[k.type].pause;
    if (k.type === "leger") k.elan = 0.24;
    else if (k.type === "moyen") { for (i = p.mines.length - 1; i >= 0; i--) if (p.mines[i].par === k.rang && ++n > 1) p.mines.splice(i, 1); p.mines.push({ x: k.x - Math.cos(k.a) * 6, y: k.y - Math.sin(k.a) * 6, par: k.rang, arme: 1.3 }); }
    else {
      p.ondes.push({ x: k.x, y: k.y, t: 0 });
      for (i = 0; i < p.obus.length; i++) { a = p.obus[i]; if (a.par !== k.rang && Math.abs(a.x - k.x) < 165 && Math.abs(a.y - k.y) < 165) a.vie = 0; }
      for (i = 0; i < p.tanks.length; i++) { a = p.tanks[i]; if (a === k || !a.vivant || a.camp === k.camp || a.geant) continue; d = Math.sqrt((a.x - k.x) * (a.x - k.x) + (a.y - k.y) * (a.y - k.y)) || 1; if (d < 165) { a.pousse = { x: (a.x - k.x) / d * 480, y: (a.y - k.y) / d * 480, t: 0.28 }; } }
    }
    dire(p, { t: "pouvoir", id: k.id, type: k.type, x: k.x, y: k.y });
  }
  // Le géant passe partout : il écrase les murs sous ses chenilles.
  function ecraser(p, k, muet) {
    var c, l, n = Math.ceil(k.r / T), cc = Math.floor(k.x / T), ll = Math.floor(k.y / T), q; for (l = ll - n; l <= ll + n; l++) for (c = cc - n; c <= cc + n; c++) {
      if (c < 0 || l < 0 || c >= COLS || l >= LIGS) continue; q = p.grille[l][c]; if (!dur(q) || Math.abs((c + 0.5) * T - k.x) > k.r + 22 || Math.abs((l + 0.5) * T - k.y) > k.r + 22) continue;
      p.grille[l][c] = "."; if (!muet) dire(p, { t: "brique", c: c, l: l, x: (c + 0.5) * T, y: (l + 0.5) * T });
    }
  }
  function porteDrapeau(p, k) { for (var i = 0; i < p.drapeaux.length; i++) if (p.drapeaux[i].porteur === k.rang) return p.drapeaux[i]; return null; }
  function lacher(p, k) { var d = porteDrapeau(p, k); if (d) { d.porteur = null; d.temps = 12; dire(p, { t: "tombe", camp: d.camp, x: d.x, y: d.y }); } }
  function rentrer(d) { d.x = d.cx; d.y = d.cy; d.chez = true; d.porteur = null; }
  function gererPieges(p, dt) {
    var i, j, k, m, d, ferme = p.temps % 8 < 4, libre, g;
    for (i = 0; i < p.portes.length; i++) {
      d = p.portes[i]; g = p.grille[d[1]][d[0]]; if (g !== "D" && g !== "d" || ferme === (g === "D")) continue; libre = true;
      if (ferme) for (j = 0; j < p.tanks.length; j++) { k = p.tanks[j]; if (k.vivant && Math.abs(k.x - (d[0] + 0.5) * T) < T / 2 + k.r && Math.abs(k.y - (d[1] + 0.5) * T) < T / 2 + k.r) libre = false; }
      if (libre) { p.grille[d[1]][d[0]] = ferme ? "D" : "d"; if (!p.sonPorte || p.temps - p.sonPorte > 1 || p.temps < p.sonPorte) { p.sonPorte = p.temps; dire(p, { t: "porte" }); } }
    }
    for (i = p.mines.length - 1; i >= 0; i--) {
      m = p.mines[i]; m.arme -= dt; if (m.arme > 0) continue;
      for (j = 0; j < p.tanks.length; j++) {
        k = p.tanks[j]; if (!k.vivant || m.par !== null && p.tanks[m.par].camp === k.camp || (k.x - m.x) * (k.x - m.x) + (k.y - m.y) * (k.y - m.y) > (k.r + 13) * (k.r + 13)) continue;
        p.mines.splice(i, 1); dire(p, { t: "mine", x: m.x, y: m.y }); toucher(p, k, m.par); break;
      }
    }
    for (i = p.ondes.length - 1; i >= 0; i--) if ((p.ondes[i].t += dt) > 0.4) p.ondes.splice(i, 1);
    for (i = 0; i < p.tanks.length; i++) {
      k = p.tanks[i]; if (k.pousse) { k.x += k.pousse.x * dt; k.y += k.pousse.y * dt; degager(p, k); if ((k.pousse.t -= dt) <= 0) k.pousse = null; }
      if (!k.vivant && k.retour > 0 && (k.retour -= dt) <= 0) { k.vivant = true; k.vies = k.max; k.x = k.place[0]; k.y = k.place[1]; k.abri = 1.6; k.recharge = 0.5; k.pause = 0; k.elan = 0; k.ia = null; k.pousse = null; dire(p, { t: "retour", id: k.id, x: k.x, y: k.y }); }
    }
  }
  function gererDrapeaux(p, dt) {
    var i, j, d, k; for (i = 0; i < p.drapeaux.length; i++) {
      d = p.drapeaux[i]; if (d.porteur !== null) { k = p.tanks[d.porteur]; d.x = k.x; d.y = k.y; if (Math.abs(k.x - p.drapeaux[k.camp].cx) < 62 && Math.abs(k.y - p.drapeaux[k.camp].cy) < 62) { p.score[k.camp]++; p.camps[k.camp].points += 2; rentrer(d); dire(p, { t: "capture", id: k.id, camp: k.camp, x: k.x, y: k.y }); } continue; }
      if (!d.chez && (d.temps -= dt) <= 0) { rentrer(d); dire(p, { t: "rentre", camp: d.camp }); continue; }
      for (j = 0; j < p.tanks.length; j++) {
        k = p.tanks[j]; if (!k.vivant || (k.x - d.x) * (k.x - d.x) + (k.y - d.y) * (k.y - d.y) > 44 * 44) continue;
        if (k.camp !== d.camp) { d.porteur = k.rang; d.chez = false; dire(p, { t: "vole", id: k.id, camp: d.camp, x: d.x, y: d.y }); break; } else if (!d.chez) { rentrer(d); dire(p, { t: "rentre", camp: d.camp }); break; }
      }
    }
  }
  // Un joueur détruit devient un avion : il déplace un viseur et lâche des bombes.
  function viser(p, k, dt) {
    var c = k.cmd; k.viseurX = Math.max(20, Math.min(L - 20, k.viseurX + c.x * 430 * dt)); k.viseurY = Math.max(20, Math.min(H - 20, k.viseurY + c.y * 430 * dt)); k.recharge -= dt;
    if (c.tir && k.recharge <= 0) { k.recharge = pauseBombe(p); p.bombes.push({ x: k.viseurX, y: k.viseurY, t: 1.25, par: k.rang }); dire(p, { t: "largage", id: k.id }); }
  }
  function pauseBombe(p) { var n = 0, i; for (i = 0; i < p.tanks.length; i++) if (!p.tanks[i].vivant) n++; return 4.5 + n * 0.9; }
  function bougerBombes(p, dt) {
    var i, j, b, k, c, l;
    for (i = p.bombes.length - 1; i >= 0; i--) {
      b = p.bombes[i]; b.t -= dt; if (b.t > 0) continue; p.bombes.splice(i, 1); dire(p, { t: "bombe", x: b.x, y: b.y });
      for (l = 0; l < LIGS; l++) for (c = 0; c < COLS; c++) if (Math.abs((c + 0.5) * T - b.x) < RAYON_BOMBE && Math.abs((l + 0.5) * T - b.y) < RAYON_BOMBE) casser(p, c, l);
      for (j = 0; j < p.tanks.length; j++) { k = p.tanks[j]; if (k.vivant && !(p.equipes && k.camp === p.tanks[b.par].camp) && (k.x - b.x) * (k.x - b.x) + (k.y - b.y) * (k.y - b.y) < (RAYON_BOMBE + k.r - R) * (RAYON_BOMBE + k.r - R)) toucher(p, k, b.par); }
    }
  }
  function gererCaisses(p, dt) {
    var i, j, k, c, l, x, y, ok, essai; p.prochaine -= dt;
    if (p.prochaine <= 0 && p.caisses.length < 4) {
      p.prochaine = 5 + p.hasard() * 3;
      for (essai = 0; essai < 25; essai++) {
        c = Math.floor(p.hasard() * COLS); l = Math.floor(p.hasard() * LIGS); if (p.grille[l][c] !== ".") continue; x = (c + 0.5) * T; y = (l + 0.5) * T; if (enLave(p, x, y)) continue; ok = true;
        for (j = 0; j < p.tanks.length; j++) if (p.tanks[j].vivant && Math.abs(p.tanks[j].x - x) + Math.abs(p.tanks[j].y - y) < 200) ok = false;
        for (j = 0; j < p.caisses.length; j++) if (Math.abs(p.caisses[j].x - x) + Math.abs(p.caisses[j].y - y) < 150) ok = false;
        if (ok) { p.caisses.push({ x: x, y: y, type: BONUS[Math.floor(p.hasard() * BONUS.length)], age: 0 }); break; }
      }
    }
    for (i = p.caisses.length - 1; i >= 0; i--) {
      c = p.caisses[i]; c.age += dt; if (enLave(p, c.x, c.y)) { p.caisses.splice(i, 1); continue; }
      for (j = 0; j < p.tanks.length; j++) {
        k = p.tanks[j]; if (!k.vivant || k.geant || (k.x - c.x) * (k.x - c.x) + (k.y - c.y) * (k.y - c.y) > 42 * 42) continue;
        if (c.type === "triple") k.triple = 4; else if (c.type === "bouclier") k.bouclier = true; else if (c.type === "turbo") k.turbo = 7; else if (c.type === "rebond") k.rebond = 6; else k.vies = Math.min(k.max, k.vies + 1);
        dire(p, { t: "bonus", id: k.id, type: c.type, x: c.x, y: c.y }); p.caisses.splice(i, 1); break;
      }
    }
  }

  // ---- Les robots
  function chemin(p, k, bx, by, briques) {
    var c0 = Math.floor(k.x / T), l0 = Math.floor(k.y / T), c1 = Math.floor(bx / T), l1 = Math.floor(by / T), file = [l1 * COLS + c1], vu = {}, i, j, n, c, l, g, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    if (c0 === c1 && l0 === l1) return null; vu[file[0]] = -1;
    for (i = 0; i < file.length; i++) {
      c = file[i] % COLS; l = (file[i] - c) / COLS; if (c === c0 && l === l0) { n = vu[file[i]]; c = n % COLS; return { c: c, l: (n - c) / COLS }; }
      for (j = 0; j < 4; j++) { g = c + D[j][0]; n = l + D[j][1]; if (g < 0 || n < 0 || g >= COLS || n >= LIGS) continue; var q = p.grille[n][g], id = n * COLS + g; if (vu[id] !== undefined || q === "#" || q === "~" || (q === "x" && !briques)) continue; if (enLave(p, (g + 0.5) * T, (n + 0.5) * T) && !enLave(p, k.x, k.y)) continue; vu[id] = file[i]; file.push(id); }
    }
    return null;
  }
  function voit(p, ax, ay, bx, by) { var d = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), n = Math.ceil(d / 15), i; for (i = 1; i < n; i++) if (dur(caseDe(p, ax + (bx - ax) * i / n, ay + (by - ay) * i / n))) return false; return true; }
  function penser(p, k, dt) {
    var r = k.ia || (k.ia = { t: 0, erreur: 0, cote: 1, tire: 0.8 }), c = k.cmd, F = FORCES[k.geant ? Math.max(1, p.force) : k.robot ? p.force : 1], i, a, d, mieux = null, md = 1e9, e, but, but2 = null; r.t -= dt; c.pv = false; r.tire -= dt;
    for (i = 0; i < p.tanks.length; i++) { a = p.tanks[i]; if (a === k || !a.vivant || a.camp === k.camp) continue; d = Math.sqrt((a.x - k.x) * (a.x - k.x) + (a.y - k.y) * (a.y - k.y)); if (d < md) { md = d; mieux = a; } }
    // Ce que demande le mode : rapporter le drapeau, ou s'approcher de la base d'en face.
    if (p.mode === "drapeau" && k.vivant) but2 = porteDrapeau(p, k) ? { x: p.drapeaux[k.camp].cx, y: p.drapeaux[k.camp].cy } : !p.drapeaux[k.camp].chez && k.rang % 4 > 1 ? p.drapeaux[k.camp] : p.drapeaux[1 - k.camp];
    if (p.mode === "base" && k.vivant && (e = p.bases[1 - k.camp])) { d = Math.sqrt((e.x - k.x) * (e.x - k.x) + (e.y - k.y) * (e.y - k.y)); if (!mieux || k.rang % 4 < 2 && d < md + 250 || d < 300) { mieux = e; md = d; } }
    if (!mieux && but2) { mieux = but2; md = 1e6; }
    if (!mieux) { c.x = c.y = 0; c.tir = false; return; }
    if (!k.vivant) { d = md = Math.sqrt((mieux.x - k.viseurX) * (mieux.x - k.viseurX) + (mieux.y - k.viseurY) * (mieux.y - k.viseurY)) || 1; c.x = (mieux.x - k.viseurX) / Math.max(d, 90); c.y = (mieux.y - k.viseurY) / Math.max(d, 90); c.tir = d < 60; return; }
    if (r.t <= 0) {
      r.t = F.pense + p.hasard() * 0.25; r.erreur = (p.hasard() - 0.5) * F.erreur; if (p.hasard() < 0.25) r.cote = -r.cote; r.vue = voit(p, k.x, k.y, mieux.x, mieux.y); but = but2 || mieux; r.brique = false;
      for (i = 0; i < p.caisses.length; i++) { a = p.caisses[i]; d = Math.abs(a.x - k.x) + Math.abs(a.y - k.y); if (d < 330 && !but2 && !k.geant && (!r.vue || d < md)) but = a; }
      if (enLave(p, k.x, k.y) && but === mieux) but = { x: L / 2, y: H / 2 };
      e = null; if (k.geant) { if (md > 210) e = { c: Math.floor(but.x / T), l: Math.floor(but.y / T) }; } else if (!(r.vue && md < 330 && but === mieux)) { e = chemin(p, k, but.x, but.y, false); if (!e) { e = chemin(p, k, but.x, but.y, true); r.brique = !!e; } }
      if (e) { r.x = (e.c + 0.5) * T; r.y = (e.l + 0.5) * T; } else { a = Math.atan2(mieux.y - k.y, mieux.x - k.x) + r.cote * 1.5; r.x = k.x + Math.cos(a) * 90; r.y = k.y + Math.sin(a) * 90; if (enLave(p, r.x, r.y)) { r.x = L / 2; r.y = H / 2; } }
    }
    d = Math.sqrt((r.x - k.x) * (r.x - k.x) + (r.y - k.y) * (r.y - k.y)); if (d > 8) { c.x = (r.x - k.x) / d * F.allure; c.y = (r.y - k.y) / d * F.allure; } else { c.x = c.y = 0; r.t = 0; }
    e = F.vise && mieux.cmd ? F.vise * md / OBUS : 0; a = Math.atan2(mieux.y + (e ? mieux.cmd.y * VITESSE * e : 0) - k.y, mieux.x + (e ? mieux.cmd.x * VITESSE * e : 0) - k.x) + r.erreur; c.tir = false;
    if (k.pause <= 0 && !k.geant && p.force > 0) c.pv = k.type === "lourd" ? md < 140 : k.type === "moyen" ? r.vue && md < 260 : !!but2 && !r.vue && p.hasard() < 0.02;
    if (r.vue && md < 620) { c.vx = Math.cos(a); c.vy = Math.sin(a); if (r.tire <= 0 && Math.abs(ecart(k.canon, a)) < 0.12) { c.tir = true; r.tire = (1.2 + p.hasard() * 1.3) * F.tir; } }
    else { c.vx = c.vy = 0; if (r.brique && r.tire <= 0 && caseDe(p, k.x + Math.cos(k.canon) * 60, k.y + Math.sin(k.canon) * 60) === "x") { c.tir = true; r.tire = 0.8; } }
  }

  function campsVivants(p) { var vus = [], i; for (i = 0; i < p.tanks.length; i++) if (p.tanks[i].vivant && vus.indexOf(p.tanks[i].camp) < 0) vus.push(p.tanks[i].camp); return vus; }
  function avancer(p, dt) {
    var i, j, a, b, d, k, v; p.evenements = []; if (p.pause) return;
    if (p.phase === "fin") return;
    if (p.phase === "compte") { d = Math.ceil(p.attente); p.attente -= dt; if (Math.ceil(p.attente) !== d && p.attente > 0) dire(p, { t: "compte", n: Math.ceil(p.attente) }); if (p.attente <= 0) { p.phase = "jeu"; dire(p, { t: "partez" }); } return; }
    if (p.phase === "bilan") { p.attente -= dt; bougerObus(p, dt); if (p.attente <= 0) { if (termine(p)) { p.phase = "fin"; dire(p, { t: "fin" }); } else manche(p); } return; }
    p.temps += dt;
    v = p.temps < DEBUT_LAVE || revient(p) ? 0 : 1 + Math.floor((p.temps - DEBUT_LAVE) / PAS_LAVE); if (v !== p.lave) { p.lave = v; dire(p, { t: "lave", n: v }); }
    for (i = 0; i < p.tanks.length; i++) { k = p.tanks[i]; if (k.robot || k.absent) penser(p, k, dt); if (k.vivant) bougerTank(p, k, dt); else if (!revient(p)) viser(p, k, dt); }
    for (i = 0; i < p.tanks.length; i++) for (j = i + 1; j < p.tanks.length; j++) {
      a = p.tanks[i]; b = p.tanks[j]; if (!a.vivant || !b.vivant) continue; d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); if (d >= a.r + b.r) continue; if (d < 0.01) { a.x += 1; d = 1; } v = (a.r + b.r - d) / 2;
      var ux = (a.x - b.x) / d, uy = (a.y - b.y) / d; a.x += ux * v; a.y += uy * v; b.x -= ux * v; b.y -= uy * v; degager(p, a); degager(p, b);
    }
    bougerObus(p, dt); bougerBombes(p, dt); gererCaisses(p, dt); gererPieges(p, dt);
    if (revient(p)) { gererDrapeaux(p, dt); v = vainqueur(p); if (v !== undefined) conclure(p, v); return; }
    v = campsVivants(p); if (v.length <= 1 && !p.ralenti && !p.dernier && p.foyer) p.ralenti = 1.6;
    // Une demi-seconde de grâce : deux derniers tanks qui se détruisent ensemble font match nul.
    if (v.length <= 1) { p.dernier += dt; if (p.dernier > 0.5 || !v.length) conclure(p, v.length ? v[0] : null); } else p.dernier = 0;
  }
  // Drapeau et base : undefined tant que la manche continue, sinon le camp gagnant, ou null pour un match nul.
  function vainqueur(p) {
    var a, b, fini = p.temps >= LIMITE; if (p.mode === "drapeau") { a = p.score[0]; b = p.score[1]; if (a >= 3 || b >= 3) fini = true; } else { a = p.bases[0].vie; b = p.bases[1].vie; if (a <= 0 || b <= 0) { fini = true; p.foyer = p.bases[a <= 0 ? 0 : 1]; p.ralenti = 1.6; } }
    return !fini ? undefined : a === b ? null : a > b ? 0 : 1;
  }
  function conclure(p, camp) { p.gagnant = camp; if (camp !== null) { p.camps[camp].points += 3; p.camps[camp].gagnees++; } p.phase = "bilan"; p.attente = 5; p.bombes = []; dire(p, { t: "bilan", camp: camp }); }
  // Repart des scores d'une partie interrompue, au début de la manche suivante.
  function reprendre(p, m) {
    var i, k; for (i = 0; i < p.camps.length; i++) p.camps[i].points = m.points[i] || 0;
    for (i = 0; i < m.tanks.length; i++) { k = trouver(p, m.tanks[i].id); if (k) { k.detruits = m.tanks[i].detruits; if (TYPES[m.tanks[i].type]) k.type = m.tanks[i].type; } }
    p.ordre = m.ordre; p.manche = m.manche; if (termine(p)) p.phase = "fin"; else manche(p);
  }
  // Secondes avant la prochaine bande de lave.
  function prochaineLave(p) { return p.lave >= 7 || revient(p) ? null : DEBUT_LAVE + p.lave * PAS_LAVE - p.temps; }
  function meilleurs(p) { var max = -1, l = [], i; for (i = 0; i < p.camps.length; i++) { if (p.camps[i].points > max) { max = p.camps[i].points; l = [i]; } else if (p.camps[i].points === max) l.push(i); } return l; }
  // À égalité après la dernière manche, on rejoue (trois manches de plus au maximum).
  function termine(p) { return p.manche >= p.manches && (meilleurs(p).length === 1 || p.manche >= p.manches + 3); }
  return { creer: creer, commander: commander, choisir: choisir, revient: revient, porteDrapeau: porteDrapeau, reprendre: reprendre, avancer: avancer, trouver: trouver, enLave: enLave, prochaineLave: prochaineLave, meilleurs: meilleurs, termine: termine, terrain: terrain, pauseBombe: pauseBombe, TERRAINS: TERRAINS, TYPES: TYPES, TAPIS: TAPIS, LIMITE: LIMITE, T: T, COLS: COLS, LIGS: LIGS, L: L, H: H, R: R, VIES: VIES, RAYON_BOMBE: RAYON_BOMBE, RECHARGE: RECHARGE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
