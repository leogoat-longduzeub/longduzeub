// Les univers du « Braquage » : textes, images et données des énigmes. Lu par les téléphones et par la TV, donc en vieux JavaScript (ES5).
// Ajouter un univers : copier un bloc. "etapes" donne l'ordre des étapes, la dernière est toujours la finale.
//   etapes : type: [nom, phrase, ce que fait le joueur qui a la main (ou null), message de réussite]
//   scenes : la photo de fond de chaque étape, photos/fonds/<univers>-<numéro>.jpg, sinon photos/fonds/<univers>.jpg (en -p.jpg, la petite version).
//   Les images sont dans photos/ (voir photos/CREDITS.txt). Aventures de fans, sans image, logo ni musique officiels.
var UNIVERS = {
  classique: {
    nom: "Le grand casse", accroche: "La banque, les fils et le coffre", image: "coffre_ancien", accent: "#ffc23d", fond: ["#30325c", "#101020"], scenes: { ronde: 1, terminal: 1, digicode: 2, badge: 2, lasers: 2, ordre: 2, courant: 2, cles: 3 }, decor: ["money_bag", "police_car"],
    cibles: [["Banque Morel", "le diamant Étoile du Nord"], ["Casino Royal-Plage", "la recette du réveillon"], ["Musée des Merveilles", "le masque d'or du pharaon"], ["Villa Castelroc", "les lingots du comte"], ["Tour Vertigo", "le rubis de la milliardaire"], ["Manoir de Brumeval", "la couronne perdue"]],
    menace: "l'arrivée de la police", gagne: "Coffre vidé !", perdu: "La police est là !", monnaie: "€", images: { gagne: "money_bag", perdu: "police_car" },
    signes: { couronne: ["la couronne", "crown"], etoile: ["l'étoile", "star"], lune: ["la lune", "crescent_moon"], cle: ["la clé", "cle"], eclair: ["l'éclair", "eclair"], rubis: ["le rubis", "gem_stone"], piece: ["la pièce d'or", "coin"], chapeau: ["le chapeau", "chapeau"] },
    roles: ["le cerveau", "les doigts de fée", "l'œil de lynx", "l'oreille fine", "la tête brûlée", "le sang-froid", "l'as du volant", "la grande bouche", "l'ombre", "le plan B"],
    route: ["Par le toit", "Par les égouts"], fige: "eye",
    etapes: {
      ronde: ["La ronde des gardes", "À quelle heure personne ne surveille l'entrée ?", "a la montre", "Vous êtes dedans"],
      digicode: ["Le digicode", "4 chiffres différents parmi les 5 touches usées", "est devant le clavier", "La porte est ouverte"],
      badge: ["Le bon badge", "Qui a le badge du sous-sol ?", "a les doigts sur les badges", "Badge volé, personne n'a rien vu"],
      terminal: ["L'ordinateur du directeur", "Traduisez ces signes secrets", "est au clavier", "Accès autorisé"],
      ordre: ["La boîte d'alarme", "Coupez les fils dans le bon ordre", "tient la pince", "Alarme coupée"],
      courant: ["Le générateur", "Allumez toutes les lampes", null, "Le courant est revenu"],
      lasers: ["Le couloir des lasers", "Menez le pion jusqu'à la porte verte", null, "Couloir traversé"],
      cles: ["Les clés jumelles", "Tournez toutes les clés en même temps", null, "Le sas s'ouvre"],
      immobile: ["Les détecteurs de mouvement", "Figez-vous, la moindre secousse déclenche tout", null, "Les capteurs se sont rendormis"],
      coffre: ["Le coffre-fort", "La combinaison se lit de gauche à droite", "a la main sur la molette", "Le coffre est ouvert"]
    },
    ronde: { qui: ["Bruno", "Inès", "Karim", "Odette", "Sacha", "Lucien", "Fatou", "Marcel", "Nadia", "Yvon"], fait: "surveille l'entrée" },
    terminal: { style: "glyphes", mots: "BANQUE BRAQUAGE COFFRE DIAMANT LINGOT BIJOUX CAGOULE COMPLICE EVASION SERRURE TRESOR VOLEUR MASQUE TUNNEL FORTUNE ALARME GARDIEN PERCEUSE CAMION SECRET FANTOME PANTHERE CORBEAU RENARD DRAGON PIRATE BOUSSOLE TORNADE VOLCAN TEMPETE PYRAMIDE CHATEAU FROMAGE BAGUETTE CHOCOLAT SAUCISSE RACLETTE MOUTARDE GUITARE CASINO DOMINO PLANETE COMETE PYJAMA LANTERNE BOUGIE MIROIR GRENIER POULPE HOMARD CREVETTE PINGOUIN GIRAFE HAMSTER CHAMEAU" },
    lasers: { danger: ["laser", "lasers"] }, cles: { bouton: "Clé !", fait: "Clé tournée" }
  },

  sorciers: {
    nom: "Harry Potter", accroche: "Casse à Gringotts", image: "crystal_ball", accent: "#ffcf5a", fond: ["#4a2a5e", "#130c22"], scenes: { terminal: 1, ordre: 1, rangee: 1, quiz: 2, ronde: 2, lasers: 2, badge: 2, courant: 3, cles: 3 }, decor: ["owl", "magic_wand"],
    cibles: [["Gringotts, minuit", "la Pierre philosophale"], ["La Réserve interdite", "le Retourneur de temps"], ["Le bureau de Rusard", "la carte du Maraudeur"], ["La Chambre des secrets", "l'épée de Gryffondor"]],
    menace: "l'arrivée des Détraqueurs", gagne: "Méfait accompli !", perdu: "Les Détraqueurs sont là !", monnaie: "Gallions", images: { gagne: "gem_stone", perdu: "skull" },
    roles: ["l'Attrapeur", "le préfet en chef", "la meilleure note en potions", "le Fourchelang", "l'Animagus", "le gardien des clés", "l'elfe libre", "le roi des farces", "la vieille chouette", "le Moldu de service"],
    route: ["Par le passage secret", "Par les escaliers"], fige: "eye",
    etapes: {
      quiz: ["Le heurtoir de Serdaigle", "Pour entrer, il faut répondre juste", null, "L'aigle vous laisse passer"],
      ronde: ["Après le couvre-feu", "Quand le couloir du troisième étage est-il vide ?", "guette dans le couloir", "Personne ne vous a vus"],
      badge: ["Le faux élève", "Un élève a bu du Polynectar. Lequel ?", "tient sa baguette prête", "Imposteur démasqué"],
      terminal: ["Le livre de runes", "Traduisez la page de la Réserve", "lit le grimoire", "Le livre s'ouvre sans hurler"],
      ordre: ["Le cours de potions", "Les ingrédients, dans le bon ordre", "remue le chaudron", "Potion parfaite, 10 points de plus"],
      rangee: ["Les fioles de Rogue", "Une seule fiole laisse passer les flammes", "tend la main vers les fioles", "Les flammes sont froides"],
      courant: ["La Grande Salle", "Rallumez toutes les bougies flottantes", null, "La Grande Salle est illuminée"],
      lasers: ["La carte du Maraudeur", "Rejoignez la porte sans croiser personne", null, "Méfait accompli"],
      cles: ["La porte du dragon", "Lancez tous le sort en même temps", null, "Alohomora !"],
      immobile: ["Le chien à trois têtes", "Il s'est endormi, ne le réveillez pas", null, "Il ronfle toujours"],
      coffre: ["Le coffre des gobelins", "Les médaillons donnent la combinaison", "pose la main sur le coffre", "Le coffre reconnaît votre main"]
    },
    ronde: { qui: ["Rusard", "Miss Teigne", "Rogue", "McGonagall", "Peeves", "Le Baron Sanglant", "Percy", "Hagrid", "Ombrage", "Nick Quasi-Sans-Tête"], fait: "passe dans le couloir", image: "cat" },
    terminal: { style: "runes", mots: "BAGUETTE DRAGON POTION HIBOU CHAUDRON GRIMOIRE SORCIER FANTOME CENTAURE BASILIC PHENIX LICORNE GOBELIN ACCIO BALAI PATRONUS HORCRUXE" },
    ordre: { verbe: "Ajoute", tout: "Tout est à refaire", objets: [["la plume de phénix", "feather"], ["le champignon", "mushroom"], ["l'œil de triton", "eye"], ["la bave de crapaud", "frog"], ["la queue de rat", "rat"], ["l'herbe à fée", "herb"], ["la patte d'araignée", "spider"], ["le venin de serpent", "snake"]] },
    rangee: "fiole", courant: { image: "candle" }, lasers: { danger: ["fantôme", "fantômes", "ghost"], pion: "footprints", sortie: "door" }, cles: { bouton: "Alohomora !", fait: "Sort lancé", image: "magic_wand" },
    signes: { chouette: ["la chouette", "owl"], lion: ["le lion", "lion"], serpent: ["le serpent", "snake"], aigle: ["l'aigle", "eagle"], blaireau: ["le blaireau", "badger"], cerf: ["le cerf", "deer"], boule: ["la boule de cristal", "crystal_ball"], balai: ["le balai", "broom"] },
    quiz: [["Quel numéro de voie mène au Poudlard Express ?", "9 ¾", "7 ½", "13", "10 ¼", "8 ⅔", "12"], ["Quel animal est le Patronus de Harry ?", "Un cerf", "Un loup", "Une loutre", "Un phénix", "Un lapin", "Un sanglier"], ["Comment s'appelle l'elfe libéré par une chaussette ?", "Dobby", "Kreattur", "Winky", "Hedwige", "Crockdur", "Buck"], ["Quel sort fait voler les objets ?", "Wingardium Leviosa", "Lumos", "Expelliarmus", "Riddikulus", "Obliviate", "Sectumsempra"], ["Combien y a-t-il de joueurs dans une équipe de Quidditch ?", "7", "5", "6", "9", "11", "4"], ["Qui garde la trappe du troisième étage ?", "Touffu", "Aragog", "Norbert", "Croûtard", "Fumseck", "Nagini"], ["Quel est le métier des parents d'Hermione ?", "Dentistes", "Médecins", "Professeurs", "Boulangers", "Banquiers", "Libraires"], ["Quel objet transporte à la Coupe du monde de Quidditch ?", "Une vieille botte", "Une bouilloire", "Un parapluie", "Un chaudron", "Une chaise", "Un balai"]]
  },

  dinos: {
    nom: "Jurassic Park", accroche: "Vol d'embryons sur l'île", image: "t-rex", accent: "#ffb02e", fond: ["#1f5238", "#081a14"], scenes: { digicode: 1, places: 1, cles: 1, lasers: 3, terminal: 2, rangee: 2, courant: 2, badge: 2, coffre: 2 }, decor: ["palm_tree", "volcano"],
    cibles: [["Isla Nublar, sous l'orage", "les embryons de la chambre froide"], ["Le laboratoire du parc", "le moustique dans l'ambre"], ["Le centre des visiteurs", "le dernier œuf de raptor"]],
    menace: "la fuite du T-Rex", gagne: "L'hélicoptère décolle !", perdu: "Le T-Rex est sorti !", monnaie: "$", images: { gagne: "helicopter", perdu: "t-rex" },
    roles: ["le paléontologue", "la paléobotaniste", "le mathématicien du chaos", "le garde-chasse", "le patron qui dépense sans compter", "l'informaticien louche", "l'avocat", "le petit qui sait tout", "la hackeuse", "le soigneur de raptors"],
    route: ["Par la jungle", "Par la route du parc"], fige: "t-rex",
    etapes: {
      quiz: ["La visite guidée", "Le guide vérifie que vous êtes de vrais experts", null, "Bienvenue au parc"],
      digicode: ["La clôture électrique", "10 000 volts : ne vous trompez pas de code", "est devant la clôture", "La clôture est coupée"],
      badge: ["Le saboteur", "Quelqu'un a vendu le parc. Qui ?", "tient les photos du personnel", "Saboteur trouvé"],
      courant: ["Le local électrique", "Remettez le courant dans tout le parc", null, "Le parc est rallumé"],
      terminal: ["Le brin d'ADN", "Le code génétique cache un mot", "est au microscope", "Séquence complète"],
      places: ["Les enclos", "Qui vit dans quel enclos ?", "a le plan du parc", "Tous les dinosaures sont rentrés"],
      rangee: ["La couveuse", "Trouvez l'œuf de raptor", "a les mains dans la couveuse", "Œuf récupéré, il a bougé"],
      lasers: ["Les hautes herbes", "Traversez sans marcher sur un raptor", null, "Vous êtes sortis des hautes herbes"],
      cles: ["Les portes du parc", "Verrouillez toutes les portes en même temps", null, "Les raptors sont enfermés"],
      immobile: ["Ne bougez plus", "Sa vue dépend du mouvement : figez-vous tous", null, "Il ne vous a pas vus"],
      coffre: ["La chambre froide", "Les médaillons ouvrent la réserve d'embryons", "a la main sur la vanne", "La chambre froide est ouverte"]
    },
    terminal: { style: "adn", mots: "RAPTOR AMBRE FOSSILE GENOME GRIFFE JURASSIC CHAOS CLONE JUNGLE VOLCAN ENCLOS REPTILE TROPIQUE ORAGE" },
    rangee: "oeuf", courant: {}, lasers: { danger: ["raptor", "raptors", "lizard"], pion: "jeep", sortie: "helicopter" }, cles: { bouton: "Verrouiller", fait: "Porte fermée", image: "door" },
    places: { prep: "dans", items: [["le T-Rex", "t-rex"], ["le brachiosaure", "sauropod"], ["le raptor", "lizard"], ["le spinosaure", "spinosaure"], ["la chèvre", "goat"]], lieux: [["l'enclos au volcan", "volcano"], ["l'enclos au palmier", "palm_tree"], ["l'enclos à la vague", "water_wave"], ["l'enclos au rocher", "rock"], ["l'enclos au grand arbre", "deciduous_tree"], ["l'enclos à l'os", "bone"]] },
    signes: { trex: ["le T-Rex", "t-rex"], long: ["le long cou", "sauropod"], moustique: ["le moustique", "mosquito"], oeuf: ["l'œuf", "egg"], os: ["l'os", "bone"], adn: ["l'ambre", "ambre"], volcan: ["le volcan", "volcano"], palmier: ["le palmier", "palm_tree"] },
    quiz: [["Dans le film, où trouve-t-on le sang de dinosaure ?", "Dans un moustique pris dans l'ambre", "Dans un os gelé", "Dans un œuf fossile", "Dans la lave", "Dans une dent", "Dans une grenouille"], ["Quel ADN complète celui des dinosaures ?", "Celui d'une grenouille", "Celui d'une poule", "Celui d'un crocodile", "Celui d'un requin", "Celui d'un serpent", "Celui d'un humain"], ["Comment s'appelle l'île du premier parc ?", "Isla Nublar", "Isla Sorna", "Isla Bonita", "Isla Grande", "Isla Muerta", "Isla Verde"], ["Quel animal sert de repas au T-Rex ?", "Une chèvre", "Une vache", "Un mouton", "Un cochon", "Une poule", "Un âne"], ["Dans le film, comment échapper au T-Rex ?", "Ne plus bouger", "Crier très fort", "Grimper à un arbre", "Plonger dans l'eau", "Courir en zigzag", "Faire du feu"], ["Quelle phrase dit Ian Malcolm ?", "La vie trouve toujours un chemin", "La vie est un long fleuve", "La nature a horreur du vide", "La vie est une fête", "Le hasard fait bien les choses", "Tout finit par arriver"], ["Que veut dire « Tyrannosaurus rex » ?", "Roi des lézards tyrans", "Grande dent rouge", "Géant à petits bras", "Monstre affamé", "Terreur du ciel", "Vieux dragon"], ["Quelle était la vraie taille d'un vélociraptor ?", "Celle d'une dinde", "Celle d'un humain", "Celle d'un cheval", "Celle d'une vache", "Celle d'une girafe", "Celle d'une souris"]]
  },

  epice: {
    nom: "Dune", accroche: "L'épice doit couler", image: "tent", accent: "#ff9d3c", fond: ["#8a4a1e", "#24100a"], scenes: { ronde: 1, places: 1, lasers: 1, terminal: 2, rangee: 2, coffre: 2, pas: 3, ordre: 3 }, decor: ["worm", "sun"],
    cibles: [["Arrakis, au coucher du soleil", "la réserve d'épice des Harkonnen"], ["Le palais d'Arrakeen", "l'eau de vie du Mahdi"], ["Le Sietch Tabr", "le crochet du premier faiseur"]],
    menace: "l'arrivée du ver géant", gagne: "L'épice est à vous !", perdu: "Le ver vous a avalés !", monnaie: "solaris", images: { gagne: "epice", perdu: "worm" },
    roles: ["l'élu, peut-être", "la Révérende Mère", "le Mentat", "le maître d'armes", "le chef Fremen", "le pilote d'ornithoptère", "le planétologue", "le navigateur de la Guilde", "l'espionne", "le contrebandier"],
    route: ["Par la tempête", "Par les rochers"], fige: "worm",
    etapes: {
      quiz: ["Le Gom Jabbar", "Gardez la main dans la boîte et répondez", null, "Vous êtes humains"],
      ronde: ["Les patrouilles Harkonnen", "Quand le désert est-il libre ?", "observe aux jumelles", "La voie est libre"],
      pas: ["La marche sans rythme", "Marchez sans rythme et vous n'attirerez pas le ver", null, "Le ver ne vous a pas entendus"],
      terminal: ["Le chakobsa", "Traduisez la langue secrète des Fremen", "lit le parchemin", "Message compris"],
      places: ["Les tentes du sietch", "Qui dort dans quelle tente ?", "place les tentes", "Tout le monde est à l'abri"],
      rangee: ["L'eau de vie", "Une seule fiole n'est pas un poison", "tient les fioles", "Vos yeux deviennent bleus"],
      ordre: ["Le paquetage du désert", "Préparez le fremkit dans le bon ordre", "prépare le sac", "Le fremkit est prêt"],
      lasers: ["Le désert profond", "Rejoignez le rocher en évitant les vers", null, "Vous êtes sur la roche"],
      cles: ["Chevaucher le ver", "Plantez tous vos crochets en même temps", null, "Vous chevauchez Shai-Hulud"],
      immobile: ["Le ver tout proche", "Plus un geste, il sent la moindre vibration", null, "Le ver s'éloigne"],
      coffre: ["La réserve d'épice", "Les médaillons ouvrent le silo", "a la main sur le silo", "L'épice coule à flots"]
    },
    ronde: { qui: ["Rabban", "Piter", "Feyd-Rautha", "Un Sardaukar", "Le Baron", "Un ornithoptère", "Une moissonneuse", "Le docteur Yueh", "Un chasseur-tueur", "Un espion"], fait: "survole le désert", image: "helicopter" },
    terminal: { style: "glyphes", mots: "EPICE DESERT FREMEN SABLE PROPHETE SIETCH DISTILLE EMPEREUR ARRAKIS CROCHET OASIS MIRAGE VISION TEMPETE" },
    ordre: { verbe: "Range", tout: "Le sac s'est renversé", objets: [["la boussole", "compass"], ["la tente", "tent"], ["le poignard", "dagger"], ["la goutte d'eau", "droplet"], ["les gants", "gloves"], ["les bottes", "bottes"], ["la lampe", "lanterne"], ["les lunettes", "goggles"]] },
    rangee: "fiole", lasers: { danger: ["ver", "vers", "worm"], pion: "bottes", sortie: "rock" }, cles: { bouton: "Crochet !", fait: "Crochet planté", image: "worm" }, pas: { image: "footprints" },
    places: { prep: "dans", items: [["Paul", "crown"], ["Chani", "dagger"], ["Stilgar", "epees"], ["Jessica", "eye"], ["Gurney", "shield"]], lieux: [["la tente au soleil", "sun"], ["la tente à la lune", "crescent_moon"], ["la tente au scorpion", "scorpion"], ["la tente au cactus", "cactus"], ["la tente à la goutte", "droplet"], ["la tente au rocher", "rock"]] },
    signes: { ver: ["le ver", "worm"], soleil: ["le soleil", "sun"], lune: ["la lune", "crescent_moon"], goutte: ["la goutte", "droplet"], poignard: ["le poignard", "dagger"], oeil: ["l'œil", "eye"], scorpion: ["le scorpion", "scorpion"], couronne: ["la couronne", "crown"] },
    quiz: [["Comment s'appelle la planète des sables ?", "Arrakis", "Caladan", "Giedi Prime", "Tatooine", "Salusa Secundus", "Kaitain"], ["De quelle couleur l'épice rend-elle les yeux ?", "Bleu", "Rouge", "Vert", "Doré", "Violet", "Noir"], ["Quel nom Fremen prend Paul ?", "Muad'Dib", "Stilgar", "Liet", "Shaddam", "Duncan", "Leto"], ["Quel nom les Fremen donnent-ils au ver ?", "Shai-Hulud", "Sarlacc", "Lisan al Gaib", "Kwisatz Haderach", "Bene Gesserit", "Tleilax"], ["Qu'est-ce que le Gom Jabbar ?", "Une aiguille empoisonnée", "Une épée laser", "Un vaisseau", "Une danse", "Un repas de fête", "Un ver de sable"], ["Selon les Bene Gesserit, qu'est-ce qui tue l'esprit ?", "La peur", "La soif", "La colère", "Le sable", "L'amour", "L'ennui"], ["À quoi sert un distille ?", "À garder l'eau du corps", "À voler", "À chasser les vers", "À moudre l'épice", "À parler aux machines", "À dormir au froid"], ["De quelle planète vient la famille Atréides ?", "Caladan", "Arrakis", "Giedi Prime", "Dagobah", "Pandora", "Krypton"]]
  },

  heros: {
    nom: "Avengers", accroche: "Les pierres avant le claquement", image: "gant", accent: "#ff5a5f", fond: ["#1f3a7a", "#0b0f2a"], scenes: { digicode: 1, badge: 1, cles: 1, courant: 2, terminal: 2, ordre: 2, places: 3, coffre: 3 }, decor: ["shield", "hammer"],
    cibles: [["La tour des Avengers", "les Pierres d'Infinité"], ["Une base de l'Hydra", "le sceptre de Loki"], ["Le vaisseau de Thanos", "le Gant de l'Infini"]],
    menace: "le claquement de doigts", gagne: "L'univers est sauvé !", perdu: "Thanos a claqué des doigts !", monnaie: "vies sauvées", images: { gagne: "gem_stone", perdu: "gant" },
    roles: ["le génie milliardaire", "le soldat centenaire", "le dieu du tonnerre", "le géant vert", "l'espionne", "l'archer", "l'araignée du quartier", "le roi du Wakanda", "le sorcier suprême", "le raton laveur"],
    route: ["Par les airs", "Par les sous-sols"], fige: "eye",
    etapes: {
      quiz: ["L'entretien de Nick Fury", "Fury veut savoir si vous méritez l'équipe", null, "Bienvenue dans l'équipe"],
      digicode: ["L'ascenseur de la tour", "Jarvis attend le code des étages", "est dans l'ascenseur", "Jarvis vous salue"],
      badge: ["L'agent de l'Hydra", "Un traître se cache au SHIELD", "surveille les suspects", "Traître arrêté"],
      courant: ["Le réacteur Ark", "Rallumez toutes les cellules du réacteur", null, "Le réacteur est à pleine puissance"],
      terminal: ["Le message chitauri", "Traduisez l'ordre d'invasion", "est au clavier", "Invasion retardée"],
      ordre: ["L'équipement des héros", "Équipez l'équipe dans le bon ordre", "distribue le matériel", "L'équipe est prête"],
      places: ["Les Pierres d'Infinité", "Où est cachée chaque pierre ?", "a la carte de la galaxie", "Toutes les pierres sont trouvées"],
      lasers: ["L'attaque des drones", "Traversez la ville sans croiser un drone", null, "Vous avez semé les drones"],
      cles: ["Le rassemblement", "Criez tous en même temps", null, "Avengers, rassemblement !"],
      immobile: ["Le scanner de la tour", "Restez figés pendant que le scanner passe", null, "Le scanner n'a rien vu"],
      coffre: ["Le Gant de l'Infini", "Les médaillons ouvrent la vitrine du Gant", "a la main sur le Gant", "Le Gant est à vous"]
    },
    terminal: { style: "glyphes", mots: "BOUCLIER MARTEAU ASGARD WAKANDA HYDRA THANOS ARMURE INFINI GALAXIE TONNERRE SCEPTRE VISION PORTAIL HEROS" },
    ordre: { verbe: "Donne", tout: "Tout le monde s'est trompé d'arme", objets: [["le bouclier", "shield"], ["le marteau", "hammer"], ["l'arbalète", "arbalete"], ["la toile", "spider_web"], ["le bras d'armure", "mechanical_arm"], ["l'éclair", "eclair"], ["les gantelets", "gantelets"], ["le café de Tony", "hot_beverage"]] },
    courant: {}, lasers: { danger: ["drone", "drones", "drone"], pion: "motorcycle", sortie: "helicopter" }, cles: { bouton: "Rassemblement !", fait: "Présent", image: "shield" },
    places: { prep: "sur", items: [["la pierre de l'Espace, bleue,", "*bleu"], ["la pierre du Temps, verte,", "*vert"], ["la pierre de Réalité, rouge,", "*rouge"], ["la pierre du Pouvoir, violette,", "*violet"], ["la pierre de l'Esprit, jaune,", "*jaune"]], courts: ["Espace", "Temps", "Réalité", "Pouvoir", "Esprit"], lieux: [["la planète aux anneaux", "anneaux"], ["la Terre", "terre"], ["la comète", "comet"], ["la lune", "full_moon"], ["la nébuleuse", "nebuleuse"], ["la sonde", "sonde"]] },
    signes: { bouclier: ["le bouclier", "shield"], marteau: ["le marteau", "hammer"], eclair: ["l'éclair", "eclair"], araignee: ["l'araignée", "spider"], arc: ["l'arbalète", "arbalete"], etoile: ["l'étoile", "star"], bras: ["le bras d'armure", "mechanical_arm"], gemme: ["la gemme", "gem_stone"] },
    quiz: [["Combien y a-t-il de Pierres d'Infinité ?", "6", "5", "7", "4", "8", "12"], ["Comment s'appelle le marteau de Thor ?", "Mjolnir", "Excalibur", "Gungnir", "Stormbreaker", "Bifrost", "Ragnarok"], ["Quel plat les Avengers mangent-ils après la bataille de New York ?", "Un chawarma", "Une pizza", "Des sushis", "Un hot-dog", "Des tacos", "Des nouilles"], ["Quelle est la phrase de Groot ?", "Je s'appelle Groot", "Groot content", "Moi vouloir Groot", "Groot est là", "Bonjour les Groots", "Groot, pour vous servir"], ["En quel métal est le bouclier de Captain America ?", "En vibranium", "En titane", "En adamantium", "En or", "En acier", "En uru"], ["À quel animal ressemble Rocket ?", "Un raton laveur", "Un renard", "Un blaireau", "Un castor", "Un loup", "Un écureuil"], ["Chez qui grandit Peter Parker ?", "Tante May", "Tante Jane", "Tony Stark", "Oncle Sam", "Tante Peggy", "Nick Fury"], ["Quelle part des êtres vivants Thanos veut-il effacer ?", "La moitié", "Un tiers", "Un quart", "Tous", "Un sur dix", "Les trois quarts"]]
  },

  chimie: {
    nom: "Breaking Bad", accroche: "Le magot du désert", image: "campingcar", accent: "#c9e34b", fond: ["#3f5a24", "#10160a"], scenes: { quiz: 1, terminal: 1, rangee: 1, digicode: 2, courant: 2, lasers: 3, ordre: 3, ronde: 3 }, decor: ["cactus", "alembic"],
    cibles: [["Albuquerque, en plein désert", "les barils de billets de Heisenberg"], ["Le lavomatic", "la caisse noire de Gus"], ["Le cabinet de Saul", "le téléphone secret"]],
    menace: "la descente des stups", gagne: "Le magot est à vous !", perdu: "Les stups sont là !", monnaie: "$", images: { gagne: "billets", perdu: "gyrophare" },
    roles: ["le prof de chimie", "l'ancien élève", "l'avocat véreux", "le nettoyeur", "le roi du poulet", "le beau-frère de la police", "la comptable", "l'expert en minéraux", "le vieux à la sonnette", "le livreur de pizza"],
    route: ["Par l'autoroute", "Par le désert"], fige: "alembic",
    etapes: {
      quiz: ["L'interro surprise", "Le prof ramasse les copies", null, "Vingt sur vingt"],
      ronde: ["La planque des stups", "Quand la rue est-elle vide ?", "guette par les stores", "La rue est vide"],
      badge: ["Qui est Heisenberg ?", "Un seul suspect est le bon", "tient les photos de la police", "Dites son nom"],
      terminal: ["Le tableau périodique", "Chaque numéro est un élément chimique", "est au tableau noir", "Réaction réussie"],
      digicode: ["La laverie", "Derrière la grosse machine, il y a un digicode", "est derrière la machine", "Le passage s'ouvre"],
      courant: ["Le sous-sol", "Rallumez tous les néons", null, "On y voit clair"],
      rangee: ["Le labo", "Une seule fiole n'explose pas", "porte les gants", "Rien n'a explosé"],
      ordre: ["Le camping-car", "Chargez tout dans le bon ordre", "charge le camping-car", "On démarre"],
      cles: ["Le grand aimant", "Allumez tous l'aimant en même temps", null, "Les preuves sont effacées"],
      lasers: ["La piste du désert", "Rejoignez les barils sans croiser la police", null, "Vous avez semé la police"],
      immobile: ["La balance du labo", "Un tremblement et tout est à repeser", null, "Pesée parfaite"],
      coffre: ["Les barils enterrés", "Les médaillons donnent les coordonnées", "tient la pelle", "Le magot est déterré"]
    },
    ronde: { qui: ["Hank", "Gomez", "Un voisin", "Le facteur", "Une patrouille", "Mike", "Tuco", "Le livreur de pizza", "Un hélicoptère", "Todd"], fait: "passe dans la rue", image: "police_car" },
    terminal: { style: "elements", mots: "CUISINE BALANCE FINANCE COFFRE CASINO POISON FUSION CAFE BACON VALISE PISCINE CRISE CANON BISON REPAS" },
    ordre: { verbe: "Charge", tout: "Tout est retombé par terre", objets: [["le masque", "masque"], ["les gants", "gloves"], ["le ballon de verre", "alembic"], ["le baril", "baril"], ["le seau", "bucket"], ["la batterie", "battery"], ["la pizza", "pizza"], ["l'ours rose", "teddy_bear"]] },
    rangee: "fiole", courant: {}, lasers: { danger: ["patrouille", "patrouilles", "police_car"], pion: "campingcar", sortie: "baril" }, cles: { bouton: "Aimant !", fait: "Aimant allumé", image: "magnet" },
    signes: { fiole: ["la fiole", "alembic"], cactus: ["le cactus", "cactus"], poulet: ["le poulet", "poultry_leg"], mouche: ["la mouche", "fly"], chapeau: ["le chapeau", "chapeau"], sonnette: ["la sonnette", "bell"], ours: ["l'ours", "teddy_bear"], pizza: ["la pizza", "pizza"] },
    quiz: [["Quelle matière Walter White enseigne-t-il ?", "La chimie", "La physique", "Les maths", "La biologie", "Le sport", "L'histoire"], ["Quel pseudonyme choisit Walter ?", "Heisenberg", "Einstein", "Oppenheimer", "Schrödinger", "Newton", "Tesla"], ["Quel est le restaurant de Gus Fring ?", "Los Pollos Hermanos", "Taco Loco", "El Pollo Loco", "Casa Tuco", "Big Kahuna Burger", "Burger Bueno"], ["Dans quelle ville se passe la série ?", "Albuquerque", "Phoenix", "El Paso", "Las Vegas", "Dallas", "Tucson"], ["Que lance Walter sur le toit de sa maison ?", "Une pizza", "Son chapeau", "Un ours", "Un téléphone", "Une valise", "Un vélo"], ["Quel est le slogan de Saul Goodman ?", "Better Call Saul", "Trust in Saul", "Saul Is the Law", "Saul Never Sleeps", "Just Ask Saul", "In Saul We Trust"], ["Quel insecte rend Walter fou au labo ?", "Une mouche", "Un moustique", "Une guêpe", "Un cafard", "Une fourmi", "Un papillon"], ["Quel est le symbole chimique du brome ?", "Br", "Bo", "Bm", "B", "Ba", "Be"]]
  },

  galaxie: {
    nom: "Star Wars", accroche: "Les plans de l'Étoile noire", image: "rocket", accent: "#ffe14a", fond: ["#232a52", "#05060f"], scenes: { digicode: 1, courant: 1, terminal: 1, ronde: 2, coffre: 2, places: 3, lasers: 3 }, decor: ["rocket", "robot"],
    cibles: [["À bord de l'Étoile noire", "les plans de la station"], ["Le palais de Jabba", "le capitaine pris dans la carbonite"], ["Un croiseur impérial", "le cristal kyber de Vador"]],
    menace: "le tir de l'Étoile noire", gagne: "La Rébellion triomphe !", perdu: "L'Empire contre-attaque !", monnaie: "crédits", images: { gagne: "trophy", perdu: "full_moon" },
    roles: ["le jeune fermier", "la princesse", "le contrebandier", "le copilote poilu", "le vieil ermite", "le droïde bavard", "le droïde qui bipe", "le petit maître vert", "le chasseur de primes", "l'Ewok"],
    route: ["Par l'hyperespace", "Par les débris"], fige: "nebuleuse",
    etapes: {
      quiz: ["Le conseil des Jedi", "Le conseil teste vos connaissances", null, "La Force est avec vous"],
      ronde: ["Les patrouilles impériales", "Quand le hangar est-il désert ?", "regarde le radar", "Le hangar est vide"],
      digicode: ["La porte blindée", "Trouvez le code avant que les murs se rapprochent", "est devant la porte", "La porte s'ouvre"],
      terminal: ["Le message du droïde", "Bip bip : traduisez le message", "écoute le droïde", "Message traduit"],
      courant: ["L'hyperpropulsion", "Rallumez tous les moteurs", null, "Vitesse lumière"],
      places: ["La carte stellaire", "Qui se cache sur quelle planète ?", "a la carte des étoiles", "Tout le monde est retrouvé"],
      rangee: ["La grotte de cristal", "Un seul cristal kyber vous appelle", "tend la main vers les cristaux", "Votre sabre s'allume"],
      lasers: ["Le champ d'astéroïdes", "Ne me parlez jamais de probabilités", null, "Vous êtes passés"],
      cles: ["La Force", "Utilisez la Force tous ensemble", null, "Le vaisseau sort du marais"],
      immobile: ["La méditation", "Restez immobiles, la Force fait le reste", null, "L'esprit est clair"],
      coffre: ["La salle des plans", "Les médaillons ouvrent les archives", "a la main sur les archives", "Vous avez les plans"]
    },
    ronde: { qui: ["Dark Vador", "Tarkin", "Boba Fett", "Un stormtrooper", "Un droïde sonde", "L'Empereur", "Un chasseur TIE", "Un officier", "Un garde rouge", "Une troupe des neiges"], fait: "passe dans le hangar", image: "robot" },
    terminal: { style: "glyphes", mots: "REBELLE EMPIRE GALAXIE SABRE VAISSEAU DROIDE PILOTE PLANETE LUMIERE STATION COMETE" },
    rangee: "cristal", courant: { image: "rocket" }, lasers: { danger: ["astéroïde", "astéroïdes", "meteorite"], pion: "rocket", sortie: "jupiter" }, cles: { bouton: "La Force !", fait: "Concentration", image: "nebuleuse" },
    places: { prep: "sur", items: [["le robot doré", "robot"], ["la princesse", "crown"], ["le contrebandier", "coin"], ["le chasseur de primes", "epees"], ["le fermier", "sun"]], lieux: [["la planète aux anneaux", "anneaux"], ["la planète des sables", "desert"], ["la lune forestière", "evergreen_tree"], ["la planète de glace", "ice"], ["la planète volcan", "volcano"], ["la cité des nuages", "cloud"]] },
    signes: { fusee: ["le vaisseau", "rocket"], robot: ["le droïde", "robot"], planete: ["la planète", "jupiter"], epees: ["les sabres", "epees"], etoile: ["l'étoile", "star"], lune: ["la lune", "full_moon"], casque: ["le crâne", "skull"], couronne: ["la couronne", "crown"] },
    quiz: [["De quelle couleur est le sabre de Dark Vador ?", "Rouge", "Bleu", "Vert", "Violet", "Blanc", "Jaune"], ["Comment s'appelle le vaisseau de Han Solo ?", "Le Faucon Millenium", "L'Étoile du Nord", "Le Nautilus", "L'Enterprise", "Le Serenity", "L'Aigle noir"], ["Sur quelle planète Luke a-t-il grandi ?", "Tatooine", "Hoth", "Naboo", "Endor", "Dagobah", "Coruscant"], ["Que révèle Dark Vador à Luke ?", "Qu'il est son père", "Qu'il est son frère", "Qu'il est un droïde", "Qu'il est Jedi", "Qu'il a les plans", "Qu'il s'appelle Boba"], ["Quelle est l'espèce de Chewbacca ?", "Wookiee", "Ewok", "Hutt", "Jawa", "Gungan", "Ithorien"], ["Où vivent les Ewoks ?", "Sur la lune d'Endor", "Sur Hoth", "Sur Mustafar", "Sur Alderaan", "Sur Jakku", "Sur Kamino"], ["Où Luke rencontre-t-il Yoda ?", "Sur Dagobah", "Sur Tatooine", "Sur Bespin", "Sur Endor", "Sur Naboo", "Sur Hoth"], ["Quelle planète l'Étoile noire détruit-elle ?", "Alderaan", "Tatooine", "Naboo", "Hoth", "Endor", "Bespin"]]
  },

  anneau: {
    nom: "Le Seigneur des anneaux", accroche: "Un casse pour les gouverner tous", image: "ring", accent: "#ffd166", fond: ["#5a3a22", "#150d08"], scenes: { terminal: 1, quiz: 1, cles: 1, ordre: 3, ronde: 2, lasers: 2, rangee: 3 }, decor: ["evergreen_tree", "volcano"],
    cibles: [["Les mines de la Moria", "l'Anneau unique"], ["La montagne du dragon", "l'Arkenstone"], ["La tour de Saroumane", "la pierre de vision"]],
    menace: "l'arrivée des Nazgûl", gagne: "Vous avez l'Anneau !", perdu: "L'Œil vous a vus !", monnaie: "pièces d'or", images: { gagne: "ring", perdu: "eye" },
    roles: ["le porteur de l'Anneau", "le jardinier fidèle", "le magicien en retard", "l'héritier du trône", "l'elfe aux flèches", "le nain à la hache", "le petit gourmand", "le cousin gaffeur", "la dame blanche", "la créature aux deux voix"],
    route: ["Par la montagne", "Par la mine"], fige: "eye",
    etapes: {
      quiz: ["Énigmes dans le noir", "Qu'est-ce que nous avons dans notre poche ?", null, "La créature vous laisse passer"],
      terminal: ["Les portes de la Moria", "Parlez, ami, et entrez", "lit les runes", "Les portes s'ouvrent"],
      ronde: ["Les patrouilles d'orques", "Quand la porte noire est-elle libre ?", "surveille la porte", "La porte noire est derrière vous"],
      ordre: ["Le festin des hobbits", "Les sept repas, dans le bon ordre", "sert à table", "Même le deuxième petit déjeuner"],
      places: ["Le campement", "Qui dort sous quel arbre ?", "prépare le campement", "La Communauté est au complet"],
      courant: ["Les feux d'alarme", "Allumez tous les feux du Gondor", null, "Le Rohan répondra"],
      rangee: ["Les cristaux de vision", "Un seul montre la vérité", "se penche sur les cristaux", "Vous avez vu la vérité"],
      lasers: ["Les plaines du Mordor", "On n'entre pas si facilement au Mordor", null, "Vous êtes au pied de la montagne"],
      cles: ["Vous ne passerez pas", "Frappez tous le pont en même temps", null, "Le monstre tombe dans l'abîme"],
      immobile: ["Sous le manteau elfique", "L'œil regarde par ici, ne bougez plus", null, "L'œil regarde ailleurs"],
      coffre: ["Le trésor du roi", "Les médaillons ouvrent la salle du trésor", "a la main sur la porte de pierre", "La salle du trésor est ouverte"]
    },
    ronde: { qui: ["Un Nazgûl", "Un troll", "Grishnákh", "Une bande d'orques", "Un Uruk-hai", "Gollum", "Un warg", "Saroumane", "Shelob", "Un corbeau espion"], fait: "garde la porte noire", image: "troll" },
    terminal: { style: "runes", mots: "ANNEAU HOBBIT MAGICIEN MELLON TRESOR DRAGON MORDOR GONDOR MITHRIL AVENTURE FORGE" },
    ordre: { verbe: "Sers", tout: "La table s'est renversée", objets: [["le pain", "bread"], ["le fromage", "cheese_wedge"], ["la pomme de terre", "potato"], ["la chope", "chope"], ["la tourte", "pie"], ["le miel", "honey_pot"], ["la pomme", "red_apple"], ["les champignons", "mushroom"]] },
    rangee: "cristal", courant: { image: "fire" }, lasers: { danger: ["orque", "orques", "troll"], pion: "ring", sortie: "volcano" }, cles: { bouton: "Vous ne passerez pas !", fait: "Bâton planté", image: "eclair" },
    places: { prep: "sous", items: [["Frodon", "ring"], ["Gimli", "axe"], ["Legolas", "arbalete"], ["Aragorn", "crown"], ["Sam", "potato"]], lieux: [["l'arbre aux étoiles", "star"], ["l'arbre à la lune", "crescent_moon"], ["l'arbre au hibou", "owl"], ["l'arbre au loup", "wolf"], ["l'arbre au feu", "fire"], ["l'arbre aux champignons", "mushroom"]] },
    signes: { anneau: ["l'anneau", "ring"], hache: ["la hache", "axe"], arc: ["l'arbalète", "arbalete"], couronne: ["la couronne", "crown"], oeil: ["l'œil", "eye"], feuille: ["la feuille", "herb"], cheval: ["le cheval", "horse_face"], dragon: ["le dragon", "dragon"] },
    quiz: [["Que veut dire « mellon » en elfique ?", "Ami", "Porte", "Lumière", "Or", "Danger", "Fruit"], ["Où faut-il détruire l'Anneau ?", "Dans la montagne du Destin", "Dans la Moria", "À Fondcombe", "Au gouffre de Helm", "Dans la Comté", "À Minas Tirith"], ["Combien de membres compte la Communauté de l'Anneau ?", "9", "7", "8", "10", "12", "13"], ["Comment Gollum appelle-t-il l'Anneau ?", "Mon précieux", "Mon trésor", "Ma lumière", "Mon ami", "Mon chéri", "Ma beauté"], ["Quel était le premier nom de Gollum ?", "Sméagol", "Déagol", "Bilbon", "Grima", "Isildur", "Boromir"], ["Comment s'appelle l'épée de Bilbon et Frodon ?", "Dard", "Glamdring", "Andúril", "Orcrist", "Excalibur", "Croc"], ["Quel âge fête Bilbon au début de l'histoire ?", "111 ans", "50 ans", "99 ans", "77 ans", "200 ans", "88 ans"], ["Qu'est-ce qui fait briller en bleu les épées des elfes ?", "Les orques proches", "La pluie", "Les dragons", "La lune", "Les mensonges", "Le froid"]]
  },

  envers: {
    nom: "Stranger Things", accroche: "Évasion du laboratoire", image: "bicycle", accent: "#ff4b5c", fond: ["#5a1230", "#0d0610"], scenes: { digicode: 3, ronde: 3, badge: 3, terminal: 2, courant: 2, coffre: 1, cles: 1 }, decor: ["evergreen_tree", "lanterne"],
    cibles: [["Le laboratoire de Hawkins", "le dossier du numéro onze"], ["Le Monde à l'envers", "la clé du portail"], ["Le centre commercial Starcourt", "le code secret des Russes"]],
    menace: "l'arrivée du Démogorgon", gagne: "Le portail est refermé !", perdu: "Le Démogorgon est là !", monnaie: "gaufres", images: { gagne: "waffle", perdu: "poulpe" },
    roles: ["le maître du donjon", "la fille aux gaufres", "le roi du lance-pierre", "le garçon sans dents de devant", "le shérif", "la mère aux guirlandes", "le beau gosse à la batte", "la grande sœur", "la reine du skate", "le prof de sciences"],
    route: ["Par la forêt", "Par la voie ferrée"], fige: "eye",
    etapes: {
      quiz: ["Le club radio", "Donnez le bon mot de passe au talkie-walkie", null, "Bien reçu, à vous"],
      terminal: ["Le mur de Joyce", "Les guirlandes épellent un mot", "lit le mur", "Il est vivant"],
      ronde: ["Les camionnettes blanches", "Quand le labo n'est-il pas surveillé ?", "guette dans les buissons", "Les vélos passent"],
      badge: ["Le personnel du labo", "Qui a le badge du sous-sol ?", "fouille les casiers", "Badge emprunté"],
      digicode: ["La porte du labo", "Onze saignerait du nez, vous avez des indices", "est devant la porte", "La porte s'ouvre toute seule"],
      ordre: ["Le sac de la bande", "Préparez l'expédition dans le bon ordre", "remplit le sac", "Les amis ne mentent pas"],
      courant: ["Les guirlandes", "Allumez toutes les ampoules du salon", null, "Il a répondu : oui"],
      lasers: ["Le Monde à l'envers", "Avancez sans réveiller les créatures", null, "Vous avez trouvé le passage"],
      cles: ["Le pouvoir d'Onze", "Tendez tous la main en même temps", null, "La camionnette s'envole"],
      immobile: ["La créature du couloir", "Elle vous cherche. Plus un geste", null, "Elle est repartie"],
      coffre: ["Le portail", "Les médaillons referment le portail", "a la main sur la console", "Le portail se referme"]
    },
    ronde: { qui: ["Le docteur Brenner", "Une camionnette", "Un soldat", "Hopper", "Un agent secret", "Un savant", "Billy", "Un Démochien", "Un hélicoptère", "Madame Wheeler"], fait: "passe devant le labo", image: "minibus" },
    terminal: { style: "ampoules", mots: "ENVERS PORTAIL GAUFRE COURIR MONSTRE DONJON HAWKINS LUMIERE TUNNEL OMBRE CACHETTE FUYEZ" },
    ordre: { verbe: "Mets", tout: "Le sac s'est ouvert", objets: [["la lanterne", "lanterne"], ["les gaufres", "waffle"], ["le talkie-walkie", "radio"], ["la boussole", "compass"], ["le dé à vingt faces", "d20"], ["la batte", "batte"], ["la cassette", "cassette"], ["la glace", "glace"]] },
    courant: {}, lasers: { danger: ["créature", "créatures", "poulpe"], pion: "bicycle", sortie: "volcano" }, cles: { bouton: "Pouvoir !", fait: "Main tendue", image: "brain" },
    signes: { velo: ["le vélo", "bicycle"], gaufre: ["la gaufre", "waffle"], lampe: ["la lanterne", "lanterne"], de: ["le dé", "d20"], radio: ["le talkie-walkie", "radio"], sapin: ["le sapin", "evergreen_tree"], cerveau: ["le cerveau", "brain"], monstre: ["le monstre", "poulpe"] },
    quiz: [["Que mange Onze tout le temps ?", "Des gaufres", "Des céréales", "Des pizzas", "Des glaces", "Des crêpes", "Des hamburgers"], ["Dans quelle ville se passe la série ?", "Hawkins", "Derry", "Springfield", "Twin Peaks", "Riverdale", "Sunnydale"], ["Quel jeu ouvre la première saison ?", "Donjons et Dragons", "Le Monopoly", "Les échecs", "Risk", "Uno", "Le Scrabble"], ["Avec quoi Joyce parle-t-elle à Will ?", "Des guirlandes lumineuses", "Un miroir", "Un téléphone rose", "Des bougies", "Une télé", "Un tableau noir"], ["Quel garçon disparaît au début ?", "Will", "Mike", "Dustin", "Lucas", "Steve", "Jonathan"], ["Quelle chanson de Kate Bush sauve Max ?", "Running Up That Hill", "Wuthering Heights", "Babooshka", "Cloudbusting", "Should I Stay or Should I Go", "Take On Me"], ["Comment s'appelle Onze dans la version originale ?", "Eleven", "Twelve", "Seven", "One", "Ten", "Nine"], ["Qui est le chef de la police de Hawkins ?", "Jim Hopper", "Bob Newby", "Steve Harrington", "Murray Bauman", "Eddie Munson", "Scott Clarke"]]
  }
};
