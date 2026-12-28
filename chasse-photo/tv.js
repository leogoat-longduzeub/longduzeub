// L'écran TV de « Chasse photo » : le défi, les photos en diaporama pendant le vote, les résultats et l'album. Écrit en ES5.
// Les photos ne sont pas dans l'état : la TV les demande une par une à l'hôte (message « veux ») et les garde en mémoire.
(function () {
  "use strict";
  var PHOTO = 5000; // durée de chaque photo du diaporama
  var CATEGORIES = ["La plus drôle", "La plus belle", "La plus gênante"];
  var racine = document.getElementById("tv"), t = null, carre = "", vue = null, cle = "", debut = 0, ici = -1;
  var photos = {}, morceaux = {}, voulue = "", demande = 0;

  function el(classe, texte, parent, nom) { var e = document.createElement(nom || "div"); if (classe) e.className = classe; if (texte != null) e.appendChild(document.createTextNode(texte)); if (parent) parent.appendChild(e); return e; }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function gens(id) { var i, l = t ? t.gens : []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = t && t.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function noms(ids) { var l = [], i; for (i = 0; i < ids.length; i++) l.push(gens(ids[i]).pseudo); return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
  function pl(n, m) { return n + " " + m + (n > 1 && m !== "voix" ? "s" : ""); }
  function avatar(id, taille, parent) {
    var j = gens(id), e = el("rond", null, parent), c = j.style && j.style.contour, i;
    e.style.width = e.style.height = e.style.lineHeight = taille + "rem"; e.style.fontSize = taille * .46 + "rem"; if (/^[a-z0-9-]{1,30}$/.test(c || "")) e.className += " contour-" + c;
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = el("", null, e, "img"); i.alt = ""; i.src = j.photo; } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }

  /* ---------- Photos ---------- */
  // Le même codage que dans images.js : 15 bits par caractère, à partir de U+3400.
  function decoder(texte) {
    var k = texte.indexOf(":"), n = Math.min(Number(texte.slice(0, k)) || 0, 200000), r = new Uint8Array(n), sac = 0, bits = 0, j = 0, i;
    for (i = k + 1; i < texte.length && j < n; i++) { sac = sac << 15 | texte.charCodeAt(i) - 0x3400 & 32767; bits += 15; while (bits >= 8 && j < n) { bits -= 8; r[j++] = sac >> bits & 255; } sac &= (1 << bits) - 1; }
    return URL.createObjectURL(new Blob([r], { type: "image/jpeg" }));
  }
  function recevoir(m) {
    var d = m.data, l, i; if (m.type !== "photo" || !d || photos[d.id] || !(d.n >= 1 && d.n <= 20)) return;
    l = morceaux[d.id] || (morceaux[d.id] = []); l[d.i] = d.d; for (i = 0; i < d.n; i++) if (typeof l[i] !== "string") return;
    delete morceaux[d.id]; try { photos[d.id] = decoder(l.join("")); } catch (e) { return; }
    voulue = ""; demander();
    // Seul le cadre qui attendait cette photo change : le reste de l'écran continue son mouvement.
    if (vue && vue.cadre && vue.cadre.manque === d.id) poser(vue.cadre, d.id);
    if (vue && vue.vignettes && vue.vignettes[d.id]) remplir(vue.vignettes[d.id], d.id);
  }
  function remplir(e, id) { if (!photos[id]) return; var i = el("", null, e, "img"); i.alt = ""; i.src = photos[id]; }
  function utiles(e) {
    var l = [], i; if (e.phase === "vote") l = e.photos.slice();
    for (i = 0; i < (e.resultats || []).length; i++) if (e.phase === "resultat") l.push(e.resultats[i].photo);
    if (e.phase === "chasse" && e.modele) l.push(e.modele.photo);
    for (i = 0; i < (e.album || []).length; i++) l.push(e.album[i].photo);
    return l;
  }
  function demander() {
    if (!t || !t.etat || !t.etat.phase) return; var l = utiles(t.etat), i, x = +new Date();
    if (voulue && !photos[voulue] && x - demande < (t.lent ? 16000 : 5000)) return;
    // Celle qui n'est pas arrivée repasse après les autres.
    for (i = 0; i < l.length; i++) if (!photos[l[i]] && l[i] !== voulue) break; if (i === l.length) { if (!voulue || photos[voulue] || l.indexOf(voulue) < 0) { voulue = ""; return; } } else voulue = l[i];
    demande = x; t.envoyer("hote", "veux", { photo: voulue });
  }
  function oublier() { for (var k in photos) URL.revokeObjectURL(photos[k]); photos = {}; morceaux = {}; voulue = ""; }
  function poser(cadre, id) {
    vider(cadre); cadre.manque = photos[id] ? "" : id; if (!photos[id]) return el("attente", "La photo arrive…", cadre);
    var i = el("derriere", null, cadre, "img"); i.alt = ""; i.src = photos[id]; i = el("entre", null, cadre, "img"); i.alt = ""; i.src = photos[id]; el("flash", null, cadre);
  }

  /* ---------- Les vues ---------- */
  function nouvelle(classe) { vider(racine); vue = el("vue " + (classe || ""), null, racine); ici = -1; debut = +new Date(); return vue; }
  function texteDefi(e) { return e.defi.charAt(0).toUpperCase() + e.defi.slice(1); }
  function salle() {
    var v = nouvelle(), i, l = t.gens, connus = salle.connus || {}, a, o = el("salle-objet", null, v), im = el("", null, o, "img"), g, taille = l.length > 6 ? 5 : 7; im.alt = ""; im.src = "../commun/objets/chasse-photo.png";
    el("salle-titre", "Chasse photo", v); el("salle-aide", "Scanne le carré, ou ouvre Chasse photo et entre ce code.", v); el("salle-code", t.code, v); el("salle-carre", null, v).innerHTML = carre;
    g = el("salle-gens", null, v); salle.connus = {}; for (i = 0; i < l.length; i++) { a = avatar(l[i].id, taille, g); if (!connus[l[i].id]) a.className += " arrive"; salle.connus[l[i].id] = 1; } viseur(o); el("salle-nombre", l.length ? pl(l.length, "joueur") : "En attente des joueurs", v);
  }
  /* Le carton : un grand titre dans un viseur, avant chaque moment de l'émission. ms : sa durée, puis suite() construit le vrai écran. */
  function viseur(parent) { var v = el("viseur", null, parent), i; for (i = 0; i < 4; i++) el("coin coin" + i, null, v); return v; }
  function carton(petit, grand, ms, suite) {
    var v = nouvelle("carton"), c = viseur(v); el("carton-petit", petit, c); el("carton-grand" + (grand.length > 12 ? " long" : ""), grand, c); el("flash fin-carton", null, v).style.webkitAnimationDelay = ms - 180 + "ms"; v.lastChild.style.animationDelay = ms - 180 + "ms";
    v.relais = +new Date() + ms; v.suite = suite; return v;
  }
  function depuis(x) { return t.maintenant() - x; }
  function confettis(parent) {
    var z = el("confettis", null, parent), i, c, l = ["#f1c68e", "#ffffff", "#e0912f", "#ffe2b0"];
    for (i = 0; i < 60; i++) { c = el("confetti" + i % 3, null, z); c.style.left = Math.random() * 100 + "rem"; c.style.background = l[i % 4]; c.style.webkitAnimationDelay = c.style.animationDelay = Math.random() * 1.4 + "s"; c.style.webkitAnimationDuration = c.style.animationDuration = 2.4 + Math.random() * 2 + "s"; }
  }
  function retard(e, s) { e.style.webkitAnimationDelay = e.style.animationDelay = s + "s"; return e; }

  function chasse(e) {
    var reste = 3300 - depuis(e.fin - e.duree * 1000 - 4000);
    // Au tout début, le générique de l'émission ; une TV rechargée en pleine partie ne le rejoue pas.
    if (vue.accueil && e.numero === 1 && reste > 800) { chasseVraie(e); Scene.generique({ titre: "Chasse photo", sous: "Premier défi sur " + e.total, image: "../commun/photos/chasse-photo.jpg" }); return; }
    if (reste > 800) return carton(e.modele ? "Dernier défi" : "Chasse photo", e.modele ? "Le remake" : e.numero === e.total ? "Dernier défi" : "Défi " + e.numero, reste, function () { chasseVraie(t.etat); });
    chasseVraie(e);
  }
  function chasseVraie(e) {
    var v = nouvelle((e.equipes ? "par-equipes" : "") + (e.modele ? " remake" : "")), b, i, q, taille; v.base = v.className; el("haut", "Défi " + e.numero + " sur " + e.total, v); el("sur", e.modele ? "Refaites cette photo" : e.equipes ? "Par équipes, photographiez" : "Photographie", v);
    el("", e.modele ? e.modele.defi : e.defi, el("texte" + (e.defi.length > 48 && !e.modele ? " long" : ""), null, v)); v.temps = el("temps", "", v); b = el("barre", null, v); v.barre = el("", null, b); v.compte = el("compte", "", v); v.muet = true;
    if (e.modele) { v.cadre = el("cadre modele", null, v); poser(v.cadre, e.modele.photo); }
    if (e.equipes) { q = el("equipes", null, v); for (i = 0; i < e.equipes.length; i++) el("", noms(e.equipes[i]), q, "span"); }
    // Chaque visage s'allume quand sa photo est rendue.
    else { q = el("rendus", null, v); taille = e.gens.length > 10 ? 4 : 5; v.visages = {}; for (i = 0; i < e.gens.length; i++) { v.visages[e.gens[i].id] = b = el("visage", null, q); avatar(e.gens[i].id, taille, b); } }
  }
  function vote(e) {
    if (vue.neuf) return carton(pl(e.photos.length, "photo"), "Au vote !", 2200, function () { voteVrai(t.etat); });
    voteVrai(e);
  }
  function voteVrai(e) {
    var v = nouvelle("vote"), c, i, b, n = e.photos.length, larg = Math.min(6.4, 56 / n); v.cadre = el("cadre", null, v); c = el("cote", null, v); el("", "Défi " + e.numero + " sur " + e.total, c, "small"); el("", texteDefi(e), c, "b"); v.mot = el("mot", "", c); v.gros = el("gros", "", v); v.bas = el("bas", "", v);
    b = el("pellicule", null, v); v.vignettes = {};
    for (i = 0; i < n; i++) { c = el("vignette", null, b); c.style.width = larg - .6 + "rem"; retard(c, i * .07); v.vignettes[e.photos[i]] = c; remplir(c, e.photos[i]); }
  }

  /* Les résultats : le carton, puis chaque marche (un temps caché, un temps dévoilé), puis les scores et toutes les photos en boucle.
     Les durées sont les mêmes que Moteur.suspense, dans moteur.js : les téléphones attendent la fin. */
  var CARTON = 2600, MARCHE = 3800, CACHE = 1500, SCORES = 9000;
  function nomMarche(e, x) { return x.c != null ? CATEGORIES[x.c] : x.rang > 2 ? "Troisième" : x.rang > 1 ? "Deuxième" : x.egal ? "En tête, à égalité" : "La préférée"; }
  function trouver(e, id) { for (var i = 0; i < e.resultats.length; i++) if (e.resultats[i].photo === id) return e.resultats[i]; }
  function resultat(e) {
    if (!e.resultats.length) { var v = nouvelle(); el("sur", texteDefi(e), v); el("", "Personne n'a rendu de photo.", el("texte long", null, v)); return; }
    var x = depuis(e.debut || 0); if (e.scene && e.scene.length && x < CARTON - 600) return carton("Vous avez voté", "Le verdict", CARTON - x, function () { nouvelle().moment = ""; });
    nouvelle().moment = "";
  }
  function moment(e) {
    var x = depuis(e.debut || 0) - CARTON, l = e.scene || [], n = l.length, k = Math.floor(x / MARCHE), tour, r;
    if (k >= 0 && k < n) return { cle: k + (x % MARCHE < CACHE ? "cache" : "montre"), k: k, cache: x % MARCHE < CACHE };
    x = Math.max(0, n ? x - n * MARCHE : x); tour = SCORES + e.resultats.length * (PHOTO + 1000); r = x % tour;
    return r < SCORES ? { cle: "scores" + Math.floor(x / tour), scores: true, premier: x < tour } : { cle: "photo" + Math.floor((r - SCORES) / (PHOTO + 1000)), photo: Math.floor((r - SCORES) / (PHOTO + 1000)) };
  }
  function jouerResultat(e) {
    var m = moment(e), x, r, v; if (vue.moment === m.cle) return;
    if (m.scores) { scores(e); vue.moment = m.cle; return; }
    if (m.photo != null) { fichePhoto(e, e.resultats[m.photo]); vue.moment = m.cle; return; }
    x = e.scene[m.k]; r = trouver(e, x.photo); if (!r) return;
    if (m.cache) { v = nouvelle("devoile"); el("marche-nom", nomMarche(e, x), viseur(v)); v.moment = m.cle; Sons.commun("suspense"); return; }
    fichePhoto(e, r, nomMarche(e, x)); vue.moment = m.cle; Sons.commun("revele"); if (m.k === e.scene.length - 1) { confettis(vue); Sons.commun("applaudir", { volume: .5, dans: .3 }); }
  }
  function fichePhoto(e, r, nom) {
    var v = nouvelle("resultat"), c, i, n, m = e.mots && e.mots[r.photo]; v.cadre = el("cadre", null, v); poser(v.cadre, r.photo); c = el("cote", null, v); el("", texteDefi(e), c, "small");
    el("", nom || (e.resultats.length === 1 ? "La seule photo" : r.gagne && !r.titres ? "La préférée" : r.gagne ? "Élue" : "Photo de"), c, "b"); if (m) el("mot", "«\u00a0" + m + "\u00a0»", c);
    n = lauriers(r); if (n && n !== nom) el("titre-gagne", n, el("", null, c));
    c = el("auteurs", null, v); n = r.avec || [r.de]; for (i = 0; i < n.length; i++) avatar(n[i], n.length > 1 ? 6.4 : 9, c); el("", noms(n), c, "p");
    el("bas", pl(r.voix, "voix") + (r.points ? ", +" + pl(r.points, "point") : ""), v);
  }
  // Les scores : chacun part de sa place d'avant, puis les lignes montent, descendent et les barres grandissent.
  function scores(e) {
    var v = nouvelle("scores"), gain = {}, i, k, r, l, n = e.gens.length, h = Math.min(8, 42 / n), max = 1, lignes = {}, apres, avant;
    for (i = 0; i < e.resultats.length; i++) { r = e.resultats[i]; l = r.avec || [r.de]; for (k = 0; k < l.length; k++) gain[l[k]] = r.points; }
    for (i = 0; i < n; i++) max = Math.max(max, e.points[e.gens[i].id]);
    function rang(f) { return e.gens.slice().sort(function (a, b) { return f(b.id) - f(a.id); }); }
    avant = rang(function (id) { return e.points[id] - (gain[id] || 0); }); apres = rang(function (id) { return e.points[id]; });
    el("scores-titre", e.numero < e.total ? "Classement" : "Avant le podium", v); el("scores-sous", "Défi " + e.numero + " sur " + e.total, v);
    for (i = 0; i < n; i++) (function (id) {
      var x = el("ligne", null, v), b, y = e.points[id] - (gain[id] || 0); x.style.height = h + "rem"; x.style.fontSize = h * .42 + "rem"; x.style.lineHeight = h * .82 + "rem"; x.style.top = 10 + i * h + "rem";
      avatar(id, h * .8, x); el("ligne-nom", gens(id).pseudo, x); b = el("", null, el("ligne-barre", null, x)); b.style.width = 100 * y / max + "%"; lignes[id] = { x: x, b: b, n: el("ligne-points", String(y), x), g: gain[id] ? el("ligne-gain", "+" + gain[id], x) : null };
    })(avant[i].id);
    setTimeout(function () {
      if (vue !== v) return; for (var i = 0; i < n; i++) { var id = apres[i].id, y = lignes[id]; y.x.style.top = 10 + i * h + "rem"; y.b.style.width = 100 * e.points[id] / max + "%"; y.n.firstChild.nodeValue = e.points[id]; if (y.g) y.g.className += " part"; }
    }, 1500);
  }

  /* La fin : le carton, le podium marche par marche, puis l'album. */
  var PODIUM = 17000;
  function fin(e) {
    var x = depuis(e.debut || 0); if (!e.gagnants.length || x > PODIUM && e.album.length) { album(e); return; }
    if (x < 2000) return carton("Fin de la chasse", "Le podium", 2600 - x, function () { podium(t.etat); });
    podium(e);
  }
  function podium(e) {
    var v = nouvelle("podium"), l = e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }).slice(0, 3), i; v.podium = l; v.montrees = 0; v.places = []; el("rayons", null, v);
    for (i = 0; i < l.length; i++) v.places[i] = el("place place" + i, null, v);
    v.annonce = el("podium-nom", "", v);
  }
  function rangDe(e, id) { var n = 1, i; for (i = 0; i < e.gens.length; i++) if (e.points[e.gens[i].id] > e.points[id]) n++; return n; }
  function jouerPodium(e) {
    var x = depuis(e.debut || 0), n = vue.podium.length, i, k, p, id, r, HAUT = [22, 16, 11];
    for (k = vue.montrees; k < n; k++) {
      i = n - 1 - k; if (x < [7000, 4900, 2900][i]) break; vue.montrees = k + 1; id = vue.podium[i].id; r = rangDe(e, id); p = vue.places[i]; p.className += " la";
      avatar(id, i ? 9 : 12, el("place-tete", null, p)); el("place-pseudo", gens(id).pseudo, p); el("place-points", pl(e.points[id], "point"), p); el("place-bloc", String(r), p).style.height = HAUT[Math.min(2, r - 1)] + "rem";
      if (i) { Sons.commun("gong"); continue; }
      vue.className += " gagne"; vue.annonce.firstChild.nodeValue = e.gagnants.length > 1 ? "Égalité !" : gens(id).pseudo + " gagne la chasse !"; confettis(vue); Sons.fin(e.id);
    }
    if (x > PODIUM && e.album.length) album(e);
  }
  function album(e) {
    var v = nouvelle("fin"), l = e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }), g, i, r;
    el("bravo", !e.gagnants.length ? "Personne n'a marqué" : e.gagnants.length > 2 ? e.gagnants.length + " joueurs à égalité" : e.gagnants.length > 1 ? noms(e.gagnants) + " à égalité" : noms(e.gagnants) + " gagne la chasse", v).style.width = e.album.length ? "44rem" : "92rem";
    g = el("rangs", null, v); for (i = 0; i < l.length && i < 6; i++) { r = retard(el("rang", null, g), i * .1); avatar(l[i].id, 4.4, r); el("", pl(e.points[l[i].id], "point"), r, "em"); r.appendChild(document.createTextNode(gens(l[i].id).pseudo)); }
    if (e.album.length) { v.cadre = el("album", null, v); v.legende = el("album-texte", "", v); }
  }
  function lauriers(r) { var l = [], i; for (i = 0; r.titres && i < r.titres.length; i++) l.push(i ? CATEGORIES[r.titres[i]].toLowerCase() : CATEGORIES[r.titres[i]]); return l.join(", "); }

  // Appelé quatre fois par seconde : le temps et le diaporama se déduisent de l'état et de l'heure commune.
  function battre() {
    if (!t || !vue || !t.etat || !t.etat.phase || t.phase !== "jeu") return; var e = t.etat, n, k, r, i, l;
    if (e.pause) return;
    if (vue.suite) { if (+new Date() < vue.relais) return; k = vue.suite; vue.suite = null; k(); }
    if (e.phase === "chasse" && vue.temps) {
      n = Math.max(0, Math.min(e.duree, Math.ceil((e.fin - t.maintenant()) / 1000)));
      vue.temps.firstChild.nodeValue = n ? Math.floor(n / 60) + ":" + (n % 60 < 10 ? "0" : "") + n % 60 : "Terminé !"; vue.barre.style.width = 100 * n / e.duree + "%";
      k = vue.base + (n <= 20 ? " vite" : ""); if (vue.className !== k) vue.className = k; Sons.decompte(cle, n); if (!n && !vue.fini) { vue.fini = true; Sons.commun("cloche"); }
      if (e.equipes) { for (i = 0, r = 0; i < e.equipes.length; i++) if (e.faits.indexOf(e.equipes[i][0]) >= 0) r++; l = e.equipes.length; } else { r = e.faits.length; l = e.gens.length; }
      vue.compte.firstChild.nodeValue = r ? pl(r, "photo") + (r > 1 ? " rendues" : " rendue") + " sur " + l : "";
      for (i = 0; vue.visages && i < e.faits.length; i++) { k = vue.visages[e.faits[i]]; if (k && k.className === "visage") { k.className = "visage la"; if (!vue.muet) Sons.commun("photo", { volume: .5 }); } }
      vue.muet = false; return;
    }
    if (e.phase === "vote" && vue.gros) {
      vue.bas.firstChild.nodeValue = e.faits.length ? e.faits.length + " sur " + e.gens.length + " ont voté" : "Votez sur vos téléphones"; k = Math.floor((+new Date() - debut) / PHOTO) % e.photos.length; if (k === ici) return;
      if (ici >= 0) vue.vignettes[e.photos[ici]].className = "vignette posee"; ici = k; vue.vignettes[e.photos[k]].className = "vignette posee ici";
      poser(vue.cadre, e.photos[k]); vider(vue.gros); el("", String(k + 1), vue.gros, "i"); n = e.mots && e.mots[e.photos[k]]; vue.mot.firstChild.nodeValue = n ? "«\u00a0" + n + "\u00a0»" : ""; return;
    }
    if (e.phase === "resultat" && vue.moment != null) return jouerResultat(e);
    if (e.phase === "fin" && vue.podium) return jouerPodium(e);
    if (e.phase === "fin" && vue.legende) { k = Math.floor((+new Date() - debut) / PHOTO) % e.album.length; if (k === ici) return; ici = k; r = e.album[k]; poser(vue.cadre, r.photo); vue.legende.firstChild.nodeValue = (r.mot ? "«\u00a0" + r.mot + " » " : "") + texteDefi(r) + ", par " + noms(r.avec || [r.de]); }
  }

  // Le premier appel peut arriver avant que TeleTV.ouvrir ait rendu la main : on attend le tour suivant.
  function dessiner() { setTimeout(function () {
    if (!t) return; var e = t.etat, c, direct;
    if (t.phase !== "jeu" || !e || !e.phase) { if (cle && cle !== "salle") oublier(); cle = "salle"; return salle(); }
    c = [e.id, e.tour, e.phase, !!e.pause].join(); demander();
    if (c === cle) return battre();
    direct = cle !== "salle" && cle; var accueil = cle === "salle"; cle = c;
    if (e.pause) { Scene.arreter(); nouvelle(); el("pause", "Pause", vue); return; }
    if (direct) Sons.commun({ chasse: "depart", vote: "papier", resultat: "gong", fin: "gong" }[e.phase]);
    if (!vue) nouvelle(); vue.neuf = !!direct; vue.accueil = accueil;
    ({ chasse: chasse, vote: vote, resultat: resultat, fin: fin })[e.phase](e); battre();
  }, 0); }
  function dessinerCarre(code) {
    var q = qrcode(0, "M"), n, x, y, d = ""; q.addData(location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, "") + "?code=" + code); q.make(); n = q.getModuleCount();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#1a0d00" d="' + d + '"/></svg>';
  }
  t = TeleTV.ouvrir({ jeu: "chasse-photo", etat: dessiner, message: recevoir, lien: function (l) { document.getElementById("coupure").style.display = l === "coupe" ? "block" : "none"; demander(); },
    gens: function () { if (cle === "salle" || !cle) dessiner(); } });
  Sons.prevoir("suspense gong photo papier depart");
  if (t) { try { carre = dessinerCarre(t.code); } catch (e) {} dessiner(); setInterval(battre, 250); setInterval(demander, 1000); }
})();
