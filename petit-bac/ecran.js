// Ce que la TV affiche dans « Petit bac express ». Aucune connexion ici : tv.js donne l'état du salon à EcranBac.montrer.
// Vieux JavaScript (ES5) pour les navigateurs de TV. Tout se déduit de l'état et de l'heure : la TV peut arriver en cours de route.
// Pendant le vote, l'état public ne contient aucun nom : la TV ne peut donc pas trahir l'auteur d'une réponse.
var EcranBac = (function () {
  "use strict";
  var LETTRES = "ABCDEFGHJLMNOPRSTV", ATTENTE = 700, LIGNE = 1100; // ATTENTE, LIGNE : les mêmes que dans verdict() de jeu.js
  var scene, vue = "", v = null, pieces = {};
  function d(parent, classe, x, y, l, h, texte, taille) {
    var e = document.createElement("div"), s = e.style; e.className = classe || "";
    if (x != null) s.left = x + "px"; if (y != null) s.top = y + "px"; if (l != null) s.width = l + "px"; if (h != null) s.height = h + "px";
    if (taille) s.fontSize = taille + "px"; if (texte != null) e.appendChild(document.createTextNode(texte));
    if (parent) parent.appendChild(e); return e;
  }
  function texte(p, classe, x, y, l, t, taille) { return d(p, "t " + classe, x, y, l, Math.ceil(taille * 1.25), t, taille); }
  function classe(e, c, oui) { var a = " " + e.className + " ", y = a.indexOf(" " + c + " ") >= 0; if (oui && !y) e.className += " " + c; else if (!oui && y) e.className = a.replace(" " + c + " ", " ").replace(/^ +| +$/g, ""); }
  function ecrire(e, t) { t = String(t); if (e.firstChild.nodeValue !== t) e.firstChild.nodeValue = t; }
  function fiche(id) { var l = v.joueurs || [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = v.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function tete(p, j, x, y, l) {
    var e = d(p, "tete", x, y, l, l), i; e.style.lineHeight = l + "px"; e.style.fontSize = l * .46 + "px";
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = document.createElement("img"); i.alt = ""; i.src = j.photo; e.appendChild(i); } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }
  function tient(t, l, max) { return Math.min(max, Math.floor(l / (t.length * .53))); }
  // La taille qui fait tenir un texte dans n lignes.
  function tasse(t, l, n, max) { return Math.max(26, Math.min(max, Math.floor(l * n / ((t.length + 4 * (n - 1)) * .55)))); }
  function maj(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function pluriel(n, m) { return n + " " + m + (n > 1 ? "s" : ""); }
  function noms(l) { var r = [], i; for (i = 0; i < l.length; i++) r.push(fiche(l[i]).pseudo); return r.length > 1 ? r.slice(0, -1).join(", ") + " et " + r[r.length - 1] : r[0] || ""; }
  function lettres(e) { return e.special && e.special.type === "deux" ? e.lettre + e.special.lettre : e.lettre; }
  function consigne(x) { return !x ? "" : x.type === "deux" ? "Deux lettres au choix" : x.type === "trois" ? "Au moins trois mots par réponse" : "La lettre " + x.lettre + " est interdite partout"; }
  function carre(p, e, x, y, l) { var t = lettres(e), c = d(p, "lettre", x, y, l, l, t, l * (t.length > 1 ? .5 : .7)); c.style.lineHeight = l + "px"; c.style.borderRadius = l * .28 + "px"; return c; }
  function mots(p, classe, x, y, l, h, t, n, max) { var e = d(p, "mots " + classe, x, y, l, h), s = document.createElement("span"); s.appendChild(document.createTextNode(t)); s.style.fontSize = tasse(t, l, n, max) + "px"; e.appendChild(s); return e; }

  /* ---------- Les écrans ---------- */
  function attente() {
    var l = v.joueurs || [], n = l.length, pas = Math.min(150, 1480 / Math.max(1, n)), i, x, m = document.createElement("img");
    m.src = "../commun/objets/petit-bac.png"; m.alt = ""; m.style.cssText = "left:650px;top:60px;width:300px;height:300px"; scene.appendChild(m); texte(scene, "c gros", 0, 380, 1600, "Petit bac express", 120);
    texte(scene, "c gris", 0, 535, 1600, n ? "La partie démarre quand l'hôte la lance" : "En attente des joueurs", 44);
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; tete(scene, l[i], x - 50, 640, 100); texte(scene, "c moyen", x - pas / 2 + 4, 750, pas - 8, l[i].pseudo, 28); }
    if (v.code) texte(scene, "c clair gros", 0, 812, 1600, "Code : " + v.code, 48);
  }
  function entete(e, t) { texte(scene, "gris moyen", 60, 34, 1100, "Manche " + e.manche + " sur " + e.manches + (t ? ", " + t : ""), 34); }
  function rangee(e, faits, y) {
    var n = e.gens.length, pas = Math.min(170, 1480 / n), i, x, b; pieces.joueurs = {};
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; b = d(scene, "joueur", x - pas / 2, y, pas, 140); tete(b, fiche(e.gens[i].id), pas / 2 - 42, 0, 84); d(b, "coche", pas / 2 + 16, 46, 46, 46); texte(b, "c moyen", 3, 90, pas - 6, fiche(e.gens[i].id).pseudo, 28); pieces.joueurs[e.gens[i].id] = b; }
  }
  function tirage() {
    var e = v.etat; entete(e); pieces.mot = texte(scene, "c gris moyen", 0, 130, 1600, "La lettre est…", 54);
    pieces.lettre = carre(scene, e, 610, 240, 380); pieces.consigne = texte(scene, "c clair gros", 0, 690, 1600, consigne(e.special) || " ", 56);
  }
  function ecrireEcran() {
    var e = v.etat, n = e.themes.length, i, h = Math.min(116, 500 / n), l;
    pieces.temps = d(scene, "temps"); entete(e, consigne(e.special).toLowerCase().replace("lettre " + (e.special ? (e.special.lettre || "").toLowerCase() : ""), "lettre " + (e.special ? e.special.lettre || "" : "")));
    if (e.special) scene.lastChild.className += " clair";
    carre(scene, e, 60, 150, 380); pieces.chrono = texte(scene, "c gros chrono", 60, 550, 380, "", 120);
    for (i = 0; i < n; i++) { l = d(scene, "theme arrive", 500, 150 + i * (h + 14), 1040, h); l.style.webkitAnimationDelay = l.style.animationDelay = i * .1 + "s"; mots(l, "moyen", 34, 0, 980, h, e.themes[i], h > 100 ? 2 : 1, 46); }
    pieces.cloche = texte(scene, "c gros cloche", 0, 686, 1600, " ", 44); rangee(e, null, 752);
  }
  function sujet(e) { entete(e, "thème " + (e.theme + 1) + " sur " + e.themes.length); carre(scene, e, 60, 96, 120); mots(scene, "gros", 210, 90, 1330, 130, e.themes[e.theme], 2, 62); }
  // Les réponses, sur une ou deux colonnes selon leur nombre.
  function cases(n, haut, bas) {
    var c = n > 5 ? 2 : 1, r = Math.ceil(n / c), h = Math.min(130, (bas - haut - (r - 1) * 14) / r), l = c > 1 ? 730 : 1480, i, t = [];
    for (i = 0; i < n; i++) t.push([60 + (c > 1 ? Math.floor(i / r) * 750 : 0), haut + (i % r) * (h + 14), l, h]); return t;
  }
  function vote() {
    var e = v.etat, n = e.groupes.length, p = cases(n, 246, 720), i, g, c; sujet(e);
    for (i = 0; i < n; i++) { g = e.groupes[i]; c = d(scene, "reponse arrive" + (g.hors ? " refusee" : ""), p[i][0], p[i][1], p[i][2], p[i][3]); c.style.webkitAnimationDelay = c.style.animationDelay = i * .08 + "s"; mots(c, "moyen", 30, 0, p[i][2] - 60 - (g.hors || g.n > 1 ? 280 : 0), p[i][3], maj(g.texte), p[i][3] > 84 ? 2 : 1, 48); if (g.hors || g.n > 1) mots(c, "gris droite", p[i][2] - 290, 0, 260, p[i][3], g.hors || "écrite " + g.n + " fois", 2, 28); }
    rangee(e, null, 752);
  }
  function defense() {
    var e = v.etat, a = e.defense.auteurs, i, n = Math.min(4, a.length); sujet(e);
    for (i = 0; i < n; i++) tete(scene, fiche(a[i]), 800 + (i - (n - 1) / 2) * 170 - 90, 246, 180);
    texte(scene, "c clair moyen", 0, 442, 1600, noms(a) + (a.length > 1 ? " défendent leur réponse" : " défend sa réponse"), 44);
    mots(scene, "c gros", 100, 500, 1400, 150, "« " + maj(e.defense.texte) + " »", 2, 84);
    pieces.reste = texte(scene, "c gros", 0, 654, 1600, "", 72); rangee(e, null, 752);
  }
  function verdict() {
    var e = v.etat, n = e.groupes.length, p = cases(n, 246, 860), i, k, g, c, a, m, x; sujet(e); pieces.lignes = [];
    if (!n) { texte(scene, "c gros", 0, 460, 1600, "Personne n'a trouvé", 90); return; }
    for (i = 0; i < n; i++) {
      g = e.groupes[i]; a = g.auteurs; m = Math.min(3, a.length); c = d(scene, "reponse voile" + (g.ok ? g.prix ? " aimee" : "" : " refusee"), p[i][0], p[i][1], p[i][2], p[i][3]); pieces.lignes.push(c);
      for (k = 0; k < m; k++) tete(c, fiche(a[k]), 20 + k * 40, (p[i][3] - Math.min(84, p[i][3] - 16)) / 2, Math.min(84, p[i][3] - 16)); x = 120 + (m - 1) * 40;
      mots(c, "moyen", x, 0, p[i][2] - x - 130, p[i][3] - 36, maj(g.texte), 1, 46);
      texte(c, "gris detail", x, p[i][3] - 44, p[i][2] - x - 130, noms(a) + (g.hors ? " : " + g.hors.charAt(0).toLowerCase() + g.hors.slice(1) : !g.ok ? " : refusée" : g.sauvee ? " : bien défendue" : g.coeurs ? ", " + pluriel(g.coeurs, "cœur") : ""), 27);
      k = d(c, "points gros", p[i][2] - 120, 0, 90, p[i][3], g.points ? "+" + g.points : "0", 56); k.style.lineHeight = p[i][3] + "px";
    }
  }
  function trier(e) { return e.gens.map(function (g, i) { return { id: g.id, i: i, p: e.points[g.id] || 0 }; }).sort(function (a, b) { return b.p - a.p || a.i - b.i; }); }
  function manche() {
    var e = v.etat, l = trier(e), n = l.length, h = Math.min(104, 690 / n), i, k, b, t;
    texte(scene, "c gros", 0, 40, 1600, "Scores", 84); texte(scene, "c gris", 0, 142, 1600, "Encore " + pluriel(e.manches - e.manche, "manche"), 38);
    for (i = 0; i < n; i++) {
      k = l[i].id; t = h - 34; b = d(scene, "rang arrive" + (i ? "" : " premier"), 300, 205 + i * h, 1000, h - 10); b.style.webkitAnimationDelay = b.style.animationDelay = (n - i) * .12 + "s"; tete(b, fiche(k), 14, 12, t);
      texte(b, "moyen", h + 10, (h - 10 - h * .55) / 2, 560, fiche(k).pseudo, h * .42);
      texte(b, "clair moyen droite", 640, (h - 10 - h * .55) / 2, 130, e.gains[k] ? "+" + e.gains[k] : "", h * .38); texte(b, "gros droite", 780, (h - 10 - h * .6) / 2, 190, l[i].p, h * .48);
    }
  }
  function fin() {
    var e = v.etat, l = trier(e), g = e.gagnants || [], i, j, m, place, h = [300, 220, 160], x = [320, 30, 610], p = e.palmares || [], t = !g.length ? "Personne n'a marqué" : g.length > 3 ? "Égalité à " + g.length + " !" : g.length > 1 ? "Égalité : " + noms(g) : fiche(g[0]).pseudo + " gagne la partie", large = p.length ? 940 : 1600, dx = p.length ? 0 : 310, pas, reste = l.slice(3);
    texte(scene, "c gros", 0, 26, 1600, t, tient(t, 1500, 80));
    for (i = 0; i < 3 && i < l.length; i++) {
      place = i; while (place && l[place - 1].p === l[i].p) place--; j = fiche(l[i].id); m = 720 - h[place];
      tete(scene, j, x[i] + dx + 75, m - 180, 130); texte(scene, "c moyen", x[i] + dx, m - 46, 280, j.pseudo, 34);
      m = d(scene, "marche arrive m" + place, x[i] + dx, m, 280, h[place]); texte(m, "c gros", 0, 14, 280, place + 1, 80); texte(m, "c moyen", 0, 110, 280, pluriel(l[i].p, "point"), 32);
    }
    pas = Math.min(200, (large - 40) / Math.max(1, reste.length));
    for (i = 0; i < reste.length; i++) { m = large / 2 + (i - (reste.length - 1) / 2) * pas; tete(scene, fiche(reste[i].id), m - 28, 738, 56); texte(scene, "c moyen", m - pas / 2 + 3, 798, pas - 6, fiche(reste[i].id).pseudo, 26); texte(scene, "c gris", m - pas / 2 + 3, 834, pas - 6, pluriel(reste[i].p, "pt"), 26); }
    if (p.length) texte(scene, "clair moyen", 960, 150, 580, "Les réponses préférées", 38);
    for (i = 0; i < 3 && i < p.length; i++) { m = d(scene, "reponse arrive", 960, 214 + i * 214, 580, 200); mots(m, "gris haut", 26, 14, 530, 62, p[i].theme, 2, 27); mots(m, "gros", 26, 74, 530, 78, maj(p[i].texte), 2, 42); texte(m, "gris", 26, 156, 530, noms(p[i].auteurs) + ", " + pluriel(p[i].coeurs, "cœur"), 27); }
  }

  /* ---------- Suivi du temps ---------- */
  var ECRANS = { attente: attente, tirage: tirage, ecrire: ecrireEcran, vote: vote, defense: defense, verdict: verdict, manche: manche, fin: fin }, SONS = { vote: "papier", defense: "cloche", manche: "nouvelle" };
  function heure() { return v.etat && v.etat.pause || (v.heure ? v.heure() : +new Date()); }
  function choisir() { var e = v.etat || {}; if (!ECRANS[e.phase]) return "attente"; return e.phase === "ecrire" && heure() < e.debut ? "tirage" : e.phase; }
  function battre() {
    if (!v || !scene) return; var nom = choisir(), e = v.etat || {}, t, i, k, n, cle = [nom, e.id || "", e.manche || "", e.theme || 0, nom === "attente" ? v.code + JSON.stringify((v.joueurs || []).map(function (j) { return j.id + j.pseudo + !!j.photo; })) : ""].join("|");
    if (cle !== vue) { k = vue.split("|")[0]; vue = cle; pieces = {}; scene.innerHTML = ""; scene.className = ""; ECRANS[nom](); if (nom === "fin") Sons.fin(e.id); else if (nom === "ecrire" && k === "tirage") Sons.jouer("depart"); else if (SONS[nom]) Sons.jouer(SONS[nom]); }
    if (!pieces.coupe && v.coupe) pieces.coupe = d(scene, "coupe c moyen", 550, 846, 500, 54, "Connexion perdue, un instant…", 30); else if (pieces.coupe && !v.coupe) { scene.removeChild(pieces.coupe); pieces.coupe = null; }
    if (!pieces.pause && e.pause) { pieces.pause = d(scene, "pause", 0, 0, 1600, 900); texte(pieces.pause, "c gros", 0, 330, 1600, "Pause", 160); texte(pieces.pause, "c gris", 0, 540, 1600, "L'hôte reprend quand tout le monde est là", 44); } else if (pieces.pause && !e.pause) { scene.removeChild(pieces.pause); pieces.pause = null; }
    if (pieces.joueurs) { k = nom === "ecrire" ? e.rendus : e.faits; for (i = 0; i < e.gens.length; i++) { t = e.gens[i].id; if (pieces.joueurs[t]) { classe(pieces.joueurs[t], "fait", (k || []).indexOf(t) >= 0); classe(pieces.joueurs[t], "efface", nom === "defense" && e.defense.auteurs.indexOf(t) >= 0); } } }
    if (nom === "tirage") {
      n = e.debut - 1500 - heure();
      if (n > 0) { if (!pieces.apres || heure() > pieces.apres) { pieces.apres = heure() + 60 + 140 * Math.max(0, 1 - n / 2000); ecrire(pieces.lettre, LETTRES.charAt(Math.floor(Math.random() * LETTRES.length))); Sons.jouer("suspense", { volume: .6 }); } pieces.consigne.style.visibility = "hidden"; }
      else if (!pieces.fixe) { pieces.fixe = true; ecrire(pieces.lettre, lettres(e)); ecrire(pieces.mot, "La lettre est"); classe(pieces.lettre, "fixe", true); pieces.consigne.style.visibility = ""; Sons.jouer("revele"); }
    } else if (nom === "ecrire") {
      t = Math.max(0, e.fin - heure()) / 1000; n = Math.ceil(t); k = "scaleX(" + Math.min(1, t / e.duree) + ")"; pieces.temps.style.webkitTransform = k; pieces.temps.style.transform = k; ecrire(pieces.chrono.firstChild ? pieces.chrono : pieces.chrono.appendChild(document.createTextNode("")).parentNode, n);
      classe(scene, "presse", t <= 10); classe(scene, "coeur", !!e.premier && t > 0 && t <= 10 && !e.pause); if (!e.pause) Sons.decompte(cle, n);
      if (e.premier && !pieces.sonnee) { pieces.sonnee = true; Sons.jouer("cloche"); ecrire(pieces.cloche, fiche(e.premier).pseudo + " a fini, dépêchez-vous !"); classe(pieces.cloche, "sonne", true); }
    } else if (nom === "defense") {
      ecrire(pieces.reste.firstChild ? pieces.reste : pieces.reste.appendChild(document.createTextNode("")).parentNode, (heure() < e.defense.ouvre ? "On écoute" : "À vous de juger") + ", encore " + Math.max(0, Math.ceil((e.defense.fin - heure()) / 1000)));
    } else if (nom === "verdict" && pieces.lignes.length) {
      t = heure() - e.revele - ATTENTE; n = pieces.lignes.length;
      for (i = 0; i < n; i++) { k = t >= (n - 1 - i) * LIGNE; if (k && pieces.lignes[i].className.indexOf("montre") < 0) { classe(pieces.lignes[i], "montre", true); if (t < (n - i) * LIGNE) Sons.jouer(e.groupes[i].points ? "bon" : "faux", { volume: .7 }); } }
    }
  }
  function ajuster() { if (!scene) return; var s = "scale(" + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ")"; scene.style.webkitTransform = s; scene.style.transform = s; }
  // donnees : { code, coupe: vrai sans réseau, etat, joueurs: [{ id, pseudo, photo }], heure: fonction qui rend l'heure commune en ms }
  function montrer(ou, donnees) {
    if (!scene) { scene = document.createElement("div"); scene.id = "bac"; ou.appendChild(scene); window.addEventListener("resize", ajuster); setInterval(battre, 80); }
    v = donnees; ajuster(); battre();
  }
  return { montrer: montrer };
})();
