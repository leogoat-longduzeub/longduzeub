// Les règles de « Chasse photo », sans affichage.
// etat : public. arbitre : secret de l'hôte (qui a pris quelle photo, votes, défis à venir), gardé dans un canal sans membre.
// Points : 1 par voix reçue, et 2 de plus pour la photo préférée de la manche.
const Moteur = (() => {
  const RESERVE = 15, BONUS = 2, AVANCE = 3000; // AVANCE : le temps de lire le défi
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  // Les défis jamais vus d'abord, puis les plus anciens.
  function tirer(tous, vus, combien) {
    const rang = new Map(vus.map((q, i) => [q, i]));
    const neufs = melanger(tous.filter(q => !rang.has(q))), autres = tous.filter(q => rang.has(q)).sort((a, b) => rang.get(a) - rang.get(b));
    return [...neufs, ...autres].slice(0, combien);
  }
  function creer({ gens, defis, total, duree, galerie, t }) {
    total = Math.min(total, defis.length);
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const arbitre = { id, defis: defis.slice(0, total + RESERVE), photos: {}, votes: {} };
    const etat = { id, tour: 0, numero: 1, total, duree, galerie: !!galerie, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(gens.map(j => [j.id, 0])), album: [] };
    chasser(etat, arbitre, t); return { etat, arbitre };
  }
  const joue = (e, id) => e.gens.some(j => j.id === id);
  function chasser(e, a, t) {
    Object.assign(e, { phase: "chasse", defi: a.defis[e.tour], fin: t + AVANCE + e.duree * 1000, faits: [], photos: [], resultats: [] });
    a.photos = {}; a.votes = {}; e.passable = a.defis.length - 1 - e.tour > e.total - e.numero;
  }
  function rendre(e, a, de, tour, photo) {
    if (e.phase !== "chasse" || tour !== e.tour || !joue(e, de) || e.faits.includes(de) || !/^[a-z0-9]{8,24}$/.test(photo) || a.photos[photo] || e.album.some(x => x.photo === photo)) return false;
    a.photos[photo] = de; e.faits.push(de); return true;
  }
  const complet = (e, presents) => { const l = presents.filter(id => joue(e, id)); return l.length > 0 && l.every(id => e.faits.includes(id)); };
  function exposer(e, a) {
    const l = Object.keys(a.photos);
    if (l.length < 2) return compter(e, a);
    e.phase = "vote"; e.photos = melanger(l); e.faits = [];
  }
  function voter(e, a, de, tour, pour) {
    if (e.phase !== "vote" || tour !== e.tour || !joue(e, de) || e.faits.includes(de) || !a.photos[pour] || a.photos[pour] === de) return false;
    a.votes[de] = pour; e.faits.push(de); return true;
  }
  function compter(e, a) {
    const l = Object.keys(a.photos), voix = Object.fromEntries(l.map(p => [p, 0]));
    for (const p of Object.values(a.votes)) voix[p]++;
    const max = Math.max(0, ...Object.values(voix)), seule = l.length === 1;
    e.resultats = l.map(photo => { const n = voix[photo], gagne = seule || max > 0 && n === max; return { photo, de: a.photos[photo], voix: n, gagne, points: n + (gagne ? BONUS : 0) }; }).sort((x, y) => y.voix - x.voix);
    for (const r of e.resultats) e.points[r.de] += r.points;
    e.album = [...e.album, ...e.resultats.filter(r => r.gagne).slice(0, 2).map(({ photo, de, voix }) => ({ photo, de, voix, defi: e.defi }))];
    e.phase = "resultat"; e.faits = [];
  }
  function suivante(e, a, t, passer = false) {
    if (!passer && e.numero >= e.total) {
      const max = Math.max(...Object.values(e.points));
      e.phase = "fin"; e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : []; return;
    }
    if (!passer) e.numero++;
    e.tour++; chasser(e, a, t);
  }
  // Les photos de la manche qui ne vont pas dans l'album peuvent être effacées.
  const inutiles = e => e.resultats.map(r => r.photo).filter(p => !e.album.some(x => x.photo === p));
  return { tirer, creer, rendre, complet, exposer, voter, compter, suivante, inutiles, hasard, RESERVE };
})();
