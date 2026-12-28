// L'écran TV de « Dessin en direct » : il montre l'état donné par l'hôte et rejoue le dessin au fur et à mesure.
// En vieux JavaScript (ES5). Il ne sait pas d'où viennent les données : voir tv.js.
//   Ecran.joueurs([{id, pseudo, photo}])   Ecran.etat(etat)   Ecran.ordres(numero du dessin, [ordres], lent)   Ecran.tout(numero, traits)   Ecran.ancien(numero, traits)
var Ecran = (function () {
  "use strict";
  var TEINTES = ["#e5386d", "#2a7bea", "#1f9d55", "#e8740c", "#8a3fd1", "#0f97a8", "#c22f2f", "#5563e8", "#a8751a", "#d13fb0"];
  var cadre = document.getElementById("cadre"), e = null, gens = {}, cle = "", heure = function () { return +new Date(); };
  var files = [[], []], films = [], rejoues = {}, lent = false, numero = -1, dessins = [], partie = null, vuRate = null, rateFin = 0;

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
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  function s(n) { return n > 1 ? "s" : ""; }

  /* ---------- Les morceaux de la scène ---------- */
  var attente = id("attente"), feuille = id("feuille"), canvas = el("canvas"), voile = id("voile"), droite = id("droite"), canvas2 = el("canvas"), cote = id("cote"), buzz = id("buzz"), rate = id("rate"), reponse = id("reponse"), fin = id("fin");
  mettre(feuille, canvas, mettre(droite, canvas2), voile); mettre(cadre, attente, feuille, cote, buzz, rate, reponse, fin);
  var artiste = id("artiste"), temps = id("temps"), secondes = id("secondes"), valeur = id("valeur"), indice = id("indice"), scores = id("scores"), arc;
  temps.innerHTML = '<svg viewBox="0 0 250 250"><circle cx="125" cy="125" r="108" fill="none" stroke="#202944" stroke-width="22"/><circle id="arc" cx="125" cy="125" r="108" fill="none" stroke="#bacdfe" stroke-width="22" stroke-linecap="round" stroke-dasharray="678.600" transform="rotate(-90 125 125)"/></svg>';
  mettre(temps, secondes, valeur); mettre(cote, artiste, temps, indice, scores); arc = temps.querySelector("#arc");
  var toiles = [Toile.creer(canvas), Toile.creer(canvas2)], jauge; // à deux, la seconde feuille couvre la moitié droite
  function echelle() {
    var k = Math.min(window.innerWidth / 1600, window.innerHeight / 900), d = Math.min(2, window.devicePixelRatio || 1) * k, t = "scale(" + k + ")";
    cadre.style.webkitTransform = t; cadre.style.transform = t; d = Math.max(.6, Math.min(1.6, d)); toiles[0].taille(Math.round(960 * d), Math.round(800 * d)); toiles[1].taille(Math.round(960 * d), Math.round(800 * d));
  }
  window.addEventListener("resize", echelle); echelle();

  /* ---------- Le dessin, rejoué en douceur ---------- */
  function garder() { if (numero >= 0) dessins[numero] = JSON.parse(JSON.stringify([toiles[0].traits, toiles[1].traits])); }
  // De quel côté dessine ce joueur : 1 pour la moitié droite d'un dessin à deux.
  function moitie(de, n) { var f = e && e.faits || [], i; if (e && e.tour === n) return e.second === de ? 1 : 0; for (i = 0; i < f.length; i++) if (f[i].tour === n) return f[i].second === de ? 1 : 0; return 0; }
  function changer(n) { if (n === numero) return; jouer(1e9); garder(); numero = n; files = [[], []]; for (var i = 0; i < 2; i++) toiles[i].remplacer(dessins[n] && dessins[n][i] || []); }
  function ordres(n, l, estLent, vite, c) {
    var i, j, o, file; if (n < numero) return; changer(n); lent = !!estLent; file = files[c || 0];
    // Les longs morceaux sont coupés point par point, pour que le trait avance au lieu de sauter.
    for (i = 0; i < l.length; i++) { o = l[i]; if (o[0] === 1) for (j = 1; j + 1 < o.length; j += 2) file.push([1, o[j], o[j + 1]]); else file.push(o); }
    if (vite) jouer(1e9);
  }
  function jouer(n) { var i, k; for (i = 0; i < 2; i++) for (k = n; k > 0 && files[i].length; k--) toiles[i].ordre(files[i].shift()); }
  function image() { var n = Math.max(files[0].length, files[1].length); if (n) jouer(Math.max(1, Math.ceil(n / (lent ? 45 : 4)))); if (films.length) filmer(); (window.requestAnimationFrame || function (f) { setTimeout(f, 33); })(image); }
  image();

  // La galerie de la fin : chaque dessin se refait en accéléré, l'un après l'autre.
  function film(t, traits, tour, cadre) { var l = [], i, j, s; for (i = 0; i < traits.length; i++) { s = traits[i]; l.push([0, s.c, s.e, s.p[0], s.p[1]]); for (j = 2; j + 1 < s.p.length; j += 2) l.push([1, s.p[j], s.p[j + 1]]); } l.push([4]); films.push({ t: t, l: l, i: 0, pas: Math.ceil(l.length / 130), tour: tour, cadre: cadre }); }
  function filmer() { var f = films[0], k; if (!f.i) f.cadre.className = "joue"; for (k = 0; k < f.pas && f.i < f.l.length; k++) f.t.ordre(f.l[f.i++]); if (f.i >= f.l.length) { rejoues[f.tour] = 1; f.cadre.className = ""; films.shift(); } }

  /* ---------- Écrans ---------- */
  function montrer() { var l = [attente, feuille, voile, cote, buzz, reponse, fin], i, j, v; for (i = 0; i < l.length; i++) { v = false; for (j = 0; j < arguments.length; j++) if (arguments[j] === l[i]) v = true; l[i].hidden = !v; } }
  function ligneScore(g, t, classe) { var x = el("div", "ligne" + (classe || "")); mettre(x, rond(g.id, t), document.createTextNode(nom(g.id)), el("i", "", e.points[g.id])); return x; }
  function tries() { return e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }); }
  function dessinerScores() { var l = tries(), i, t = heure(); vider(scores); scores.className = l.length > 5 ? "serre" : ""; for (i = 0; i < l.length; i++) scores.appendChild(ligneScore(l[i], l.length > 5 ? 38 : 46, e.bloques && e.bloques[l[i].id] > t ? " bloque" : "")); }
  function tour() { return "Dessin " + (e.tour + 1) + " sur " + e.total; }
  function defi() { return e.defi && Toile.DEFIS[e.defi] || null; }
  var arret = id("arret"); arret.innerHTML = "<h2>Pause</h2><p>L'hôte reprend quand tout le monde est là</p>"; cadre.appendChild(arret);
  function dessiner() {
    var i, l, g, x, k; arret.hidden = !(e && e.pause); droite.hidden = !(e && e.second); films = []; if (!e || e.phase !== "dessin") cadre.className = "";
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
      if (e.trouve) for (i = 0, l = [e.trouve, e.dessinateur].concat(e.second || []); i < l.length; i++) { g = el("div", "gain"); mettre(g, rond(l[i], 92), el("b", "", nom(l[i])), document.createTextNode(i ? "a bien dessiné " : "a trouvé "), el("em", "", "+" + e.gain)); reponse.appendChild(g); }
      dessinerScores(); reponse.appendChild(scores); return;
    }
    if (scores.parentNode !== cote) cote.appendChild(scores);
    if (e.phase === "buzz") {
      montrer(feuille, buzz); vider(buzz); g = fiche(e.buzz); x = el("div", "fond"); x.style.background = TEINTES[g.c || 0]; l = el("div", "dedans pouf");
      jauge = el("i"); mettre(l, rond(e.buzz, 260), el("h2", "", nom(e.buzz)), el("p", e.texte && "dit", e.texte ? "« " + e.texte + " »" : e.ecrit ? "Écris ta réponse sur ton téléphone" : "Dis ta réponse à voix haute !"), mettre(id("jauge"), jauge)); mettre(buzz, x, l); battre(); return;
    }
    vider(artiste); g = el("div"); mettre(artiste, rond(e.dessinateur, 96), mettre(g, el("b", "", nom(e.dessinateur) + (e.second ? " et " + nom(e.second) : "")), el("span", "", e.phase === "choix" ? tour() : defi() ? "Défi : " + defi()[0].toLowerCase() : (e.second ? "dessinent, " : "dessine, ") + tour().toLowerCase())));
    if (e.phase === "choix") { montrer(feuille, voile, cote); vider(voile); mettre(voile, rond(e.dessinateur, defi() ? 200 : 260), el("h2", "", nom(e.dessinateur) + " choisit son mot"), defi() ? el("div", "defi", "Défi : " + defi()[0].toLowerCase()) : null, el("p", "", defi() ? nom(e.dessinateur) + " " + defi()[2] + (e.second ? " avec " + nom(e.second) : "") + ". Un point de plus !" : "Les autres, prêts à buzzer sur votre téléphone ?")); valeur.hidden = true; }
    else { montrer(feuille, cote); valeur.hidden = false; }
    vider(indice); if (e.phase === "dessin" && e.theme) { mettre(indice, document.createTextNode("Indice : "), el("b", "", e.theme)); if (e.lettres) { x = id("lettres", "span"); x.appendChild(document.createTextNode(e.lettres)); if (e.lettres.length > 14) x.style.cssText = "font-size:" + Math.max(17, Math.floor(520 / e.lettres.length * .95)) + "px;letter-spacing:" + Math.max(2, Math.floor(110 / e.lettres.length)) + "px"; indice.appendChild(x); } }
    dessinerScores(); battre();
  }
  // Tous les dessins de la partie, rangés dans une grille.
  function galerie() {
    var b = id("galerie"), l = [], i, n, c, larg, haut, best = 0, k, col, d, t, x, f = e.faits || [];
    for (i = 0; i < f.length; i++) { d = dessins[f[i].tour] || []; if ((d[0] || []).length + (d[1] || []).length) l.push(f[i]); }
    n = l.length; if (!n) return b;
    for (c = 1; c <= 8; c++) { k = Math.min(1040 / c - 18, (830 / Math.ceil(n / c) - 18) / .98); if (k > best) { best = k; col = c; } }
    larg = Math.floor(best); haut = Math.floor(larg * .98);
    for (i = 0; i < n; i++) {
      d = el("div"); d.style.cssText = "width:" + larg + "px;height:" + haut + "px;left:" + (i % col) * (larg + 18) + "px;top:" + Math.floor(i / col) * (haut + 18) + "px;font-size:" + Math.max(18, Math.round(larg * .066)) + "px;line-height:" + Math.floor(larg * .13) + "px";
      x = el("canvas"); x.style.width = larg + "px"; x.style.height = Math.floor(larg * .833) + "px"; t = Toile.creer(x); t.taille(larg, Math.floor(larg * .833)); k = dessins[l[i].tour]; k = (k[0] || []).concat(k[1] || []); if (rejoues[l[i].tour] || calme) t.remplacer(k); else film(t, k, l[i].tour, d);
      mettre(d, x, el("b", "", l[i].mot), document.createTextNode(", " + nom(l[i].de) + (l[i].second ? " et " + nom(l[i].second) : ""))); b.appendChild(d);
    }
    return b;
  }
  function battre() {
    if (!e || !e.phase) return; var t = heure(), r, p, sec;
    if (rateFin && t > rateFin) { rateFin = 0; rate.hidden = true; }
    if (e.phase === "buzz") { if (jauge) jauge.style.width = Math.max(0, Math.min(100, (e.fin - t) / (e.attente || 12000) * 100)) + "%"; return; }
    if (e.phase !== "dessin" && e.phase !== "choix") return;
    r = Math.max(0, e.fin - t); p = Math.min(1, r / (e.phase === "choix" ? 20000 : e.duree)); sec = Math.ceil(r / 1000);
    if (e.phase === "dessin" && !e.pause) Sons.decompte(e.id + e.tour, sec); cadre.className = e.phase === "dessin" && sec <= 10 && !e.pause ? "presse" : "";
    secondes.firstChild ? secondes.firstChild.nodeValue = sec : secondes.appendChild(document.createTextNode(sec));
    arc.setAttribute("stroke-dashoffset", 678.6 * (1 - p)); arc.setAttribute("stroke", e.phase === "dessin" && sec <= 10 ? "#ff4a5f" : "#bacdfe");
    if (e.phase === "dessin") { p = 1 + (e.defi ? 1 : 0) + Math.min(2, Math.floor(r / e.duree * 3)); if (valeur.v !== p) { valeur.v = p; vider(valeur); mettre(valeur, el("b", "", p), document.createTextNode("point" + s(p) + " pour qui trouve")); } }
  }
  setInterval(function () { battre(); var t = heure(), k, c = ""; if (e && e.phase === "dessin" && e.bloques) { for (k in e.bloques) if (e.bloques[k] > t) c += k; if (c !== scores.v) { scores.v = c; dessinerScores(); } } }, 100);

  function sonner() {
    if (e.phase === "fin") return Sons.fin(e.id); if (e.rate && vuRate !== null && e.rate.n > vuRate && e.phase === "dessin") Sons.jouer("faux");
    Sons.scene("phase|" + e.id + e.tour + e.phase + (e.phase === "buzz" ? e.buzz + e.fin : ""), { choix: "papier", buzz: "buzz", resultat: e.trouve ? "bon" : "cloche" }[e.phase]);
    if (e.phase === "dessin") Sons.scene("debut|" + e.id + e.tour, "depart"); if (e.phase === "resultat" && e.trouve) Sons.scene("bravo|" + e.id + e.tour, "applaudir", { volume: .4, dans: .5 });
  }
  function etat(n) {
    n = n && n.phase ? n : null; if (n && n.id !== partie) { partie = n.id; dessins = []; rejoues = {}; numero = -1; files = [[], []]; vuRate = null; }
    e = n; if (e) sonner(); if (e && e.phase !== "fin") changer(e.tour); else if (e) { jouer(1e9); garder(); }
    if (e) { var r = e.rate ? e.rate.n : 0; if (vuRate !== null && r > vuRate && e.phase === "dessin") { vider(rate).appendChild(document.createTextNode(e.rate.texte ? "« " + e.rate.texte + " »" : "Raté !")); if (e.rate.texte) rate.appendChild(el("small", "", "Raté !")); rate.hidden = false; rateFin = heure() + 1300; } else if (e.phase !== "dessin") { rate.hidden = true; } vuRate = r; }
    var c = JSON.stringify(e); if (c !== cle || !e) { cle = c; dessiner(); }
  }
  function joueurs(l) { var i, t = JSON.stringify(l); if (t === joueurs.v) return; joueurs.v = t; gens = {}; for (i = 0; i < l.length; i++) { l[i].c = i % 10; gens[l[i].id] = l[i]; } dessiner(); }
  function tout(n, l, c) { if (n < numero) return; changer(n); files[c || 0] = []; toiles[c || 0].remplacer(l); }
  // Les dessins finis que cette TV n'a pas (elle s'est rechargée).
  function manquants() { var l = [], i, d, f = e && e.faits || []; for (i = 0; i < f.length; i++) if (f[i].tour !== numero) { d = dessins[f[i].tour] || []; if (!d[0]) l.push({ de: f[i].de, tour: f[i].tour }); if (f[i].second && !d[1]) l.push({ de: f[i].second, tour: f[i].tour }); } return l; }
  function ancien(n, l, c) { var d = dessins[n] || (dessins[n] = []); if (n === numero || d[c || 0]) return; d[c || 0] = l; if (e && e.phase === "fin") dessiner(); }
  // Tous les dessins finis, pour les téléphones qui veulent les garder.
  function liste() { var l = [], i, d, f = e && e.faits || []; garder(); for (i = 0; i < f.length; i++) { d = dessins[f[i].tour] || []; d = (d[0] || []).concat(d[1] || []); if (d.length) l.push({ tour: f[i].tour, traits: d }); } return l; }
  rate.hidden = true; dessiner();
  return { etat: etat, joueurs: joueurs, ordres: ordres, tout: tout, ancien: ancien, manquants: manquants, galerie: liste, cote: moitie, commence: function (c) { return toiles[c || 0].traits.length + files[c || 0].length > 0; }, horloge: function (f) { heure = function () { return e && e.pause || f(); }; }, numero: function () { return numero; } };
})();
