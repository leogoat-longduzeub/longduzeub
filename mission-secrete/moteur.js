// Les règles de Mission secrète, sans affichage. L'état complet G reste chez l'arbitre (l'hôte).
// Les joueurs y sont des numéros, pour rester petit : un secret Firebase fait 60 000 caractères au plus.
const Moteur = (() => {
  const TABLE = (typeof MISSIONS !== "undefined" ? MISSIONS : require("./missions.js")).table;
  const ACCUSATIONS = 3, CHANGEMENTS = 3, NIVEAUX = [1, 2, 3];
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const de = n => /^[aeiouyàâäéèêëîïôöùûü]/i.test(n) ? `d'${n}` : `de ${n}`;

  function texte(G, m) {
    const nom = m.c == null ? "" : G.joueurs[m.c].pseudo;
    return (TABLE[m.m]?.texte ?? "Mission inconnue").replace("{c}", () => nom).replace("{d}", () => de(nom));
  }
  const presents = G => G.joueurs.map((j, i) => i).filter(i => !G.joueurs[i].parti);

  // Une mission de ce niveau, pas encore sortie dans la partie, et si possible d'un autre genre que celles en main.
  function piocher(G, i, pts) {
    const cibles = presents(G).filter(j => j !== i), sorties = new Set(G.sorties), genres = G.main[i].map(m => m.genre);
    const bonnes = Object.keys(TABLE).filter(k => { const t = TABLE[k]; return t.pts === pts && [...t.lieux].some(l => G.lieux.includes(l)) && (!t.cible || cibles.length); });
    const neuves = bonnes.filter(k => !sorties.has(k)), l = neuves.length ? neuves : bonnes;
    const genre = genres.filter(g => g === "mot").length >= 1 ? "action" : hasard(["mot", "action"]);
    const m = hasard(l.filter(k => TABLE[k].genre === genre).length ? l.filter(k => TABLE[k].genre === genre) : l);
    G.sorties.push(m);
    if (TABLE[m].genre === "mot") G.sorties.push(m.slice(0, -1) + (m.endsWith("c") ? "q" : "c"));
    // La cible la moins visée par ce joueur, pour varier.
    let c = null;
    if (TABLE[m].cible) { const deja = j => G.main[i].filter(x => x.c === j).length; const min = Math.min(...cibles.map(deja)); c = hasard(cibles.filter(j => deja(j) === min)); }
    G.main[i].push({ k: ++G.n, m, c, pts, genre: TABLE[m].genre });
    G.main[i].sort((a, b) => a.pts - b.pts);
  }
  function retirer(G, i, k) { const p = G.main[i].findIndex(m => m.k === k); return p < 0 ? null : G.main[i].splice(p, 1)[0]; }
  const noter = (G, t, type, a, b = null, pts = 0) => { G.journal.push({ t, type, a, b, pts }); if (G.journal.length > 40) G.journal.shift(); };

  function creer(joueurs, { duree = 0, lieux = ["m", "t"] } = {}, t = 0) {
    const G = {
      id: t.toString(36) + Math.random().toString(36).slice(2, 6), phase: "jeu", debut: t, fin: duree ? t + duree * 60000 : null, lieux: lieux.length ? lieux : ["m"], n: 0,
      joueurs: joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, pts: 0, accus: ACCUSATIONS, change: CHANGEMENTS })),
      main: joueurs.map(() => []), sorties: [], faites: [], accus: [], journal: [],
    };
    joueurs.forEach((_, i) => NIVEAUX.forEach(n => piocher(G, i, n)));
    return G;
  }

  function valider(G, f, oui, t) {
    f.etat = oui ? "oui" : "non";
    if (oui) { G.joueurs[f.de].pts += f.pts; noter(G, t, "reussie", f.de, null, f.pts); }
  }

  // Applique l'action d'un joueur. Rend false si elle n'est pas (ou plus) permise.
  function jouer(G, id, type, d, t) {
    const i = G.joueurs.findIndex(j => j.id === id), moi = G.joueurs[i]; d ??= {};
    if (!moi || moi.parti || G.phase === "fin") return false;
    const vise = G.joueurs.findIndex(j => j.id === d.joueur && !j.parti);
    const accuse = G.accus.some(a => a.vers === i && a.etat === "attente");
    const complet = (pts) => { if (G.phase === "jeu") piocher(G, i, pts); };
    if (type === "faite") {
      const m = G.main[i].find(x => x.k === d.k); if (!m || accuse) return false;
      const temoin = m.c ?? vise; if (temoin < 0 || temoin === i) return false;
      retirer(G, i, m.k); G.faites.push({ k: m.k, m: m.m, c: m.c, pts: m.pts, de: i, temoin, etat: "attente" }); complet(m.pts); return true;
    }
    if (type === "confirmer") {
      const f = G.faites.find(x => x.k === d.k && x.temoin === i && x.etat === "attente"); if (!f) return false;
      valider(G, f, !!d.oui, t); return true;
    }
    if (type === "changer") {
      if (G.phase !== "jeu" || accuse || moi.change < 1) return false;
      const m = retirer(G, i, d.k); if (!m) return false;
      moi.change--; complet(m.pts); return true;
    }
    if (type === "accuser") {
      if (G.phase !== "jeu" || vise < 0 || vise === i || moi.accus < 1) return false;
      if (G.accus.some(a => a.de === i && a.vers === vise && a.etat === "attente")) return false;
      moi.accus--; G.accus.push({ k: ++G.n, de: i, vers: vise, texte: String(d.texte ?? "").trim().slice(0, 100), etat: "attente" }); return true;
    }
    if (type === "repondre") {
      const a = G.accus.find(x => x.k === d.k && x.vers === i && x.etat === "attente"); if (!a) return false;
      if (d.mission) {
        const m = retirer(G, i, d.mission); if (!m) return false;
        a.etat = "juste"; a.m = m.m; a.c = m.c; a.pts = m.pts; G.joueurs[a.de].pts += m.pts; G.joueurs[a.de].accus++;
        noter(G, t, "grillee", a.de, i, m.pts); complet(m.pts);
      } else { a.etat = "faux"; G.joueurs[a.de].pts--; noter(G, t, "rate", a.de, i, -1); }
      return true;
    }
    return false;
  }

  // Fin du temps : plus de nouvelles missions, mais on peut encore valider et répondre.
  function arreter(G) { if (G.phase !== "jeu") return false; G.phase = "verdict"; return true; }
  // Classement : sans réponse du témoin, la mission est acceptée ; une accusation sans réponse ne compte pas.
  function conclure(G, t) {
    if (G.phase === "fin") return false; G.phase = "fin";
    for (const f of G.faites) if (f.etat === "attente") valider(G, f, true, t);
    for (const a of G.accus) if (a.etat === "attente") a.etat = "nulle";
    return true;
  }
  // Un joueur s'en va : on remplace les missions qui le visaient et on accepte ce qu'il devait confirmer.
  function depart(G, id, t) {
    const i = G.joueurs.findIndex(j => j.id === id); if (i < 0 || G.joueurs[i].parti || G.phase === "fin") return false;
    G.joueurs[i].parti = true; noter(G, t, "parti", i);
    for (const f of G.faites) if (f.temoin === i && f.etat === "attente") valider(G, f, true, t);
    for (const a of G.accus) if (a.etat === "attente" && (a.vers === i || a.de === i)) { a.etat = "nulle"; if (a.vers === i) G.joueurs[a.de].accus++; }
    for (const j of presents(G)) for (const m of G.main[j].filter(x => x.c === i)) { retirer(G, j, m.k); if (G.phase === "jeu") piocher(G, j, m.pts); }
    return true;
  }

  /* ---------- Ce que chacun a le droit de lire ---------- */
  const id = (G, i) => G.joueurs[i].id;
  function publique(G) {
    const enCours = G.phase === "verdict" ? G.joueurs.map((_, i) => i).filter(i => G.faites.some(f => f.temoin === i && f.etat === "attente") || G.accus.some(a => a.vers === i && a.etat === "attente")).map(i => id(G, i)) : [];
    const v = {
      id: G.id, phase: G.phase, debut: G.debut, fin: G.fin, attend: enCours,
      joueurs: G.joueurs.map((j, i) => ({ id: j.id, pseudo: j.pseudo, pts: j.pts, parti: !!j.parti, reussies: G.faites.filter(f => f.de === i && f.etat === "oui").length })),
      journal: G.journal.slice(-12).map(l => ({ ...l, a: id(G, l.a), b: l.b == null ? null : id(G, l.b) })),
    };
    if (G.phase === "fin") {
      const max = Math.max(...G.joueurs.filter(j => !j.parti).map(j => j.pts));
      v.gagnants = max > 0 ? G.joueurs.filter(j => !j.parti && j.pts === max).map(j => j.id) : [];
      v.bilan = Object.fromEntries(G.joueurs.map((j, i) => [j.id, [
        ...G.faites.filter(f => f.de === i).map(f => ({ sort: f.etat === "oui" ? "reussie" : "refusee", texte: texte(G, f), pts: f.pts, qui: id(G, f.temoin) })),
        ...G.accus.filter(a => a.vers === i && a.etat === "juste").map(a => ({ sort: "grillee", texte: texte(G, a), pts: a.pts, qui: id(G, a.de) })),
        ...G.main[i].map(m => ({ sort: "main", texte: texte(G, m), pts: m.pts })),
      ]]));
      v.accus = G.accus.filter(a => a.etat === "faux").map(a => ({ de: id(G, a.de), vers: id(G, a.vers), texte: a.texte }));
    }
    return v;
  }
  function privee(G, qui) {
    const i = G.joueurs.findIndex(j => j.id === qui), j = G.joueurs[i];
    return {
      partie: G.id, accus: j.accus, change: j.change,
      main: G.main[i].map(m => ({ k: m.k, pts: m.pts, texte: texte(G, m), aide: TABLE[m.m]?.aide ?? "", cible: m.c == null ? null : id(G, m.c) })),
      aConfirmer: G.faites.filter(f => f.temoin === i && f.etat === "attente").map(f => ({ k: f.k, de: id(G, f.de), texte: texte(G, f) })),
      accuse: G.accus.filter(a => a.vers === i && a.etat === "attente").map(a => ({ k: a.k, de: id(G, a.de), texte: a.texte })),
      envois: [...G.faites.filter(f => f.de === i).slice(-12).map(f => ({ k: f.k, type: "mission", texte: texte(G, f), pts: f.pts, qui: id(G, f.temoin), etat: f.etat })),
        ...G.accus.filter(a => a.de === i).slice(-6).map(a => ({ k: a.k, type: "accusation", texte: a.texte, pts: a.pts ?? 0, qui: id(G, a.vers), etat: a.etat }))].sort((a, b) => b.k - a.k),
    };
  }
  return { creer, jouer, arreter, conclure, depart, publique, privee, texte, de, ACCUSATIONS, CHANGEMENTS };
})();
if (typeof module !== "undefined") module.exports = Moteur;
