// Les bots des « Mini-jeux en rafale » (voir commun/essai.js) : un résultat plausible pour chaque mini-jeu, et leur avancement sur la TV.
// Le tournoi (tournoi/bots.js) se sert aussi de botRafale.
const botRafale = b => {
  const entre = (x, y) => x + Math.random() * (y - x), force = b.n % 4 * .06; // certains bots sont un peu meilleurs
  // Renvoie { score, x, t : quand il a fini (ms), p : son avancement au moment t }
  const JOUER = {
    feu: d => Math.random() < .08 ? { score: Moteur.RATE, x: 0, t: d.vert - 300 } : (r => ({ score: r, x: r, t: d.vert + r }))(Math.round(entre(260, 620) * (1 - force))),
    martele: d => { const n = Math.round(entre(34, 62) * (1 + force)); return { score: -n, x: n, t: d.temps, p: k => Math.round(n * k) }; },
    suite: d => { const t = Math.round(entre(2500, 6500)), k = Math.random() < .55 ? d.suite.length : b.hasard(d.suite.length); return { score: (d.suite.length - k) * 1e5 + t, x: k, t: Infos.vue("suite", d) + t }; },
    troupeau: d => { const t = Math.round(entre(2000, 6000)), x = Math.max(1, d.combien + b.pris([0, 0, 1, -1, 2, -2])); return { score: Math.abs(x - d.combien) * 1e5 + t, x, t: d.voir + t }; },
    chrono: d => { const x = Math.round(d.cible + entre(-1300, 1300)); return { score: Math.abs(x - d.cible), x, t: x }; },
    couleurs: d => { const t = Math.round(entre(9000, 17000) * (1 - force)); return { score: t, x: d.mots.length, t, p: k => Math.floor(k * d.mots.length) / d.mots.length }; },
    intrus: d => { const x = b.pris([1, 2, 2, 3, 3]); return { score: (d.grilles.length - x) * 1e5 + Math.round(entre(3000, 9000)), x, t: d.pas * d.grilles.length - 200 }; },
    ordre: () => { const t = Math.round(entre(13000, 22000) * (1 - force)); return { score: t, x: 16, t, p: k => Math.floor(k * 16) / 16 }; },
    vide: d => { if (Math.random() < .15) return { score: Moteur.RATE, x: 0, t: d.temps }; const m = Math.round(entre(20, 260)) / 10; return { score: m, x: Math.round((1 - m / 100) * 1000) / 1000, t: d.temps * Math.pow(1 - m / 100, 1 / d.force) }; },
    taupe: d => { const t = Math.round(entre(9000, 14500) * (1 - force)), n = d.cases.length; return { score: t, x: n, t, p: k => Math.floor(k * n) / n }; },
    calcul: d => { const t = Math.round(entre(14000, 28000) * (1 - force)), n = d.sommes.length; return { score: t, x: n, t, p: k => Math.floor(k * n) / n }; },
    fleches: d => { const t = Math.round(entre(11000, 18000) * (1 - force)), n = d.fleches.length; return { score: t, x: n, t, p: k => Math.floor(k * n) / n }; },
    cible: d => ({ score: Math.round(entre(20, 130)) / 10, x: 3, t: Math.round(entre(4500, 8500)), p: k => Math.floor(k * 3) / 3 }),
    secouer: d => { const n = Math.round(entre(24, 46) * (1 + force)); return { score: -n, x: n, t: d.temps, p: k => Math.round(n * k) }; },
    equilibre: d => { const t = Math.random() < .5 ? d.temps : Math.round(entre(4000, 11500)); return { score: t >= d.temps ? Math.round(entre(200, 500)) : 1e5 - t, x: t, t: Math.min(t, d.temps - 50), p: k => k * t / d.temps }; },
  };
  return JOUER;
};
Essai.robots(b => {
  const JOUER = botRafale(b);
  return e => {
    if (e.phase === "pari" && !e.duel.includes(b.moi)) b.une([e.id, "pari"].join(), 1200, 6000, () => { const sur = b.pris(e.duel); b.L.envoyer("tv", "pari", { sur }); b.L.envoyer("hote", "pari", { id: e.id, sur }); });
    if (e.phase !== "jeu" || !e.gens.some(g => g.id === b.moi)) return;
    b.une([e.id, e.n].join(), 0, 1, () => {
      const r = JOUER[e.jeu](e.d), debut = Math.max(0, e.t0 - b.L.maintenant());
      if (r.p) for (let k = 1; k < 20; k++) b.une([e.id, e.n, "p", k].join(), debut + r.t * k / 20, debut + r.t * k / 20 + 1, () => b.L.vif("tv", "p", { n: e.n, p: r.p(k / 20) }));
      b.une([e.id, e.n, "fin"].join(), debut + r.t, debut + r.t + 1, () => { b.L.vif("tv", "p", { n: e.n, ...(r.p && { p: r.p(1) }), ...(e.jeu === "vide" && { x: r.x }), f: 1 }); b.L.envoyer("hote", "resultat", { id: e.id, n: e.n, score: r.score, x: r.x }); });
    });
  };
});
