// Les bots du « Plus proche gagne » (voir commun/essai.js) : ils visent autour de la bonne réponse, plus ou moins bien.
Essai.robots(b => e => {
  if (e.pause || e.phase !== "question" || e.faits.includes(b.moi)) return;
  b.une([e.id, e.tour].join(), 6000, 26000, () => {
    if (e.q.sur === b.moi) return b.L.envoyer("hote", "reponse", { tour: e.tour, valeur: Moteur.arrondir(e.q.min + Math.random() * (e.q.max - e.q.min) * .6, e.q.pas) });
    const bonne = Object.values(QUESTIONS).flat().find(q => q[0] === e.q.texte)?.[1] ?? (e.q.min + e.q.max) / 2, large = e.q.max - e.q.min;
    const v = Math.random() < .08 ? bonne : bonne + (Math.random() + Math.random() - 1) * large * (.25 + b.n % 3 * .12);
    b.L.envoyer("hote", "reponse", { tour: e.tour, valeur: Moteur.arrondir(Math.max(e.q.min, Math.min(e.q.max, v)), e.q.pas), sur: Math.random() < .3 });
  });
});
