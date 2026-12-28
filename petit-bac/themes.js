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
Un objet à offrir à un extraterrestre
Une chose à ne pas faire dans une bibliothèque
Le nom d'un vaisseau spatial minable
Un métier pour quelqu'un qui dort tout le temps
Une chose qui ferait fuir un fantôme
Un nom de parfum pour chien
Une mauvaise surprise dans un œuf en chocolat
Un animal qui pourrait conduire un bus
Une chose à ne jamais mettre dans une valise
Un truc qui fait peur quand on est seul la nuit
Le nom d'une secte ridicule
Un mauvais endroit pour s'endormir
Un aliment qui ferait un bon oreiller
Une chose à ne pas demander à un génie
Le premier mot d'un perroquet mal élevé
Un truc qu'on ne devrait pas pouvoir louer
Une fausse bonne idée d'inventeur
Un objet à emporter dans la préhistoire
Une chose à ne pas faire pendant un entretien d'embauche
Le nom d'une potion magique
Un animal qui rêverait d'être une star
Une chose qui rend un mariage inoubliable
Une chose à crier en haut d'une montagne
Un truc à ne pas mettre dans un sandwich
Le nom d'un village où personne ne va
Un loisir de vieux
Une chose qui roule mal
Un nom de code pour un agent secret
Une chose à ne pas faire chez le coiffeur
Un objet qu'un voleur ne prendrait jamais
Une mauvaise nouvelle à annoncer en chantant
Un truc qui n'arrive que le lundi
Une chose à ne pas laisser à un bébé
Le nom d'un monstre sous le lit
Une épreuve d'un jeu télé nul
Un ingrédient secret de la cantine
Un truc qu'on fait semblant d'aimer
Une chose qui ne sert qu'une fois
Un nom de poney
Une chose à cacher dans un gâteau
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
Un métier qu'un joueur ne tiendrait pas une journée
Une chose qu'un joueur oublie tout le temps
Un truc qu'un joueur ferait pour dix euros
Une émission où un joueur devrait passer
Une phrase qu'on entend à chaque soirée
Une chose à interdire dans ce groupe
Un sport où un joueur serait ridicule
Une chose qu'un joueur achète trop
Un super-pouvoir pour un joueur de la partie
Une chose qu'un joueur emporterait sur une île déserte
Un personnage qui ressemble à un joueur de la partie
Le plat préféré d'un joueur de la partie
Une chose qui énerve un joueur de la partie
Un endroit où partir tous ensemble
Une règle à ajouter à ce groupe
Un talent caché d'un joueur de la partie
Une chose qu'un joueur dirait à la police
Le prénom du futur enfant d'un joueur
Un objet qu'un joueur a sûrement cassé
Une chanson pour l'entrée d'un joueur sur un ring
Une bonne raison d'aimer ce groupe
Une chose qu'un joueur fera encore à quatre-vingts ans
Un cours qu'un joueur pourrait donner
Une chose à ne jamais demander à un joueur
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
Une chose à ne pas faire pendant un premier rendez-vous
Un truc dégoûtant à trouver dans son lit
Une chose à ne pas dire à un bébé moche
Une mauvaise raison de quitter son travail
Un objet à ne pas utiliser pour se gratter
Le nom d'un film à ne pas voir avec ses parents
Une chose à ne pas faire dans une piscine
Un truc à ne pas sentir de trop près
Une raison de bloquer quelqu'un
Une chose à ne pas envoyer dans le groupe de la famille
Un truc à ne pas faire en voiture avec des inconnus
Une phrase qui casse l'ambiance
Une chose qu'on trouve entre deux orteils
Une excuse après avoir pété
Le pire endroit pour avoir envie d'aller aux toilettes
Une chose à ne pas faire le jour de son mariage
Un truc que ton ex a gardé
Une insulte à dire avec élégance
Une chose à ne pas faire devant la caméra d'une visio
Un mauvais cadeau pour la Saint-Valentin
Une chose qui ne sent plus très bon
La dernière chose à dire à son juge
Un truc à ne pas goûter pour un pari
Une raison de se faire virer d'une boîte de nuit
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
Un objet de la cuisine
Une fleur, une plante ou un arbre
Un instrument de musique
Un chanteur, une chanteuse ou un groupe
Un personnage de dessin animé
Une chose qu'on trouve dans une voiture
Une chose qu'on trouve à la ferme
Un animal qui vit dans l'eau
Un dessert ou un bonbon
Un magasin ou un restaurant
Un nom de famille
Une ville de France
Une capitale
Un sportif ou une sportive
Un outil
Une chose froide
Une chose ronde
Un bruit
Une qualité
Un défaut
Un personnage historique
Un livre, une BD ou un manga
Une chose qu'on trouve à l'hôpital
Un oiseau ou un insecte
Une chose qu'on trouve dans une salle de bains
Un aliment qu'on déteste enfant
Un meuble
Un mot en anglais
Un ingrédient de pizza
Une chose qui vole
`}).map(([nom, t]) => [nom, t.trim().split("\n")]));
