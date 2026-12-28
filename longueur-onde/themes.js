// Les cadrans de « Sur la même longueur d'onde », par genre : « à gauche | à droite | trois exemples, vers 15, 50 et 85 sur 100 ».
// Les exemples ne servent qu'aux bots, quand c'est leur tour de donner l'indice.
const THEMES = Object.fromEntries(Object.entries({
  "Tout le monde": `Froid|Chaud|Un igloo|Un bain tiède|Un volcan
Petit|Énorme|Une fourmi|Un vélo|Une baleine
Nul|Génial|Une panne d'Internet|Un sandwich triangle|Un voyage surprise
Mou|Dur|Un marshmallow|Une gomme|Un diamant
Lent|Rapide|Un escargot|Un vélo électrique|Une fusée
Léger|Lourd|Une plume|Une valise|Un éléphant
Silencieux|Bruyant|Une bibliothèque|Un aspirateur|Un concert de métal
Pas cher|Hors de prix|Un chewing-gum|Un téléphone d'occasion|Un yacht
Facile à faire|Impossible à faire|Des pâtes|Un marathon|Compter tous les grains de sable
Inutile|Indispensable|Un parapluie pour chien|Un grille-pain|L'eau
Triste|Joyeux|Un enterrement|Un lundi|Un mariage
Moche|Magnifique|Un rat mouillé|Un rond-point|Une aurore boréale
Ça sent mauvais|Ça sent bon|Des chaussettes de sport|Un livre neuf|Du pain chaud
Pas dangereux|Mortel|Un coussin|Une trottinette|Un requin affamé
Vieux|Moderne|Un dinosaure|Un lecteur CD|Une voiture sans chauffeur
Rare|Partout|Une éclipse|Un arc-en-ciel|Un pigeon
Ennuyeux|Passionnant|Regarder sécher la peinture|Un documentaire|Une finale aux tirs au but
Pas effrayant|Terrifiant|Un chaton|Un clown|Se réveiller dans un cercueil
Rugueux|Doux|Du papier de verre|Un jean|Un lapin
Fragile|Incassable|Une bulle de savon|Une assiette|Un coffre-fort
Sec|Mouillé|Le désert|Une serviette après la douche|L'océan
Fait pour l'été|Fait pour l'hiver|Un maillot de bain|Un parapluie|Un bonnet
Mauvais pour la santé|Bon pour la santé|La cigarette|Le fromage|Le brocoli
Ça se fait seul|Ça se fait en groupe|Lire|Jouer aux cartes|Une chorale
Sous-coté|Surcoté|La sieste|Les sushis|Le Nouvel An
Ça dure une seconde|Ça dure une éternité|Un éternuement|Un film|La file d'attente à La Poste
Pour les enfants|Pour les adultes|Un toboggan|Un jeu vidéo|Les impôts
Simple|Compliqué|Une cuillère|Une machine à laver|Un sous-marin
Calme|Stressant|Le yoga|Faire les courses un samedi|Un oral
Rond|Pointu|Un ballon|Un œuf|Une aiguille
Naturel|Artificiel|Un arbre|Du pain|Un robot
Tout le monde déteste|Tout le monde adore|Les moustiques|Les olives|Les vacances
Vide|Plein|Mon frigo le dimanche|Un bus à midi|Le métro à 18 h
Sale|Propre|Une poubelle|Une voiture|Une salle d'opération
Le matin|Le soir|Le café|Le goûter|Une boîte de nuit`,
  "Miam": `Pas bon|Délicieux|Des endives crues|Du riz nature|Une raclette
Salé|Sucré|Des chips|Une crêpe jambon-fromage-miel|De la barbe à papa
Pas épicé|Ça arrache|Un yaourt|Du saucisson au poivre|Un piment entier
Léger|Bourratif|Une salade|Un croque-monsieur|Une tartiflette
Malbouffe|Repas équilibré|Un burger triple|Des pâtes bolognaise|Du poisson vapeur
Petit-déjeuner|Dîner|Des céréales|Des œufs|Une fondue
Se mange avec les doigts|Se mange avec des couverts|Une pizza|Des frites|Une soupe
Pas cher|Repas de luxe|Des pâtes au beurre|Un resto italien|Du homard
Croquant|Fondant|Une carotte crue|Un cookie|Un moelleux au chocolat
Rate toujours|Impossible à rater|Un soufflé|Une omelette|Des coquillettes
Mauvaise garniture de pizza|Bonne garniture de pizza|De la banane|De l'ananas|De la mozzarella
Boisson d'enfant|Boisson d'adulte|Un sirop à l'eau|Un café au lait|Un whisky`,
  "Culture": `Mauvais film|Chef-d'œuvre|Un film catastrophe avec des requins volants|Un film de Noël|Le Parrain
Méchant|Gentil|Dark Vador|Rogue|Winnie l'ourson
Pas connu|Star mondiale|Mon voisin|Un présentateur météo|Michael Jackson
Personnage faible|Personnage surpuissant|Bambi|Batman|Superman
Film pour pleurer|Film pour rire|Titanic|Intouchables|Astérix et Obélix : Mission Cléopâtre
Chanson triste|Chanson de fête|Une ballade au piano|Un vieux tube des années 80|La chenille
Sport tranquille|Sport extrême|La pétanque|Le ski|Le saut en parachute
Mauvais super-pouvoir|Super-pouvoir incroyable|Parler aux huîtres|Voir dans le noir|Voyager dans le temps
Pas un sport|Vraiment un sport|Les échecs|Les fléchettes|La boxe
Pas de l'art|De l'art|Une liste de courses|Un tag|La Joconde
Appli inutile|Appli indispensable|Une appli lampe torche|Une appli de recettes|Une appli de GPS
Mauvais animal de compagnie|Bon animal de compagnie|Un crocodile|Un poisson rouge|Un chien
Métier tranquille|Métier épuisant|Testeur de matelas|Boulanger|Urgentiste
Mal payé|Trop payé|Stagiaire|Professeur|Footballeur
Jeu de hasard|Jeu de réflexion|La bataille|Le poker|Les échecs
Ville où passer|Ville où vivre|Une aire d'autoroute|Limoges|La ville de ses rêves
Inventé|Vrai|Les licornes|Les extraterrestres|Les ornithorynques
Moment honteux de l'histoire|Grand moment de l'histoire|Une guerre|La mode des années 80|Le premier pas sur la Lune
Émission idiote|Émission intelligente|Une télé-réalité|Un quiz|Un documentaire`,
  "Entre potes": `Mauvais cadeau|Bon cadeau|Un aspirateur|Une bougie|Un week-end surprise
Mauvaise excuse|Bonne excuse|Mon poisson a mangé mes clés|Il y avait des bouchons|Je suis à l'hôpital
Pas grave|Impardonnable|Arriver cinq minutes en retard|Oublier un anniversaire|Coucher avec ton ex
Mauvaise idée à 3 h du matin|Bonne idée à 3 h du matin|Écrire à son ex|Commander un kebab|Aller dormir
Mauvais premier rendez-vous|Premier rendez-vous parfait|Chez ses parents|Un bowling|Un pique-nique au coucher du soleil
Pas sexy|Sexy|Des sandales avec des chaussettes|Des lunettes|Une voix grave
Ringard|Stylé|Une banane autour de la taille|Une chemise à carreaux|Une veste en cuir
Ça se dit à sa mère|Ça ne se dit pas à sa mère|J'ai bien mangé|Je me suis fait virer|J'ai fini au poste
Défaut mignon|Défaut insupportable|Rire trop fort|Être tout le temps en retard|Mentir sans arrêt
Le pire coloc|Le coloc idéal|Quelqu'un qui joue de la batterie|Quelqu'un de maniaque|Quelqu'un qui cuisine pour tous
Drapeau rouge|Drapeau vert|Fouiller ton téléphone|Vivre chez ses parents|Bien parler de ses ex
Mauvais surnom|Bon surnom|Mon petit furoncle|Doudou|Champion
Normal à 10 ans|Normal à 30 ans|Croire au père Noël|Jouer aux petites voitures|Parler de son dos
Mauvais endroit pour s'endormir|Bon endroit pour s'endormir|Au volant|Dans un train|Dans un hamac
Raison nulle de rompre|Bonne raison de rompre|Il mâche trop fort|On ne rit plus ensemble|Une tromperie
Ça ne m'énerve pas|Ça me rend fou|La pluie|Les gens qui marchent lentement|Un message lu sans réponse
Personne ne le fait|Tout le monde le fait en secret|Manger du sable|Parler tout seul|Chercher son nom sur Internet
Mauvais prénom de bébé|Bon prénom de bébé|Gertrude-Kevin|Marcel|Louise
Mauvaise chanson de karaoké|Bonne chanson de karaoké|Un opéra en allemand|Un slow|Un tube de Céline Dion
On l'oublie vite|On s'en souvient toute sa vie|Un mardi|Des vacances en famille|Son premier baiser
Achat raisonnable|Achat débile|Une poêle|Une quatrième paire de baskets|Une statue de soi en bronze
Mauvais départ en vacances|Départ de rêve|Oublier son passeport|Trois heures de bouchons|Être surclassé
Rien à craindre|On va avoir des ennuis|Traverser au feu vert|Entrer sans billet|Insulter un policier
Talent inutile|Talent utile|Roter l'alphabet|Siffler avec les doigts|Savoir réparer une voiture`,
  "Trash": `Pas dégoûtant|Immonde|Un cheveu sur un pull|Un vieux chewing-gum sous la table|Du vomi dans une chaussure
Pet discret|Pet de légende|Un pet dans l'eau|Un pet sur une chaise en bois|Un pet pendant une minute de silence
Un peu bourré|Coma|Rire pour rien|Chanter sur une table|Dormir dans l'entrée de l'immeuble
Pas un crime|Prison à vie|Finir le jus d'orange|Voler un vélo|Cacher un corps
Mort digne|Mort ridicule|Vieux, dans son lit|Une chute dans l'escalier|Étouffé par un bonbon en forme de cœur
Endroit où on peut faire pipi|Endroit interdit|Des toilettes|Une piscine|Le bénitier d'une église
Mauvais amant|Bon amant|Quelqu'un qui garde ses chaussettes|Quelqu'un qui rit tout le temps|Quelqu'un qui prend son temps
Pas gênant|La honte totale|Éternuer|Appeler le prof maman|Se retrouver nu devant ses beaux-parents
Insulte gentille|Insulte violente|Patate|Abruti|Ce qu'on crie au volant
Gueule de bois légère|Plus jamais je bois|Une bière en terrasse|Un mariage|Une semaine de festival
Ça se lèche|Ça ne se lèche surtout pas|Une glace|Un timbre|Une barre de métro
Pas un texto à regretter|Le pire texto à 4 h du matin|Bonne nuit|Tu dors ?|Tu me manques, à son patron
Ça ne gratte pas|Ça gratte horriblement|De la soie|Un pull en laine|Des morpions
Infidélité ? Non|Infidélité ? Oui|Dire bonjour|Liker toutes ses photos|Partir en week-end à deux`,
}).map(([genre, texte]) => [genre, texte.split("\n").map(l => { const [gauche, droite, ...idees] = l.split("|"); return { cle: gauche + " / " + droite, gauche, droite, idees }; })]));
