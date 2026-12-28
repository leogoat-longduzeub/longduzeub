// La mise en scène « jeu télé » des écrans TV. ES5. À charger après ../tele/tv.js et avant le tv.js du jeu, avec ../tele/scene.css avant tv.css.
// Rien ici ne touche au jeu : ce sont des mouvements posés par-dessus #tv. Si un appel arrive pendant un autre, le premier s'arrête net (sauf podium et petits mouvements).
//   Scene.teinte = "#f2b705";                                   la couleur du jeu, claire (bandeaux et rideau ont un texte noir)
//   Scene.generique({ titre, sous, image: "../commun/photos/JEU.jpg" }, fini);  3,6 s, la grande photo du jeu en fond : faisceaux, objet qui se pose, titre lettre par lettre. Une fois, quand la partie se lance.
//   Scene.joueurs([{ nom, photo, couleur, sous }], fini);        présente les joueurs un par un, 1,1 s chacun au plus et 9 s en tout.
//   Scene.bande("Manche 2", "Sous-titre", fini);                 2 s : le bandeau qui traverse l'image. Pour une manche, un duel, une égalité.
//   Scene.rideau(function () { … }, fini);                       le rideau se ferme, la fonction change l'écran, il s'ouvre. 1,1 s.
//   Scene.entree(parent, 70);                                    les enfants arrivent l'un après l'autre (70 ms d'écart).
//   Scene.compte(element, de, a, 900);                           un nombre qui défile. Garde le texte autour si l'élément ne contient que le nombre.
//   Scene.classement(element, [{ id, html, points }], "nom");     écrit les lignes et fait glisser celles qui changent de place depuis le dernier appel du même nom.
//   Scene.podium(element, [{ nom, photo, couleur, points }], fini); troisième, deuxième, premier, puis confettis. 4,6 s.
//   Scene.vise(element);  Scene.vise(null);                      tout s'assombrit sauf l'élément. Il doit être un enfant de #tv sans z-index sur ses parents.
//   Scene.confettis();                                           2,5 s de confettis.
//   Scene.mouvement(element, "tourne" | "frappe" | "faux" | "entre");
//   Scene.occupee()                                              vrai pendant un générique, une présentation, un bandeau ou un rideau : attendre avant de lancer un chrono visible.
// Les bruitages passent par Sons.jouer avec des noms qui existent (suspense, revele…) : à lancer par le jeu, sauf ceux donnés dans Scene.sons.
var Scene = (function () {
  "use strict";
  var S = { teinte: "#fff", sons: {} }, plein = null, suite = 0, vues = {}, noir = null, vise = null, toile = null, COULEURS = ["#ffffff", "#f2c14e", "#e4572e", "#4e9bf2", "#4fb477", "#c86bd6"];
  var calme = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  function tv() { return document.getElementById("tv") || document.body; }
  function fait(n, c, t) { var e = document.createElement(n); if (c) e.className = c; if (t !== undefined && t !== null) e.appendChild(document.createTextNode(String(t))); return e; }
  function rien() {}
  function son(nom) { if (S.sons[nom] && typeof Sons !== "undefined") Sons.jouer(S.sons[nom]); }
  function stop() { clearTimeout(suite); if (plein && plein.parentNode) plein.parentNode.removeChild(plein); plein = null; }
  function ouvrir(c) { stop(); plein = fait("div", "sc-plein " + (c || "")); tv().appendChild(plein); return plein; }
  // Chaque étape remplace la précédente : un seul minuteur, donc rien ne se croise.
  function apres(ms, f) { clearTimeout(suite); suite = setTimeout(f, calme ? Math.min(ms, 900) : ms); }
  function partir(f) { var p = plein; p.className += " sc-part"; apres(430, function () { stop(); (f || rien)(); }); }
  function rond(j) {
    var r = fait("span", "sc-rond"); if (/^data:image\/|^https:\/\//.test(j.photo || "")) r.style.backgroundImage = 'url("' + j.photo.replace(/["\\\n]/g, "") + '")'; else { r.style.backgroundColor = j.couleur || "#555"; r.appendChild(document.createTextNode(String(j.nom || "?").charAt(0).toUpperCase())); }
    return r;
  }

  S.occupee = function () { return !!plein; };
  S.arreter = stop;
  S.generique = function (o, fini) {
    var p = ouvrir("sc-gen"), i, h = fait("h2", o.image ? "" : "sc-seul"), t = String(o.titre), l, n = 0, mots = t.split(" "), m, k;
    if (o.image) { i = fait("img"); i.alt = ""; i.src = o.image; p.appendChild(i); }
    for (i = 1; i < 4; i++) p.appendChild(fait("div", "sc-faisceau sc-f" + i)); p.appendChild(fait("div", "sc-voile"));
    if (t.length > 17) h.style.fontSize = Math.max(3.4, (o.image ? 8 : 10) * 17 / t.length) + "rem";
    for (m = 0; m < mots.length; m++) { for (k = 0; k < mots[m].length; k++) { l = fait("span", "", mots[m].charAt(k)); l.style.animationDelay = .8 + n++ * Math.min(.05, .8 / t.length) + "s"; h.appendChild(l); } if (m < mots.length - 1) h.appendChild(document.createTextNode(" ")); }
    p.appendChild(h); if (o.sous) p.appendChild(fait("p", "", o.sous)); son("generique"); apres(3200, function () { partir(fini); });
  };
  S.joueurs = function (l, fini) {
    var p = ouvrir("sc-gen"), i = -1, pas = Math.min(1100, 9000 / Math.max(1, l.length)), c = null; if (!l.length) { stop(); return (fini || rien)(); }
    for (var k = 1; k < 4; k++) p.appendChild(fait("div", "sc-faisceau sc-f" + k));
    (function suivant() {
      var vieux = c, j = l[++i]; if (vieux) { vieux.className += " sc-sort"; setTimeout(function () { if (vieux.parentNode) vieux.parentNode.removeChild(vieux); }, 320); }
      if (!j) return partir(fini);
      c = fait("div", "sc-joueur"); c.appendChild(rond(j)); c.appendChild(fait("b", "", j.nom)); if (j.sous) c.appendChild(fait("i", "", j.sous)); p.appendChild(c); son("joueur"); apres(pas, suivant);
    })();
  };
  S.bande = function (titre, sous, fini) {
    var p = ouvrir(), b = fait("div", "sc-bande"), t = fait("b", "", titre); b.style.background = S.teinte; if (String(titre).length > 20) t.style.fontSize = Math.max(3.6, 7 * 20 / String(titre).length) + "rem";
    if (!sous) t.style.marginTop = "5.6rem"; b.appendChild(t); if (sous) b.appendChild(fait("i", "", sous)); b.appendChild(fait("div", "sc-reflet")); p.appendChild(b); son("bande");
    apres(1650, function () { b.className += " sc-sort"; apres(380, function () { stop(); (fini || rien)(); }); });
  };
  S.rideau = function (change, fini) {
    var p = ouvrir(), i, l; for (i = 0; i < 5; i++) { l = fait("div", "sc-lame"); l.style.top = i * 20 + "%"; l.style.background = i % 2 ? "#111" : S.teinte; l.style.transitionDelay = i * .045 + "s"; p.appendChild(l); }
    p.offsetWidth; p.className += " sc-ferme"; son("rideau"); // offsetWidth : la position de départ est prise en compte avant le mouvement
    var change1 = false; function changer() { if (!change1) { change1 = true; change(); } }
    apres(620, function () { changer(); if (!plein) return; p.className = p.className.replace(" sc-ferme", " sc-ouvre"); apres(620, function () { stop(); (fini || rien)(); }); });
  };
  S.entree = function (parent, ecart) { var i, l = parent.children; for (i = 0; i < l.length; i++) { l[i].style.animationDelay = i * (ecart || 70) + "ms"; l[i].className = l[i].className.replace(/ ?sc-entre/g, "") + " sc-entre"; } };
  S.mouvement = function (e, nom) { e.className = e.className.replace(/ ?sc-(tourne|frappe|faux|entre)\b/g, ""); e.offsetWidth; e.className += " sc-" + nom; };
  S.compte = function (e, de, a, ms) {
    var d = +new Date(), n = e._compte = (e._compte || 0) + 1; ms = calme ? 1 : ms || 900;
    (function pas() { if (e._compte !== n) return; var x = Math.min(1, (new Date() - d) / ms); e.textContent = Math.round(de + (a - de) * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(pas); })();
  };
  S.classement = function (e, lignes, nom) {
    var v = vues[nom || "classement"] || {}, n = {}, i, l, x, d; e.innerHTML = "";
    for (i = 0; i < lignes.length; i++) { l = fait("div", "sc-ligne"); l.innerHTML = lignes[i].html; e.appendChild(l); }
    for (i = 0; i < lignes.length; i++) {
      l = e.children[i]; x = lignes[i]; n[x.id] = { place: i, points: x.points }; d = v[x.id]; if (!d || calme) { if (!d) { l.style.animationDelay = i * 70 + "ms"; l.className += " sc-entre"; } continue; }
      var points = l.querySelector("[data-points]"); if (points && d.points !== x.points) S.compte(points, d.points, x.points, 900);
      if (d.place !== i && e.children[d.place]) glisser(l, e.children[d.place].offsetTop - l.offsetTop, e.children[d.place].offsetLeft - l.offsetLeft, d.place > i);
    }
    vues[nom || "classement"] = n;
  };
  function glisser(l, dy, dx, monte) {
    l.style.transition = "none"; l.style.position = "relative"; l.style.zIndex = monte ? 2 : 1; l.style.transform = "translate(" + dx + "px," + dy + "px)"; l.offsetWidth;
    setTimeout(function () { l.style.transition = "transform .8s cubic-bezier(.4,0,.15,1)"; l.style.transform = monte ? "scale(1.04)" : "none"; setTimeout(function () { l.style.transition = "transform .25s"; l.style.transform = "none"; }, 820); }, 350);
  }
  S.podium = function (e, l, fini) {
    var p = fait("div", "sc-podium"), i, m, s, t, retard = [2.5, 1.3, .2], h; e.innerHTML = ""; e.appendChild(p);
    for (i = Math.min(3, l.length) - 1; i >= 0; i--) {
      m = fait("div", "sc-marche m" + (i + 1)); if (!i) { h = fait("div", "sc-halo"); m.appendChild(h); }
      t = fait("div", "sc-tete"); t.style.position = "relative"; t.style.animationDelay = retard[i] + .45 + "s"; t.appendChild(rond(l[i])); t.appendChild(fait("b", "", l[i].nom)); m.appendChild(t);
      s = fait("div", "sc-socle", i + 1); s.style.background = i ? "#fff" : S.teinte; s.style.animationDelay = retard[i] + "s"; if (l[i].points !== undefined) s.appendChild(fait("small", "", l[i].points)); m.appendChild(s); p.appendChild(m);
    }
    son("podium"); setTimeout(function () { if (p.parentNode) { S.confettis(); (fini || rien)(); } }, calme ? 200 : 3300); return p;
  };
  S.vise = function (e) {
    if (vise) vise.className = vise.className.replace(/ ?sc-vise/g, ""); if (noir && noir.parentNode) noir.parentNode.removeChild(noir); noir = null; vise = e; if (!e) return;
    noir = fait("div", "sc-noir"); noir.style.background = "rgba(0,0,0,.62)"; tv().appendChild(noir); e.className += " sc-vise";
  };
  S.confettis = function (couleurs) {
    if (calme || toile) return; var c = toile = fait("canvas", "sc-conf"), x, l = [], i, d = +new Date(), W = c.width = 960, H = c.height = 540, avant = d; tv().appendChild(c); x = c.getContext("2d"); couleurs = couleurs || [S.teinte].concat(COULEURS);
    for (i = 0; i < 130; i++) l.push({ x: i % 2 ? -10 : W + 10, y: H * (.55 + Math.random() * .3), vx: (i % 2 ? 1 : -1) * (180 + Math.random() * 520), vy: -260 - Math.random() * 480, a: Math.random() * 6, v: 3 + Math.random() * 9, c: couleurs[i % couleurs.length], t: 6 + Math.random() * 8 });
    (function pas() {
      var n = +new Date(), dt = Math.min(.05, (n - avant) / 1000), k; avant = n; x.clearRect(0, 0, W, H);
      for (k = 0; k < l.length; k++) { i = l[k]; i.vy += 620 * dt; i.vx *= 1 - .9 * dt; if (i.vy > 190) i.vy = 190; i.x += i.vx * dt; i.y += i.vy * dt; i.a += i.v * dt; x.save(); x.translate(i.x, i.y); x.rotate(i.a * .4); x.scale(1, Math.cos(i.a)); x.fillStyle = i.c; x.fillRect(-i.t / 2, -i.t / 3, i.t, i.t * .66); x.restore(); }
      if (n - d < 4200 && c.parentNode) requestAnimationFrame(pas); else { if (c.parentNode) c.parentNode.removeChild(c); toile = null; }
    })();
  };
  return S;
})();
