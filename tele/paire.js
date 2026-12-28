// Une liaison directe entre deux appareils (WebRTC), sans passer par Internet quand ils sont sur le même Wi-Fi.
// Utilisé par liaison.js (téléphones) et tv.js (TV). En vieux JavaScript (ES5) pour les navigateurs de TV.
// Deux tuyaux : « sur » (tout arrive, dans l'ordre) et « vif » (le plus rapide possible, un message peut se perdre).
var Paire = (function () {
  "use strict";
  var RTC = window.RTCPeerConnection || window.webkitRTCPeerConnection, BOUT = 15000, numero = 0;
  var SERVEURS = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun.cloudflare.com:3478" }];
  function possible() { return !!(RTC && window.Promise && RTC.prototype.createDataChannel); }

  // o : { message(m), ouvert(), ferme(perdus), heure() }. `perdus` : messages sûrs dont l'arrivée n'est pas confirmée.
  function Paire(o) {
    var p = this; this.o = o; this.ouvert = false; this.fini = false; this.rtt = 1e9; this.ecart = null;
    this.attente = []; this.q = 0; this.recu = 0; this.confirme = 0; this.morceaux = {}; this.mesures = []; this.vu = +new Date();
    var pc = this.pc = new RTC({ iceServers: SERVEURS });
    this.sur = pc.createDataChannel("sur", { negotiated: true, id: 1, ordered: true });
    this.leger = pc.createDataChannel("vif", { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 });
    this.sur.onopen = function () { if (p.fini) return; p.ouvert = true; p.vu = +new Date(); p.battre(); o.ouvert(); };
    this.sur.onclose = function () { p.fermer(); };
    this.sur.onmessage = this.leger.onmessage = function (e) { p.lire(e.data); };
    pc.oniceconnectionstatechange = function () { if (pc.iceConnectionState === "failed" || pc.iceConnectionState === "closed") p.fermer(); };
    this.horloge = setInterval(function () { p.veiller(); }, 500);
  }
  var P = Paire.prototype;
  // Attend que l'appareil connaisse ses adresses (1,8 s au plus), pour tout échanger en un seul message.
  P.decrire = function (d) {
    var pc = this.pc;
    return pc.setLocalDescription(d).then(function () {
      return new Promise(function (ok) {
        var t = setTimeout(ok, 1800);
        if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); }
        pc.onicecandidate = function (e) { if (!e.candidate) { clearTimeout(t); ok(); } };
      });
    }).then(function () { return pc.localDescription.sdp; });
  };
  P.offrir = function () { var p = this; return this.pc.createOffer().then(function (d) { return p.decrire(d); }); };
  P.accepter = function (sdp) { var p = this; return this.pc.setRemoteDescription({ type: "offer", sdp: sdp }).then(function () { return p.pc.createAnswer(); }).then(function (d) { return p.decrire(d); }); };
  P.conclure = function (sdp) { return this.pc.setRemoteDescription({ type: "answer", sdp: sdp }); };

  P.pousser = function (tuyau, o) {
    var t = JSON.stringify(o), i, n, id;
    try {
      if (t.length <= BOUT) { tuyau.send(t); return true; }
      n = Math.ceil(t.length / BOUT); id = ++numero;
      for (i = 0; i < n; i++) tuyau.send("#" + JSON.stringify([id, i, n, t.substr(i * BOUT, BOUT)]));
      return true;
    } catch (e) { return false; }
  };
  P.envoyer = function (m) {
    if (!this.ouvert) return false;
    var x = { q: ++this.q, m: m }; if (!this.pousser(this.sur, x)) return false;
    this.attente.push({ q: x.q, m: m, t: +new Date() }); return true;
  };
  P.vif = function (m) {
    if (!this.ouvert || this.leger.readyState !== "open") return false;
    if (this.leger.bufferedAmount > 4000) return true; // embouteillage : le suivant sera plus frais
    return this.pousser(this.leger, { m: m });
  };
  P.lire = function (t) {
    var p = this, x, l; this.vu = +new Date();
    try {
      if (t.charAt(0) === "#") {
        x = JSON.parse(t.slice(1)); l = this.morceaux[x[0]] || (this.morceaux[x[0]] = []); l[x[1]] = x[3];
        if (x[1] < x[2] - 1) return; delete this.morceaux[x[0]]; t = l.join("");
      }
      x = JSON.parse(t);
    } catch (e) { return; }
    if (x.p) { this.pousser(this.leger.readyState === "open" ? this.leger : this.sur, { r: x.p, h: this.o.heure() }); return; }
    if (x.r) return this.mesurer(x);
    if (x.c) { while (this.attente.length && this.attente[0].q <= x.c) this.attente.shift(); return; }
    if (x.q) { this.recu = x.q; if (!this.accuse) this.accuse = setTimeout(function () { p.accuse = 0; if (p.ouvert) p.pousser(p.sur, { c: p.recu }); }, 100); }
    if (x.m) this.o.message(x.m);
  };
  // L'aller-retour le plus court donne l'écart d'horloge le plus juste.
  P.battre = function () { this.battu = +new Date(); if (this.ouvert) this.pousser(this.leger.readyState === "open" ? this.leger : this.sur, { p: this.battu }); };
  P.mesurer = function (x) {
    var t = +new Date(), l = this.mesures, i, mieux; l.push({ r: t - x.r, e: x.h - (x.r + t) / 2 }); if (l.length > 12) l.shift();
    for (i = 0, mieux = l[0]; i < l.length; i++) if (l[i].r <= mieux.r) mieux = l[i];
    this.rtt = mieux.r; this.ecart = mieux.e;
  };
  P.veiller = function () {
    var t = +new Date(); if (!this.ouvert) return;
    // L'appareil sortait de veille : lui laisser le temps de répondre avant de le croire coupé.
    if (this.tic && t - this.tic > 3000) this.vu = Math.max(this.vu, t - 3500); this.tic = t;
    if (t - this.battu > (this.mesures.length < 6 ? 250 : 1500)) this.battre();
    if (t - this.vu > 6000) return this.fermer();
    if (this.attente.length && t - this.attente[0].t > 1500 && t - this.vu > 1200 && this.o.traine) { var l = this.attente; this.attente = []; this.o.traine(l.map(function (x) { return x.m; })); }
  };
  P.fermer = function () {
    if (this.fini) return; this.fini = true; this.ouvert = false; clearInterval(this.horloge); clearTimeout(this.accuse);
    try { this.pc.onicecandidate = this.pc.oniceconnectionstatechange = null; this.pc.close(); } catch (e) {}
    this.o.ferme(this.attente.map(function (x) { return x.m; }));
  };
  Paire.possible = possible;
  // Code du « casier » où la TV dépose sa demande de liaison : calculé depuis le code de la partie (16 lettres plus loin).
  var LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  Paire.casier = function (code) { var s = "", i; for (i = 0; i < code.length; i++) s += LETTRES.charAt((LETTRES.indexOf(code.charAt(i)) + 16) % 32); return s; };
  // Retient les messages déjà reçus, car un même message peut arriver par deux chemins.
  Paire.tri = function () { var vus = {}, file = []; return function (i) { if (!i) return true; if (vus[i]) return false; vus[i] = 1; file.push(i); if (file.length > 1500) delete vus[file.shift()]; return true; }; };
  return Paire;
})();
