// Les règles de « Chasse photo », sans affichage.
// etat : public. arbitre : secret de l'hôte (qui a pris quelle photo, votes, défis à venir), gardé dans un canal sans membre.
// Points : 1 par voix reçue, et 2 de plus pour la photo préférée de la manche. Avec les catégories : 1 par voix, et 1 de plus par catégorie gagnée.
// Défi en équipe : une photo par équipe, et chaque membre marque ses points.
const Moteur = (() => {
  const RESERVE = 15, BONUS = 2, AVANCE = 4000, LEGENDE = 50; // AVANCE : le temps de lire le défi
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  // Les défis jamais vus d'abord, puis les plus anciens.
  function tirer(tous, vus, combien) {
    const rang = new Map(vus.map((q, i) => [q, i]));
    const neufs = melanger(tous.filter(q => !rang.has(q))), autres = tous.filter(q => rang.has(q)).sort((a, b) => rang.get(a) - rang.get(b));
    return [...neufs, ...autres].slice(0, combien);
  }
  // equipes : l'ensemble des défis qui se jouent en équipe ; categories : combien de votes chacun donne (0 : un seul, pour sa préférée).
  function creer({ gens, defis, total, duree, galerie, t, equipes = new Set(), categories = 0, remake = false }) {
    total = Math.min(total, defis.length);
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const arbitre = { id, defis: defis.slice(0, total + RESERVE), photos: {}, mots: {}, votes: {}, remake: !!remake && total > 2, equipes: defis.map((d, i) => equipes.has(d) ? i : -1).filter(i => i >= 0) };
    const etat = { id, tour: 0, numero: 1, total, duree, galerie: !!galerie, categories, pause: 0, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(gens.map(j => [j.id, 0])), album: [] };
    chasser(etat, arbitre, t, gens.map(j => j.id)); return { etat, arbitre };
  }
  const joue = (e, id) => e.gens.some(j => j.id === id);
  // Des équipes de trois, et de deux ou quatre quand le compte n'est pas rond.
  function former(l) { l = melanger(l); const n = Math.max(2, Math.round(l.length / 3)), r = Array.from({ length: n }, () => []); l.forEach((id, i) => r[i % n].push(id)); return r; }
  const equipe = (e, id) => e.equipes?.find(q => q.includes(id)) ?? [id];
  function chasser(e, a, t, presents) {
    Object.assign(e, { phase: "chasse", defi: a.defis[e.tour], fin: t + AVANCE + e.duree * 1000, faits: [], photos: [], resultats: [] });
    // Le dernier défi peut être le remake de la photo la plus aimée jusque-là.
    e.modele = a.remake && e.numero === e.total && e.album.length ? [...e.album].sort((x, y) => y.voix - x.voix)[0] : null;
    if (e.modele) e.defi = `votre version de « ${e.modele.defi} »`;
    const l = presents.filter(id => joue(e, id)); e.equipes = !e.modele && a.equipes?.includes(e.tour) && l.length > 3 ? former(l) : null;
    a.photos = {}; a.mots = {}; a.votes = {}; e.mots = {}; e.scene = []; e.passable = !e.modele && a.defis.length - 1 - e.tour > e.total - e.numero;
  }
  const propre = m => typeof m === "string" ? m.replace(/\s+/g, " ").trim().slice(0, LEGENDE) : "";
  function rendre(e, a, de, tour, photo, mot) {
    if (e.phase !== "chasse" || tour !== e.tour || !joue(e, de) || e.faits.includes(de) || !/^[a-z0-9]{8,24}$/.test(photo) || a.photos[photo] || e.album.some(x => x.photo === photo)) return false;
    a.photos[photo] = de; if (propre(mot)) (a.mots ??= {})[photo] = propre(mot); e.faits.push(...equipe(e, de)); return true;
  }
  const complet = (e, presents) => { const l = presents.filter(id => joue(e, id)); return l.length > 0 && l.every(id => e.faits.includes(id)); };
  function exposer(e, a, t) {
    const l = Object.keys(a.photos); e.mots = { ...a.mots };
    if (l.length < 2) return compter(e, a, t);
    e.phase = "vote"; e.photos = melanger(l); e.faits = [];
  }
  function voter(e, a, de, tour, pour) {
    const l = [].concat(pour), sien = p => !a.photos[p] || equipe(e, a.photos[p]).includes(de);
    if (e.phase !== "vote" || tour !== e.tour || !joue(e, de) || e.faits.includes(de) || l.length !== (e.categories || 1) || l.some(sien)) return false;
    a.votes[de] = l; e.faits.push(de); return true;
  }
  // Le podium de la manche, de la dernière marche à la première : la TV le dévoile dans cet ordre.
  function podium(e, n) {
    if (e.resultats.length < 2) return [];
    if (e.categories) return Array.from({ length: n }, (_, c) => e.resultats.filter(r => r.titres.includes(c)).map(r => ({ photo: r.photo, c }))).filter(l => l.length).map(l => ({ ...l[0], ...(l.length > 1 ? { egal: true } : {}) }));
    const l = e.resultats.filter(r => r.voix > 0).slice(0, 3), rang = r => 1 + e.resultats.filter(x => x.voix > r.voix).length;
    return l.map(r => ({ photo: r.photo, rang: rang(r), ...(e.resultats.filter(x => x.voix === r.voix).length > 1 ? { egal: true } : {}) })).reverse();
  }
  function compter(e, a, t = 0) {
    const l = Object.keys(a.photos), seule = l.length === 1, votes = Object.values(a.votes), n = e.categories || 1;
    const voix = Array.from({ length: n }, (_, c) => Object.fromEntries(l.map(p => [p, votes.filter(v => v[c] === p).length]))), max = voix.map(v => Math.max(0, ...Object.values(v)));
    e.resultats = l.map(photo => {
      const total = voix.reduce((t, v) => t + v[photo], 0), titres = voix.map((v, c) => max[c] > 0 && v[photo] === max[c] ? c : -1).filter(c => c >= 0), gagne = seule || titres.length > 0;
      return { photo, de: a.photos[photo], ...(e.equipes ? { avec: equipe(e, a.photos[photo]) } : {}), voix: total, gagne, ...(e.categories ? { titres } : {}), points: total + (seule ? BONUS : e.categories ? titres.length : gagne ? BONUS : 0) };
    }).sort((x, y) => (y.titres?.length ?? 0) - (x.titres?.length ?? 0) || y.voix - x.voix);
    for (const r of e.resultats) for (const id of r.avec ?? [r.de]) e.points[id] += r.points;
    e.album = [...e.album, ...e.resultats.filter(r => r.gagne).slice(0, n + 1).map(({ photo, de, avec, voix, titres }) => ({ photo, de, ...(avec ? { avec } : {}), voix, ...(titres ? { titres } : {}), ...(a.mots?.[photo] ? { mot: a.mots[photo] } : {}), defi: e.defi }))];
    e.phase = "resultat"; e.faits = []; e.mots = { ...a.mots }; e.scene = podium(e, n); e.debut = t;
  }
  // Pendant une pause, le temps du défi ne passe pas.
  function pauser(e, t) { if (e.pause || e.phase === "fin") return false; e.pause = t; }
  function reprendre(e, t) { if (!e.pause) return false; e.fin += Math.max(0, t - e.pause); e.pause = 0; }
  function suivante(e, a, t, presents, passer = false) {
    if (!passer && e.numero >= e.total) {
      const max = Math.max(...Object.values(e.points));
      e.phase = "fin"; e.debut = t; e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : []; return;
    }
    if (!passer) e.numero++;
    e.tour++; chasser(e, a, t, presents);
  }
  // Les photos de la manche qui ne vont pas dans l'album peuvent être effacées.
  const inutiles = e => e.resultats.map(r => r.photo).filter(p => !e.album.some(x => x.photo === p));
  // Combien de temps la TV garde le suspense. Les téléphones attendent la fin de ce moment pour tout montrer.
  const suspense = e => e.phase === "resultat" && e.scene?.length ? 2600 + e.scene.length * 3800 : e.phase === "fin" && e.gagnants.length ? 9500 : 0;
  return { suspense, LEGENDE, tirer, creer, rendre, complet, exposer, voter, compter, pauser, reprendre, equipe, suivante, inutiles, hasard, RESERVE };
})();
