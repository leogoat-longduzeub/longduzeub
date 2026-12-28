// Les bots d'« Undercover » : ils donnent un indice sur leur mot, votent, devinent et se vengent.
// Ils servent dans une partie d'essai (commun/essai.js) et pour compléter une vraie partie (l'hôte les fait alors jouer, voir jeu.js).
//   Robot.decider(e, p, moi, secrets, motCivil) -> { type, min, max, faire() } ou null.   e : la partie publique, p : ce que ce bot a le droit de savoir.
const Robot = (() => {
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
const NOMS = ["Robo", "Zigzag", "Turbo", "Pixel", "Boulon", "Gizmo", "Bidule", "Cosmo", "Ressort", "Puce", "Vortex", "Klaxon"];
const paires = Object.entries(MOTS).flatMap(([theme, l]) => l.map(p => [theme, p])), THEMES = { "Ça roule, ça vole": "Tous les jours", "Dehors": "Nature et sciences", "Objets et jeux": "Sports et loisirs" };
for (const [t, l] of Object.entries(PHOTOS)) for (const [a, , b] of l) paires.push([THEMES[t] ?? t, [a, b]]);
const pris = l => l[Math.floor(Math.random() * l.length)];
// Le thème du mot, ou parfois sa fin : de quoi repérer un mot différent.
function indice(e, p, moi) {
  if (e.mime === moi) return pris(MIMES);
  const theme = p.mot && paires.find(([, x]) => x.includes(p.mot))?.[0], deja = e.indices.map(i => i.texte);
  if (theme && Math.random() < .3 && p.mot.length > 4) { const t = `Finit par -${p.mot.slice(-2).toLowerCase()}`; if (!deja.includes(t)) return t; }
  const l = (theme ? INDICES[theme]?.split("|") ?? FLOUS : FLOUS).filter(x => !deja.includes(x)); return pris(l.length ? l : FLOUS);
}
function decider(e, p, moi, camps, motCivil) {
  const vivant = e.vivants.includes(moi), dernier = e.sortis.at(-1)?.id === moi, faire = (type, min, max, f = () => ({})) => ({ type, min, max, faire: f });
  if (e.phase === "distribution" && !e.vus.includes(moi)) return faire("vu", 1000, 4000);
  if (e.phase === "indices" && vivant) {
    const parle = id => e.indices.some(i => i.tour === e.tour && i.id === id), rang = e.ordre.indexOf(moi);
    if (!parle(moi) && (!e.options.ecrit || e.ordre.slice(0, rang).every(parle))) return faire("indice", 1800, 4000, () => ({ texte: indice(e, p, moi) }));
  }
  if (e.phase === "vote" && !e.pause && e.votants.includes(moi) && !e.ontVote.includes(moi)) return faire("vote", 4000, 11000, () => {
    const l = (e.candidats.length ? e.candidats : e.vivants).filter(id => id !== moi), louches = l.filter(id => camps[id] && (camps[id].camp === "civil") !== (camps[moi]?.camp === "civil"));
    return { cible: louches.length && Math.random() < .35 ? pris(louches) : pris(l) }; // un peu de flair, sans trop
  });
  if (e.phase === "juge" && vivant && p.pouvoir === "juge") return faire("trancher", 3000, 6000, () => ({ cible: pris(e.candidats) }));
  if (e.phase === "blanc" && dernier) return faire("deviner", 4000, 8000, () => ({ texte: Math.random() < .2 ? motCivil : pris(pris(paires)[1]) }));
  if (e.phase === "vengeance" && dernier) return faire("venger", 3000, 6000, () => ({ cible: pris(e.vivants) }));
  return null;
}
return { decider, NOMS };
})();
Essai.robots(b => () => {
  const e = b.s.etat.partie, p = b.s.prive; if (!e || p?.numero !== e.numero) return;
  const repere = [e.numero, e.phase, e.tour, e.sortis.length, e.bilan?.second ? 1 : 0].join("."), secret = Essai.salle.canaux.arbitre?.data ?? {}, d = Robot.decider(e, p, b.moi, secret.secrets ?? {}, secret.motCivil);
  if (d) b.une(repere, d.min, d.max, () => b.s.agir(d.type, { type: d.type, ...d.faire(), repere }));
});
