// Les règles du « Bon ordre », sans affichage. L'hôte du salon est l'arbitre.
// etat : public, lu par la TV et les téléphones. arbitre : secret de l'hôte (réponses, copies, manches à venir), dans un canal sans membre.
// Une manche a de 3 à 8 éléments. Points : 1 par élément à sa place, et un bonus pour un sans-faute (1 à 3 éléments, 3 à 5, 5 à 7). La dernière manche compte double.
// Manches « entre vous » (e.visages) : les éléments sont des joueurs, et le bon ordre est la moyenne des classements de tout le monde.
// Mode équipe (e.equipe) : chacun tient une carte de la même file (e.tenues, e.ligne) ; il n'y a qu'un score, celui de "equipe", et un but à atteindre (e.but).
// Pause : e.pause garde l'heure de l'arrêt ; à la reprise, les heures de l'état sont décalées d'autant.
const Moteur = (() => {
  const MAXI = 7, bonus = n => n - 2;
  // La TV et les téléphones calculent les mêmes moments à partir de l'heure de la révélation (en ms).
  const RYTHME = { attente: 1800, bilan: 900 }, ligne = n => n > 5 ? 1350 : 1700;
  const finReveal = n => RYTHME.attente + n * ligne(n) + RYTHME.bilan;
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  // Les listes jamais vues d'abord, puis les plus anciennes ; jamais deux fois le même thème de suite quand c'est possible.
  function tirer(toutes, vues, combien) {
    const rang = new Map(vues.map((q, i) => [q, i])), cle = x => x.sujet + x.q;
    const ordre = [...melanger(toutes.filter(x => !rang.has(cle(x)))), ...toutes.filter(x => rang.has(cle(x))).sort((a, b) => rang.get(cle(a)) - rang.get(cle(b)))].slice(0, combien), r = [];
    while (ordre.length) { const i = ordre.findIndex(x => x.theme !== r.at(-1)?.theme); r.push(...ordre.splice(Math.max(0, i), 1)); }
    return r;
  }
  // Le nom du fichier de l'image d'un élément, dans images/ : « L'École des sorciers » donne l-ecole-des-sorciers.
  const image = nom => nom.toLowerCase().replaceAll("œ", "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // Combien d'éléments à chaque manche : toujours 5, ou de 3 à 7 quand la difficulté monte.
  const taille = (i, total, monte) => !monte ? 5 : total < 2 ? 5 : 3 + Math.round(i * (MAXI - 3) / (total - 1));
  // Une manche : n éléments montrés dans le désordre. ordre[rang] = numéro de l'élément qui va à ce rang.
  function manche(liste, combien = 5) {
    if (liste.visages) { const v = melanger(liste.visages).slice(0, MAXI); return { sujet: "Entre vous", q: liste.q, de: liste.de, a: liste.a, noms: v.map(j => j.pseudo), visages: v.map(j => j.id) }; }
    const juste = melanger(liste.l).slice(0, combien).sort((a, b) => a[1] - b[1]);
    let places; do places = melanger(juste.map((_, i) => i)); while (places.filter((p, i) => p === i).length > 1);
    const ordre = juste.map((_, i) => places.indexOf(i));
    return { sujet: liste.sujet, q: liste.q, de: liste.de, a: liste.a, noms: places.map(p => juste[p][0]), valeurs: places.map(p => juste[p][2]), ordre };
  }
  function creer({ gens, listes, total, duree, monte = false, equipe = false, maintenant }) {
    total = Math.min(total, listes.length); listes = listes.slice(0, total);
    const n = i => equipe ? Math.max(3, Math.min(gens.length, 8)) : taille(i, total, monte);
    // Les listes les plus longues vont aux manches qui en ont besoin.
    for (let i = total - 1; i > 0; i--) if (!listes[i].visages && listes[i].l.length < n(i)) { const k = listes.findIndex((x, k) => k < i && !x.visages && x.l.length >= n(i)); if (k >= 0) [listes[i], listes[k]] = [listes[k], listes[i]]; }
    const id = Date.now().toString(36) + hasard(1e6).toString(36), camps = equipe ? ["equipe"] : gens.map(j => j.id);
    const a = { id, manches: listes.map((l, i) => manche(l, n(i))), copies: {} };
    const e = { id, numero: 0, total, duree, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(camps.map(c => [c, 0])), parfaits: {} };
    if (equipe) { e.equipe = true; e.max = a.manches.reduce((t, m) => t + m.noms.length, 0); e.but = Math.ceil(e.max * .6); }
    poser(e, a, maintenant); return { etat: e, arbitre: a };
  }
  function poser(e, a, maintenant) {
    const m = a.manches[e.numero++]; a.copies = {};
    Object.assign(e, { phase: "classer", sujet: m.sujet, q: m.q, de: m.de, a: m.a, noms: m.noms, images: m.visages ? [] : m.noms.map(image), faits: [], debut: maintenant, fin: maintenant + e.duree * 1000, double: !e.equipe && e.numero === e.total && e.total > 1 });
    if (m.visages) e.visages = m.visages; else delete e.visages;
    // En équipe : la carte i est tenue par un joueur ou plus ; à peu de joueurs, chacun en tient plusieurs.
    if (e.equipe) { const g = melanger(e.gens.map(j => j.id)), n = m.noms.length; e.tenues = m.noms.map((_, i) => g.filter((_, k) => k % n === i % g.length || k === i % g.length)); e.ligne = melanger(m.noms.map((_, i) => i)); }
    for (const k of ["ordre", "valeurs", "copies", "gains", "plantage", "revele", "avant", "ensuite"]) delete e[k];
  }
  const valable = (o, n) => Array.isArray(o) && o.length === n && [...o].sort().every((x, i) => x === i);
  function rendre(e, a, de, { id, numero, ordre } = {}) {
    if (e.phase !== "classer" || e.equipe || id !== e.id || numero !== e.numero || !valable(ordre, e.noms.length) || a.copies[de] || !e.gens.some(j => j.id === de)) return false;
    a.copies[de] = ordre; e.faits = Object.keys(a.copies); return true;
  }
  // En équipe : déplacer sa carte (ou celle d'un joueur parti), puis dire que la file est bonne. Tout déplacement annule les accords.
  const tient = (e, x, id, presents) => e.tenues[x]?.includes(id) || !!e.tenues[x] && !e.tenues[x].some(t => presents.includes(t));
  function placer(e, de, { id, numero, x, vers } = {}, presents) {
    if (e.phase !== "classer" || !e.equipe || id !== e.id || numero !== e.numero || !Number.isInteger(vers) || vers < 0 || vers >= e.noms.length || !e.noms[x] || !tient(e, x, de, presents)) return false;
    const i = e.ligne.indexOf(x); if (i === vers) return false; e.ligne.splice(vers, 0, e.ligne.splice(i, 1)[0]); e.faits = []; return true;
  }
  function accord(e, de, { id, numero, oui } = {}) {
    if (e.phase !== "classer" || !e.equipe || id !== e.id || numero !== e.numero || !e.gens.some(j => j.id === de) || e.faits.includes(de) === !!oui) return false;
    e.faits = oui ? [...e.faits, de] : e.faits.filter(x => x !== de); return true;
  }
  const complet = (e, presents) => e.phase === "classer" && e.faits.length > 0 && presents.every(id => e.faits.includes(id) || !e.gens.some(j => j.id === id));
  const justes = (copie, ordre) => copie ? copie.filter((x, i) => x === ordre[i]).length : 0;

  const camps = e => e.equipe ? [{ id: "equipe" }] : e.gens;
  function reveler(e, a, maintenant) {
    const m = a.manches[e.numero - 1], n = m.noms.length;
    if (e.equipe) a.copies = { equipe: e.ligne };
    if (m.visages) { // le bon ordre : la place moyenne donnée par tout le monde
      const l = Object.values(a.copies), moyenne = m.noms.map((_, x) => l.length ? l.reduce((t, c) => t + c.indexOf(x) + 1, 0) / l.length : 0);
      m.ordre = melanger(m.noms.map((_, i) => i)).sort((x, y) => moyenne[x] - moyenne[y]); m.valeurs = moyenne.map(v => l.length ? `place moyenne : ${v.toFixed(1).replace(".", ",").replace(",0", "")}` : "");
    }
    e.phase = "resultat"; e.ordre = m.ordre; e.valeurs = m.valeurs; e.copies = a.copies; e.revele = maintenant; e.avant = { ...e.points }; e.gains = {}; e.plantage = null; const rates = [];
    for (const { id } of camps(e)) {
      const c = a.copies[id], bons = justes(c, m.ordre); e.gains[id] = (bons + (bons === n && !e.equipe ? bonus(n) : 0)) * (e.double ? 2 : 1); e.points[id] += e.gains[id];
      if (bons === n) e.parfaits[id] = (e.parfaits[id] ?? 0) + 1;
      if (c && !e.equipe) c.forEach((x, i) => { const vrai = m.ordre.indexOf(x), ecart = Math.abs(vrai - i); if (ecart >= Math.max(2, Math.ceil(n / 2))) rates.push({ id, x, mis: i, vrai, ecart }); });
    }
    const apres = a.manches[e.numero]; e.ensuite = apres && !apres.visages ? apres.noms.map(image) : []; // les photos de la manche suivante, à charger d'avance
    const pires = rates.filter(r => r.ecart === Math.max(...rates.map(x => x.ecart))); if (pires.length) e.plantage = pires[hasard(pires.length)];
  }
  function suivante(e, a, maintenant) {
    if (e.numero < e.total) return poser(e, a, maintenant);
    finir(e);
  }
  function finir(e) {
    const max = Math.max(...Object.values(e.points)); e.phase = "fin";
    e.gagnants = e.equipe ? e.points.equipe >= e.but ? e.gens.map(j => j.id) : [] : max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  function reprendre(e, maintenant) { if (!e.pause) return false; const d = maintenant - e.pause; delete e.pause; for (const k of ["debut", "fin", "revele"]) if (e[k]) e[k] += d; return true; }
  return { ligne, tient, placer, accord, finir, reprendre, MAXI, image, RYTHME, finReveal, tirer, manche, creer, rendre, complet, reveler, suivante, justes, hasard };
})();
