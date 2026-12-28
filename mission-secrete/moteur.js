// Les règles de Mission secrète, sans affichage. L'état complet G reste chez l'arbitre (l'hôte).
// Les joueurs y sont des numéros, pour rester petit : un secret Firebase fait 60 000 caractères au plus.
const Moteur = (() => {
  const { table: TABLE, recits: RECITS, ensemble: ENSEMBLE, vite: VITE } = typeof MISSIONS !== "undefined" ? MISSIONS : require("./missions.js");
  const MIN = 60000, DUREE_COMMUNE = 15 * MIN, DUREE_VOTE = 5 * MIN, DUREE_ECLAIR = 10 * MIN, ENTRE_ECLAIRS = 22 * MIN, DUREE_VERDICT = 10 * MIN;
  const ACCUSATIONS = 3, CHANGEMENTS = 3, NIVEAUX = [1, 2, 3];
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const de = n => /^[aeiouyàâäéèêëîïôöùûü]/i.test(n) ? `d'${n}` : `de ${n}`;

  // Les missions écrites par le groupe ont une clé « p0 », « p1 »…
  const fiche = (G, cle) => cle?.[0] === "p" ? G.maison?.[cle.slice(1)] : cle?.[0] === "e" ? VITE[cle.slice(1)] : TABLE[cle];
  function texte(G, m) {
    const nom = m.cache ? "la cible" : m.c == null ? "" : G.joueurs[m.c].pseudo;
    return (fiche(G, m.m)?.texte ?? "Mission inconnue").replace("{c}", () => nom).replace("{d}", () => de(nom));
  }
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const presents = G => G.joueurs.map((j, i) => i).filter(i => !G.joueurs[i].parti);

  // Une mission de ce niveau, pas encore sortie dans la partie, et si possible d'un autre genre que celles en main.
  function piocher(G, i, pts) {
    const cibles = presents(G).filter(j => j !== i), sorties = new Set(G.sorties), genres = G.main[i].map(m => m.genre);
    // Une mission du groupe sort une fois sur deux tant qu'il en reste. Elle n'est jamais donnée au joueur dont elle parle.
    const maison = (G.maison ?? []).map((x, n) => ({ ...x, m: "p" + n })).filter(x => x.pts === pts && x.sur !== i && !sorties.has(x.m) && (x.sur == null || !G.joueurs[x.sur].parti));
    if (maison.length && Math.random() < .5) { const x = hasard(maison); G.sorties.push(x.m); return ranger(G, i, { k: ++G.n, m: x.m, c: x.sur, pts, genre: "action" }); }
    const bonnes = Object.keys(TABLE).filter(k => { const t = TABLE[k]; return t.pts === pts && [...t.lieux].some(l => G.lieux.includes(l)) && (!t.cible || cibles.length); });
    const neuves = bonnes.filter(k => !sorties.has(k)), fraiches = neuves.filter(k => !G.vues?.includes(k)), l = fraiches.length ? fraiches : neuves.length ? neuves : bonnes;
    const genre = genres.filter(g => g === "mot").length >= 1 ? "action" : hasard(["mot", "action"]);
    const m = hasard(l.filter(k => TABLE[k].genre === genre).length ? l.filter(k => TABLE[k].genre === genre) : l);
    G.sorties.push(m);
    if (TABLE[m].genre === "mot") G.sorties.push(m.slice(0, -1) + (m.endsWith("c") ? "q" : "c"));
    // La cible la moins visée par ce joueur, pour varier.
    let c = null;
    if (TABLE[m].cible) { const deja = j => G.main[i].filter(x => x.c === j).length; const min = Math.min(...cibles.map(deja)); c = hasard(cibles.filter(j => deja(j) === min)); }
    ranger(G, i, { k: ++G.n, m, c, pts, genre: TABLE[m].genre });
  }
  function ranger(G, i, m) { G.main[i].push(m); G.main[i].sort((a, b) => !!a.recit - !!b.recit || a.pts - b.pts); }

  /* ---------- Histoires : trois étapes avec la même cible ---------- */
  function commencer(G, i) {
    const cibles = presents(G).filter(j => j !== i); if (!cibles.length) return;
    let l = RECITS.map((_, h) => h).filter(h => !G.recits.includes(h)); if (!l.length) { G.recits = []; l = RECITS.map((_, h) => h); }
    const h = hasard(l); G.recits.push(h); etape(G, i, h, 0, hasard(cibles));
  }
  const etape = (G, i, h, n, c) => ranger(G, i, { k: ++G.n, m: `h${h}.${n}`, c, pts: n + 1, genre: "histoire", recit: { h, n } });
  const remplacer = (G, i, m) => { if (G.phase === "jeu") m.recit ? commencer(G, i) : piocher(G, i, m.pts); };

  /* ---------- Complices : l'un sait quoi faire, l'autre sait à qui ---------- */
  function associer(G) {
    const pris = G.duos.flatMap(d => [d.a, d.b]), l = melanger(presents(G).filter(i => !pris.includes(i)));
    while (l.length > 1) comploter(G, l.pop(), l.pop());
  }
  function comploter(G, a, b) {
    const cibles = presents(G).filter(i => i !== a && i !== b); if (!cibles.length || G.phase !== "jeu") return;
    const bonnes = Object.keys(TABLE).filter(k => TABLE[k].cible && TABLE[k].pts === 2 && [...TABLE[k].lieux].some(l => G.lieux.includes(l))), neuves = bonnes.filter(k => !G.sorties.includes(k)), m = hasard(neuves.length ? neuves : bonnes);
    G.sorties.push(m); G.duos.push({ k: ++G.n, a, b, c: hasard(cibles), m, pts: 3 });
  }
  function rompre(G, k) { const p = G.duos.findIndex(d => d.k === k); return p < 0 ? null : G.duos.splice(p, 1)[0]; }

  /* ---------- Mission commune, avec un traître ---------- */
  function lancerCommune(G, t) {
    const l = presents(G); if (G.phase !== "jeu" || l.length < 4 || G.commune && G.commune.etat !== "fini") return false;
    const bonnes = ENSEMBLE.map((_, n) => n).filter(n => [...ENSEMBLE[n].lieux].some(x => G.lieux.includes(x))), neuves = bonnes.filter(n => !G.communes.includes(n)), m = hasard(neuves.length ? neuves : bonnes);
    G.communes.push(m); G.commune = { k: ++G.n, m, traitre: hasard(l), fin: t + DUREE_COMMUNE, etat: "cours", votes: {} }; noter(G, t, "commune", null); return true;
  }
  function voterCommune(G, t) { if (G.commune?.etat !== "cours") return false; G.commune.etat = "vote"; G.commune.fin = t + DUREE_VOTE; return true; }
  // Réussie si plus de la moitié le dit. Un traître démasqué ne gagne rien.
  function depouiller(G, t) {
    const c = G.commune, v = Object.entries(c.votes).filter(([i]) => !G.joueurs[i].parti); c.etat = "fini"; if (!v.length) { c.resultat = null; return true; }
    const ok = v.filter(([, x]) => x.ok).length > v.length / 2, voix = {}; for (const [i, x] of v) if (x.qui !== +i) voix[x.qui] = (voix[x.qui] ?? 0) + 1;
    const n = voix[c.traitre] ?? 0, demasque = n > 0 && Object.entries(voix).every(([i, x]) => +i === c.traitre || x < n), gains = {};
    for (const i of presents(G)) { let g = 0; if (i === c.traitre) g = !ok && !demasque ? 3 : 0; else { if (ok) g += 2; if (c.votes[i]?.qui === c.traitre) g++; } gains[i] = g; G.joueurs[i].pts += g; }
    c.resultat = { ok, demasque, gains }; if (!ok && !demasque) (G.traitres ??= []).push(c.traitre); noter(G, t, ok ? "ensemble" : "sabotage", c.traitre); return true;
  }
  const tousVote = G => presents(G).every(i => G.commune.votes[i]);

  /* ---------- Mission éclair : tout le monde la voit, le premier qui la réussit gagne ---------- */
  function lancerEclair(G, t) {
    if (G.phase !== "jeu" || G.eclair?.etat === "cours" || G.commune && G.commune.etat !== "fini") return false;
    const bonnes = VITE.map((_, n) => n).filter(n => [...VITE[n].lieux].some(x => G.lieux.includes(x))); G.eclairs ??= [];
    const neuves = bonnes.filter(n => !G.eclairs.includes(n)), m = hasard(neuves.length ? neuves : bonnes); G.eclairs.push(m);
    G.eclair = { k: ++G.n, m: "e" + m, fin: t + DUREE_ECLAIR, etat: "cours", gagnant: null }; G.prochain = t + DUREE_ECLAIR + ENTRE_ECLAIRS; noter(G, t, "eclair", null); return true;
  }
  const enVol = G => G.faites.some(f => f.eclair === G.eclair?.k && f.etat === "attente");
  function finirEclair(G, gagnant = null) {
    G.eclair.etat = "fini"; G.eclair.gagnant = gagnant;
    for (const f of G.faites) if (f.eclair === G.eclair.k && f.etat === "attente") f.etat = "nulle";
  }

  // À appeler de temps en temps par l'arbitre. Rend vrai si quelque chose a changé.
  function veiller(G, t) {
    if (G.pause || G.phase === "fin") return false; const c = G.commune;
    if (c?.etat === "cours" && t >= c.fin) return voterCommune(G, t);
    if (c?.etat === "vote" && c.fin && t >= c.fin) return depouiller(G, t);
    if (G.phase === "verdict") return t >= (G.limite ?? Infinity) && conclure(G, t);
    const x = G.eclair; if (x?.etat === "cours" && (t >= x.fin + 5 * MIN || t >= x.fin && !enVol(G))) { finirEclair(G); return true; }
    if (G.options.eclair && t >= (G.prochain ?? Infinity) && (!G.fin || t < G.fin - 3 * MIN) && lancerEclair(G, t)) return true;
    if (x?.etat === "cours") return false;
    if (G.options.commune && !c && G.phase === "jeu" && t >= G.debut + (G.fin ? (G.fin - G.debut) * .35 : 25 * MIN)) return lancerCommune(G, t);
    return false;
  }
  function pauser(G, t) { if (G.pause || G.phase !== "jeu") return false; G.pause = t; return true; }
  function reprendre(G, t) { if (!G.pause) return false; const d = Math.max(0, t - G.pause); G.pause = null; G.debut += d; if (G.fin) G.fin += d; if (G.commune && G.commune.etat !== "fini" && G.commune.fin) G.commune.fin += d; if (G.eclair?.etat === "cours") G.eclair.fin += d; if (G.prochain) G.prochain += d; return true; }
  function retirer(G, i, k) { const p = G.main[i].findIndex(m => m.k === k); return p < 0 ? null : G.main[i].splice(p, 1)[0]; }
  const noter = (G, t, type, a, b = null, pts = 0) => { G.journal.push({ t, type, a, b, pts }); if (G.journal.length > 40) G.journal.shift(); };

  // maison : [{ texte, pts, sur }], sur : le pseudo du joueur visé, ou rien.
  function creer(joueurs, { duree = 0, lieux = ["m", "t"], maison = [], histoires = false, complices = false, commune = false, eclair = false, vues = [] } = {}, t = 0) {
    const simple = x => String(x ?? "").trim().toLowerCase(), deja = new Set();
    maison = maison.map(x => ({ texte: String(x.texte ?? "").trim().slice(0, 120), pts: NIVEAUX.includes(+x.pts) ? +x.pts : 2, sur: simple(x.sur) ? joueurs.findIndex(j => simple(j.pseudo) === simple(x.sur)) : null }))
      .filter(x => x.texte && x.sur !== -1 && !deja.has(simple(x.texte)) && deja.add(simple(x.texte))).slice(0, 80);
    const G = {
      id: t.toString(36) + Math.random().toString(36).slice(2, 6), phase: "jeu", debut: t, fin: duree ? t + duree * 60000 : null, lieux: lieux.length ? lieux : ["m"], n: 0,
      joueurs: joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, pts: 0, accus: ACCUSATIONS, change: CHANGEMENTS })),
      main: joueurs.map(() => []), sorties: [], faites: [], accus: [], journal: [],
      maison, options: { histoires, complices, commune, eclair }, vues, eclair: null, eclairs: [], prochain: t + 12 * MIN, limite: null, traitres: [], recits: [], duos: [], commune: null, communes: [], pause: null,
    };
    joueurs.forEach((_, i) => { NIVEAUX.forEach(n => piocher(G, i, n)); if (histoires) commencer(G, i); });
    if (complices) associer(G);
    return G;
  }

  function valider(G, f, oui, t) {
    f.etat = oui ? "oui" : "non";
    if (f.eclair) {
      if (!oui) return; if (G.eclair?.k !== f.eclair || G.eclair.etat !== "cours") { f.etat = "nulle"; return; }
      G.joueurs[f.de].pts += f.pts; finirEclair(G, f.de); noter(G, t, "vite", f.de, null, f.pts); return;
    }
    if (oui) { G.joueurs[f.de].pts += f.pts; if (f.avec != null) G.joueurs[f.avec].pts += f.pts; noter(G, t, f.avec != null ? "duo" : "reussie", f.de, f.avec ?? null, f.pts); }
    if (f.recit && !G.joueurs[f.de].parti && G.phase !== "fin") {
      if (!oui) ranger(G, f.de, { k: ++G.n, m: f.m, c: f.c, pts: f.pts, genre: "histoire", recit: f.recit });
      else if (G.phase === "jeu") f.recit.n + 1 < RECITS[f.recit.h].n && !G.joueurs[f.c].parti ? etape(G, f.de, f.recit.h, f.recit.n + 1, f.c) : commencer(G, f.de);
    }
    if (f.avec != null && G.phase === "jeu" && !G.joueurs[f.de].parti && !G.joueurs[f.avec].parti) { if (oui) comploter(G, f.avec, f.de); else G.duos.push({ k: ++G.n, a: f.de, b: f.avec, c: f.c, m: f.m, pts: f.pts }); }
  }

  // Applique l'action d'un joueur. Rend false si elle n'est pas (ou plus) permise.
  function jouer(G, id, type, d, t) {
    const i = G.joueurs.findIndex(j => j.id === id), moi = G.joueurs[i]; d ??= {};
    if (!moi || moi.parti || G.phase === "fin" || G.pause) return false;
    const vise = G.joueurs.findIndex(j => j.id === d.joueur && !j.parti);
    const accuse = G.accus.some(a => a.vers === i && a.etat === "attente");
    if (type === "faite") {
      const m = G.main[i].find(x => x.k === d.k); if (!m || accuse) return false;
      const temoin = m.c ?? vise; if (temoin < 0 || temoin === i) return false;
      retirer(G, i, m.k); G.faites.push({ k: m.k, m: m.m, c: m.c, pts: m.pts, de: i, temoin, etat: "attente", ...(m.recit ? { recit: m.recit } : {}) }); if (!m.recit) remplacer(G, i, m); return true;
    }
    if (type === "duo") {
      if (accuse || !G.duos.some(x => x.k === d.k && (x.a === i || x.b === i))) return false;
      const x = rompre(G, d.k); G.faites.push({ k: x.k, m: x.m, c: x.c, pts: x.pts, de: x.a, avec: x.b, temoin: x.c, etat: "attente" }); return true;
    }
    if (type === "eclair") {
      const x = G.eclair; if (G.phase !== "jeu" || x?.etat !== "cours" || x.k !== d.k || t >= x.fin || vise < 0 || vise === i || G.faites.some(f => f.eclair === x.k && f.de === i && f.etat === "attente")) return false;
      G.faites.push({ k: ++G.n, m: x.m, c: null, pts: 3, de: i, temoin: vise, etat: "attente", eclair: x.k }); return true;
    }
    if (type === "voter") {
      const c = G.commune; if (c?.etat !== "vote" || d.k !== c.k || c.votes[i] || vise < 0 || vise === i) return false;
      c.votes[i] = { ok: !!d.ok, qui: vise }; if (tousVote(G)) depouiller(G, t); return true;
    }
    if (type === "confirmer") {
      const f = G.faites.find(x => x.k === d.k && x.temoin === i && x.etat === "attente"); if (!f) return false;
      valider(G, f, !!d.oui, t); return true;
    }
    if (type === "changer") {
      if (G.phase !== "jeu" || accuse || moi.change < 1) return false;
      const m = retirer(G, i, d.k); if (!m) return false;
      moi.change--; remplacer(G, i, m); return true;
    }
    if (type === "accuser") {
      if (G.phase !== "jeu" || vise < 0 || vise === i || moi.accus < 1) return false;
      if (G.accus.some(a => a.de === i && a.vers === vise && a.etat === "attente")) return false;
      moi.accus--; G.accus.push({ k: ++G.n, de: i, vers: vise, texte: String(d.texte ?? "").trim().slice(0, 100), etat: "attente" }); return true;
    }
    if (type === "repondre") {
      const a = G.accus.find(x => x.k === d.k && x.vers === i && x.etat === "attente"); if (!a) return false;
      if (d.mission) {
        const duo = G.duos.find(x => x.k === d.mission && (x.a === i || x.b === i)), m = duo ? rompre(G, duo.k) : retirer(G, i, d.mission); if (!m) return false;
        a.etat = "juste"; a.m = m.m; a.c = m.c; a.pts = m.pts; G.joueurs[a.de].pts += m.pts; G.joueurs[a.de].accus++;
        noter(G, t, "grillee", a.de, i, m.pts); if (duo) comploter(G, duo.a, duo.b); else remplacer(G, i, m);
      } else { a.etat = "faux"; G.joueurs[a.de].pts--; noter(G, t, "rate", a.de, i, -1); }
      return true;
    }
    return false;
  }

  // Fin du temps : plus de nouvelles missions, mais on peut encore valider et répondre.
  // Au bout de dix minutes, le classement s'affiche tout seul.
  function arreter(G, t) { if (G.phase !== "jeu") return false; G.phase = "verdict"; if (t != null) G.limite = t + DUREE_VERDICT; if (G.eclair?.etat === "cours" && !enVol(G)) finirEclair(G); if (G.commune?.etat === "cours") { G.commune.etat = "vote"; G.commune.fin = null; } return true; }
  // Classement : sans réponse du témoin, la mission est acceptée ; une accusation sans réponse ne compte pas.
  function conclure(G, t) {
    if (G.phase === "fin") return false; G.phase = "fin";
    if (G.commune?.etat === "vote") depouiller(G, t);
    for (const f of G.faites) if (f.etat === "attente") valider(G, f, true, t);
    for (const a of G.accus) if (a.etat === "attente") a.etat = "nulle";
    return true;
  }
  // Un titre de fin par joueur, tiré de ce qui s'est passé. Le plus rare d'abord, jamais deux fois le même.
  function titres(G) {
    const l = presents(G), n = (i, f) => G.faites.filter(x => x.etat === "oui" && f(x, i)).length, juste = i => G.accus.filter(a => a.de === i && a.etat === "juste").length, faux = i => G.accus.filter(a => a.de === i && a.etat === "faux").length, grille = i => G.accus.filter(a => a.vers === i && a.etat === "juste").length;
    const s = (n, un, pl) => n > 1 ? `${n} ${pl}` : un, r = {};
    for (const [nom, compte, dire, min] of [
      ["Traître parfait", i => (G.traitres ?? []).filter(x => x === i).length, () => "A saboté la mission commune sans se faire prendre", 1],
      ["Fin limier", juste, v => s(v, "Une mission démasquée", "missions démasquées"), 1],
      ["Plus rapide que l'éclair", i => n(i, (x, i) => x.eclair && x.de === i), v => s(v, "Une mission éclair gagnée", "missions éclair gagnées"), 1],
      ["Grand romancier", i => n(i, (x, i) => x.recit && x.de === i), v => `${v} étapes d'histoire réussies`, 2],
      ["Âme de complice", i => n(i, (x, i) => x.avec != null && (x.de === i || x.avec === i)), v => s(v, "Une mission à deux réussie", "missions à deux réussies"), 1],
      ["Insoupçonnable", i => grille(i) ? 0 : n(i, (x, i) => x.de === i || x.avec === i), v => `${v} missions réussies, jamais démasquées`, 2],
      ["Pris la main dans le sac", grille, v => s(v, "Une mission perdue", "missions perdues"), 1],
      ["Voit des espions partout", faux, v => s(v, "Une accusation à tort", "accusations à tort"), 1],
    ]) {
      const v = l.filter(i => !r[i]).map(i => [i, compte(i)]).filter(x => x[1] >= min).sort((a, b) => b[1] - a[1])[0]; if (v) r[v[0]] = [nom, dire(v[1])];
    }
    const RESTE = [["Couverture parfaite", "Personne n'a rien vu, rien entendu"], ["Agent dormant", "Attend encore le signal"], ["En mission top secrète", "Le dossier est classé"], ["Témoin silencieux", "En sait plus qu'il n'y paraît"]];
    l.filter(i => !r[i]).forEach((i, k) => { r[i] = RESTE[k % RESTE.length]; }); return Object.fromEntries(Object.entries(r).map(([i, x]) => [G.joueurs[i].id, x]));
  }
  // Un joueur s'en va : on remplace les missions qui le visaient et on accepte ce qu'il devait confirmer.
  function depart(G, id, t) {
    const i = G.joueurs.findIndex(j => j.id === id); if (i < 0 || G.joueurs[i].parti || G.phase === "fin") return false;
    G.joueurs[i].parti = true; noter(G, t, "parti", i);
    for (const f of G.faites) if (f.temoin === i && f.etat === "attente") valider(G, f, true, t);
    for (const a of G.accus) if (a.etat === "attente" && (a.vers === i || a.de === i)) { a.etat = "nulle"; if (a.vers === i) G.joueurs[a.de].accus++; }
    for (const j of presents(G)) for (const m of G.main[j].filter(x => x.c === i)) { retirer(G, j, m.k); remplacer(G, j, m); }
    for (const x of G.duos.filter(x => [x.a, x.b, x.c].includes(i))) { rompre(G, x.k); if (x.c === i) comploter(G, x.a, x.b); }
    if (G.options.complices && G.phase === "jeu") associer(G);
    const c = G.commune; if (c && c.etat !== "fini") { if (c.traitre === i) { c.etat = "fini"; c.resultat = null; } else if (c.etat === "vote" && tousVote(G)) depouiller(G, t); }
    return true;
  }

  /* ---------- Ce que chacun a le droit de lire ---------- */
  const id = (G, i) => G.joueurs[i].id;
  function vueCommune(G) {
    const c = G.commune; if (!c) return null; const v = { k: c.k, etat: c.etat, texte: ENSEMBLE[c.m]?.texte ?? "", fin: c.fin, votants: Object.keys(c.votes).map(i => id(G, i)) };
    if (c.etat === "fini" && c.resultat) Object.assign(v, { ok: c.resultat.ok, demasque: c.resultat.demasque, traitre: id(G, c.traitre), gains: Object.fromEntries(Object.entries(c.resultat.gains).map(([i, g]) => [id(G, i), g])) });
    return v;
  }
  function publique(G) {
    const enCours = G.phase === "verdict" ? G.joueurs.map((_, i) => i).filter(i => G.faites.some(f => f.temoin === i && f.etat === "attente") || G.accus.some(a => a.vers === i && a.etat === "attente") || G.commune?.etat === "vote" && !G.joueurs[i].parti && !G.commune.votes[i]).map(i => id(G, i)) : [];
    const v = {
      id: G.id, phase: G.phase, debut: G.debut, fin: G.fin, attend: enCours, pause: !!G.pause, commune: vueCommune(G), limite: G.phase === "verdict" ? G.limite ?? null : null,
      eclair: G.eclair ? { k: G.eclair.k, etat: G.eclair.etat, texte: fiche(G, G.eclair.m)?.texte ?? "", fin: G.eclair.fin, gagnant: G.eclair.gagnant == null ? null : id(G, G.eclair.gagnant) } : null,
      joueurs: G.joueurs.map((j, i) => ({ id: j.id, pseudo: j.pseudo, pts: j.pts, parti: !!j.parti, reussies: G.faites.filter(f => (f.de === i || f.avec === i) && f.etat === "oui").length })),
      journal: G.journal.slice(-12).map(l => ({ ...l, a: l.a == null ? null : id(G, l.a), b: l.b == null ? null : id(G, l.b) })),
    };
    if (G.phase === "fin") {
      const max = Math.max(...G.joueurs.filter(j => !j.parti).map(j => j.pts));
      v.gagnants = max > 0 ? G.joueurs.filter(j => !j.parti && j.pts === max).map(j => j.id) : [];
      v.bilan = Object.fromEntries(G.joueurs.map((j, i) => [j.id, [
        ...G.faites.filter(f => f.de === i || f.avec === i).map(f => ({ sort: f.etat === "oui" ? "reussie" : f.etat === "nulle" ? "tard" : "refusee", texte: texte(G, f), pts: f.pts, qui: id(G, f.temoin) })),
        ...G.accus.filter(a => a.vers === i && a.etat === "juste").map(a => ({ sort: "grillee", texte: texte(G, a), pts: a.pts, qui: id(G, a.de) })),
        ...[...G.main[i], ...G.duos.filter(x => x.a === i || x.b === i)].map(m => ({ sort: "main", texte: texte(G, m), pts: m.pts })),
      ]]));
      v.titres = titres(G);
      v.accus = G.accus.filter(a => a.etat === "faux").map(a => ({ de: id(G, a.de), vers: id(G, a.vers), texte: a.texte }));
    }
    return v;
  }
  function privee(G, qui) {
    const i = G.joueurs.findIndex(j => j.id === qui), j = G.joueurs[i];
    return {
      partie: G.id, accus: j.accus, change: j.change,
      main: G.main[i].map(m => ({ k: m.k, pts: m.pts, texte: texte(G, m), aide: fiche(G, m.m)?.aide ?? "", cible: m.c == null ? null : id(G, m.c), ...(m.recit ? { recit: { titre: RECITS[m.recit.h].titre, n: m.recit.n + 1, sur: RECITS[m.recit.h].n } } : {}) })),
      eclair: G.eclair?.etat === "cours" && G.faites.some(f => f.eclair === G.eclair.k && f.de === i && f.etat === "attente"),
      // Chaque complice n'a que sa moitié : quoi faire, ou à qui.
      duo: G.duos.filter(x => x.a === i || x.b === i).map(x => ({ k: x.k, pts: x.pts, complice: id(G, x.a === i ? x.b : x.a), ...(x.a === i ? { quoi: texte(G, { ...x, cache: true }) } : { qui: id(G, x.c) }) }))[0] ?? null,
      traitre: G.commune && G.commune.etat !== "fini" ? G.commune.traitre === i : null, monVote: !!G.commune?.votes[i],
      aConfirmer: G.faites.filter(f => f.temoin === i && f.etat === "attente").map(f => ({ k: f.k, de: id(G, f.de), ...(f.avec != null ? { avec: id(G, f.avec) } : {}), texte: texte(G, f) })),
      accuse: G.accus.filter(a => a.vers === i && a.etat === "attente").map(a => ({ k: a.k, de: id(G, a.de), texte: a.texte })),
      envois: [...G.faites.filter(f => f.de === i || f.avec === i).slice(-12).map(f => ({ k: f.k, type: "mission", texte: texte(G, f), pts: f.pts, qui: id(G, f.temoin), etat: f.etat })),
        ...G.accus.filter(a => a.de === i).slice(-6).map(a => ({ k: a.k, type: "accusation", texte: a.texte, pts: a.pts ?? 0, qui: id(G, a.vers), etat: a.etat }))].sort((a, b) => b.k - a.k),
    };
  }
  return { veiller, lancerEclair, lancerCommune, voterCommune, pauser, reprendre, creer, jouer, arreter, conclure, depart, publique, privee, texte, de, ACCUSATIONS, CHANGEMENTS };
})();
if (typeof module !== "undefined") module.exports = Moteur;
