// Les jeux qui ont un écran TV. `jeu` est le nom donné à Salon.ouvrir ; adresses vues depuis le dossier tv/.
//   ecran : la page de la TV, ouverte avec ?code=XXXXXX
//   page, nom, logo : à remplir seulement si le jeu accepte le code de la TV (Salon.ouvrir({ …, tv: true })) et s'il est dans le menu.
//                     Il est alors proposé à ceux qui scannent le carré de la TV.
var ECRANS = [
  { jeu: "braquage", ecran: "../braquage/tv.html" },
  { jeu: "loup-garou", ecran: "../loup-garou/tv.html", page: "../loup-garou/", nom: "Loup-garou", logo: "../commun/objets/loup-garou.png" },
  { jeu: "bon-ordre", ecran: "../bon-ordre/tv.html", page: "../bon-ordre/", nom: "Le bon ordre", logo: "../commun/objets/bon-ordre.png" },
  { jeu: "dessin", ecran: "../dessin/tv.html", page: "../dessin/", nom: "Dessin en direct", logo: "../commun/objets/dessin.png" },
  { jeu: "rafale", ecran: "../rafale/tv.html", page: "../rafale/", nom: "Mini-jeux en rafale", logo: "../commun/objets/rafale.png" },
  { jeu: "plus-proche", ecran: "../plus-proche/tv.html", page: "../plus-proche/", nom: "Le plus proche gagne", logo: "../commun/objets/plus-proche.png" },
  { jeu: "tanks", ecran: "../tanks/tv.html", page: "../tanks/", nom: "Bataille de tanks", logo: "../commun/objets/tanks.png" },
  { jeu: "course", ecran: "../course/tv.html", page: "../course/", nom: "Course de fous", logo: "../commun/objets/course.png" }
];
