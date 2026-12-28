// Les objets 3D des thèmes, dans images/ (calculés avec Blender, voir source/objets-3d/petits.py). Écrit en ES5, sert à la TV et aux téléphones.
var Objets = (function () {
  var FICHIERS = { "Animaux": "animaux", "Corps humain": "corps-humain", "Espace": "espace", "France et monde": "france-et-monde", "Histoire": "histoire", "Sport": "sport", "Miam": "miam", "Objets et chiffres": "objets-et-chiffres" };
  var TEINTES = { "Animaux": "#ff9a3c", "Corps humain": "#a99ff0", "Espace": "#a65cf5", "France et monde": "#3f97f2", "Histoire": "#ffbe32", "Sport": "#ffc02e", "Miam": "#f59a35", "Objets et chiffres": "#ea2f77" };
  function image(theme) { return '<img src="images/' + (FICHIERS[theme] || "objets-et-chiffres") + '.png" alt="">'; }
  return { image: image, teinte: function (t) { return TEINTES[t] || "#1fc7b6"; }, themes: Object.keys(FICHIERS) };
})();
if (typeof module !== "undefined") module.exports = Objets;
