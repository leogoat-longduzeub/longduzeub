// Les règles de Tueur, sans affichage. L'état complet G reste chez l'arbitre (l'hôte) ; les joueurs y sont des numéros.
// Les vivants forment une boucle : chacun a une cible, et hérite de celle de sa victime.
const Moteur = (() => {
  const LISTE = (typeof FACONS !== "undefined" ? FACONS : require("./facons.js")).liste;
  const CHANGEMENTS = 2, ATTENTE = 30 * 60000;
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const elider = (t, nom) => t.replace(/\{c\}/g, () => nom);
  const vivants = G => G.joueurs.map((_, i) => i).filter(i => !G.joueurs[i].mort);
  const chasseur = (G, i) => G.joueurs.findIndex(j => !j.mort && j.cible === i);
  const texte = (G, f, c) => elider(LISTE[f]?.texte ?? "Élimine {c}", G.joueurs[c].pseudo);
  const aide = (G, f, c) => elider(LISTE[f]?.aide ?? "", G.joueurs[c].pseudo);

  function piocher(G, i) {
    const bonnes = LISTE.map((_, n) => n).filter(n => [...LISTE[n].lieux].some(l => G.lieux.includes(l)));
    let neuves = bonnes.filter(n => !G.sorties.includes(n));
    if (!neuves.length) { G.sorties = []; neuves = bonnes.filter(n => n !== G.joueurs[i].facon); }
    const f = neuves[Math.floor(Math.random() * neuves.length)];
    G.sorties.push(f); G.joueurs[i].facon = f;
    // Numéro de contrat : une réponse à un ancien contrat est ignorée.
    G.joueurs[i].k = ++G.n;
  }

  function creer(joueurs, { duree = 0, lieux = ["m", "t", "d"] } = {}, t = 0) {
    const G = {
      id: t.toString(36) + Math.random().toString(36).slice(2, 6), phase: "jeu", debut: t, fin: duree ? t + duree * 3600000 : null, lieux: lieux.length ? lieux : ["m", "t", "d"], n: 0,
      joueurs: joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, cible: null, facon: null, change: CHANGEMENTS, tues: 0, mort: null })),
      sorties: [], coups: [], journal: [],
    };
    const boucle = melanger(joueurs.map((_, i) => i));
    boucle.forEach((i, p) => { G.joueurs[i].cible = boucle[(p + 1) % boucle.length]; piocher(G, i); });
    return G;
  }

  function finir(G, t) {
    if (G.phase === "fin") return false;
    G.phase = "fin"; G.termine = t; G.coups = G.coups.filter(c => c.etat !== "attente");
    // Le dernier en vie gagne. Si la partie s'arrête avant, c'est le survivant qui a fait le plus de victimes.
    const v = vivants(G), max = Math.max(0, ...v.map(i => G.joueurs[i].tues));
    G.gagnants = v.length === 1 ? v : max ? v.filter(i => G.joueurs[i].tues === max) : [];
    return true;
  }
  // La victime sort de la boucle, son chasseur prend sa cible.
  function sortir(G, i, t, mort) {
    const h = chasseur(G, i), suivante = G.joueurs[i].cible;
    G.joueurs[i].mort = { t, ...mort }; G.joueurs[i].cible = null;
    for (const c of G.coups) if (c.vers === i && c.etat === "attente") c.etat = "nul";
    if (vivants(G).length < 2) return finir(G, t);
    if (h >= 0) { G.joueurs[h].cible = suivante; piocher(G, h); }
  }
  // Une victime déjà éliminée entre-temps garde le coup qu'elle avait porté avant : il est jugé normalement.
  function eliminer(G, c, t) {
    c.etat = "oui"; G.joueurs[c.de].tues++;
    G.journal.push({ t, type: "elimine", a: c.de, b: c.vers, f: c.f });
    sortir(G, c.vers, t, { par: c.de, f: c.f });
  }

  // Applique l'action d'un joueur. Rend false si elle n'est pas (ou plus) permise.
  function jouer(G, id, type, d, t) {
    const i = G.joueurs.findIndex(j => j.id === id), moi = G.joueurs[i]; d ??= {};
    if (!moi || G.phase !== "jeu") return false;
    const enAttente = G.coups.find(c => c.de === i && c.etat === "attente");
    if (type === "toucher") {
      if (moi.mort || enAttente || d.k !== moi.k) return false;
      G.coups.push({ k: ++G.n, de: i, vers: moi.cible, f: moi.facon, t, etat: "attente" }); return true;
    }
    if (type === "repondre") {
      const c = G.coups.find(x => x.k === d.k && x.vers === i && x.etat === "attente"); if (!c) return false;
      if (d.oui) eliminer(G, c, t); else { c.etat = "non"; }
      return true;
    }
    if (type === "annuler") { if (!enAttente || enAttente.k !== d.k) return false; enAttente.etat = "nul"; return true; }
    if (type === "forcer") {
      if (!enAttente || enAttente.k !== d.k || t - enAttente.t < ATTENTE) return false;
      eliminer(G, enAttente, t); return true;
    }
    if (type === "changer") {
      if (moi.mort || enAttente || moi.change < 1 || d.k !== moi.k) return false;
      moi.change--; piocher(G, i); return true;
    }
    return false;
  }

  // Un joueur s'en va pour de bon : la boucle se referme sans compter de victime.
  function depart(G, id, t) {
    const i = G.joueurs.findIndex(j => j.id === id), j = G.joueurs[i]; if (!j || j.parti || G.phase === "fin") return false;
    j.parti = true;
    for (const c of G.coups) if (c.de === i && c.etat === "attente") c.etat = "nul";
    if (!j.mort) { G.journal.push({ t, type: "parti", a: i }); sortir(G, i, t, { par: null }); }
    return true;
  }

  /* ---------- Ce que chacun a le droit de lire ---------- */
  const id = (G, i) => i == null || i < 0 ? null : G.joueurs[i].id;
  function publique(G) {
    const v = {
      id: G.id, phase: G.phase, debut: G.debut, fin: G.fin,
      joueurs: G.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, mort: j.mort ? j.mort.t : null, parti: !!j.parti, tues: j.tues })),
      journal: G.journal.map(l => ({ t: l.t, type: l.type, a: id(G, l.a), b: id(G, l.b), texte: l.f == null ? "" : texte(G, l.f, l.b) })),
    };
    if (G.phase === "fin") { v.termine = G.termine; v.gagnants = G.gagnants.map(i => id(G, i)); }
    return v;
  }
  const chaine = G => vivants(G).map(i => ({ de: id(G, i), vers: id(G, G.joueurs[i].cible), texte: texte(G, G.joueurs[i].facon, G.joueurs[i].cible) }));
  function privee(G, qui) {
    const i = G.joueurs.findIndex(j => j.id === qui), j = G.joueurs[i], v = { partie: G.id };
    const mien = G.coups.filter(c => c.de === i).at(-1);
    if (mien?.etat === "attente") v.coup = { k: mien.k, vers: id(G, mien.vers), t: mien.t, texte: texte(G, mien.f, mien.vers) };
    if (mien?.etat === "non" && !j.mort && mien.vers === j.cible) v.refus = id(G, mien.vers);
    // Le nom du chasseur n'est pas dans la question : si le coup est refusé, il reste secret.
    const recu = G.coups.find(c => c.vers === i && c.etat === "attente");
    if (recu) v.touche = { k: recu.k, texte: texte(G, recu.f, i) };
    if (j.mort) { v.fantome = true; v.chaine = G.phase === "jeu" ? chaine(G) : []; }
    else if (G.phase === "jeu") v.contrat = { k: j.k, cible: id(G, j.cible), texte: texte(G, j.facon, j.cible), aide: aide(G, j.facon, j.cible), change: j.change };
    return v;
  }
  return { creer, jouer, depart, finir, publique, privee, chaine, vivants, CHANGEMENTS, ATTENTE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
