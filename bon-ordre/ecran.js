// Ce que la TV affiche dans « Le bon ordre ». Aucune connexion ici : tv.js donne l'état du salon à EcranOrdre.montrer.
// Vieux JavaScript (ES5) pour les navigateurs de TV. Tout se déduit de l'état et de l'heure : la TV peut arriver en cours de route.
var EcranOrdre = (function () {
  "use strict";
  var RYTHME = { attente: 1800, ligne: 1700, bilan: 900 }, LETTRES = "ABCDE", CLASSEMENT = 8000; // RYTHME : le même que dans moteur.js
  var scene, vue = "", v = null, pieces = {};
  function d(parent, classe, x, y, l, h, texte, taille) {
    var e = document.createElement("div"), s = e.style; e.className = classe || "";
    if (x != null) s.left = x + "px"; if (y != null) s.top = y + "px"; if (l != null) s.width = l + "px"; if (h != null) s.height = h + "px";
    if (taille) s.fontSize = taille + "px"; if (texte != null) e.appendChild(document.createTextNode(texte));
    if (parent) parent.appendChild(e); return e;
  }
  function texte(p, classe, x, y, l, t, taille) { return d(p, "t " + classe, x, y, l, Math.ceil(taille * 1.25), t, taille); }
  function image(p, x, y, l) { var i = document.createElement("img"); i.src = "../commun/objets/bon-ordre.png"; i.alt = ""; i.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + l + "px;height:" + l + "px"; p.appendChild(i); return i; }
  // La photo d'un élément. Elle n'apparaît qu'une fois chargée ; sans elle, la couleur de la case suffit.
  function photo(p, i, x, y, l, h) {
    var nom = (v.etat.images || [])[i], m; if (!/^[a-z0-9-]+$/.test(nom || "")) return;
    m = document.createElement("img"); m.className = "photo"; m.alt = ""; m.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + l + "px;height:" + h + "px";
    m.onload = function () { m.className = "photo prete"; }; m.src = "images/" + nom + ".jpg"; p.appendChild(m);
  }
  function classe(e, c, oui) { var a = " " + e.className + " ", y = a.indexOf(" " + c + " ") >= 0; if (oui && !y) e.className += " " + c; else if (!oui && y) e.className = a.replace(" " + c + " ", " ").replace(/^ +| +$/g, ""); }
  function fiche(id) { var l = v.joueurs || [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = v.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function tete(p, j, x, y, l) {
    var e = d(p, "tete", x, y, l, l), i; e.style.lineHeight = l + "px"; e.style.fontSize = l * .46 + "px";
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = document.createElement("img"); i.alt = ""; i.src = j.photo; e.appendChild(i); } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }
  // La taille qui fait tenir un titre sur une seule ligne.
  function tient(t, l, max) { return Math.min(max, Math.floor(l / (t.length * .53))); }
  function pluriel(n, m) { return n + " " + m + (n > 1 ? "s" : ""); }
  function position(n) { return n === 1 ? "1er" : n + "e"; }

  /* ---------- Les écrans ---------- */
  function attente() {
    var l = v.joueurs || [], n = l.length, pas = Math.min(150, 1480 / Math.max(1, n)), i, x;
    image(scene, 650, 60, 300); texte(scene, "c gros", 0, 380, 1600, "Le bon ordre", 120);
    texte(scene, "c gris", 0, 535, 1600, n ? "La partie démarre quand l'hôte la lance" : "En attente des joueurs", 44);
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; tete(scene, l[i], x - 50, 640, 100); texte(scene, "c moyen", x - pas / 2 + 4, 750, pas - 8, l[i].pseudo, 28); }
    if (v.code) texte(scene, "c or gros", 0, 812, 1600, "Code : " + v.code, 48);
  }
  function entete(e) {
    texte(scene, "gris moyen", 60, 34, 900, "Manche " + e.numero + " sur " + e.total + (e["double"] ? ", points doublés" : ""), 34);
    if (e["double"]) scene.lastChild.className += " or";
  }
  function classer() {
    var e = v.etat, i, t, n = e.gens.length, pas = Math.min(170, 1480 / n), x, b;
    pieces.temps = d(scene, "temps"); entete(e);
    pieces.chrono = texte(scene, "gros chrono", 1340, 26, 200, "", 92); pieces.chrono.style.textAlign = "right";
    texte(scene, "c gris moyen", 200, 96, 1200, e.sujet, 44); texte(scene, "c gros", 60, 152, 1480, e.q, tient(e.q, 1480, 78));
    for (i = 0; i < 5; i++) { t = d(scene, "tuile arrive e" + i, 60 + i * 300, 266, 280, 366); t.style.webkitAnimationDelay = t.style.animationDelay = i * .09 + "s"; photo(t, i, 8, 8, 264, 198); d(t, "lettre", null, null, null, null, LETTRES.charAt(i)); d(t, "nom", null, null, null, null, e.noms[i], tient(e.noms[i].split(" ").sort(function (x, y) { return y.length - x.length; })[0], 256, 36)); }
    d(scene, "axe", 60, 654, 1450, 12); d(scene, "fleche", 1504, 636);
    texte(scene, "moyen", 60, 680, 700, e.de, 34); b = texte(scene, "moyen", 840, 680, 700, e.a, 34); b.style.textAlign = "right";
    pieces.joueurs = {};
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; b = d(scene, "joueur", x - pas / 2, 750, pas, 140); tete(b, fiche(e.gens[i].id), pas / 2 - 44, 0, 88); d(b, "coche", pas / 2 + 16, 50, 46, 46); texte(b, "c moyen", 3, 94, pas - 6, fiche(e.gens[i].id).pseudo, 28); pieces.joueurs[e.gens[i].id] = b; }
  }
  function resultat() {
    var e = v.etat, n = e.gens.length, large = n > 6 ? 600 : 720, debut = 60 + large + 30, pas = Math.min(150, (1550 - debut) / n), i, k, r, c, f, j, x, taille = Math.min(84, pas - 14), jeton, bon, p, g;
    debut += (1550 - debut - pas * n) / 2;
    pieces.avance = (e.ensuite || []).map(function (nom) { var m = new Image(); m.src = "images/" + nom + ".jpg"; return m; });
    entete(e); texte(scene, "gros", 60, 88, large + 20, e.q, tient(e.q, large + 20, 50)); texte(scene, "gris", 60, 152, large, e.sujet, 36); pieces.lignes = [];
    for (k = 0; k < n; k++) { x = debut + k * pas; j = fiche(e.gens[k].id); tete(scene, j, x + pas / 2 - 36, 96, 72); texte(scene, "c moyen", x + 2, 174, pas - 4, j.pseudo, pas < 100 ? 22 : 27); }
    for (r = 0; r < 5; r++) {
      f = d(scene, "", 0, 222 + r * 114, 1600, 104); pieces.lignes.push(f); i = e.ordre[r];
      c = d(f, "case", 60, 0, large, 104); d(c, "quoi", 0, 14, large, 76, "?", 62); p = d(c, "fond e" + i);
      d(p, "gros c", 0, 20, 90, 64, LETTRES.charAt(i), 54); photo(p, i, 88, 8, 117, 88); texte(p, "moyen", 220, 12, large - 230, e.noms[i], tient(e.noms[i], large - 230, large < 700 ? 33 : 38)); texte(p, "", 220, 57, large - 230, e.valeurs[i], 30);
      for (k = 0; k < n; k++) {
        x = debut + k * pas + (pas - taille) / 2; c = e.copies[e.gens[k].id];
        if (!c) { d(f, "gris c", debut + k * pas, 26, pas, 50, "–", 40); continue; }
        bon = c[r] === i; jeton = d(f, "jeton e" + c[r] + (bon ? " bien" : " mal"), x, (104 - taille) / 2, taille, taille, LETTRES.charAt(c[r]), taille * .56); jeton.style.lineHeight = taille + "px"; if (!bon) d(f, "croix", x + taille - 25, (104 - taille) / 2 - 7, 34, 34);
      }
    }
    for (k = 0; k < n; k++) { g = e.gains[e.gens[k].id]; c = e.copies[e.gens[k].id]; p = c && c.join() === e.ordre.join(); jeton = d(scene, "bilan gain" + (p ? " parfait" : ""), debut + k * pas + 5, 800, pas - 10, 66, "+" + g, 40); jeton.style.lineHeight = "66px"; }
    if (e.plantage) { p = d(scene, "bilan plantage", 60, 798, large, 84); texte(p, "moyen", 24, 8, large - 48, fiche(e.plantage.id).pseudo + " s'est bien planté", 30); texte(p, "", 24, 44, large - 48, e.noms[e.plantage.x] + " : mis " + position(e.plantage.mis + 1) + ", c'était " + position(e.plantage.vrai + 1), 26); }
    else { p = d(scene, "bilan case", 60, 798, large, 84); texte(p, "moyen", 24, 22, large - 48, "Pas de gros plantage cette fois", 32); }
  }
  function trier(points, gens) { return gens.map(function (g, i) { return { id: g.id, i: i, p: points[g.id] || 0 }; }).sort(function (a, b) { return b.p - a.p || a.i - b.i; }); }
  function classement() {
    var e = v.etat, avant = trier(e.avant || e.points, e.gens), apres = trier(e.points, e.gens), n = avant.length, h = Math.min(104, 690 / n), i, k, l, b, t, max = Math.max(1, apres[0].p), but = {};
    texte(scene, "c gros", 0, 40, 1600, "Classement", 84); texte(scene, "c gris", 0, 142, 1600, e.numero + 1 === e.total ? "Dernière manche : les points comptent double" : "Encore " + pluriel(e.total - e.numero, "manche"), 38);
    for (i = 0; i < n; i++) but[apres[i].id] = i; pieces.rangs = [];
    for (i = 0; i < n; i++) {
      k = avant[i].id; t = h - 34; l = d(scene, "rang" + (but[k] === 0 ? " premier" : ""), 300, 205 + i * h, 1000, h - 10); tete(l, fiche(k), 14, 12, t);
      texte(l, "moyen", h + 10, (h - 10 - h * .55) / 2, 560, fiche(k).pseudo, h * .42);
      b = texte(l, "or moyen", 640, (h - 10 - h * .55) / 2, 130, e.gains[k] ? "+" + e.gains[k] : "", h * .38); b.style.textAlign = "right"; b = texte(l, "gros", 780, (h - 10 - h * .6) / 2, 190, (e.points[k] || 0), h * .48); b.style.textAlign = "right";
      pieces.rangs.push({ e: l, y: 205 + but[k] * h });
    }
  }
  function fin() {
    var e = v.etat, l = trier(e.points, e.gens), g = e.gagnants || [], i, j, m, place, h = [330, 250, 190], x = [620, 250, 990], reste = l.slice(3), pas, noms = [];
    for (i = 0; i < g.length; i++) noms.push(fiche(g[i]).pseudo);
    i = !g.length ? "Tout le monde s'est planté" : g.length > 1 ? "Égalité : " + noms.slice(0, 3).join(", ") : noms[0] + " gagne la partie"; texte(scene, "c gros", 0, 30, 1600, i, tient(i, 1500, 80));
    for (i = 0; i < 3 && i < l.length; i++) {
      place = i; while (place && l[place - 1].p === l[i].p) place--; j = fiche(l[i].id); m = 740 - h[place];
      tete(scene, j, x[i] + 110, m - 190, 140); texte(scene, "c moyen", x[i], m - 46, 360, j.pseudo, 36);
      m = d(scene, "marche arrive m" + place, x[i], m, 360, h[place], null); texte(m, "c gros", 0, 24, 360, place + 1, 100); texte(m, "c moyen", 0, 138, 360, pluriel(l[i].p, "point"), 34);
    }
    pas = Math.min(260, 1500 / Math.max(1, reste.length));
    for (i = 0; i < reste.length; i++) { j = fiche(reste[i].id); m = 800 + (i - (reste.length - 1) / 2) * pas; tete(scene, j, m - 28, 754, 56); texte(scene, "c moyen", m - pas / 2 + 4, 812, pas - 8, j.pseudo, 27); texte(scene, "c gris", m - pas / 2 + 4, 846, pas - 8, pluriel(reste[i].p, "point"), 26); }
  }

  /* ---------- Suivi du temps ---------- */
  var ECRANS = { attente: attente, classer: classer, resultat: resultat, classement: classement, fin: fin };
  function heure() { return v.heure ? v.heure() : +new Date(); }
  function choisir() {
    var e = v.etat || {}; if (!ECRANS[e.phase]) return "attente";
    return e.phase === "resultat" && e.numero < e.total && heure() - e.revele > RYTHME.attente + 5 * RYTHME.ligne + RYTHME.bilan + CLASSEMENT ? "classement" : e.phase;
  }
  function battre() {
    if (!v || !scene) return; var nom = choisir(), e = v.etat || {}, cle = nom + "|" + (e.id || "") + "|" + (e.numero || "") + "|" + (nom === "attente" ? v.code + JSON.stringify((v.joueurs || []).map(function (j) { return j.id + j.pseudo; })) : ""), t, i, k;
    if (!pieces.coupe && v.coupe && cle === vue) { pieces.coupe = d(scene, "coupe c moyen", 550, 846, 500, 54, "Connexion perdue, un instant…", 30); } else if (pieces.coupe && !v.coupe) { scene.removeChild(pieces.coupe); pieces.coupe = null; }
    if (cle !== vue) { vue = cle; pieces = {}; scene.innerHTML = ""; scene.className = ""; ECRANS[nom](); if (nom === "classer") Sons.jouer("envoye"); else if (nom === "fin") Sons.fin(e.id); }
    if (nom === "classer") {
      t = Math.max(0, e.fin - heure()) / 1000; k = "scaleX(" + Math.min(1, t / e.duree) + ")"; pieces.temps.style.webkitTransform = k; pieces.temps.style.transform = k; k = String(Math.min(e.duree, Math.ceil(t)));
      if (pieces.chrono.firstChild.nodeValue !== k) pieces.chrono.firstChild.nodeValue = k; classe(scene, "presse", t <= 10); Sons.decompte(cle, Math.ceil(t));
      for (i = 0; i < e.gens.length; i++) classe(pieces.joueurs[e.gens[i].id], "fait", e.faits.indexOf(e.gens[i].id) >= 0);
    } else if (nom === "resultat") {
      t = heure() - e.revele - RYTHME.attente; k = t < 0 ? 0 : Math.min(5, Math.floor(t / RYTHME.ligne) + 1);
      if (k > (pieces.sonnees || 0)) { pieces.sonnees = k; if (t < 5 * RYTHME.ligne) Sons.jouer("revele"); } // une note par ligne, muette si la TV arrive après
      if (t >= 5 * RYTHME.ligne && !pieces.applaudi) { pieces.applaudi = true; if (t < 5 * RYTHME.ligne + 3000) Sons.jouer("applaudir"); }
      for (i = 0; i < 5; i++) { k = t - i * RYTHME.ligne; classe(pieces.lignes[i], "vu", k >= 0); classe(pieces.lignes[i], "suspense", k < 0 && k >= -RYTHME.ligne); }
      classe(scene, "fini", t >= 5 * RYTHME.ligne);
    } else if (nom === "classement" && !pieces.bouge) { pieces.bouge = true; k = pieces.rangs; setTimeout(function () { for (var r = 0; r < k.length; r++) k[r].e.style.top = k[r].y + "px"; }, 900); }
  }
  function ajuster() { if (!scene) return; var s = "scale(" + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ")"; scene.style.webkitTransform = s; scene.style.transform = s; }
  // donnees : { code, coupe: vrai sans réseau, etat, joueurs: [{ id, pseudo, photo }], heure: fonction qui rend l'heure commune en ms }
  function montrer(ou, donnees) {
    if (!scene) { scene = document.createElement("div"); scene.id = "ordre"; ou.appendChild(scene); window.addEventListener("resize", ajuster); setInterval(battre, 100); }
    v = donnees; ajuster(); battre();
  }
  return { montrer: montrer };
})();
