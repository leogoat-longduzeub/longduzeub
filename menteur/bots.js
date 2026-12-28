// Les bots du « Menteur » (voir commun/essai.js) : ils écrivent leur histoire, puisqu'ils ne parlent pas.
Essai.robots(b => (e, prive) => {
  if (e.phase === "choix" && e.menteur === b.moi && prive?.id === e.id && prive.tour === e.tour)
    b.une(["choix", e.id, e.tour].join(), 2000, 4500, () => b.s.agir("pret", { tour: e.tour, bluff: Math.random() < .5, reponse: prive.idee }));
  if (e.phase === "recit" && e.menteur !== b.moi && !e.faits.includes(b.moi))
    b.une(["vote", e.id, e.tour].join(), 4000, 11000, () => b.s.agir("vote", { tour: e.tour, bluff: Math.random() < .5 }));
});
