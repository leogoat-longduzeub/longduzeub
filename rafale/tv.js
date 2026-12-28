// L'écran TV des « Mini-jeux en rafale » : il montre l'état écrit par l'hôte et l'avancée des joueurs en direct.
(function () {
  "use strict";
  document.body.style.background = document.documentElement.style.background = "#150f06";
  var t = null, vues = "", ecran = Ecran.creer(document.getElementById("tv"), {
    heure: function () { return t ? t.maintenant() : 0; },
    phase: function (e, x) { if (e.phase === "fin") Sons.fin(e.id); else Sons.jouer(e.phase === "bilan" ? "revele" : e.phase !== "jeu" ? "" : x < -3000 ? "nouvelle" : x < 0 ? "compte" : "depart"); },
    photo: function (id) { var i; for (i = 0; t && i < t.gens.length; i++) if (t.gens[i].id === id) return t.gens[i].photo; return ""; }
  });
  function gens() { var l = [], i; for (i = 0; i < t.gens.length; i++) l.push({ id: t.gens[i].id, pseudo: t.gens[i].pseudo, photo: (t.gens[i].photo || "").length }); return l; }
  // Le premier appel peut arriver avant que TeleTV.ouvrir ait rendu la main : on attend le tour suivant.
  function salle() { setTimeout(function () { if (t && !(t.etat && t.etat.gens)) ecran.salle(gens(), t.code); }, 0); }
  t = TeleTV.ouvrir({ jeu: "rafale",
    etat: function (e) { ecran.etat(e); if (!e || !e.gens) salle(); },
    gens: function () { var v = JSON.stringify(gens()); if (v !== vues) { vues = v; ecran.photos(); } salle(); },
    message: function (m) { if (m.type === "p") ecran.direct(m.de, m.data); else if (m.type === "pari" && m.data) ecran.pari(m.de, m.data.sur); }
  });
  if (t) salle();
})();
