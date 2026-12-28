// Relie l'écran de « Petit bac express » (ecran.js) à la partie, par la liaison commune des jeux TV (tele/tv.js).
(function () {
  "use strict";
  var t = null, coupe = false;
  function voir() { if (t) EcranBac.montrer(document.getElementById("tv"), { code: t.code, etat: t.etat || {}, joueurs: t.gens || [], coupe: coupe, heure: function () { return t.maintenant(); } }); }
  function bientot() { setTimeout(voir, 0); } // le premier évènement peut arriver avant que « t » existe
  t = TeleTV.ouvrir({ jeu: "petit-bac", etat: bientot, gens: bientot, lien: function (l) { coupe = l === "coupe"; bientot(); } });
  voir();
})();
