// Les règles de « Petit bac express », sans affichage.
// etat : public. arbitre : secret de l'hôte (réponses, votes, thèmes à venir), gardé dans un canal sans membre.
// Phases : ecrire -> (vote -> defense, si une réponse va tomber -> verdict) pour chaque thème -> manche -> ecrire… -> fin
// Pause : e.pause garde l'heure de l'arrêt ; à la reprise, toutes les heures de l'état sont décalées d'autant.
// Points : 2 pour une réponse unique, 1 si quelqu'un a la même, 0 si elle est refusée ; 1 de plus au coup de cœur.
const Moteur = (() => {
  const TAMBOUR = 3500, FINAL = 10000, DELAI = 3000, LONG = 60, PAROLE = 8000, DEFENSE = 26000; // ms : tirage de la lettre, dernières secondes, attente des retardataires, parole avant le nouveau vote, défense entière
  const FACILES = "ABCDEFGHJLMNOPRSTV", DURES = "IKQUWYZ";
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  /* ---------- Réponses ---------- */
  const net = t => String(t ?? "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  // Les petits mots du début ne comptent pas : « une girafe » marche pour la lettre G, et aussi pour U.
  const PETITS = new Set("un une des le la les l du de d au aux mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs".split(" "));
  function coeur(t) { const m = net(t).split(" "); while (m.length > 1 && PETITS.has(m[0])) m.shift(); return m.join(" "); }
  // Manches spéciales. m : { lettre, special: null | { type: "deux", lettre } | { type: "trois" } | { type: "interdite", lettre } }
  const commence = (t, lettre) => { const l = lettre.toLowerCase(); return net(t).startsWith(l) || coeur(t).startsWith(l); };
  // Ce qui ne va pas dans une réponse, ou "" si elle respecte la manche.
  function souci(t, { lettre, special: x }) {
    if (!commence(t, lettre) && !(x?.type === "deux" && commence(t, x.lettre))) return x?.type === "deux" ? `Ni ${lettre} ni ${x.lettre} au début` : `Ça ne commence pas par ${lettre}`;
    if (x?.type === "trois" && net(t).split(" ").length < 3) return "Il faut au moins trois mots";
    if (x?.type === "interdite" && net(t).includes(x.lettre.toLowerCase())) return `La lettre ${x.lettre} est interdite`;
    return "";
  }
  const bonne = (t, m) => !souci(t, m);
  const consigne = x => !x ? "" : x.type === "deux" ? `Deux lettres au choix : la ${x.premiere} ou la ${x.lettre}` : x.type === "trois" ? "Au moins trois mots par réponse" : `La lettre ${x.lettre} est interdite partout`;
  function tirerSpeciales(lettres, oui) {
    let types = [];
    return lettres.map((premiere, i) => {
      if (!oui || i % 2 === 0) return null; if (!types.length) types = melanger(["deux", "trois", "interdite"]); const type = types.pop();
      if (type === "trois") return { type };
      return { type, premiere, lettre: melanger((type === "deux" ? FACILES : "EAIORS").split("").filter(l => l !== premiere))[0] };
    });
  }
  const cle = t => coeur(t).split(" ").map(m => m.length > 3 ? m.replace(/[sx]$/, "") : m).join("");
  const empreinte = t => cle(t) || net(t) || t; // deux réponses de même empreinte sont la même
  const propre = t => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, LONG);

  /* ---------- Partie ---------- */
  // Les thèmes jamais vus d'abord, puis les plus anciens.
  function tirer(tous, vus, combien) {
    const rang = new Map(vus.map((t, i) => [t, i]));
    return [...melanger(tous.filter(t => !rang.has(t))), ...tous.filter(t => rang.has(t)).sort((a, b) => rang.get(a) - rang.get(b))].slice(0, combien);
  }
  function creer({ gens, themes, manches, parManche, duree, dures, speciales, defense, maintenant }) {
    parManche = Math.min(parManche, themes.length); manches = Math.min(manches, Math.floor(themes.length / parManche));
    const id = Date.now().toString(36) + hasard(1e6).toString(36);
    const lettres = melanger([...new Set(FACILES + (dures ? DURES : ""))]).slice(0, manches), arbitre = { id, themes, lettres, speciales: tirerSpeciales(lettres, speciales), reponses: {}, votes: {} };
    const etat = { id, manche: 0, manches, parManche, duree, defendre: !!defense && gens.length > 2, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), points: Object.fromEntries(gens.map(j => [j.id, 0])), palmares: [] };
    ouvrirManche(etat, arbitre, maintenant); return { etat, arbitre };
  }
  function ouvrirManche(e, a, maintenant) {
    e.manche++; e.phase = "ecrire"; e.lettre = a.lettres[e.manche - 1]; e.special = a.speciales[e.manche - 1]; e.theme = 0; e.rendus = [];
    e.themes = a.themes.slice((e.manche - 1) * e.parManche, e.manche * e.parManche);
    e.debut = maintenant + TAMBOUR; e.fin = e.debut + e.duree * 1000; e.gains = Object.fromEntries(e.gens.map(j => [j.id, 0]));
    for (const k of ["premier", "groupes", "faits", "revele", "defense"]) delete e[k]; a.reponses = {}; a.votes = {};
  }
  const joue = (e, id) => e.gens.some(j => j.id === id);

  // Un joueur envoie ses réponses. fini : il n'y touchera plus. Renvoie false (refusé), "secret" (rien de public ne change) ou true. e.rendus : ceux qui ont fini.
  function repondre(e, a, de, { manche, textes, fini } = {}, maintenant) {
    if (e.phase !== "ecrire" || manche !== e.manche || !joue(e, de) || !Array.isArray(textes) || a.reponses[de]?.fini) return false;
    const t = e.themes.map((_, i) => propre(textes[i]));
    a.reponses[de] = { textes: t, fini: !!fini }; if (fini) e.rendus.push(de);
    // Le premier qui a tout rempli met la pression : il ne reste que dix secondes.
    if (fini && !e.premier && maintenant < e.fin - FINAL && t.every(x => x && bonne(x, e))) { e.premier = de; e.fin = maintenant + FINAL; }
    return fini ? true : "secret";
  }
  const pret = (e, a, presents, maintenant) => e.phase === "ecrire" && (maintenant > e.fin + DELAI || presents.length > 0 && presents.filter(id => joue(e, id)).every(id => a.reponses[id]?.fini));
  function depouiller(e, a, maintenant) { e.theme = 0; ouvrirVote(e, a, maintenant); }

  // Les réponses identiques sont réunies. Pendant le vote, on ne sait pas qui a écrit quoi.
  function reunir(e, a) {
    const g = new Map();
    for (const { id } of e.gens) {
      const texte = a.reponses[id]?.textes[e.theme]; if (!texte) continue;
      const k = empreinte(texte), x = g.get(k);
      x ? x.auteurs.push(id) : g.set(k, { texte, auteurs: [id], hors: souci(texte, e) });
    }
    return [...g.values()];
  }
  function ouvrirVote(e, a, maintenant) {
    a.groupes = melanger(reunir(e, a)); a.votes = {}; e.faits = []; delete e.defense; delete e.revele;
    e.phase = "vote"; e.groupes = a.groupes.map(({ texte, auteurs, hors }) => ({ texte, n: auteurs.length, hors }));
    if (!e.groupes.some(g => !g.hors)) conclure(e, a, maintenant); // personne n'a trouvé : rien à voter
  }
  function voter(e, a, de, { manche, theme, non, coeur: c } = {}) {
    if (e.phase !== "vote" || manche !== e.manche || theme !== e.theme || !joue(e, de) || a.votes[de]) return false;
    const permis = i => Number.isInteger(i) && a.groupes[i] && !a.groupes[i].hors && !a.groupes[i].auteurs.includes(de);
    a.votes[de] = { non: [...new Set(Array.isArray(non) ? non : [])].filter(permis), coeur: permis(c) && !(non ?? []).includes(c) ? c : null };
    e.faits = Object.keys(a.votes); return true;
  }
  const complet = (e, presents) => e.phase === "vote" && e.faits.length > 0 && presents.length > 0 && presents.every(id => e.faits.includes(id) || !joue(e, id));

  // Une réponse tombe si plus de la moitié des autres votants la refusent.
  function compter(a) {
    const votes = Object.entries(a.votes);
    return a.groupes.map((g, i) => {
      const juges = votes.filter(([id]) => !g.auteurs.includes(id)).length, non = votes.filter(([, v]) => v.non.includes(i)).length;
      return { ...g, i, non, coeurs: votes.filter(([, v]) => v.coeur === i).length, ok: !g.hors && non * 2 <= juges };
    });
  }
  // Fin du vote : la réponse la plus refusée a droit à une défense à voix haute, puis à un nouveau vote.
  function clore(e, a, maintenant) {
    const pires = compter(a).filter(g => !g.hors && !g.ok).sort((x, y) => y.non - x.non);
    if (!e.defendre || !pires.length) return conclure(e, a, maintenant);
    const g = pires[0]; a.defense = {}; e.phase = "defense"; e.faits = [];
    e.defense = { i: g.i, texte: g.texte, auteurs: g.auteurs, non: g.non, ouvre: maintenant + PAROLE, fin: maintenant + DEFENSE };
  }
  function juger(e, a, de, { manche, theme, garde } = {}) {
    if (e.phase !== "defense" || manche !== e.manche || theme !== e.theme || !joue(e, de) || e.defense.auteurs.includes(de) || typeof garde !== "boolean" || de in a.defense) return false;
    a.defense[de] = garde; e.faits = Object.keys(a.defense); return true;
  }
  const entendu = (e, presents, maintenant) => e.phase === "defense" && (maintenant >= e.defense.fin || e.faits.length > 0 && presents.every(id => e.faits.includes(id) || e.defense.auteurs.includes(id) || !joue(e, id)));

  function conclure(e, a, maintenant) {
    const l = compter(a), d = e.phase === "defense" && Object.values(a.defense);
    if (d?.length) { const g = l[e.defense.i]; g.non = d.filter(x => !x).length; g.ok = g.non * 2 <= d.length; g.sauvee = g.ok; }
    const max = Math.max(0, ...l.filter(g => g.ok).map(g => g.coeurs));
    for (const g of l) {
      g.prix = g.ok && max > 0 && g.coeurs === max; g.points = g.ok ? (g.auteurs.length > 1 ? 1 : 2) + (g.prix ? 1 : 0) : 0;
      for (const id of g.auteurs) { e.points[id] += g.points; e.gains[id] += g.points; }
      if (g.prix) e.palmares.push({ texte: g.texte, theme: e.themes[e.theme], auteurs: g.auteurs, coeurs: g.coeurs });
    }
    e.palmares = e.palmares.sort((x, y) => y.coeurs - x.coeurs).slice(0, 5);
    e.groupes = l.sort((x, y) => y.points - x.points || y.coeurs - x.coeurs); e.phase = "verdict"; e.revele = maintenant;
  }
  function suite(e, a, maintenant) {
    if (e.phase === "verdict") { if (e.theme + 1 < e.themes.length) { e.theme++; ouvrirVote(e, a, maintenant); } else if (e.manche < e.manches) e.phase = "manche"; else finir(e); return true; }
    if (e.phase === "manche") { ouvrirManche(e, a, maintenant); return true; }
    return false;
  }
  function finir(e) {
    e.phase = "fin"; const max = Math.max(...Object.values(e.points));
    e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  function reprendre(e, maintenant) {
    if (!e.pause) return false; const d = maintenant - e.pause; delete e.pause;
    for (const k of ["debut", "fin", "revele"]) if (e[k]) e[k] += d; if (e.defense) { e.defense.ouvre += d; e.defense.fin += d; } return true;
  }
  return { finir, souci, consigne, clore, juger, entendu, reprendre, PAROLE, DEFENSE, tirer, creer, repondre, pret, depouiller, voter, complet, conclure, suite, bonne, empreinte, propre, hasard, FACILES, FINAL, LONG };
})();
