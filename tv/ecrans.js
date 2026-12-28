// Les jeux qui ont un écran TV. `jeu` est le nom donné à Salon.ouvrir ; adresses vues depuis le dossier tv/.
//   ecran : la page de la TV, ouverte avec ?code=XXXXXX
//   page, nom, logo : à remplir seulement si le jeu accepte le code de la TV (Salon.ouvrir({ …, tv: true })) et s'il est dans le menu.
//                     Il est alors proposé à ceux qui scannent le carré de la TV.
var ECRANS = [
  { jeu: "braquage", ecran: "../braquage/tv.html" },
  { jeu: "loup-garou", ecran: "../loup-garou/tv.html", page: "../loup-garou/", nom: "Loup-garou", logo: "../commun/objets/loup-garou.png" },
  { jeu: "petit-bac", ecran: "../petit-bac/tv.html", page: "../petit-bac/", nom: "Petit bac express", logo: "../commun/objets/petit-bac.png" },
  { jeu: "undercover", ecran: "../undercover/tv.html", page: "../undercover/", nom: "Undercover", logo: "../commun/objets/undercover.png" },
  { jeu: "qui-de-nous", ecran: "../qui-de-nous/tv.html", page: "../qui-de-nous/", nom: "Qui de nous ?", logo: "../commun/objets/qui-de-nous.png" },
  { jeu: "bon-ordre", ecran: "../bon-ordre/tv.html", page: "../bon-ordre/", nom: "Le bon ordre", logo: "../commun/objets/bon-ordre.png" },
  { jeu: "dessin", ecran: "../dessin/tv.html", page: "../dessin/", nom: "Dessin en direct", logo: "../commun/objets/dessin.png" },
  { jeu: "dessin-telephone", ecran: "../dessin-telephone/tv.html", page: "../dessin-telephone/", nom: "Dessin téléphoné", logo: "../commun/objets/dessin-telephone.png" },
  { jeu: "rafale", ecran: "../rafale/tv.html", page: "../rafale/", nom: "Mini-jeux en rafale", logo: "../commun/objets/rafale.png" },
  { jeu: "tournoi", ecran: "../tournoi/tv.html", page: "../tournoi/", nom: "Tournoi", logo: "../commun/objets/tournoi.png" },
  { jeu: "plus-proche", ecran: "../plus-proche/tv.html", page: "../plus-proche/", nom: "Le plus proche gagne", logo: "../commun/objets/plus-proche.png" },
  { jeu: "tanks", ecran: "../tanks/tv.html", page: "../tanks/", nom: "Bataille de tanks", logo: "../commun/objets/tanks.png" },
  { jeu: "course", ecran: "../course/tv.html", page: "../course/", nom: "Course de fous", logo: "../commun/objets/course.png" },
  { jeu: "chasse-photo", ecran: "../chasse-photo/tv.html", page: "../chasse-photo/", nom: "Chasse photo", logo: "../commun/objets/chasse-photo.png" }
];
