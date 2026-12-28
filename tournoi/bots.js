// Les bots du tournoi (voir commun/essai.js) : ils se disent prêts, parient, et jouent comme ceux de la rafale.
Essai.robots(b => {
  const JOUER = botRafale(b);
  return e => {
    const joue = Tournoi.dansMatch(e, b.moi), a = (type, data) => { b.L.envoyer("tv", type, data); b.L.envoyer("hote", type, data); };
    if (e.phase === "affiche") b.une([e.id, e.n].join(), 1200, 4500, () => joue ? a("pret", { n: e.n }) : a("pari", { n: e.n, sur: b.pris(["a", "b"]) }));
    if (e.phase !== "jeu" || e.pause || !joue) return;
    b.une([e.id, e.n].join(), 0, 1, () => {
      const r = JOUER[e.jeu](e.d), debut = Math.max(0, e.t0 - b.L.maintenant()), k0 = [e.id, e.n];
      if (r.p) for (let k = 1; k < 20; k++) b.une([...k0, "p", k].join(), debut + r.t * k / 20, debut + r.t * k / 20 + 1, () => b.L.vif("tv", "p", { n: e.n, p: r.p(k / 20) }));
      b.une([...k0, "fin"].join(), debut + r.t, debut + r.t + 1, () => { b.L.vif("tv", "p", { n: e.n, ...(r.p && { p: r.p(1) }), ...(e.jeu === "vide" && { x: r.x }), f: 1 }); b.L.envoyer("hote", "resultat", { id: e.id, n: e.n, score: r.score, x: r.x }); });
    });
  };
});
