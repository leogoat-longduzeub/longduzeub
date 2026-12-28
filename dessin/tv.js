// Relie l'écran TV (ecran.js) à la partie, par la liaison commune (tele/tv.js). En vieux JavaScript (ES5).
(function () {
  "use strict";
  var suite = {}, demande = 0, partie = "";
  function redonner(de) { var h = +new Date(); if (h - demande > 1500) { demande = h; t.envoyer(de, "redonne", {}); } }
  var t = TeleTV.ouvrir({ jeu: "dessin",
    etat: function (e) { e = e && e.phase && e.phase !== "salle" ? e : null; partie = e ? e.id : ""; Ecran.etat(e); },
    gens: function (l) { Ecran.joueurs(l); },
    message: function (m) {
      var x = m.data || {}, c, l, i;
      if (m.type === "galerie") { l = Ecran.galerie(); for (i = 0; i < l.length; i++) t.envoyer(m.de, "galerie", { p: partie, n: l.length, d: l[i].tour, t: l[i].traits }); return; }
      if (x.p !== partie) return; c = Ecran.cote(m.de, x.d);
      if (m.type === "ancien") return Ecran.ancien(x.d, x.t, c);
      if (m.type !== "trait" || x.d < Ecran.numero()) return;
      if (x.r) { suite[m.de] = x.n; Ecran.tout(x.d, [], c); return Ecran.ordres(x.d, x.o, false, true, c); }
      // Un paquet manque : on garde ce qu'on a et on redemande tout le dessin.
      if (x.n !== suite[m.de] + 1 && !(x.d > Ecran.numero()) && !(suite[m.de] === undefined && !Ecran.commence(c))) { if (x.n > (suite[m.de] || 0)) redonner(m.de); return; }
      suite[m.de] = x.n; Ecran.ordres(x.d, x.o, t.lent, !!x.v, c);
    } });
  // La TV s'est rechargée : elle redemande à chacun ses dessins d'avant, pour la galerie de la fin.
  var essais = {};
  if (t) setInterval(function () { var l = Ecran.manquants(), i, k; for (i = 0; i < l.length; i++) { k = partie + l[i].tour + l[i].de; essais[k] = (essais[k] || 0) + 1; if (essais[k] < 9) t.envoyer(l[i].de, "anciens", {}); } }, 3000);
  if (t) Ecran.horloge(function () { return t.maintenant(); });
})();
