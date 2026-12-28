// Les bots du « Bon ordre » (voir commun/essai.js) : ils partent du bon ordre et se trompent un peu.
Essai.robots(b => e => {
  if (e.phase !== "classer" || e.faits.includes(b.moi)) return;
  const debut = Math.max(0, e.debut - b.L.maintenant());
  b.une([e.id, e.numero].join(), debut + 6000, debut + e.duree * 700, () => {
    const l = Object.values(LISTES).flat().find(x => x.sujet === e.sujet && x.q === e.q)?.l ?? [], valeur = i => l.find(x => x[0] === e.noms[i])?.[1] ?? 0;
    const ordre = e.noms.map((_, i) => i).sort((x, y) => valeur(x) - valeur(y));
    for (let k = b.hasard(4); k > 0; k--) { const i = b.hasard(4); [ordre[i], ordre[i + 1]] = [ordre[i + 1], ordre[i]]; }
    b.L.envoyer("hote", "copie", { id: e.id, numero: e.numero, ordre });
  });
});
