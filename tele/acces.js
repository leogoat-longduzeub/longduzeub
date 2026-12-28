// Accès de la TV à Firestore par de simples requêtes, sans la bibliothèque Firebase. En ES5 pour les vieux navigateurs de TV.
//   Acces.lire(code, fn(statut, partie))   partie : null (pas de réponse), false (aucune partie) ou { jeu, phase, etat (texte), ouverte }
//   Acces.boite(code, fn(statut, texte))   messages de l'hôte pour cette TV
//   Acces.deposer(casier, objet, fn(statut))
var Acces = (function () {
  "use strict";
  var F = typeof FIREBASE === "undefined" ? null : FIREBASE, emu = F && F.emulateur, jeton = null, uid = "", CLE = "longduzeub.tv", A = { ecart: 0, pret: !!F };
  var AUTH = (emu ? "http://127.0.0.1:9099/" : "https://") + "identitytoolkit.googleapis.com/v1/accounts:signUp?key=";
  var RENOUVELER = (emu ? "http://127.0.0.1:9099/" : "https://") + "securetoken.googleapis.com/v1/token?key=";
  var BASE = F ? "projects/" + F.projectId + "/databases/(default)/documents" : "", STORE = (emu ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com") + "/v1/" + BASE;
  A.memo = function (k, v) { try { if (v === undefined) return localStorage.getItem(CLE + "." + k); if (v === null) localStorage.removeItem(CLE + "." + k); else localStorage.setItem(CLE + "." + k, v); } catch (e) {} return null; };
  function envoyer(url, corps, forme, fn) {
    var x = new XMLHttpRequest(), fini = false; function fin(s) { if (fini) return; fini = true; var d = null; try { d = JSON.parse(x.responseText); } catch (e) {} fn(s, d); }
    x.open("POST", url, true); x.timeout = 12000; x.setRequestHeader("Content-Type", forme ? "application/x-www-form-urlencoded" : "application/json"); if (jeton && url.indexOf(STORE) === 0) x.setRequestHeader("Authorization", "Bearer " + jeton);
    x.onload = function () { fin(x.status); }; x.onerror = x.ontimeout = function () { fin(0); }; x.send(forme ? corps : JSON.stringify(corps));
  }
  var file = null;
  function connecter(fn) {
    if (jeton) return fn(200); if (file) { file.push(fn); return; } file = [fn];
    function fin(s) { var l = file, i; file = null; for (i = 0; i < l.length; i++) l[i](s); }
    var r = A.memo("jeton");
    function nouveau() { envoyer(AUTH + F.apiKey, { returnSecureToken: true }, false, function (s, d) { if (s === 200 && d) { jeton = d.idToken; uid = d.localId; A.memo("jeton", d.refreshToken); } fin(s); }); }
    if (!r) return nouveau();
    envoyer(RENOUVELER + F.apiKey, "grant_type=refresh_token&refresh_token=" + encodeURIComponent(r), true, function (s, d) { if (s === 200 && d && d.id_token) { jeton = d.id_token; uid = d.user_id; fin(200); } else if (s >= 400 && s < 500) { A.memo("jeton", null); nouveau(); } else fin(s || 0); });
  }
  function demander(chemin, champs, fn) {
    connecter(function (s) {
      if (s !== 200) return fn(s, null); var t0 = +new Date();
      envoyer(STORE + ":batchGet", { documents: [BASE + chemin], mask: { fieldPaths: champs } }, false, function (st, d) {
        if (st === 401) jeton = null; if (st !== 200 || !d || !d[0]) return fn(st === 200 ? 0 : st, null);
        var t1 = +new Date(), h = Date.parse(String(d[0].readTime).replace(/(\.\d{3})\d+/, "$1")); if (h && t1 - t0 < 3000) A.ecart = h - (t0 + t1) / 2;
        fn(200, d[0].found ? d[0].found.fields : false);
      });
    });
  }
  A.lire = function (code, fn) {
    demander("/salons/" + code, ["jeu", "phase", "etat", "expire", "battement"], function (s, f) {
      fn(s, f && { jeu: f.jeu.stringValue, phase: f.phase.stringValue, etat: f.etat.stringValue, ouverte: Date.parse(f.expire.timestampValue) > +new Date() + A.ecart, silence: f.battement ? +new Date() + A.ecart - Date.parse(f.battement.timestampValue) : 0 }); // silence : depuis combien de millisecondes plus aucun téléphone ne tient la partie (l'hôte écrit toutes les 22 s)
    });
  };
  A.boite = function (code, fn) { demander("/salons/" + code + "/canaux/tele-tv", ["data"], function (s, f) { fn(s, f ? f.data.stringValue : null); }); };
  A.deposer = function (casier, objet, fn) {
    connecter(function (s) {
      if (s !== 200) return fn(s);
      var nom = BASE + "/salons/" + casier, essai = 0;
      function ecrire() {
        envoyer(STORE + ":commit", { writes: [{ update: { name: nom, fields: { jeu: { stringValue: "tele" }, hote: { stringValue: uid }, phase: { stringValue: "attente" }, partie: { integerValue: "0" }, etat: { stringValue: JSON.stringify(objet) }, expire: { timestampValue: new Date(+new Date() + A.ecart + 6 * 3600e3).toISOString() } } }, updateTransforms: [{ fieldPath: "battement", setToServerValue: "REQUEST_TIME" }] }] }, false, function (st) {
          if (st === 401) jeton = null;
          if (st === 403 && !essai++) return envoyer(STORE + ":commit", { writes: [{ "delete": nom }] }, false, function (x) { if (x === 200) ecrire(); else fn(403); }); // casier périmé d'une autre TV
          fn(st);
        });
      }
      ecrire();
    });
  };
  return A;
})();
