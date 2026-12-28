// Les règles de « Qui de nous ? », sans affichage.
// etat : public. arbitre : secret de l'hôte (votes, points, questions à venir), gardé dans un canal sans membre.
// Points : 1 si on désigne la même personne que la majorité, 2 si on s'est désigné soi-même avec raison.
const Moteur = (() => {
  const RESERVE = 15; // questions en plus, pour pouvoir en passer
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  // Les questions jamais vues d'abord, puis les plus anciennes.
  function tirer(toutes, vues, combien) {
    const rang = new Map(vues.map((q, i) => [q, i]));
    const neuves = melanger(toutes.filter(q => !rang.has(q))), autres = toutes.filter(q => rang.has(q)).sort((a, b) => rang.get(a) - rang.get(b));
    return [...neuves, ...autres].slice(0, combien);
  }
  function creer({ gens, questions, total, montrer }) {
    total = Math.min(total, questions.length);
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const arbitre = { id, questions: questions.slice(0, total + RESERVE), votes: {}, points: {} };
    const etat = { id, phase: "vote", tour: 0, numero: 1, total, montrer: !!montrer, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), question: questions[0], faits: [], histoire: [] };
    etat.passable = passable(etat, arbitre);
    return { etat, arbitre };
  }
  const passable = (e, a) => a.questions.length - 1 - e.tour > e.total - e.numero;

  function voter(e, a, de, { tour, pour } = {}) {
    if (e.phase !== "vote" || tour !== e.tour || !e.gens.some(j => j.id === de) || !e.gens.some(j => j.id === pour) || a.votes[de]) return false;
    a.votes[de] = pour; e.faits = Object.keys(a.votes); return true;
  }
  const complet = (e, presents) => e.phase === "vote" && e.faits.length > 0 && presents.length > 0 && presents.every(id => e.faits.includes(id) || !e.gens.some(j => j.id === id));

  function elus(voix) { const max = Math.max(0, ...Object.values(voix)); return max < 2 ? [] : Object.keys(voix).filter(id => voix[id] === max); }
  const gain = (de, pour, gagnants) => gagnants.includes(pour) ? de === pour ? 2 : 1 : 0;
  function reveler(e, a) {
    const voix = {};
    for (const pour of Object.values(a.votes)) voix[pour] = (voix[pour] ?? 0) + 1;
    e.elus = elus(voix); e.voix = voix; e.phase = "resultat";
    if (e.montrer) e.qui = { ...a.votes };
    for (const [de, pour] of Object.entries(a.votes)) a.points[de] = (a.points[de] ?? 0) + gain(de, pour, e.elus);
    e.histoire = [...e.histoire, { q: e.question, voix }];
  }
  function suivante(e, a, passer = false) {
    if (!passer && e.numero >= e.total) return finir(e, a);
    if (!passer) e.numero++;
    e.tour++; a.votes = {}; e.question = a.questions[e.tour]; e.faits = []; e.phase = "vote"; e.passable = passable(e, a);
    delete e.elus; delete e.voix; delete e.qui;
  }
  function finir(e, a) {
    e.phase = "fin"; e.points = Object.fromEntries(e.gens.map(j => [j.id, a.points[j.id] ?? 0]));
    const max = Math.max(...Object.values(e.points));
    e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  // La question où ce joueur a reçu le plus de voix.
  function dossier(e, id) { let m = null; for (const h of e.histoire) if ((h.voix[id] ?? 0) > (m?.n ?? 0)) m = { q: h.q, n: h.voix[id] }; return m; }
  return { tirer, creer, voter, complet, reveler, suivante, finir, gain, dossier, hasard, RESERVE };
})();
