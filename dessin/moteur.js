// Les règles de « Dessin en direct ». Aucune page ici : seulement des calculs, faits par le téléphone de l'hôte.
//   etat : ce que tout le monde (et la TV) peut lire. Le mot n'y est JAMAIS avant la fin du dessin.
//   arbitre : ce que seul l'hôte lit (le mot, les mots proposés et la réserve).
const Moteur = (() => {
  const CHOIX = 20000, REPONSE = 12000, RESULTAT = 9000, PUNITION = 10000;
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = hasard(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };

  // Chaque dessinateur choisit entre trois mots de thèmes différents. Les mots déjà vus passent en dernier.
  function reserve(niveau, vus, tours) {
    const themes = Object.entries(MOTS).map(([theme, [faciles, corses]]) => {
      const l = melanger(niveau === "facile" ? faciles : niveau === "corse" ? corses : [...faciles, ...corses]);
      return { theme, mots: [...l.filter(m => !vus.includes(m)), ...l.filter(m => vus.includes(m))] };
    }), trios = [];
    for (let i = 0; i < tours; i++) trios.push(melanger(themes).slice(0, 3).map(t => { const mot = t.mots.shift(); t.mots.push(mot); return { mot, theme: t.theme }; }));
    return trios;
  }
  function creer({ gens, tours, duree, niveau, vus = [], maintenant }) {
    gens = melanger(gens).map(({ id, pseudo }, i) => ({ id, pseudo, c: i % 10 }));
    const id = hasard(2 ** 32).toString(36), total = gens.length * tours;
    const e = { id, gens, total, duree: duree * 1000, tour: -1, points: Object.fromEntries(gens.map(g => [g.id, 0])) };
    const a = { id, trios: reserve(niveau, vus, total), mot: null };
    suivant(e, a, maintenant, gens.map(g => g.id)); return { etat: e, arbitre: a };
  }
  // presents : les joueurs encore là. Le tour d'un absent est sauté.
  function suivant(e, a, t, presents) {
    do e.tour++; while (e.tour < e.total && !presents.includes(e.gens[e.tour % e.gens.length].id));
    e.mot = e.theme = e.lettres = e.trouve = e.buzz = null; e.gain = 0; e.bloques = {}; a.mot = null;
    if (e.tour >= e.total) { e.phase = "fin"; e.dessinateur = null; e.fin = 0; return; }
    e.phase = "choix"; e.dessinateur = e.gens[e.tour % e.gens.length].id; e.fin = t + CHOIX;
  }
  function choisir(e, a, de, i, t) {
    const m = a.trios[e.tour]?.[i]; if (e.phase !== "choix" || de !== e.dessinateur || !m) return false;
    a.mot = m; e.phase = "dessin"; e.fin = t + e.duree; e.indices = 0;
  }
  // Le mot vaut 3 points au début, puis 2, puis 1. Pendant une réponse, le temps est arrêté.
  const reste = (e, t) => Math.max(0, e.phase === "buzz" ? e.reste : e.fin - t);
  const valeur = (e, t) => 1 + Math.min(2, Math.floor(reste(e, t) / e.duree * 3));
  // À mi-temps, la TV donne le thème ; au dernier quart, le nombre de lettres.
  function indices(e, a, t) {
    if (e.phase !== "dessin" || !a.mot) return false; const r = reste(e, t) / e.duree, n = r <= .25 ? 2 : r <= .5 ? 1 : 0;
    if (n <= e.indices) return false;
    e.indices = n; e.theme = a.mot.theme; if (n === 2) e.lettres = a.mot.mot.replace(/[\p{L}\d]/gu, "_");
  }
  const peutBuzzer = (e, id, t) => e.phase === "dessin" && id !== e.dessinateur && e.points[id] !== undefined && !(e.bloques[id] > t) && e.fin > t;
  function buzzer(e, id, t) {
    if (!peutBuzzer(e, id, t)) return false;
    e.reste = reste(e, t); e.phase = "buzz"; e.buzz = id; e.fin = t + (e.reponse ?? REPONSE); // « reponse » : partie d'essai, le temps d'écrire
  }
  function juger(e, a, de, bon, t) {
    if (e.phase !== "buzz" || de !== e.dessinateur && de !== "temps") return false;
    if (bon) { e.gain = valeur(e, t); e.trouve = e.buzz; e.points[e.buzz] += e.gain; e.points[e.dessinateur] += e.gain; return reveler(e, a, t); }
    e.bloques = { ...e.bloques, [e.buzz]: t + PUNITION }; e.rate = { id: e.buzz, n: (e.rate?.n ?? 0) + 1 };
    e.phase = "dessin"; e.fin = t + e.reste; e.buzz = null;
  }
  function reveler(e, a, t) { e.phase = "resultat"; e.mot = a.mot?.mot ?? null; e.theme = a.mot?.theme ?? null; e.buzz = null; e.fin = t + RESULTAT; if (e.mot) e.faits = [...(e.faits ?? []), { tour: e.tour, mot: e.mot, de: e.dessinateur }]; } // « faits » : la légende de la galerie finale
  // Le minuteur de la phase est arrivé au bout.
  function sonner(e, a, t, presents) {
    if (e.phase === "fin" || e.fin > t) return false;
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
  const classement = e => [...e.gens].sort((x, y) => e.points[y.id] - e.points[x.id]);
  const gagnants = e => { const m = Math.max(...Object.values(e.points)); return m ? e.gens.filter(g => e.points[g.id] === m).map(g => g.id) : []; };
  return { hasard, creer, suivant, choisir, reste, valeur, indices, peutBuzzer, buzzer, juger, reveler, sonner, absents, classement, gagnants };
})();
