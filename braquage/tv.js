// L'écran TV du « Braquage ». Il regarde seulement la partie : il ne compte pas comme un joueur et n'envoie rien.
// Écrit en vieux JavaScript (ES5), sans la bibliothèque Firebase, pour marcher sur le plus de TV possible :
// il demande l'état public du salon toutes les 1,5 seconde avec de simples requêtes (une lecture Firestore à chaque fois).
(function () {
  "use strict";
  var LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", CLE = "longduzeub.braquage.tv", ESSAI = /[?&]essai=1/.test(location.search) && !!parent.essaiEtat, /* partie avec des bots, voir commun/essai.js */ L = 1600, H = 900;
  function $(id) { return document.getElementById(id); }
  function lire(k) { try { return localStorage.getItem(CLE + k); } catch (e) { return null; } }
  function garder(k, v) { try { if (v === null) localStorage.removeItem(CLE + k); else localStorage.setItem(CLE + k, v); } catch (e) {} }

  /* ---------- Accès à la partie ---------- */
  var F = typeof FIREBASE === "undefined" ? null : FIREBASE, emu = F && F.emulateur, jeton = null, decalage = 0;
  var AUTH = (emu ? "http://127.0.0.1:9099/" : "https://") + "identitytoolkit.googleapis.com/v1/accounts:signUp?key=";
  var RENOUVELER = (emu ? "http://127.0.0.1:9099/" : "https://") + "securetoken.googleapis.com/v1/token?key=";
  var BASE = F ? "projects/" + F.projectId + "/databases/(default)/documents" : "", STORE = (emu ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com") + "/v1/" + BASE + ":batchGet";
  function envoyer(url, corps, forme, fn) {
    var x = new XMLHttpRequest(), fini = false; function fin(s) { if (fini) return; fini = true; var d = null; try { d = JSON.parse(x.responseText); } catch (e) {} fn(s, d); }
    x.open("POST", url, true); x.timeout = 12000; x.setRequestHeader("Content-Type", forme ? "application/x-www-form-urlencoded" : "application/json"); if (jeton && url === STORE) x.setRequestHeader("Authorization", "Bearer " + jeton);
    x.onload = function () { fin(x.status); }; x.onerror = x.ontimeout = function () { fin(0); }; x.send(forme ? corps : JSON.stringify(corps));
  }
  // La TV garde sa connexion anonyme d'une fois sur l'autre.
  function connecter(fn) {
    if (jeton) return fn(200);
    var r = lire(".jeton");
    function nouveau() { envoyer(AUTH + F.apiKey, { returnSecureToken: true }, false, function (s, d) { if (s === 200 && d) { jeton = d.idToken; garder(".jeton", d.refreshToken); } fn(s); }); }
    if (!r) return nouveau();
    envoyer(RENOUVELER + F.apiKey, "grant_type=refresh_token&refresh_token=" + encodeURIComponent(r), true, function (s, d) { if (s === 200 && d && d.id_token) { jeton = d.id_token; fn(200); } else if (s >= 400 && s < 500) { garder(".jeton", null); nouveau(); } else fn(s || 0); });
  }
  function demander(code, fn) {
    if (ESSAI) { var p = parent.essaiEtat(); return setTimeout(function () { fn(200, p ? { jeu: { stringValue: "braquage" }, phase: { stringValue: p.phase }, etat: { stringValue: p.etat } } : { jeu: { stringValue: "braquage" }, phase: { stringValue: "attente" }, etat: { stringValue: "{}" } }); }, 0); }
    connecter(function (s) {
      if (s !== 200) return fn(s, null);
      var t0 = +new Date();
      envoyer(STORE, { documents: [BASE + "/salons/" + code], mask: { fieldPaths: ["jeu", "phase", "etat", "expire"] } }, false, function (st, d) {
        if (st === 401) jeton = null;
        if (st !== 200 || !d || !d[0]) return fn(st === 200 ? 0 : st, null);
        var t1 = +new Date(), h = Date.parse(String(d[0].readTime).replace(/(\.\d{3})\d+/, "$1")); if (h && t1 - t0 < 3000) decalage = h - (t0 + t1) / 2;
        fn(200, d[0].found ? d[0].found.fields : false);
      });
    });
  }

  /* ---------- Saisie du code, à la télécommande, à la souris, au doigt ou au clavier ---------- */
  var code = "", actif = null, minuterie = null, rates = 0, touches = [], dernierTexte = "", etat = null, phase = "", vuBravo = null, vuFlash = null, vuBonus = null, alerteFin = 0, cache = "", photo = "";
  function montrerCode() { var s = "", i; for (i = 0; i < 6; i++) s += '<span class="' + (i === code.length ? "ici" : "") + '">' + (code.charAt(i) || "&nbsp;") + "</span>"; $("code").innerHTML = s; }
  function mot(t) { $("mot").innerHTML = Decor.propre(t); }
  function taper(c) { if (code.length >= 6) return; code += c; montrerCode(); if (code.length === 6) suivre(code); }
  function effacer() { code = code.slice(0, -1); montrerCode(); }
  function touche(t, fn, classe) { var b = document.createElement("button"); b.type = "button"; b.className = classe || ""; b.appendChild(document.createTextNode(t)); b.onclick = fn; $("touches").appendChild(b); touches.push(b); }
  function clavier() { var i; function lettre(c) { return function () { taper(c); }; } for (i = 0; i < LETTRES.length; i++) touche(LETTRES.charAt(i), lettre(LETTRES.charAt(i))); touche("Effacer", effacer, "large"); touche("Valider", function () { if (code.length === 6) suivre(code); }, "large"); }
  // Les flèches de la télécommande vont à la touche la plus proche dans la direction demandée.
  function bouger(dx, dy) {
    var a = document.activeElement, i, r, m, mieux = null, score = 1e9, b, c, px, py, d;
    if (touches.indexOf(a) < 0) { touches[0].focus(); return; } r = a.getBoundingClientRect(); px = (r.left + r.right) / 2; py = (r.top + r.bottom) / 2;
    for (i = 0; i < touches.length; i++) { b = touches[i]; if (b === a) continue; m = b.getBoundingClientRect(); c = (m.left + m.right) / 2 - px; d = (m.top + m.bottom) / 2 - py; if (dx ? c * dx <= 4 || Math.abs(d) > 9 : d * dy <= 4) continue; c = dx ? Math.abs(c) : Math.abs(d) * 4 + Math.abs(c); if (c < score) { score = c; mieux = b; } }
    if (mieux) mieux.focus();
  }
  document.onkeydown = function (e) {
    e = e || window.event; var k = e.keyCode, c = e.key && e.key.length === 1 ? e.key.toUpperCase() : "";
    if (actif) { if (k === 27 || k === 461 || k === 10009) { quitter("Entre le code affiché sur les téléphones"); e.preventDefault(); } return; }
    if (k >= 37 && k <= 40) { bouger(k === 37 ? -1 : k === 39 ? 1 : 0, k === 38 ? -1 : k === 40 ? 1 : 0); e.preventDefault(); }
    else if (k === 8) { effacer(); e.preventDefault(); } else if (c && LETTRES.indexOf(c) >= 0 && !e.ctrlKey && !e.metaKey) taper(c);
  };
  function quitter(message) { actif = null; clearTimeout(minuterie); etat = null; Sons.musique(null); cache = dernierTexte = ""; garder(".code", null); $("ecran").style.display = $("alerte").style.display = "none"; $("entree").style.display = "block"; code = ""; montrerCode(); mot(message); if (touches[0]) touches[0].focus(); }

  /* ---------- Suivi ---------- */
  function suivre(c) { if (actif) return; if (!F) return mot("Le jeu en ligne n'est pas activé."); actif = c; rates = 0; vuBravo = vuFlash = vuBonus = null; mot("Connexion…"); tour(); }
  function tour() {
    var c = actif; clearTimeout(minuterie);
    demander(c, function (s, f) {
      if (actif !== c) return;
      if (f === false || f && f.expire && Date.parse(f.expire.timestampValue) < +new Date() + decalage) return quitter(etat ? "La partie est fermée. Entre un nouveau code pour rejouer" : "Aucune partie avec ce code. Vérifie-le sur un téléphone");
      if (f && f.jeu.stringValue !== "braquage") { garder(".code", null); actif = null; location.replace("../tv/?code=" + c); return; };
      if (!f) { rates++; if (!etat && rates >= 3) return quitter(s === 429 ? "La limite gratuite du jour est atteinte" : s === 403 ? "L'accès est refusé pour le moment" : "Pas de connexion. Vérifie le Wi-Fi de la TV, puis recommence"); }
      else {
        rates = 0; if (!ESSAI) garder(".code", c); $("entree").style.display = "none"; $("ecran").style.display = "block";
        if (f.etat.stringValue !== dernierTexte || phase !== f.phase.stringValue || !etat) { dernierTexte = f.etat.stringValue; phase = f.phase.stringValue; try { etat = JSON.parse(dernierTexte) || {}; } catch (e) { etat = {}; } nouvelles(); }
      }
      dessiner(); minuterie = setTimeout(tour, rates ? Math.min(15000, 2000 * rates) : ESSAI ? 300 : phase === "jeu" && enCours() ? 1500 : 3000);
    });
  }
  function alerte(classe, t, petit) { var a = $("alerte"); a.className = classe; a.firstChild.innerHTML = Decor.propre(t).replace(/ ([!?:])/g, "&nbsp;$1") + (petit ? "<small>" + Decor.propre(petit) + "</small>" : ""); a.style.display = "block"; alerteFin = +new Date() + 2600; }
  Sons.musique(null); // la musique commence sur la TV quand les téléphones se taisent
  function sonner() {
    Sons.musique(ESSAI && etat.id ? "braquage" : null); /* en vrai, la musique sort du téléphone de l'hôte */ if (!etat.id) return; if (etat.phase === "fin") return Sons.fin(etat.id, !!etat.gagne);
    if (etat.phase === "jeu") Sons.scene("etape|" + etat.id + etat.etape, "coffre");
  }
  function nouvelles() {
    sonner();
    var b = etat.bravo ? etat.id + etat.bravo.n : "", f = etat.flash ? etat.id + etat.flash.n : "", o = etat.bonus ? etat.id + etat.bonus.n : "";
    if (vuBravo !== null) { if (b && b !== vuBravo) { Sons.jouer("bon"); alerte("bravo", etat.bravo.texte); } else if (f && f !== vuFlash && !etat.flash.cout) Sons.jouer("faux"), alerte("aide", etat.flash.texte, "L'équipe est couverte, rien de perdu"); else if (o && o !== vuBonus) Sons.jouer("bon"), alerte("bravo", etat.bonus.texte); else if (f && f !== vuFlash) Sons.jouer(etat.flash.cout === 45 ? "papier" : "faux"), alerte(etat.flash.cout === 45 ? "aide" : "", etat.flash.texte, "−" + etat.flash.cout + " secondes"); }
    vuBravo = b; vuFlash = f; vuBonus = o;
  }

  /* ---------- Affichage : une seule grande image de 1600 x 900 ---------- */
  function bloc(x, y, t, taille, max, plus) { var l = Decor.lignes(t, max), s = "", i; for (i = 0; i < l.length; i++) s += Decor.texte(x, y + i * taille * 1.15, l[i], taille, plus); return s; }
  var MIL = 'text-anchor="middle" fill="#fff" ';
  function dansCadre(s, x, y, l, h, coupe) { var e = Math.min(l / s.l, h / s.h); if (coupe) return '<svg x="' + (x + (l - s.l * e) / 2) + '" y="' + (y + (h - s.h * e) / 2) + '" width="' + s.l * e + '" height="' + s.h * e + '" viewBox="0 0 ' + s.l + " " + s.h + '">' + s.svg + "</svg>"; return Decor.place(x + (l - s.l * e) / 2, y + (h - s.h * e) / 2, e, s.svg); }
  function joueurs(y) { var g = etat.gens || [], n = g.length, pas = Math.min(380, 1480 / Math.max(1, n)), s = "", i, x; for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; s += Decor.rond(x, y, 44, 'fill="#1d5f9e"') + Decor.texte(x, y + 16, Decor.initiale(g[i].pseudo), 46, MIL + 'font-weight="700"') + Decor.texte(x, y + 88, g[i].pseudo, pas < 180 ? 24 : 32, MIL + 'font-weight="600"'); if (pas > 290) s += Decor.texte(x, y + 122, g[i].role, 25, 'text-anchor="middle" fill="#c2cddc"'); } return s; }
  function pseudo(id) { var g = etat.gens || [], i; for (i = 0; i < g.length; i++) if (g[i].id === id) return g[i].pseudo; return ""; }
  var ETOILE = "M0-44L13-14 45-12 20 9 29 41 0 23-29 41-20 9-45-12-13-14Z";
  function etoiles(n, x, y, e) { var s = "", i; for (i = 0; i < 3; i++) s += Decor.place(x + (i - 1) * 105 * e, y, e, '<path d="' + ETOILE + '" stroke-width="7" stroke-linejoin="round" ' + (i < n ? 'fill="#ffd97a" stroke="#ffd97a"' : 'fill="none" stroke="#fff" stroke-opacity=".5"') + "/>"); return s; }
  function reste() { return ((etat.phase === "vote" ? etat.voteFin : etat.fin) - (etat.pause || +new Date() + decalage)) / 1000; }
  function enCours() { return !!etat && (etat.phase === "jeu" || etat.phase === "route" || etat.phase === "vote"); }
  function cadran(t, a) { return Decor.rect(1240, 32, 310, 124, 24, 'fill="#040911" stroke="' + (t ? "#ff4a55" : a) + '" stroke-width="5"') + '<text id="chrono" x="1395" y="126" font-size="94" text-anchor="middle" font-weight="800" fill="' + (t ? "#ff6a73" : a) + '"></text>'; }
  function dessiner() {
    if (!etat) return; var u = Decor.univers(etat), info = u.etapes[etat.type] || [], s = "", r = 0, i, x, n, t, cle, p = etat.phase;
    if (phase !== "jeu" || !p) {
      cle = "attente"; s = '<image href="../commun/objets/braquage.png" xlink:href="../commun/objets/braquage.png" x="580" y="170" width="440" height="440"/>' + Decor.texte(800, 130, "Braquage", 110, MIL + 'font-weight="800"') + Decor.texte(800, 690, "L'écran est prêt", 60, MIL + 'font-weight="600"') + Decor.texte(800, 760, "La partie démarre quand l'hôte la lance", 42, 'text-anchor="middle" fill="#c2cddc"') + Decor.texte(800, 846, actif, 60, 'text-anchor="middle" fill="#fff" font-weight="700" letter-spacing="10"');
    } else if (p === "plan") {
      cle = "plan" + etat.id; s = Decor.fond(etat) + Decor.texte(800, 120, etat.lieu, 92, MIL + 'font-weight="800"') + Decor.texte(800, 190, "Votre cible : " + etat.butin, 46, 'text-anchor="middle" fill="#ffd97a"') + dansCadre(Decor.porte(false, false, etat), 450, 220, 700, 390) + joueurs(670) + Decor.texte(800, 850, Decor.minutes(etat.duree) + " avant " + u.menace, 40, 'text-anchor="middle" fill="#c2cddc"');
    } else if (p === "fin") {
      cle = "fin" + etat.id; s = Decor.fond(etat, !etat.gagne) + Decor.texte(800, 125, etat.gagne ? u.gagne : u.perdu, 96, MIL + 'font-weight="800"') + dansCadre(Decor.porte(etat.gagne, !etat.gagne, etat), 350, 160, 900, etat.gagne ? 330 : 430); if (etat.gagne) s += etoiles(etat.etoiles, 800, 550, 1);
      s += etat.gagne ? Decor.texte(800, 680, Decor.argent(etat.somme, u.monnaie), 84, 'text-anchor="middle" fill="#ffd97a" font-weight="800"') + Decor.texte(800, 750, "Vous repartez avec " + etat.butin, 40, MIL) + Decor.texte(800, 796, "Il restait " + Decor.minutes(etat.reste) + " au chrono", 34, MIL) : Decor.texte(800, 680, !etat.temps.length ? "Vous n'avez passé aucune étape" : "Vous avez passé " + etat.temps.length + " étape" + (etat.temps.length > 1 ? "s" : "") + " sur " + etat.etapes.length, 54, MIL + 'font-weight="600"');
      s += Decor.texte(800, 855, etat.traitre ? pseudo(etat.traitre) + (etat.gagne ? " était le traître" : " était le traître et gagne la partie") : etat.campagne != null ? "Campagne : casse " + (etat.campagne + 1) + " sur 9" : "L'hôte peut relancer une partie", 36, 'text-anchor="middle" fill="#c2cddc"');
    } else if (p === "route") {
      r = reste(); t = r < 60; cle = dernierTexte + t; s = Decor.fond(etat, t) + Decor.texte(60, 106, "Quel chemin ?", 80, 'fill="#fff" font-weight="800"') + Decor.texte(62, 164, "Votez sur vos téléphones", 40, 'fill="#c2cddc"') + cadran(t, u.accent);
      for (i = 0; i < 2; i++) { x = 420 + i * 760; n = 0; for (var q in etat.chemin.voix) if (etat.chemin.voix[q] === i) n++; s += Decor.rect(x - 350, 230, 700, 520, 40, 'fill="#0b1626" fill-opacity=".86"') + bloc(x, 330, u.route[i], 66, 20, MIL + 'font-weight="800"') + bloc(x, 480, u.etapes[etat.chemin.types[i]][0], 40, 30, MIL) + bloc(x, 580, i ? "Le chemin sûr" : "45 secondes gagnées, erreurs comptées double", 34, 30, 'text-anchor="middle" fill="#c2cddc"') + Decor.texte(x, 710, n + " voix", 48, 'text-anchor="middle" fill="' + u.accent + '" font-weight="700"'); }
    } else if (p === "vote") {
      r = reste(); cle = dernierTexte; s = Decor.fond(etat) + Decor.texte(800, 250, "Qui est le traître ?", 110, MIL + 'font-weight="800"') + '<text id="chrono" x="800" y="430" font-size="130" text-anchor="middle" font-weight="800" fill="' + u.accent + '"></text>' + Decor.texte(800, 520, "Parlez, puis votez en secret sur vos téléphones", 44, 'text-anchor="middle" fill="#c2cddc"') + joueurs(650);
    } else {
      r = reste(); t = r < 60; cle = dernierTexte + t;
      n = etat.etapes.length; s = Decor.fond(etat, t) + Decor.texte(60, 96, info[0], 70, 'fill="#fff" font-weight="800"') + Decor.texte(62, 152, etat.risque ? "Raccourci : les erreurs coûtent double" : info[1], 38, 'fill="' + (etat.risque ? "#ff9aa8" : "#c2cddc") + '"');
      s += cadran(t, u.accent); if (t) s += Decor.rect(8, 8, 1584, 884, 20, 'fill="none" stroke="#ff4a55" stroke-width="10" class="clignote"');
      s += dansCadre(Decor.scene(etat, {}), 200, 180, 1200, 555, etat.type === "coffre");
      if (etat.aide && etat.aide.length) s += Decor.rect(150, 742, 1300, 74, 20, 'fill="#4a3207"') + bloc(800, etat.aide[etat.aide.length - 1].length > 78 ? 773 : 789, etat.aide[etat.aide.length - 1], etat.aide[etat.aide.length - 1].length > 78 ? 27 : 32, 96, MIL);
      else if (etat.main) s += Decor.texte(800, 790, pseudo(etat.main) + " " + info[2], 44, 'text-anchor="middle" fill="#ffd97a" font-weight="600"');
      for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * 92; if (i) s += Decor.rect(x - 70, 851, 48, 8, 4, 'fill="' + (i <= etat.etape ? u.accent : "#263952") + '"'); s += Decor.rond(x, 855, i === etat.etape ? 26 : 19, 'fill="' + (i < etat.etape ? "url(#d-vert)" : i === etat.etape ? "url(#d-or)" : "#263952") + '"') + Decor.texte(x, i === etat.etape ? 866 : 864, i + 1, i === etat.etape ? 32 : 25, 'text-anchor="middle" font-weight="700" fill="' + (i === etat.etape ? "#3b1d00" : "#fff") + '"'); }
    }
    if (etat.pause && p !== "fin") { cle += "pause"; s = Decor.fond(etat) + Decor.texte(800, 470, "Pause", 190, MIL + 'font-weight="800"') + Decor.texte(800, 570, "L'hôte reprend sur son téléphone", 46, 'text-anchor="middle" fill="#c2cddc"'); }
    var ph = cle === "attente" ? "" : Decor.photo(etat); if (ph !== photo) { photo = ph; $("ecran").style.backgroundImage = ph ? 'url("' + ph + '")' : "none"; }
    if (cle !== cache) { cache = cle; $("ecran").innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + L + " " + H + '">' + Decor.defs() + s + "</svg>"; }
    if ($("chrono")) $("chrono").textContent = Decor.minutes(r);
  }
  setInterval(function () { if (actif && enCours()) { if (etat.phase !== "vote" && !etat.pause && (reste() < 60) !== (cache.slice(-4) === "true")) dessiner(); else if ($("chrono")) $("chrono").textContent = Decor.minutes(reste()); } if (alerteFin && +new Date() > alerteFin) { alerteFin = 0; $("alerte").style.display = "none"; } }, 250);
  function eveil() { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen")["catch"](function () {}); } catch (e) {} }
  document.addEventListener("visibilitychange", eveil); document.addEventListener("click", eveil); eveil();

  mot("Entre le code affiché sur les téléphones"); clavier(); montrerCode(); touches[0].focus();
  var m = /[?&]code=([A-Za-z2-9]{6})/.exec(location.search), c = m ? m[1].toUpperCase() : lire(".code");
  if (ESSAI) suivre("ESSAI");
  else if (c && /^[A-Z2-9]{6}$/.test(c)) { code = c; montrerCode(); suivre(c); }
})();
