// L'écran TV du tournoi : il montre l'état écrit par l'hôte, l'avancée des joueurs et les paris en direct.
(function () {
  "use strict";
  document.body.style.background = document.documentElement.style.background = "#070b22";
  var t = null, vues = "", ecran = Tableau.creer(document.getElementById("tv"), {
    heure: function () { return t ? t.maintenant() : 0; },
    photo: function (id) { var i; for (i = 0; t && i < t.gens.length; i++) if (t.gens[i].id === id) return t.gens[i].photo; return ""; },
    phase: function (e, etape) {
      var finale = e.m && e.m.t === e.tours.length - 1; Sons.musique(finale && e.phase !== "fin" ? "course" : "rafale");
      if (etape === "fin") return Sons.fin(e.id);
      Sons.jouer(etape === "tirage" ? "suspense" : etape === "affiche" ? finale ? "gong" : "cloche" : etape === "annonce" ? "nouvelle" : etape === "jeu" ? "depart" : etape.indexOf("rebours") === 0 ? "compte" : etape === "vainqueur" ? "applaudir" : "revele");
    }
  });
  function gens() { var l = [], i; for (i = 0; i < t.gens.length; i++) l.push({ id: t.gens[i].id, pseudo: t.gens[i].pseudo, photo: (t.gens[i].photo || "").length }); return l; }
  function salle() { setTimeout(function () { if (t && !(t.etat && t.etat.camps)) ecran.salle(gens(), t.code); }, 0); }
  t = TeleTV.ouvrir({ jeu: "tournoi",
    etat: function (e) { ecran.etat(e); if (!e || !e.camps) salle(); },
    gens: function () { var v = JSON.stringify(gens()); if (v !== vues) { vues = v; ecran.photos(); } salle(); },
    message: function (m) { if (m.type === "p") ecran.direct(m.de, m.data); else if (m.type === "pari" && m.data) ecran.pari(m.de, m.data.sur); else if (m.type === "pret") ecran.pret(m.de); }
  });
  if (t) salle();
})();
