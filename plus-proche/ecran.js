// Le grand écran du « Plus proche gagne » : une scène de 1600 x 900, agrandie ou réduite pour remplir la TV.
// Écrit en ES5, sans grid, gap ni variables CSS, pour les vieux navigateurs de TV.
//   Ecran.monter(element)
//   Ecran.salle({ code, carre, joueurs })
//   Ecran.montrer({ etat, joueurs: [{ id, pseudo, photo, style }], maintenant: function })
// Tout se déduit de l'état et de l'heure commune : une TV rallumée en pleine révélation reprend au bon moment.
var Ecran = (function () {
  "use strict";
  var G = 100, D = 1500, REGLE = 560; // la règle graduée : début, fin, hauteur
  var scene, vue = null, cle = "", joueurs = {}, heure, boucle = null;

  function el(classe, texte, parent) { var e = document.createElement("div"); e.className = classe; if (texte != null) e.appendChild(document.createTextNode(texte)); if (parent) parent.appendChild(e); return e; }
  function html(classe, code, parent) { var e = el(classe, null, parent); e.innerHTML = code; return e; }
  function placer(e, x, y, l, h) { e.style.left = x + "px"; e.style.top = y + "px"; if (l != null) e.style.width = l + "px"; if (h != null) e.style.height = h + "px"; return e; }
  function plus(e, c) { if (e && (" " + e.className + " ").indexOf(" " + c + " ") < 0) e.className += " " + c; }
  function moins(e, c) { if (e) e.className = (" " + e.className + " ").replace(" " + c + " ", " ").replace(/^ | $/g, ""); }
  function glisser(e, x, y, echelle) { var t = "translate(" + x + "px," + (y || 0) + "px)" + (echelle ? " scale(" + echelle + ")" : ""); e.style.webkitTransform = t; e.style.transform = t; }
  // Écrit une phrase sans couper « a-t-il » en deux lignes.
  function ecrire(e, t) { var m = insecable(t).split(" "), i, s; for (i = 0; i < m.length; i++) { if (i) e.appendChild(document.createTextNode(" ")); s = document.createElement("span"); s.style.whiteSpace = "nowrap"; s.appendChild(document.createTextNode(m[i])); e.appendChild(s); } }
  function insecable(t) { return t.replace(/ ([?!:»])/g, "\u00a0$1"); }

  function avatar(id, taille, parent) {
    var j = joueurs[id] || {}, e = el("rond", null, parent), c = j.style && j.style.contour, i;
    e.style.width = e.style.height = e.style.lineHeight = taille + "px"; e.style.fontSize = taille * .46 + "px";
    if (/^[a-z0-9-]{1,30}$/.test(c || "")) e.className += " contour-" + c;
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = document.createElement("img"); i.alt = ""; i.src = j.photo; e.appendChild(i); }
    else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }
  function nom(id) { return (joueurs[id] || {}).pseudo || "?"; }

  function monter(racine) {
    racine.innerHTML = ""; scene = el("scene", null, racine); heure = function () { return +new Date(); };
    function taille() { var l = window.innerWidth, h = window.innerHeight, k = Math.min(l / 1600, h / 900), t = "translate(" + (l - 1600 * k) / 2 + "px," + (h - 900 * k) / 2 + "px) scale(" + k + ")"; scene.style.webkitTransform = t; scene.style.transform = t; }
    taille(); window.addEventListener("resize", taille);
    boucle = boucle || setInterval(function () { if (vue && vue.battre) vue.battre(heure()); }, 100);
  }

  /* ---------- Éléments communs ---------- */
  function regle(e, parent) {
    var r = el("regle", null, parent), i, x; placer(r, G - 14, REGLE - 13, D - G + 28, 26);
    for (i = 0; i <= 20; i++) { x = G + (D - G) * i / 20; placer(el("trait" + (i % 5 ? "" : " grand"), null, parent), x - 2, REGLE + 20); }
    var a = el("bout", Moteur.mesure(e.q.min, e.q), parent), b = el("bout droite", Moteur.mesure(e.q.max, e.q), parent);
    placer(a, G - 14, REGLE + 52); placer(b, D - 386, REGLE + 52, 400); return [a, b];
  }
  // La photo de la question, le visage du joueur visé, ou l'objet du thème si la photo manque.
  function image(q, classe, parent) {
    var d, i;
    if (q.sur) { d = el("photo ronde " + classe, null, parent); avatar(q.sur, classe === "grande" ? 300 : 92, d); return d; }
    if (!q.photo) return html("objet " + (classe === "grande" ? "geant" : "petit"), Objets.image(q.theme), parent);
    d = el("photo " + classe, null, parent); i = document.createElement("img"); i.alt = ""; i.onerror = function () { d.className = "objet " + (classe === "grande" ? "geant" : "petit"); d.innerHTML = Objets.image(q.theme); };
    i.src = "../bon-ordre/images/" + q.photo + ".jpg"; d.appendChild(i); return d;
  }
  function surRegle(v, q) { return G + (D - G) * (v - q.min) / (q.max - q.min); }
  function numero(e) { return "Question " + e.numero + " sur " + e.total; }

  /* ---------- La question ---------- */
  function question(e) {
    var f = el("vue question"), t = e.q.texte, objet = image(e.q, "grande", f), i, n = e.gens.length, pas = Math.min(190, 1400 / n), tete = Math.min(104, pas - 22), files = {};
    var halo = el("halo", null, f); halo.style.backgroundImage = "radial-gradient(closest-side," + (e.q.sur ? "#8f2236" : Objets.teinte(e.q.theme)) + ",transparent)"; f.insertBefore(halo, objet);
    el("numero", numero(e), f); el("theme", e.q.sur ? "Question sur " + nom(e.q.sur) : e.q.theme, f);
    if (e.double) el("double", "Dernière question : points doublés", f);
    if (e.annule && e.annule.tour === e.tour) el("double", nom(e.annule.qui) + " n'a pas répondu, on change", f);
    if (e.q.sur) el("double dit", nom(e.q.sur) + " répond en secret", f);
    var q = el("texte" + (t.length > 75 ? " long" : ""), null, f); ecrire(el("", null, q), t);
    regle(e, f); var curseur = el("mystere", "?", f); placer(curseur, 760, REGLE - 40);
    var chrono = el("chrono", "", f);
    for (i = 0; i < n; i++) {
      var id = e.gens[i].id, b = placer(el("joueur", null, f), 800 - pas * n / 2 + pas * i, 694, pas); avatar(id, tete, b); html("coche", '<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', b).style.marginLeft = tete / 2 - 26 + "px"; el("nom", nom(id), b); files[id] = b;
    }
    return { el: f, files: files, suivre: function (x) { for (var k in files) if (x.faits.indexOf(k) >= 0) plus(files[k], "pret"); },
      battre: function (m) { var s = Math.max(0, Math.ceil((e.fin - m) / 1000)); if (chrono.firstChild.nodeValue !== String(s)) { chrono.firstChild.nodeValue = s; if (!vue || !vue.pause) Sons.decompte(e.tour, s); if (s <= 10) { plus(chrono, "vite"); plus(f, "presse"); } } } };
  }

  /* ---------- La révélation ---------- */
  function revelation(e) {
    var f = el("vue revele"), r = e.revele, q = e.q, ids = [], id, i, n, t = Moteur.rythme(Object.keys(r.rep).length), fait = 0, mini = 118, cols = [], marques = {}, lignes, svg = "";
    image(q, "mini", f); el("numero", numero(e), f); el("titre" + (q.texte.length > 52 ? " long" : ""), insecable(q.texte), f);
    for (id in r.rep) ids.push(id);
    ids.sort(function (a, b) { return r.rep[a].valeur - r.rep[b].valeur; }); n = ids.length; mini = Math.min(170, 1440 / Math.max(1, n));
    // Chaque joueur se place au-dessus de son nombre ; on écarte ceux qui se chevauchent, sans changer l'ordre.
    for (i = 0; i < n; i++) cols.push(surRegle(r.rep[ids[i]].valeur, q));
    for (var tour = 0; tour < 300; tour++) { for (i = 1; i < n; i++) { var m = mini - (cols[i] - cols[i - 1]); if (m > 0) { cols[i] += m / 2; cols[i - 1] -= m / 2; } } for (i = 0; i < n; i++) cols[i] = Math.max(80 + mini / 2, Math.min(1520 - mini / 2, cols[i])); }
    var taille = Math.min(104, mini - 16);
    for (i = 0; i < n; i++) svg += '<path d="M' + cols[i] + " 452C" + cols[i] + " 505 " + surRegle(r.rep[ids[i]].valeur, q) + " 480 " + surRegle(r.rep[ids[i]].valeur, q) + ' 540" fill="none" stroke-width="5" stroke-linecap="round"/>';
    lignes = html("fils", '<svg width="1600" height="900" viewBox="0 0 1600 900">' + svg + "</svg>", f).getElementsByTagName("path");
    var bouts = regle(e, f);
    for (i = 0; i < n; i++) {
      id = ids[i]; var p = placer(el("pion", null, f), cols[i] - mini / 2, 212, mini), a = avatar(id, taille, p); el("nom", nom(id), p); if (r.rep[id].sur) plus(p, "sur");
      // À beaucoup de joueurs, l'unité est enlevée quand elle ne tient pas (elle reste écrite sur la règle).
      var v = Moteur.mesure(r.rep[id].valeur, q), ec = Moteur.ecartTexte(r.rep[id], q); if (v.length * 17 > mini) { v = Moteur.nombre(r.rep[id].valeur, q.date); ec = r.rep[id].ecart ? "à " + Moteur.nombre(r.rep[id].ecart) : "pile dessus"; }
      el("valeur" + (v.length * 18 > mini ? " petite" : ""), v, p); el("ecart", ec, p);
      var g = el("gain", (r.rep[id].gain < 0 ? "−" : "+") + Math.abs(r.rep[id].gain), a.parentNode); if (r.rep[id].gain < 0) plus(g, "perte"); g.style.left = mini / 2 + taille / 2 - 30 + "px"; if (!r.rep[id].gain) g.style.display = "none";
      var point = placer(el("point", null, f), surRegle(r.rep[id].valeur, q) - 11, REGLE - 11); marques[id] = [p, lignes[i], point];
    }
    if (!n) el("personne", "Personne n'a répondu", f);
    var aiguille = el("aiguille", null, f), nombre = el("nombre", " ", f), anecdote = el("anecdote", q.sur ? nom(q.sur) + " gagne 2 points" : insecable(r.info), f), bande = el("bande", null, f), but = (r.bonne - q.min) / (q.max - q.min);
    placer(aiguille, -22, REGLE - 22);
    var rangs = Moteur.classement(e), l = Math.min(200, 1440 / rangs.length);
    for (i = 0; i < rangs.length; i++) { var c = placer(el("place", null, bande), 800 - l * rangs.length / 2 + l * i, 0, l); avatar(rangs[i].id, 54, c); el("points", String(e.points[rangs[i].id]), c); if (e.points[rangs[i].id] === e.points[rangs[0].id] && e.points[rangs[0].id] > 0) plus(c, "tete"); }
    function pointer(p) {
      var x = Moteur.balayer(p, but), v = p >= 1 ? r.bonne : Moteur.arrondir(q.min + x * (q.max - q.min), q.pas), px = G + (D - G) * x;
      glisser(aiguille, px, 0); nombre.firstChild.nodeValue = Moteur.mesure(v, q); glisser(nombre, Math.max(300, Math.min(1300, px)) - 800, 0);
      return px;
    }
    function battre(maintenant) {
      var d = maintenant - r.t0, i, k;
      for (i = 0; i < n; i++) if (fait < 2 && d >= t.premiere + i * t.pas) for (k = 0; k < 3; k++) { if (k === 1) marques[ids[i]][1].setAttribute("class", "vu"); else plus(marques[ids[i]][k], "vu"); }
      if (d >= t.aiguille && fait === 0) { fait = 1; plus(f, "cherche"); Sons.jouer("elan"); animer(); }
      if (d >= t.resultat && fait < 2) { fait = 2; if (d < t.resultat + 3000) Sons.jouer("revele"); if (!(d < t.resultat + 60000)) plus(f, "calme"); var x = pointer(1); plus(f, "trouve");
        // Le nombre passe devant les bouts de la règle : on efface celui qu'il cacherait.
        if (x < 560) plus(bouts[0], "cache"); if (x > 1040) plus(bouts[1], "cache");
        for (i = 0; i < n; i++) { var y = r.rep[ids[i]]; plus(marques[ids[i]][0], y.rang === 0 ? "premier" : y.gain > 0 ? "marque" : "rate"); marques[ids[i]][1].setAttribute("class", y.rang === 0 ? "vu premier" : y.gain > 0 ? "vu" : "vu rate"); } }
      if (d >= t.points && fait === 2) { fait = 3; plus(f, "fini"); if (d < t.points + 3000) Sons.jouer("piece"); }
    }
    function animer() { if (vue === null || vue.el !== f || fait > 1) return; var p = (heure() - r.t0 - t.aiguille) / t.balayage; pointer(Math.max(0, Math.min(1, p))); if (p < 1) (window.requestAnimationFrame || function (g) { setTimeout(g, 33); })(animer); }
    return { el: f, battre: battre };
  }

  /* ---------- Le podium ---------- */
  function podium(e) {
    var f = el("vue fin"), l = Moteur.classement(e), i, ordre = l.length > 2 ? [1, 0, 2] : [0, 1], haut = [300, 220, 160], n = Math.min(3, l.length), couleurs = ["#feb9bc", "#e1c8c9", "#e08a4a"], teintes = ["#ff4f8b", "#feb9bc", "#35d0ba", "#7d7bff", "#ff8a3c", "#5fdb60"];
    el("bravo", e.gagnants.length > 1 ? "Égalité !" : e.gagnants.length ? insecable(nom(e.gagnants[0]) + " vise juste !") : "Personne n'a marqué", f);
    for (i = 0; i < n; i++) {
      var k = ordre[i], j = l[k], rang = Moteur.place(e, j.id) - 1, h = haut[Math.min(2, rang)], x = 800 - 260 * n / 2 + 260 * i, b = placer(el("marche m" + rang, null, f), x + 10, 720 - h, 240, h); b.style.backgroundColor = couleurs[Math.min(2, rang)];
      el("rang", String(rang + 1), b); el("pts", e.points[j.id] + (e.points[j.id] > 1 ? " points" : " point"), b);
      var p = placer(el("laureat l" + rang, null, f), x, 720 - h - 196, 260); avatar(j.id, 132, p); el("nom", nom(j.id), p);
    }
    var reste = l.slice(3), w = Math.min(230, 1440 / Math.max(1, reste.length));
    for (i = 0; i < reste.length; i++) { var c = placer(el("suite", null, f), 800 - w * reste.length / 2 + w * i, 752, w); avatar(reste[i].id, 58, c); el("nom", nom(reste[i].id), c); el("pts", String(e.points[reste[i].id]), c); }
    if (e.gagnants.length) for (i = 0; i < 44; i++) { var s = el("confetti", null, f); s.style.left = Math.random() * 1600 + "px"; s.style.backgroundColor = teintes[i % 6]; s.style.webkitAnimationDelay = s.style.animationDelay = Math.random() * 3 + "s"; s.style.webkitAnimationDuration = s.style.animationDuration = 3 + Math.random() * 3 + "s"; }
    return { el: f };
  }

  function montrer(o) {
    var e = o.etat, i, k; heure = e && e.pause ? function () { return e.pause; } : o.maintenant || heure; joueurs = {};
    if (!e || !e.phase) { effacer(); return; }
    for (i = 0; i < e.gens.length; i++) joueurs[e.gens[i].id] = e.gens[i];
    for (i = 0; i < (o.joueurs || []).length; i++) joueurs[o.joueurs[i].id] = o.joueurs[i];
    k = [e.id, e.tour, e.phase].join();
    if (k !== cle) { cle = k; if (e.phase === "fin") Sons.fin(e.id); else Sons.jouer(e.phase === "question" ? "nouvelle" : "suspense"); scene.innerHTML = ""; vue = e.phase === "question" ? question(e) : e.phase === "revele" ? revelation(e) : podium(e); scene.appendChild(vue.el); }
    if (e.pause && !vue.pause) { vue.pause = el("arret", null, scene); el("", "Pause", vue.pause); el("doux", "L'hôte reprend quand tout le monde est là", vue.pause); }
    else if (!e.pause && vue.pause) { scene.removeChild(vue.pause); vue.pause = null; }
    if (vue.suivre) vue.suivre(e); if (vue.battre) vue.battre(heure());
  }
  /* ---------- La salle d'attente ---------- */
  function salle(o) {
    var f, i, l = o.joueurs || [], k = "salle" + o.code + JSON.stringify(l), n = l.length, w = Math.min(190, 1400 / Math.max(1, n)); if (k === cle) return;
    cle = k; joueurs = {}; for (i = 0; i < n; i++) joueurs[l[i].id] = l[i];
    f = el("vue salle"); html("objet logo", '<img src="../commun/objets/plus-proche.png" alt="">', f); el("jeu", "Le plus proche gagne", f); el("consigne", "Entre ce code sur ton téléphone", f);
    el("code", o.code, f); if (o.carre) html("carre", o.carre, f);
    for (i = 0; i < n; i++) { var b = placer(el("joueur pret", null, f), 800 - w * n / 2 + w * i, 640, w); avatar(l[i].id, Math.min(104, w - 22), b); el("nom", nom(l[i].id), b); }
    el("mot", n < 2 ? "Il faut au moins 2 joueurs" : "L'hôte peut lancer la partie", f);
    scene.innerHTML = ""; scene.appendChild(f); vue = { el: f };
  }
  // Un joueur bouge son curseur : sa photo frétille, sans rien dévoiler.
  function remuer(id) { var e = vue && vue.files && vue.files[id]; if (!e || (" " + e.className + " ").indexOf(" pret ") >= 0) return; plus(e, "bouge"); clearTimeout(e.repos); e.repos = setTimeout(function () { moins(e, "bouge"); }, 700); }
  function effacer() { cle = ""; vue = null; if (scene) scene.innerHTML = ""; }
  return { monter: monter, montrer: montrer, salle: salle, remuer: remuer, effacer: effacer };
})();
