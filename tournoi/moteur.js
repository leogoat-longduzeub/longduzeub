// Règles du tournoi. Rien ici ne touche à l'écran ni au réseau : tout peut être essayé avec Node.
// Un « camp » est un joueur seul ou une équipe. Les manches sont les mini-jeux de rafale/moteur.js (Moteur), où le plus PETIT score gagne.
//   e.camps [{ nom, c (couleur), gens: [ids] }]   e.gens [{ id, pseudo, c, camp }]
//   e.tours [[{ a, b, sa, sb, v, ff }]]           a, b : numéros de camp (null : pas encore connu) ; v : le gagnant ; seul : exempté du premier tour
//   e.m { t, i, a, b, sa, sb, no, eg, but }       le match en cours
const Tournoi = (() => {
  const M = typeof Moteur === "undefined" ? require("../rafale/moteur.js") : Moteur, I = typeof Infos === "undefined" ? require("../rafale/infos.js") : Infos;
  const TIRAGE = 9000, AFFICHE = 6000, ATTENTE = 25000, POINT = 6000, VAINQUEUR = 7000, MIN = 3, MAX = 16;
  // but : manches à gagner pour passer ; finale : manches à gagner en finale
  const FORMATS = { rapide: { but: 1, finale: 2 }, normal: { but: 2, finale: 3 }, long: { but: 3, finale: 4 } };
  // Deux équipes seulement : il n'y a qu'un match, on le fait durer.
  const butDe = (format, finale, tours) => finale ? FORMATS[format].finale + (tours === 1 ? 2 : 0) : FORMATS[format].but;
  const EQUIPES = ["Les Rouges", "Les Bleus", "Les Verts", "Les Jaunes"];
  const hasard = n => Math.floor(Math.random() * n), pour = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const maxEquipes = n => Math.max(2, Math.min(4, Math.floor(n / 2)));

  // Ceux qui ont déjà une équipe la gardent, les autres vont dans la moins remplie.
  function repartir(ids, nb, choix = {}) {
    const l = pour(nb, () => []), reste = []; for (const id of ids) choix[id] >= 0 && choix[id] < nb ? l[choix[id]].push(id) : reste.push(id);
    for (const id of reste) l.reduce((m, x) => x.length < m.length ? x : m).push(id);
    return Object.fromEntries(l.flatMap((x, i) => x.map(id => [id, i])));
  }
  const ordre = n => { let l = [0]; while (l.length < n) l = l.flatMap(x => [x, l.length * 2 - 1 - x]); return l; };
  // Le tableau : une puissance de deux. Quand il manque du monde, quelques camps, tirés au sort et bien répartis, sautent le premier tour.
  function tableau(n) {
    const taille = 2 ** Math.ceil(Math.log2(n)), rang = ordre(taille), t0 = pour(taille / 2, i => ({ a: rang[2 * i], b: rang[2 * i + 1] })), tours = [];
    for (let k = taille / 2; k >= 1; k /= 2) tours.push(pour(k, () => ({ a: null, b: null, sa: 0, sb: 0, v: null })));
    t0.forEach((m, i) => { Object.assign(tours[0][i], m); if (m.b >= n) { Object.assign(tours[0][i], { b: null, v: m.a, seul: true }); avancer(tours, 0, i, m.a); } }); return tours;
  }
  function avancer(tours, t, i, v) { const s = tours[t + 1]?.[i >> 1]; if (s) s[i % 2 ? "b" : "a"] = v; }

  function creer(joueurs, { equipes = 0, choix = {}, format = "normal" } = {}, maintenant = 0) {
    let camps; const l = M.melange(joueurs);
    if (equipes) { const r = repartir(l.map(j => j.id), equipes, choix); camps = pour(equipes, c => ({ nom: EQUIPES[c], c, gens: joueurs.filter(j => r[j.id] === c).map(j => j.id) })).filter(c => c.gens.length); camps = M.melange(camps); }
    else camps = l.map(j => ({ nom: j.pseudo, c: joueurs.indexOf(j) % 12, gens: [j.id] }));
    const camp = id => camps.findIndex(c => c.gens.includes(id));
    return { id: Math.random().toString(36).slice(2, 10), n: 1, phase: "tirage", equipes: !!equipes, format: FORMATS[format] ? format : "normal", camps, gens: joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, camp: camp(j.id), c: camps[camp(j.id)].c })), tours: tableau(camps.length), pronos: {}, sac: [], vides: 0, t0: maintenant, fin: maintenant + TIRAGE };
  }

  const tours = e => e.tours.length, estFinale = (e, t = e.m?.t) => t === tours(e) - 1;
  const nomTour = (e, t = e.m.t) => ["Finale", "Demi-finale", "Quart de finale", "Huitième de finale"][tours(e) - 1 - t];
  // « la finale », « en demi-finale » : là où mène une victoire au tour t.
  const suivant = (e, t = e.m.t) => t + 1 < tours(e) ? nomTour(e, t + 1).toLowerCase() : "";
  // Les vrais matchs du tour, sans les exemptés : « Quart de finale 2 sur 3 ».
  function rang(e, t = e.m.t, i = e.m.i) { const l = e.tours[t].map((m, k) => m.seul ? -1 : k).filter(k => k >= 0); return { n: l.indexOf(i) + 1, sur: l.length }; }
  function aVenir(e) { for (let t = 0; t < e.tours.length; t++) for (let i = 0; i < e.tours[t].length; i++) if (e.tours[t][i].v == null) return { t, i }; return null; }
  const membres = (e, c) => e.gens.filter(g => g.camp === c), present = (e, c, la) => membres(e, c).some(g => la.includes(g.id));
  const joueursDuMatch = e => e.gens.filter(g => g.camp === e.m.a || g.camp === e.m.b), dansMatch = (e, id) => !!e.m && joueursDuMatch(e).some(g => g.id === id);
  // La couleur d'un camp dans ce match : deux joueurs seuls de même couleur ne se confondent pas.
  function teinte(e, c) { const x = e.camps[c].c; return !e.equipes && e.m && c === e.m.b && x === e.camps[e.m.a].c ? (x + 5) % 12 : x; }

  function affiche(e, maintenant, la) {
    const p = aVenir(e); if (!p) return terminer(e); const x = e.tours[p.t][p.i], finale = p.t === tours(e) - 1;
    e.m = { ...p, a: x.a, b: x.b, sa: 0, sb: 0, no: 0, eg: 0, but: butDe(e.format, finale, tours(e)) }; e.n++; delete e.bilan; delete e.d; delete e.jeu; e.paris = {};
    if (forfait(e, maintenant, la)) return e;
    e.phase = "affiche"; e.t0 = maintenant; e.fin = maintenant + ATTENTE + (finale ? 10000 : 0); return e;
  }
  // Un camp dont tout le monde est parti perd le match. Rend vrai si c'est arrivé.
  function forfait(e, maintenant, la) {
    if (!e.m) return false;
    const A = present(e, e.m.a, la), B = present(e, e.m.b, la); if (A && B) return false; gagner(e, A || !B && Math.random() < .5 ? "a" : "b", maintenant, true); return true;
  }
  // bouge : tous les téléphones du match savent dire quand on les bouge ; sinon ces mini-jeux sont laissés de côté.
  function manche(e, maintenant, bouge = false) {
    const ok = j => bouge || !I.JEUX[j].bouge;
    let k = e.sac.findIndex(ok); if (k < 0) { e.sac = M.melange(M.NOMS); if (e.sac[0] === e.jeu) e.sac.push(e.sac.shift()); k = e.sac.findIndex(ok); }
    e.jeu = e.sac.splice(k, 1)[0]; e.m.no++; return lancer(e, maintenant);
  }
  function lancer(e, maintenant) { e.n++; e.phase = "jeu"; delete e.pause; delete e.bilan; e.d = M.JEUX[e.jeu].tirer(Math.min(8, e.m.t * 2 + e.m.no)); e.t0 = maintenant + M.INTRO; e.fin = e.t0 + M.JEUX[e.jeu].duree(e.d); return e; }

  const propre = r => r && Number.isFinite(r.score) ? { score: Math.max(-1e8, Math.min(M.ABSENT, r.score)), x: Number.isFinite(r.x) ? r.x : 0 } : { score: M.ABSENT, x: 0 };
  // La moyenne des places de chaque camp décide : une équipe plus nombreuse n'est ni aidée ni gênée. Seul contre seul, c'est le meilleur score.
  function conclure(e, resultats, la, maintenant) {
    const l = joueursDuMatch(e).filter(g => la.includes(g.id)).map(g => ({ id: g.id, camp: g.camp === e.m.a ? "a" : "b", ...propre(resultats[g.id]) })).sort((x, y) => x.score - y.score);
    if (forfait(e, maintenant, la)) return e;
    for (const r of l) { const p = l.map((x, i) => x.score === r.score ? i + 1 : 0).filter(Boolean); r.place = (p[0] + p.at(-1)) / 2; r.dit = M.dire(e.jeu, r, e.d); }
    const moy = c => { const p = l.filter(r => r.camp === c).map(r => r.place); return p.reduce((s, x) => s + x, 0) / p.length; }, A = moy("a"), B = moy("b"), egal = Math.abs(A - B) < 1e-9;
    e.vides = l.every(r => r.score >= M.ABSENT) ? e.vides + 1 : 0; e.pause = e.vides >= 2;
    let v = egal ? null : A < B ? "a" : "b", sort = false; if (egal && ++e.m.eg >= 3) { v = Math.random() < .5 ? "a" : "b"; sort = true; } if (!egal) e.m.eg = 0;
    if (v) e.m["s" + v]++;
    e.bilan = { v, sort, l, a: Math.round(A * 10) / 10, b: Math.round(B * 10) / 10 }; e.phase = "point"; e.n++; e.t0 = maintenant; e.fin = maintenant + POINT; return e;
  }
  function gagner(e, v, maintenant, ff = false) {
    const m = e.m, x = e.tours[m.t][m.i]; Object.assign(x, { sa: m.sa, sb: m.sb, v: m[v], ...(ff && { ff: true }) }); avancer(e.tours, m.t, m.i, x.v);
    if (!ff) for (const [id, sur] of Object.entries(e.paris ?? {})) if (sur === v) e.pronos[id] = (e.pronos[id] ?? 0) + (estFinale(e) ? 2 : 1);
    m.v = v; m.ff = ff; e.phase = "vainqueur"; e.n++; delete e.pause; e.t0 = maintenant; e.fin = maintenant + VAINQUEUR; return e;
  }
  // Après l'écran d'un point ou d'un vainqueur : la suite.
  function continuer(e, maintenant, la, bouge) {
    delete e.pause;
    if (e.phase === "point") { const m = e.m; if (forfait(e, maintenant, la)) return e; return m.sa >= m.but ? gagner(e, "a", maintenant) : m.sb >= m.but ? gagner(e, "b", maintenant) : manche(e, maintenant, bouge); }
    return affiche(e, maintenant, la);
  }
  // Le champion, le finaliste, puis les autres : du plus loin au plus près, et les manches gagnées départagent.
  function classement(e) {
    const loin = e.camps.map((_, c) => { let t = -1, s = 0; e.tours.forEach((l, k) => l.forEach(m => { if (m.a === c || m.b === c) { t = k; s = m.a === c ? m.sa - m.sb : m.sb - m.sa; } })); return { c, t, s, v: e.tours.at(-1)[0].v === c ? 1 : 0 }; });
    return loin.sort((x, y) => y.v - x.v || y.t - x.t || y.s - x.s).map((x, i, l) => ({ c: x.c, place: 1 + l.findIndex(y => y.v === x.v && y.t === x.t) }));
  }
  function devins(e) { const max = Math.max(0, ...Object.values(e.pronos)); return max ? { max, ids: Object.keys(e.pronos).filter(id => e.pronos[id] === max) } : null; }
  function terminer(e) { e.phase = "fin"; e.n++; e.podium = classement(e); e.gagnants = membres(e, e.podium[0].c).map(g => g.id); e.devins = devins(e); delete e.bilan; delete e.pause; return e; }

  function estimer(n, equipes, format) { const c = equipes || n, duree = b => 15 + 26 * (b === 1 ? 1.05 : b * 1.7 - .9), but = f => butDe(format, f, Math.ceil(Math.log2(c))); return { matchs: c - 1, minutes: Math.max(1, Math.round((9 + (c - 2) * duree(but(false)) + duree(but(true)) + 15) / 60)) }; }
  return { TIRAGE, AFFICHE, ATTENTE, POINT, VAINQUEUR, MIN, MAX, FORMATS, EQUIPES, maxEquipes, repartir, tableau, creer, affiche, manche, lancer, conclure, gagner, forfait, continuer, classement, estimer, estFinale, nomTour, suivant, rang, aVenir, membres, joueursDuMatch, dansMatch, teinte };
})();
if (typeof module !== "undefined") module.exports = Tournoi;
