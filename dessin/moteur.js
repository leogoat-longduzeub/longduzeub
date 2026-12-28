// Les règles de « Dessin en direct ». Aucune page ici : seulement des calculs, faits par le téléphone de l'hôte.
//   etat : ce que tout le monde (et la TV) peut lire. Le mot n'y est JAMAIS avant la fin du dessin.
// Défis (e.defi, textes dans Toile.DEFIS) : un dessin sur deux, un point de plus. « duo » : deux dessinateurs, chacun sa moitié de feuille (e.second a la droite).
// Réponses écrites (e.ecrit) : le bon mot est reconnu tout seul, sinon le dessinateur tranche.
// Pause : e.pause garde l'heure de l'arrêt ; à la reprise, les heures de l'état sont décalées d'autant.
//   arbitre : ce que seul l'hôte lit (le mot, les mots proposés et la réserve).
const Moteur = (() => {
  const CHOIX = 20000, REPONSE = 12000, RESULTAT = 9000, PUNITION = 10000, ECRIRE = 20000, TRANCHER = 12000;
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = hasard(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };

  // Chaque dessinateur choisit entre trois mots de thèmes différents. Les mots déjà vus passent en dernier.
  // maison : vos propres mots, un par trio tant qu'il en reste.
  function reserve(niveau, vus, tours, maison) {
    const notres = melanger(maison).sort((a, b) => vus.includes(a) - vus.includes(b));
    const themes = Object.entries(MOTS).map(([theme, [faciles, corses]]) => {
      const l = melanger(niveau === "facile" ? faciles : niveau === "corse" ? corses : [...faciles, ...corses]);
      return { theme, mots: [...l.filter(m => !vus.includes(m)), ...l.filter(m => vus.includes(m))] };
    }), trios = [];
    for (let i = 0; i < tours; i++) trios.push(melanger(themes).slice(0, 3).map(t => { const mot = t.mots.shift(); t.mots.push(mot); return { mot, theme: t.theme }; }));
    for (const t of trios) { const mot = notres.shift(); if (!mot) break; t[hasard(3)] = { mot, theme: "Vos mots" }; }
    return trios;
  }
  function creer({ gens, tours, duree, niveau, vus = [], maison = [], defis = false, ecrit = false, maintenant }) {
    gens = melanger(gens).map(({ id, pseudo }, i) => ({ id, pseudo, c: i % 10 }));
    const id = hasard(2 ** 32).toString(36), total = gens.length * tours;
    const e = { id, gens, total, duree: duree * 1000, ecrit, tour: -1, points: Object.fromEntries(gens.map(g => [g.id, 0])) };
    const n = gens.length, sac = melanger(["yeux", "trait", "main", "couleur", ...(n > 3 ? ["duo"] : [])]);
    const a = { id, trios: reserve(niveau, vus, total, maison), mot: null, defis: Array.from({ length: total }, (_, i) => { if (!defis || (i + Math.floor(i / n)) % 2 === 0) return null; const d = sac.shift(); sac.push(d); return d; }) };
    suivant(e, a, maintenant, gens.map(g => g.id)); return { etat: e, arbitre: a };
  }
  // presents : les joueurs encore là. Le tour d'un absent est sauté.
  function suivant(e, a, t, presents) {
    do e.tour++; while (e.tour < e.total && !presents.includes(e.gens[e.tour % e.gens.length].id));
    e.mot = e.theme = e.lettres = e.trouve = e.buzz = e.defi = e.second = e.texte = null; e.gain = 0; e.bloques = {}; a.mot = null;
    if (e.tour >= e.total) { e.phase = "fin"; e.dessinateur = null; e.fin = 0; return; }
    e.phase = "choix"; e.dessinateur = e.gens[e.tour % e.gens.length].id; e.fin = t + CHOIX;
    e.defi = a.defis[e.tour] ?? null; const n = e.gens.length;
    if (e.defi === "couleur") e.teinte = [0, 2, 3, 5, 6, 7, 8, 9][hasard(8)];
    if (e.defi === "duo") { const autres = e.gens.map((_, i) => e.gens[(e.tour + Math.ceil(n / 2) + i) % n].id).filter(i => i !== e.dessinateur && presents.includes(i)); if (autres.length > 2) e.second = autres[0]; else e.defi = null; }
  }
  function choisir(e, a, de, i, t) {
    const m = a.trios[e.tour]?.[i]; if (e.phase !== "choix" || de !== e.dessinateur || !m) return false;
    a.mot = m; e.phase = "dessin"; e.fin = t + e.duree; e.indices = 0;
  }
  // Le mot vaut 3 points au début, puis 2, puis 1. Pendant une réponse, le temps est arrêté.
  const reste = (e, t) => Math.max(0, e.phase === "buzz" ? e.reste : e.fin - t);
  const valeur = (e, t) => 1 + (e.defi ? 1 : 0) + Math.min(2, Math.floor(reste(e, t) / e.duree * 3));
  // À mi-temps, la TV donne le thème ; au dernier quart, le nombre de lettres.
  function indices(e, a, t) {
    if (e.phase !== "dessin" || !a.mot) return false; const r = reste(e, t) / e.duree, n = r <= .25 ? 2 : r <= .5 ? 1 : 0;
    if (n <= e.indices) return false;
    e.indices = n; e.theme = a.mot.theme; if (n === 2) e.lettres = a.mot.mot.replace(/[\p{L}\d]/gu, "_");
  }
  const peutBuzzer = (e, id, t) => e.phase === "dessin" && !e.pause && id !== e.dessinateur && id !== e.second && e.points[id] !== undefined && !(e.bloques[id] > t) && e.fin > t;
  function buzzer(e, id, t) {
    if (!peutBuzzer(e, id, t)) return false;
    e.reste = reste(e, t); e.phase = "buzz"; e.buzz = id; e.texte = null; e.attente = e.ecrit ? ECRIRE : REPONSE; e.fin = t + e.attente;
  }
  // Deux réponses qui se valent : sans accents, sans article, au pluriel ou non, à une faute près pour les mots longs.
  const net = t => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^\s*(les|le|la|l'|l’|des|une|un|du)\s*(?=\S{3})/, (m, a) => /['’]$/.test(a) || /\s$/.test(m) ? "" : m).replace(/[^a-z0-9]/g, "").replace(/[sx]$/, "");
  function ecart(a, b) { let l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; } return l.at(-1); }
  const pareil = (a, b) => { a = net(a); b = net(b); return !!a && ecart(a, b) <= (b.length > 5 ? 1 : 0); };
  function repondre(e, a, de, texte, t) {
    texte = String(texte ?? "").trim().slice(0, 40); if (e.phase !== "buzz" || !e.ecrit || de !== e.buzz || e.texte || !texte) return false;
    e.texte = texte; if (pareil(texte, a.mot?.mot ?? "")) return juger(e, a, "temps", true, t);
    e.attente = TRANCHER; e.fin = t + TRANCHER;
  }
  function juger(e, a, de, bon, t) {
    if (e.phase !== "buzz" || de !== e.dessinateur && de !== "temps") return false;
    if (bon) { e.gain = valeur(e, t); e.trouve = e.buzz; e.points[e.buzz] += e.gain; e.points[e.dessinateur] += e.gain; if (e.second) e.points[e.second] += e.gain; return reveler(e, a, t); }
    e.bloques = { ...e.bloques, [e.buzz]: t + PUNITION }; e.rate = { id: e.buzz, n: (e.rate?.n ?? 0) + 1, texte: e.texte };
    e.phase = "dessin"; e.fin = t + e.reste; e.buzz = null;
  }
  function reveler(e, a, t) { e.phase = "resultat"; e.mot = a.mot?.mot ?? null; e.theme = a.mot?.theme ?? null; e.buzz = null; e.fin = t + RESULTAT; if (e.mot) e.faits = [...(e.faits ?? []), { tour: e.tour, mot: e.mot, de: e.dessinateur, second: e.second }]; } // « faits » : la légende de la galerie finale
  // Le minuteur de la phase est arrivé au bout.
  function sonner(e, a, t, presents) {
    if (e.phase === "fin" || e.pause || e.fin > t) return false;
    if (e.phase === "choix") return choisir(e, a, e.dessinateur, hasard(3), t);
    if (e.phase === "buzz") return juger(e, a, "temps", false, t);
    if (e.phase === "dessin") return reveler(e, a, t);
    suivant(e, a, t, presents);
  }
  // Quelqu'un est parti : on n'attend ni son dessin ni sa réponse.
  function absents(e, a, t, presents) {
    if (e.phase === "fin") return false;
    if (presents.length < 2) { e.tour = e.total; suivant(e, a, t, presents); return; }
    if (e.phase !== "resultat" && !presents.includes(e.dessinateur)) return suivant(e, a, t, presents);
    if (e.phase === "buzz" && !presents.includes(e.buzz)) return juger(e, a, "temps", false, t);
    return false;
  }
  function finir(e, a, t) { if (e.phase === "fin") return false; e.tour = e.total; suivant(e, a, t, []); }
  function reprendre(e, t) { if (!e.pause) return false; const d = t - e.pause; delete e.pause; e.fin += d; for (const k in e.bloques) e.bloques[k] += d; }
  const classement = e => [...e.gens].sort((x, y) => e.points[y.id] - e.points[x.id]);
  const gagnants = e => { const m = Math.max(...Object.values(e.points)); return m ? e.gens.filter(g => e.points[g.id] === m).map(g => g.id) : []; };
  return { hasard, creer, suivant, finir, reprendre, repondre, pareil, choisir, reste, valeur, indices, peutBuzzer, buzzer, juger, reveler, sonner, absents, classement, gagnants };
})();
