// Les défis de « Chasse photo », à lire après « Photographie ». Un défi par ligne, sans point final.
const enLignes = t => t.trim().split("\n").map(l => l.trim()).filter(Boolean);
const DEFIS = {
"Objets": enLignes(`
un objet plus vieux que toi
l'objet le plus inutile que tu trouves
quelque chose de parfaitement rond
trois objets de la même couleur
quelque chose qui sent bon
quelque chose qui sent mauvais
l'objet le plus moche de la pièce
un objet qui commence par la lettre B
quelque chose que tu n'as pas touché depuis un an
un objet qui a un visage sans le vouloir
le contenu de ta poche ou de ton sac
quelque chose de cassé que personne n'a réparé
l'objet le plus doux que tu trouves
quelque chose de plus petit qu'une pièce de monnaie
un objet que personne ne saura reconnaître
quelque chose de périmé
un mot qui te décrit, trouvé sur un emballage
le nombre le plus grand que tu trouves écrit
quelque chose que tu sauverais d'un incendie
quelque chose que tu ne prêterais jamais
la preuve que quelqu'un a mangé ici
un cadeau que tu n'as jamais aimé
quelque chose qui brille
la chose la plus chère à portée de main
la chose la moins chère à portée de main
un objet qui raconte ton enfance
quelque chose de caché derrière un meuble
quelque chose que ta grand-mère adorerait
un objet qui ferait une arme ridicule
la pire paire de chaussures disponible
quelque chose qui va par paire, mais tout seul
l'endroit le plus poussiéreux que tu trouves
un objet qui n'a rien à faire là
quelque chose de rouge, de bleu et de vert sur la même photo
quelque chose qui tient en équilibre par miracle
le dessous de quelque chose
`),
"Mises en scène": enLignes(`
la pochette de ton premier album
l'affiche d'un film d'horreur
le nouveau président, en portrait officiel
une scène de crime
la une d'un magazine de mode
un moment romantique avec un objet
ta réaction en gagnant au loto
un vestiaire juste après la défaite
une pub pour l'objet le plus proche de toi
quelqu'un qui flotte dans les airs
une famille beaucoup trop gênante
un superhéros dont le pouvoir est nul
la victime d'un coup de foudre
un portrait officiel du XVIIIe siècle
un suspect sur un avis de recherche
une évasion de prison
le pire employé du mois
un explorateur perdu depuis dix ans
une statue de musée
la fin du monde
une scène célèbre de film, avec les moyens du bord
ton arrivée sur la Lune
un politicien en pleine campagne
une publicité pour du parfum
un influenceur en vacances de rêve
un entraîneur qui perd ses nerfs
un braquage qui tourne mal
un tonton qui fait sa photo de profil
un candidat de téléréalité éliminé
une rock star en fin de concert
un prof qui a tout abandonné
un fantôme qui rate son entrée
une dispute avec un meuble
le moment où tu comprends que tu as oublié le gâteau au four
un sportif juste avant l'exploit
la carte de vœux la plus triste du monde
`),
"Défis créatifs": enLignes(`
un visage fabriqué avec des objets
un paysage fait avec de la nourriture
un géant et un tout petit, grâce à la perspective
une ombre qui ressemble à autre chose
un reflet surprenant
le mot « OUI » écrit sans stylo
un animal fabriqué avec ce que tu trouves
la même chose en double, sans tricher
un objet de si près qu'on ne le reconnaît plus
une scène qui a l'air d'être à l'envers
la tour la plus haute que tu peux construire
un chapeau qui n'en est pas un
un cœur trouvé, pas dessiné
la lettre de ton prénom cachée dans le décor
un robot fait avec des objets de cuisine
un drapeau reconstitué avec des vêtements
un décor sans aucune ligne droite
le vide
la vitesse
le silence
la chaleur
la jalousie
le lundi matin
une illusion d'optique
l'intérieur de quelque chose, vu du dedans
le monde vu par une fourmi
le monde vu par un géant
un monstre qui vit dans la maison
un tableau célèbre refait à la main
quelque chose de banal qui a l'air très luxueux
quelque chose de luxueux qui a l'air très banal
un personnage de dessin animé, sans dessiner
une œuvre d'art contemporain et son étiquette
une planète inconnue
`),
"Soirée": enLignes(`
la personne la plus fatiguée du groupe, à son insu
la pire grimace possible
le verre le plus triste de la soirée
la meilleure imitation d'un autre joueur
deux personnes qui font la même tête
ton visage sous son pire angle
le cocktail que personne ne devrait boire
le meilleur pas de danse, figé
la preuve que cette soirée dégénère
ton regard de séducteur le plus raté
un gage que tu infliges à quelqu'un
un faux lendemain de fête
le couple le moins crédible du groupe
un pied non identifié
quelqu'un dans la position la plus inconfortable
une pyramide humaine, même petite
la personne qui va dormir la première
un message honteux, sans montrer qui l'a envoyé
le plus gros mensonge de la soirée, en image
ta tête quand ton ex t'écrit à 3 heures du matin
un défilé de mode avec ce qui traîne
un pacte secret entre deux joueurs
ce que ta mère ne doit jamais voir, en restant habillé
un moment qui servira de chantage plus tard
le pire endroit pour s'endormir
un câlin beaucoup trop long
une bagarre au ralenti
le roi ou la reine de la soirée sur son trône
ce qui reste à manger, version grand restaurant
quelqu'un qui fait semblant d'écouter
le mode avion d'un être humain
ton crush secret représenté par un objet
`),
"Dehors": enLignes(`
un panneau qui te parle
la plante la plus courageuse
un animal, n'importe lequel
quelque chose de jaune dans la rue
la plus belle porte des environs
un nuage qui ressemble à quelque chose
un détail que personne ne remarque
quelque chose que la nature a repris
un numéro qui contient un 7
la trace de quelqu'un qui est passé par ici
le ciel d'une façon originale
une ombre plus grande que toi
le meilleur endroit pour se cacher
un message laissé dans la rue
quelque chose d'abandonné
un arbre qui a une personnalité
une carte postale de ce lieu
la voiture la plus triste, sans montrer la plaque
un visage dans une façade
quelque chose qui bouge, bien net
un banc comme s'il était au musée
quelque chose de rond dans la ville
le plus petit être vivant que tu trouves
la limite entre deux mondes
toi en train d'être un touriste insupportable
un endroit où personne ne va jamais
la feuille la plus parfaite
quelque chose qui reflète le ciel
un trésor trouvé par terre
la rue comme dans un film de mafieux
`),
};
