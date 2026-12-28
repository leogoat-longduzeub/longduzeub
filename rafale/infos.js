// Ce que la TV et les téléphones doivent savoir tous les deux. Vieux JavaScript (ES5) pour les TV anciennes.
// tele : il faut regarder la TV pour jouer. course : les joueurs avancent en direct sur la TV.
var Infos = {
  TEINTES: ["#ff5d6c", "#3f9bff", "#22c98a", "#ffbf2b", "#b06bff", "#ff8a3c", "#23c7e0", "#ff6fc0", "#a6d83a", "#8d9bff", "#e0a27a", "#c9ced8"],
  BETES: ["cochons", "poussins", "moutons"],
  JEUX: {
    feu: { nom: "Feu vert", consigne: "Touche ton téléphone dès que le feu passe au vert. Pas avant !", court: "Touche dès que c'est vert" },
    martele: { nom: "Martelage", consigne: "Tape sur ton écran le plus vite possible pendant 8 secondes.", court: "Tape le plus vite possible", course: true },
    suite: { nom: "La suite", consigne: "Regarde la suite de couleurs sur la TV, puis refais-la sur ton téléphone.", court: "Retiens la suite sur la TV", tele: true },
    troupeau: { nom: "Le troupeau", consigne: "Compte les bons animaux sur la TV, puis entre leur nombre.", court: "Compte sur la TV", tele: true },
    chrono: { nom: "Chrono aveugle", consigne: "Le chrono disparaît vite. Arrête-le au bon moment, dans ta tête.", court: "Arrête le chrono au bon moment" },
    couleurs: { nom: "Couleurs piégées", consigne: "Touche la couleur de l'encre, sans lire le mot. Une erreur coûte 1 seconde.", court: "Touche la couleur de l'encre", course: true },
    intrus: { nom: "L'intrus", consigne: "Trouve l'intrus sur la TV et touche la même case sur ton téléphone.", court: "Trouve l'intrus sur la TV", tele: true },
    ordre: { nom: "De 1 à 16", consigne: "Touche les nombres dans l'ordre, de 1 à 16, le plus vite possible.", court: "Touche les nombres dans l'ordre", course: true },
    vide: { nom: "Au bord du vide", consigne: "Ta voiture fonce vers le ravin. Freine le plus tard possible !", court: "Freine le plus tard possible" },
    taupe: { nom: "Attrape-cochon", consigne: "Le cochon change de case sans arrêt. Touche-le quinze fois, le plus vite possible.", court: "Touche le cochon", course: true },
    calcul: { nom: "Calcul mental", consigne: "Huit petites opérations. Touche la bonne réponse. Une erreur coûte 1 seconde.", court: "Touche la bonne réponse", course: true },
    fleches: { nom: "Dans quel sens\u00a0?", consigne: "Glisse ton doigt dans le sens de la flèche. Si elle est barrée, glisse à l'opposé !", court: "Glisse dans le sens de la flèche", course: true },
    cible: { nom: "Plein centre", consigne: "Un trait va et vient. Arrête-le le plus près possible du milieu, trois fois.", court: "Arrête le trait au milieu", course: true },
    secouer: { nom: "Secoue !", consigne: "Tiens bien ton téléphone et secoue-le le plus fort possible pendant 8 secondes.", court: "Secoue ton téléphone", course: true, bouge: true },
    equilibre: { nom: "La bille", consigne: "Pose ton téléphone à plat dans ta main. Garde la bille au milieu en l'inclinant.", court: "Garde la bille au milieu", course: true, bouge: true }
  },
  // Temps pendant lequel la TV montre ce qu'il faut retenir ou compter.
  vue: function (jeu, d) { return jeu === "suite" ? d.suite.length * d.pas + 500 : jeu === "troupeau" ? d.voir : 0; },
  // Où en est la voiture : 0 au départ, 1 au bord du ravin.
  ou: function (d, t) { return Math.pow(Math.max(0, t) / d.temps, d.force); }
};
if (typeof module !== "undefined") module.exports = Infos;
