// L'image de la TV du tournoi, dessinée en 1600 x 900 puis agrandie. Sans TV, les téléphones montrent la même.
//   var t = Tableau.creer(element, { heure: function () {}, photo: function (id) { return "data:…" ou "" }, phase: function (e, etape) {} });
//   t.etat(etat) ; t.direct(id, donnees) ; t.pari(id, "a" ou "b") ; t.pret(id) ; t.salle(gens, code) ; t.arreter()
// Pendant une manche, c'est l'écran de rafale/ecran.js qui dessine le mini-jeu.
// Vieux JavaScript (ES5) pour les TV anciennes : pas de grid, de gap ni de variables CSS. Tout texte venant d'un joueur passe par propre().
var Tableau = (function () {
  "use strict";
  var OBJET = "../commun/objets/tournoi.png";
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function creer(cadre, o) {
    var e = null, vue = "", vivant = true, paris = {}, prets = {}, manche = null, refs = {};
    cadre.className += " tn-cadre"; var zoneJeu = document.createElement("div"), boite = document.createElement("div"); zoneJeu.className = "tn-jeu"; boite.className = "tn"; cadre.appendChild(zoneJeu); cadre.appendChild(boite);
    boite.innerHTML = '<div class="tn-corps"></div><div class="tn-pause" style="display:none"><b>Pause</b>L\'hôte reprend sur son téléphone</div>'; var corps = boite.childNodes[0], voile = boite.childNodes[1];
    var jeu = Ecran.creer(zoneJeu, { heure: o.heure, photo: o.photo });
    function taille() { var l = cadre.clientWidth, h = cadre.clientHeight, z = Math.min(l / 1600, h / 900); if (!z) return; boite.style.webkitTransform = boite.style.transform = "translate(" + (l - 1600 * z) / 2 + "px," + (h - 900 * z) / 2 + "px) scale(" + z + ")"; jeu.taille(); }

    /* ---- Lire l'état */
    function membres(c) { var l = [], i; for (i = 0; i < e.gens.length; i++) if (e.gens[i].camp === c) l.push(e.gens[i]); return l; }
    function couleur(c) { var x = e.camps[c].c; if (!e.equipes && e.m && c === e.m.b && x === e.camps[e.m.a].c) x = (x + 5) % 12; return Infos.TEINTES[x]; }
    function nom(c) { return c == null ? "" : propre(e.camps[c].nom); }
    function finale() { return e.m && e.m.t === e.tours.length - 1; }
    function nomTour(t) { return ["Finale", "Demi-finale", "Quart de finale", "Huitième de finale"][e.tours.length - 1 - t]; }
    function titre() { var l = e.tours[e.m.t], i, n = 0, k = 0; for (i = 0; i < l.length; i++) if (!l[i].seul) { n++; if (i <= e.m.i) k++; } return nomTour(e.m.t) + (n > 1 ? " " + k + " sur " + n : ""); }
    function rond(g, t, bord, plus) { var p = o.photo ? o.photo(g.id) : "", b = Math.max(3, Math.round(t / 22)); return '<span class="tn-rond" style="width:' + t + "px;height:" + t + "px;line-height:" + (t - 2 * b) + "px;font-size:" + Math.round(t * .46) + "px;border:" + b + "px solid " + (bord || "#fff") + ";" + (plus || "") + '">' + (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p || "") ? '<img alt="" src="' + p + '">' : propre(String(g.pseudo).charAt(0).toUpperCase())) + "</span>"; }
    // Tous les visages d'un camp, dans une largeur donnée.
    function visages(c, large, grand) { var l = membres(c), n = l.length, t = n === 1 ? grand : Math.min(n > 4 ? 100 : grand * .62, large / Math.min(4, n) - 14), s = "", i; for (i = 0; i < n; i++) s += '<span class="tn-tete" data-id="' + propre(l[i].id) + '">' + rond(l[i], Math.round(t), "#fff") + '<i class="tn-pret"></i></span>'; return s; }
    function pose(n, x, v) { if (n && n["_" + x] !== v) { n["_" + x] = v; if (x === "texte") n.textContent = v; else if (x === "classe") n.className = v; else n.style[x] = v; } }
    function retard(s) { return "-webkit-animation-delay:" + s + "s;animation-delay:" + s + "s;"; }
    function tailleNom(t, max, large) { return Math.min(max, Math.floor(large / Math.max(5, String(t).length) * 1.75)); }

    /* ---- Le tableau, de gauche à droite */
    function arbre(haut, hauteur, neuf) {
      var T = e.tours.length, large = 1480 / T, s = "", t, i, m, n, H, h, y, x, l, q, c, k, w = Math.min(large - 60, 420);
      for (t = 0; t < T; t++) {
        n = e.tours[t].length; H = hauteur / n; h = Math.min(t === T - 1 ? 76 : 62, (hauteur / Math.max(e.tours[0].length, 2) - 12) / 2); x = 60 + t * large + (large - 60 - w) * (T > 1 ? t / (T - 1) : .5);
        if (T === 1) x = 800 - w / 2;
        s += '<div class="tn-tour" style="left:' + x + "px;top:" + (haut - 58) + "px;width:" + w + 'px">' + (t === T - 1 ? "Finale" : t === T - 2 ? "Demi-finales" : t === T - 3 ? "Quarts" : "Huitièmes") + "</div>";
        for (i = 0; i < n; i++) {
          m = e.tours[t][i]; if (m.seul) continue; y = haut + H * (i + .5) - h; l = e.m && e.phase !== "tirage" && e.m.t === t && e.m.i === i && e.phase !== "fin";
          s += '<div class="tn-match' + (l ? " ici" : "") + '" style="left:' + x + "px;top:" + y + "px;width:" + w + "px;height:" + 2 * h + "px;" + (e.phase === "tirage" ? retard(.3 + t * .5 + i * .22) : "") + '">';
          for (k = 0; k < 2; k++) { c = k ? m.b : m.a; q = m.v != null && c != null; s += '<div class="tn-case' + (q ? m.v === c ? " gagne" : " perd" : "") + (neuf === t + "," + i + "," + k ? " neuf" : "") + '" style="height:' + (h - 3) + "px;line-height:" + (h - 3) + "px;font-size:" + Math.min(32, h * .58) + 'px">' + (c == null ? '<em style="background:#ffffff26"></em><b class="vide">' + (t ? "" : "") + "</b>" : '<em style="background:' + Infos.TEINTES[e.camps[c].c] + '"></em><b>' + nom(c) + "</b><u>" + (m.v == null ? "" : m.ff ? (m.v === c ? "✓" : "") : k ? m.sb : m.sa) + "</u>") + "</div>"; }
          s += "</div>";
          if (t < T - 1) { q = 60 + (t + 1) * large + (large - 60 - w) * (t + 1) / (T - 1); l = (x + w + q) / 2; k = haut + H * (i % 2 ? i : i + 1); s += '<div class="tn-fil" style="left:' + (x + w) + "px;top:" + (y + h - 1) + "px;width:" + (l - x - w) + 'px;height:3px"></div><div class="tn-fil" style="left:' + l + "px;top:" + Math.min(k, y + h - 1) + "px;width:3px;height:" + (Math.abs(k - y - h) + 2) + 'px"></div>' + (i % 2 && !e.tours[t][i - 1].seul ? "" : '<div class="tn-fil" style="left:' + l + "px;top:" + (k - 1) + "px;width:" + (q - l) + 'px;height:3px"></div>'); }
        }
      }
      return s;
    }
    function tirage() { corps.innerHTML = '<div class="tn-haut"><img alt="" src="' + OBJET + '"><h1>Le tirage au sort</h1></div>' + arbre(210, 640); }

    /* ---- L'affiche du match : deux camps face à face, et les paris des autres */
    function camp(c, k) {
      var g = membres(c), n = nom(c); return '<div class="tn-camp ' + (k ? "droite" : "gauche") + '"><div class="tn-fond" style="background:' + couleur(c) + '"></div><div class="tn-gens' + (g.length > 1 ? " groupe" : "") + '">' + visages(c, 560, 270) + '</div><div class="tn-nom" style="font-size:' + tailleNom(e.camps[c].nom, 92, 600) + 'px">' + n + '</div><div class="tn-pari"></div></div>';
    }
    function affiche() {
      var F = finale(), but = e.m.but; paris = {}; prets = {};
      corps.innerHTML = '<div class="tn-affiche' + (F ? " finale" : "") + '">' + camp(e.m.a, 0) + camp(e.m.b, 1) + '<div class="tn-titre">' + (F ? "La finale" : titre()) + "</div>" + (F ? '<img class="tn-coupe" alt="" src="' + OBJET + '">' : '<div class="tn-contre">contre</div>') + '<div class="tn-regle">' + (but === 1 ? "Une seule manche, pas de seconde chance" : "Le premier à " + but + " manches gagnées") + "</div></div>";
      refs.paris = corps.querySelectorAll(".tn-pari"); refs.tetes = corps.querySelectorAll(".tn-tete");
    }
    function suivreAffiche() {
      var n = [0, 0], k, i; for (k in paris) n[paris[k] === "a" ? 0 : 1]++; for (i = 0; i < 2; i++) pose(refs.paris[i], "texte", n[i] ? n[i] + (n[i] > 1 ? " paris" : " pari") : "");
      for (i = 0; i < refs.tetes.length; i++) pose(refs.tetes[i], "classe", "tn-tete" + (prets[refs.tetes[i].getAttribute("data-id")] ? " pret" : ""));
    }

    /* ---- Le résultat d'une manche */
    function point() {
      var b = e.bilan, c, k, i, l, s = "", v = b.v, g, r, n, dit = v ? nom(e.m[v]) + (e.equipes ? " marquent" : " marque") + " le point" : "Égalité, on rejoue !"; if (b.sort) dit = "Toujours à égalité : le sort choisit " + (e.equipes ? nom(e.m[v]).replace(/^L/, "l") : nom(e.m[v]));
      for (k = 0; k < 2; k++) {
        c = k ? e.m.b : e.m.a; l = []; for (i = 0; i < b.l.length; i++) if (b.l[i].camp === (k ? "b" : "a")) l.push(b.l[i]); n = l.length;
        s += '<div class="tn-cote ' + (k ? "droite" : "gauche") + (v ? v === (k ? "b" : "a") ? " gagne" : " perd" : "") + '"><div class="tn-fond" style="background:' + couleur(c) + '"></div><div class="tn-nom" style="font-size:' + tailleNom(e.camps[c].nom, 70, 500) + 'px">' + nom(c) + '</div><div class="tn-score">' + (k ? e.m.sb : e.m.sa) + "</div>";
        for (i = 0; i < n; i++) { r = l[i]; g = { pseudo: "?" }; for (var j = 0; j < e.gens.length; j++) if (e.gens[j].id === r.id) g = e.gens[j]; var h = Math.min(76, 330 / Math.max(1, n)); s += '<div class="tn-ligne" style="height:' + (h - 6) + "px;line-height:" + (h - 6) + "px;font-size:" + Math.min(n === 1 ? 46 : 34, h * .56) + "px;top:" + (420 + i * h) + "px;" + retard(.2 + i * .12) + '">' + (e.equipes ? "<b>" + propre(g.pseudo) + "</b><u>" + propre(r.dit) + "</u>" : "<b class=\"seul\">" + propre(r.dit) + "</b>") + "</div>"; }
        s += "</div>";
      }
      corps.innerHTML = '<div class="tn-point">' + s + '<div class="tn-titre">' + propre(Infos.JEUX[e.jeu].nom) + '</div><div class="tn-tiret">à</div><div class="tn-verdict" style="font-size:' + (dit.length > 40 ? 46 : 62) + 'px">' + dit + (e.equipes && v && !b.sort ? "<small>Place moyenne : " + String(Math.min(b.a, b.b)).replace(".", ",") + " contre " + String(Math.max(b.a, b.b)).replace(".", ",") + "</small>" : "") + "</div></div>";
    }
    function vainqueur() {
      var c = e.m[e.m.v], T = e.tours.length, t = e.m.t, F = t === T - 1, pl = e.equipes, suite = F ? "" : t + 1 === T - 1 ? "en finale" : t + 1 === T - 2 ? "en demi-finale" : "en quart de finale";
      if (F) { corps.innerHTML = '<div class="tn-sacre"><div class="tn-rayons"></div><img alt="" src="' + OBJET + '"></div>'; return; }
      corps.innerHTML = '<div class="tn-haut petit"><h1>' + nom(c) + (pl ? " passent " : " passe ") + suite + (e.m.ff ? " par forfait" : "") + "</h1></div>" + arbre(210, 640, (t + 1) + "," + (e.m.i >> 1) + "," + e.m.i % 2);
    }
    function fin() {
      var p = e.podium, c = p[0].c, s = "", i, C = ["#ff5265", "#4d9dff", "#2fd68c", "#ffc93c", "#b06bff"], d = e.devins, l, noms = [], g;
      for (i = 0; i < 30; i++) s += '<div class="tn-confetti" style="left:' + (i * 53 + 15) + "px;background:" + C[i % 5] + ";" + retard(-(i * 1.7 % 4)) + '"></div>';
      function et(a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0]; }
      l = [], g = []; for (i = 1; i < p.length; i++) (p[i].place === 2 ? l : p[i].place === 3 ? g : []).push(nom(p[i].c));
      if (d) for (i = 0; i < e.gens.length; i++) if (d.ids.indexOf(e.gens[i].id) >= 0) noms.push(propre(e.gens[i].pseudo));
      corps.innerHTML = s + '<div class="tn-fin"><img alt="" src="' + OBJET + '"><div class="tn-gens">' + visages(c, 700, 250) + '</div><div class="tn-champion" style="font-size:' + tailleNom(e.camps[c].nom, 130, 860) + 'px">' + nom(c) + '</div><div class="tn-mot">' + (e.equipes ? "remportent le tournoi !" : "remporte le tournoi !") + '</div><div class="tn-suite">' + (l.length ? "<p><i>Finaliste</i>" + et(l) + "</p>" : "") + (g.length ? "<p><i>" + (g.length > 1 ? "Demi-finalistes" : "Troisième") + "</i>" + et(g) + "</p>" : "") + (noms.length && noms.length < 4 ? "<p><i>" + (noms.length > 1 ? "Meilleurs devins" : "Meilleur devin") + "</i>" + et(noms) + ", " + d.max + (d.max > 1 ? " points" : " point") + "</p>" : "") + "</div></div>";
    }
    /* ---- Avant le tournoi : le code et ceux qui sont là */
    function salle(gens, code) {
      if (e) return; var n = gens.length, k = JSON.stringify([code, gens]), i, s = "", l = Math.min(180, 1480 / Math.max(1, Math.min(n, 8))); if (k === vue) return; vue = k; montrer(false); pose(voile, "display", "none");
      for (i = 0; i < n; i++) s += '<span class="tn-arrive" style="width:' + l + 'px">' + rond(gens[i], n > 8 ? 74 : 96, Infos.TEINTES[i % 12]) + "<b>" + propre(gens[i].pseudo) + "</b></span>";
      corps.innerHTML = '<div class="tn-salle"><img alt="" src="' + OBJET + '"><h1>Tournoi</h1><p>Code de la partie</p><div class="tn-code">' + propre(code) + '</div></div><div class="tn-arrives">' + (s || "Rejoignez le tournoi sur vos téléphones") + "</div>";
    }

    function montrer(oui) { zoneJeu.style.display = oui ? "block" : "none"; boite.style.display = oui ? "none" : "block"; if (oui) jeu.taille(); }
    // L'état raconté à l'écran de la rafale : une manche entre les seuls joueurs de ce match.
    function pourJeu() {
      var l = [], i, k, g; for (k = 0; k < 2; k++) { g = membres(k ? e.m.b : e.m.a); for (i = 0; i < g.length; i++) l.push({ id: g[i].id, pseudo: g[i].pseudo, vies: 1, c: Infos.TEINTES.indexOf(couleur(g[i].camp)) }); }
      return { id: e.id, n: e.n, no: e.m.no, phase: "jeu", pause: e.pause, jeu: e.jeu, d: e.d, t0: e.t0, fin: e.fin, vies: 0, gens: l, gauche: finale() ? "La finale" : titre(), droite: e.m.but > 1 ? e.m.sa + " à " + e.m.sb : "\u00a0" };
    }
    var DESSINS = { tirage: tirage, affiche: affiche, point: point, vainqueur: vainqueur, fin: fin };
    function dessiner() {
      if (!e) return; var k = e.id + e.n + e.phase, t = o.heure() - (e.t0 || 0), etape = e.phase; if (e.phase === "jeu") etape = t < -3000 ? "annonce" : t < 0 ? "rebours" + Math.ceil(-t / 1000) : "jeu";
      if (o.phase && refs.etape !== k + etape) { refs.etape = k + etape; o.phase(e, etape); }
      if (k !== vue) { vue = k; if (e.phase === "jeu") { jeu.etat(pourJeu()); montrer(true); } else { jeu.etat(null); montrer(false); if (DESSINS[e.phase]) DESSINS[e.phase](); } }
      if (e.phase === "affiche") suivreAffiche(); if (e.phase !== "jeu") pose(voile, "display", e.pause ? "block" : "none");
    }
    function boucle() { if (!vivant) return; dessiner(); (window.requestAnimationFrame || function (f) { setTimeout(f, 40); })(boucle); }
    window.addEventListener("resize", taille); montrer(false); taille(); boucle();
    return {
      etat: function (n) { if (!n || !n.camps) { e = null; vue = ""; return; } var pause = e && e.pause !== n.pause; e = n; if (e.phase === "jeu" && pause) jeu.etat(pourJeu()); },
      direct: function (id, q) { jeu.direct(id, q); }, pari: function (id, sur) { paris[id] = sur; }, pret: function (id) { prets[id] = 1; }, salle: salle,
      photos: function () { if (e && e.phase !== "affiche" && e.phase !== "jeu") vue = ""; jeu.photos(); }, taille: taille, arreter: function () { vivant = false; jeu.arreter(); window.removeEventListener("resize", taille); }
    };
  }
  return { creer: creer };
})();
