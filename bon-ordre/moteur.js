// Les règles du « Bon ordre », sans affichage. L'hôte du salon est l'arbitre.
// etat : public, lu par la TV et les téléphones. arbitre : secret de l'hôte (réponses, copies, manches à venir), dans un canal sans membre.
// Points : 1 par élément à sa place, 3 de plus pour un sans-faute. La dernière manche compte double.
const Moteur = (() => {
  const N = 5, BONUS = 3;
  // La TV et les téléphones calculent les mêmes moments à partir de l'heure de la révélation (en ms).
  const RYTHME = { attente: 1800, ligne: 1700, bilan: 900 };
  const finReveal = RYTHME.attente + N * RYTHME.ligne + RYTHME.bilan;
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
  // Une manche : 5 éléments montrés dans le désordre. ordre[rang] = numéro de l'élément qui va à ce rang.
  function manche(liste) {
    const juste = melanger(liste.l).slice(0, N).sort((a, b) => a[1] - b[1]);
    let places; do places = melanger(juste.map((_, i) => i)); while (places.filter((p, i) => p === i).length > 1);
    const ordre = juste.map((_, i) => places.indexOf(i));
    return { sujet: liste.sujet, q: liste.q, de: liste.de, a: liste.a, noms: places.map(p => juste[p][0]), valeurs: places.map(p => juste[p][2]), ordre };
  }
  function creer({ gens, listes, total, duree, maintenant }) {
    total = Math.min(total, listes.length);
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const a = { id, manches: listes.slice(0, total).map(manche), copies: {} };
    const e = { id, numero: 0, total, duree, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(gens.map(j => [j.id, 0])), parfaits: {} };
    poser(e, a, maintenant); return { etat: e, arbitre: a };
  }
  function poser(e, a, maintenant) {
    const m = a.manches[e.numero++]; a.copies = {};
    Object.assign(e, { phase: "classer", sujet: m.sujet, q: m.q, de: m.de, a: m.a, noms: m.noms, images: m.noms.map(image), faits: [], debut: maintenant, fin: maintenant + e.duree * 1000, double: e.numero === e.total && e.total > 1 });
    for (const k of ["ordre", "valeurs", "copies", "gains", "plantage", "revele", "avant", "ensuite"]) delete e[k];
  }
  const valable = o => Array.isArray(o) && o.length === N && [...o].sort().every((x, i) => x === i);
  function rendre(e, a, de, { id, numero, ordre } = {}) {
    if (e.phase !== "classer" || id !== e.id || numero !== e.numero || !valable(ordre) || a.copies[de] || !e.gens.some(j => j.id === de)) return false;
    a.copies[de] = ordre; e.faits = Object.keys(a.copies); return true;
  }
  const complet = (e, presents) => e.phase === "classer" && e.faits.length > 0 && presents.every(id => e.faits.includes(id) || !e.gens.some(j => j.id === id));
  const justes = (copie, ordre) => copie ? copie.filter((x, i) => x === ordre[i]).length : 0;

  function reveler(e, a, maintenant) {
    const m = a.manches[e.numero - 1];
    e.phase = "resultat"; e.ordre = m.ordre; e.valeurs = m.valeurs; e.copies = a.copies; e.revele = maintenant; e.avant = { ...e.points }; e.gains = {}; e.plantage = null; const rates = [];
    for (const { id } of e.gens) {
      const c = a.copies[id], n = justes(c, m.ordre); e.gains[id] = (n + (n === N ? BONUS : 0)) * (e.double ? 2 : 1); e.points[id] += e.gains[id];
      if (n === N) e.parfaits[id] = (e.parfaits[id] ?? 0) + 1;
      if (c) c.forEach((x, i) => { const vrai = m.ordre.indexOf(x), ecart = Math.abs(vrai - i); if (ecart >= 3) rates.push({ id, x, mis: i, vrai, ecart }); });
    }
    e.ensuite = a.manches[e.numero]?.noms.map(image) ?? []; // les photos de la manche suivante, à charger d'avance
    const pires = rates.filter(r => r.ecart === Math.max(...rates.map(x => x.ecart))); if (pires.length) e.plantage = pires[hasard(pires.length)];
  }
  function suivante(e, a, maintenant) {
    if (e.numero < e.total) return poser(e, a, maintenant);
    const max = Math.max(...Object.values(e.points)); e.phase = "fin"; e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  return { N, BONUS, image, RYTHME, finReveal, tirer, manche, creer, rendre, complet, reveler, suivante, justes, hasard };
})();
