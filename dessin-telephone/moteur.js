// Les règles de « Dessin téléphoné », sans affichage.
// etat : public. a : ce que l'hôte garde pour lui, { id, carnets: { clé: { id, manche, c, pages } }, votes }, dans des canaux que les autres ne lisent pas encore.
// Il y a un carnet par joueur. À chaque étape, tous les carnets changent de main : phrase, dessin, phrase, dessin… et toujours une phrase à la fin.
// Une page : { t: "mot" ou "dessin", de, v: le texte ou le dessin codé, vide: 1 si le joueur n'a rien rendu }.
// Points : un par vote reçu pour ses dessins.
const Moteur = (() => {
  const LONG = 80, ETAPES = 7, RYTHMES = { vite: { phrase: 40, dessin: 50, devine: 25 }, normal: { phrase: 60, dessin: 80, devine: 40 }, libre: { phrase: 0, dessin: 0, devine: 0 } };
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }
  const propre = t => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, LONG);

  // À 4 ou 6, chacun dessine d'abord sa propre phrase : ainsi tout le monde passe une fois sur chaque carnet, et il finit par une phrase.
  const soi = n => n % 2 === 0 && n < ETAPES;
  const etapes = n => Math.min(ETAPES, soi(n) ? n + 1 : n);
  const genre = k => k === 0 ? "phrase" : k % 2 ? "dessin" : "devine";
  const decalage = (n, k) => soi(n) ? Math.max(0, k - 1) : k;
  const auteur = (e, c, k) => { const n = e.ordre.length; return e.ordre[(c + decalage(n, k)) % n]; };
  const carnetDe = (e, id, k = e.etape) => { const n = e.ordre.length, i = e.ordre.indexOf(id); return i < 0 ? -1 : (i - decalage(n, k) % n + n) % n; };
  const cle = (e, c) => `c${e.manche}x${c}`;
  const carnet = (e, a, c) => a.carnets[cle(e, c)];

  function creer({ gens, manches, rythme, maintenant }) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const e = { id, manche: 0, manches, rythme: RYTHMES[rythme] ? rythme : "normal", gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(gens.map(j => [j.id, 0])) }, a = { id, carnets: {}, votes: {} };
    commencer(e, a, maintenant); return { etat: e, a };
  }
  function commencer(e, a, maintenant) {
    e.manche++; e.ordre = melanger(e.gens.map(j => j.id)); e.etapes = etapes(e.ordre.length); e.etape = -1; a.votes = {};
    for (const k of ["carnet", "page", "pages", "meilleurs", "gains", "gagnants"]) delete e[k];
    e.ordre.forEach((_, c) => { a.carnets[cle(e, c)] = { id: e.id, manche: e.manche, c, pages: [] }; });
    etapeSuivante(e, maintenant);
  }
  function etapeSuivante(e, maintenant) {
    e.phase = "etape"; e.etape++; e.faits = []; const t = RYTHMES[e.rythme][genre(e.etape)];
    if (t) e.finA = maintenant + t * 1000 + 1500; else delete e.finA;
  }
  // Ce qu'un joueur est seul à lire : la page d'avant.
  function fiche(e, a, id) {
    const c = carnetDe(e, id), f = { id: e.id, manche: e.manche, etape: e.etape }, p = c >= 0 && e.etape > 0 && carnet(e, a, c).pages[e.etape - 1];
    return p ? { ...f, v: p.v, soi: p.de === id ? 1 : 0 } : f;
  }
  function rendre(e, a, de, { manche, etape, v } = {}) {
    if (e.phase !== "etape" || manche !== e.manche || etape !== e.etape || e.faits.includes(de)) return false;
    const c = carnetDe(e, de), dessin = genre(etape) === "dessin"; if (c < 0) return false;
    const valeur = dessin ? (/^[\w.-]*$/.test(v ?? "") ? String(v ?? "").slice(0, 7600) : "") : propre(v);
    carnet(e, a, c).pages[etape] = valeur ? { t: dessin ? "dessin" : "mot", de, v: valeur } : vide(dessin, de);
    e.faits = [...e.faits, de]; return cle(e, c);
  }
  const vide = (dessin, de) => ({ t: dessin ? "dessin" : "mot", de, v: dessin ? "" : PHRASES[hasard(PHRASES.length)], vide: 1 });
  const complet = (e, presents) => ["etape", "vote"].includes(e.phase) && e.faits.length > 0 && e.gens.every(j => e.faits.includes(j.id) || !presents.includes(j.id));
  // Tout le monde a rendu, ou le temps est passé : les pages qui manquent sont remplies par l'app.
  function avancer(e, a, maintenant) {
    if (e.phase !== "etape") return false;
    e.ordre.forEach((_, c) => { const l = carnet(e, a, c).pages; l[e.etape] ??= vide(genre(e.etape) === "dessin", auteur(e, c, e.etape)); });
    if (e.etape + 1 < e.etapes) etapeSuivante(e, maintenant);
    else { e.phase = "montre"; delete e.finA; e.faits = []; ouvrir(e, a, 0, maintenant); }
    return true;
  }
  function ouvrir(e, a, c, maintenant) { e.carnet = c; e.page = 0; e.pages = [carnet(e, a, c).pages[0]]; e.tourne = maintenant; }
  const peutTourner = (e, id, hote) => e.phase === "montre" && (id === hote || id === e.ordre[e.carnet]);
  function tourner(e, a, { manche, carnet: c, page } = {}, maintenant) {
    if (e.phase !== "montre" || manche !== e.manche || c !== e.carnet || page !== e.page) return false;
    const l = carnet(e, a, c).pages;
    if (page + 1 < l.length) { e.page++; e.pages = l.slice(0, e.page + 1); e.tourne = maintenant; return true; }
    if (c + 1 < e.ordre.length) { ouvrir(e, a, c + 1, maintenant); return true; }
    e.phase = "vote"; e.pages = []; e.faits = []; if (candidats(e, a.carnets).length < 2) clore(e, a);
    return true;
  }
  // Les dessins de la manche, avec la phrase qu'ils devaient montrer.
  function candidats(e, carnets) {
    return Object.values(carnets).filter(x => x?.id === e.id && x.manche === e.manche).sort((x, y) => x.c - y.c)
      .flatMap(x => x.pages.map((p, k) => ({ cle: `${x.c}-${k}`, t: p.t, de: p.de, v: p.v, phrase: x.pages[k - 1]?.v })).filter(p => p.t === "dessin" && p.v));
  }
  function voter(e, a, de, { manche, pour } = {}) {
    if (e.phase !== "vote" || manche !== e.manche || e.faits.includes(de) || !e.gens.some(j => j.id === de)) return false;
    const d = candidats(e, a.carnets).find(x => x.cle === pour); if (!d || d.de === de) return false;
    a.votes[de] = pour; e.faits = [...e.faits, de]; return true;
  }
  function clore(e, a) {
    if (e.phase !== "vote") return false;
    const voix = {}; for (const c of Object.values(a.votes)) voix[c] = (voix[c] ?? 0) + 1;
    const l = candidats(e, a.carnets).map(d => ({ ...d, n: voix[d.cle] ?? 0 })), max = Math.max(0, ...l.map(d => d.n));
    e.gains = {}; for (const d of l) if (d.n) { e.gains[d.de] = (e.gains[d.de] ?? 0) + d.n; e.points[d.de] += d.n; }
    e.meilleurs = max ? l.filter(d => d.n === max).slice(0, 3) : [];
    if (e.manche < e.manches) e.phase = "resultat"; else finir(e);
    return true;
  }
  function finir(e) {
    e.phase = "fin"; delete e.finA; e.pages = []; e.meilleurs ??= []; e.gains ??= {}; const max = Math.max(...Object.values(e.points));
    e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  const nu = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\b(un|une|des|le|la|les|l|d|du|de)\b/g, " ").replace(/\s+/g, " ").trim();
  const intact = pages => nu(pages[0].v) === nu(pages.at(-1).v);
  return { creer, commencer, fiche, rendre, complet, avancer, tourner, peutTourner, candidats, voter, clore, finir, genre, auteur, carnetDe, etapes, soi, intact, propre, cle, hasard, melanger, LONG, RYTHMES };
})();
