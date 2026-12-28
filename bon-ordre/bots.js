// Les bots du « Bon ordre » (voir commun/essai.js) : ils partent du bon ordre et se trompent un peu.
Essai.robots(b => e => {
  if (e.phase !== "classer" || e.pause) return;
  if (e.equipe) { // le bot déplace sa carte une fois, puis valide ; il revalide quand la file change
    const x = e.tenues.findIndex(t => t.includes(b.moi)), l = Object.values(LISTES).flat().find(l => l.sujet === e.sujet && l.q === e.q)?.l ?? [], vraie = n => l.find(y => y[0] === n)?.[1] ?? 0;
    if (x >= 0) b.une([e.id, e.numero, "place"].join(), 3000, 12000, () => b.L.envoyer("hote", "place", { id: e.id, numero: e.numero, x, vers: e.noms.filter(n => vraie(n) < vraie(e.noms[x])).length }));
    if (!e.faits.includes(b.moi)) b.une([e.id, e.numero, e.ligne].join(), 13000, 16000, () => b.L.envoyer("hote", "accord", { id: e.id, numero: e.numero, oui: true }));
    return;
  }
  if (e.faits.includes(b.moi)) return;
  const debut = Math.max(0, e.debut - b.L.maintenant());
  b.une([e.id, e.numero].join(), debut + 6000, debut + e.duree * 700, () => {
    const l = Object.values(LISTES).flat().find(x => x.sujet === e.sujet && x.q === e.q)?.l ?? [], valeur = i => l.find(x => x[0] === e.noms[i])?.[1] ?? 0;
    const ordre = e.noms.map((_, i) => i).sort((x, y) => valeur(x) - valeur(y));
    for (let k = e.visages ? 12 : b.hasard(4); k > 0; k--) { const i = b.hasard(ordre.length - 1); [ordre[i], ordre[i + 1]] = [ordre[i + 1], ordre[i]]; }
    b.L.envoyer("hote", "copie", { id: e.id, numero: e.numero, ordre });
  });
});
