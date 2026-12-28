// Les thèmes de « Petit bac express », une ligne chacun.
// Un bon thème marche avec presque toutes les lettres : un objet, un prénom, un métier, une insulte, une excuse…
const THEMES = Object.fromEntries(Object.entries({
"Débiles": `
Un truc à ne jamais dire à un policier
Une mauvaise raison d'appeler les pompiers
Le nom d'un shampoing raté
Un ingrédient interdit sur une pizza
Une excuse pour arriver en retard
Un objet à ne pas mettre dans un micro-ondes
Un nom de bateau ridicule
Un super-pouvoir inutile
Un cadeau de Noël qui fait pleurer
Une chose à ne pas faire dans un ascenseur
Le vrai prénom du père Noël
Un métier qui n'existe pas
Une phobie ridicule
Un nom de groupe de rock nul
Une chose à ne pas crier dans un avion
Un parfum de glace dégoûtant
Un animal qui ferait un mauvais président
Une raison de se faire virer d'un zoo
Un objet inutile sur une île déserte
Le nom d'un robot aspirateur
Une matière qu'on devrait enseigner à l'école
Une odeur suspecte
Un sport olympique à inventer
Une chose qu'on trouve sous un canapé
Un nom de poisson rouge
Une mauvaise idée de tatouage
Un mot à dire avec un accent de méchant
Le titre d'un film d'horreur raté
Une chose à ne pas prêter
Un bruit qui réveille tout l'immeuble
Un truc à cacher quand la famille arrive
Une insulte du Moyen Âge
Un légume avec une tête de coupable
Le plat signature d'un très mauvais chef
Une arme ridicule pour un combat final
Un nom de planète à éviter
Une chose plus lourde qu'elle en a l'air
Un truc qui n'a rien à faire dans un sac de sport
Une mauvaise réponse à « je t'aime »
Un habit à ne pas porter à un mariage
Un truc à ne pas commander sur internet
Un nom de sorcier débutant
Une chose que les chats complotent
Une maladie imaginaire
Un animal à ne pas inviter à dîner
Une chose à ne pas lancer dans la foule
Un déguisement raté
Le surnom d'un pirate peureux
Un truc collant
Une activité à ne jamais faire tout nu
Un nom d'application inutile
Une chose à ne pas mettre dans une piscine
Un gros mot inventé
Une raison d'annuler ses vacances
Le nom d'un fromage qui fait peur
Une chose qui se mange, mais qui ne devrait pas
Un truc à dire pour vider une soirée
Le nom d'un catcheur en retraite
Une question à ne pas poser à un premier rendez-vous
Un objet qui a sûrement une âme
`,
"Entre potes": `
Une qualité d'un joueur autour de la table
Un défaut d'un joueur autour de la table
Le futur métier d'un joueur de la partie
Un surnom pour un joueur de la partie
Une chose que le groupe fait trop souvent
Un endroit où le groupe se ferait virer
Un objet qui représente un joueur de la partie
Un animal qui ressemble à un joueur de la partie
Le nom du groupe si on était un gang
Une chose qu'on trouve dans le sac d'un joueur
Une excuse déjà entendue dans ce groupe
Une activité pour le prochain week-end
Un pays où un joueur se perdrait
Le titre du film de notre vie
Une chose qu'un joueur ne saura jamais faire
Un plat qu'un joueur serait capable de rater
Un mot que quelqu'un ici dit trop
La raison de notre prochaine dispute
Un cadeau parfait pour un joueur de la partie
Une célébrité qu'un joueur pourrait énerver
Un truc qu'on ne devrait jamais confier à un joueur
Une peur secrète d'un joueur de la partie
Une chose qu'on ferait avec un million à nous tous
Le crime le plus probable d'un joueur de la partie
`,
"Trash": `
Une chose à ne pas dire à un enterrement
Une raison de se faire larguer
Un truc à ne pas faire devant sa belle-mère
Une insulte pour son pire ennemi
Une chose qui sent les pieds
Une mauvaise raison de finir aux urgences
Un truc à ne pas dire en se réveillant à côté de quelqu'un
Un objet trouvé dans des toilettes publiques
Une excuse pour ne pas rappeler quelqu'un
Un nom de maladie honteuse inventée
Une chose qu'on regrette le lendemain d'une soirée
Un truc à ne pas renverser sur son ex
Une raison d'aller en garde à vue
Une chose à vomir
Le pire message à envoyer à son patron
Un truc à ne pas lécher
Un mensonge à dire à ses parents
Une chose à ne pas faire en étant bourré
Le nom d'une boîte de nuit douteuse
Un truc à ne pas chuchoter à l'oreille
Une façon stupide de mourir
Le pire surnom à donner à son amoureux
Une chose à ne pas chercher sur internet
Un truc qui gâche un premier baiser
`,
"Classiques": `
Un prénom
Un pays ou une ville
Un animal
Un métier
Un fruit ou un légume
Un objet de la maison
Un film ou une série
Une célébrité
Une marque
Un sport
Une chanson ou un chanteur
Un vêtement ou un accessoire
Un plat
Un personnage de fiction
Un jeu ou un jouet
Un moyen de transport
Une partie du corps
Une couleur ou une matière
Un verbe
Une chose qu'on trouve à l'école
Une chose qu'on trouve à la plage
Un jeu vidéo
Un youtubeur ou un streameur
Une boisson
`}).map(([nom, t]) => [nom, t.trim().split("\n")]));
