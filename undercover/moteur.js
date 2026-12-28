// Les règles de l'Undercover, sans aucun affichage. Le même moteur sert sur un seul téléphone
// et en ligne (il tourne alors sur le téléphone de l'hôte).
//   Moteur.creer({ joueurs, options, paire })  -> etat
//   Moteur.jouer(etat, action)                 -> nouvel etat (ou le même si l'action n'est pas permise)
//   Moteur.public(etat) / Moteur.prive(etat, id) -> ce que tout le monde / un seul joueur peut voir
const Moteur = (() => {
  const POUVOIRS = ["juge", "fantome", "vengeur", "mime", "amoureux", "bouffon"];
  const MINIMUM = { amoureux: 5, vengeur: 5 };
  const POINTS = { civil: 2, undercover: 5, blanc: 5, devine: 6, bouffon: 3, pari: 1 };

  const melanger = l => {
    l = [...l];
    for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; }
    return l;
  };
  const copie = o => JSON.parse(JSON.stringify(o));
  const maxInfiltres = n => Math.floor((n - 1) / 2);

  function conseil(n) {
    const total = n < 5 ? 1 : maxInfiltres(n), blancs = n < 5 ? 0 : n < 11 ? 1 : 2;
    return { undercovers: total - blancs, blancs };
  }

  // Compare la réponse de Mister White au mot : accents, majuscules, article et pluriel ne comptent pas.
  function simplifier(t) {
    return String(t).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/^\s*(les|le|la|l['’]|des|une|un|du)\s*(?=\S{2})/, (m, a) => /['’]$/.test(a) || /\s$/.test(m) ? "" : m)
      .replace(/[^a-z0-9]/g, "").replace(/[sx]$/, "");
  }

  function creer({ joueurs, options, paire }) {
    const ids = joueurs.map(j => j.id), n = ids.length;
    const [motCivil, motUnder] = Math.random() < .5 ? paire : [paire[1], paire[0]];
    const secrets = {}, tires = melanger(ids);
    tires.forEach((id, i) => {
      const camp = i < options.undercovers ? "undercover" : i < options.undercovers + options.blancs ? "blanc" : "civil";
      secrets[id] = { camp, mot: camp === "civil" ? motCivil : camp === "undercover" ? motUnder : "", pouvoir: "", amour: "" };
    });
    const libres = melanger(ids);
    for (const p of melanger(options.pouvoirs.filter(p => POUVOIRS.includes(p) && n >= (MINIMUM[p] ?? 3)))) {
      if (p === "amoureux") {
        if (libres.length < 2) continue;
        const [a, b] = libres.splice(0, 2);
        Object.assign(secrets[a], { pouvoir: p, amour: b }); Object.assign(secrets[b], { pouvoir: p, amour: a });
      } else if (libres.length) secrets[libres.pop()].pouvoir = p;
    }
    return {
      phase: "distribution", joueurs, options, motCivil, motUnder, secrets, vivants: ids, vus: [],
      tour: 0, premier: "", ordre: [], indices: [], votes: {}, candidats: [], bilan: null,
      sortis: [], file: [], restes: [], gagnant: "", gagnants: [], gains: {},
      scrutins: [], paris: {}, voient: [], bruits: [], bruit: null, fin: 0, pause: 0,
    };
  }

  const electeurs = e => e.joueurs.map(j => j.id).filter(id => e.vivants.includes(id) || e.secrets[id].pouvoir === "fantome");
  const aParle = (e, id) => e.indices.some(i => i.tour === e.tour && i.id === id);
  const mime = (e, id) => e.tour % 2 === 0 && e.secrets[id]?.pouvoir === "mime";

  function nouveauTour(e) {
    e.tour++;
    const ids = e.joueurs.map(j => j.id);
    if (e.tour === 1) {
      const possibles = ids.filter(id => e.secrets[id].camp !== "blanc");
      e.premier = possibles[Math.floor(Math.random() * possibles.length)];
    } else {
      let i = ids.indexOf(e.premier);
      do i = (i + 1) % ids.length; while (!e.vivants.includes(ids[i]));
      e.premier = ids[i];
    }
    const d = ids.indexOf(e.premier);
    e.ordre = [...ids.slice(d), ...ids.slice(0, d)].filter(id => e.vivants.includes(id));
    e.phase = "indices"; e.votes = {}; e.candidats = []; e.bilan = null;
  }

  function sortir(e, id, cause) {
    e.vivants = e.vivants.filter(v => v !== id);
    const s = e.secrets[id];
    e.sortis.push({ id, cause, tour: e.tour, camp: s.camp, pouvoir: s.pouvoir, amour: s.amour });
    e.restes = [];
    if (s.camp === "blanc") e.restes.push("blanc");
    if (s.pouvoir === "vengeur" && e.vivants.length) e.restes.push("vengeance");
    if (s.amour && e.vivants.includes(s.amour)) e.file.push({ id: s.amour, cause: "amour" });
    e.phase = "revelation";
  }

  function egalite(e, candidats) {
    e.candidats = candidats;
    const juge = e.vivants.some(id => e.secrets[id].pouvoir === "juge");
    if (juge) e.phase = "juge";
    else if (e.bilan?.second) e.phase = "personne";
    else { e.phase = "vote"; e.votes = {}; e.bilan = { ...e.bilan, second: true }; }
  }

  function depouiller(e) {
    const compte = {};
    for (const c of Object.values(e.votes)) compte[c] = (compte[c] ?? 0) + 1;
    const second = !!e.bilan?.second, haut = Math.max(0, ...Object.values(compte));
    e.bilan = { votes: e.votes, compte, second };
    if (!haut) { e.phase = "personne"; return; }
    const tete = Object.keys(compte).filter(c => compte[c] === haut);
    e.scrutins.push({ tour: e.tour, votes: { ...e.votes } });
    if (tete.length > 1) return egalite(e, tete);
    // Partie rapide à plus de 8 : le deuxième du vote sort aussi, s'il est seul à sa place.
    if (e.options.double && e.vivants.length > 8 && !second) {
      const reste = Object.entries(compte).filter(([c]) => c !== tete[0]), max = Math.max(0, ...reste.map(([, n]) => n)), l = reste.filter(([, n]) => n === max);
      if (l.length === 1) e.file.push({ id: l[0][0], cause: "vote" });
    }
    sortir(e, tete[0], "vote");
  }

  function finir(e, gagnant) {
    e.gagnant = gagnant; e.phase = "fin";
    for (const { id } of e.joueurs) {
      const c = e.secrets[id].camp;
      const gagne = gagnant === "civils" ? c === "civil" : gagnant === "infiltres" ? c !== "civil" : id === e.devin;
      e.gains[id] = (e.gains[id] ?? 0) + (gagne ? (gagnant === "devin" ? POINTS.devine : POINTS[c]) : 0);
      if (gagne) e.gagnants.push(id);
    }
    // Un éliminé qui a misé sur le bon camp marque un point.
    e.parieurs = Object.keys(e.paris).filter(id => e.paris[id] && e.paris[id] === (gagnant === "devin" ? "infiltres" : gagnant));
    for (const id of e.parieurs) e.gains[id] += POINTS.pari;
    const premier = e.sortis[0];
    if (premier?.pouvoir === "bouffon" && premier.cause === "vote") {
      e.gains[premier.id] += POINTS.bouffon; e.bouffon = premier.id;
    }
  }

  // Après une révélation : réponse de Mister White, vengeance, amoureux, puis fin ou tour suivant.
  function continuer(e) {
    if (e.restes.length) { e.phase = e.restes.shift(); return; }
    let f;
    while ((f = e.file.shift())) if (e.vivants.includes(f.id)) return sortir(e, f.id, f.cause);
    const camps = e.vivants.map(id => e.secrets[id].camp), civils = camps.filter(c => c === "civil").length;
    if (civils === camps.length) finir(e, "civils");
    else if (civils <= 1) finir(e, "infiltres");
    else nouveauTour(e);
  }

  const ACTIONS = {
    vu(e, { id }) {
      if (e.phase !== "distribution" || !e.secrets[id] || e.vus.includes(id)) return false;
      e.vus.push(id); if (e.vus.length === e.joueurs.length) nouveauTour(e);
    },
    indice(e, { id, texte }) {
      if (e.phase !== "indices" || !texte || !e.ordre.includes(id) || aParle(e, id)) return false;
      e.indices.push({ tour: e.tour, id, texte: String(texte).slice(0, 40) });
      if (e.ordre.every(j => aParle(e, j))) e.phase = "vote";
    },
    vote(e, { id, cible }) {
      if (e.phase !== "vote" || !electeurs(e).includes(id) || id === cible) return false;
      if (!(e.candidats.length ? e.candidats : e.vivants).includes(cible)) return false;
      e.votes[id] = cible;
      if (votants(e).every(v => e.votes[v])) depouiller(e);
    },
    designer(e, { cible }) {
      if (e.phase !== "vote" || !e.vivants.includes(cible)) return false;
      sortir(e, cible, "vote");
    },
    egalite(e) {
      if (e.phase !== "vote") return false;
      egalite(e, e.candidats.length ? e.candidats : [...e.vivants]);
    },
    trancher(e, { cible }) {
      if (e.phase !== "juge" || !e.candidats.includes(cible)) return false;
      sortir(e, cible, "juge");
    },
    deviner(e, { texte }) {
      if (e.phase !== "blanc") return false;
      const id = e.sortis.at(-1).id;
      e.reponse = { id, texte: String(texte ?? "").slice(0, 40), juste: !!texte && simplifier(texte) === simplifier(e.motCivil) };
      e.phase = "reponse";
    },
    accepter(e) { if (e.phase !== "reponse") return false; e.reponse.juste = true; },
    venger(e, { cible }) {
      if (e.phase !== "vengeance" || !e.vivants.includes(cible)) return false;
      sortir(e, cible, "vengeance");
    },
    // Les éliminés : une mise sur le camp gagnant, puis ils voient tous les mots (sauf le Fantôme, qui vote encore). Un bruit effrayant par partie.
    parier(e, { id, camp }) {
      if (!peutParier(e, id) || !["civils", "infiltres", ""].includes(camp)) return false;
      e.paris[id] = camp; voir(e);
    },
    bruit(e, { id, nom }) {
      if (e.phase === "fin" || !horsJeu(e, id) || e.bruits.includes(id) || !BRUITS.includes(nom)) return false;
      e.bruits.push(id); e.bruit = { n: e.bruits.length, nom, id };
    },
    // Le chrono du débat, en heure commune : t est donnée par l'hôte.
    pause(e, { t }) {
      if (e.phase !== "vote" || !e.fin) return false;
      if (e.pause) { e.fin += t - e.pause; e.pause = 0; } else if (t < e.fin) e.pause = t; else return false;
    },
    prolonger(e, { t }) { if (e.phase !== "vote" || !e.options.chrono || e.pause) return false; e.fin = Math.max(e.fin, t) + 60000; },
    suite(e) {
      // Les joueurs gèrent eux-mêmes l'ordre de passage : on passe au vote quand tout le monde a parlé.
      if (e.phase === "indices") { e.phase = "vote"; return; }
      if (e.phase === "revelation") return continuer(e);
      if (e.phase === "personne") return nouveauTour(e);
      if (e.phase === "reponse") {
        if (e.reponse.juste) { e.devin = e.reponse.id; return finir(e, "devin"); }
        return continuer(e);
      }
      return false;
    },
    // En ligne, l'hôte débloque la partie quand quelqu'un ne répond plus.
    forcer(e) {
      if (e.phase === "distribution") nouveauTour(e);
      else if (e.phase === "vote") depouiller(e);
      else if (e.phase === "juge") e.phase = "personne";
      else if (e.phase === "blanc") ACTIONS.deviner(e, { texte: "" });
      else if (e.phase === "vengeance") continuer(e);
      else return false;
    },
  };
  const BRUITS = ["porte", "tonnerre", "gong"];
  // Sorti pour de bon : il n'a plus rien à choisir (mot à deviner, vengeance).
  const horsJeu = (e, id) => e.sortis.some(s => s.id === id) && !(e.sortis.at(-1).id === id && ["revelation", "blanc", "reponse", "vengeance"].includes(e.phase));
  // On mise au plus tard pendant le tour qui suit sa sortie : après, ce serait trop facile.
  const peutParier = (e, id) => e.phase !== "fin" && horsJeu(e, id) && e.paris[id] === undefined && e.tour - e.sortis.find(s => s.id === id).tour <= 1;
  const voir = e => { e.voient = e.sortis.map(s => s.id).filter(id => horsJeu(e, id) && !peutParier(e, id) && e.secrets[id].pouvoir !== "fantome"); };
  // Au second tour de vote, quelqu'un qui n'a personne à désigner (seul face à lui-même) ne bloque pas le vote.
  const votants = e => electeurs(e).filter(id => (e.candidats.length ? e.candidats : e.vivants).some(c => c !== id));

  // Un vote qui s'ouvre lance le chrono, si l'action porte l'heure commune (t).
  function minuter(e, avant, { t }) {
    const ouvert = p => p.phase === "vote" ? [p.tour, !!p.bilan?.second].join() : "";
    if (e.phase !== "vote") { e.fin = 0; e.pause = 0; } else if (ouvert(e) !== ouvert(avant)) { e.fin = e.options.chrono && t ? t + e.options.chrono * 1000 : 0; e.pause = 0; }
  }
  function jouer(etat, action) {
    const e = { scrutins: [], paris: {}, voient: [], bruits: [], bruit: null, fin: 0, pause: 0, ...copie(etat) }; // une partie gardée d'avant n'a pas ces champs
    return !Object.hasOwn(ACTIONS, action?.type) || ACTIONS[action.type](e, action) === false ? etat : (voir(e), minuter(e, etat, action), e);
  }

  function publique(e) {
    const { secrets, motCivil, motUnder, votes, vus, file, restes, paris, voient, ...p } = e;
    return copie({
      ...p, vus, ontParie: Object.keys(paris), ontVote: Object.keys(votes), votants: votants(e), mime: e.phase === "indices" ? e.ordre.find(id => mime(e, id)) ?? "" : "",
      ...(e.phase === "fin" ? { secrets, motCivil, motUnder, paris } : {}),
    });
  }
  // Le camp n'est pas donné : un undercover ne sait pas qu'il l'est.
  function prive(e, id) {
    const s = e.secrets[id];
    return { mot: s.mot, blanc: s.camp === "blanc", pouvoir: s.pouvoir, amour: s.amour, pari: e.paris?.[id], misable: !!e.paris && peutParier(e, id),
      ...(e.voient?.includes(id) ? { tout: e.joueurs.map(j => ({ id: j.id, camp: e.secrets[j.id].camp, mot: e.secrets[j.id].mot })) } : {}) };
  }
  // Le joueur qui a le plus souvent voté contre son propre camp : « le vote le plus à côté ».
  function aCote(e) {
    const n = {}; for (const { votes } of e.scrutins ?? []) for (const [de, a] of Object.entries(votes)) if (e.secrets[de]?.camp === "civil" && e.secrets[a]?.camp === "civil") (n[de] ??= []).push(a);
    const max = Math.max(0, ...Object.values(n).map(l => l.length)), l = Object.entries(n).filter(([, x]) => x.length === max);
    return max && l.length < 4 ? l.map(([id, contre]) => ({ id, contre })) : [];
  }

  return { creer, jouer, public: publique, prive, conseil, maxInfiltres, simplifier, melanger, aCote, POUVOIRS, MINIMUM, POINTS, BRUITS };
})();
if (typeof module !== "undefined") module.exports = Moteur;
