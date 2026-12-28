// Les bots de « Qui de nous ? » (voir commun/essai.js) : ils se mettent souvent d'accord, pour qu'il y ait un désigné.
Essai.robots(b => e => {
  if (e.phase !== "vote" || e.faits.includes(b.moi)) return;
  b.une(["vote", e.id, e.tour].join(), 1500, 6000, () => {
    const somme = [...e.question].reduce((t, c) => t + c.charCodeAt(0), 0), vise = e.gens[somme % e.gens.length].id;
    return b.s.agir("vote", { tour: e.tour, pour: Math.random() < (e.accuse ? .4 : .55) ? vise : b.pris(e.gens).id, voix: b.moi === vise ? 2 + Math.floor(Math.random() * 2) : 1 });
  });
});
