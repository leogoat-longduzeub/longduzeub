// Les rôles du loup-garou. camp : village, loups ou seul.
const ROLES = {
  villageois: { nom: "Villageois", camp: "village", court: "Débattre et voter",
    texte: "Tu n'as aucun pouvoir la nuit, mais ta voix compte le jour. Observe, accuse et trouve les loups." },
  voyante: { nom: "Voyante", camp: "village", unique: 1, court: "Voit un rôle par nuit",
    texte: "Chaque nuit, tu découvres le vrai rôle d'un joueur. Guide le village sans te faire repérer." },
  sorciere: { nom: "Sorcière", camp: "village", unique: 1, court: "Une potion de vie, une de mort",
    texte: "Tu as deux potions, à utiliser une seule fois chacune : l'une sauve la victime des loups, l'autre tue qui tu veux." },
  chasseur: { nom: "Chasseur", camp: "village", unique: 1, court: "Tire en mourant",
    texte: "Si tu meurs, tu as juste le temps de tirer une dernière balle sur le joueur de ton choix." },
  garde: { nom: "Garde", camp: "village", unique: 1, court: "Protège un joueur",
    texte: "Chaque nuit, tu protèges un joueur des loups. Tu peux te choisir, mais jamais la même personne deux nuits de suite." },
  cupidon: { nom: "Cupidon", camp: "village", unique: 1, court: "Crée un couple",
    texte: "La première nuit, tu rends deux joueurs amoureux. Si l'un meurt, l'autre aussi. Un loup et un villageois amoureux gagnent seuls contre tous." },
  fille: { nom: "Petite fille", camp: "village", unique: 1, court: "Espionne les loups",
    texte: "Pendant que les loups choisissent, tu peux les espionner : tu vois deux noms, dont un vrai loup. Attention, une fois sur quatre, ils te repèrent." },
  ancien: { nom: "Ancien", camp: "village", unique: 1, court: "Survit une fois aux loups",
    texte: "Tu résistes à la première attaque des loups. Mais si le village te condamne, tous les villageois perdent leurs pouvoirs." },
  idiot: { nom: "Idiot du village", camp: "village", unique: 1, court: "Le vote ne le tue pas",
    texte: "Si le village te condamne, il te reconnaît et te laisse vivre. Mais tu ne pourras plus voter." },
  corbeau: { nom: "Corbeau", camp: "village", unique: 1, court: "Ajoute deux voix",
    texte: "Chaque nuit, tu peux désigner un joueur : il commencera le vote du lendemain avec deux voix contre lui." },
  renard: { nom: "Renard", camp: "village", unique: 1, court: "Flaire trois joueurs",
    texte: "Chaque nuit, tu flaires un joueur et ses deux voisins dans la liste. Tu sais s'il y a un loup parmi eux. S'il n'y en a pas, tu perds ton flair." },
  ours: { nom: "Montreur d'ours", camp: "village", unique: 1, court: "L'ours grogne près d'un loup",
    texte: "Chaque matin, si un loup est juste à côté de toi dans la liste des vivants, ton ours grogne devant tout le village." },
  detective: { nom: "Détective", camp: "village", unique: 1, court: "Compare deux joueurs",
    texte: "Chaque nuit, tu choisis deux joueurs et tu apprends s'ils sont dans le même camp ou non." },
  trappeur: { nom: "Trappeur", camp: "village", unique: 1, court: "Pose un piège à loups",
    texte: "Chaque nuit, tu caches ton piège devant une maison. Si les loups y attaquent, la victime est sauvée et un loup meurt. Le piège ne marche qu'une fois." },
  pretre: { nom: "Prêtre", camp: "village", unique: 1, court: "Une fiole d'eau bénite",
    texte: "Une fois dans la partie, tu jettes ton eau bénite sur un joueur. Si c'est un loup, il meurt. Sinon, c'est toi qui meurs." },
  chevalier: { nom: "Chevalier rouillé", camp: "village", unique: 1, court: "Son épée venge sa mort",
    texte: "Si les loups te dévorent, ton épée rouillée blesse le premier loup après toi dans la liste. Il meurt la nuit suivante." },
  juge: { nom: "Juge", camp: "village", unique: 1, court: "Impose un deuxième vote",
    texte: "Une fois dans la partie, pendant un vote, tu peux exiger en secret un deuxième vote juste après. Personne ne saura que c'est toi." },
  dictateur: { nom: "Dictateur", camp: "village", unique: 1, court: "Condamne sans vote",
    texte: "Une fois dans la partie, la nuit, tu décides de condamner quelqu'un le lendemain sans vote. Si ce n'est pas un loup, tu meurs aussi." },
  bouc: { nom: "Bouc émissaire", camp: "village", unique: 1, court: "Meurt en cas d'égalité",
    texte: "Quand le vote du village finit à égalité, c'est toi qui es condamné. Débrouille-toi pour que le village soit d'accord." },
  soeur: { nom: "Sœur", camp: "village", lot: 2, court: "Deux sœurs qui se connaissent",
    texte: "Vous êtes deux sœurs et vous savez qui est l'autre. Tu peux donc lui faire confiance." },
  frere: { nom: "Frère", camp: "village", lot: 3, court: "Trois frères qui se connaissent",
    texte: "Vous êtes trois frères et vous vous connaissez tous. Vous pouvez vous faire confiance." },
  sauvage: { nom: "Enfant sauvage", camp: "village", unique: 1, court: "Devient loup si son modèle meurt",
    texte: "La première nuit, tu choisis un modèle. Tant qu'il est vivant, tu es villageois. S'il meurt, tu deviens un loup-garou." },
  chien: { nom: "Chien-loup", camp: "village", unique: 1, court: "Choisit son camp",
    texte: "La première nuit, tu choisis : rester avec le village, ou rejoindre les loups-garous pour toute la partie." },
  loup: { nom: "Loup-garou", camp: "loups", court: "Dévore un villageois",
    texte: "Chaque nuit, tu choisis une victime avec la meute. Le jour, mens et fais accuser les autres." },
  noir: { nom: "Loup noir", camp: "loups", unique: 1, court: "Transforme une victime",
    texte: "Tu chasses avec la meute. Une fois dans la partie, tu peux transformer la victime en loup au lieu de la dévorer." },
  grand: { nom: "Grand méchant loup", camp: "loups", unique: 1, court: "Dévore deux fois",
    texte: "Tu chasses avec la meute. Tant qu'aucun loup n'est mort, tu dévores en plus une deuxième victime, tout seul." },
  louvoyant: { nom: "Loup devin", camp: "loups", unique: 1, court: "Voit un rôle par nuit",
    texte: "Tu chasses avec la meute et, chaque nuit, tu découvres le rôle d'un joueur. Trouve vite la voyante." },
  louveteau: { nom: "Louveteau", camp: "loups", unique: 1, court: "Sa mort enrage la meute",
    texte: "Tu chasses avec la meute. Si tu meurs, les loups font deux victimes la nuit suivante." },
  hurleur: { nom: "Loup hurleur", camp: "loups", unique: 1, court: "Empêche de voter",
    texte: "Tu chasses avec la meute. Chaque nuit, tu effraies un joueur : il ne pourra pas voter le lendemain. Jamais le même deux fois de suite." },
  blanc: { nom: "Loup blanc", camp: "seul", unique: 1, court: "Trahit la meute",
    texte: "Tu chasses avec les loups, mais tu veux finir seul. Une nuit sur deux, tu peux éliminer un loup de la meute." },
  ange: { nom: "Ange", camp: "seul", unique: 1, court: "Veut mourir en premier",
    texte: "Tu gagnes si tu meurs la première nuit ou au premier vote. Ensuite, tu deviens un simple villageois." },
  flute: { nom: "Joueur de flûte", camp: "seul", unique: 1, court: "Envoûte tout le monde",
    texte: "Chaque nuit, tu envoûtes deux joueurs. Tu gagnes si tous les autres survivants sont envoûtés." },
  assassin: { nom: "Assassin", camp: "seul", unique: 1, court: "Tue chaque nuit, seul",
    texte: "Tu ne joues avec personne. Chaque nuit, tu tues un joueur. Tu gagnes si tu es le dernier en vie." },
  pyromane: { nom: "Pyromane", camp: "seul", unique: 1, court: "Asperge puis brûle",
    texte: "Chaque nuit, tu verses de l'essence sur un joueur, ou tu mets le feu à tous ceux que tu as aspergés. Tu gagnes si tu es le dernier en vie." },
  mercenaire: { nom: "Mercenaire", camp: "seul", unique: 1, court: "A une cible à faire condamner",
    texte: "Tu as une cible. Tu gagnes si le village la condamne au premier ou au deuxième jour. Sinon, tu deviens un simple villageois." },
};
const CAMPS = { village: "Village", loups: "Loups", seul: "Solitaire" };
// Rôles impossibles quand tout le monde partage un seul téléphone (il faudrait informer quelqu'un en secret).
const SANS_TELEPHONE = ["noir", "flute", "sauvage", "juge"];

// À partir de combien de joueurs un rôle a du sens. Les absents de la liste vont dès 4.
const DES = { garde: 5, idiot: 5, pretre: 5, bouc: 5, cupidon: 6, fille: 6, ancien: 6, corbeau: 6, detective: 6, trappeur: 6, chevalier: 6, juge: 6, dictateur: 6, louvoyant: 6, hurleur: 6, renard: 7, ours: 7, sauvage: 7, chien: 7, ange: 7, flute: 7, mercenaire: 7,
  soeur: 8, noir: 8, louveteau: 8, assassin: 8, pyromane: 8, grand: 9, blanc: 9, frere: 11 };
const possible = (r, n) => n >= (DES[r] ?? 4);
// Au-delà, les loups gagnent presque sans jouer. Le loup blanc chasse avec eux : il compte.
const estDeLaMeute = r => ROLES[r].camp === "loups" || r === "blanc";
const loupsMax = n => n <= 5 ? 1 : nombreDeLoups(n) + 1;

const nombreDeLoups = n => n <= 5 ? 1 : n <= 8 ? 2 : n <= 12 ? 3 : n <= 16 ? 4 : 5;
// Composition conseillée pour n joueurs.
function composer(n, unSeulTelephone) {
  const r = Array(nombreDeLoups(n)).fill("loup");
  if (r.length >= 3) r[1] = "grand";
  if (r.length >= 4) r[2] = unSeulTelephone ? "louvoyant" : "noir";
  const suite = ["voyante", "sorciere", "chasseur", "villageois", "cupidon", "garde", "villageois", "fille", "renard", "corbeau", "ancien", "ours", "mercenaire", "idiot"];
  for (const x of suite) if (r.length < n) r.push(x);
  while (r.length < n) r.push("villageois");
  return r;
}
// Pour une première partie : cinq rôles simples, rien d'autre.
function decouverte(n) {
  const r = Array(nombreDeLoups(n)).fill("loup");
  for (const x of ["voyante", "sorciere", "chasseur"]) if (r.length < n - 1) r.push(x);
  while (r.length < n) r.push("villageois");
  return r;
}
// Rend une liste choisie à la main jouable à n joueurs : sans les rôles qui demandent plus de monde, sans meute trop grande, et complète.
function ajuster(roles, n, unSeulTelephone) {
  let l = roles.filter(x => ROLES[x] && possible(x, n) && !(unSeulTelephone && SANS_TELEPHONE.includes(x)));
  if (!l.some(x => ROLES[x].camp === "loups")) l.unshift("loup");
  while (l.filter(estDeLaMeute).length > loupsMax(n)) { const i = l.lastIndexOf("loup"); l.splice(i >= 0 && l.filter(x => ROLES[x].camp === "loups").length > 1 ? i : l.findLastIndex(estDeLaMeute), 1); }
  while (l.length > n) { const i = l.lastIndexOf("villageois"), j = i >= 0 ? i : l.findLastIndex(x => ROLES[x].camp !== "loups"), x = l[j]; if (ROLES[x].lot) l = l.filter(y => y !== x); else l.splice(j, 1); }
  while (l.length < n) l.push("villageois");
  return l;
}
// Le poids de chaque rôle dans la partie : positif s'il aide le village, négatif s'il lui nuit.
const POIDS = { villageois: 1, voyante: 5, sorciere: 4, chasseur: 3, cupidon: -2, garde: 3, fille: 2, renard: 3, corbeau: 2, ancien: 1, ours: 3, idiot: 2, detective: 3, trappeur: 3, chevalier: 2, pretre: 3, juge: 2, bouc: 0, dictateur: 2, soeur: 2, frere: 2, sauvage: -1, chien: -2,
  loup: -6, noir: -7, grand: -7, louvoyant: -7, louveteau: -7, hurleur: -7, blanc: -3, ange: 0, flute: -3, assassin: -4, pyromane: -4, mercenaire: -1 };
function equilibre(roles) {
  const p = roles.reduce((s, r) => s + (POIDS[r] ?? (ROLES[r].camp === "loups" ? -6 : 1)), 0), marge = 7;
  return p > marge ? { avantage: "village", texte: "Avantage village", conseil: "Ajoute un loup, ou retire un rôle puissant du village." } : p < -marge ? { avantage: "loups", texte: "Avantage loups", conseil: "Ajoute un rôle au village, ou retire un loup." } : { avantage: "", texte: "Partie équilibrée", conseil: "" };
}
// Composition surprise : une partie différente à chaque fois, avec un nombre de loups équilibré.
function surprise(n, unSeulTelephone) {
  let r; for (let i = 0; i < 40; i++) { r = tirerSurprise(n, unSeulTelephone); if (!equilibre(r).avantage) break; }
  return r;
}
function tirerSurprise(n, unSeulTelephone) {
  const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const possibles = camp => melange(Object.keys(ROLES).filter(k => ROLES[k].camp === camp && ROLES[k].unique && possible(k, n) && !(unSeulTelephone && SANS_TELEPHONE.includes(k))));
  const r = ["loup", ...possibles("loups")].slice(0, nombreDeLoups(n));
  if (n >= 7) r.push(possibles("seul")[0]);
  r.push(melange(["voyante", "detective", "renard"].filter(k => possible(k, n)))[0]);
  const reste = possibles("village").filter(x => !r.includes(x));
  while (r.length < n) {
    const place = n - r.length, h = Math.random();
    if (h < .1 && place >= 2 && possible("soeur", n) && !r.includes("soeur")) r.push("soeur", "soeur");
    else if (h < .16 && place >= 3 && possible("frere", n) && !r.includes("frere")) r.push("frere", "frere", "frere");
    else r.push(h > .82 || !reste.length ? "villageois" : reste.pop());
  }
  return r;
}
if (typeof module !== "undefined") module.exports = { ROLES, CAMPS, SANS_TELEPHONE, composer, surprise, decouverte, equilibre, POIDS, DES, possible, ajuster, loupsMax, estDeLaMeute };
