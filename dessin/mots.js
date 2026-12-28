// Les mots de « Dessin en direct », par thème : d'abord les faciles, puis les corsés.
// Le nom du thème sert d'indice sur la TV : il doit aller à tous les mots de sa liste.
const MOTS = {
  "Animal": [
    ["chat", "éléphant", "girafe", "escargot", "requin", "poule", "pingouin", "serpent", "crabe", "papillon", "cochon", "tortue", "chauve-souris", "lapin", "pieuvre", "hérisson", "dauphin", "araignée", "chameau", "canard"],
    ["taupe", "paresseux", "hippocampe", "caméléon", "raton laveur", "moustique", "autruche", "castor", "homard", "coq", "puce", "licorne", "dragon", "mouette", "ver de terre", "zèbre", "phoque", "scorpion"]],
  "Objet": [
    ["parapluie", "brosse à dents", "ciseaux", "lunettes", "vélo", "échelle", "bougie", "guitare", "marteau", "canapé", "ballon", "valise", "réveil", "clé", "téléphone", "chaussette", "lampe", "ventilateur", "trottinette", "couteau"],
    ["tire-bouchon", "tondeuse", "boussole", "agrafeuse", "tapis roulant", "grille-pain", "aspirateur", "télécommande", "sèche-cheveux", "hamac", "multiprise", "chasse d'eau", "extincteur", "rasoir", "détecteur de fumée", "boule à neige", "perche à selfie", "machine à laver"]],
  "À manger ou à boire": [
    ["pizza", "banane", "hamburger", "glace", "frites", "gâteau d'anniversaire", "carotte", "œuf au plat", "ananas", "fromage", "sucette", "pastèque", "croissant", "sushi", "hot-dog", "champignon", "café", "raisin"],
    ["raclette", "kebab", "barbe à papa", "bûche de Noël", "couscous", "tiramisu", "fondue", "omelette", "ketchup", "crêpe", "pop-corn", "huître", "artichaut", "spaghettis", "taco", "soupe", "chewing-gum", "brochette"]],
  "Lieu": [
    ["plage", "école", "château", "prison", "piscine", "cinéma", "tour Eiffel", "île déserte", "cimetière", "aéroport", "igloo", "ferme", "zoo", "hôpital", "camping", "volcan", "désert", "stade"],
    ["péage", "fête foraine", "laverie", "boîte de nuit", "salle de sport", "station-service", "ascenseur", "fond de la mer", "rond-point", "parking", "station de ski", "salle d'attente", "supermarché", "pyramide", "grenier", "aire d'autoroute", "Lune", "tribunal"]],
  "Personne ou métier": [
    ["pompier", "pirate", "clown", "cuisinier", "roi", "sorcière", "père Noël", "policier", "footballeur", "bébé", "fantôme", "coiffeur", "ninja", "facteur", "cow-boy", "magicien", "robot", "vampire"],
    ["dentiste", "plombier", "arbitre", "surveillant", "maître-nageur", "livreur de pizza", "astronaute", "DJ", "sirène", "tatoueur", "boucher", "zombie", "influenceur", "serveur", "voisin bruyant", "touriste", "chirurgien", "videur"]],
  "Action": [
    ["dormir", "pêcher", "pleurer", "nager", "ronfler", "danser", "courir", "se brosser les dents", "faire du ski", "jongler", "téléphoner", "tomber", "manger", "prendre une douche", "conduire", "faire la vaisselle", "embrasser", "chanter"],
    ["éternuer", "rater le bus", "faire un créneau", "se couper les ongles", "faire la grasse matinée", "tricher", "bronzer", "déménager", "monter un meuble", "faire la queue", "glisser sur une banane", "se perdre", "ouvrir un cadeau", "marcher sur un Lego", "faire du stop", "se faire arrêter", "promener le chien", "avoir le vertige"]],
  "Expression ou idée": [
    ["coup de foudre", "cauchemar", "arc-en-ciel", "Noël", "mariage", "anniversaire", "vacances", "coup de soleil", "bonhomme de neige", "feu d'artifice", "orage", "chasse au trésor", "tempête", "musique"],
    ["gueule de bois", "poser un lapin", "avoir un chat dans la gorge", "tomber dans les pommes", "coûter un bras", "nuit blanche", "avoir le cafard", "embouteillage", "panne de réveil", "tête dans les nuages", "jalousie", "gravité", "fin du monde", "wifi", "loterie", "avoir la dalle", "les doigts dans le nez", "donner sa langue au chat"]],
};
