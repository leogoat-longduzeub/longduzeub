// Les règles de « Bataille de tanks ». Tout est calculé par la TV, 60 fois par seconde ; rien n'est dessiné ici (voir dessin.js).
// Écrit en vieux JavaScript (ES5) : les navigateurs de TV sont anciens.
//   var p = Moteur.creer({ joueurs: [{ id, pseudo, robot }], equipes: false, manches: 5, hasard: Math.random });
//   Moteur.commander(p, id, { x, y, vx, vy, tir })   x, y : direction du tank ; vx, vy : direction du canon (0 = tout droit)
//   Moteur.avancer(p, 1 / 60)                        puis lire p.evenements, vidé à chaque pas
var Moteur = (function () {
  "use strict";
  var T = 60, COLS = 25, LIGS = 13, L = COLS * T, H = LIGS * T, R = 23, VIES = 3;
  var VITESSE = 165, OBUS = 470, RECHARGE = 0.6, DEBUT_LAVE = 45, PAS_LAVE = 8, RAYON_BOMBE = 82;
  var BONUS = ["triple", "bouclier", "turbo", "rebond", "reparation"];
  // Un quart de chaque terrain, recopié en miroir. # acier, x brique, b buisson, ~ eau, s départ, . sol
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
      "..#...x..~~.b"] }
  ];

  function terrain(n) {
    var q = TERRAINS[n].plan, g = [], departs = [], x, y, c;
    for (y = 0; y < LIGS; y++) { g[y] = []; for (x = 0; x < COLS; x++) { c = q[y > 6 ? 12 - y : y].charAt(x > 12 ? 24 - x : x); g[y][x] = c === "s" ? "." : c; } }
    for (y = 0; y < 7; y++) for (x = 0; x < 13; x++) if (q[y].charAt(x) === "s") departs.push([x, y]);
    var places = [];
    for (x = 0; x < departs.length; x++) { c = departs[x]; places.push(c, [24 - c[0], 12 - c[1]], [24 - c[0], c[1]], [c[0], 12 - c[1]]); }
    return { grille: g, places: places };
  }

  function creer(o) {
    var p = { equipes: !!o.equipes, manches: o.manches || 5, hasard: o.hasard || Math.random, manche: 0, phase: "", temps: 0, evenements: [], tanks: [], camps: [], ordre: [], numero: 1 }, i, j;
    for (i = 0; i < TERRAINS.length; i++) p.ordre.push(i);
    for (i = p.ordre.length - 1; i > 0; i--) { j = Math.floor(p.hasard() * (i + 1)); var t = p.ordre[i]; p.ordre[i] = p.ordre[j]; p.ordre[j] = t; }
    for (i = 0; i < o.joueurs.length; i++) {
      j = o.joueurs[i]; var camp = p.equipes ? (j.camp === 0 || j.camp === 1 ? j.camp : i % 2) : i;
      p.tanks.push({ id: j.id, pseudo: j.pseudo, robot: !!j.robot, absent: false, camp: camp, rang: i, cmd: { x: 0, y: 0, vx: 0, vy: 0, tir: false }, detruits: 0, touches: 0 });
      if (!p.camps[camp]) p.camps[camp] = { points: 0, gagnees: 0 };
    }
    for (i = 0; i < p.camps.length; i++) if (!p.camps[i]) p.camps[i] = { points: 0, gagnees: 0 };
    manche(p); return p;
  }
  function manche(p) {
    var t = terrain(p.ordre[p.manche % p.ordre.length]), i, k, d, decale = Math.floor(p.hasard() * 4), n = p.tanks.length;
    p.terrain = p.ordre[p.manche % p.ordre.length]; p.nom = TERRAINS[p.terrain].nom; p.manche++;
    p.grille = t.grille; p.obus = []; p.bombes = []; p.caisses = []; p.lave = 0; p.temps = 0; p.phase = "compte"; p.attente = 3.2; p.prochaine = 5; p.gagnant = null; p.dernier = 0;
    for (i = 0; i < n; i++) {
      k = p.tanks[i]; d = p.equipes ? placeEquipe(p, k) : t.places[(i < 4 ? (i + decale) % 4 : 4 + (i + decale) % 4) % t.places.length];
      if (p.equipes) d = t.places[d];
      k.x = (d[0] + 0.5) * T; k.y = (d[1] + 0.5) * T; k.a = Math.atan2(H / 2 - k.y, L / 2 - k.x); k.canon = k.a;
      k.vies = VIES; k.vivant = true; k.recharge = 0.4; k.bouclier = false; k.triple = 0; k.turbo = 0; k.rebond = 0; k.abri = 0; k.brule = 0; k.marche = 0; k.recul = 0; k.viseurX = k.x; k.viseurY = k.y; k.ia = null; k.tirait = false;
    }
    dire(p, { t: "manche" });
  }
  // En équipe, un camp part à gauche et l'autre à droite.
  function placeEquipe(p, k) { var rang = 0, i, cote = [[0, 3, 4, 7], [2, 1, 6, 5]]; for (i = 0; i < p.tanks.length && p.tanks[i] !== k; i++) if (p.tanks[i].camp === k.camp) rang++; return cote[k.camp][rang % 4]; }
  function dire(p, e) { p.evenements.push(e); }
  function trouver(p, id) { for (var i = 0; i < p.tanks.length; i++) if (p.tanks[i].id === id) return p.tanks[i]; return null; }
  function borne(v) { v = +v; return v > 1 ? 1 : v < -1 ? -1 : v || 0; }
  function commander(p, id, c) { var k = trouver(p, id); if (k && c) k.cmd = { x: borne(c.x), y: borne(c.y), vx: borne(c.vx), vy: borne(c.vy), tir: !!c.tir }; }

  function caseDe(p, x, y) { var c = Math.floor(x / T), l = Math.floor(y / T); return c < 0 || l < 0 || c >= COLS || l >= LIGS ? "#" : p.grille[l][c]; }
  function dur(c) { return c === "#" || c === "x"; }
  function enLave(p, x, y) { if (!p.lave) return false; var c = Math.floor(x / T), l = Math.floor(y / T); return Math.min(c, l, COLS - 1 - c, LIGS - 1 - l) < p.lave; }
  function ecart(a, b) { var d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; }
  function tourner(a, vers, pas) { var d = ecart(a, vers); return Math.abs(d) <= pas ? vers : a + (d > 0 ? pas : -pas); }

  // Repousse le tank hors des murs, de l'eau et du bord.
  function degager(p, k) {
    var c0 = Math.floor((k.x - R) / T), c1 = Math.floor((k.x + R) / T), l0 = Math.floor((k.y - R) / T), l1 = Math.floor((k.y + R) / T), c, l, px, py, dx, dy, d;
    for (l = l0; l <= l1; l++) for (c = c0; c <= c1; c++) {
      if (c < 0 || l < 0 || c >= COLS || l >= LIGS) continue; d = p.grille[l][c]; if (!dur(d) && d !== "~") continue;
      px = Math.max(c * T, Math.min(k.x, c * T + T)); py = Math.max(l * T, Math.min(k.y, l * T + T)); dx = k.x - px; dy = k.y - py; d = Math.sqrt(dx * dx + dy * dy);
      if (d >= R) continue;
      if (d > 0.01) { k.x += dx / d * (R - d); k.y += dy / d * (R - d); } else { dx = k.x - (c + 0.5) * T; dy = k.y - (l + 0.5) * T; if (Math.abs(dx) > Math.abs(dy)) k.x += dx > 0 ? 4 : -4; else k.y += dy > 0 ? 4 : -4; }
    }
    k.x = Math.max(R, Math.min(L - R, k.x)); k.y = Math.max(R, Math.min(H - R, k.y));
  }

  function toucher(p, k, par, force) {
    if (!k.vivant || p.phase !== "jeu" || (k.abri > 0 && !force)) return;
    k.abri = 0.45;
    if (k.bouclier) { k.bouclier = false; dire(p, { t: "bouclier", id: k.id, x: k.x, y: k.y }); return; }
    k.vies--; var a = par === null || par === undefined ? null : p.tanks[par];
    if (k.vies > 0) { dire(p, { t: "touche", id: k.id, x: k.x, y: k.y }); if (a && a !== k) a.touches++; return; }
    k.vivant = false; k.viseurX = k.x; k.viseurY = k.y; k.recharge = 2.5; k.mort = p.temps;
    if (a && a.camp !== k.camp) { a.detruits++; p.camps[a.camp].points++; } else a = a === k ? a : null;
    dire(p, { t: "mort", id: k.id, par: a ? a.id : null, x: k.x, y: k.y });
  }
  function casser(p, c, l) { if (c >= 0 && l >= 0 && c < COLS && l < LIGS && p.grille[l][c] === "x") { p.grille[l][c] = "."; dire(p, { t: "brique", c: c, l: l, x: (c + 0.5) * T, y: (l + 0.5) * T }); } }

  function tirer(p, k) {
    var n = k.triple > 0 ? 3 : 1, i, a, x, y; if (n === 3) k.triple--;
    for (i = 0; i < n; i++) {
      a = k.canon + (n === 1 ? 0 : (i - 1) * 0.21); x = k.x + Math.cos(a) * 30; y = k.y + Math.sin(a) * 30;
      p.obus.push({ n: p.numero++, x: k.x, y: k.y, vx: Math.cos(a) * OBUS, vy: Math.sin(a) * OBUS, par: k.rang, rebonds: k.rebond > 0 ? 4 : 1, neuf: true, vie: 4, or: k.rebond > 0 });
      var o = p.obus[p.obus.length - 1]; if (dur(caseDe(p, x, y))) { casser(p, Math.floor(x / T), Math.floor(y / T)); o.vie = 0; o.x = x - Math.cos(a) * 8; o.y = y - Math.sin(a) * 8; } else { o.x = x; o.y = y; }
    }
    if (k.rebond > 0) k.rebond--; k.recharge = RECHARGE; k.recul = 1; dire(p, { t: "tir", id: k.id, x: k.x + Math.cos(k.canon) * 38, y: k.y + Math.sin(k.canon) * 38, a: k.canon });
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
          if ((k.x - o.x) * (k.x - o.x) + (k.y - o.y) * (k.y - o.y) < (R + 7) * (R + 7)) { toucher(p, k, o.par); fin = true; }
        }
        for (j = 0; j < i && !fin; j++) { k = p.obus[j]; if (!k.mort && k.par !== o.par && Math.abs(k.x - o.x) < 13 && Math.abs(k.y - o.y) < 13) { k.mort = true; dire(p, { t: "eclat", x: k.x, y: k.y }); fin = true; } }
      }
      if (fin) { o.mort = true; dire(p, { t: "eclat", x: o.x, y: o.y }); }
    }
    for (i = p.obus.length - 1; i >= 0; i--) if (p.obus[i].mort) p.obus.splice(i, 1);
  }

  function bougerTank(p, k, dt) {
    var c = k.cmd, m = Math.sqrt(c.x * c.x + c.y * c.y), v = 0, vers, w;
    if (m > 0.18) { m = Math.min(1, m); vers = Math.atan2(c.y, c.x); w = Math.cos(ecart(k.a, vers)); k.a = tourner(k.a, vers, 8.5 * dt); v = VITESSE * (0.35 + 0.65 * m) * Math.max(0, w) * (k.turbo > 0 ? 1.55 : 1); }
    k.x += Math.cos(k.a) * v * dt; k.y += Math.sin(k.a) * v * dt; k.marche += v * dt;
    vers = Math.sqrt(c.vx * c.vx + c.vy * c.vy) > 0.25 ? Math.atan2(c.vy, c.vx) : k.a; k.canon = tourner(k.canon, vers, 13 * dt);
    k.recharge -= dt; k.abri -= dt; k.turbo -= dt; k.recul = Math.max(0, k.recul - dt * 6); degager(p, k);
    if (c.tir && k.recharge <= 0) tirer(p, k);
    if (enLave(p, k.x, k.y)) { k.brule += dt; if (k.brule > 1.3) { k.brule = 0; toucher(p, k, null, true); } } else k.brule = Math.max(0, k.brule - dt);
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
      for (j = 0; j < p.tanks.length; j++) { k = p.tanks[j]; if (k.vivant && !(p.equipes && k.camp === p.tanks[b.par].camp) && (k.x - b.x) * (k.x - b.x) + (k.y - b.y) * (k.y - b.y) < RAYON_BOMBE * RAYON_BOMBE) toucher(p, k, b.par); }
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
        k = p.tanks[j]; if (!k.vivant || (k.x - c.x) * (k.x - c.x) + (k.y - c.y) * (k.y - c.y) > 42 * 42) continue;
        if (c.type === "triple") k.triple = 4; else if (c.type === "bouclier") k.bouclier = true; else if (c.type === "turbo") k.turbo = 7; else if (c.type === "rebond") k.rebond = 6; else k.vies = Math.min(VIES, k.vies + 1);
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
    var r = k.ia || (k.ia = { t: 0, erreur: 0, cote: 1, tire: 0.8 }), c = k.cmd, i, a, d, mieux = null, md = 1e9, e, but; r.t -= dt; r.tire -= dt;
    for (i = 0; i < p.tanks.length; i++) { a = p.tanks[i]; if (a === k || !a.vivant || a.camp === k.camp) continue; d = Math.sqrt((a.x - k.x) * (a.x - k.x) + (a.y - k.y) * (a.y - k.y)); if (d < md) { md = d; mieux = a; } }
    if (!mieux) { c.x = c.y = 0; c.tir = false; return; }
    if (!k.vivant) { d = md = Math.sqrt((mieux.x - k.viseurX) * (mieux.x - k.viseurX) + (mieux.y - k.viseurY) * (mieux.y - k.viseurY)) || 1; c.x = (mieux.x - k.viseurX) / Math.max(d, 90); c.y = (mieux.y - k.viseurY) / Math.max(d, 90); c.tir = d < 60; return; }
    if (r.t <= 0) {
      r.t = 0.3 + p.hasard() * 0.25; r.erreur = (p.hasard() - 0.5) * 0.5; if (p.hasard() < 0.25) r.cote = -r.cote; r.vue = voit(p, k.x, k.y, mieux.x, mieux.y); but = mieux; r.brique = false;
      for (i = 0; i < p.caisses.length; i++) { a = p.caisses[i]; d = Math.abs(a.x - k.x) + Math.abs(a.y - k.y); if (d < 330 && (!r.vue || d < md)) but = a; }
      if (enLave(p, k.x, k.y) && but === mieux) but = { x: L / 2, y: H / 2 };
      e = null; if (!(r.vue && md < 330 && but === mieux)) { e = chemin(p, k, but.x, but.y, false); if (!e) { e = chemin(p, k, but.x, but.y, true); r.brique = !!e; } }
      if (e) { r.x = (e.c + 0.5) * T; r.y = (e.l + 0.5) * T; } else { a = Math.atan2(mieux.y - k.y, mieux.x - k.x) + r.cote * 1.5; r.x = k.x + Math.cos(a) * 90; r.y = k.y + Math.sin(a) * 90; if (enLave(p, r.x, r.y)) { r.x = L / 2; r.y = H / 2; } }
    }
    d = Math.sqrt((r.x - k.x) * (r.x - k.x) + (r.y - k.y) * (r.y - k.y)); if (d > 8) { c.x = (r.x - k.x) / d * 0.85; c.y = (r.y - k.y) / d * 0.85; } else { c.x = c.y = 0; r.t = 0; }
    a = Math.atan2(mieux.y - k.y, mieux.x - k.x) + r.erreur; c.tir = false;
    if (r.vue && md < 620) { c.vx = Math.cos(a); c.vy = Math.sin(a); if (r.tire <= 0 && Math.abs(ecart(k.canon, a)) < 0.12) { c.tir = true; r.tire = 1.2 + p.hasard() * 1.3; } }
    else { c.vx = c.vy = 0; if (r.brique && r.tire <= 0 && caseDe(p, k.x + Math.cos(k.canon) * 60, k.y + Math.sin(k.canon) * 60) === "x") { c.tir = true; r.tire = 0.8; } }
  }

  function campsVivants(p) { var vus = [], i; for (i = 0; i < p.tanks.length; i++) if (p.tanks[i].vivant && vus.indexOf(p.tanks[i].camp) < 0) vus.push(p.tanks[i].camp); return vus; }
  function avancer(p, dt) {
    var i, j, a, b, d, k, v; p.evenements = [];
    if (p.phase === "fin") return;
    if (p.phase === "compte") { d = Math.ceil(p.attente); p.attente -= dt; if (Math.ceil(p.attente) !== d && p.attente > 0) dire(p, { t: "compte", n: Math.ceil(p.attente) }); if (p.attente <= 0) { p.phase = "jeu"; dire(p, { t: "partez" }); } return; }
    if (p.phase === "bilan") { p.attente -= dt; bougerObus(p, dt); if (p.attente <= 0) { if (termine(p)) { p.phase = "fin"; dire(p, { t: "fin" }); } else manche(p); } return; }
    p.temps += dt;
    v = p.temps < DEBUT_LAVE ? 0 : 1 + Math.floor((p.temps - DEBUT_LAVE) / PAS_LAVE); if (v !== p.lave) { p.lave = v; dire(p, { t: "lave", n: v }); }
    for (i = 0; i < p.tanks.length; i++) { k = p.tanks[i]; if (k.robot || k.absent) penser(p, k, dt); if (k.vivant) bougerTank(p, k, dt); else viser(p, k, dt); }
    for (i = 0; i < p.tanks.length; i++) for (j = i + 1; j < p.tanks.length; j++) {
      a = p.tanks[i]; b = p.tanks[j]; if (!a.vivant || !b.vivant) continue; d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); if (d >= 2 * R) continue; if (d < 0.01) { a.x += 1; d = 1; } v = (2 * R - d) / 2;
      var ux = (a.x - b.x) / d, uy = (a.y - b.y) / d; a.x += ux * v; a.y += uy * v; b.x -= ux * v; b.y -= uy * v; degager(p, a); degager(p, b);
    }
    bougerObus(p, dt); bougerBombes(p, dt); gererCaisses(p, dt);
    v = campsVivants(p);
    // Une demi-seconde de grâce : deux derniers tanks qui se détruisent ensemble font match nul.
    if (v.length <= 1) { p.dernier += dt; if (p.dernier > 0.5 || !v.length) { p.gagnant = v.length ? v[0] : null; if (v.length) { p.camps[v[0]].points += 3; p.camps[v[0]].gagnees++; } p.phase = "bilan"; p.attente = 5; p.bombes = []; dire(p, { t: "bilan", camp: p.gagnant }); } } else p.dernier = 0;
  }
  // Repart des scores d'une partie interrompue, au début de la manche suivante.
  function reprendre(p, m) {
    var i, k; for (i = 0; i < p.camps.length; i++) p.camps[i].points = m.points[i] || 0;
    for (i = 0; i < m.tanks.length; i++) { k = trouver(p, m.tanks[i].id); if (k) k.detruits = m.tanks[i].detruits; }
    p.ordre = m.ordre; p.manche = m.manche; if (termine(p)) p.phase = "fin"; else manche(p);
  }
  // Secondes avant la prochaine bande de lave.
  function prochaineLave(p) { return p.lave >= 7 ? null : DEBUT_LAVE + p.lave * PAS_LAVE - p.temps; }
  function meilleurs(p) { var max = -1, l = [], i; for (i = 0; i < p.camps.length; i++) { if (p.camps[i].points > max) { max = p.camps[i].points; l = [i]; } else if (p.camps[i].points === max) l.push(i); } return l; }
  // À égalité après la dernière manche, on rejoue (trois manches de plus au maximum).
  function termine(p) { return p.manche >= p.manches && (meilleurs(p).length === 1 || p.manche >= p.manches + 3); }
  return { creer: creer, commander: commander, reprendre: reprendre, avancer: avancer, trouver: trouver, enLave: enLave, prochaineLave: prochaineLave, meilleurs: meilleurs, termine: termine, terrain: terrain, pauseBombe: pauseBombe, TERRAINS: TERRAINS, T: T, COLS: COLS, LIGS: LIGS, L: L, H: H, R: R, VIES: VIES, RAYON_BOMBE: RAYON_BOMBE, RECHARGE: RECHARGE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
