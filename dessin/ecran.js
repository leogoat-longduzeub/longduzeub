// L'écran TV de « Dessin en direct » : il montre l'état donné par l'hôte et rejoue le dessin au fur et à mesure.
// En vieux JavaScript (ES5). Il ne sait pas d'où viennent les données : voir tv.js.
//   Ecran.joueurs([{id, pseudo, photo}])   Ecran.etat(etat)   Ecran.ordres(numero du dessin, [ordres], lent)   Ecran.tout(numero, traits)   Ecran.ancien(numero, traits)
var Ecran = (function () {
  "use strict";
  var TEINTES = ["#e5386d", "#2a7bea", "#1f9d55", "#e8740c", "#8a3fd1", "#0f97a8", "#c22f2f", "#5563e8", "#a8751a", "#d13fb0"];
  var cadre = document.getElementById("cadre"), e = null, gens = {}, cle = "", heure = function () { return +new Date(); };
  var file = [], lent = false, numero = -1, dessins = [], partie = null, vuRate = null, rateFin = 0;

  function el(nom, classe, texte) { var x = document.createElement(nom); if (classe) x.className = classe; if (texte !== undefined) x.appendChild(document.createTextNode(texte)); return x; }
  function id(nom, balise) { var x = el(balise || "div"); x.id = nom; return x; }
  function vider(x) { while (x.firstChild) x.removeChild(x.firstChild); return x; }
  function mettre(x) { var i; for (i = 1; i < arguments.length; i++) if (arguments[i]) x.appendChild(arguments[i]); return x; }
  function fiche(i) { var k; if (e && e.gens) for (k = 0; k < e.gens.length; k++) if (e.gens[k].id === i) return e.gens[k]; return gens[i] || { pseudo: "?", c: 0 }; }
  function nom(i) { return (gens[i] || fiche(i)).pseudo; }
  function rond(i, t) {
    var r = el("div", "rond", nom(i).charAt(0).toUpperCase()), p = gens[i] && gens[i].photo, m;
    r.style.width = r.style.height = r.style.lineHeight = t + "px"; r.style.fontSize = t * .46 + "px"; r.style.background = TEINTES[fiche(i).c || 0];
    if (p) { m = el("img"); m.alt = ""; m.onerror = function () { if (m.parentNode) m.parentNode.removeChild(m); }; m.src = p; r.appendChild(m); } return r;
  }
  function s(n) { return n > 1 ? "s" : ""; }

  /* ---------- Les morceaux de la scène ---------- */
  var attente = id("attente"), feuille = id("feuille"), canvas = el("canvas"), voile = id("voile"), cote = id("cote"), buzz = id("buzz"), rate = id("rate"), reponse = id("reponse"), fin = id("fin");
  mettre(feuille, canvas, voile); mettre(cadre, attente, feuille, cote, buzz, rate, reponse, fin);
  var artiste = id("artiste"), temps = id("temps"), secondes = id("secondes"), valeur = id("valeur"), indice = id("indice"), scores = id("scores"), arc;
  temps.innerHTML = '<svg viewBox="0 0 250 250"><circle cx="125" cy="125" r="108" fill="none" stroke="#202944" stroke-width="22"/><circle id="arc" cx="125" cy="125" r="108" fill="none" stroke="#bacdfe" stroke-width="22" stroke-linecap="round" stroke-dasharray="678.600" transform="rotate(-90 125 125)"/></svg>';
  mettre(temps, secondes, valeur); mettre(cote, artiste, temps, indice, scores); arc = temps.querySelector("#arc");
  var toile = Toile.creer(canvas), jauge;
  function echelle() {
    var k = Math.min(window.innerWidth / 1600, window.innerHeight / 900), d = Math.min(2, window.devicePixelRatio || 1) * k, t = "scale(" + k + ")";
    cadre.style.webkitTransform = t; cadre.style.transform = t; d = Math.max(.6, Math.min(1.6, d)); toile.taille(Math.round(960 * d), Math.round(800 * d));
  }
  window.addEventListener("resize", echelle); echelle();

  /* ---------- Le dessin, rejoué en douceur ---------- */
  function garder() { if (numero >= 0) dessins[numero] = JSON.parse(JSON.stringify(toile.traits)); }
  function changer(n) { if (n === numero) return; jouer(1e9); garder(); numero = n; file = []; toile.remplacer(dessins[n] || []); }
  function ordres(n, l, estLent, vite) {
    var i, j, o; if (n < numero) return; changer(n); lent = !!estLent;
    // Les longs morceaux sont coupés point par point, pour que le trait avance au lieu de sauter.
    for (i = 0; i < l.length; i++) { o = l[i]; if (o[0] === 1) for (j = 1; j + 1 < o.length; j += 2) file.push([1, o[j], o[j + 1]]); else file.push(o); }
    if (vite) jouer(1e9);
  }
  function jouer(n) { while (n-- > 0 && file.length) toile.ordre(file.shift()); }
  function image() { if (file.length) jouer(Math.max(1, Math.ceil(file.length / (lent ? 45 : 4)))); (window.requestAnimationFrame || function (f) { setTimeout(f, 33); })(image); }
  image();

  /* ---------- Écrans ---------- */
  function montrer() { var l = [attente, feuille, voile, cote, buzz, reponse, fin], i, j, v; for (i = 0; i < l.length; i++) { v = false; for (j = 0; j < arguments.length; j++) if (arguments[j] === l[i]) v = true; l[i].hidden = !v; } }
  function ligneScore(g, t, classe) { var x = el("div", "ligne" + (classe || "")); mettre(x, rond(g.id, t), document.createTextNode(nom(g.id)), el("i", "", e.points[g.id])); return x; }
  function tries() { return e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }); }
  function dessinerScores() { var l = tries(), i, t = heure(); vider(scores); scores.className = l.length > 5 ? "serre" : ""; for (i = 0; i < l.length; i++) scores.appendChild(ligneScore(l[i], l.length > 5 ? 38 : 46, e.bloques && e.bloques[l[i].id] > t ? " bloque" : "")); }
  function tour() { return "Dessin " + (e.tour + 1) + " sur " + e.total; }
  function dessiner() {
    var i, l, g, x, k;
    if (!e || !e.phase) {
      montrer(attente); vider(attente); x = el("img"); x.src = "../commun/objets/dessin.png"; x.alt = ""; l = [];
      for (k in gens) l.push(k); g = el("div", "gens"); for (i = 0; i < l.length; i++) g.appendChild(mettre(el("div", "un"), rond(l[i], 96), document.createTextNode(gens[l[i]].pseudo)));
      mettre(attente, x, el("h1", "", "Dessin en direct"), el("p", "", "La partie démarre quand l'hôte la lance"), g); return;
    }
    if (e.phase === "fin") {
      montrer(fin); vider(fin); l = tries(); mettre(fin, el("h2", "", "Classement")); x = id("podium"); if (l.length > 8) x.className = "serre";
      for (i = 0; i < l.length; i++) { k = e.points[l[i].id] === e.points[l[0].id] && e.points[l[0].id] > 0; x.appendChild(ligneScore(l[i], k && i < 2 ? 100 : 52, k && i < 2 ? " premier" : k ? " premier egal" : "")); }
      mettre(fin, x, galerie()); return;
    }
    if (e.phase === "resultat") {
      montrer(feuille, reponse); vider(reponse); x = el("h2", e.mot && e.mot.length > 14 ? "long" : "", e.mot || "Personne n'a dessiné");
      mettre(reponse, el("span", "", e.trouve ? "C'était bien" : "Personne n'a trouvé, c'était"), x);
      if (e.trouve) for (i = 0, l = [e.trouve, e.dessinateur]; i < 2; i++) { g = el("div", "gain"); mettre(g, rond(l[i], 92), el("b", "", nom(l[i])), document.createTextNode(i ? "a bien dessiné " : "a trouvé "), el("em", "", "+" + e.gain)); reponse.appendChild(g); }
      dessinerScores(); reponse.appendChild(scores); return;
    }
    if (scores.parentNode !== cote) cote.appendChild(scores);
    if (e.phase === "buzz") {
      montrer(feuille, buzz); vider(buzz); g = fiche(e.buzz); x = el("div", "fond"); x.style.background = TEINTES[g.c || 0]; l = el("div", "dedans pouf");
      jauge = el("i"); mettre(l, rond(e.buzz, 260), el("h2", "", nom(e.buzz)), el("p", "", "Dis ta réponse à voix haute !"), mettre(id("jauge"), jauge)); mettre(buzz, x, l); battre(); return;
    }
    vider(artiste); g = el("div"); mettre(artiste, rond(e.dessinateur, 96), mettre(g, el("b", "", nom(e.dessinateur)), el("span", "", e.phase === "choix" ? tour() : "dessine, " + tour().toLowerCase())));
    if (e.phase === "choix") { montrer(feuille, voile, cote); vider(voile); mettre(voile, rond(e.dessinateur, 260), el("h2", "", nom(e.dessinateur) + " choisit son mot"), el("p", "", "Les autres, prêts à buzzer sur votre téléphone ?")); valeur.hidden = true; }
    else { montrer(feuille, cote); valeur.hidden = false; }
    vider(indice); if (e.phase === "dessin" && e.theme) { mettre(indice, document.createTextNode("Indice : "), el("b", "", e.theme)); if (e.lettres) { x = id("lettres", "span"); x.appendChild(document.createTextNode(e.lettres)); if (e.lettres.length > 14) x.style.cssText = "font-size:" + Math.max(17, Math.floor(520 / e.lettres.length * .95)) + "px;letter-spacing:" + Math.max(2, Math.floor(110 / e.lettres.length)) + "px"; indice.appendChild(x); } }
    dessinerScores(); battre();
  }
  // Tous les dessins de la partie, rangés dans une grille.
  function galerie() {
    var b = id("galerie"), l = [], i, n, c, larg, haut, best = 0, k, col, d, t, x, f = e.faits || [];
    for (i = 0; i < f.length; i++) if (dessins[f[i].tour] && dessins[f[i].tour].length) l.push(f[i]);
    n = l.length; if (!n) return b;
    for (c = 1; c <= 8; c++) { k = Math.min(1040 / c - 18, (830 / Math.ceil(n / c) - 18) / .98); if (k > best) { best = k; col = c; } }
    larg = Math.floor(best); haut = Math.floor(larg * .98);
    for (i = 0; i < n; i++) {
      d = el("div"); d.style.cssText = "width:" + larg + "px;height:" + haut + "px;left:" + (i % col) * (larg + 18) + "px;top:" + Math.floor(i / col) * (haut + 18) + "px;font-size:" + Math.max(13, Math.round(larg * .062)) + "px;line-height:" + Math.floor(larg * .13) + "px";
      x = el("canvas"); x.style.width = larg + "px"; x.style.height = Math.floor(larg * .833) + "px"; t = Toile.creer(x); t.taille(larg, Math.floor(larg * .833)); t.remplacer(dessins[l[i].tour]);
      mettre(d, x, el("b", "", l[i].mot), document.createTextNode(", " + nom(l[i].de))); b.appendChild(d);
    }
    return b;
  }
  function battre() {
    if (!e || !e.phase) return; var t = heure(), r, p, sec;
    if (rateFin && t > rateFin) { rateFin = 0; rate.hidden = true; }
    if (e.phase === "buzz") { if (jauge) jauge.style.width = Math.max(0, Math.min(100, (e.fin - t) / 120)) + "%"; return; }
    if (e.phase !== "dessin" && e.phase !== "choix") return;
    r = Math.max(0, e.fin - t); p = Math.min(1, r / (e.phase === "choix" ? 20000 : e.duree)); sec = Math.ceil(r / 1000);
    if (e.phase === "dessin") Sons.decompte(e.id + e.tour, sec);
    secondes.firstChild ? secondes.firstChild.nodeValue = sec : secondes.appendChild(document.createTextNode(sec));
    arc.setAttribute("stroke-dashoffset", 678.6 * (1 - p)); arc.setAttribute("stroke", e.phase === "dessin" && sec <= 10 ? "#ff4a5f" : "#bacdfe");
    if (e.phase === "dessin") { p = 1 + Math.min(2, Math.floor(r / e.duree * 3)); if (valeur.v !== p) { valeur.v = p; vider(valeur); mettre(valeur, el("b", "", p), document.createTextNode("point" + s(p) + " pour qui trouve")); } }
  }
  setInterval(function () { battre(); var t = heure(), k, c = ""; if (e && e.phase === "dessin" && e.bloques) { for (k in e.bloques) if (e.bloques[k] > t) c += k; if (c !== scores.v) { scores.v = c; dessinerScores(); } } }, 100);

  function sonner() {
    if (e.phase === "fin") return Sons.fin(e.id); if (e.rate && vuRate !== null && e.rate.n > vuRate && e.phase === "dessin") Sons.jouer("faux");
    Sons.scene("phase|" + e.id + e.tour + e.phase + (e.phase === "buzz" ? e.buzz + e.fin : ""), { choix: "papier", buzz: "buzz", resultat: e.trouve ? "bon" : "cloche" }[e.phase]);
    if (e.phase === "dessin") Sons.scene("debut|" + e.id + e.tour, "depart"); if (e.phase === "resultat" && e.trouve) Sons.scene("bravo|" + e.id + e.tour, "applaudir", { volume: .4, dans: .5 });
  }
  function etat(n) {
    n = n && n.phase ? n : null; if (n && n.id !== partie) { partie = n.id; dessins = []; numero = -1; file = []; vuRate = null; }
    e = n; if (e) sonner(); if (e && e.phase !== "fin") changer(e.tour); else if (e) { jouer(1e9); garder(); }
    if (e) { var r = e.rate ? e.rate.n : 0; if (vuRate !== null && r > vuRate && e.phase === "dessin") { vider(rate).appendChild(document.createTextNode("Raté !")); rate.hidden = false; rateFin = heure() + 1300; } else if (e.phase !== "dessin") { rate.hidden = true; } vuRate = r; }
    var c = JSON.stringify(e); if (c !== cle || !e) { cle = c; dessiner(); }
  }
  function joueurs(l) { var i, t = JSON.stringify(l); if (t === joueurs.v) return; joueurs.v = t; gens = {}; for (i = 0; i < l.length; i++) { l[i].c = i % 10; gens[l[i].id] = l[i]; } dessiner(); }
  function tout(n, l) { if (n < numero) return; changer(n); file = []; toile.remplacer(l); }
  // Les dessins finis que cette TV n'a pas (elle s'est rechargée).
  function manquants() { var l = [], i, f = e && e.faits || []; for (i = 0; i < f.length; i++) if (f[i].tour !== numero && !dessins[f[i].tour]) l.push(f[i]); return l; }
  function ancien(n, l) { if (n === numero || dessins[n]) return; dessins[n] = l; if (e && e.phase === "fin") dessiner(); }
  rate.hidden = true; dessiner();
  return { etat: etat, joueurs: joueurs, ordres: ordres, tout: tout, ancien: ancien, manquants: manquants, commence: function () { return toile.traits.length + file.length > 0; }, horloge: function (f) { heure = f; }, numero: function () { return numero; } };
})();
