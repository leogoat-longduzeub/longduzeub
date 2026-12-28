// La liste des jeux du menu.
// Pour ajouter un jeu : remplir "nom" et "page" dans une case.
//   { nom: "Mon jeu", page: "mon-jeu/", image: "mon-jeu/logo.svg", photo: "commun/photos/mon-jeu.jpg", teinte: "#7d1c3a", phrase: "Une phrase.", joueurs: "3 à 16 joueurs" }
// "min" et "max" servent au filtre « On est … » et au changement de jeu ; "tv: true" si une TV est indispensable ; "soiree: false" si le jeu ne partage pas le salon de la soirée.
// "seul: true" si le jeu se joue aussi en se passant un seul téléphone, sans réseau.
// Sans "page", le jeu s'affiche « À venir ». Sans "photo", le menu montre "image" sur un fond de la couleur "teinte".
const JEUX = [
  { nom: "Undercover", page: "undercover/", image: "undercover/logo.svg", photo: "commun/photos/undercover.jpg", teinte: "#7d1c3a",
    phrase: "Tout le monde a le même mot. Sauf un.", joueurs: "3 à 16 joueurs", min: 3, max: 16, seul: true },
  { nom: "Fugitif", page: "fugitif/", image: "fugitif/logo.svg", photo: "commun/photos/fugitif.jpg", teinte: "#b5451f",
    phrase: "Un cache-cache grandeur nature, dehors, sur une vraie carte.", joueurs: "2 à 16 joueurs", min: 2, max: 16 },
  { nom: "Loup-garou", page: "loup-garou/", image: "loup-garou/logo.svg", photo: "commun/photos/loup-garou.jpg", teinte: "#1c2647",
    phrase: "Le village s'endort. Les loups, non.", joueurs: "4 à 18 joueurs", min: 4, max: 18, seul: true },
  { nom: "Mission secrète", page: "mission-secrete/", image: "mission-secrete/logo.svg", photo: "commun/photos/mission-secrete.jpg", teinte: "#7c1c1c",
    phrase: "Trois missions secrètes, toute la soirée. Ne te fais pas griller.", joueurs: "3 à 16 joueurs", min: 3, max: 16 },
  { nom: "Qui de nous ?", page: "qui-de-nous/", image: "qui-de-nous/logo.svg", photo: "commun/photos/qui-de-nous.jpg", teinte: "#125a62",
    phrase: "Une question, un vote secret, un coupable.", joueurs: "3 à 16 joueurs", min: 3, max: 16, seul: true },
  { nom: "Braquage", page: "braquage/", image: "braquage/logo.svg", photo: "commun/photos/braquage.jpg", teinte: "#173f70",
    phrase: "Ouvrez le coffre ensemble avant l'arrivée de la police.", joueurs: "2 à 10 joueurs", min: 2, max: 10 },
  { nom: "Chasse photo", page: "chasse-photo/", image: "chasse-photo/logo.svg", photo: "commun/photos/chasse-photo.jpg", teinte: "#b27a22",
    phrase: "Un défi, quelques minutes, une seule photo.", joueurs: "3 à 16 joueurs", min: 3, max: 16 },
  { nom: "Tueur", page: "tueur/", image: "tueur/logo.svg", photo: "commun/photos/tueur.jpg", teinte: "#26262b",
    phrase: "Tu as une cible. Quelqu'un d'autre t'a pour cible.", soiree: false, joueurs: "3 à 30 joueurs", min: 3, max: 30 },
  { nom: "Petit bac express", page: "petit-bac/", image: "petit-bac/logo.svg", photo: "commun/photos/petit-bac.jpg", teinte: "#1d5b47",
    phrase: "Une lettre, des thèmes débiles, et le groupe juge.", joueurs: "2 à 12 joueurs", min: 2, max: 12 },
  { nom: "Le bon ordre", page: "bon-ordre/", image: "bon-ordre/logo.svg", photo: "commun/photos/bon-ordre.jpg", teinte: "#b7603a",
    phrase: "Tout le monde classe, la TV montre qui s'est planté.", joueurs: "2 à 10 joueurs, avec une TV", min: 2, max: 10, tv: true },
  { nom: "Mini-jeux en rafale", page: "rafale/", image: "rafale/logo.svg", photo: "commun/photos/rafale.jpg", teinte: "#b07a08",
    phrase: "Des défis de quelques secondes. Le dernier est éliminé !", joueurs: "2 à 12 joueurs, avec une TV", min: 2, max: 12, tv: true },
  { nom: "Le plus proche gagne", page: "plus-proche/", image: "plus-proche/logo.svg", photo: "commun/photos/plus-proche.jpg", teinte: "#8f2236",
    phrase: "Combien pèse un éléphant ? Vise au plus juste.", joueurs: "2 à 12 joueurs", min: 2, max: 12 },
  { nom: "Bataille de tanks", page: "tanks/", image: "tanks/logo.svg", photo: "commun/photos/tanks.jpg", teinte: "#4a5530",
    phrase: "L'arène est sur la TV, ton téléphone est la manette.", joueurs: "1 à 8 joueurs, avec une TV", min: 1, max: 8, tv: true },
  { nom: "Course de fous", page: "course/", image: "course/logo.svg", photo: "commun/photos/course.jpg", teinte: "#6d727b",
    phrase: "La course est sur la TV, ton téléphone est le volant.", joueurs: "1 à 8 joueurs, avec une TV", min: 1, max: 8, tv: true },
  { nom: "Dessin en direct", page: "dessin/", image: "dessin/logo.svg", photo: "commun/photos/dessin.jpg", teinte: "#33457f",
    phrase: "Tu dessines ici, tout le monde le voit sur la TV.", joueurs: "3 à 10 joueurs, avec une TV", min: 3, max: 10, tv: true },
];
// Les images que les jeux n'affichent qu'en JavaScript : à garder aussi hors ligne (voir sw.js).
const IMAGES = [...JEUX.filter(j => j.page).map(j => `commun/objets/${j.page.slice(0, -1)}.png`),
  ..."civil undercover blanc juge fantome vengeur mime amoureux bouffon".split(" ").map(r => `undercover/personnages/${r}.png`),
  ..."villageois voyante sorciere chasseur garde cupidon fille ancien idiot corbeau renard ours detective trappeur pretre chevalier juge dictateur bouc soeur frere sauvage chien loup noir grand louvoyant louveteau hurleur blanc ange flute assassin pyromane mercenaire".split(" ").map(r => `loup-garou/cartes/${r}.jpg`)];
