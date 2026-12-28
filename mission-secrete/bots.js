// Les bots de « Mission secrète » (voir commun/essai.js) : ils confirment, tentent leurs missions et accusent de temps en temps.
Essai.robots(b => {
  const lire = () => b.s.canaux["j-" + b.moi], etat = () => b.s.etat, autres = () => etat().joueurs.filter(j => j.id !== b.moi && !j.parti).map(j => j.id); let n = 0;
  const DOUTES = ["Tu essaies de me faire dire un mot", "Tu voulais que je te serve à boire", "Tu parles bizarrement depuis tout à l'heure", "Tu cherches à me faire lever de ma chaise"];
  function vivre() {
    b.une("mission" + n++, 25000, 70000, () => {
      vivre(); const p = lire(); if (etat().phase !== "jeu" || !p?.main.length || p.accuse.length) return;
      const m = b.pris(p.main); return b.s.agir("faite", { k: m.k, joueur: m.cible ?? b.pris(autres()) });
    });
  }
  function douter() { b.une("doute" + n++, 80000, 240000, () => { douter(); if (etat().phase === "jeu" && lire()?.accus > 0) return b.s.agir("accuser", { joueur: b.pris(autres()), texte: b.pris(DOUTES) }); }); }
  vivre(); douter();
  return () => {
    const p = lire(); if (!p || etat().phase === "fin") return;
    for (const f of p.aConfirmer) b.une("oui" + f.k, 3000, 8000, () => b.s.agir("confirmer", { k: f.k, oui: Math.random() < .85 }));
    for (const a of p.accuse) b.une("accuse" + a.k, 4000, 9000, () => { const l = lire().main; return b.s.agir("repondre", { k: a.k, mission: l.length && Math.random() < .45 ? b.pris(l).k : null }); });
  };
});
