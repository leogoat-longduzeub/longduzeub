// Les bots d'« Undercover » (voir commun/essai.js) : ils donnent un indice sur leur mot, votent, devinent et se vengent.
{
const INDICES = {
  "À table": "Miam|Ça se mange|À partager|Au restaurant|Chez mamie|Calories|Bon appétit|En vacances|Dans le frigo|J'en reprends",
  "Animaux": "Poils|Au zoo|Sauvage|Ça court|Il fait du bruit|Pattes|Documentaire|Mignon|Il mange tout|Dehors",
  "Tous les jours": "Le matin|À la maison|Souvent|Pratique|Dans mon sac|On l'oublie|Ça s'use|Pas cher|Utile|Chaque jour",
  "Lieux": "On y va|Touristes|En voiture|Du monde|Photos|Calme|Le week-end|Grand|Loin|Billet",
  "Écrans et stars": "Célèbre|Écran|Fans|À la télé|Culte|Des millions|Suite|Générique|Internet|Série",
  "Sports et loisirs": "Transpiration|Équipe|Le dimanche|Champion|Règles|Entraînement|Chaussures|On gagne|Amis|Dehors",
  "Gens et métiers": "Costume|Patience|Sérieux|Études|Uniforme|On l'appelle|Horaires|Famille|Confiance|Salaire",
  "Soirée et vie": "Amis|Tard|Souvenirs|Musique|Fatigue|Grande occasion|Photos|Rires|Émotion|Budget",
  "Nature et sciences": "Dehors|Naturel|Planète|Froid|Chaud|École|Grand|Météo|Beau|Danger",
  "Marques et style": "Cher|Logo|Magasin|À la mode|Pub|Mode|Confort|Vitrine|Cadeau|Classe",
  "Maison et bricolage": "Outil|Dans la maison|Samedi matin|Bruit|Lourd|Notice|Cuisine|Rangement|Mur|Pratique",
  "Actions et idées": "Difficile|Tous les jours|Dans la tête|Courage|On hésite|Ensemble|Vite|Sentiment|Conseil|Envie",
}, FLOUS = "Classique|On connaît tous|Ça dépend|J'aime bien|Souvenir d'enfance|Pratique|Pas toujours|Sympa|Ça existe depuis longtemps|Couleur".split("|"), MIMES = "👀 🎉|🏃 💨|😋 👍|🤲 ✨|🙃 👇|💪 🔥|😴 🌙|👃 😬".split("|");
const paires = Object.entries(MOTS).flatMap(([theme, l]) => l.map(p => [theme, p]));
Essai.robots(b => {
  const dits = new Set();
  // Le thème du mot, ou parfois sa fin : de quoi repérer un mot différent.
  function indice(e, p) {
    if (e.mime === b.moi) return b.pris(MIMES);
    const theme = p.mot && paires.find(([, x]) => x.includes(p.mot))?.[0], deja = [...dits, ...e.indices.map(i => i.texte)];
    if (theme && Math.random() < .3 && p.mot.length > 4) { const t = `Finit par « ${p.mot.slice(-2).toLowerCase()} »`; if (!deja.includes(t)) return t; }
    const l = (theme ? INDICES[theme]?.split("|") ?? FLOUS : FLOUS).filter(x => !deja.includes(x)); return l.length ? b.pris(l) : b.pris(FLOUS);
  }
  return () => {
    const e = b.s.etat.partie, p = b.s.prive; if (!e || p?.numero !== e.numero) return;
    const repere = [e.numero, e.phase, e.tour, e.sortis.length, e.bilan?.second ? 1 : 0].join("."), agir = (type, data) => b.s.agir(type, { type, ...data, repere });
    const camps = Essai.salle.canaux.arbitre?.data.secrets ?? {}, vivant = e.vivants.includes(b.moi), dernier = e.sortis.at(-1)?.id === b.moi;
    if (e.phase === "distribution" && !e.vus.includes(b.moi)) b.une(repere, 1000, 4000, () => agir("vu"));
    if (e.phase === "indices" && vivant) {
      const parle = id => e.indices.some(i => i.tour === e.tour && i.id === id), rang = e.ordre.indexOf(b.moi);
      if (!parle(b.moi) && e.ordre.slice(0, rang).every(parle)) b.une(repere, 1800, 4000, () => { const texte = indice(e, p); dits.add(texte); return agir("indice", { texte }); });
    }
    if (e.phase === "vote" && e.votants.includes(b.moi) && !e.ontVote.includes(b.moi)) b.une(repere, 4000, 11000, () => {
      const l = (e.candidats.length ? e.candidats : e.vivants).filter(id => id !== b.moi), louches = l.filter(id => camps[id] && (camps[id].camp === "civil") !== (camps[b.moi]?.camp === "civil"));
      return agir("vote", { cible: louches.length && Math.random() < .35 ? b.pris(louches) : b.pris(l) }); // un peu de flair, sans trop
    });
    if (e.phase === "juge" && vivant && p.pouvoir === "juge") b.une(repere, 3000, 6000, () => agir("trancher", { cible: b.pris(e.candidats) }));
    if (e.phase === "blanc" && dernier) b.une(repere, 4000, 8000, () => agir("deviner", { texte: Math.random() < .2 ? Essai.salle.canaux.arbitre.data.motCivil : b.pris(b.pris(paires)[1]) }));
    if (e.phase === "vengeance" && dernier) b.une(repere, 3000, 6000, () => agir("venger", { cible: b.pris(e.vivants) }));
  };
});
}
