// Ce que la TV affiche dans « Dessin téléphoné » : qui a fini, puis les carnets en grand, page après page. tv.js donne l'état à EcranTelephone.montrer.
// Vieux JavaScript (ES5) pour les navigateurs de TV. Une scène de 1600 x 900 agrandie d'un bloc.
var EcranTelephone = (function () {
  "use strict";
  var scene, vue = "", v = null, pieces = {}, arret = null;
  function d(parent, classe, x, y, l, h, texte, taille) {
    var e = document.createElement("div"), s = e.style; e.className = classe || "";
    if (x != null) s.left = x + "px"; if (y != null) s.top = y + "px"; if (l != null) s.width = l + "px"; if (h != null) s.height = h + "px";
    if (taille) s.fontSize = taille + "px"; if (texte != null) e.appendChild(document.createTextNode(texte));
    if (parent) parent.appendChild(e); return e;
  }
  function texte(p, classe, x, y, l, t, taille) { return d(p, "t " + classe, x, y, l, Math.ceil(taille * 1.25), t, taille); }
  function classe(e, c, oui) { var a = " " + e.className + " ", y = a.indexOf(" " + c + " ") >= 0; if (oui && !y) e.className += " " + c; else if (!oui && y) e.className = a.replace(" " + c + " ", " ").replace(/^ +| +$/g, ""); }
  function ecrire(e, t) { t = String(t); if (!e.firstChild) e.appendChild(document.createTextNode(t)); else if (e.firstChild.nodeValue !== t) e.firstChild.nodeValue = t; }
  function cherche(l, id) { for (var i = 0; l && i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function fiche(id) { return cherche(v.joueurs, id) || cherche(v.etat.gens, id) || { pseudo: "?" }; }
  function deNom(n) { return /^[aeiouyhàâäéèêëîïôöûüœ]/i.test(n) ? "d'" + n : "de " + n; }
  function noms(l) { var r = [], i; for (i = 0; i < l.length; i++) r.push(fiche(l[i]).pseudo); return r.length > 1 ? r.slice(0, -1).join(", ") + " et " + r[r.length - 1] : r[0] || ""; }
  function tete(p, j, x, y, l) {
    var e = d(p, "tete", x, y, l, l), i; e.style.lineHeight = l + "px"; e.style.fontSize = l * .46 + "px";
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = document.createElement("img"); i.alt = ""; i.src = j.photo; e.appendChild(i); } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }
  // Un texte centré, à la plus grande taille qui tient dans n lignes.
  function mots(p, c, x, y, l, h, t, n, max) { var e = d(p, "mots " + c, x, y, l, h), s = document.createElement("span"); s.appendChild(document.createTextNode(t)); s.style.fontSize = Math.max(28, Math.min(max, Math.floor(l * n / ((t.length + 6 * (n - 1)) * .56)))) + "px"; e.appendChild(s); return e; }
  function papier(p, x, y, l, dessin, duree) {
    var e = d(p, "papier", x, y, l, l * Toile.H / Toile.L), c = document.createElement("canvas"), f, t; c.width = l; c.height = l * Toile.H / Toile.L; e.appendChild(c); f = Toile.creer(c); t = Trace.decoder(dessin);
    if (!dessin) { t = d(e, "c blanche", 0, 0, l, l * Toile.H / Toile.L, "Feuille blanche", 40); t.style.lineHeight = l * Toile.H / Toile.L + "px"; } else if (duree) arret = Trace.rejouer(f, t, duree); else f.remplacer(t);
    return e;
  }

  /* ---------- Les écrans ---------- */
  function rangee(l, y, t) {
    var n = l.length, pas = Math.min(t * 1.7, 1480 / Math.max(1, n)), i, b; t = Math.min(t, pas - 14); pieces.joueurs = {};
    for (i = 0; i < n; i++) { b = d(scene, "joueur", 800 + (i - (n - 1) / 2) * pas - pas / 2, y, pas, t + 50); tete(b, fiche(l[i].id), (pas - t) / 2, 0, t); d(b, "coche", (pas + t) / 2 - 38, t - 40, 44, 44); texte(b, "c moyen", 3, t + 8, pas - 6, fiche(l[i].id).pseudo, 28); pieces.joueurs[l[i].id] = b; }
  }
  function objet(y, l) { var m = document.createElement("img"); m.src = "../commun/objets/dessin-telephone.png"; m.alt = ""; m.style.cssText = "left:" + (800 - l / 2) + "px;top:" + y + "px;width:" + l + "px;height:" + l + "px"; scene.appendChild(m); }
  function attente() {
    objet(50, 320); texte(scene, "c gros", 0, 380, 1600, "Dessin téléphoné", 120); texte(scene, "c gris", 0, 540, 1600, v.joueurs.length ? "La partie démarre quand l'hôte la lance" : "En attente des joueurs", 44);
    rangee(v.joueurs, 636, 100); for (var i = 0; i < v.joueurs.length; i++) classe(pieces.joueurs[v.joueurs[i].id], "fait sans", true); if (v.code) texte(scene, "c clair gros", 0, 822, 1600, "Code : " + v.code, 48);
  }
  function etape() {
    var e = v.etat, k = e.etape; texte(scene, "gris moyen", 60, 40, 1000, (e.manches > 1 ? "Manche " + e.manche + ", étape " : "Étape ") + (k + 1) + " sur " + e.etapes, 36);
    pieces.chrono = texte(scene, "droite gros", 1240, 30, 300, "", 90); objet(110, 270);
    mots(scene, "c gros", 100, 390, 1400, 130, !k ? "Écrivez une phrase bizarre" : k % 2 ? "Dessinez ce que vous lisez" : "Écrivez ce que vous voyez", 1, 100);
    texte(scene, "c gris", 0, 530, 1600, "Ne montrez pas votre téléphone", 42); rangee(e.gens, 640, 130);
  }
  function legende(p, k) { return p.vide ? p.t === "dessin" ? " a laissé la feuille blanche" : " n'a rien écrit, l'app a mis" : p.t === "dessin" ? " a dessiné" : k ? " a cru voir" : " a écrit"; }
  function montre() {
    var e = v.etat, k = e.page, p = e.pages[k], a = e.pages[k - 1], frais = v.heure() - e.tourne < 4000, b;
    texte(scene, "gris moyen", 60, 36, 900, "Le carnet " + deNom(fiche(e.ordre[e.carnet]).pseudo), 36); texte(scene, "gris moyen droite", 1040, 36, 500, (e.carnet + 1) + " sur " + e.ordre.length, 36);
    if (p.t === "dessin") {
      mots(scene, "c gris", 100, 88, 1400, 84, "« " + a.v + " »", 1, 48); papier(scene, 380, 184, 840, p.v, frais ? 2200 : 0);
      tete(scene, fiche(p.de), 100, 420, 170); mots(scene, "c moyen", 40, 606, 290, 120, fiche(p.de).pseudo + legende(p, k), 3, 38);
    } else {
      if (a) papier(scene, 60, 180, 700, a.v); b = a ? 820 : 160;
      tete(scene, fiche(p.de), b, 190, 110); mots(scene, "gauche moyen clair", b + 136, 190, a ? 580 : 1000, 110, fiche(p.de).pseudo + legende(p, k), 2, 46);
      mots(scene, "c gros bulle arrive", b, 330, a ? 720 : 1280, 370, p.v, a ? 4 : 3, 104);
      if (k && k + 1 === e.etapes) mots(scene, "c moyen", 60, 780, 1480, 80, "Au départ : « " + e.pages[0].v + " »", 1, 50);
    }
  }
  function vote() { objet(70, 320); mots(scene, "c gros", 100, 400, 1400, 130, "Quel est le dessin le plus drôle ?", 1, 92); texte(scene, "c gris", 0, 534, 1600, "Votez sur vos téléphones", 44); rangee(v.etat.gens, 640, 130); }
  function resultat() {
    var e = v.etat, fin = e.phase === "fin", g = e.gagnants || [], m = e.meilleurs, n = m.length, l = n > 1 ? 440 : 760, h, i, x, b, r = e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; });
    mots(scene, "c gros", 60, 20, 1480, 110, fin ? g.length ? g.length > 1 ? "Égalité : " + noms(g) : fiche(g[0]).pseudo + " gagne la partie" : "Personne ne gagne cette fois" : n > 1 ? "Les dessins préférés" : n ? "Le dessin préféré" : "Personne n'a voté", 1, 80);
    if (n < 2) { // un grand dessin à gauche, les points à droite
      if (n) { papier(scene, 60, 150, l, m[0].v, 1800); mots(scene, "c moyen", 60, 792, l, 90, m[0].phrase, 2, 38); x = 880; } else x = 470;
      h = Math.min(100, 700 / r.length); for (i = 0; i < r.length; i++) { b = d(scene, "rang arrive" + (g.indexOf(r[i].id) >= 0 ? " premier" : ""), x, 150 + i * h, 660, h - 10); tete(b, fiche(r[i].id), 12, 8, h - 26); texte(b, "moyen", h + 6, (h - 10 - h * .5) / 2, 380, fiche(r[i].id).pseudo, h * .4); texte(b, "gros droite", 480, (h - 10 - h * .56) / 2, 150, e.points[r[i].id], h * .45); }
    } else {
      for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * 500 - l / 2; papier(scene, x, 160, l, m[i].v); mots(scene, "c moyen", x, 536, l, 90, m[i].phrase, 2, 34); texte(scene, "c clair", x, 630, l, "par " + fiche(m[i].de).pseudo, 32); }
      rangee(r, 710, 90); for (i = 0; i < r.length; i++) { b = pieces.joueurs[r[i].id]; ecrire(b.lastChild, fiche(r[i].id).pseudo + " " + e.points[r[i].id]); classe(b, "fait", true); classe(b, "sans", true); } pieces.joueurs = null;
    }
  }

  /* ---------- Suivi ---------- */
  var ECRANS = { attente: attente, etape: etape, montre: montre, vote: vote, resultat: resultat, fin: resultat };
  function battre() {
    if (!v || !scene) return; var e = v.etat || {}, nom = ECRANS[e.phase] ? e.phase : "attente", i, n, p, t, change;
    var cle = [nom, e.id || "", e.manche || 0, e.etape || 0, nom === "montre" ? e.carnet + "-" + e.page : "", nom === "attente" ? v.code + JSON.stringify(v.joueurs.map(function (j) { return j.id + j.pseudo + !!j.photo; })) : ""].join("|");
    if (cle !== vue) {
      change = vue !== ""; vue = cle; pieces = {}; if (arret) { arret(); arret = null; } scene.innerHTML = ""; ECRANS[nom]();
      if (nom === "fin") Sons.fin(e.id); else if (change) { p = nom === "montre" ? e.pages[e.page] : null; Sons.jouer(p ? p.t === "dessin" ? "crayon" : e.page ? "revele" : "papier" : nom === "vote" ? "cloche" : nom === "resultat" ? "applaudir" : "papier"); }
    }
    if (!pieces.coupe && v.coupe) pieces.coupe = d(scene, "coupe c moyen", 550, 846, 500, 54, "Connexion perdue, un instant…", 30); else if (pieces.coupe && !v.coupe) { scene.removeChild(pieces.coupe); pieces.coupe = null; }
    if (!pieces.pause && e.pause) { pieces.pause = d(scene, "pause", 0, 0, 1600, 900); texte(pieces.pause, "c gros", 0, 330, 1600, "Pause", 160); } else if (pieces.pause && !e.pause) { scene.removeChild(pieces.pause); pieces.pause = null; }
    if (pieces.joueurs && (nom === "etape" || nom === "vote")) for (i = 0; i < e.gens.length; i++) { t = pieces.joueurs[e.gens[i].id]; if (t) classe(t, "fait", (e.faits || []).indexOf(e.gens[i].id) >= 0); }
    if (pieces.chrono && e.finA) { n = Math.max(0, Math.ceil((e.finA - (e.pause || v.heure())) / 1000)); ecrire(pieces.chrono, n); classe(pieces.chrono, "vite", n <= 10); if (!e.pause) Sons.decompte(cle, n); }
  }
  function ajuster() { if (!scene) return; var s = "scale(" + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ")"; scene.style.webkitTransform = s; scene.style.transform = s; }
  // donnees : { code, coupe: vrai sans réseau, etat, joueurs: [{ id, pseudo, photo }], heure: fonction qui rend l'heure commune en ms }
  function montrer(ou, donnees) {
    if (!scene) { scene = document.createElement("div"); scene.id = "tel"; ou.appendChild(scene); window.addEventListener("resize", ajuster); setInterval(battre, 100); }
    v = donnees; ajuster(); battre();
  }
  return { montrer: montrer };
})();
