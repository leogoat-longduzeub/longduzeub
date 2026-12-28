// Les règles de « Sur la même longueur d'onde », sans affichage.
// etat : public. arbitre : secret de l'hôte (cible, cadrans à venir, aiguilles cachées), gardé dans un canal sans membre. Le guide seul reçoit la cible.
// Phases : camps (équipes) -> indice -> vise -> pari (équipes) -> revele -> indice… -> fin
// Modes : equipes (deux équipes, chacune son tour), solo (chacun son aiguille cachée), ensemble (tout le monde contre le jeu)
const Moteur = (() => {
  const ZONES = [[3.5, 4], [9, 3], [15, 2]], CHANGER = 2, RETARD = 1500, PARI = 30; // demi-largeur et points ; cadrans refusables ; ms laissées aux retardataires ; secondes pour parier
  const LONGUEURS = { courte: [3, 6], normale: [4, 10], longue: [6, 16] }; // tours par équipe ; tours en tout sinon
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }
  // Les cadrans jamais vus d'abord, puis les plus anciens.
  function trier(tous, vus) {
    const rang = new Map(vus.map((c, i) => [c, i]));
    return [...melanger(tous.filter(t => !rang.has(t.cle))), ...tous.filter(t => rang.has(t.cle)).sort((a, b) => rang.get(a.cle) - rang.get(b.cle))];
  }
  const mode = (voulu, n) => voulu === "equipes" && n < 4 || voulu === "solo" && n < 3 ? "ensemble" : voulu;
  // Chez « chacun pour soi », tout le monde est guide autant de fois.
  const combien = (m, longueur, n) => { const [a, b] = LONGUEURS[longueur]; return m === "equipes" ? 2 * a : m === "solo" ? n * Math.max(1, Math.round(b / n)) : b; };

  function creer({ gens, themes, mode: m, longueur, duree }) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36), l = melanger(gens);
    const etat = { id, n: 0, mode: m, longueur, duree, tour: 0, total: combien(m, longueur, gens.length), phase: "camps", gens: l.map(({ id, pseudo }, i) => ({ id, pseudo, camp: m === "equipes" ? i % 2 : 0 })), dernier: [null, null], scores: {} };
    const arbitre = { id, themes: themes.map(({ gauche, droite }) => [gauche, droite]), cible: 50, caches: {} };
    if (m === "equipes") etat.scores = { 0: 0, 1: 0 }; else if (m === "solo") for (const j of l) etat.scores[j.id] = 0; else { etat.scores = { tous: 0 }; etat.but = 2 * etat.total; }
    if (m !== "equipes") tour(etat, arbitre, gens.map(j => j.id));
    return { etat, arbitre };
  }

  const camp = (e, c, presents) => e.gens.filter(j => (e.mode !== "equipes" || j.camp === c) && presents.includes(j.id)).map(j => j.id);
  const viseurs = (e, presents) => camp(e, e.camp, presents).filter(id => id !== e.guide);
  const parieurs = (e, presents) => e.mode === "equipes" ? camp(e, 1 - e.camp, presents) : [];
  const possible = (e, presents) => e.mode === "equipes" ? [0, 1].every(c => camp(e, c, presents).length > 1) : camp(e, 0, presents).length > 1;

  /* ---- Les équipes */
  // Quelqu'un est parti et son équipe n'a plus qu'un joueur : si l'autre en a trois ou plus, un des siens change de camp. Rend vrai si on peut continuer.
  function equilibrer(e, presents) {
    if (e.mode === "equipes") { const n = [0, 1].map(c => camp(e, c, presents)), petit = n[0].length < n[1].length ? 0 : 1; if (n[petit].length === 1 && n[1 - petit].length > 2) { const id = n[1 - petit].filter(x => x !== e.guide).at(-1); e.gens.find(j => j.id === id).camp = petit; } }
    return possible(e, presents);
  }
  function changerCamp(e, id) { const j = e.gens.find(j => j.id === id); if (e.phase !== "camps" || !j) return false; j.camp = 1 - j.camp; e.n++; }
  function remelanger(e) { if (e.phase !== "camps") return false; melanger(e.gens).forEach((j, i) => { j.camp = i % 2; }); e.n++; }
  function commencer(e, a, presents) { if (e.phase !== "camps" || !possible(e, presents)) return false; e.premier = hasard(2); tour(e, a, presents); }

  /* ---- Un tour */
  function cadran(e, a) { const t = a.themes.shift(); a.themes.push(t); e.theme = { gauche: t[0], droite: t[1] }; a.cible = 4 + hasard(921) / 10; e.n++; }
  function tour(e, a, presents, meme = false) {
    if (!meme) { e.tour++; e.camp = e.mode === "equipes" ? (e.premier + e.tour - 1) % 2 : 0; }
    // Le suivant de la liste après le dernier guide, parmi ceux qui sont là.
    const l = e.gens.filter(j => e.mode !== "equipes" || j.camp === e.camp).map(j => j.id), i = l.indexOf(e.dernier[e.camp]);
    e.guide = e.dernier[e.camp] = [...l.slice(i + 1), ...l.slice(0, i + 1)].find(id => presents.includes(id));
    Object.assign(e, { phase: "indice", indice: "", aiguilles: {}, faits: [], paris: {}, limite: 0, resultat: null, refus: CHANGER }); a.caches = {}; cadran(e, a);
  }
  function autre(e, a, de) { if (e.phase !== "indice" || de !== e.guide || !e.refus) return false; e.refus--; cadran(e, a); }
  function donner(e, de, { n, texte }, t) {
    if (e.phase !== "indice" || de !== e.guide || n !== e.n) return false;
    e.indice = String(texte ?? "").replace(/\s+/g, " ").trim().slice(0, 60); e.phase = "vise"; e.limite = e.duree ? t + e.duree * 1000 : 0; e.n++;
  }
  function viser(e, a, de, { n, v, ok }, presents) {
    if (e.phase !== "vise" || n !== e.n || !viseurs(e, presents).includes(de) || !Number.isFinite(v)) return false;
    (e.mode === "solo" ? a.caches : e.aiguilles)[de] = Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
    e.faits = e.faits.filter(id => id !== de); if (ok) e.faits.push(de);
  }
  const moyenne = l => l.length ? Math.round(l.reduce((s, v) => s + v, 0) / l.length * 10) / 10 : null;
  const points = (v, cible) => v == null ? 0 : ZONES.find(([l]) => Math.abs(v - cible) <= l)?.[1] ?? 0;
  function fermer(e, a, presents, t) {
    e.n++; if (e.mode === "solo") e.aiguilles = a.caches;
    e.aiguille = e.mode === "solo" ? null : moyenne(Object.values(e.aiguilles));
    if (e.aiguille === null || !parieurs(e, presents).length) return reveler(e, a);
    e.phase = "pari"; e.limite = e.duree ? t + PARI * 1000 : 0;
  }
  function parier(e, de, { n, cote }, presents) { if (e.phase !== "pari" || n !== e.n || !parieurs(e, presents).includes(de) || !["g", "d"].includes(cote)) return false; e.paris[de] = cote; }
  // Le pari suit la majorité. À égalité, il est perdu.
  function pari(e) { const l = Object.values(e.paris), g = l.filter(c => c === "g").length, d = l.length - g; return g > d ? "g" : d > g ? "d" : null; }
  function reveler(e, a) {
    const cible = a.cible, gains = {}; let p = null, bon = false;
    if (e.mode === "solo") {
      const l = e.gens.map(j => j.id).filter(id => id in e.aiguilles); for (const id of l) gains[id] = points(e.aiguilles[id], cible);
      gains[e.guide] = l.length ? Math.round(l.reduce((s, id) => s + gains[id], 0) / l.length) : 0;
    } else {
      const g = points(e.aiguille, cible); gains[e.mode === "equipes" ? e.camp : "tous"] = g;
      if (e.mode === "equipes") { p = pari(e); bon = !!p && g < 4 && e.aiguille !== null && (cible < e.aiguille ? "g" : "d") === p; gains[1 - e.camp] = bon ? 1 : 0; }
    }
    for (const [k, v] of Object.entries(gains)) e.scores[k] = (e.scores[k] ?? 0) + v;
    e.phase = "revele"; e.limite = 0; e.resultat = { cible, gains, pari: p, bon }; e.n++;
  }
  function suite(e, a, presents) { if (e.phase !== "revele") return false; if (e.tour >= e.total || !equilibrer(e, presents)) return finir(e); tour(e, a, presents); }
  function finir(e) {
    const s = e.scores; e.phase = "fin"; e.n++;
    e.gagnants = e.mode === "ensemble" ? s.tous >= e.but ? e.gens.map(j => j.id) : [] : e.mode === "equipes" ? e.gens.filter(j => s[j.camp] >= s[1 - j.camp]).map(j => j.id) : e.gens.map(j => j.id).filter(id => s[id] > 0 && s[id] === Math.max(...Object.values(s)));
  }
  // L'hôte débloque la partie : un autre guide, ou on n'attend plus.
  function pousser(e, a, presents, t) { if (e.phase === "indice") return tour(e, a, presents, true); if (e.phase === "vise") return fermer(e, a, presents, t); if (e.phase === "pari") return reveler(e, a); return false; }

  // Ce que l'hôte doit faire maintenant, sans attendre personne. Rend false s'il n'y a rien à faire.
  function avancer(e, a, presents, t) {
    if (e.phase === "fin" || e.phase === "revele") return false;
    if (e.phase === "camps") { const l = e.gens.filter(j => presents.includes(j.id)); if (l.length === e.gens.length) return false; e.gens = l; e.n++; return l.length < 4 ? finir(e) : undefined; }
    if (!possible(e, presents)) return equilibrer(e, presents) ? tour(e, a, presents, true) : finir(e);
    const tard = e.limite && t > e.limite + RETARD;
    if (e.phase === "indice") return presents.includes(e.guide) ? false : tour(e, a, presents, true);
    if (e.phase === "vise") return tard || viseurs(e, presents).every(id => e.faits.includes(id)) ? fermer(e, a, presents, t) : false;
    return tard || parieurs(e, presents).every(id => e.paris[id]) ? reveler(e, a) : false;
  }
  return { ZONES, LONGUEURS, trier, mode, combien, creer, camp, viseurs, parieurs, possible, changerCamp, remelanger, commencer, autre, donner, viser, moyenne, points, parier, suite, pousser, avancer };
})();
