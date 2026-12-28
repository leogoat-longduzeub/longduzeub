// Règles des « Mini-jeux en rafale ». Rien ici ne touche à l'écran ni au réseau : tout peut être essayé avec Node.
// Un résultat est { score, x } : le plus PETIT score gagne la manche, x sert seulement à l'affichage.
const Moteur = (() => {
  const I = typeof Infos === "undefined" ? require("./infos.js") : Infos;
  const INTRO = 6000, BILAN = 7500, GRACE = 2500, RATE = 1e6, ABSENT = 1e9, MAX_VIES = 3;
  const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = l => l[entre(0, l.length - 1)];
  const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = entre(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const virgule = (n, d) => n.toFixed(d).replace(".", ","), secondes = (ms, d = 2) => virgule(ms / 1000, d) + " s";

  // tirer(manche) -> le tirage commun à tous ; duree(d) -> temps maximal en ms ; dire(r, d) -> le texte du classement.
  const JEUX = {
    feu: { tirer() { const vert = entre(2600, 6500), leurres = []; let t = entre(900, 1700); while (t < vert - 900 && leurres.length < 2) { leurres.push({ t, c: un(["bleu", "jaune"]) }); t += entre(1100, 2000); } return { vert, leurres }; },
      duree: d => d.vert + 2500, dire: r => r.score >= RATE ? "Trop tôt !" : secondes(r.score, 3) },
    martele: { tirer: () => ({ temps: 8000 }), duree: d => d.temps, dire: r => `${r.x} coup${r.x > 1 ? "s" : ""}` },
    suite: { tirer(n) { const l = Math.min(8, 4 + Math.floor(n / 2)), suite = []; while (suite.length < l) { const c = entre(0, 3); if (suite.length < 2 || suite.at(-1) !== c || suite.at(-2) !== c) suite.push(c); } return { suite, pas: 750 }; },
      duree: d => I.vue("suite", d) + 9000, dire: (r, d) => r.x === d.suite.length ? "Tout juste" : `${r.x} sur ${d.suite.length}` },
    troupeau: { tirer(n) { const cible = entre(0, 2), combien = entre(6, 9 + Math.min(6, n)), betes = []; for (let k = 0; k < 3; k++) for (let i = 0, m = k === cible ? combien : entre(4, 9); i < m; i++) betes.push(k);
        // Une case par animal pour qu'ils ne se cachent pas entre eux.
        const cases = melange(Array.from({ length: 40 }, (_, i) => i)); return { cible, combien, betes: betes.map((k, i) => ({ k, c: cases[i], dx: entre(-18, 18), dy: entre(-10, 10), sens: un([-1, 1]) })), voir: 6000 }; },
      duree: d => d.voir + 8000, dire: r => `Réponse : ${r.x}` },
    chrono: { tirer: () => ({ cible: entre(5, 10) * 1000, visible: 2500 }), duree: d => d.cible + 4000, dire: r => secondes(r.x) },
    couleurs: { tirer() { const mots = []; while (mots.length < 10) { const encre = entre(0, 3), mot = (encre + entre(1, 3)) % 4; if (mots.at(-1)?.encre !== encre) mots.push({ mot, encre }); } return { mots }; },
      duree: () => 22000, dire: (r, d) => r.x < d.mots.length ? `${r.x} sur ${d.mots.length}` : secondes(r.score) },
    intrus: { tirer() { const genres = melange(["tourne", "forme", "teinte", "taille"]); return { pas: 5500, grilles: [0, 1, 2].map(i => { const c = entre(0, 3); return { genre: genres[i], forme: c, autre: (c + entre(1, 3)) % 4, ou: entre(0, 15) }; }) }; },
      duree: d => d.pas * d.grilles.length, dire: (r, d) => `${r.x} sur ${d.grilles.length}` },
    ordre: { tirer: () => ({ cases: melange(Array.from({ length: 16 }, (_, i) => i + 1)) }), duree: () => 25000, dire: r => r.x < 16 ? `${r.x} sur 16` : secondes(r.score) },
    vide: { tirer: () => ({ temps: entre(2600, 4600), force: entre(12, 24) / 10 }), duree: d => d.temps + 900, dire: r => r.score >= RATE ? "Dans le ravin" : `${virgule(r.score, 1)} m du vide` },
    taupe: { tirer() { const cases = []; while (cases.length < 15) { const c = entre(0, 15); if (cases.at(-1) !== c) cases.push(c); } return { cases }; }, duree: () => 20000, dire: (r, d) => r.x < d.cases.length ? `${r.x} sur ${d.cases.length}` : secondes(r.score) },
    calcul: { tirer(n) { const sommes = []; while (sommes.length < 8) { const k = entre(0, 2), a = k === 2 ? entre(3, 9) : entre(6, 20 + n * 2), b = k === 2 ? entre(3, 9) : k ? entre(2, a - 1) : entre(4, 19), bon = k === 2 ? a * b : k ? a - b : a + b, choix = new Set([bon]); while (choix.size < 3) { const x = bon + un([-10, -2, -1, 1, 2, 10]); if (x > 0) choix.add(x); } sommes.push({ t: `${a} ${"+−×"[k]} ${b}`, bon, choix: melange([...choix]) }); } return { sommes }; }, duree: () => 40000, dire: (r, d) => r.x < d.sommes.length ? `${r.x} sur ${d.sommes.length}` : secondes(r.score) },
    fleches: { tirer: () => ({ fleches: Array.from({ length: 14 }, (_, i) => ({ s: entre(0, 3), x: i > 2 && Math.random() < .35 ? 1 : 0 })) }), duree: () => 25000, dire: (r, d) => r.x < d.fleches.length ? `${r.x} sur ${d.fleches.length}` : secondes(r.score) },
    cible: { tirer: () => ({ tours: [1500, 1150, 850].map(t => t + entre(-120, 120)) }), duree: () => 15000, dire: (r, d) => r.x < d.tours.length ? `${r.x} sur ${d.tours.length}` : `${virgule(r.score, 1)} cm d'écart` },
    secouer: { tirer: () => ({ temps: 8000 }), duree: d => d.temps, dire: r => `${r.x} secousse${r.x > 1 ? "s" : ""}` },
    equilibre: { tirer: () => ({ temps: 12000, vent: Array.from({ length: 6 }, () => entre(0, 359)) }), duree: d => d.temps, dire: (r, d) => r.x >= d.temps ? "Tenue jusqu'au bout" : `Tombée à ${secondes(r.x, 1)}` },
  };
  const NOMS = Object.keys(JEUX);
  const dire = (jeu, r, d) => !r || r.score >= ABSENT ? "Pas de réponse" : JEUX[jeu].dire(r, d);

  // options.surprise : une manche, une seule, peut faire perdre le premier.
  function creer(joueurs, vies, { surprise = false } = {}) {
    return { no: 0, surprise, id: Math.random().toString(36).slice(2, 10), phase: "debut", n: 0, sac: [], vides: 0, vies,
      gens: joueurs.map((j, i) => ({ id: j.id, pseudo: j.pseudo, c: i % 12, vies, sorti: 0 })) };
  }
  const vivants = e => e.gens.filter(g => g.vies > 0);
  // bouge : tous les téléphones savent dire quand on les bouge. Sans cela, ces mini-jeux sont laissés de côté.
  function manche(e, maintenant, bouge = false) {
    e.sac = e.sac.filter(j => bouge || !I.JEUX[j].bouge);
    // Tous les mini-jeux passent avant qu'un seul revienne, et jamais deux fois de suite le même.
    if (!e.sac.length) { e.sac = melange(NOMS.filter(j => bouge || !I.JEUX[j].bouge)); if (e.sac[0] === e.jeu) e.sac.push(e.sac.shift()); }
    e.jeu = e.sac.shift(); e.no++; return lancer(e, maintenant); }
  // Après une pause en pleine manche, on refait le même mini-jeu avec un nouveau tirage : personne n'a pu réfléchir pendant l'arrêt.
  function lancer(e, maintenant) { e.n++; e.phase = "jeu"; delete e.pause; delete e.inverse; e.d = JEUX[e.jeu].tirer(e.no); e.t0 = maintenant + INTRO; e.fin = e.t0 + JEUX[e.jeu].duree(e.d); delete e.bilan; delete e.suite; return e;
  }
  const propre = r => r && Number.isFinite(r.score) ? { score: Math.max(-1e8, Math.min(ABSENT, r.score)), x: Number.isFinite(r.x) ? r.x : 0 } : { score: ABSENT, x: 0 };
  // presents : ids encore dans le salon. Celui qui est parti sort de la partie.
  function conclure(e, resultats, presents, maintenant) {
    for (const g of e.gens) if (g.vies > 0 && !presents.includes(g.id)) { g.vies = 0; g.parti = true; g.sorti = e.n; g.place = 1e9; }
    const l = e.gens.filter(g => !g.parti && presents.includes(g.id)).map(g => ({ id: g.id, ...propre(resultats[g.id]), fantome: g.vies <= 0 })).sort((a, b) => a.score - b.score);
    const v = l.filter(r => !r.fantome), egal = v.length > 1 && v[0].score === v.at(-1).score;
    // La manche surprise se décide ici : rien dans l'état ne la trahit avant.
    if (e.surprise && !egal && !e.duel && e.no > 1 && v.length > 2 && v[0].score < RATE && Math.random() < .22) { e.inverse = true; e.surprise = false; }
    // À plus de huit, les deux derniers perdent une vie : la partie ne traîne pas.
    const seuil = e.inverse ? v[0]?.score : v[v.length > 8 ? v.length - 2 : v.length - 1]?.score, perdant = r => e.inverse ? r.score === seuil : r.score >= seuil && r.score > v[0].score;
    if (!egal && v.length > 1) for (const r of v) if (perdant(r)) { r.perd = true; const g = e.gens.find(g => g.id === r.id); if (--g.vies <= 0) { r.sort = true; g.sorti = e.n; g.place = e.inverse ? 0 : r.score; } }
    e.vides = v.length && v.every(r => r.score >= ABSENT) ? e.vides + 1 : 0;
    for (const r of l) r.dit = r.fantome && r.score >= ABSENT ? "Pas fini" : dire(e.jeu, r, e.d);
    e.bilan = l; e.egal = egal; e.phase = "bilan"; e.pause = e.vides >= 2; e.suite = maintenant + BILAN + Math.min(8, l.length) * 250; return e;
  }
  // Plus que deux en course : les éliminés parient sur le gagnant du duel.
  const PARI = 11000, versDuel = e => !e.duel && vivants(e).length === 2 && e.gens.some(g => g.vies <= 0 && !g.parti);
  function pari(e, maintenant) { e.phase = "pari"; e.duel = vivants(e).map(g => g.id); e.t0 = maintenant; e.fin = maintenant + PARI; e.paris = {}; delete e.bilan; delete e.suite; return e; }
  // À la fin : le gagnant, puis les autres du dernier éliminé au premier.
  function podium(e) { return [...e.gens].sort((a, b) => b.vies - a.vies || (e.duel ? devant(e, b) - devant(e, a) : 0) || b.sorti - a.sorti || (a.place ?? 0) - (b.place ?? 0)).map(g => g.id); }
  // Après un duel : le perdant du duel est deuxième, puis viennent ceux qui avaient parié juste.
  const devant = (e, g) => e.duel.includes(g.id) ? 2 : e.paris?.[g.id] && e.gens.find(x => x.id === e.paris[g.id])?.vies > 0 ? 1 : 0;
  const finie = e => vivants(e).length <= 1;
  function terminer(e) { e.phase = "fin"; e.podium = podium(e); return e; }
  const estimer = (n, vies) => { const m = Math.max(1, Math.round(((n - 1) - Math.max(0, n - 8) / 2) * vies)); return { manches: m, minutes: Math.max(1, Math.round(m * 27 / 60)) }; };
  return { JEUX, NOMS, INTRO, BILAN, GRACE, RATE, ABSENT, MAX_VIES, PARI, creer, manche, lancer, versDuel, pari, conclure, podium, terminer, finie, vivants, estimer, dire, secondes, melange };
})();
if (typeof module !== "undefined") module.exports = Moteur;
