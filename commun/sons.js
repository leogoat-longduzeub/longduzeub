// Les bruitages et les musiques de tous les jeux, du menu et des écrans TV. Fichiers et auteurs : commun/sons/credits.html. Mode d'emploi : BASE-COMMUNE.md.
//   Sons.jouer("bon")                 un bruitage (la liste est dans commun/sons/bruits/)
//   Sons.commun("gong")               un évènement que toute la table entend : muet sur les téléphones quand la TV est là
//   Sons.prevoir("photo pop")          charge d'avance des bruitages en plus de ceux de la page, pour qu'ils partent sans retard
//   Sons.scene(cle, "gong")           comme commun, une seule fois tant que la clé ne change pas
//   Sons.decompte(cle, n)             un tic par seconde sur les dix dernières
//   Sons.musique("tueur" | null)      change ou arrête la musique ; au départ, c'est celle du dossier du jeu
//   Sons.fin(cle, gagne)             la fin de partie, une fois par clé ; gagne : true, false, ou rien pour des applaudissements
//   Sons.silence(true)                plus aucun bruitage, sauf avec { force: true } : pour ne trahir personne
//   Sons.partout(true)                parties à distance : chaque téléphone a sa musique
//   Sons.baisser(true)                musique et bruitages en sourdine, pendant une voix
//   Sons.salon(s), Sons.tv(oui)       qui porte la musique : l'hôte seul, ou la TV si elle est reliée
//   Sons.bouton()                     le bouton haut-parleur, qui ouvre les réglages
//   Sons.entrer("tueur/")             lance la musique d'un jeu dès le toucher de sa case ; le jeu, ouvert dans un cadre (cadre.js), la reprend sans coupure
// La musique part toute seule dès l'ouverture si l'appareil le permet (app installée sur Android, certaines TV). L'iPhone le refuse : elle est alors chargée d'avance et part au premier toucher, n'importe où.
// ES5 : ce fichier sert aussi aux vieilles TV.
var Sons = (function () {
  "use strict";
  var CLE = "longduzeub.sons", RESERVE = "sons-longduzeub-2", VOLUME = { musique: .2, bruits: .7 }, BORD = .12;
  // Durée de chaque boucle, en secondes. Le fichier déborde un peu des deux côtés : le raccord ne s'entend pas, même si le téléphone ajoute un silence au début du mp3.
  var BOUCLES = { "menu-lofi": 70.7368, "menu-hiphop": 67.7878, "undercover": 72.8564, "fugitif": 78.5261, "loup-nuit": 66.3997, "loup-jour": 49.9514, "mission-secrete": 48, "qui-de-nous": 66.2727, "braquage": 48, "chasse-photo": 54, "tueur": 51, "petit-bac": 46.3637, "bon-ordre": 48.6588, "rafale": 50, "plus-proche": 59.6114, "tanks": 54, "course": 54.8562, "dessin": 72, "menteur": 61.1549, "la-bombe": 67.7647, "longueur-onde": 67.5, "dessin-telephone": 68.4165 };
  // La musique du menu, au choix de chaque joueur dans les réglages du son. La première est celle de départ.
  var MENUS = [["lofi", "Lo-fi"], ["hiphop", "Hip-hop"]];
  // Les bruitages de chaque page, chargés d'avance. Un autre se charge la première fois qu'on le demande.
  var DE_BASE = "clic retour ouvrir pop niveau", FIN = " victoire defaite", BRUITS = {
    "undercover": "cartes carte papier urgent gong revele suspense bon faux porte tonnerre glisse" + FIN, "fugitif": "bon faux alerte cloche piece bonus nouvelle explosion depart sirene glisse ressort" + FIN,
    "loup-garou": "cartes carte loup gong cloche oiseau grillons urgent papier porte tonnerre" + FIN, "mission-secrete": "papier bon faux nouvelle" + FIN, "qui-de-nous": "papier envoye suspense revele cloche applaudir glisse ressort" + FIN,
    "braquage": "bon faux coffre alerte urgent papier elan piece" + FIN, "chasse-photo": "photo envoye urgent cloche revele applaudir" + FIN, "tueur": "carte lame gong nouvelle impact" + FIN,
    "longueur-onde": "carte envoye urgent suspense revele bon faux piece applaudir" + FIN,
    "la-bombe": "tic alerte elan explosion depart applaudir" + FIN,
    "petit-bac": "suspense depart crayon urgent cloche bon faux envoye brique" + FIN, "bon-ordre": "carte envoye urgent revele suspense faux piece applaudir elan brique" + FIN, "rafale": "compte depart bon faux envoye revele applaudir tonnerre" + FIN, "tournoi": "compte depart bon faux envoye revele suspense cloche gong nouvelle applaudir" + FIN,
    "plus-proche": "tic envoye urgent suspense revele piece applaudir impact" + FIN, "tanks": "tir impact brique explosion largage bonus compte depart cloche applaudir" + FIN,
    "course": "compte depart klaxon glisse elan ressort bonus tonnerre explosion cloche applaudir pneus choc" + FIN, "dessin": "crayon buzz bon faux urgent cloche applaudir revele" + FIN, "dessin-telephone": "papier crayon envoye urgent revele cloche applaudir" + FIN, "menteur": "papier carte envoye urgent suspense revele bon faux applaudir" + FIN, "tv": "pop depart", "menu": "piece effleure" };

  var racine = (function () { var l = document.getElementsByTagName("script"), i, s; for (i = l.length - 1; i >= 0; i--) { s = l[i].src || ""; if (/\/commun\/sons\.js/.test(s)) return s.replace(/sons\.js.*$/, "sons/"); } return "../commun/sons/"; })();
  var bouts = location.pathname.split("/"), page = BRUITS[bouts[bouts.length - 2]] ? bouts[bouts.length - 2] : "menu", ecranTV = page === "tv" || /\/tv(\.html)?$/.test(location.pathname);
  var choix = { musique: true, bruits: true, fort: true, vm: 1, vb: 1, menu: MENUS[0][0] }, ctx = null, graves = null, sortieM = null, sortieB = null, sons = {}, enRoute = {}, derniers = {}, scenes = {}, voix = 0;
  var voulue = page === "tv" ? "menu" : page === "loup-garou" ? "loup-nuit" : page === "tournoi" ? "rafale" : page, enCours = null, partie = null, telePresente = false, ici = false, bas = false, muet = false, chacun = false, prete = false, geste = 0, attente = 0, dernierSon = 0, plus = [];
  function relire() { try { var l = JSON.parse(localStorage.getItem(CLE)); if (l) choix = { musique: l.musique !== false, bruits: l.bruits !== false, fort: l.fort !== false, vm: niveau(l.vm), vb: niveau(l.vb), menu: BOUCLES["menu-" + l.menu] ? l.menu : MENUS[0][0] }; } catch (e) { /* mémoire fermée : tout est allumé */ } }
  relire();
  function piste(nom) { return nom === "menu" ? "menu-" + choix.menu : nom; }

  // Jeu ouvert depuis le menu : la page du dessous prête son moteur, déjà réveillé. L'iPhone le refuserait à une page neuve.
  var haute = null; try { if (window.top !== window && window.top.Sons && window.top.Sons.preter) haute = window.top; } catch (e) { haute = null; }
  function hote() { return haute; }
  function contexte() { var C = window.AudioContext || window.webkitAudioContext; return ouvert || (C ? ouvert = new C() : null); }

  /* ---------- Le moteur ---------- */
  // Le volume choisi, de 0 à 1 : « vm » la musique, « vb » les bruitages. À zéro, c'est coupé.
  function volume(cle, v) { var quoi = cle === "vm" ? "musique" : "bruits"; if (v === undefined) return choix[quoi] ? choix[cle] : 0; choix[quoi] = v > 0; if (v > 0) choix[cle] = niveau(v); garder(); }
  function niveau(v) { return v >= 0 && v <= 1 ? +v : 1; }
  // Depuis iOS 17, une page peut demander à être entendue même quand l'iPhone est en silencieux. Pas dans les jeux où un bruit trahirait quelqu'un.
  function session() { try { var a = (haute || window).navigator.audioSession; if (a) a.type = choix.fort && (choix.musique || choix.bruits) && !DISCRETS[page] ? "playback" : "auto"; } catch (e) { rien(); } }
  var DISCRETS = { "fugitif": 1, "tueur": 1, "mission-secrete": 1 };
  var ouvert = null;
  function ouvrir() {
    if (ctx) return ctx; session();
    try {
      ctx = haute ? haute.Sons.preter() : contexte(); if (!ctx) return null; graves = ctx.createDynamicsCompressor(); graves.threshold.value = -10; graves.connect(ctx.destination);
      setTimeout(dire, 0); sortieM = ctx.createGain(); sortieB = ctx.createGain(); sortieM.connect(graves); sortieB.connect(graves); regler(0);
      ctx.addEventListener ? ctx.addEventListener("statechange", change) : ctx.onstatechange = change;
    } catch (e) { ctx = null; }
    return ctx;
  }
  var suivis = [], dite = null;
  function change() { if (marche()) { indice(false); suivre(); } dire(); }
  // Sons.suivi(fn) : fn(vrai ou faux) à chaque fois que l'appareil peut ou ne peut plus jouer un son. La TV le dit ainsi aux téléphones.
  function suivi(fn) { suivis.push(fn); fn(marche()); }
  function dire() { var m = marche(), i; if (m === dite) return; dite = m; for (i = 0; i < suivis.length; i++) suivis[i](m); }
  function marche() { return !!ctx && ctx.state === "running"; }
  function glisser(g, v, t) { var h = ctx.currentTime; try { g.cancelScheduledValues(h); g.setValueAtTime(g.value, h); g.linearRampToValueAtTime(v, h + Math.max(.02, t)); } catch (e) { g.value = v; } }
  function regler(t) { if (!ctx) return; glisser(sortieM.gain, VOLUME.musique * choix.vm * (bas ? .22 : 1), t); glisser(sortieB.gain, choix.bruits ? VOLUME.bruits * choix.vb * (bas ? .4 : 1) : 0, t); }

  // Les fichiers sont gardés sur l'appareil après la première écoute.
  function lire(url, fn) {
    function requete(garde) {
      var x = new XMLHttpRequest(); x.open("GET", url); x.responseType = "arraybuffer";
      x.onload = function () { var d = x.status === 200 ? x.response : null; if (d && garde) try { garde.put(url, new Response(d.slice(0), { headers: { "content-type": "audio/mpeg" } }))["catch"](rien); } catch (e) { rien(); } fn(d); };
      x.onerror = function () { fn(null); }; x.send();
    }
    if (!window.caches || !window.Response || !window.Promise) return requete(null);
    try {
      caches["delete"]("sons-longduzeub-1"); // les premiers bruitages, remplacés le 27/12
      caches.open(RESERVE).then(function (c) { return c.match(url).then(function (r) { if (!r) return requete(c); return r.arrayBuffer().then(fn); }); })["catch"](function () { requete(null); });
    } catch (e) { requete(null); }
  }
  function rien() {}
  function charger(chemin, fn) {
    if (sons[chemin]) return fn && fn(sons[chemin]); if (enRoute[chemin]) { if (fn) enRoute[chemin].push(fn); return; }
    var l = enRoute[chemin] = fn ? [fn] : [];
    function fini(b) { delete enRoute[chemin]; if (b) sons[chemin] = b; for (var i = 0; i < l.length; i++) l[i](b || null); }
    lire(racine + chemin + ".mp3", function (d) { if (!d || !ctx) return fini(null); try { var p = ctx.decodeAudioData(d, fini, function () { fini(null); }); if (p && p["catch"]) p["catch"](rien); } catch (e) { fini(null); } });
  }

  /* ---------- Bruitages ---------- */
  function lancer(b, o) {
    if (!marche() || voix > 14) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; if (o.vitesse) s.playbackRate.value = o.vitesse; g.gain.value = o.volume || 1;
    s.connect(g); g.connect(sortieB); voix++; s.onended = function () { voix--; try { g.disconnect(); } catch (e) { rien(); } }; s.start(ctx.currentTime + (o.dans || 0));
  }
  // Les bruits répétés souvent changent un peu de hauteur à chaque fois. Les bonnes réponses d'affilée montent d'un ton, jusqu'à la première erreur.
  var VARIES = { "carte": 1, "tir": 1, "impact": 1, "brique": 1, "envoye": 1, "pop": 1, "crayon": 1, "clic": 1 }, serie = 0, serieT = 0;
  // Android vibre avec les moments forts (l'iPhone ne le permet pas à une page web). Les jeux qui vibrent déjà eux-mêmes gardent leurs réglages.
  var VIBRE = { "victoire": [60, 60, 60, 60, 160], "defaite": 220, "gong": 90, "alerte": [90, 70, 90], "loup": 140, "lame": [40, 40, 160], "nouvelle": 60 }, VIBRENT = { "tanks": 1, "rafale": 1, "course": 1, "dessin": 1 };
  function vibrer(nom, o) { if (!VIBRE[nom] || VIBRENT[page] || ecranTV || muet && !o.force || document.hidden || !geste || !navigator.vibrate) return; try { navigator.vibrate(VIBRE[nom]); } catch (e) { rien(); } }
  function nuance(nom, o, t) {
    var v = o.vitesse || 1; if (nom === "faux") serie = 0; else if (nom === "bon") { if (t - serieT > 90000) serie = 0; serieT = t; v *= Math.pow(2, Math.min(serie++, 6) / 6); } else if (VARIES[nom]) v *= .94 + Math.random() * .12;
    return v === 1 ? o : { volume: o.volume, dans: o.dans, vitesse: v };
  }
  // Une révélation s'entend mieux si la musique s'efface juste autour.
  var creux = 0;
  function effacer() { if (!ctx || bas || creux) return; glisser(sortieM.gain, VOLUME.musique * choix.vm * .12, .05); creux = setTimeout(function () { creux = 0; regler(1.2); }, 1700); }
  // options : { volume, vitesse, dans (secondes), force }
  function jouer(nom, o) {
    var t = +new Date(), c = "bruits/" + nom; o = o || {}; if (nom && !(derniers[nom] && t - derniers[nom] < 45)) vibrer(nom, o); if (!nom || muet && !o.force || !choix.bruits || !marche() || document.hidden || derniers[nom] && t - derniers[nom] < 45) return;
    derniers[nom] = dernierSon = t; if (nom === "revele") effacer(); o = nuance(nom, o, t); charger(c, function (b) { if (b && +new Date() - t < 300) lancer(b, o); });
  }
  var prevus = [];
  function prevoir(noms) { prevus = prevus.concat(noms.split(" ")); if (prete && choix.bruits) suite(noms.split(" ")); }
  function suite(l) { var n = 0; function suivant() { if (n < l.length) charger("bruits/" + l[n++], suivant); } suivant(); }
  function commun(nom, o) { if (!telePresente || ecranTV) jouer(nom, o); }
  function scene(cle, nom, o) { var d = String(cle).split("|")[0]; if (scenes[d] === cle) return false; scenes[d] = cle; if (nom) commun(nom, o); return true; }
  function decompte(cle, n) { if (n > 0 && n <= 10) scene("decompte|" + cle + "|" + n, "urgent", { volume: n <= 3 ? 1 : .6, vitesse: n <= 3 ? 1.15 : 1 }); }

  function fin(cle, gagne) { if (scenes.fin === cle) return; scenes.fin = cle; if (gagne !== undefined) jouer(gagne ? "victoire" : "defaite"); if (gagne !== false) commun("applaudir", { volume: .55, dans: gagne ? .9 : 0 }); }
  function silence(oui) { muet = !!oui; }

  /* ---------- Musique ---------- */
  function porteur() { return ici || chacun || ecranTV || !telePresente && (!partie || partie.fini || partie.estHote); }
  function suivre() {
    var nom = choix.musique && porteur() ? piste(voulue) : null; if (!marche() || !prete) return;
    if (enCours && enCours.nom !== nom) {
      var v = enCours; enCours = null; eteindre(v);
      setTimeout(function () { try { v.g.disconnect(); } catch (e) { rien(); } if (!enCours || enCours.nom !== v.nom) delete sons["musique/" + v.nom]; }, 1200); // une boucle ouverte pèse dix mégaoctets
    }
    if (!nom || enCours || !BOUCLES[nom]) return;
    var r = haute && haute.Sons.ceder(nom); if (r === false) { setTimeout(suivre, 80); return; } if (r) { enCours = { nom: nom, g: r.g, s: r.s }; r.g.disconnect(); r.g.connect(sortieM); return; }
    var m = enCours = { nom: nom, g: ctx.createGain(), s: null }; m.g.gain.value = 0; m.g.connect(sortieM);
    if (avance && avance !== nom) delete sons["musique/" + avance]; avance = "";
    charger("musique/" + nom, function (b) {
      if (enCours !== m) return; if (!b) { enCours = null; return; }
      var s = m.s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = BORD; s.loopEnd = Math.min(b.duration, BORD + BOUCLES[nom]); s.connect(m.g); s.start(0, BORD); glisser(m.g.gain, 1, premiere ? .4 : 1.5); premiere = false;
    });
  }
  // Avant le premier toucher : la musique attend déjà, prête à jouer. À l'ouverture elle monte vite, sinon en douceur.
  var avance = "", premiere = true;
  function avancer() { var nom = choix.musique && porteur() ? piste(voulue) : null; if (haute || marche() || !ctx || !BOUCLES[nom] || avance === nom) return; if (avance) delete sons["musique/" + avance]; avance = nom; charger("musique/" + nom); }
  function eteindre(v) { glisser(v.g.gain, 0, .6); if (v.s) try { v.s.stop(ctx.currentTime + .7); } catch (e) { rien(); } }
  var DOSSIERS = { "loup-garou": "loup-nuit", "tournoi": "rafale" };
  function entrer(dossier) {
    var d = dossier.replace(/\/.*$/, ""), n = DOSSIERS[d] || d; if (haute) return haute.Sons.entrer(dossier); if (!choix.musique) return reveiller();
    voulue = BOUCLES[piste(n)] ? n : null; prete = true; reveiller(); suivre(); abandon(12000);
  }
  // Entre deux pages, la musique reste chez l'hôte. Si personne ne la reprend, elle s'éteint.
  var garde = 0;
  function abandon(ms) { clearTimeout(garde); garde = setTimeout(function () { voulue = null; suivre(); }, ms); }
  function ceder(nom) {
    var m = enCours; if (m && m.nom === nom && !m.s) return false; // encore en chargement
    clearTimeout(garde); if (m && m.nom === nom) { enCours = null; voulue = null; return m; }
    voulue = null; suivre(); return null;
  }
  function deposer(nom, g, s) {
    if (!ouvrir()) return; g.disconnect(); g.connect(sortieM); var m = { nom: nom, g: g, s: s };
    if (enCours || voulue && piste(voulue) !== nom) return eteindre(m); enCours = m; voulue = nom; abandon(2500);
  }
  if (haute) window.addEventListener("pagehide", function () {
    if (!ctx) return; if (ctx.removeEventListener) ctx.removeEventListener("statechange", change);
    try { if (enCours && enCours.s) haute.Sons.deposer(enCours.nom, enCours.g, enCours.s); } catch (e) { rien(); } enCours = null; prete = false;
  });
  // Le menu et le jeu ouvert dans son cadre partagent les réglages : ce qui change dans l'un change dans l'autre.
  window.addEventListener("storage", function (e) { if (e.key !== CLE) return; relire(); dessinerBoutons(); regler(.1); suivre(); });
  function musique(nom) { if (voulue === nom) return; voulue = nom; suivre(); }

  /* ---------- Réveil : iPhone et les TV n'ouvrent le son que pendant un geste ---------- */
  function reveiller() {
    if (!choix.musique && !choix.bruits || document.hidden) return; if (!ouvrir() || marche()) return;
    try { var p = ctx.resume(), s = ctx.createBufferSource(); if (p && p["catch"]) p["catch"](rien); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { rien(); }
  }
  // Mode bots : la TV simulée et le téléphone sont deux cadres d'une même page, un geste dans l'un réveille l'autre.
  function reveillerTous() { var i, f; reveiller(); if (window.top === window) return; try { for (i = 0; i < parent.frames.length; i++) { f = parent.frames[i]; if (f !== window && f.Sons) f.Sons.reveiller(); } } catch (e) { rien(); } }
  function toucher(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null; if (a && !marche() && a.getAttribute("href").charAt(0) !== "#") return; // on change de page : ne rien retarder (les cases du menu appellent entrer)
    geste = 1; reveillerTous(); if (!prete) preparer(true);
  }
  function appui(e) {
    var b = e.target && e.target.closest ? e.target.closest("button,[role=button],.case,label.btn,#retour") : null, t = +new Date(); if (!b || !marche() || b.getAttribute("data-muet") !== null) return;
    setTimeout(function () { if (dernierSon < t) jouer(/retour|quitter|fermer/i.test((b.id || "") + (b.getAttribute("aria-label") || "")) ? "retour" : "clic", { volume: .5 }); }, 0); // le jeu a déjà joué un bruit : pas de clic en plus
  }
  var gestes = ["touchend", "pointerup", "mousedown", "click", "keydown"], i, passif = { capture: true, passive: true };
  for (i = 0; i < gestes.length; i++) try { window.addEventListener(gestes[i], toucher, passif); } catch (e) { window.addEventListener(gestes[i], toucher, true); }
  window.addEventListener("click", appui, true);
  if (!haute) document.addEventListener("visibilitychange", function () { if (!ctx) return; // un cadre qui change de page se croit caché : seul l'hôte met en pause
    try { var p = document.hidden ? ctx.suspend() : ctx.resume(); if (p && p["catch"]) p["catch"](rien); } catch (e) { rien(); } });
  window.addEventListener("pageshow", function (e) { if (e.persisted && ctx && geste) reveiller(); });

  // Une fois la page affichée et calme : les petits bruitages d'abord, un par un, puis la musique.
  function preparer(vite) {
    clearTimeout(attente); attente = setTimeout(function () {
      if (!choix.musique && !choix.bruits || prete) return; if (!ouvrir()) return; prete = true; if (!marche()) reveiller(); avancer();
      var l = (DE_BASE + " " + (BRUITS[page] || "")).split(" "), n = 0; function suivant() { if (n === l.length) return; charger("bruits/" + l[n++], suivant); }
      suivre(); if (choix.bruits) { suivant(); suivant(); if (prevus.length) suite(prevus); }
      if (ecranTV) setTimeout(function () { if (!marche()) indice(true); }, 1500);
    }, vite === true ? 0 : haute ? 60 : 300); // dans un cadre, le son est déjà autorisé : la musique part tout de suite
  }
  if (document.readyState === "complete") preparer(); else window.addEventListener("load", preparer);

  /* ---------- Réglages ---------- */
  function fait(nom, classe, texte) { var e = document.createElement(nom); if (classe) e.className = classe; if (nom === "button") e.type = "button"; if (texte) e.appendChild(document.createTextNode(texte)); return e; }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(choix)); } catch (e) { rien(); } dessinerBoutons(); session(); regler(.1); reveiller(); if (!prete) preparer(); suivre(); }
  var boutons = [], HAUT = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/>', ONDES = '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', CROIX = '<path d="m16 9.500 5 5M21 9.500l-5 5"/>';
  function dessinerBoutons() { for (var i = 0; i < boutons.length; i++) boutons[i].innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HAUT + (choix.musique || choix.bruits ? ONDES : CROIX) + "</svg>"; }
  function bouton() {
    var b = fait("button", "son"), i; for (i = boutons.length - 1; i >= 0; i--) if (boutons[i].vu && !document.documentElement.contains(boutons[i])) boutons.splice(i, 1); else boutons[i].vu = true;
    b.setAttribute("aria-label", "Musique et bruitages"); b.onclick = reglages; boutons.push(b); dessinerBoutons(); return b;
  }
  function poser(entete) { if (entete && entete.children.length < 3 && !entete.querySelector(".son")) entete.appendChild(bouton()); return entete; }
  // Un jeu peut ajouter son interrupteur : { nom, lire(), changer(oui) }.
  function reglage(r) { plus.push(r); }
  function style() {
    if (style.fait) return; style.fait = true; var s = fait("style"); s.appendChild(document.createTextNode(
      ".sons-feuille{position:fixed;top:0;right:0;bottom:0;left:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:99;background:rgba(8,8,10,.6);color:#fff}" +
      ".sons-feuille>div{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#1f1f25;font:400 16px/1.4 'Host Grotesk',system-ui,sans-serif}" +
      ".sons-feuille h2{margin:0 0 12px;font-size:22px;font-weight:600;text-align:center}.sons-feuille p{margin:12px 4px 16px;color:#b9b9c2;font-size:15px}.sons-feuille p a{color:inherit}" +
      ".sons-choix{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:56px;margin-top:8px;padding:8px 16px;border:0;border-radius:18px;background:#3b3b45;color:#fff;font:600 17px 'Host Grotesk',system-ui,sans-serif;text-align:left;cursor:pointer}" +
      ".sons-choix i{position:relative;flex:none;width:52px;height:32px;border-radius:16px;background:#0f0f12;transition:background .15s}.sons-choix i:after{content:'';position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.sons-choix[aria-checked=true] i{background:#fff}.sons-choix[aria-checked=true] i:after{background:#1f1f25;transform:translateX(20px)}" +
      ".sons-niveau{display:block;width:calc(100% - 32px);height:36px;margin:2px 16px 6px;-webkit-appearance:auto;appearance:auto;accent-color:#fff;touch-action:pan-y}" +
      ".sons-pistes{margin-top:8px;padding:12px 16px 16px;border-radius:18px;background:#3b3b45}.sons-pistes b{display:block;margin-bottom:10px;font-size:17px;font-weight:600}.sons-pistes div{display:flex}" +
      ".sons-pistes button{flex:1;min-height:48px;margin-right:8px;border:0;border-radius:24px;background:#0f0f12;color:#fff;font:600 16px 'Host Grotesk',system-ui,sans-serif;cursor:pointer}.sons-pistes button:last-child{margin-right:0}.sons-pistes [aria-checked=true]{background:#fff;color:#111}" +
      ".sons-fin{display:block;width:100%;min-height:52px;border:0;border-radius:26px;background:#fff;color:#111;font:600 17px 'Host Grotesk',system-ui,sans-serif;cursor:pointer}" +
      ".sons-indice{position:fixed;left:50%;bottom:3%;z-index:98;padding:.5em 1.1em;border:0;border-radius:2em;background:rgba(20,20,24,.88);color:#fff;font:600 22px 'Host Grotesk',Arial,sans-serif;-webkit-transform:translateX(-50%);transform:translateX(-50%);cursor:pointer}")); document.head.appendChild(s);
  }
  function reglages() {
    style(); var f = fait(window.HTMLDialogElement ? "dialog" : "div", "sons-feuille"), d = fait("div"), ok = fait("button", "sons-fin", "Fermer"), mot = fait("p"), voirs = [], i;
    function ligne(nom, lireChoix, changer, cle) { var b = fait("button", "sons-choix", nom); b.setAttribute("role", "switch"); b.appendChild(fait("i")); function voir() { b.setAttribute("aria-checked", String(!!lireChoix())); if (cle) g.style.display = lireChoix() ? "" : "none"; }
      if (cle) { var g = fait("input", "sons-niveau"); g.type = "range"; g.min = .1; g.max = 1; g.step = .05; g.value = choix[cle]; g.setAttribute("aria-label", "Volume, " + nom); g.oninput = function () { choix[cle] = niveau(g.value); regler(.05); }; g.onchange = function () { garder(); if (cle === "vb") jouer("pop"); }; } b.onclick = function () { changer(!lireChoix()); voir(); expliquer(); }; voirs.push(voir); voir(); d.appendChild(b); if (cle) d.appendChild(g); }
    // Choisir une musique du menu la fait entendre tout de suite, même si la musique était coupée.
    function pistes() {
      var b = fait("div", "sons-pistes"), r = fait("div"), l = [], i; b.appendChild(fait("b", "", "Musique du menu")); r.setAttribute("role", "radiogroup"); r.setAttribute("aria-label", "Musique du menu");
      function voir() { for (var i = 0; i < l.length; i++) l[i].setAttribute("aria-checked", String(choix.menu === MENUS[i][0])); }
      function une(m) { var c = fait("button", "", m[1]); c.type = "button"; c.setAttribute("role", "radio"); c.onclick = function () { choix.menu = m[0]; choix.musique = true; garder(); voir(); for (var i = 0; i < voirs.length; i++) voirs[i](); }; l.push(c); r.appendChild(c); }
      for (i = 0; i < MENUS.length; i++) une(MENUS[i]); voir(); b.appendChild(r); d.appendChild(b);
    }
    // Le volume de la TV, réglé d'ici : une TV n'a souvent ni souris ni clavier. L'hôte peut aussi la libérer (voir ../tele/menu.js).
    function laTV() {
      var b = fait("div", "sons-pistes"), r = fait("div"); b.appendChild(fait("b", "", "Volume de la TV")); d.appendChild(b); b.appendChild(r);
      function une(t, x) { var c = fait("button", "", t); c.type = "button"; c.onclick = function () { liaison.envoyer("tv", "_regler", x); if (x.quitter) fermer(); }; r.appendChild(c); }
      une("Moins fort", { pas: -1 }); une("Plus fort", { pas: 1 }); if (partie.estHote) { r = fait("div"); r.style.marginTop = "8px"; b.appendChild(r); une("Quitter la partie sur la TV", { quitter: 1 }); }
    }
    // Pendant une partie, la musique sort d'un seul appareil ; l'interrupteur la demande sur celui-ci aussi.
    function expliquer() { mot.innerHTML = (telePresente && !ici ? "La musique sort de la TV. " : partie && !partie.fini && !partie.estHote && !ici ? "La musique sort du téléphone de l'hôte. " : "") + (navigator.audioSession && !DISCRETS[page] ? "Rien ne s'entend ? Monte le volume du téléphone. " : "Rien ne s'entend ? Enlève le mode silencieux de ton téléphone et monte le volume. ") + "<a href=\"" + racine + 'credits.html">Auteurs des sons</a>'; }
    function fermer() { if (f.parentNode) f.parentNode.removeChild(f); }
    d.appendChild(fait("h2", "", "Le son"));
    ligne("Musique", function () { return choix.musique && porteur(); }, function (oui) { if (oui) { choix.musique = true; if (!porteur()) ici = true; } else if (ici && partie) ici = false; else choix.musique = false; garder(); }, "vm");
    if (page === "menu") pistes();
    ligne("Bruitages", function () { return choix.bruits; }, function (oui) { choix.bruits = oui; garder(); }, "vb");
    if (navigator.audioSession && !DISCRETS[page]) ligne("Même en mode silencieux", function () { return choix.fort; }, function (oui) { choix.fort = oui; garder(); });
    if (partie && !partie.fini && liaison && liaison.lienTV !== "absente") laTV();
    for (i = 0; i < plus.length; i++) ligne(plus[i].nom, plus[i].lire, plus[i].changer);
    expliquer(); d.appendChild(mot); d.appendChild(ok); f.appendChild(d); document.body.appendChild(f); ok.onclick = fermer; f.onclick = function (e) { if (e.target === f) fermer(); }; f.addEventListener("close", fermer);
    if (f.showModal) f.showModal();
  }
  // Sur la TV : un petit rappel tant que le navigateur bloque le son.
  function indice(oui) {
    var e = document.getElementById("sons-indice"); if (!oui) { if (e) e.parentNode.removeChild(e); return; } if (e || !choix.musique && !choix.bruits || page === "tv" || window.top !== window && !haute) return; // la page du code a son propre bouton
    style(); e = fait("div", "sons-indice", "Appuie sur OK pour avoir le son"); e.id = "sons-indice"; document.body.appendChild(e); setTimeout(function () { indice(false); }, 20000);
  }

  /* ---------- Qui joue la musique ---------- */
  var liaison = null;
  function salon(s) {
    if (partie === s) return; partie = s; liaison = null; ici = chacun = muet = telePresente = false; suivre(); if (!s) return;
    function voir() { if (partie === s) suivre(); }
    s.ecouter("hote", voir); s.ecouter("fin", voir);
    if (typeof Tele !== "undefined" && page !== "braquage") { var L = liaison = Tele.lier(s); L.quand("tv", function () { if (partie === s) tv(L.lienTV !== "absente" && L.sonTV !== false); }); /* une TV muette laisse le son aux téléphones */ }
  }
  function partout(oui) { chacun = !!oui; suivre(); }
  function possible() { return !!(window.AudioContext || window.webkitAudioContext) && (choix.musique || choix.bruits); }
  function tv(oui) { if (telePresente === !!oui) return; telePresente = !!oui; suivre(); }
  function baisser(oui) { oui = !!oui; if (bas === oui) return; bas = oui; regler(oui ? .15 : .8); }

  var entetes = document.querySelectorAll ? document.querySelectorAll("header.haut") : []; for (i = 0; i < entetes.length; i++) poser(entetes[i]);
  return { jouer: jouer, volume: volume, commun: commun, scene: scene, prevoir: prevoir, decompte: decompte, fin: fin, silence: silence, partout: partout, musique: musique, baisser: baisser, salon: salon, tv: tv, bouton: bouton, poser: poser, reglage: reglage, reglages: reglages, reveiller: reveiller, suivi: suivi, possible: possible, entrer: entrer, hote: hote, preter: contexte, ceder: ceder, deposer: deposer,
    etat: function () { return { marche: marche(), musique: enCours && enCours.s ? enCours.nom : null, voulue: voulue, porteur: porteur(), charges: Object.keys(sons).length }; } };
})();
