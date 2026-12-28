// Les paires de mots. Chaque ligne : deux mots proches, un pour les civils et l'autre pour les undercovers (tirage au sort).
// Pour ajouter une paire : ajouter une ligne dans la bonne catégorie.
const MOTS = {
  "À table": `
Pizza / Quiche
Kebab / Tacos
Raclette / Fondue
Nutella / Confiture
Croissant / Pain au chocolat
Café / Thé
Bière / Cidre
Coca / Ice tea
Ketchup / Mayonnaise
Burger / Sandwich
Sushi / Maki
Crêpe / Gaufre
Frites / Chips
Fraise / Framboise
Citron / Pamplemousse
Glace / Sorbet
Camembert / Roquefort
Pâtes / Riz
Champagne / Vin blanc
Vodka / Rhum
Miel / Sirop d'érable
Pop-corn / Barbe à papa
Couscous / Paella
Lasagnes / Gratin
Omelette / Œuf au plat
Avocat / Concombre
Pastèque / Melon
Banane / Mangue
Sucette / Chewing-gum
Baguette / Brioche
Soupe / Purée
Merguez / Saucisse
Moutarde / Wasabi
Mojito / Punch
Cookie / Brownie
Pomme / Poire
Abricot / Pêche
Cerise / Raisin
Orange / Clémentine
Kiwi / Fruit de la passion
Ananas / Noix de coco
Myrtille / Mûre
Prune / Quetsche
Figue / Datte
Litchi / Ramboutan
Citron vert / Pamplemousse rose
Carotte / Navet
Tomate / Poivron
Aubergine / Courgette
Salade / Épinards
Oignon / Échalote
Ail / Gingembre
Brocoli / Chou-fleur
Petits pois / Haricots verts
Lentilles / Pois chiches
Maïs / Blé
Radis / Betterave
Champignon / Truffe
Patate douce / Potiron
Artichaut / Asperge
Olive / Cornichon
Steak / Entrecôte
Jambon / Bacon
Poulet rôti / Dinde de Noël
Canard laqué / Magret
Chorizo / Saucisson
Boudin / Andouillette
Nuggets / Cordon bleu
Brochette / Kefta
Boulette de viande / Falafel
Saumon / Thon
Crevette / Langoustine
Huître / Moule
Calamar / Poulpe
Sardine / Anchois
Caviar / Tarama
Mozzarella / Burrata
Emmental / Comté
Chèvre frais / Feta
Brie / Coulommiers
Parmesan / Gruyère râpé
Kiri / Babybel
Beurre / Margarine
Yaourt / Fromage blanc
Œuf dur / Œuf à la coque
Pain de mie / Pain complet
Pita / Galette
Panini / Croque-monsieur
Hot-dog / Américain
Bagel / Bruschetta
Wrap / Burrito
Nachos / Guacamole
Fajitas / Chili con carne
Nems / Samoussa
Rouleau de printemps / Raviolis vapeur
Ramen / Pho
Bo bun / Pad thaï
Curry / Tajine
Riz cantonais / Risotto
Spaghetti / Tagliatelles
Raviolis / Gnocchis
Carbonara / Bolognaise
Pesto / Sauce tomate
Hachis parmentier / Moussaka
Blanquette / Pot-au-feu
Bœuf bourguignon / Coq au vin
Cassoulet / Choucroute
Tartiflette / Gratin dauphinois
Ratatouille / Tian de légumes
Soupe à l'oignon / Velouté
Taboulé / Salade de riz
Salade césar / Salade niçoise
Foie gras / Pâté
Escargots / Cuisses de grenouille
Tartare / Carpaccio
Sauce samouraï / Sauce algérienne
Sauce barbecue / Sauce burger
Harissa / Tabasco
Sel / Poivre
Sucre / Édulcorant
Cannelle / Vanille
Curcuma / Paprika
Basilic / Persil
Huile d'olive / Vinaigre
Farine / Levure
Chocolat noir / Chocolat au lait
Mousse au chocolat / Crème au chocolat
Fondant au chocolat / Moelleux
Tiramisu / Panna cotta
Crème brûlée / Flan
Éclair / Religieuse
Macaron / Meringue
Mille-feuille / Paris-brest
Tarte aux pommes / Tarte tatin
Cheesecake / Fraisier
Beignet / Donut
Churros / Chichi
Madeleine / Financier
Quatre-quarts / Cake
Pain d'épices / Spéculoos
Chausson aux pommes / Pain aux raisins
Bûche de Noël / Galette des rois
Chamallow / Guimauve
Carambar / Malabar
Fraise Tagada / Dragibus
Réglisse / Caramel
Nougat / Praline
Kinder Bueno / Kinder Surprise
Twix / Mars
Snickers / Lion
Oreo / Prince
M&M's / Smarties
Céréales / Muesli
Porridge / Semoule au lait
Compote / Pom'Potes
Milk-shake / Smoothie
Limonade / Eau gazeuse
Jus d'orange / Jus de pomme
Sirop de menthe / Diabolo grenadine
Orangina / Fanta
Red Bull / Monster
Expresso / Cappuccino
Chocolat chaud / Café au lait
Thé vert / Tisane
Thé glacé / Bubble tea
Vin rouge / Vin rosé
Whisky / Cognac
Tequila / Gin
Pastis / Martini
Spritz / Kir
Sangria / Vin chaud
Panaché / Monaco
Piña colada / Margarita
Shooter / Cul sec
Cacahuète / Noix de cajou
Pistache / Amande
Noisette / Châtaigne
Apéricubes / Curly
Pringles / Doritos
Apéro / Goûter
Petit-déjeuner / Brunch
Buffet à volonté / Self
Pique-nique / Plateau-repas
Entrée / Dessert
Fast-food / Food truck
Conserve / Ration militaire
Bouillon cube / Soupe en sachet
Pizza quatre fromages / Pizza hawaïenne
Glace à l'eau / Granité
Cornet / Esquimau`,
  "Animaux": `
Chat / Tigre
Chien / Loup
Requin / Dauphin
Pigeon / Mouette
Abeille / Guêpe
Cheval / Âne
Lapin / Hamster
Crocodile / Lézard
Grenouille / Crapaud
Panda / Koala
Singe / Gorille
Mouton / Chèvre
Araignée / Scorpion
Papillon / Libellule
Serpent / Ver de terre
Aigle / Hibou
Canard / Cygne
Rat / Écureuil
Pingouin / Phoque
Girafe / Autruche
Moustique / Mouche
Escargot / Tortue
Crabe / Homard
Baleine / Éléphant
Vache / Cochon
Dinosaure / Dragon
Renard / Blaireau
Poule / Dinde
Méduse / Pieuvre
Puce / Pou
Lion / Panthère
Guépard / Léopard
Hyène / Chacal
Ours brun / Ours polaire
Élan / Cerf
Biche / Chevreuil
Sanglier / Phacochère
Hippopotame / Rhinocéros
Zèbre / Okapi
Gazelle / Antilope
Buffle / Bison
Taureau / Bœuf
Veau / Agneau
Poulain / Poney
Chameau / Dromadaire
Lama / Alpaga
Kangourou / Wallaby
Chimpanzé / Orang-outan
Ouistiti / Lémurien
Paresseux / Tatou
Raton laveur / Mouffette
Castor / Loutre
Marmotte / Chien de prairie
Hérisson / Porc-épic
Taupe / Musaraigne
Souris / Gerbille
Cochon d'Inde / Chinchilla
Lièvre / Lapin nain
Furet / Hermine
Chauve-souris / Écureuil volant
Labrador / Golden retriever
Berger allemand / Husky
Caniche / Bichon
Chihuahua / Yorkshire
Bulldog / Carlin
Rottweiler / Doberman
Dalmatien / Beagle
Teckel / Cocker
Chat siamois / Chat persan
Chaton / Chiot
Corbeau / Pie
Moineau / Mésange
Perroquet / Perruche
Canari / Colombe
Vautour / Condor
Faucon / Buse
Chouette / Coucou
Flamant rose / Héron
Paon / Faisan
Oie / Canard colvert
Coq / Poussin
Pélican / Cigogne
Goéland / Albatros
Hirondelle / Martinet
Colibri / Libellule
Émeu / Dodo
Caille / Perdrix
Pic-vert / Rouge-gorge
Alligator / Caïman
Caméléon / Iguane
Gecko / Salamandre
Vipère / Couleuvre
Cobra / Python
Tortue de mer / Tortue de terre
Triton / Têtard
Orque / Cachalot
Phoque / Otarie
Morse / Lamantin
Espadon / Poisson-scie
Raie / Requin-marteau
Piranha / Barracuda
Poisson rouge / Poisson-clown
Truite / Brochet
Carpe / Silure
Anguille / Murène
Hippocampe / Étoile de mer
Oursin / Corail
Bernard-l'ermite / Tourteau
Plancton / Krill
Fourmi / Termite
Cafard / Scarabée
Coccinelle / Punaise
Criquet / Sauterelle
Cigale / Grillon
Mante religieuse / Phasme
Chenille / Mille-pattes
Mygale / Tarentule
Tique / Sangsue
Bourdon / Frelon
Papillon de nuit / Mite
Luciole / Ver luisant
Limace / Escargot de Bourgogne
Mammouth / Tigre à dents de sabre
T-Rex / Vélociraptor
Diplodocus / Tricératops
Licorne / Pégase
Yéti / Bigfoot
Loup-garou / Minotaure
Griffe / Sabot
Aile / Nageoire
Bec / Museau
Queue / Crinière
Plume / Fourrure
Nid / Terrier
Niche / Panier
Laisse / Collier
Croquettes / Pâtée
Litière / Bac à sable
Aquarium / Vivarium
Ruche / Fourmilière
Toile d'araignée / Cocon
Troupeau / Meute
Dompteur / Dresseur
Vétérinaire / Toiletteur
Refuge / Animalerie
Miauler / Aboyer
Hennir / Braire
Hibernation / Migration`,
  "Tous les jours": `
Douche / Bain
Lit / Canapé
Téléphone / Ordinateur
Parapluie / Imperméable
Brosse à dents / Peigne
Savon / Shampoing
Lunettes / Lentilles
Montre / Bracelet
Chaussettes / Chaussons
Jean / Jogging
Casquette / Bonnet
Couteau / Ciseaux
Miroir / Fenêtre
Clé / Badge
Porte-monnaie / Sac à main
Oreiller / Couette
Voiture / Moto
Vélo / Trottinette
Bus / Tramway
Train / Avion
Ascenseur / Escalator
Aspirateur / Balai
Frigo / Congélateur
Four / Micro-ondes
Bougie / Lampe
Papier toilette / Mouchoir
Rideau / Volet
Stylo / Crayon
Livre / Magazine
Réveil / Alarme
Parfum / Déodorant
Rasoir / Pince à épiler
Écharpe / Cravate
Tongs / Claquettes
Machine à laver / Lave-vaisselle
Télécommande / Manette
Poubelle / Toilettes
Coiffeur / Barbier
Sieste / Grasse matinée
Tatouage / Piercing
Brosse à cheveux / Lisseur
Sèche-cheveux / Fer à friser
Dentifrice / Bain de bouche
Fil dentaire / Cure-dent
Gel douche / Bain moussant
Serviette / Peignoir
Éponge / Gant de toilette
Coton-tige / Lingette
Crème solaire / Après-soleil
Maquillage / Démaquillant
Rouge à lèvres / Baume à lèvres
Vernis / Faux ongles
Mascara / Fond de teint
Gel coiffant / Laque
Mousse à raser / Après-rasage
Lavabo / Évier
Robinet / Pommeau de douche
Baignoire / Jacuzzi
Chaise / Tabouret
Fauteuil / Pouf
Armoire / Commode
Étagère / Bibliothèque murale
Tiroir / Placard
Matelas / Sommier
Lit superposé / Canapé-lit
Drap / Housse de couette
Plaid / Couverture
Tapis / Moquette
Lampe de chevet / Lampadaire
Lustre / Applique
Ampoule / Néon
Interrupteur / Prise
Rallonge / Multiprise
Chauffage / Climatisation
Radiateur / Cheminée
Ventilateur / Éventail
Bouilloire / Cafetière
Grille-pain / Gaufrier
Mixeur / Robot de cuisine
Poêle / Casserole
Fourchette / Cuillère
Assiette / Bol
Verre / Tasse
Paille / Petite cuillère
Plateau / Planche à découper
Tire-bouchon / Décapsuleur
Ouvre-boîte / Épluche-légumes
Passoire / Entonnoir
Film plastique / Papier alu
Tupperware / Bento
Gourde / Thermos
Torchon / Essuie-tout
Nappe / Set de table
Liquide vaisselle / Produit lave-vitres
Javel / Vinaigre blanc
Lessive / Adoucissant
Fer à repasser / Défroisseur
Étendoir / Sèche-linge
Pince à linge / Cintre
Balai-brosse / Serpillière
Pelle / Balayette
Sac poubelle / Sac de courses
Valise / Sac à dos
Trousse de toilette / Trousse d'école
Cartable / Mallette
Porte-clés / Mousqueton
Cadenas / Antivol
Sonnette / Interphone
Paillasson / Porte-manteau
Boîte aux lettres / Colis
Timbre / Enveloppe
Carte postale / Faire-part
Calendrier / Agenda
Horloge / Minuteur
Boussole / GPS
Lampe torche / Lampe frontale
Briquet / Allumettes
Cigarette / Vapoteuse
Cendrier / Paquet de clopes
Pile / Batterie externe
Chargeur / Câble USB
Écouteurs / Casque audio
Enceinte / Barre de son
Tablette / Liseuse
Clavier / Souris d'ordinateur
Imprimante / Photocopieuse
Clé USB / Disque dur
Appareil photo / Caméra
Trépied / Perche à selfie
Montre connectée / Bracelet connecté
Carte bancaire / Chèque
Pièce / Billet
Tirelire / Coffre-fort
Ticket de caisse / Facture
Carte de fidélité / Bon de réduction
Carte d'identité / Passeport
Médicament / Vitamine
Pansement / Bandage
Thermomètre / Balance
Bouillotte / Couverture chauffante
Biberon / Tétine
Couche / Pot de bébé
Poussette / Porte-bébé
Doudou / Peluche
Berceau / Parc pour bébé
Dé à coudre / Aiguille
Fil / Ficelle
Bouton / Fermeture éclair
Scotch / Colle
Trombone / Agrafe
Gomme / Correcteur
Règle / Équerre
Feutre / Surligneur
Cahier / Classeur
Post-it / Pense-bête
Ménage / Rangement
Vaisselle / Lessive
Repassage / Couture
Courses / Shopping
Arrosoir / Tuyau d'arrosage
Pot de fleurs / Vase
Plante verte / Cactus
Rouleau de papier cadeau / Ruban
Loupe / Jumelles
Boule Quies / Masque de nuit`,
  "Lieux": `
Plage / Piscine
Montagne / Volcan
Hôpital / Pharmacie
Cinéma / Théâtre
Boîte de nuit / Bar
Prison / École
Camping / Hôtel
Supermarché / Marché
Château / Manoir
Forêt / Jungle
Désert / Savane
Paris / Londres
Marseille / Nice
Espagne / Italie
Zoo / Cirque
Église / Mosquée
Aéroport / Gare
Ferme / Écurie
Bibliothèque / Librairie
Salle de sport / Stade
Cimetière / Maison hantée
Parc d'attractions / Fête foraine
Casino / Tabac
Île / Bateau
Lune / Mars
Cave / Grenier
Garage / Parking
Restaurant / Cantine
Musée / Galerie
New York / Los Angeles
Balcon / Terrasse
Lac / Rivière
Lyon / Bordeaux
Lille / Strasbourg
Toulouse / Montpellier
Nantes / Rennes
Cannes / Saint-Tropez
Bretagne / Normandie
Alsace / Lorraine
Corse / Sardaigne
Alpes / Pyrénées
Guadeloupe / Martinique
Réunion / Maurice
Tahiti / Bora Bora
Rome / Venise
Barcelone / Madrid
Lisbonne / Porto
Berlin / Munich
Amsterdam / Bruxelles
Prague / Budapest
Athènes / Istanbul
Moscou / Saint-Pétersbourg
Dubaï / Abou Dabi
Marrakech / Casablanca
Tunis / Alger
Le Caire / Louxor
Tokyo / Kyoto
Pékin / Shanghai
Bangkok / Bali
Séoul / Hong Kong
Las Vegas / Miami
San Francisco / Seattle
Montréal / Québec
Rio / Buenos Aires
Mexico / Cancún
Sydney / Melbourne
Suisse / Belgique
Allemagne / Autriche
Portugal / Brésil
Norvège / Suède
Islande / Groenland
Irlande / Écosse
Grèce / Croatie
Pologne / Ukraine
Russie / Alaska
Maroc / Tunisie
Sénégal / Côte d'Ivoire
Égypte / Jordanie
Inde / Pakistan
Japon / Corée
Chine / Taïwan
Thaïlande / Vietnam
Australie / Nouvelle-Zélande
Canada / États-Unis
Argentine / Chili
Pôle Nord / Pôle Sud
Tour Eiffel / Arc de triomphe
Notre-Dame / Sacré-Cœur
Louvre / Château de Versailles
Champs-Élysées / Place de la Concorde
Mont Saint-Michel / Carcassonne
Mont Blanc / Everest
Tour de Pise / Colisée
Big Ben / London Eye
Statue de la Liberté / Empire State Building
Golden Gate / Pont de Brooklyn
Pyramides / Sphinx
Taj Mahal / Grande Muraille
Machu Picchu / Stonehenge
Sahara / Vallée de la Mort
Amazonie / Congo
Méditerranée / Atlantique
Seine / Loire
Nil / Gange
Disneyland / Parc Astérix
Puy du Fou / Futuroscope
Cascade / Source
Falaise / Canyon
Grotte / Tunnel
Marais / Étang
Glacier / Banquise
Prairie / Champ
Colline / Dune
Oasis / Mirage
Archipel / Presqu'île
Port / Marina
Phare / Moulin
Barrage / Écluse
Digue / Quai
Pont / Passerelle
Rond-point / Carrefour
Autoroute / Route nationale
Péage / Douane
Station-service / Aire de repos
Trottoir / Piste cyclable
Ruelle / Impasse
Place du village / Parvis
Mairie / Préfecture
Tribunal / Commissariat
Caserne / Base militaire
Ambassade / Consulat
Banque / Bureau de poste
Boulangerie / Pâtisserie
Boucherie / Poissonnerie
Épicerie / Supérette
Centre commercial / Brocante
Pressing / Laverie
Garage auto / Contrôle technique
Kiosque / Bureau de tabac
Café / Salon de thé
Pub / Brasserie
Pizzeria / Crêperie
Kebab / Snack
Auberge de jeunesse / Gîte
Palace / Motel
Chalet / Cabane
Igloo / Tipi
Tente / Caravane
Villa / Pavillon
Studio / Loft
Immeuble / Gratte-ciel
Cité / Lotissement
Ascenseur panoramique / Téléphérique
Maternelle / Crèche
Collège / Lycée
Université / Internat
Amphithéâtre / Salle de classe
Cour de récré / Terrain de foot
Gymnase / Vestiaire
Patinoire / Piste de ski
Bowling / Salle d'arcade
Spa / Hammam
Sauna / Bain à remous
Planétarium / Observatoire
Opéra / Salle de concert
Coulisses / Scène
Monastère / Abbaye
Cathédrale / Chapelle
Synagogue / Temple
Catacombes / Crypte
Morgue / Crématorium
Bunker / Donjon
Cachot / Oubliettes
Tour / Rempart
Ruines / Château fort
Vestiges / Site archéologique
Usine / Entrepôt
Chantier / Carrière
Mine / Forage
Laboratoire / Bloc opératoire
Salle d'attente / Urgences
Maison de retraite / Hospice
Cabinet dentaire / Cabinet médical
Cuisine / Salle à manger
Salon / Chambre
Salle de bain / Buanderie
Couloir / Escalier
Véranda / Serre
Jardin / Potager
Pelouse / Cour
Piscine municipale / Parc aquatique
Zone 51 / Triangle des Bermudes
Paradis / Enfer
Atlantide / Eldorado
Espace / Trou noir
Station spatiale / Fusée
Soleil / Étoile
Jupiter / Saturne`,
  "Écrans et stars": `
Batman / Spider-Man
Harry Potter / Le Seigneur des anneaux
Mario / Sonic
Netflix / YouTube
Instagram / Snapchat
TikTok / Twitch
Naruto / Dragon Ball
Pikachu / Bulbizarre
Minecraft / Roblox
Fortnite / Call of Duty
FIFA / Rocket League
GTA / Mafia
Titanic / Pirates des Caraïbes
Shrek / Hulk
Astérix / Obélix
Star Wars / Star Trek
Les Simpson / South Park
Cendrillon / Blanche-Neige
Joker / Pennywise
Dark Vador / Voldemort
James Bond / Sherlock Holmes
Koh-Lanta / Fort Boyard
The Voice / Danse avec les stars
Squid Game / Hunger Games
La Reine des neiges / Raiponce
Jurassic Park / King Kong
Beyoncé / Rihanna
Mbappé / Zidane
Messi / Ronaldo
Zombie / Vampire
Sorcière / Fée
Fantôme / Squelette
Among Us / Loup-garou
Podcast / Radio
Spotify / Deezer
Discord / WhatsApp
Superman / Captain America
Iron Man / Black Panther
Thor / Loki
Wonder Woman / Catwoman
Deadpool / Wolverine
Venom / Carnage
Thanos / Galactus
Flash / Sonic
Aquaman / Poséidon
Ant-Man / La Guêpe
Les Avengers / La Ligue des justiciers
Robin / Alfred
Docteur Strange / Gandalf
Hermione / Ron Weasley
Dumbledore / Merlin
Hagrid / Chewbacca
Poudlard / Beauxbâtons
Frodon / Bilbon
Gollum / Dobby
Legolas / Peter Pan
Yoda / Maître Splinter
Luke Skywalker / Han Solo
Sabre laser / Baguette magique
Indiana Jones / Lara Croft
Jack Sparrow / Capitaine Crochet
Terminator / Robocop
Alien / Predator
E.T. / Stitch
Matrix / Inception
Avatar / Interstellar
Retour vers le futur / Ghostbusters
Rocky / Rambo
Le Parrain / Scarface
Fast and Furious / Taxi
Mission impossible / Kingsman
John Wick / Transporter
Gladiator / Troie
Le Roi Lion / Le Livre de la jungle
Bambi / Dumbo
Nemo / Dory
Toy Story / Cars
Ratatouille / Là-haut
Les Indestructibles / Les Minions
Kung Fu Panda / Zootopie
Vaiana / Mulan
Aladdin / Hercule
La Petite Sirène / La Belle et la Bête
Pocahontas / Mérida
Pinocchio / Geppetto
Mickey / Bugs Bunny
Donald / Daffy Duck
Minnie / Daisy
Dingo / Pluto
Winnie l'ourson / Paddington
Porcinet / Tigrou
Tom et Jerry / Titi et Grosminet
Scooby-Doo / Garfield
Bob l'éponge / Patrick
Dora / Babouche
Peppa Pig / Oui-Oui
Totally Spies / Code Lyoko
Titeuf / Le Petit Nicolas
Tintin / Spirou
Milou / Idéfix
Gaston Lagaffe / Boule et Bill
Lucky Luke / Les Dalton
Schtroumpfs / Télétubbies
Barbapapa / Casimir
One Piece / Bleach
Luffy / Zoro
Goku / Vegeta
Sasuke / Itachi
L'Attaque des titans / Death Note
Demon Slayer / Jujutsu Kaisen
Hunter x Hunter / My Hero Academia
Olive et Tom / Nicky Larson
Pikachu / Totoro
Salamèche / Carapuce
Dracaufeu / Tortank
Ronflex / Mewtwo
Pokéball / Boule de cristal
Yu-Gi-Oh / Pokémon
Sailor Moon / Sakura
Luigi / Toad
Bowser / Donkey Kong
Princesse Peach / Princesse Zelda
Yoshi / Kirby
Mario Kart / Crash Team Racing
Tetris / Pac-Man
Les Sims / Animal Crossing
League of Legends / Dota
Counter-Strike / Valorant
Overwatch / Apex Legends
Assassin's Creed / Prince of Persia
Resident Evil / Silent Hill
God of War / Dark Souls
Candy Crush / Angry Birds
Clash of Clans / Clash Royale
Pokémon Go / Brawl Stars
Guitar Hero / Just Dance
PlayStation / Xbox
Nintendo Switch / Game Boy
Breaking Bad / Better Call Saul
Game of Thrones / Vikings
Stranger Things / Dark
La Casa de Papel / Prison Break
Lupin / Sherlock
Peaky Blinders / Les Soprano
Friends / How I Met Your Mother
The Office / Brooklyn Nine-Nine
Les Experts / NCIS
Dr House / Grey's Anatomy
The Walking Dead / The Last of Us
Mercredi / La Famille Addams
Black Mirror / Westworld
Malcolm / Ma famille d'abord
Kaamelott / Les Visiteurs
Plus belle la vie / Demain nous appartient
Scènes de ménages / Un gars, une fille
H / Caméra Café
Futurama / Rick et Morty
Family Guy / American Dad
Top Chef / Le Meilleur Pâtissier
Pékin Express / La Carte aux trésors
Les Marseillais / Secret Story
L'amour est dans le pré / Mariés au premier regard
Qui veut gagner des millions / Le Maillon faible
Les Douze Coups de midi / N'oubliez pas les paroles
La Roue de la fortune / Le Juste Prix
Intervilles / Ninja Warrior
Star Academy / La Nouvelle Star
Burger Quiz / Question pour un champion
Le Dîner de cons / Le Père Noël est une ordure
La Grande Vadrouille / Le Gendarme de Saint-Tropez
Intouchables / Bienvenue chez les Ch'tis
Les Bronzés / Les Charlots
OSS 117 / Brice de Nice
Omar Sy / Jamel Debbouze
Gad Elmaleh / Kev Adams
Dany Boon / Franck Dubosc
Jean Dujardin / Gilles Lellouche
Louis de Funès / Bourvil
Gérard Depardieu / Jean Reno
Marion Cotillard / Léa Seydoux
Brad Pitt / Leonardo DiCaprio
Tom Cruise / Tom Hanks
Johnny Depp / Orlando Bloom
Will Smith / Eddie Murphy
Dwayne Johnson / Vin Diesel
Sylvester Stallone / Arnold Schwarzenegger
Jackie Chan / Bruce Lee
Angelina Jolie / Scarlett Johansson
Zendaya / Tom Holland
Marilyn Monroe / Audrey Hepburn
Taylor Swift / Ariana Grande
Lady Gaga / Katy Perry
Justin Bieber / Harry Styles
Michael Jackson / Prince
Elvis Presley / Johnny Hallyday
Freddie Mercury / David Bowie
Les Beatles / Les Rolling Stones
Daft Punk / Justice
David Guetta / DJ Snake
Eminem / 50 Cent
Drake / Travis Scott
Kanye West / Jay-Z
Booba / Kaaris
Jul / SCH
PNL / Bigflo et Oli
Ninho / Gazo
Damso / Nekfeu
Orelsan / Gringe
Soprano / Black M
Stromae / Angèle
Aya Nakamura / Wejdene
Céline Dion / Mylène Farmer
Zaz / Louane
Vianney / Kendji Girac
Edith Piaf / Charles Aznavour
Squeezie / Cyprien
Norman / Mister V
Michou / Inoxtag
McFly et Carlito / Joueur du Grenier
ZeratoR / Gotaga
Amixem / Mastu
MrBeast / PewDiePie
Léna Situations / EnjoyPhoenix
Cyril Hanouna / Nagui
Jean-Pierre Foucault / Jean-Luc Reichmann
Denis Brogniart / Stéphane Plaza
Cyril Lignac / Philippe Etchebest
Facebook / Twitter
Skype / FaceTime
Google / Wikipédia
Siri / Alexa
Amazon / Vinted
Uber Eats / Deliveroo
Airbnb / Booking
Le Bon Coin / eBay
Story / Reel
Like / Commentaire
Abonné / Follower
Hashtag / Arobase
Mème / GIF
Emoji / Sticker
Filtre / Photomontage
Live / Replay
Bande-annonce / Générique
Cinéma en 3D / Réalité virtuelle
Film d'horreur / Thriller
Comédie romantique / Drame
Dessin animé / Manga
Sous-titres / Doublage
Oscar / César
Paparazzi / Fan
Autographe / Dédicace
Spoiler / Rumeur
Mot de passe / Code PIN
Wi-Fi / Bluetooth
Hacker / Virus
Intelligence artificielle / Robot`,
  "Sports et loisirs": `
Football / Rugby
Tennis / Badminton
Ski / Snowboard
Boxe / Judo
Basket / Handball
Natation / Plongée
Pétanque / Bowling
Billard / Fléchettes
Poker / Belote
Échecs / Dames
Monopoly / La Bonne Paye
Uno / Skyjo
Cache-cache / Chat perché
Guitare / Violon
Piano / Accordéon
Batterie / Tambour
Karaoké / Concert
Musculation / Yoga
Course à pied / Randonnée
Surf / Paddle
Saut à l'élastique / Parachute
Pêche / Chasse
Karting / Auto tamponneuse
Escalade / Trampoline
Dessin / Peinture
Photo / Selfie
Arbitre / Entraîneur
Penalty / Coup franc
Tour de France / Formule 1
Golf / Mini-golf
Escape game / Laser game
Volley / Beach-volley
Ping-pong / Squash
Baseball / Cricket
Hockey sur glace / Curling
Football américain / Rugby à sept
Water-polo / Natation synchronisée
Futsal / Baby-foot
Karaté / Taekwondo
Lutte / Sumo
MMA / Kickboxing
Escrime / Kendo
Tir à l'arc / Tir à la carabine
Javelot / Lancer du poids
Saut en hauteur / Saut à la perche
Saut en longueur / Triple saut
Sprint / Relais
Marathon / Trail
Triathlon / Décathlon
Haies / Steeple
VTT / BMX
Skateboard / Roller
Trottinette électrique / Gyropode
Équitation / Polo
Tiercé / Corrida
Canoë / Kayak
Aviron / Voile
Planche à voile / Kitesurf
Wakeboard / Ski nautique
Bodyboard / Bouée tractée
Apnée / Tuba
Ski de fond / Raquettes
Luge / Bobsleigh
Patinage artistique / Danse classique
Alpinisme / Via ferrata
Spéléologie / Canyoning
Accrobranche / Tyrolienne
Parapente / Deltaplane
Montgolfière / ULM
Moto-cross / Quad
Rallye / Karting en salle
Formule 1 / Moto GP
Gymnastique / Trampoline olympique
Pilates / Stretching
Zumba / Aérobic
Crossfit / Circuit training
Pompes / Abdos
Tractions / Dips
Squat / Gainage
Haltères / Kettlebell
Tapis de course / Vélo elliptique
Corde à sauter / Hula hoop
Échauffement / Étirement
Hip-hop / Breakdance
Salsa / Tango
Valse / Rock
Claquettes / Flamenco
Pole dance / Cirque
Jonglage / Magie
Majorette / Pom-pom girl
Ballon d'or / Coupe du monde
Jeux olympiques / Championnat du monde
Ligue des champions / Ligue 1
PSG / OM
Real Madrid / Barça
Neymar / Pelé
Maradona / Platini
Griezmann / Giroud
Benzema / Ribéry
Nadal / Federer
Djokovic / Alcaraz
Serena Williams / Amélie Mauresmo
Usain Bolt / Carl Lewis
Teddy Riner / Tony Parker
Michael Jordan / LeBron James
Mike Tyson / Mohamed Ali
Antoine Dupont / Sébastien Chabal
Léon Marchand / Michael Phelps
Hamilton / Verstappen
Gardien de but / Défenseur
Attaquant / Milieu de terrain
Capitaine / Remplaçant
Carton jaune / Carton rouge
Hors-jeu / Faute
Corner / Touche
Tir au but / Prolongation
But / Essai
Smash / Service
Dribble / Passement de jambes
Panier à trois points / Dunk
K.-O. / Abandon
Médaille d'or / Médaille d'argent
Trophée / Coupe
Supporter / Ultra
Maillot de foot / Écharpe de supporter
Crampons / Protège-tibias
Sifflet / Chronomètre
Raquette / Batte
Filet / Panier
Dopage / Triche
Scrabble / Boggle
Trivial Pursuit / Time's Up
Dixit / Mysterium
Dobble / Jungle Speed
Mille Bornes / Bataille navale
Puissance 4 / Morpion
Jenga / Mikado
Petits chevaux / Jeu de l'oie
Dominos / Mah-jong
Puzzle / Rubik's Cube
Mots croisés / Sudoku
Mots fléchés / Mots mêlés
Tarot / Rami
Blackjack / Roulette
Président / Huit américain
Bluff / Poker menteur
Machine à sous / Flipper
Cartes Pokémon / Cartes Magic
Lego / Playmobil
Barbie / Polly Pocket
Billes / Toupies
Yo-yo / Hand spinner
Pogs / Scoubidous
Cerf-volant / Frisbee
Pistolet à eau / Bombe à eau
Paintball / Airsoft
Colin-maillard / Un, deux, trois, soleil
Marelle / Élastique
Balle au prisonnier / Béret
Touche-touche / Gendarmes et voleurs
Chasse au trésor / Course d'orientation
Bras de fer / Pouce de fer
Pierre-feuille-ciseaux / Pile ou face
Devinette / Charade
Mimes / Pictionary
Karaoké / Blind test
Flûte / Clarinette
Trompette / Saxophone
Harpe / Violoncelle
Guitare électrique / Basse
Ukulélé / Banjo
Orgue / Synthétiseur
Harmonica / Cornemuse
Triangle / Maracas
Tam-tam / Djembé
Chef d'orchestre / DJ
Chorale / Fanfare
Solo / Duo
Refrain / Couplet
Vinyle / CD
Jazz / Blues
Techno / House
Reggae / Dancehall
Metal / Punk
Raï / Zouk
Opéra / Comédie musicale
Festival / Rave
Poterie / Sculpture
Tricot / Crochet
Origami / Scrapbooking
Coloriage / Graffiti
Aquarelle / Peinture à l'huile
Portrait / Caricature
Jardinage / Bricolage
Collection de timbres / Collection de pièces
Astronomie / Ornithologie
Camping sauvage / Bivouac
Feu de camp / Barbecue sur la plage
Bronzette / Farniente
Château de sable / Bonhomme de neige
Bataille de boules de neige / Bataille d'oreillers
Lecture / Écriture
Journal intime / Blog
Roman / Nouvelle
Bande dessinée / Comics
Poème / Chanson
Théâtre d'impro / Stand-up
Cinéma en plein air / Drive-in
Méditation / Hypnose`,
  "Gens et métiers": `
Policier / Militaire
Pompier / Ambulancier
Médecin / Infirmier
Professeur / Directeur
Boulanger / Pâtissier
Avocat / Juge
Acteur / Mannequin
Plombier / Électricien
Président / Roi
Facteur / Livreur
Magicien / Clown
Pirate / Cow-boy
Espion / Détective
Voleur / Tueur à gages
Dentiste / Ophtalmo
Serveur / Barman
Banquier / Comptable
Astronaute / Pilote
Influenceur / Youtubeur
Bébé / Ado
Belle-mère / Grand-mère
Voisin / Colocataire
Meilleur ami / Frère
Ex / Crush
Père Noël / Lutin
Ninja / Samouraï
Dieu / Diable
Jumeaux / Sosie
Stagiaire / Alternant
Videur / Garde du corps
Gendarme / CRS
Gardien de prison / Vigile
Shérif / Marshal
Pompier volontaire / Secouriste
Chirurgien / Anesthésiste
Kiné / Ostéopathe
Psychologue / Psychiatre
Pédiatre / Sage-femme
Pharmacien / Chimiste
Vétérinaire de campagne / Éleveur
Aide-soignant / Brancardier
Maître d'école / Animateur
Prof de sport / Coach sportif
Prof de maths / Prof de physique-chimie
Surveillant / Proviseur
Étudiant / Lycéen
Boucher / Charcutier
Poissonnier / Pêcheur
Fromager / Crémier
Primeur / Maraîcher
Fleuriste / Jardinier
Agriculteur / Vigneron
Berger / Fermier
Bûcheron / Garde forestier
Cuisinier / Plongeur
Pizzaïolo / Glacier
Sommelier / Caviste
Maçon / Carreleur
Peintre en bâtiment / Plâtrier
Menuisier / Charpentier
Couvreur / Ramoneur
Serrurier / Vitrier
Mécanicien / Carrossier
Garagiste / Pompiste
Soudeur / Forgeron
Architecte / Décorateur
Ingénieur / Technicien
Informaticien / Développeur
Graphiste / Illustrateur
Photographe / Cadreur
Journaliste / Présentateur télé
Animateur radio / Commentateur sportif
Écrivain / Scénariste
Poète / Parolier
Chanteur / Musicien
Rappeur / Slameur
Danseur / Chorégraphe
Comédien / Humoriste
Cascadeur / Doublure
Réalisateur / Producteur
Figurant / Second rôle
Styliste / Couturier
Mannequin de vitrine / Statue de cire
Esthéticienne / Maquilleur
Tatoueur / Perceur
Bijoutier / Horloger
Antiquaire / Brocanteur
Libraire / Bibliothécaire
Caissier / Vendeur
Chef de rayon / Manutentionnaire
Commercial / Démarcheur
Standardiste / Secrétaire
Patron / Chef d'équipe
Actionnaire / Trader
Agent immobilier / Notaire
Assureur / Conseiller bancaire
Huissier / Commissaire-priseur
Maire / Député
Ministre / Premier ministre
Reine / Princesse
Empereur / Pharaon
Prince / Chevalier
Ambassadeur / Diplomate
Procureur / Témoin
Suspect / Coupable
Otage / Prisonnier
Pickpocket / Cambrioleur
Dealer / Contrebandier
Mafieux / Gangster
Arnaqueur / Tricheur
Faussaire / Imposteur
Agent secret / Agent double
Sniper / Démineur
Général / Colonel
Parachutiste / Pilote de chasse
Marin / Sous-marinier
Capitaine de bateau / Commandant de bord
Hôtesse de l'air / Contrôleur
Chauffeur de taxi / Chauffeur de bus
Routier / Camionneur
Conducteur de train / Machiniste
Moniteur d'auto-école / Inspecteur du permis
Moniteur de ski / Maître-nageur
Guide touristique / Guide de montagne
Réceptionniste / Concierge
Femme de ménage / Majordome
Baby-sitter / Nounou
Éboueur / Balayeur
Facteur à vélo / Coursier
Déménageur / Docker
Croque-mort / Fossoyeur
Prêtre / Pasteur
Imam / Rabbin
Moine / Nonne
Pape / Évêque
Bouddha / Dalaï-lama
Voyante / Astrologue
Sorcier / Druide
Illusionniste / Mentaliste
Jongleur / Trapéziste
Mime de rue / Statue vivante
Père / Beau-père
Oncle / Cousin
Tante / Marraine
Papi / Mamie
Grande sœur / Petite sœur
Fils unique / Orphelin
Jumeau / Clone
Mari / Fiancé
Célibataire / Veuf
Amant / Maîtresse
Meilleure amie / Confidente
Ennemi / Rival
Correspondant / Expatrié
Inconnu / Touriste
Locataire / Propriétaire
Squatteur / Sans-abri
Milliardaire / Gagnant du Loto
Star / Influenceur
Leader / Suiveur
Geek / Nerd
Gothique / Punk
Hippie / Bobo
Hipster / Bûcheron
Rebelle / Voyou
Fayot / Premier de la classe
Cancre / Redoublant
Bavard / Commère
Menteur / Mythomane
Radin / Pauvre
Romantique / Dragueur
Timide / Solitaire
Peureux / Hypocondriaque
Maniaque / Bordélique
Lève-tôt / Couche-tard
Fêtard / Alcoolique
Végétarien / Végan
Complotiste / Platiste
Extraterrestre / Astronaute
Homme des cavernes / Viking
Gladiateur / Spartiate
Mousquetaire / Bourreau
Indien / Cow-boy
Geisha / Guerrier ninja
Nain de jardin / Lutin malin
Elfe / Hobbit
Ogre / Géant
Troll / Gobelin
Sirène / Triton
Ange / Démon
Momie / Mort-vivant
Frankenstein / Dracula
Petit Chaperon rouge / Boucle d'or
Le Petit Poucet / Hansel et Gretel
La Belle au bois dormant / Le Chat botté
Barbe bleue / Barbe noire
Robin des Bois / Zorro
Arsène Lupin / Fantômas
Jules César / Napoléon
Cléopâtre / Néfertiti
Jeanne d'Arc / Marie-Antoinette
Louis XIV / Henri IV
Charlemagne / Clovis
Vercingétorix / Astérix
De Gaulle / Jean Moulin
Emmanuel Macron / Nicolas Sarkozy
Jacques Chirac / François Mitterrand
Donald Trump / Joe Biden
Barack Obama / Nelson Mandela
Gandhi / Martin Luther King
Einstein / Newton
Marie Curie / Louis Pasteur
Léonard de Vinci / Michel-Ange
Picasso / Van Gogh
Mozart / Beethoven
Victor Hugo / Molière
Christophe Colomb / Magellan
Neil Armstrong / Thomas Pesquet
Elon Musk / Jeff Bezos
Steve Jobs / Bill Gates
Zeus / Thor
Hadès / Satan
Adam / Ève
Jésus / Moïse
Achille / Ulysse`,
  "Soirée et vie": `
Mariage / Enterrement
Anniversaire / Nouvel An
Noël / Pâques
Gueule de bois / Mal de mer
Premier rendez-vous / Entretien d'embauche
Bisou / Câlin
Rupture / Divorce
Tinder / Meetic
Mensonge / Secret
Rêve / Cauchemar
Permis de conduire / Bac
Amende / Impôts
Loto / Ticket à gratter
Vacances / Week-end
Retraite / Chômage
Ronflement / Hoquet
Prout / Rot
Fou rire / Crise de larmes
Coup de soleil / Allergie
Embouteillage / Retard de train
Cadeau / Surprise
Déménagement / Travaux
Action ou vérité / Je n'ai jamais
Fête des voisins / Barbecue
Tapis rouge / Podium
Coup de foudre / Friendzone
Panne d'essence / Pneu crevé
Hiver / Automne
Orage / Tempête
Neige / Pluie
Rhume / Grippe
Karma / Destin
Pyjama party / Soirée film
Crémaillère / Fête des voisins
Baptême / Communion
EVJF / EVG
Demande en mariage / Fiançailles
Lune de miel / Week-end en amoureux
Baby shower / Naissance
Halloween / Carnaval
Saint-Valentin / Fête des mères
14 Juillet / Fête de la musique
Fête du village / Kermesse
Feu d'artifice / Pétard
Confettis / Cotillons
Bougie d'anniversaire / Cierge magique
Discours / Toast
Playlist / Mix
Slow / Chenille dansée
Chanson paillarde / Hymne national
After / Before
Boule à facettes / Stroboscope
Déguisement / Masque
Perruque / Moustache
Costume / Robe de soirée
Vestiaire de boîte / Carré VIP
Bière-pong / Jeu du palmier
Vomi / Trou noir
Capitaine de soirée / Taxi de nuit
Éthylotest / Contrôle de police
Voisins énervés / Tapage nocturne
Dernier métro / Premier métro
Kebab de fin de soirée / Petit-déj au lit
Doliprane / Citrate de bétaïne
Coup de fatigue / Insomnie
Nuit blanche / Décalage horaire
Bâillement / Étirement du matin
Somnambule / Parler en dormant
Sexto / Lettre d'amour
Râteau / Vent
Crush / Coup d'un soir
Rendez-vous arrangé / Speed dating
Coup de fil / Message vocal
Vu / Ghosté
Jalousie / Possessivité
Infidélité / Trahison
Dispute / Réconciliation
Bouder / Faire la tête
Excuses / Pardon
Compliment / Flatterie
Insulte / Gros mot
Blague / Vanne
Humour noir / Ironie
Poisson d'avril / Caméra cachée
Pari / Défi
Promesse / Serment
Ragot / Potin
Gaffe / Lapsus
Honte / Malaise
Timidité / Trac
Peur / Angoisse
Phobie / Paranoïa
Colère / Rage
Tristesse / Déprime
Joie / Euphorie
Chance / Coïncidence
Malchance / Malédiction
Chat noir / Vendredi 13
Trèfle à quatre feuilles / Fer à cheval
Horoscope / Tarot divinatoire
Déjà-vu / Prémonition
Coma / Amnésie
Liberté / Indépendance
Paresse / Procrastination
Gourmandise / Fringale
Régime / Jeûne
Coup de soleil / Marque de maillot
Épilation / Rasage
Chirurgie esthétique / Botox
Coupe au bol / Mulet
Dreadlocks / Tresses
Calvitie / Crâne rasé
Barbe / Bouc
Bouton d'acné / Point noir
Ride / Cicatrice
Tache de rousseur / Grain de beauté
Appareil dentaire / Dentier
Lunettes de soleil / Lunettes de vue
Éternuement / Toux
Transpiration / Mauvaise haleine
Pipi / Caca
Diarrhée / Constipation
Gastro / Intoxication alimentaire
Angine / Otite
Migraine / Vertige
Fièvre / Frissons
Varicelle / Rougeole
Entorse / Fracture
Plâtre / Attelle
Piqûre / Prise de sang
Vaccin / Perfusion
Crampe / Courbature
Ampoule au pied / Cor au pied
Torticolis / Mal de dos
Hémorroïdes / Furoncle
Poux / Puces de lit
Ongle incarné / Dent de sagesse
Chatouilles / Massage
Clin d'œil / Grimace
Doigt d'honneur / Pouce levé
Poignée de main / Check
Gifle / Coup de poing
Tape dans le dos / Accolade
Bise / Baiser volé
Premier baiser / Première cigarette
Exposé / Examen oral
Contrôle surprise / Interro
Antisèche / Copie sur le voisin
Heure de colle / Exclusion
Bulletin / Diplôme
Rentrée / Premier jour de boulot
Récré / Pause clope
Fontaine à eau / Machine à café
Réunion / Visioconférence
Télétravail / Journée pyjama
Stage / Petit boulot
CV / Lettre de motivation
Salaire / Argent de poche
Augmentation / Prime
Démission / Licenciement
Grève / Manifestation
Burn-out / Surmenage
Héritage / Donation
Prêt / Dette
Crédit / Loyer
Assurance / Mutuelle
Amende de parking / Radar
Excès de vitesse / Feu rouge grillé
Créneau / Marche arrière
Accident / Accrochage
Panne de réveil / Bus raté
Grève des trains / Vol annulé
Valise perdue / Passeport oublié
Colonie de vacances / Camp scout
Classe verte / Voyage scolaire
Croisière / Road trip
Auto-stop / Covoiturage
Carte routière / Panneau
Souvenir / Nostalgie
Photo de classe / Photo de famille
Album photo / Vidéo de vacances
Repas de famille / Déjeuner d'affaires
Adoption / Parrainage
Baby blues / Crise d'ado
Crise de la quarantaine / Rides
Majorité / Permis
Élection / Sondage
Bénévolat / Don du sang
Superstition / Tradition
Calendrier de l'avent / Sapin
Guirlande / Boule de Noël
Lettre au Père Noël / Liste de courses
Chocolats de Pâques / Bonbons d'Halloween
Muguet / Bouquet de roses
Fantôme de l'opéra / Bal masqué
Chaise musicale / Limbo
Concours de rots / Concours de mangeurs
Cap ou pas cap / Tu préfères`,
  "Nature et sciences": `
Soleil levant / Coucher de soleil
Lune pleine / Éclipse
Étoile filante / Comète
Planète / Astéroïde
Big Bang / Fin du monde
Satellite / Drone
Télescope / Microscope
Gravité / Apesanteur
Arc-en-ciel / Aurore boréale
Nuage / Brouillard
Vent / Courant d'air
Éclair / Tonnerre
Grêle / Neige fondue
Verglas / Givre
Rosée / Bruine
Canicule / Sécheresse
Inondation / Marée haute
Tsunami / Vague géante
Tornade / Cyclone
Séisme / Glissement de terrain
Avalanche / Éboulement
Éruption / Geyser
Lave / Magma
Incendie / Feu de forêt
Printemps / Été
Aube / Crépuscule
Midi / Minuit
Chêne / Hêtre
Sapin de forêt / Épicéa
Palmier / Cocotier
Olivier / Figuier
Bouleau / Peuplier
Saule pleureur / Platane
Bambou / Roseau
Bonsaï / Arbuste
Feuille / Pétale
Racine / Branche
Tronc / Écorce
Bourgeon / Graine
Rose / Tulipe
Marguerite / Pâquerette
Tournesol / Jonquille
Coquelicot / Bleuet
Lavande / Lilas
Orchidée / Lys
Violette / Pensée
Pissenlit / Trèfle
Ortie / Chardon
Lierre / Vigne
Fougère / Mousse
Algue / Nénuphar
Cactus géant / Aloe vera
Gazon / Foin
Buisson / Haie
Sable / Gravier
Caillou / Rocher
Argile / Boue
Terre / Fumier
Coquillage / Galet
Or / Argent
Bronze / Cuivre
Fer / Acier
Aluminium / Étain
Diamant / Cristal
Rubis / Émeraude
Saphir / Topaze
Perle / Nacre
Ambre / Résine
Pétrole / Gaz
Charbon / Bois de chauffe
Uranium / Plutonium
Oxygène / Hydrogène
Hélium / Azote
Eau de mer / Eau douce
Glaçon / Iceberg
Vapeur / Fumée
Bulle / Goutte
Vague / Marée
Courant marin / Rapides
Éolienne / Panneau solaire
Centrale nucléaire / Raffinerie
Recyclage / Compost
Pollution / Déchet
Réchauffement climatique / Effet de serre
Aimant / Boussole
Électricité / Foudre
Laser / Rayon X
Ultraviolet / Infrarouge
Atome / Molécule
Bactérie / Microbe
ADN / Chromosome
Cellule / Neurone
Squelette humain / Écorché
Crâne / Mâchoire
Cerveau / Cœur
Foie / Rein
Poumon / Estomac
Intestin / Œsophage
Sang / Salive
Sueur / Larme
Muscle / Tendon
Os / Cartilage
Côte / Colonne vertébrale
Main / Pied
Doigt / Orteil
Pouce / Index
Coude / Genou
Épaule / Hanche
Cou / Nuque
Ventre / Dos
Fesse / Cuisse
Mollet / Cheville
Poignet / Avant-bras
Œil / Oreille
Nez / Bouche
Langue / Dent
Lèvre / Joue
Menton / Front
Sourcil / Cil
Cheveu / Poil
Ongle / Peau
Empreinte digitale / Reconnaissance faciale
Addition / Soustraction
Multiplication / Division
Fraction / Pourcentage
Cercle / Ovale
Carré / Rectangle
Triangle rectangle / Losange
Cube / Pyramide à base carrée
Cylindre / Cône
Théorème de Pythagore / Théorème de Thalès
Kilomètre / Mile
Gramme / Litre
Seconde / Minute
Siècle / Millénaire
Fossile / Momie égyptienne
Préhistoire / Moyen Âge
Évolution / Mutation
Éprouvette / Pipette
Expérience / Recette
Invention / Découverte`,
  "Marques et style": `
Nike / Adidas
Puma / Reebok
Converse / Vans
New Balance / Asics
Lacoste / Ralph Lauren
Gucci / Louis Vuitton
Chanel / Dior
Prada / Versace
Hermès / Cartier
Rolex / Casio
Zara / H&M
Primark / Kiabi
Uniqlo / Celio
Levi's / Diesel
The North Face / Quechua
Decathlon / Intersport
Ikea / Conforama
Leroy Merlin / Castorama
Fnac / Darty
Apple / Samsung
iPhone / Android
Windows / Mac
Sony / Nintendo
Canon / Nikon
Dyson / Moulinex
Orange / SFR
Free / Bouygues
La Poste / Chronopost
McDonald's / Burger King
KFC / O'Tacos
Quick / Five Guys
Domino's / Pizza Hut
Subway / Pomme de pain
Starbucks / Columbus Café
Nespresso / Dolce Gusto
Coca-Cola / Pepsi
Evian / Vittel
Perrier / Badoit
Heineken / Kronenbourg
Carrefour / Leclerc
Lidl / Aldi
Auchan / Intermarché
Picard / Monoprix
Sephora / Yves Rocher
L'Oréal / Garnier
Nivea / Dove
Gillette / Wilkinson
Colgate / Signal
Haribo / Lutti
Milka / Lindt
Ferrero Rocher / Mon Chéri
Danone / Yoplait
Renault / Peugeot
Citroën / Fiat
BMW / Mercedes
Audi / Volkswagen
Ferrari / Lamborghini
Porsche / Maserati
Tesla / Toyota
Harley-Davidson / Vespa
Twingo / Clio
2 CV / Coccinelle de VW
SNCF / RATP
Air France / EasyJet
Blablacar / Uber
Visa / Mastercard
TF1 / M6
Canal+ / BeIN Sports
Disney+ / Prime Video
Le Monde / Le Figaro
L'Équipe / France Football
Skyrock / NRJ
FDJ / PMU
T-shirt / Débardeur
Chemise / Polo
Pull / Gilet
Sweat à capuche / Veste de survêtement
Manteau / Doudoune
Blouson en cuir / Veste en jean
Trench / Parka
Short / Bermuda
Jupe / Robe
Mini-jupe / Tutu
Legging / Collants
Pantalon / Chino
Salopette / Combinaison
Costume trois pièces / Smoking
Cravate / Nœud papillon
Ceinture / Bretelles
Caleçon / Slip
Culotte / String
Soutien-gorge / Bikini
Maillot de bain / Combinaison de plongée
Pyjama / Nuisette
Chaussettes hautes / Bas résille
Gants / Moufles
Bandana / Foulard
Béret / Chapeau melon
Chapeau de paille / Sombrero
Casque de moto / Casque de chantier
Cagoule / Passe-montagne
Baskets / Chaussures de ville
Bottes / Bottines
Talons aiguilles / Ballerines
Sandales / Espadrilles
Mocassins / Santiags
Crocs / Birkenstock
Bague / Alliance
Collier de perles / Chaîne en or
Boucles d'oreilles / Piercing au nez
Diadème / Couronne
Sac banane / Pochette
Kimono / Djellaba
Sari / Boubou
Kilt / Poncho
Rayures / Carreaux
Léopard imprimé / Camouflage
Paillettes / Strass
Cuir / Daim
Laine / Coton
Soie / Satin
Velours / Dentelle
Rouge / Bordeaux
Bleu marine / Noir
Rose bonbon / Violet
Vert pomme / Turquoise
Jaune / Beige
Blanc / Gris
Doré / Argenté
Blond / Roux
Chignon / Queue-de-cheval
Frange / Brushing
Permanente / Coloration`,
  "Maison et bricolage": `
Marteau / Maillet
Clou / Vis
Tournevis / Clé à molette
Perceuse / Visseuse
Scie / Tronçonneuse
Hache / Machette
Pince / Tenailles
Mètre ruban / Niveau à bulle
Papier de verre / Lime
Pinceau / Rouleau
Peinture / Papier peint
Ciment / Plâtre à mur
Brique / Parpaing
Tuile / Ardoise
Carrelage / Parquet
Planche / Poutre
Échelle / Escabeau
Échafaudage / Grue
Brouette / Diable
Pioche / Bêche
Râteau à feuilles / Fourche
Sécateur / Cisaille
Tondeuse / Débroussailleuse
Karcher / Lance à incendie
Extincteur / Détecteur de fumée
Alarme / Caméra de surveillance
Porte / Portail
Poignée / Serrure
Clôture / Muret
Toit / Plafond
Mur / Cloison
Sol / Plancher
Gouttière / Cheminée de toit
Chaudière / Chauffe-eau
Tuyau / Siphon
Fuite d'eau / Coupure de courant
Bouchon / Couvercle
Boîte / Carton
Caisse à outils / Établi
Corde / Chaîne
Nœud / Lacet
Élastique à cheveux / Barrette
Tableau / Poster
Miroir de poche / Rétroviseur
Coussin / Traversin
Hamac / Balancelle
Transat / Chaise longue
Parasol / Tonnelle
Barbecue à gaz / Plancha
Piscine gonflable / Bouée
Toboggan / Balançoire
Trampoline / Bac à sable
Hotte / Plaque de cuisson
Cocotte-minute / Wok
Rouleau à pâtisserie / Fouet
Moule à gâteau / Plat à gratin
Saladier / Louche
Râpe / Presse-ail
Balance de cuisine / Verre doseur
Pichet / Carafe
Flûte à champagne / Verre à vin
Glacière / Cave à vin
Machine à pain / Yaourtière
Machine à glaçons / Fontaine à eau
Sac de couchage / Matelas gonflable
Moustiquaire / Tapette à mouches
Piège à souris / Mort-aux-rats
Désodorisant / Encens
Bougie parfumée / Lampe à huile
Tapis de bain / Rideau de douche
Bidet / Urinoir
Brosse à toilettes / Ventouse
Chasse d'eau / Robinet qui goutte
Panier à linge / Corbeille à papier
Table à repasser / Planche de surf
Bibelot / Boule à neige
Réveil matin / Chant du coq
Voiture télécommandée / Drone
Scooter / Mobylette
Camion / Camionnette
Ambulance / Camion de pompiers
Tracteur / Moissonneuse
Bulldozer / Pelleteuse
Limousine / Corbillard
Décapotable / Voiture de sport
Camping-car / Minibus
Métro / RER
TGV / TER
Hélicoptère / Jet privé
Paquebot / Voilier
Sous-marin / Torpille
Barque / Radeau
Jet-ski / Motoneige
Volant / Guidon
Pédale / Frein
Klaxon / Sirène d'alarme
Ceinture de sécurité / Airbag
Phare de voiture / Clignotant
Pneu / Jante
Coffre / Boîte à gants
Plaque d'immatriculation / Carte grise`,
  "Actions et idées": `
Courir / Marcher
Sauter / Plonger
Grimper / Ramper
Tomber / Trébucher
Voler / Planer
Nager / Flotter
Danser / Sautiller
Chanter / Siffler
Crier / Hurler
Chuchoter / Marmonner
Parler / Bavarder
Rire / Sourire
Pleurer / Sangloter
Dormir / Somnoler
Rêvasser / Réfléchir
Manger / Grignoter
Boire / Siroter
Mâcher / Avaler
Regarder / Espionner
Écouter / Entendre
Toucher / Caresser
Gratter / Pincer
Pousser / Tirer
Lancer / Attraper
Porter / Soulever
Casser / Déchirer
Réparer / Construire
Couper / Trancher
Coller / Clouer
Ouvrir / Déverrouiller
Fermer / Verrouiller
Cacher / Enterrer
Chercher / Fouiller
Trouver / Découvrir
Perdre / Oublier
Acheter / Louer
Vendre / Troquer
Donner / Prêter
Gagner / Réussir
Perdre un match / Échouer
Attaquer / Défendre
Menacer / Provoquer
Se battre / Se chamailler
Tricher / Mentir
Copier / Imiter
Dessiner / Gribouiller
Lire / Feuilleter
Écrire / Taper au clavier
Compter / Calculer
Apprendre / Réviser
Enseigner / Expliquer
Conduire / Piloter
Se garer / Doubler
Voyager / Déménager
Attendre / Patienter
Arriver en retard / Poser un lapin
Se laver / Se baigner
Se maquiller / Se déguiser
S'habiller / Se changer
Se coiffer / Se raser
Cuisiner / Réchauffer
Éplucher / Émincer
Mélanger / Fouetter
Griller / Frire
Balayer / Aspirer
Jardiner / Arroser
Planter / Semer
Pêcher / Chasser
Peser / Mesurer
Photographier / Filmer
Zapper / Scroller
Télécharger / Pirater
Liker / Partager
Bloquer / Signaler
Draguer / Séduire
Embrasser / Enlacer
Rompre / Divorcer
Ronfler / Baver
Roter / Hoqueter
Renifler / Se moucher
Faire la vaisselle / Faire la lessive
Faire une sieste / Faire l'étoile de mer
Prendre une douche / Prendre un bain
Applaudir / Taper du pied
Voter / Débattre
Négocier / Marchander
Prier / Méditer
Prédire / Deviner
Amour / Amitié
Haine / Mépris
Courage / Audace
Patience / Calme
Intelligence / Sagesse
Folie / Génie
Beauté / Charme
Richesse / Célébrité
Pouvoir / Influence
Vérité / Justice
Paix / Trêve
Guerre / Révolution
Victoire / Match nul
Destinée / Hasard
Passé / Futur
Jeunesse / Vieillesse
Silence / Solitude
Bruit / Vacarme
Ombre / Reflet
Lumière / Obscurité
Danger / Piège
Énigme / Mystère
Magie noire / Vaudou
Légende / Mythe
Complot / Secret d'État
Vengeance / Rancune
Sacrifice / Dévouement
Fierté / Orgueil
Égoïsme / Avarice
Curiosité / Indiscrétion
Politesse / Galanterie
Habitude / Addiction
Mode / Tendance
Vol à main armée / Braquage
Enlèvement / Prise d'otages
Évasion / Fugue
Enquête / Interrogatoire
Empreinte / Alibi
Procès / Garde à vue
Bracelet électronique / Menottes
Pistolet / Fusil
Épée / Poignard
Arc / Arbalète
Grenade / Dynamite
Bouclier / Armure
Tank / Canon de pirate
Trésor / Butin
Carte au trésor / Bouteille à la mer
Drapeau / Blason
Discours politique / Sermon
Miracle / Illusion`,
};
for (const c in MOTS) MOTS[c] = MOTS[c].trim().split("\n").map(l => l.split(" / "));
if (typeof module !== "undefined") module.exports = MOTS;
