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
  };
  const NOMS = Object.keys(JEUX);
  const dire = (jeu, r, d) => !r || r.score >= ABSENT ? "Pas de réponse" : JEUX[jeu].dire(r, d);

  function creer(joueurs, vies) {
    return { id: Math.random().toString(36).slice(2, 10), phase: "debut", n: 0, sac: [], vides: 0, vies,
      gens: joueurs.map((j, i) => ({ id: j.id, pseudo: j.pseudo, c: i % 12, vies, sorti: 0 })) };
  }
  const vivants = e => e.gens.filter(g => g.vies > 0);
  function manche(e, maintenant) {
    // Tous les mini-jeux passent avant qu'un seul revienne, et jamais deux fois de suite le même.
    if (!e.sac.length) { e.sac = melange(NOMS); if (e.sac[0] === e.jeu) e.sac.push(e.sac.shift()); }
    e.jeu = e.sac.shift(); e.n++; e.phase = "jeu"; e.d = JEUX[e.jeu].tirer(e.n); e.t0 = maintenant + INTRO; e.fin = e.t0 + JEUX[e.jeu].duree(e.d); delete e.bilan; delete e.suite; return e;
  }
  const propre = r => r && Number.isFinite(r.score) ? { score: Math.max(-1e8, Math.min(ABSENT, r.score)), x: Number.isFinite(r.x) ? r.x : 0 } : { score: ABSENT, x: 0 };
  // presents : ids encore dans le salon. Celui qui est parti sort de la partie.
  function conclure(e, resultats, presents, maintenant) {
    for (const g of e.gens) if (g.vies > 0 && !presents.includes(g.id)) { g.vies = 0; g.parti = true; g.sorti = e.n; g.place = 1e9; }
    const l = e.gens.filter(g => !g.parti && presents.includes(g.id)).map(g => ({ id: g.id, ...propre(resultats[g.id]), fantome: g.vies <= 0 })).sort((a, b) => a.score - b.score);
    const v = l.filter(r => !r.fantome), pire = v.at(-1)?.score, egal = v.length > 1 && v[0].score === pire;
    if (!egal && v.length > 1) for (const r of v) if (r.score === pire) { r.perd = true; const g = e.gens.find(g => g.id === r.id); if (--g.vies <= 0) { r.sort = true; g.sorti = e.n; g.place = r.score; } }
    e.vides = v.length && v.every(r => r.score >= ABSENT) ? e.vides + 1 : 0;
    for (const r of l) r.dit = r.fantome && r.score >= ABSENT ? "Pas fini" : dire(e.jeu, r, e.d);
    e.bilan = l; e.egal = egal; e.phase = "bilan"; e.pause = e.vides >= 2; e.suite = maintenant + BILAN + Math.min(8, l.length) * 250; return e;
  }
  // À la fin : le gagnant, puis les autres du dernier éliminé au premier.
  function podium(e) { return [...e.gens].sort((a, b) => b.vies - a.vies || b.sorti - a.sorti || (a.place ?? 0) - (b.place ?? 0)).map(g => g.id); }
  const finie = e => vivants(e).length <= 1;
  function terminer(e) { e.phase = "fin"; e.podium = podium(e); return e; }
  const estimer = (n, vies) => { const m = Math.max(1, (n - 1) * vies); return { manches: m, minutes: Math.max(1, Math.round(m * 27 / 60)) }; };
  return { JEUX, NOMS, INTRO, BILAN, GRACE, RATE, ABSENT, MAX_VIES, creer, manche, conclure, podium, terminer, finie, vivants, estimer, dire, secondes, melange };
})();
if (typeof module !== "undefined") module.exports = Moteur;
