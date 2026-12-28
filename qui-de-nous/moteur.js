// Les règles de « Qui de nous ? », sans affichage.
// etat : public. arbitre : secret de l'hôte (votes, points, questions à venir), gardé dans un canal sans membre.
// Points : 1 si on désigne la même personne que la majorité, 2 si on s'est désigné soi-même avec raison.
// En option : « défense » (le plus désigné a 15 secondes pour plaider, puis tout le monde revote, et seul ce second vote compte)
// et « devine » (chacun parie sur le nombre de voix qu'il va recevoir : 1 point si c'est juste).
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
  const DEFENSE = 15000;
  function creer({ gens, questions, total, montrer, defense, devine }) {
    total = Math.min(total, questions.length);
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const arbitre = { id, questions: questions.slice(0, total + RESERVE), votes: {}, paris: {}, points: {} };
    const etat = { id, phase: "vote", tour: 0, rang: 0, defense: !!defense, devine: !!devine, numero: 1, total, montrer: !!montrer, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), question: questions[0], faits: [], histoire: [] };
    etat.passable = passable(etat, arbitre);
    return { etat, arbitre };
  }
  const rang = e => e.rang ?? e.tour; // tour change à chaque vote, rang à chaque question
  const passable = (e, a) => !e.accuse && a.questions.length - 1 - rang(e) > e.total - e.numero;

  function voter(e, a, de, { tour, pour, voix } = {}) {
    if (e.phase !== "vote" || tour !== e.tour || !e.gens.some(j => j.id === de) || !e.gens.some(j => j.id === pour) || a.votes[de]) return false;
    if (e.devine && !e.accuse && Number.isInteger(voix) && voix > 0 && voix <= e.gens.length) (a.paris ??= {})[de] = voix;
    a.votes[de] = pour; e.faits = Object.keys(a.votes); return true;
  }
  const complet = (e, presents) => e.phase === "vote" && e.faits.length > 0 && presents.length > 0 && presents.every(id => e.faits.includes(id) || !e.gens.some(j => j.id === id));

  function elus(voix) { const max = Math.max(0, ...Object.values(voix)); return max < 2 ? [] : Object.keys(voix).filter(id => voix[id] === max); }
  const gain = (de, pour, gagnants) => gagnants.includes(pour) ? de === pour ? 2 : 1 : 0;
  function reveler(e, a, t = 0) {
    const voix = {};
    for (const pour of Object.values(a.votes)) voix[pour] = (voix[pour] ?? 0) + 1;
    e.elus = elus(voix); e.voix = voix;
    if (e.defense && !e.accuse && e.elus.length === 1 && e.gens.some(j => j.id === e.elus[0])) { e.accuse = e.elus[0]; e.avant = voix[e.accuse]; e.phase = "defense"; e.fin = t ? t + DEFENSE : 0; return; }
    e.phase = "resultat";
    e.justes = Object.keys(a.paris ?? {}).filter(id => a.paris[id] === (voix[id] ?? 0));
    for (const id of e.justes) a.points[id] = (a.points[id] ?? 0) + 1;
    if (e.montrer) e.qui = { ...a.votes };
    for (const [de, pour] of Object.entries(a.votes)) a.points[de] = (a.points[de] ?? 0) + gain(de, pour, e.elus);
    e.histoire = [...e.histoire, { q: e.question, voix }];
  }
  // Après la défense : un nouveau vote sur la même question.
  function revoter(e, a) { if (e.phase !== "defense") return false; e.tour++; a.votes = {}; e.faits = []; e.phase = "vote"; e.passable = false; delete e.elus; delete e.voix; delete e.fin; }
  function suivante(e, a, passer = false) {
    if (!passer && e.numero >= e.total) return finir(e, a);
    if (!passer) e.numero++;
    e.rang = rang(e) + 1; e.tour++; a.votes = {}; a.paris = {}; e.question = a.questions[e.rang]; e.faits = []; e.phase = "vote";
    for (const c of ["elus", "voix", "qui", "accuse", "avant", "fin", "justes"]) delete e[c]; e.passable = passable(e, a);
  }
  function finir(e, a) {
    e.phase = "fin"; e.points = Object.fromEntries(e.gens.map(j => [j.id, a.points[j.id] ?? 0]));
    const max = Math.max(...Object.values(e.points));
    e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  // La question où ce joueur a reçu le plus de voix.
  function dossier(e, id) { let m = null; for (const h of e.histoire) if ((h.voix[id] ?? 0) > (m?.n ?? 0)) m = { q: h.q, n: h.voix[id] }; return m; }
  // Le portrait d'un joueur : le thème où le groupe le désigne le plus souvent. Il faut 2 voix dans ce thème.
  const TITRES = { "Caractère": "Sacré caractère", "Survie": "Instinct de survie", "Soirée": "Pilier de soirée", "Argent": "Panier percé", "Amour": "Cœur d'artichaut", "Téléphone et internet": "Accro à l'écran", "Vie de tous les jours": "Catastrophe du quotidien", "École et travail": "Terreur du bureau", "Voyages": "Boussole cassée", "Absurde": "Cas désespéré", "Trash": "Âme damnée", "Coups bas": "Coup de poignard", "Osé 18+": "Température élevée", "Nos questions": "Légende du groupe" };
  function portrait(themes) { const [t, n] = Object.entries(themes ?? {}).sort((a, b) => b[1] - a[1])[0] ?? []; return n >= 2 ? { theme: t, titre: TITRES[t] ?? "Champion : " + t.toLowerCase(), voix: n } : null; }
  return { tirer, creer, voter, complet, reveler, revoter, portrait, DEFENSE, suivante, finir, gain, dossier, hasard, RESERVE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
