// L'accueil de la TV : il montre un code et attend qu'un téléphone ouvre une partie avec ce code, puis passe sur l'écran du bon jeu.
// ES5 (voir ../tele/acces.js). La TV garde le même code toute la soirée.
(function () {
  "use strict";
  var LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", debut = +new Date(), minuterie = 0, rates = 0, touches = [], tape = "", saisie = false, dort = false;
  function $(id) { return document.getElementById(id); }
  function hasard() { var s = "", i, a; try { a = new Uint8Array(6); crypto.getRandomValues(a); } catch (e) { a = []; for (i = 0; i < 6; i++) a.push(Math.floor(Math.random() * 256)); } for (i = 0; i < 6; i++) s += LETTRES.charAt(a[i] % 32); return s; }
  function mot(t) { $("mot").textContent = t; }
  function ecran(jeu) { for (var i = 0; i < ECRANS.length; i++) if (ECRANS[i].jeu === jeu) return ECRANS[i].ecran; return ""; }
  var m = /[?&]code=([A-Za-z2-9]{6})/.exec(location.search), code = Acces.memo("mien");
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code || "")) { code = hasard(); Acces.memo("mien", code); }

  function montrer() {
    var s = "", i, q, n, d = "", x, y; for (i = 0; i < 6; i++) s += "<span>" + code.charAt(i) + "</span>"; $("code").innerHTML = s;
    q = qrcode(0, "M"); q.addData(location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, "") + "t.html?code=" + code); q.make(); n = q.getModuleCount();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
    $("carre").innerHTML = '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#131316" d="' + d + '"/></svg>';
  }
  // Cherche une partie. Vrai si l'écran d'un jeu s'ouvre.
  function essayer(c, fn) {
    Acces.lire(c, function (s, p) {
      if (p && p.ouverte && p.silence > 180000) return fn(s, "Plus aucun téléphone dans cette partie. Rouvrez l'app pour la reprendre, ou lancez-en une autre.");
      if (p && p.ouverte && ecran(p.jeu)) { Acces.memo("code", c); if (!Cadre.ouvrir(ecran(p.jeu) + "?code=" + c, p.jeu, c)) location.replace(ecran(p.jeu) + "?code=" + c); return; }
      fn(s, p && p.ouverte ? "Ce jeu se joue sur les téléphones. La TV reprendra au prochain jeu TV." : p === null ? (s === 429 ? "La limite gratuite du jour est atteinte. Elle revient demain matin." : s === 403 ? "L'accès est refusé pour le moment." : "Pas de connexion. Vérifie le Wi-Fi de la TV.") : "");
    });
  }
  // Une lecture toutes les 2,5 s, puis de moins en moins, et plus rien au bout d'une heure.
  function attendre() {
    var age = (+new Date() - debut) / 60000; clearTimeout(minuterie);
    if (age > 60) { dort = true; mot("La TV s'est mise en pause. Appuie sur OK pour reprendre."); return; }
    essayer(code, function (s, t) { rates = s === 200 ? 0 : rates + 1; mot(rates === 1 ? "" : t); minuterie = setTimeout(attendre, rates ? Math.min(20000, 3000 * rates) : age < 10 ? 2500 : 6000); });
  }
  function reveiller() { debut = +new Date(); if (dort) { dort = false; mot(""); attendre(); } }

  /* ---------- Code tapé à la télécommande, à la souris ou au clavier ---------- */
  function lettres(t) { var s = "", i; for (i = 0; i < 6; i++) s += '<span class="' + (i === tape.length ? "ici" : "") + '">' + (tape.charAt(i) || "&nbsp;") + "</span>"; $("lettres").innerHTML = s; document.querySelector("#saisie h1").textContent = t || "Code de la partie"; }
  function taper(c) { if (tape.length >= 6) return; tape += c; lettres(tape.length === 6 ? "Connexion…" : ""); if (tape.length === 6) essayer(tape, function (s, t) { tape = ""; lettres(t || "Aucune partie avec ce code"); }); }
  function effacer() { if (tape.length < 6) { tape = tape.slice(0, -1); lettres(); } }
  function touche(t, fn, classe) { var b = document.createElement("button"); b.type = "button"; b.className = classe || ""; b.appendChild(document.createTextNode(t)); b.onclick = fn; $("touches").appendChild(b); touches.push(b); }
  function basculer(oui) { saisie = oui; tape = ""; lettres(); $("saisie").style.display = oui ? "block" : "none"; $("attente").style.display = oui ? "none" : ""; (oui ? touches[0] : $("ouvrir")).focus(); }
  function lettre(c) { return function () { taper(c); }; }
  for (var i = 0; i < 32; i++) touche(LETTRES.charAt(i), lettre(LETTRES.charAt(i)));
  touche("Effacer", effacer, "large"); touche("Retour", function () { basculer(false); }, "large");
  $("ouvrir").onclick = function () { basculer(true); };
  // Les flèches vont à la touche la plus proche dans la direction demandée.
  function bouger(dx, dy) {
    var a = document.activeElement, i, r, n, c, d, px, py, mieux = null, score = 1e9;
    if (touches.indexOf(a) < 0) { touches[0].focus(); return; } r = a.getBoundingClientRect(); px = (r.left + r.right) / 2; py = (r.top + r.bottom) / 2;
    for (i = 0; i < touches.length; i++) { if (touches[i] === a) continue; n = touches[i].getBoundingClientRect(); c = (n.left + n.right) / 2 - px; d = (n.top + n.bottom) / 2 - py; if (dx ? c * dx <= 4 || Math.abs(d) > 9 : d * dy <= 4) continue; c = dx ? Math.abs(c) : Math.abs(d) * 4 + Math.abs(c); if (c < score) { score = c; mieux = touches[i]; } }
    if (mieux) mieux.focus();
  }
  document.onkeydown = function (e) {
    var k = e.keyCode, c = e.key && e.key.length === 1 ? e.key.toUpperCase() : ""; reveiller();
    if (!saisie && $("son").style.display !== "none" && (k === 38 || k === 40)) { $(k === 38 ? "son" : "ouvrir").focus(); e.preventDefault(); return; }
    if (!saisie) { if (c && LETTRES.indexOf(c) >= 0 && !e.ctrlKey && !e.metaKey) { basculer(true); taper(c); } return; }
    if (k >= 37 && k <= 40) { bouger(k === 37 ? -1 : k === 39 ? 1 : 0, k === 38 ? -1 : k === 40 ? 1 : 0); e.preventDefault(); }
    else if (k === 8) { effacer(); e.preventDefault(); } else if (k === 27 || k === 461 || k === 10009) { basculer(false); e.preventDefault(); }
    else if (c && LETTRES.indexOf(c) >= 0 && !e.ctrlKey && !e.metaKey) taper(c);
  };
  document.addEventListener("click", reveiller);
  function eveil() { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen")["catch"](function () {}); } catch (e) {} }
  document.addEventListener("visibilitychange", eveil); document.addEventListener("click", eveil); eveil();

  if (!Acces.pret) return mot("Le jeu en ligne n'est pas activé.");
  montrer(); mot("");
  // Un navigateur de TV bloque le son jusqu'à un appui. Un seul suffit pour la soirée : les jeux s'ouvrent dans un cadre qui garde cette autorisation.
  function boutonSon() { var oui = !Sons.etat().marche && Sons.possible(), b = $("son"); if (saisie) return; b.style.display = oui ? "" : "none"; if (oui && document.activeElement !== $("ouvrir")) b.focus(); else if (!oui) $("ouvrir").focus(); }
  $("son").onclick = function () { Sons.reveiller(); }; Sons.suivi(function () { setTimeout(boutonSon, 0); }); boutonSon();
  // Une adresse avec ?code= ouvre directement cette partie.
  if (m) essayer(m[1].toUpperCase(), function (s, t) { suite(m[1].toUpperCase(), s, t); }); else attendre();
  // Le salon joue à un jeu sans écran TV : la TV garde ce code et reprend dès que le salon revient à un jeu TV.
  function suite(c, s, t) {
    if (t && s === 200) { mot(t); minuterie = setTimeout(function () { essayer(c, function (s2, t2) { suite(c, s2, t2); }); }, 6000); return; }
    mot(t || "Aucune partie avec le code " + c + "."); minuterie = setTimeout(attendre, 4000);
  }
})();
