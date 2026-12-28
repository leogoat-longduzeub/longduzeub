// L'écran TV du « Plus proche gagne » : il dessine l'état envoyé par l'hôte (voir ecran.js). Écrit en ES5.
(function () {
  "use strict";
  var t = null, carre = "";
  function dessiner() {
    if (!t) return;
    if (t.phase === "jeu" && t.etat && t.etat.phase) Ecran.montrer({ etat: t.etat, joueurs: t.gens, maintenant: t.maintenant });
    else Ecran.salle({ code: t.code, carre: carre, joueurs: t.gens });
  }
  // Le carré à scanner ouvre directement ce jeu avec le code déjà rempli.
  function dessinerCarre(code) {
    var q = qrcode(0, "M"), n, x, y, d = ""; q.addData(location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, "") + "?code=" + code); q.make(); n = q.getModuleCount();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#200c0e" d="' + d + '"/></svg>';
  }
  Ecran.monter(document.getElementById("ecran"));
  t = TeleTV.ouvrir({ jeu: "plus-proche", etat: dessiner, gens: dessiner,
    message: function (m) { if (m.type === "regle") Ecran.remuer(m.de); },
    lien: function (l) { document.getElementById("coupure").style.display = l === "coupe" ? "block" : "none"; } });
  if (t) { try { carre = dessinerCarre(t.code); } catch (e) {} dessiner(); }
})();
