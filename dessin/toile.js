// La feuille de dessin, la même sur le téléphone et sur la TV. En vieux JavaScript (ES5) pour les TV.
// Un dessin est une liste de traits { c: couleur, e: épaisseur, p: [x, y, x, y…] } sur une feuille de 1200 x 1000.
// Il voyage en petits ordres : [0, c, e, x, y] commence un trait, [1, x, y…] le continue, [2] annule le dernier, [3] efface tout.
var Toile = (function () {
  "use strict";
  var L = 1200, H = 1000, COULEURS = ["#17172b", "#ffffff", "#e5263c", "#ff8a1f", "#ffcf1f", "#22a84a", "#2a7bea", "#8a3fd1", "#f27fb2", "#8a5528"], TAILLES = [10, 24, 58];
  // Les défis : nom, ce que lit le dessinateur, ce que lisent les autres.
  var DEFIS = {
    yeux: ["Les yeux fermés", "Rien ne s'affichera sur ta feuille. Ne regarde pas la TV !", "ne voit pas son dessin"],
    trait: ["Un seul trait", "Dès que tu lèves le doigt, c'est fini.", "ne peut pas lever le doigt"],
    main: ["L'autre main", "Dessine avec la main dont tu ne te sers jamais. Les autres te surveillent.", "dessine avec sa mauvaise main"],
    couleur: ["Une seule couleur", "La couleur est tirée au sort.", "n'a droit qu'à une couleur"],
    duo: ["À deux", "Chacun dessine sa moitié de la feuille, sans se parler.", "partage la feuille"]
  };
  function creer(canvas) {
    var g = canvas.getContext("2d"), traits = [], t = { traits: traits };
    function preparer() { g.setTransform(canvas.width / L, 0, 0, canvas.height / H, 0, 0); g.lineCap = g.lineJoin = "round"; }
    // Courbe douce : elle passe par le milieu de chaque paire de points. « de » : premier point pas encore dessiné.
    function tracer(s, de) {
      var p = s.p, n = p.length / 2, i, x, y;
      g.strokeStyle = g.fillStyle = COULEURS[s.c] || COULEURS[0]; g.lineWidth = TAILLES[s.e] || TAILLES[0];
      if (de === 0) { g.beginPath(); g.arc(p[0], p[1], g.lineWidth / 2, 0, 7); g.fill(); }
      if (n < 2) return; i = Math.max(1, de); g.beginPath();
      if (i === 1) g.moveTo(p[0], p[1]); else g.moveTo((p[2 * i - 4] + p[2 * i - 2]) / 2, (p[2 * i - 3] + p[2 * i - 1]) / 2);
      for (; i < n; i++) { x = (p[2 * i - 2] + p[2 * i]) / 2; y = (p[2 * i - 1] + p[2 * i + 1]) / 2; g.quadraticCurveTo(p[2 * i - 2], p[2 * i - 1], x, y); }
      g.stroke();
    }
    function finir(s) { var p = s.p, n = p.length; if (n < 4) return; g.strokeStyle = COULEURS[s.c] || COULEURS[0]; g.lineWidth = TAILLES[s.e] || TAILLES[0]; g.beginPath(); g.moveTo((p[n - 4] + p[n - 2]) / 2, (p[n - 3] + p[n - 1]) / 2); g.lineTo(p[n - 2], p[n - 1]); g.stroke(); }
    t.redessiner = function () { var i; preparer(); g.fillStyle = "#fff"; g.fillRect(0, 0, L, H); for (i = 0; i < traits.length; i++) { tracer(traits[i], 0); finir(traits[i]); } };
    t.taille = function (l, h) { canvas.width = l; canvas.height = h; t.redessiner(); };
    t.ordre = function (o) {
      var s = traits[traits.length - 1], de, i;
      if (o[0] === 0) { if (s) finir(s); s = { c: o[1], e: o[2], p: [o[3], o[4]] }; traits.push(s); tracer(s, 0); }
      else if (o[0] === 1 && s) { de = s.p.length / 2; for (i = 1; i + 1 < o.length; i += 2) s.p.push(o[i], o[i + 1]); tracer(s, de); }
      else if (o[0] === 2) { traits.pop(); t.redessiner(); }
      else if (o[0] === 3) { traits.length = 0; t.redessiner(); }
      else if (o[0] === 4 && s) finir(s);
    };
    t.remplacer = function (l) { var i; traits.length = 0; for (i = 0; i < l.length; i++) traits.push({ c: l[i].c, e: l[i].e, p: l[i].p.slice() }); t.redessiner(); };
    t.redessiner(); return t;
  }
  return { L: L, H: H, COULEURS: COULEURS, TAILLES: TAILLES, DEFIS: DEFIS, creer: creer };
})();
