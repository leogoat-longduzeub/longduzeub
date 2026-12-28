// Les bots de « Sur la même longueur d'onde » (voir commun/essai.js) : ils donnent un indice tout prêt, visent à peu près juste et parient.
// Un bot ne comprend pas un indice écrit : il regarde la vraie cible et se trompe exprès, plus ou moins.
Essai.robots(b => (e, prive) => {
  const cle = [e.id, e.n].join(), ici = () => b.s.etat.id === e.id && b.s.etat.n === e.n, presents = b.s.joueurs.map(j => j.id);
  if (e.phase === "indice" && e.guide === b.moi && prive?.n === e.n) b.une(cle + "indice", 2500, 4500, () => {
    const t = Object.values(THEMES).flat().find(t => t.gauche === e.theme.gauche && t.droite === e.theme.droite);
    return ici() && b.s.agir("indice", { n: e.n, texte: t?.idees[prive.cible < 33 ? 0 : prive.cible < 67 ? 1 : 2] ?? "" });
  });
  if (e.phase === "vise" && Moteur.viseurs(e, presents).includes(b.moi)) {
    const v = () => Math.min(100, Math.max(0, Essai.salle.canaux.arbitre.data.cible + (b.hasard(41) - 20) * (b.hasard(3) ? .6 : 1.4)));
    if (e.mode !== "solo") b.une(cle + "essaie", 1500, 5000, () => ici() && !b.s.etat.faits.includes(b.moi) && b.s.agir("viser", { n: e.n, v: v(), ok: false }));
    b.une(cle + "vise", 6000, 11000, () => ici() && b.s.agir("viser", { n: e.n, v: v(), ok: true }));
  }
  if (e.phase === "pari" && Moteur.parieurs(e, presents).includes(b.moi)) b.une(cle + "pari", 2000, 5000, () => ici() && b.s.agir("parier", { n: e.n, cote: b.hasard(2) ? "g" : "d" }));
  if (e.phase === "revele" && e.guide === b.moi) b.une(cle + "suite", 9000, 11000, () => ici() && b.s.agir("suite", { n: e.n }));
});
