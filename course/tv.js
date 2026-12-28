// Course de fous, écran TV : c'est elle qui calcule et dessine la course. Les téléphones n'envoient que leur volant.
// ES5, sans fetch ni grid (navigateurs de TV anciens).
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function net(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pl(n, m) { return n + " " + m + (n > 1 ? "s" : ""); }
  function ieme(n) { return n + (n === 1 ? "er" : "e"); }
  var ROBOTS = ["Bip", "Zou", "Pif", "Paf", "Toc", "Kit", "Bob", "Zaz"];
  var C = Moteur.COULEURS, toile = $("jeu"), decor = $("fond"), jc = toile.getContext("2d"), fc = decor.getContext("2d"), ech = 1, petit = false;
  var course = null, piste = null, etape = "demo", cle = "", gens = {}, sprites = {}, photos = {}, grains = [], textes = [], rangs = {}, depart = 0, chiffre = -1, dernier = 0, lents = 0, images = 0, resultat = null, renvoi = 0, premierPret = 0, folieFin = 0, tempsFin = 0, record = null, arriveeFin = 0, arriveeVue = "", annonces = [];
  // fantome : le meilleur tour gardé, { t, p, c, pts: [x, y, x, y…] } un point tous les dixièmes ; traces : le tour en cours de chacun.
  var pause = false, fantome = null, fantomeNeuf = false, fantomeDepart = -1, traces = {}, prochaineTrace = 0, derniereArrivee = null, aPhoto = null, photoFin = 0;
  // Pour chaque joueur : pseudo, photo, c (couleur), pret, vu (dernier message), envoye (dernier état reçu par son téléphone).

  /* ---------- Dessin ---------- */
  function taille() { var l = Math.min($("tv").clientWidth * Math.min(window.devicePixelRatio || 1, 2), petit ? 1100 : 1920); ech = l / 1600; toile.width = decor.width = Math.round(l); toile.height = decor.height = Math.round(l * 9 / 16); sprites = {}; peindre(); }
  function peindre() { if (!piste) return; fc.setTransform(ech, 0, 0, ech, 0, 0); Dessin.fond(fc, piste); if (etape !== "demo") Dessin.tableau(fc, piste); }
  function sprite(c) { return sprites[c] || (sprites[c] = Dessin.voiture(C[c], Math.max(1.2, ech * 1.7), c)); }
  function grain(x, y, c, n, force, r) { for (var i = 0; i < n && grains.length < 170; i++) { var a = Math.random() * 6.28, f = force * (.3 + Math.random() * .7); grains.push({ x: x, y: y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, c: c, r: r * (.5 + Math.random() * .7), vie: 1, vite: 1.3 + Math.random() }); } }
  function texte(x, y, t, c) { textes.push({ x: x, y: y, t: t, c: c || "#fff", vie: 1 }); }
  function photo(g) { if (!g.photo) return null; var p = photos[g.photo]; if (!p) { p = photos[g.photo] = new Image(); p.src = g.photo; } return p.complete && p.naturalWidth ? p : null; }
  function visage(v, x, y) {
    var g = gens[v.id], p = photo(g); jc.fillStyle = C[g.c]; jc.beginPath(); jc.arc(x, y, 21, 0, 7); jc.fill(); jc.beginPath(); jc.moveTo(x - 7, y + 18); jc.lineTo(x, y + 28); jc.lineTo(x + 7, y + 18); jc.fill();
    if (p) { jc.save(); jc.beginPath(); jc.arc(x, y, 17.5, 0, 7); jc.clip(); var k = 35 / Math.min(p.naturalWidth, p.naturalHeight); jc.drawImage(p, x - p.naturalWidth * k / 2, y - p.naturalHeight * k / 2, p.naturalWidth * k, p.naturalHeight * k); jc.restore(); return; }
    jc.fillStyle = "#141618"; jc.font = "700 25px 'Host Grotesk',Arial,sans-serif"; jc.textAlign = "center"; jc.textBaseline = "middle"; jc.fillText((g.pseudo || "?").charAt(0).toUpperCase(), x, y + 1.5);
  }
  // Le tableau : tour du premier, chrono de la course, record du circuit.
  function tableau() {
    var x = piste.tableau[0], y = piste.tableau[1], v = course.ordre[0], m = Moteur.duree, fini = v.fini;
    jc.textAlign = "center"; jc.textBaseline = "middle"; jc.fillStyle = "#caced5"; jc.font = "700 30px 'Host Grotesk',Arial,sans-serif"; jc.fillText(fini ? "Arrivée" : v.tour === course.tours && course.tours > 1 ? "Dernier tour" : "Tour " + v.tour + " sur " + course.tours, x, y - 48);
    jc.fillStyle = "#fff"; jc.font = "800 66px 'Host Grotesk',Arial,sans-serif"; jc.fillText(m(fini || course.temps), x, y + 3);
    jc.fillStyle = "#9fe0ff"; jc.font = "600 28px 'Host Grotesk',Arial,sans-serif"; jc.fillText(record ? "Record " + m(record.t) + " " + record.p : "Record du tour à battre", x, y + 52, 290);
  }
  function dessiner(dt, h) {
    var i, v, b, s, k, t, q, V = course.voitures.slice().sort(function (a, b) { return (a.vol > 0) - (b.vol > 0) || a.y - b.y; }), saut;
    jc.setTransform(ech, 0, 0, ech, 0, 0); jc.clearRect(0, 0, 1600, 900); if (etape !== "demo") tableau();
    if (course.folie && course.folie.nom === "verglas") { jc.globalAlpha = Math.min(.38, course.folie.reste); jc.strokeStyle = "#e6f7ff"; jc.lineWidth = piste.demi * 2; jc.lineJoin = "round"; jc.beginPath(); for (i = 0; i < piste.n; i += 2) jc.lineTo(piste.p[i].x, piste.p[i].y); jc.closePath(); jc.stroke(); jc.globalAlpha = 1; }
    for (i = 0; i < course.accels.length; i++) { b = course.accels[i]; jc.save(); jc.translate(b.x, b.y); jc.rotate(b.a); jc.fillStyle = "#141618"; Dessin.rond(jc, -40, -34, 80, 68, 14); jc.fill(); for (k = 0; k < 3; k++) { jc.fillStyle = Math.floor(h / 110) % 3 === k ? "#fff27a" : "#ff9a1f"; t = -30 + k * 21; jc.beginPath(); jc.moveTo(t, -24); jc.lineTo(t + 9, -24); jc.lineTo(t + 24, 0); jc.lineTo(t + 9, 24); jc.lineTo(t, 24); jc.lineTo(t + 14, 0); jc.closePath(); jc.fill(); } jc.restore(); }
    for (i = 0; i < course.sauts.length; i++) Dessin.tremplin(jc, course.sauts[i].x, course.sauts[i].y, course.sauts[i].a);
    for (i = 0; i < course.huiles.length; i++) { b = course.huiles[i]; jc.fillStyle = "#101112"; jc.beginPath(); jc.arc(b.x, b.y, 24, 0, 7); jc.arc(b.x + 20, b.y + 9, 14, 0, 7); jc.arc(b.x - 19, b.y + 8, 11, 0, 7); jc.fill(); jc.fillStyle = "rgba(170,140,255,.5)"; jc.beginPath(); jc.arc(b.x - 7, b.y - 8, 7, 0, 7); jc.fill(); }
    for (i = 0; i < course.caisses.length; i++) { b = course.caisses[i]; if (b.retour) { if (b.retour < .4) Dessin.pose(jc, "cadeau", b.x, b.y, 44 * (1 - b.retour / .4)); } else Dessin.pose(jc, "cadeau", b.x, b.y + Math.sin(h / 260 + i) * 3, 46); }
    for (i = 0; i < course.bananes.length; i++) { b = course.bananes[i]; Dessin.pose(jc, "banane", b.x, b.y, 40 * Math.min(1, .4 + b.age * 4)); }
    dessinerFantome(h);
    for (i = 0; i < V.length; i++) {
      v = V[i]; saut = v.vol > 0 ? Math.sin(v.vol / Moteur.VOL * Math.PI) : 0; s = 57.6 * v.taille * (1 + saut * .4); t = v.a + v.angle;
      jc.fillStyle = "rgba(13,15,18,.32)"; jc.save(); jc.translate(v.x + 3 + saut * 16, v.y + 8 * v.taille + saut * 26); jc.rotate(t); Dessin.rond(jc, -s * .46, -s * .24, s * .92, s * .48, 9); jc.fill(); jc.restore();
      jc.save(); jc.translate(v.x, v.y - saut * 22); jc.rotate(t);
      if (v.turbo > 0) { k = s * (.35 + Math.random() * .3); jc.fillStyle = "#ff7a1f"; jc.beginPath(); jc.moveTo(-s * .42, -s * .17); jc.lineTo(-s * .42 - k, 0); jc.lineTo(-s * .42, s * .17); jc.fill(); jc.fillStyle = "#fff27a"; jc.beginPath(); jc.moveTo(-s * .42, -s * .09); jc.lineTo(-s * .42 - k * .55, 0); jc.lineTo(-s * .42, s * .09); jc.fill(); }
      if (v.abri > 0 && !v.tourne && Math.floor(h / 90) % 2) jc.globalAlpha = .45;
      jc.drawImage(sprite(gens[v.id].c), -s / 2, -s / 2, s, s); jc.restore();
      if (v.bouclier > 0) { jc.strokeStyle = "#8fe3ff"; jc.lineWidth = 4; jc.fillStyle = "rgba(120,215,255,.28)"; jc.globalAlpha = v.bouclier < 1.5 && Math.floor(h / 120) % 2 ? .3 : 1; jc.beginPath(); jc.arc(v.x, v.y, s * .66, 0, 7); jc.fill(); jc.stroke(); jc.globalAlpha = 1; }
      if (!v.fini && etape !== "demo") {
        // Des traces de pneus, peintes une fois pour toutes sur le décor.
        if (Math.abs(v.derive) > 55 && !v.horsPiste && !v.vol && !v.racc) { fc.globalAlpha = .06; fc.fillStyle = "#121316"; for (k = -1; k < 2; k += 2) { fc.beginPath(); fc.arc(v.x - Math.cos(v.a) * 15 - Math.sin(v.a) * 11 * k, v.y - Math.sin(v.a) * 15 + Math.cos(v.a) * 11 * k, 3.2, 0, 7); fc.fill(); } fc.globalAlpha = 1; }
      }
      if ((v.horsPiste || v.racc) && v.v > 60 && Math.random() < dt * 22) grain(v.x, v.y, Dessin.THEMES[piste.id].sol[1], 1, 60, 8);
    }
    for (i = 0; i < course.vaches.length; i++) { b = course.vaches[i]; if (b.vol) { jc.save(); jc.translate(b.x, b.y - Math.sin(Math.min(1, b.vol / 1.1) * 3.14) * 130); jc.rotate(b.vol * 9); Dessin.pose(jc, "vache", 0, 0, 74); jc.restore(); } else Dessin.pose(jc, "vache", b.x, b.y - Math.abs(Math.sin(h / 170 + b.saut)) * 8, 70); }
    for (i = 0; i < course.poules.length; i++) { b = course.poules[i]; jc.save(); jc.translate(b.x, b.y - Math.abs(Math.sin(h / 60)) * 10); if (Math.cos(b.a) > 0) jc.scale(-1, 1); jc.rotate(Math.sin(h / 50) * .16); Dessin.pose(jc, "poule", 0, 0, 52); jc.restore(); }
    for (i = grains.length - 1; i >= 0; i--) { q = grains[i]; q.vie -= dt * q.vite; if (q.vie <= 0) { grains.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2 * dt; q.vy *= 1 - 2 * dt; jc.globalAlpha = Math.min(1, q.vie * 1.6); jc.fillStyle = q.c; jc.beginPath(); jc.arc(q.x, q.y, q.r * (.5 + q.vie * .5), 0, 7); jc.fill(); } jc.globalAlpha = 1;
    for (i = 0; i < V.length; i++) { v = V[i]; if (v.robot && !v.tournis && !v.mini) continue; k = v.y - 34 - 22 * v.taille; if (k < 118) k = v.y + 58; if (!v.robot) visage(v, v.x, k); if (v.tournis > 0) Dessin.pose(jc, "tornade", v.x + 30, k - 8, 38); if (v.mini > 0) Dessin.pose(jc, "eclair", v.x + 28, k - 6, 32); }
    for (i = textes.length - 1; i >= 0; i--) { q = textes[i]; q.vie -= dt * .8; if (q.vie <= 0) { textes.splice(i, 1); continue; } jc.globalAlpha = Math.min(1, q.vie * 2.5); jc.font = "800 38px 'Host Grotesk',Arial,sans-serif"; jc.textAlign = "center"; jc.lineWidth = 9; jc.lineJoin = "round"; jc.strokeStyle = "#18191c"; k = Math.max(130, q.y - 60 - (1 - q.vie) * 46); s = Math.max(130, Math.min(1470, q.x)); jc.strokeText(q.t, s, k); jc.fillStyle = q.c; jc.fillText(q.t, s, k); } jc.globalAlpha = 1;
  }

  // Le fantôme du record : une voiture transparente qui refait le meilleur tour gardé.
  function dessinerFantome(h) {
    if (!fantome || fantomeDepart < 0 || etape !== "course") return; var q = (course.temps - fantomeDepart) * 10, i = Math.floor(q) * 2, P = fantome.pts, x, y; if (i + 3 >= P.length) { fantomeDepart = -1; return; }
    q -= Math.floor(q); x = P[i] + (P[i + 2] - P[i]) * q; y = P[i + 1] + (P[i + 3] - P[i + 1]) * q;
    jc.save(); jc.translate(x, y); jc.globalAlpha = .9; jc.fillStyle = "#dff4ff"; jc.font = "700 24px 'Host Grotesk',Arial,sans-serif"; jc.textAlign = "center"; jc.fillText("Record", 0, -34); jc.rotate(Math.atan2(P[i + 3] - P[i + 1], P[i + 2] - P[i])); jc.globalAlpha = .42 + Math.sin(h / 200) * .08; jc.drawImage(sprite(fantome.c || 0), -29, -29, 58, 58); jc.strokeStyle = "#dff4ff"; jc.lineWidth = 3; Dessin.rond(jc, -31, -18, 62, 36, 14); jc.stroke(); jc.restore();
  }
  function tracerTours() { var i, v, l; if (course.temps < prochaineTrace && prochaineTrace - course.temps < 1) return; prochaineTrace = course.temps + .1; for (i = 0; i < course.voitures.length; i++) { v = course.voitures[i]; if (v.robot || v.fini) continue; l = traces[v.id] || (traces[v.id] = []); if (l.length < 900) l.push(Math.round(v.x), Math.round(v.y)); } }
  // Deux voitures arrivent presque ensemble : on montre l'image de la ligne.
  function photographier() {
    var p = $("photo"), c = p.getElementsByTagName("canvas")[0], x = c.getContext("2d"), q = piste.p[0], l = 400, h = 225, gx = Math.max(0, Math.min(1600 - l, q.x - l / 2)) * ech, gy = Math.max(0, Math.min(900 - h, q.y - h / 2)) * ech;
    var avantG = grains, avantT = textes; grains = []; textes = []; dessiner(0, dernier); grains = avantG; textes = avantT; // sans confettis devant les voitures
    x.drawImage(decor, gx, gy, l * ech, h * ech, 0, 0, 720, 405); x.drawImage(toile, gx, gy, l * ech, h * ech, 0, 0, 720, 405);
    p.getElementsByTagName("b")[0].innerHTML = net(gens[aPhoto.a].pseudo) + " devant " + net(gens[aPhoto.b].pseudo); p.getElementsByTagName("span")[0].innerHTML = "Photo-finish : " + (Math.max(.01, aPhoto.e)).toFixed(2).replace(".", ",") + " s d'écart";
    p.style.display = "none"; void p.offsetWidth; p.style.display = "block"; photoFin = 4; aPhoto = null; Sons.jouer("photo", { volume: .6 }); if (tempsFin > 0) tempsFin = Math.max(tempsFin, 4.2);
  }

  /* ---------- Bandeau et annonces ---------- */
  function tete(g, plus) { var im = g.robot ? "images/robot.png" : g.photo; return '<div class="tete" style="background-color:' + (g.robot ? "#eaeaec" : C[g.c]) + ";" + (im ? "background-image:url('" + net(im) + "');" : "") + (plus || "") + '">' + (im ? "" : net((g.pseudo || "?").charAt(0).toUpperCase())) + "</div>"; }
  function bandeau() {
    var i, v, g, e, r, t, l = Math.min(16, 82.4 / course.voitures.length); $("bandeau").style.display = etape === "demo" || etape === "pret" ? "none" : "block"; if (etape === "demo" || etape === "pret") return;
    for (i = 0; i < course.voitures.length; i++) {
      v = course.voitures[i]; g = gens[v.id]; r = rangs[v.id];
      if (!r) { e = document.createElement("div"); e.className = "rang"; e.innerHTML = '<div class="no" style="background:' + C[g.c] + '"></div>' + tete(g, "font-size:1.8rem;line-height:2.75rem;") + '<div class="nom">' + net(g.pseudo) + '</div><img class="obj" alt="" style="display:none">'; e.style.width = l - .3 + "rem"; $("rangs").appendChild(e); r = rangs[v.id] = { e: e, no: e.firstChild, obj: e.lastChild, nom: e.childNodes[2] }; }
      if (r.place !== v.place) { r.place = v.place; r.no.innerHTML = v.place; t = "translateX(" + (v.place - 1) * l + "rem)"; r.e.style.webkitTransform = t; r.e.style.transform = t; }
      if (r.o !== v.objet) { r.o = v.objet; r.obj.style.display = v.objet ? "block" : "none"; r.nom.style.right = v.objet ? "2.8rem" : ".3rem"; if (v.objet) r.obj.src = "images/" + v.objet + ".png"; }
      if (!r.fini && v.fini) { r.fini = true; r.e.className = "rang fini"; }
    }
    t = "Tour " + course.ordre[0].tour + "/" + course.tours; if ($("tour").innerHTML !== t) $("tour").innerHTML = t;
    t = course.limite && !course.finie ? "Fin de la course dans " + Math.ceil(course.limite) + " s" : ""; if ($("chrono").innerHTML !== t) { $("chrono").innerHTML = t; $("chrono").style.display = t ? "block" : "none"; }
  }
  function grand(t) { var e = $("compte"); e.innerHTML = t; e.className = ""; e.style.display = "block"; void e.offsetWidth; e.className = "bat" + (t.length > 2 ? " mots" : ""); }
  // Une bande en haut de l'écran. Si une autre est déjà là, elle attend son tour.
  function annoncer(im, titre, detail) { if (folieFin > 0) { if (annonces.length < 2) annonces.push([im, titre, detail]); return; } var e = $("folie"); e.getElementsByTagName("img")[0].src = "images/" + im + ".png"; e.getElementsByTagName("b")[0].innerHTML = net(titre); e.getElementsByTagName("span")[0].innerHTML = net(detail); e.className = ""; void e.offsetWidth; e.className = "vu"; folieFin = 2.4; }
  function suiteAnnonces() { $("folie").className = ""; var a = annonces.shift(); if (a) annoncer(a[0], a[1], a[2]); }
  function panneau(html) { var p = $("panneau"); if (p.dernier === html) return; p.dernier = html; p.innerHTML = html ? '<div class="boite">' + html + "</div>" : ""; p.style.display = html ? "block" : "none"; }

  /* ---------- Les écrans autour de la course ---------- */
  var qr = "";
  function carre() {
    if (qr) return qr; var q = qrcode(0, "M"), n, d = "", x, y; q.addData(location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, "") + "?code=" + t.code); q.make(); n = q.getModuleCount();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z"; return qr = '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#121316" d="' + d + '"/></svg>';
  }
  function joueur(g, mot, oui) { return '<div class="joueur">' + tete(g, "border-color:" + C[g.c] + ";") + '<div class="n">' + net(g.pseudo) + '</div>' + (mot ? '<div class="e' + (oui ? " oui" : "") + '">' + mot + "</div>" : "") + "</div>"; }
  function montrerAttente() {
    var l = t.gens, i, s = ""; for (i = 0; i < l.length; i++) s += joueur({ pseudo: l[i].pseudo, photo: l[i].photo, c: i % 8 });
    panneau('<div class="gauche"><img class="logo" src="../commun/objets/course.png" alt=""><h1>Course de fous</h1><h2>' + (l.length ? "L'hôte lance la partie quand tout le monde est là" : "Votre téléphone est le volant") + '</h2><div class="venus' + (l.length > 4 ? " petits" : "") + '">' + s + '</div></div><div class="droite"><div class="carre">' + carre() + "</div><p>Scanne ou entre ce code dans le jeu</p><b>" + net(t.code) + "</b></div>");
  }
  function humains() { var l = [], k; for (k in gens) if (!gens[k].robot) l.push(k); return l; }
  function montrerPret() {
    var l = humains(), i, s = ""; for (i = 0; i < l.length; i++) s += joueur(gens[l[i]], gens[l[i]].pret ? "Prêt" : "En attente", gens[l[i]].pret);
    panneau('<div class="centre"><h1>' + net(piste.nom) + "</h1><h2>" + (t.etat.courses.length > 1 ? "Course " + (t.etat.manche + 1) + " sur " + t.etat.courses.length + ", " : "") + pl(course.tours, "tour") + '</h2><div class="enjeu"><b>' + enjeu(t.etat) + '</b><span>' + (record ? "Record du tour : " + Moteur.duree(record.t) + " s, " + net(record.p) : "Aucun record sur ce circuit, à toi de le prendre") + "</span></div>" + '<div class="grille' + (l.length > 5 ? " petits" : "") + '">' + s + '</div><h2 style="margin-top:2.4rem">Tiens ton téléphone à l\'horizontale, comme un volant, puis touche « Prêt »</h2></div>');
  }
  // Ce qu'il y a à gagner dans cette course.
  function enjeu(e) {
    var n = e.courses.length, l = classement(e), der = n > 1 && e.manche === n - 1, s = der ? "Dernière course : les points comptent double" : n > 1 ? "Le premier gagne 10 points" : "Une seule course : le premier gagne tout";
    if (e.manche && l.length > 1) { s += ". " + net(fiche(e, l[0].id).pseudo) + (l[0].p === l[1].p ? " et " + net(fiche(e, l[1].id).pseudo) + " sont à égalité" : " mène avec " + pl(l[0].p - l[1].p, "point") + " d'avance"); }
    return s;
  }
  function classement(e) {
    var l = [], k; for (k in e.points) l.push({ id: k, p: e.points[k], g: (e.gains || {})[k] || 0 }); var rang = (e.arrivee || []).map(function (x) { return x.id; });
    l.sort(function (a, b) { return b.p - a.p || rang.indexOf(a.id) - rang.indexOf(b.id); }); return l;
  }
  function fiche(e, id) { var x = (e.noms || {})[id] || {}, i, g = { pseudo: x.p || "?", c: x.c || 0, robot: id.indexOf("robot-") === 0, photo: "" }; for (i = 0; i < t.gens.length; i++) if (t.gens[i].id === id) { g.photo = t.gens[i].photo; g.pseudo = t.gens[i].pseudo; } return g; }
  // L'arrivée de la course, avec les temps, avant le classement général.
  function montrerArrivee(e) {
    var l = e.arrivee, i, x, g, s = "", b = null, un = l[0].t; for (i = 0; i < l.length && i < 8; i++) { x = l[i]; g = fiche(e, x.id); if (x.b) b = x; s += '<div class="ligne" style="left:' + (l.length < 5 ? 22.5 : i < 4 ? 0 : 45) + "rem;top:" + (i % 4) * 8.6 + 'rem"><div class="no">' + (i + 1) + "</div>" + tete(g, "border-color:" + C[g.c] + ";") + '<div class="n court">' + net(g.pseudo) + '</div><div class="t">' + (!x.t ? "Pas arrivé" : i ? "+" + Moteur.duree(x.t - un) + " s" : Moteur.duree(x.t)) + '</div><div class="p"><span class="g">+' + e.gains[x.id] + "</span></div></div>"; }
    panneau("<h1>" + net(fiche(e, l[0].id).pseudo) + " gagne la course</h1><h2>" + (b ? "Meilleur tour : " + net(fiche(e, b.id).pseudo) + ", " + Moteur.duree(b.mt) + " s" + (b.r ? ", nouveau record !" : "") + " (2 points de plus)" : net(Moteur.CIRCUITS[e.courses[e.manche]].nom)) + '</h2><div class="tab">' + s + "</div>");
  }
  function montrerEntre(e) {
    var l = classement(e), i, g, s = ""; for (i = 0; i < l.length && i < 8; i++) { g = fiche(e, l[i].id); s += '<div class="ligne" style="left:' + (l.length < 5 ? 22.5 : i < 4 ? 0 : 45) + "rem;top:" + (i % 4) * 8.6 + 'rem"><div class="no">' + (i + 1) + "</div>" + tete(g, "border-color:" + C[g.c] + ";") + '<div class="n">' + net(g.pseudo) + '</div><div class="p">' + (l[i].g ? '<span class="g">+' + l[i].g + "</span>" : "") + l[i].p + "</div></div>"; }
    panneau("<h1>Classement de la coupe</h1><h2>Après " + pl(e.manche + 1, "course") + " sur " + e.courses.length + ". Prochain circuit : " + net(Moteur.CIRCUITS[e.courses[e.manche + 1]].nom) + '</h2><div class="tab">' + s + "</div>");
  }
  function montrerFin(e) {
    Sons.fin(e.id);
    var l = classement(e), s = "", o = [1, 0, 2], i, g, h = ["23rem", "17rem", "12rem"], c = ["#caced5", "#d9dadc", "#e8935a"]; for (i = 0; i < 3; i++) if (l[o[i]]) { g = fiche(e, l[o[i]].id); s += '<div class="marche" style="left:' + (6 + i * 26) + "rem;height:" + h[o[i]] + ";background:" + c[o[i]] + ";animation-delay:" + (.9 - o[i] * .4) + "s;-webkit-animation-delay:" + (.9 - o[i] * .4) + 's"><div class="haut">' + tete(g, "border-color:" + C[g.c] + ";") + '<div class="n">' + net(g.pseudo) + '</div><div class="pt">' + pl(l[o[i]].p, "point") + '</div></div><div class="gros">' + (o[i] + 1) + "</div></div>"; }
    panneau('<div class="centre"><h1>' + (l.length ? net(fiche(e, l[0].id).pseudo) + (e.courses.length > 1 ? " gagne la coupe !" : " gagne !") : "Course terminée") + '</h1></div><div class="podium">' + s + "</div>");
  }

  /* ---------- Déroulement ---------- */
  function vider() { var k; for (k in rangs) $("rangs").removeChild(rangs[k].e); rangs = {}; grains = []; textes = []; $("compte").style.display = $("chrono").style.display = "none"; $("folie").className = ""; folieFin = 0; annonces = []; $("photo").style.display = "none"; photoFin = 0; aPhoto = null; derniereArrivee = null; traces = {}; fantome = null; fantomeNeuf = false; fantomeDepart = -1; mettrePause(false); }
  function mettrePause(oui) { pause = oui; $("pause").style.display = oui ? "block" : "none"; }
  function demo() {
    var ids = Object.keys(Moteur.CIRCUITS), id = ids[Math.floor(Math.random() * ids.length)], l = [], i; gens = {}; for (i = 0; i < 6; i++) { l.push({ id: "robot-" + i, robot: true }); gens["robot-" + i] = { c: i, robot: true, pseudo: "Robot" }; }
    etape = "demo"; cle = ""; vider(); piste = Moteur.piste(id); course = Moteur.course({ circuit: id, tours: 99, joueurs: l, folies: true }); peindre();
  }
  function preparer(e) {
    var l = [], i, g, x, pris = {}, avant = gens, n; cle = e.id + ":" + e.manche; gens = {}; resultat = null; premierPret = 0; depart = 0; chiffre = -1; tempsFin = 0;
    for (i = 0; i < t.gens.length && l.length < 8; i++) { g = t.gens[i]; x = (e.noms || {})[g.id]; n = x && x.c != null && !pris[x.c] ? x.c : 0; while (pris[n]) n++; pris[n] = 1; gens[g.id] = { pseudo: g.pseudo, photo: g.photo, lien: g.lien, c: n, pret: false, vu: 0, envoye: "", cale: avant[g.id] && avant[g.id].cale }; l.push({ id: g.id }); }
    for (i = 1; l.length < Math.min(8, e.mini); i++) { n = 0; while (pris[n]) n++; pris[n] = 1; gens["robot-" + i] = { pseudo: ROBOTS[i - 1], c: n, robot: true }; l.push({ id: "robot-" + i, robot: true }); }
    // Première course : au hasard. Ensuite les derniers partent devant.
    l.forEach(function (j) { j.o = -((e.points || {})[j.id] || 0) - (e.manche ? 0 : Math.random()); }); l.sort(function (a, b) { return b.o - a.o; });
    record = (e.records || {})[e.courses[e.manche]] || null; arriveeFin = 0;
    vider(); piste = Moteur.piste(e.courses[e.manche]); course = Moteur.course({ circuit: e.courses[e.manche], tours: e.tours || 0, joueurs: l, aide: e.aide, folies: e.folies, elan: e.elan }); etape = "pret"; peindre(); montrerPret(); dire(true);
  }
  function presents() { return humains().filter(function (k) { return gens[k].lien !== "coupe"; }); }
  function verifierPrets() {
    if (etape !== "pret") return; var l = presents(), n = 0, i; for (i = 0; i < l.length; i++) if (gens[l[i]].pret) n++;
    if (n && !premierPret) premierPret = +new Date(); montrerPret();
    if (l.length && n === l.length || n && +new Date() - premierPret > 30000) { etape = "compte"; depart = 3.9; panneau(""); }
  }
  function terminer() {
    var i, v, l = []; etape = "resultat"; tempsFin = 2.6;
    for (i = 0; i < course.ordre.length; i++) { v = course.ordre[i]; l.push({ id: v.id, p: gens[v.id].pseudo, c: gens[v.id].c, t: v.fini ? Math.round(v.fini * 10) / 10 : 0, mt: v.meilleur && !v.robot ? Math.round(v.meilleur * 10) / 10 : 0 }); } resultat = { cle: cle, ordre: l }; if (fantomeNeuf) resultat.fantome = { t: fantome.t, p: fantome.p, c: fantome.c, pts: fantome.pts.join(" ") }; renvoi = 0;
  }
  function recu(e, phase) {
    if (phase !== "jeu" || !e || !e.id) { if (etape !== "demo") demo(); montrerAttente(); return; }
    if (e.phase === "course") { if (e.records && piste && etape !== "demo" && etape !== "resultat" && !record) record = e.records[piste.id] || null; if (cle !== e.id + ":" + e.manche && t.gens.length) preparer(e); }
    else if (e.phase === "entre" || e.phase === "fin") { if (!course) demo(); if (tempsFin > 0) return; resultat = null; etape = "resultat"; $("bandeau").style.display = "none"; if (e.arrivee && e.arrivee.length && arriveeVue !== e.id + e.manche) { arriveeVue = e.id + e.manche; arriveeFin = 8; montrerArrivee(e); } else if (arriveeFin > 0) return; else if (e.phase === "fin") montrerFin(e); else montrerEntre(e); }
  }

  /* ---------- Téléphones ---------- */
  // Dit à chaque téléphone ce qui le concerne, seulement quand cela change.
  function dire(force) {
    var l = humains(), i, g, v, d, s, secours; for (i = 0; i < l.length; i++) {
      g = gens[l[i]]; v = course.voiture(l[i]); if (!v || g.lien === "coupe") continue; secours = g.lien === "secours";
      d = { cle: cle, etape: etape, c: g.c, objet: v.objet, tour: v.tour, tours: course.tours, fini: v.fini ? v.arrivee ? v.place : 0 : 0, nb: course.voitures.length, circuit: piste.nom }; if (pause) d.pause = 1;
      if (!secours) { d.place = v.place; d.effet = v.tourne > 0 ? "tourne" : v.tournis > 0 ? "tournis" : v.mini > 0 ? "mini" : v.bouclier > 0 ? "bouclier" : ""; if (etape === "course" && !v.fini) d.ecart = ecarts[l[i]] || ""; }
      s = JSON.stringify(d); if (force || s !== g.envoye) { g.envoye = s; t.envoyer(l[i], "toi", d); }
    }
  }
  // Une fois par seconde : qui rattraper, ou qui arrive derrière.
  var ecarts = {}, prochainEcart = 0;
  function mesurer() {
    var i, v, w, o = course.ordre, s; if (course.temps < prochainEcart && prochainEcart - course.temps < 2) return; prochainEcart = course.temps + 1; ecarts = {};
    for (i = 0; i < o.length; i++) { v = o[i]; if (v.robot || v.fini || o.length < 2 || course.temps < 4) continue; w = i ? o[i - 1] : o[1]; if (w.fini) continue; s = Moteur.duree(Math.max(.1, Math.abs(w.prog - v.prog) * 8 / 285)); ecarts[v.id] = i ? gens[w.id].pseudo + " est à " + s + " s devant" : gens[w.id].pseudo + " est à " + s + " s derrière"; }
  }
  function hote(id) { for (var i = 0; i < t.gens.length; i++) if (t.gens[i].id === id) return !!t.gens[i].hote; return false; }
  function message(m) {
    var g = gens[m.de], v; if (!g || g.robot || !course) return;
    g.vu = +new Date(); v = course.voiture(m.de);
    if (m.type === "m" && m.data) { course.commande(m.de, m.data.d, m.data.f); }
    else if (m.type === "pret" && m.data && m.data.cle === cle) { if (!g.pret) { g.pret = true; verifierPrets(); } }
    else if (m.type === "objet" && etape === "course") course.utiliser(m.de);
    else if (m.type === "bonjour") g.envoye = "";
    else if (!hote(m.de)) return;
    else if (m.type === "pause" && m.data) { mettrePause(!!m.data.oui && etape !== "demo" && etape !== "resultat"); dire(); }
    else if (m.type === "fantome" && m.data && m.data.cle === cle && !fantome) { v = String(m.data.pts).split(" ").map(Number); if (v.length > 40) fantome = { t: +m.data.t || 0, p: m.data.p, c: m.data.c, pts: v }; }
  }
  function surGens(l) {
    var i, g; if (t.phase !== "jeu" || !t.etat || !t.etat.id) { montrerAttente(); return; }
    if (etape === "demo") { recu(t.etat, t.phase); return; }
    for (i = 0; i < l.length; i++) { g = gens[l[i].id]; if (g && !g.robot) { g.lien = l[i].lien; g.photo = l[i].photo; } }
    for (i in gens) if (!gens[i].robot && !l.some(function (x) { return x.id === i; })) gens[i].lien = "coupe";
    // Quelqu'un arrive avant le départ : on refait la grille.
    if (etape === "pret" && l.some(function (x) { return !gens[x.id]; }) && humains().length < 8) { var prets = {}; for (i in gens) prets[i] = gens[i].pret; preparer(t.etat); for (i in gens) if (prets[i]) gens[i].pret = true; }
    verifierPrets();
  }
  var BRUITS = { touche: ["glisse", .8], foudre: ["tonnerre", .5], tournis: ["ressort", .7], caisse: ["bonus", .5], accel: ["elan", .5], choc: ["impact", .35], pare: ["impact", .5], saut: ["elan", .6], folie: ["alerte", .4] };
  function bruit(e, v) {
    var b = BRUITS[e.type]; if (etape === "demo") return;
    if (e.type === "arrivee") { if (e.place === 1) Sons.jouer("applaudir", { volume: .5 }); if (!v.robot) Sons.jouer("cloche"); } else if (e.type === "tour") { if (v && e.tour === course.tours && course.voiture(e.id).place === 1) Sons.jouer("cloche"); }
    else if (e.type === "touche" && e.quoi === "poule") Sons.jouer("klaxon", { volume: .6 }); else if (b && !(v && v.robot && e.type !== "touche")) Sons.jouer(b[0], { volume: b[1] });
  }
  function evenements() {
    var i, e, v, b, l = course.evenements; course.evenements = [];
    for (i = 0; i < l.length; i++) {
      e = l[i]; v = e.id && gens[e.id]; bruit(e, v);
      if (e.type === "touche") { grain(e.x, e.y, "#ffe45c", 12, 210, 9); if (e.quoi !== "vache" && e.par && gens[e.par]) texte(e.x, e.y, e.quoi === "poule" ? "Cot cot !" : "Oups !", "#ffe45c"); else texte(e.x, e.y, "Meuh !", "#fff"); }
      if (e.type === "foudre") grain(e.x, e.y, "#fff27a", 10, 170, 7);
      if (e.type === "tournis") texte(e.x, e.y, "Volant inversé !", "#9fe0ff");
      if (e.type === "saut") grain(e.x, e.y, "#ffffff", 6, 120, 6);
      if (e.type === "raccourci" && v && !v.robot) texte(e.x, e.y, "Raccourci !", "#fff27a");
      if (e.type === "caisse") grain(e.x, e.y, "#ff6fc4", 8, 150, 7);
      if (e.type === "choc") grain(e.x, e.y, "#ffffff", 5, 130, 6);
      if (e.type === "folie" && etape !== "demo") annoncer({ vaches: "vache", verglas: "verglas", geant: "geant", turbo: "turbo" }[e.nom], Moteur.FOLIES[e.nom].nom, Moteur.FOLIES[e.nom].aide);
      if (e.type === "arrivee" && etape !== "demo") { for (var k = 0; k < 4; k++) grain(e.x, e.y, C[(k * 3 + e.place) % 8], 8, 320, 9); if (!v.robot) texte(e.x, e.y, ieme(e.place) + " !", "#fff"); }
      if (v && !v.robot && v.lien !== "secours" && v.lien !== "coupe" && etape === "course" && (e.type === "touche" || e.type === "foudre" || e.type === "tournis" || e.type === "caisse" || e.type === "accel")) t.envoyer(e.id, "choc", e.type);
      if (e.type === "tour" && v && etape === "course" && e.tour === course.tours && course.voiture(e.id).place === 1 && e.tour > 1) annoncer("turbo", "Dernier tour !", gens[e.id].pseudo + " est en tête");
      if (e.type === "chrono" && v && !v.robot && etape === "course") {
        var neuf = !e.auto && (!record || e.temps < record.t - .05); if (neuf) { record = { t: Math.round(e.temps * 10) / 10, p: v.pseudo }; texte(course.voiture(e.id).x, course.voiture(e.id).y, "Record " + Moteur.duree(e.temps) + " s !", "#9fe0ff"); }
        if (neuf && traces[e.id]) { fantome = { t: record.t, p: v.pseudo, c: v.c, pts: traces[e.id] }; fantomeNeuf = true; }
        traces[e.id] = []; if (fantome && course.temps - fantomeDepart > 3 && (fantomeDepart < 0 || premierHumain() === e.id)) fantomeDepart = course.temps;
        if (v.lien !== "secours" && v.lien !== "coupe") t.envoyer(e.id, "chrono", { t: Math.round(e.temps * 10) / 10, r: neuf });
      }
      if (e.type === "arrivee" && etape !== "demo") { b = course.voiture(e.id).fini; if (derniereArrivee && b - derniereArrivee.t < .3 && (!v.robot || !gens[derniereArrivee.id].robot) && !photoFin && !aPhoto) aPhoto = { a: derniereArrivee.id, b: e.id, e: b - derniereArrivee.t }; derniereArrivee = { id: e.id, t: b }; }
      if (e.type === "arrivee" && etape === "course" && e.place === 1) annoncer("trophee", v.pseudo + " gagne la course !", Moteur.duree(course.voiture(e.id).fini) + " s");
      if (e.type === "fin" && etape === "course") terminer();
    }
  }
  function premierHumain() { for (var i = 0; i < course.ordre.length; i++) if (!course.ordre[i].robot && !course.ordre[i].fini) return course.ordre[i].id; return ""; }
  function absents() {
    var l = humains(), i, g, h = +new Date(); for (i = 0; i < l.length; i++) { g = gens[l[i]]; course.auto(l[i], g.lien === "secours" || g.lien === "coupe" || h - g.vu > 1500); }
  }
  function image(h) {
    var brut = (h - dernier) / 1000, dt = Math.min(.1, Math.max(0, brut)); dernier = h; requestAnimationFrame(image); if (!course || !piste) return;
    // Une TV trop lente passe en image réduite, une seule fois.
    if (brut < .5) { images++; if (brut > .03) lents++; if (images > 180) { if (!petit && lents > 90) { petit = true; taille(); } images = lents = 0; } }
    if (pause) { if (images % 6 === 0) dire(); return; }
    if (photoFin > 0 && (photoFin -= dt) <= 0) { photoFin = 0; $("photo").style.display = "none"; }
    if (etape === "compte") { depart -= dt; var n = Math.ceil(depart - .9); if (n !== chiffre && n < 4) { chiffre = n; if (n > 0) { grand(String(n)); Sons.jouer("compte"); } else { grand("Partez !"); Sons.jouer("depart"); Sons.jouer("klaxon", { volume: .5, dans: .15 }); etape = "course"; } } }
    if (etape === "course") absents();
    if (etape === "course" || etape === "demo" || etape === "resultat" && tempsFin > 0) { course.avancer(dt); if (etape === "course") tracerTours(); evenements(); }
    if (arriveeFin > 0) { arriveeFin -= dt; if (arriveeFin <= 0) recu(t.etat, t.phase); }
    if (tempsFin > 0) { tempsFin -= dt; if (tempsFin <= 0 && t.etat && t.etat.phase !== "course") recu(t.etat, t.phase); }
    if (resultat && (renvoi -= dt) <= 0) { renvoi = 4; t.envoyer("hote", "resultat", resultat); }
    if (folieFin > 0 && (folieFin -= dt) <= 0) suiteAnnonces();
    if (etape === "resultat" && !(tempsFin > 0) && $("panneau").style.display === "block") { if (images % 3) return; } // rien ne bouge derrière le classement
    dessiner(dt, h); if (aPhoto) photographier(); if (images % 6 === 0) { if (tempsFin > 0 || etape !== "resultat") bandeau(); if (etape === "course") mesurer(); if (etape !== "demo") dire(); }
  }

  var t = TeleTV.ouvrir({ jeu: "course", etat: recu, gens: surGens, message: message, lien: function (l) { $("reseau").style.display = l === "coupe" ? "block" : "none"; } });
  if (!t) return;
  setInterval(verifierPrets, 1000);
  Dessin.charger(Dessin.NOMS.concat(["maison", "arbre", "sapin", "tente", "tournesol", "rocher", "moai", "palmier", "cactus", "chameau", "montagne", "bonhomme", "glace", "manchot", "immeuble", "hotel", "magasin", "taxi"]), function () {
    if (!course) demo(); taille(); var r; window.addEventListener("resize", function () { clearTimeout(r); r = setTimeout(taille, 200); });
    recu(t.etat, t.phase); requestAnimationFrame(function (h) { dernier = h; image(h); });
  });
  window.CourseTV = { get course() { return course; }, get etape() { return etape; }, get gens() { return gens; } };
})();
