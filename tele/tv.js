// Côté TV de la liaison (voir liaison.js et BASE-TV.md). En ES5 : ne plante pas sur une vieille TV, elle passe alors par Firestore.
//   var t = TeleTV.ouvrir({ jeu: "bon-ordre", etat: fn(etat, phase), gens: fn(liste), message: fn({de,type,data,t,vif}), lien: fn("direct"|"secours"), fin: fn() })
//   t.code  t.gens  t.lent  t.lien  t.maintenant()  t.envoyer(dest, type, data)  t.vif(dest, type, data)     dest : un id, "tous" ou "hote"
var TeleTV = (function () {
  "use strict";
  function ouvrir(o) {
    if (/[?&]essai=1/.test(location.search) && parent.essaiTV) return parent.essaiTV(o); // TV simulée, voir commun/essai.js
    var m = /[?&]code=([A-Za-z2-9]{6})/.exec(location.search), code = m ? m[1].toUpperCase() : Acces.memo("code");
    function partir() { location.replace("../tv/" + (o._autre ? "?code=" + code : "")); }
    if (!code || !Acces.pret) { partir(); return null; }
    var ses = Math.random().toString(36).slice(2, 8), casier = Paire.casier(code), n = 0, neuf = Paire.tri(), hote = null, paires = {}, photos = {}, essais = 0, prochain = 0, boite = [], derniere = 0, bientot = 0, depose = false, refus = false;
    var dernier = "", v = 0, rates = 0, minuterie = 0, debut = 0, tPhase = 0, fini = false, T = { code: code, gens: [], lent: true, lien: "secours", phase: "attente", etat: {} };
    function dire(nom, a, b) { if (o[nom]) try { o[nom](a, b); } catch (e) { if (window.console) console.error(e); } }
    T.maintenant = function () { return +new Date() + (hote && hote.ecart !== null ? hote.ecart : Acces.ecart); };

    /* ---------- Envoyer ---------- */
    function partirMessage(d, y, x, r) {
      var i, m = { d: d, f: "tv", y: y, v: x === undefined ? null : x, t: Math.round(T.maintenant()) }; if (r) m.r = 1; else m.i = ses + (++n);
      if (d === "tous") { for (i = 0; i < T.gens.length; i++) un(T.gens[i].id, m); return true; }
      return un(d, m);
    }
    function un(d, m) {
      var p = paires[d], c = { d: d, f: m.f, y: m.y, v: m.v, t: m.t }; if (m.r) c.r = 1; else c.i = m.i + (m.d === "tous" ? "." + d.slice(0, 5) : "");
      if (p && p.ouvert && (m.r ? p.vif(c) : p.envoyer(c))) return true;
      if (hote && hote.ouvert && (m.r ? hote.vif(c) : hote.envoyer(c))) return true;
      if (m.r) return false; // sans liaison directe, la TV n'envoie que les messages sûrs
      boite.push(c); deposer(); return true;
    }
    T.envoyer = function (d, y, x) { return partirMessage(d, y, x, false); };
    T.vif = function (d, y, x) { return partirMessage(d, y, x, true); };
    // Le casier : demande de liaison et messages de secours, lus par l'hôte.
    function deposer(vite) {
      if (refus || bientot && !vite) return; clearTimeout(bientot);
      bientot = setTimeout(function () {
        var t = T.maintenant(), l = [], i; bientot = 0; derniere = +new Date();
        for (i = 0; i < boite.length; i++) if (t - boite[i].t < 25000) l.push(boite[i]); boite = l; while (JSON.stringify(boite).length > 100000) boite.shift();
        var offre = hote && !hote.ouvert && hote.offre; // pas encore prête : elle partira avec le dépôt suivant
        Acces.deposer(casier, { ses: ses, n: offre ? hote.n : 0, sdp: offre || "", l: boite }, function (s) { depose = s === 200; if (s === 403) refus = true; });
      }, vite ? 0 : Math.max(60, derniere + 1000 - (+new Date())));
    }

    /* ---------- Recevoir ---------- */
    function arriver(m, de) {
      if (!m || !m.y || !neuf(m.i)) return; if (de) m.f = de; var i, l;
      if (m.y === "_etat") return recevoirEtat(m.v);
      if (m.y === "_phase") { tPhase = +new Date(); if (m.v !== T.phase) { T.phase = m.v; if (m.v === "attente") { v = 0; T.etat = {}; } dire("etat", T.etat, T.phase); } return; }
      if (m.y === "_gens") { T.gens = m.v; habiller(); return; }
      if (m.y === "_photo") { photos[m.v.id] = m.v.photo; habiller(); return; }
      if (m.y === "_sig") return repondre(m.f, m.v);
      if (m.y === "_regler") { if (typeof MenuTV !== "undefined") MenuTV.regler(m.v); return; } // un téléphone règle le volume ou libère la TV
      dire("message", { de: m.f, type: m.y, data: m.v, t: m.t, vif: !!m.r });
    }
    // Chaque joueur : { id, pseudo, photo, style, hote, lien }, lien : "direct", "relais", "secours" ou "coupe".
    function habiller() { var i, g; for (i = 0; i < T.gens.length; i++) { g = T.gens[i]; if (!g.base) g.base = g.lien; g.photo = photos[g.id] || ""; g.lien = paires[g.id] && paires[g.id].ouvert ? "direct" : g.base === "direct" ? (g.hote ? "direct" : "relais") : g.base; } direSon(); dire("gens", T.gens); }
    // Dit une fois à chaque téléphone si la TV peut jouer du son. Sinon le téléphone de l'hôte garde la musique.
    var son = false, sus = {};
    function direSon() { var i, g, k; for (i = 0; i < T.gens.length; i++) { g = T.gens[i]; k = son + (g.hote ? "h" : ""); if (sus[g.id] !== k) { sus[g.id] = k; T.envoyer(g.id, "_son", { ses: ses, oui: son }); } } }
    if (typeof Sons !== "undefined" && Sons.suivi) Sons.suivi(function (oui) { son = oui; direSon(); });
    function recevoirEtat(e) { if (!e || e.v && e.v <= v && e.v !== undefined) return; v = e.v || 0; T.etat = e; dire("etat", e, T.phase); }

    /* ---------- Liaisons directes ---------- */
    function creer(id, num) {
      var p, limite; if (paires[id]) paires[id].fermer();
      p = paires[id] = new Paire({
        heure: function () { return T.maintenant(); }, message: function (m) { arriver(m, id === "hote" ? null : id); },
        ouvert: function () { clearTimeout(limite); if (id === "hote") { essais = 0; T.lent = false; T.lien = "direct"; dire("lien", "direct"); planifier(); } else habiller(); },
        ferme: function (l) {
          clearTimeout(limite); if (paires[id] === p) delete paires[id]; var i;
          if (id === "hote") { if (hote === p) hote = null; prochain = +new Date() + [500, 8000, 30000, 90000][Math.min(essais, 3)]; if (T.lien !== "secours") { T.lent = true; T.lien = "secours"; dire("lien", "secours"); planifier(); } }
          if (fini) return; for (i = 0; i < l.length; i++) un(l[i].d, l[i]); habiller();
        }
      });
      p.n = num; limite = setTimeout(function () { if (!p.ouvert) p.fermer(); }, id === "hote" ? 45000 : 20000); return p;
    }
    function demander() {
      if (hote || refus || !Paire.possible() || +new Date() < prochain || essais > 6) return; essais++;
      var p = hote = creer("hote", ses + "-" + (++n));
      p.offrir().then(function (sdp) { if (p.fini) return; p.offre = sdp; deposer(true); }, function () { p.fermer(); });
    }
    function repondre(id, x) {
      if (!x || !Paire.possible()) return; var p = creer(id, x.n);
      p.accepter(x.sdp).then(function (sdp) { if (!p.fini) partirMessage(id, "_sig", { n: x.n, sdp: sdp }); }, function () { p.fermer(); });
    }
    function lireBoite() {
      Acces.boite(code, function (s, t) {
        var b, i; if (fini || !t) return; try { b = JSON.parse(t); } catch (e) { return; }
        if (hote && b.n === hote.n && !hote.repondu) { hote.repondu = true; hote.conclure(b.sdp)["catch"](function () { if (hote) hote.fermer(); }); }
        for (i = 0; b.l && i < b.l.length; i++) if (b.l[i].t > debut - 4000) arriver(b.l[i]);
      });
    }

    /* ---------- Suivi de la partie ---------- */
    function planifier() { clearTimeout(minuterie); if (!fini) minuterie = setTimeout(tour, rates ? Math.min(15000, 2000 * rates) : T.lien === "direct" ? 10000 : T.phase === "jeu" ? 1200 : 2000); }
    function tour() {
      var parti = +new Date();
      Acces.lire(code, function (s, p) {
        if (fini) return; var e;
        if (p === false || p && !p.ouverte) { fermer(); if (o.fin) dire("fin"); else partir(); return; }
        if (p && p.silence > 300000) { fermer(); partir(); return; } // tout le monde est parti sans quitter : l'écran ne reste pas figé
        if (p && p.jeu !== o.jeu) { fermer(); o._autre = true; partir(); return; }
        if (!p) { rates++; if (rates === 3) dire("lien", "coupe"); }
        else {
          if (rates >= 3) dire("lien", T.lien); rates = 0; if (!debut) debut = T.maintenant();
          if (tPhase >= parti) p.phase = T.phase; // l'hôte a parlé pendant la lecture : lui est à jour
          if (p.phase !== T.phase || p.etat !== dernier) { var change = p.phase !== T.phase; T.phase = p.phase; dernier = p.etat; try { e = JSON.parse(p.etat) || {}; } catch (x) { e = {}; } if (p.phase === "attente") v = 0; if (e.v && e.v >= v || !e.v && p.phase === "attente") { v = e.v || 0; T.etat = e; change = true; } if (change) dire("etat", T.etat, T.phase); }
          if (T.lien !== "direct") { demander(); if (!refus && depose) lireBoite(); if (!depose && !bientot && !refus && !Paire.possible()) deposer(); }
        }
        planifier();
      });
    }
    function fermer() { fini = true; clearTimeout(minuterie); for (var k in paires) paires[k].fermer(); }
    T.fermer = fermer;
    function eveil() { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen")["catch"](function () {}); } catch (e) {} }
    document.addEventListener("visibilitychange", eveil); document.addEventListener("click", eveil); eveil();
    Acces.memo("code", code); tour(); return T;
  }
  return { ouvrir: ouvrir };
})();
