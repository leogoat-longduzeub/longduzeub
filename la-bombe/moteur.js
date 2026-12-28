// Les règles de « La bombe », sans affichage.
// etat : public. arbitre : secret de l'hôte (heure de l'explosion, thèmes à venir), gardé dans un canal sans membre.
// Phases : pret (on lit le thème) -> meche (la bombe tourne) -> boum -> pret… -> fin
const Moteur = (() => {
  const MECHES = { courte: [10, 25], normale: [20, 50], longue: [40, 80] }, GARDER = 600, FUMEE = 4500; // secondes ; ms avant de pouvoir repasser la bombe ; ms d'affichage de l'explosion
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }
  // Les thèmes jamais vus d'abord, puis les plus anciens.
  function trier(tous, vus) {
    const rang = new Map(vus.map((t, i) => [t, i]));
    return [...melanger(tous.filter(t => !rang.has(t))), ...tous.filter(t => rang.has(t)).sort((a, b) => rang.get(a) - rang.get(b))];
  }
  const debout = e => e.gens.filter(j => e.vies[j.id] > 0).map(j => j.id);
  function suivant(e, id) { const n = e.gens.length, i = e.gens.findIndex(j => j.id === id); for (let k = 1; k <= n; k++) { const j = e.gens[(i + k) % n]; if (j.id !== id && e.vies[j.id] > 0) return j.id; } return null; }

  function creer({ gens, themes, vies, meche, tour }) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36), l = tour ? gens : melanger(gens);
    const arbitre = { id, themes, boum: 0 };
    const etat = { id, manche: 0, meche, tour: !!tour, max: vies, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), vies: Object.fromEntries(gens.map(j => [j.id, vies])), sortis: [], n: 0, porteur: l[hasard(l.length)].id };
    preparer(etat, arbitre); return { etat, arbitre };
  }
  function theme(e, a) { e.theme = a.themes.shift(); a.themes.push(e.theme); }
  function preparer(e, a) { e.phase = "pret"; e.manche++; e.passe = null; e.contre = []; e.n++; theme(e, a); }
  function autreTheme(e, a) { if (e.phase !== "pret") return false; theme(e, a); }
  function allumer(e, a, t) {
    if (e.phase !== "pret") return false; const [min, max] = MECHES[e.meche];
    e.phase = "meche"; e.debut = e.recue = t; e.n++; a.boum = t + min * 1000 + hasard((max - min) * 1000);
  }
  // À qui le porteur peut la donner. Pas à celui dont elle vient, sauf s'il ne reste que deux joueurs.
  function cibles(e) {
    if (e.tour) return [suivant(e, e.porteur)].filter(Boolean);
    const l = debout(e).filter(id => id !== e.porteur), de = e.passe && !e.passe.rendue ? e.passe.de : null;
    return l.length > 1 ? l.filter(id => id !== de) : l;
  }
  function passer(e, a, de, { n, a: vers }, t) {
    if (e.phase !== "meche" || e.porteur !== de || n !== e.n || t >= a.boum || t - e.recue < GARDER) return false;
    if (e.tour) vers = suivant(e, de); if (!cibles(e).includes(vers)) return false;
    e.passe = { de, a: vers, rendue: false }; e.contre = []; e.porteur = vers; e.recue = t; e.n++;
  }
  // Refuser une réponse : plus de la moitié des autres, éliminés compris, et la bombe revient.
  const votants = (e, presents) => e.passe ? e.gens.map(j => j.id).filter(id => id !== e.passe.de && presents.includes(id)) : [];
  const refusable = e => e.phase === "meche" && !!e.passe && !e.passe.rendue && e.vies[e.passe.de] > 0;
  const seuil = (e, presents) => Math.floor(votants(e, presents).length / 2) + 1;
  function contester(e, de, { n }, presents, t) {
    if (!refusable(e) || n !== e.n || e.contre.includes(de) || !votants(e, presents).includes(de)) return false;
    e.contre.push(de); if (e.contre.length < seuil(e, presents)) return;
    e.porteur = e.passe.de; e.passe = { ...e.passe, rendue: true }; e.contre = []; e.recue = t; e.n++;
  }
  function exploser(e, t) { e.vies[e.porteur]--; e.phase = "boum"; e.quand = t; e.n++; if (!e.vies[e.porteur]) e.sortis.push(e.porteur); }
  function finir(e) { e.phase = "fin"; e.gagnant = debout(e)[0] ?? null; e.n++; }
  // Ceux qui ont quitté sont éliminés ; s'ils avaient la bombe, elle va au suivant.
  const manquants = (e, presents) => debout(e).filter(id => !presents.includes(id));
  function partir(e, presents, t) {
    for (const id of manquants(e, presents)) {
      const avait = e.porteur === id, apres = suivant(e, id); e.vies[id] = 0; e.sortis.push(id);
      if (avait && apres && e.phase !== "boum") { e.porteur = apres; e.passe = null; e.contre = []; e.recue = t; e.n++; }
    }
  }
  // Ce que l'hôte doit faire maintenant, sans attendre personne. Rend false s'il n'y a rien à faire.
  function avancer(e, a, presents, t) {
    if (e.phase === "fin") return false; let change = false;
    if (manquants(e, presents).length) { partir(e, presents, t); change = true; }
    if (e.phase === "boum") {
      if (t < e.quand + FUMEE) return change ? undefined : false;
      if (debout(e).length < 2) finir(e); else { if (!e.vies[e.porteur]) e.porteur = suivant(e, e.porteur); preparer(e, a); }
      return;
    }
    if (debout(e).length < 2) return finir(e);
    if (e.phase === "meche" && t >= a.boum) return exploser(e, t);
    return change ? undefined : false;
  }
  const classement = e => [...debout(e), ...[...e.sortis].reverse()];
  return { MECHES, GARDER, trier, debout, creer, autreTheme, allumer, cibles, passer, votants, refusable, seuil, contester, avancer, classement };
})();
