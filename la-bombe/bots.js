// Les bots de « La bombe » (voir commun/essai.js) : ils allument, répondent en silence, passent la bombe et râlent parfois.
Essai.robots(b => e => {
  const cle = [e.id, e.n].join();
  if (e.phase === "pret" && e.porteur === b.moi) b.une(cle + "pret", 2500, 4000, () => b.s.agir("allumer", { n: e.n }));
  if (e.phase !== "meche") return;
  if (e.porteur === b.moi) b.une(cle + "passe", 1500, 5500, () => { const l = Moteur.cibles(b.s.etat); return b.s.etat.n === e.n && l.length && b.s.agir("passer", { n: e.n, a: b.pris(l) }); });
  else if (Moteur.refusable(e) && e.passe.de !== b.moi) {
    // Quand quelqu'un refuse une réponse, les bots le suivent deux fois sur trois.
    if (e.contre.length && b.hasard(3)) b.une(cle + "suit", 300, 1200, () => b.s.agir("contester", { n: e.n }));
    else if (!b.hasard(25)) b.une(cle + "non", 800, 2000, () => b.s.agir("contester", { n: e.n }));
  }
});
