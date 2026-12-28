// Les bots de « Tueur » (voir commun/essai.js) : ils tentent leur contrat de temps en temps et répondent quand on les touche.
Essai.robots(b => {
  const lire = () => b.s.canaux["j-" + b.moi]; let n = 0;
  function chasser() { b.une("chasse" + n++, 45000, 110000, () => { chasser(); const p = lire(); if (b.s.etat.phase === "jeu" && p?.contrat && !p.coup) return b.s.agir("toucher", { k: p.contrat.k }); }); }
  chasser();
  return () => {
    const v = lire(), l = b.s.etat.joueurs?.filter(j => !j.mort) ?? [];
    for (const c of v?.jury ?? []) if (c.vote == null) b.une("jury" + c.k, 3000, 8000, () => b.s.agir("juger", { k: c.k, oui: Math.random() < .6 }));
    if (v?.fantome && !v.pari && l.length > 2) b.une("pari" + b.s.etat.id, 5000, 15000, () => b.s.agir("parier", { joueur: b.pris(l).id }));
    const t = lire()?.touche; if (t) b.une("touche" + t.k, 3000, 8000, () => b.s.agir("repondre", { k: t.k, oui: Math.random() < .75 }));
  };
});
