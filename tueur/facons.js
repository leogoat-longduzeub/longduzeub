// Les façons d'éliminer sa cible. AJOUTER SEULEMENT À LA FIN : une partie en cours retient les numéros.
// Ligne : "lieux|texte|aide". Lieux : m maison, t à table ou au bar, d dehors. {c} = la cible.
// Une façon doit être sans danger, faisable en quelques minutes, et la cible doit agir elle-même.
const FACONS = {
  lieux: { m: "À la maison", t: "À table ou au bar", d: "Dehors" },
  liste: `
mt|Fais tenir une cuillère à {c}|
mt|Fais tenir une fourchette à {c}|
mt|Fais tenir une assiette vide à {c}|
mtd|Fais tenir ton téléphone à {c}|
mtd|Fais tenir une chaussure à {c}|
mtd|Fais tenir un bouchon à {c}|
mtd|Fais tenir une pièce de monnaie à {c}|
mtd|Fais tenir ton manteau ou ton pull à {c}|
mtd|Fais tenir tes clés à {c}|
mtd|Fais tenir un stylo à {c}|
mtd|Fais tenir deux objets en même temps à {c}|Un dans chaque main.
m|Fais tenir un coussin à {c}|
m|Fais tenir une éponge à {c}|
m|Fais tenir du papier toilette à {c}|
m|Fais tenir une casserole à {c}|
m|Fais tenir une télécommande à {c}|
m|Fais tenir une chaussette à {c}|
m|Fais tenir un livre à {c}|
m|Fais tenir un balai à {c}|
mt|Fais tenir une bouteille vide à {c}|
mt|Fais tenir un fruit à {c}|
mt|Fais tenir une serviette à {c}|
mtd|Fais tenir un sac à {c}|
mtd|Fais tenir des lunettes à {c}|
d|Fais tenir un caillou à {c}|
d|Fais tenir une feuille d'arbre à {c}|
d|Fais tenir un bâton à {c}|
d|Fais tenir une fleur à {c}|
mtd|Fais tenir un ticket ou un emballage à {c}|
mtd|Fais choisir une de tes deux mains fermées à {c}|
mtd|Fais dire « jamais » à {c}|
mtd|Fais dire « bizarre » à {c}|
mtd|Fais dire « cuillère » à {c}|
mtd|Fais dire « dentiste » à {c}|
mtd|Fais dire « pingouin » à {c}|
mtd|Fais dire « vacances » à {c}|
mtd|Fais dire « police » à {c}|
mtd|Fais dire « Belgique » à {c}|
mtd|Fais dire « ma mère » à {c}|
mtd|Fais dire « n'importe quoi » à {c}|
mtd|Fais dire « pourquoi moi » à {c}|
mtd|Fais dire « tu mens » à {c}|
mtd|Fais dire « c'est pas moi » à {c}|
mtd|Fais dire « t'es sérieux » à {c}|« T'es sérieuse » marche aussi.
mtd|Fais dire « je m'en fous » à {c}|
mtd|Fais dire « merci beaucoup » à {c}|
mtd|Fais dire « bon anniversaire » à {c}|
mtd|Fais dire « camembert » à {c}|
mtd|Fais dire « trottinette » à {c}|
mtd|Fais dire « fantôme » à {c}|
mtd|Fais dire « coiffeur » à {c}|
mtd|Fais dire le prénom de son ex à {c}|
mtd|Fais dire son âge à {c}|
mtd|Fais dire l'heure à {c}|
mtd|Fais dire un numéro de téléphone à {c}|Le début suffit.
mtd|Fais dire le nom d'un prof à {c}|
mtd|Fais dire un mot en anglais à {c}|Un vrai mot anglais, pas « week-end » ni « cool ».
mtd|Fais dire un mot en espagnol à {c}|
mtd|Fais dire un gros mot à {c}|
mtd|Fais dire « oui » trois fois de suite à {c}|En répondant à trois de tes questions.
mtd|Fais compter {c} à voix haute jusqu'à cinq|
mtd|Fais épeler un mot à {c}|
mtd|Fais chanter {c}|Quelques mots d'une chanson suffisent.
mtd|Fais siffler {c}|
mtd|Fais imiter un animal à {c}|
mtd|Fais imiter quelqu'un à {c}|
mtd|Fais imiter un accent à {c}|
mtd|Fais raconter une blague à {c}|
mtd|Fais raconter un rêve à {c}|
mtd|Fais raconter une honte à {c}|
mtd|Fais répéter la même phrase trois fois à {c}|Fais semblant de ne pas entendre.
mtd|Fais chuchoter {c}|
mtd|Fais crier {c}|
mtd|Fais applaudir {c}|
mtd|Fais danser {c}|Quelques secondes suffisent.
mtd|Fais sauter {c}|
mtd|Fais tourner {c} sur place|Un tour complet.
mtd|Fais lever les deux bras à {c}|
mtd|Fais fermer les yeux à {c} pendant trois secondes|
mtd|Fais tirer la langue à {c}|
mtd|Fais faire un clin d'œil à {c}|
mtd|Fais mettre un doigt sur le nez à {c}|Le sien ou celui de quelqu'un.
mtd|Fais regarder le plafond ou le ciel à {c}|
mtd|Fais regarder ses propres chaussures à {c}|
mtd|Fais toucher ses cheveux à {c}|Juste après une remarque de ta part.
mtd|Fais sentir quelque chose à {c}|
mtd|Fais asseoir {c} à ta place|
mtd|Fais asseoir {c} par terre|
mtd|Fais lever {c} de sa chaise pour te rendre service|
mtd|Fais enlever une chaussure à {c}|
mtd|Fais enlever ou remettre sa veste à {c}|
mtd|Fais porter ton chapeau, ta casquette ou ta capuche à {c}|
mtd|Fais porter tes lunettes ou ton bijou à {c}|
mtd|Fais-toi faire un câlin par {c}|C'est {c} qui doit venir vers toi.
mtd|Fais un check à {c} avec le coude|
mtd|Fais un check à {c} trois fois en dix minutes|
mtd|Serre la main à {c}|
mtd|Fais un bras de fer avec {c}|
mtd|Fais un pierre-feuille-ciseaux avec {c}|
mtd|Fais un pouce de fer avec {c}|
mtd|Fais une promesse avec le petit doigt avec {c}|
mtd|Fais prendre un selfie à {c} avec toi|
mtd|Fais-toi prendre en photo par {c}|
mtd|Fais montrer une vieille photo à {c}|
mtd|Fais montrer son fond d'écran à {c}|
mtd|Fais montrer sa dernière photo à {c}|
mtd|Fais-toi envoyer un message par {c}|
mtd|Fais-toi appeler par {c}|Son téléphone doit appeler le tien.
mtd|Fais chercher quelque chose sur Internet à {c}|
mtd|Fais écouter une chanson à {c} jusqu'au refrain|
mtd|Fais regarder une vidéo entière à {c}|
mtd|Fais écrire quelque chose à la main à {c}|
mtd|Fais dessiner quelque chose à {c}|
mtd|Fais signer un papier à {c}|
mtd|Fais lire un texte à voix haute à {c}|Deux phrases suffisent.
mtd|Fais faire un calcul à {c}|Et {c} doit donner une réponse.
mtd|Fais deviner ton poids ou ta taille à {c}|
mtd|Fais-toi donner un conseil par {c}|
mtd|Fais-toi faire un compliment par {c}|
mtd|Fais-toi présenter des excuses par {c}|
mtd|Fais-toi prêter de l'argent par {c}|Une pièce suffit. Rends-la ensuite !
mtd|Fais-toi expliquer une règle de jeu par {c}|
mtd|Fais parier {c} avec toi|
mtd|Fais avouer un petit mensonge à {c}|
mtd|Fais chercher un objet que tu as caché à {c}|
mtd|Fais compter quelque chose à {c}|Les gens, les verres, les chaises…
mtd|Fais-toi recoiffer par {c}|
mtd|Fais-toi gratter le dos par {c}|
mtd|Fais-toi enlever une poussière par {c}|Réelle ou imaginaire.
mtd|Fais comparer la taille de vos mains à {c}|
mtd|Fais-toi tenir la porte par {c}|
mtd|Fais marcher {c} à reculons|
mtd|Fais marcher {c} sur la pointe des pieds|
mtd|Fais tenir {c} sur un pied|
mtd|Fais faire une grimace à {c}|
mtd|Fais bâiller {c}|Bâille sans arrêt, ça s'attrape.
mtd|Tiens dix secondes sans que ni toi ni {c} ne détourne les yeux|
mtd|Fais pointer quelque chose du doigt à {c}|
mtd|Fais se retourner {c} en l'appelant par un mauvais prénom|
mt|Fais-toi servir à boire par {c}|
mt|Fais goûter quelque chose dans ton assiette ou ton verre à {c}|Demande d'abord ses allergies.
mt|Fais trinquer {c} deux fois en cinq minutes|
mt|Fais-toi passer le sel par {c}|
mt|Fais-toi passer trois choses par {c} dans le même repas|
mt|Fais manger quelque chose avec les doigts à {c}|
mt|Fais ouvrir une bouteille ou un paquet à {c}|
mt|Fais échanger son verre ou son couvert avec le tien à {c}|
mt|Fais plier une serviette à {c}|
mt|Fais lire une étiquette à voix haute à {c}|
mt|Fais lécher une cuillère à {c}|
mt|Fais empiler trois objets à {c}|
m|Fais ouvrir le frigo à {c} pour toi|
m|Fais ouvrir une fenêtre à {c}|
m|Fais allumer ou éteindre une lumière à {c}|
m|Fais laver ou essuyer quelque chose à {c}|
m|Fais ramasser quelque chose par terre à {c}|
m|Fais jeter un déchet à {c} pour toi|
m|Fais mettre un coussin sur la tête à {c}|
m|Fais se regarder {c} dans un miroir|Juste après une remarque de ta part.
m|Fais mettre des chaussettes dépareillées à {c}|
m|Fais allonger {c}|
m|Fais faire une pompe à {c}|Une seule suffit.
m|Fais chercher quelque chose dans une autre pièce à {c}|
m|Fais frapper {c} à une porte fermée|
m|Fais faire une bataille de coussins à {c}|En douceur.
m|Fais lancer ou attraper une balle à {c}|Une boule de papier marche aussi.
d|Fais ramasser quelque chose par terre à {c}|
d|Fais courir {c} quelques mètres|Loin des voitures.
d|Fais toucher un arbre à {c}|
d|Fais regarder un oiseau ou un avion à {c}|
d|Fais demander l'heure ou son chemin à un inconnu par {c}|
d|Fais lancer un caillou à {c}|Dans l'eau ou par terre, loin des gens.
d|Fais monter {c} sur un banc ou un muret|
d|Fais lire un panneau à voix haute à {c}|
d|Fais dire bonjour à un inconnu par {c}|
d|Fais caresser un animal à {c}|
d|Fais marcher {c} sans toucher les lignes du sol|
mtd|Fais compter jusqu'à dix à {c}|
mtd|Fais épeler son prénom à {c}|
mtd|Fais dire l'alphabet à {c}, au moins jusqu'à G|
mtd|Fais fermer un œil à {c}|
mtd|Fais croiser les bras à {c}|
mtd|Fais mettre les mains dans les poches à {c}|
mtd|Fais dire « Je te l'avais dit » à {c}|
mtd|Fais dire « C'est pas moi » à {c}|
mtd|Fais dire « N'importe quoi » à {c}|
mtd|Fais montrer sa montre ou son poignet à {c}|
mtd|Fais souffler sur quelque chose à {c}|
mtd|Fais ouvrir un sac à {c}|
mtd|Fais porter un sac à {c}|
mtd|Fais comparer la taille de vos mains à {c}|Paume contre paume.
mtd|Fais toucher son coude à {c}|
mtd|Fais essayer tes lunettes ou ta casquette à {c}|
mtd|Fais raconter son dernier repas à {c}|
mtd|Fais dire le prénom de son premier amour à {c}|
mtd|Fais choisir entre deux mains fermées à {c}|
mtd|Fais regarder derrière son épaule à {c}|
mt|Fais plier une serviette ou un papier à {c}|
mt|Fais goûter quelque chose à {c}|Demande d'abord ses allergies.
mt|Fais remplir un verre à {c}|
mt|Fais débarrasser quelque chose à {c}|
mt|Fais éteindre ou allumer une lampe à {c}|
m|Fais ouvrir le frigo à {c}|
m|Fais fermer une fenêtre ou un rideau à {c}|
m|Fais caler un coussin dans son dos à {c}|
d|Fais montrer un nuage du doigt à {c}|
d|Fais dire le nom de la rue à {c}|
`.trim().split("\n").map(l => { const [lieux, texte, aide] = l.split("|"); return { lieux, texte, aide }; }),
};
if (typeof module !== "undefined") module.exports = FACONS;
