// Les règles du « Plus proche gagne ». Écrit en ES5 : ce fichier sert aux téléphones et à l'écran TV.
// Mise : une réponse « sûre » double les points marqués, et coûte 2 points si elle n'en rapporte pas.
// Question sur un joueur (q.sur) : sa réponse devient la bonne. S'il ne répond pas, la question est annulée et on passe à une autre.
// Pause : e.pause garde l'heure de l'arrêt ; à la reprise, les heures de l'état sont décalées d'autant.
// L'état public ne contient jamais la bonne réponse ni les nombres choisis avant la révélation : ils restent dans « arbitre ».
var Moteur = (function () {
  "use strict";
  var DUREE = 45000, RESERVE = 6, GAINS = [3, 2, 1], BONUS = 2, PERTE = 2;
  function hasard(n) { return Math.floor(Math.random() * n); }
  function copier(x) { return JSON.parse(JSON.stringify(x)); }

  // Tire des questions de thèmes variés, en gardant pour la fin celles déjà vues sur ce téléphone.
  function tirer(banque, themes, vues, n) {
    var piles = [], sortie = [], i, j, t, l, x;
    for (i = 0; i < themes.length; i++) {
      t = themes[i]; l = [];
      for (j = 0; j < (banque[t] || []).length; j++) { x = banque[t][j]; l.push({ q: x, theme: t, age: vues.indexOf(x[0]) + Math.random() }); }
      l.sort(function (a, b) { return a.age - b.age; }); if (l.length) piles.push(l);
    }
    while (sortie.length < n && piles.length) {
      var tour = piles.slice().sort(function () { return Math.random() - .5; });
      // Les piles dont la prochaine question est inédite passent devant.
      tour.sort(function (a, b) { return (a[0].age >= 1 || vues.indexOf(a[0].q[0]) >= 0 ? 1 : 0) - (b[0].age >= 1 || vues.indexOf(b[0].q[0]) >= 0 ? 1 : 0); });
      for (i = 0; i < tour.length && sortie.length < n; i++) { x = tour[i].shift(); sortie.push(joindre({ theme: x.theme, texte: x.q[0], bonne: x.q[1], unite: x.q[2], pas: x.q[5], info: x.q[6], date: x.q[7] === "date", photo: x.q[8] || "" }, regler(x.q))); }
      piles = piles.filter(function (p) { return p.length; });
    }
    return sortie;
  }

  // Glisse des questions sur les joueurs, une sur quatre : jamais la première, jamais la dernière. Chacun passe une fois avant que quelqu'un y repasse.
  function melanger(questions, total, sur, vues, gens) {
    var l = sur.slice().sort(function () { return Math.random() - .5; }), ordre = gens.slice().sort(function () { return Math.random() - .5; }), i, k, x, j;
    l.sort(function (a, b) { return vues.indexOf(a[0]) - vues.indexOf(b[0]); });
    for (i = 2, k = 0; i < total - 1 && k < l.length; i += 4, k++) { x = l[k]; j = ordre[k % ordre.length]; questions[i] = { theme: "Sur vous", cle: x[0], texte: x[0].replace("{X}", j.pseudo), toi: x[1], sur: j.id, unite: x[2], min: x[3], max: x[4], pas: x[5], info: "", photo: "" }; }
    return questions;
  }

  function joindre(a, b) { for (var k in b) a[k] = b[k]; return a; }
  // Choisit la règle au hasard : la réponse peut tomber presque au début comme presque à la fin.
  function regler(q) {
    var b = q[1], min = q[3], max = q[4], ou = .1 + Math.random() * .82, k;
    if (q[7] === "fixe") return { min: min, max: max };
    if (q[7] === "date") { k = 80 + hasard(170); min = Math.round((b - ou * k) / 10) * 10; return { min: Math.min(min, b - 5), max: Math.min(2025, Math.max(min + k - k % 10, b + 5)) }; }
    max = min + (b - min) / ou; k = Math.pow(10, Math.floor(Math.log(max) / Math.LN10) - 1); if (max / k > 30) k *= 5; if (q[5] >= 1) k = Math.max(1, k);
    max = arrondir(Math.ceil(max / k) * k, .01);
    return { min: min, max: max <= b ? max + k : max };
  }

  function poser(e, a, maintenant) {
    var q = a.file.shift();
    e.tour++; e.phase = "question"; e.faits = []; e.revele = null; e.fin = maintenant + e.duree * 1000; e.double = e.numero === e.total;
    e.q = { theme: q.theme, texte: q.texte, unite: q.unite, min: q.min, max: q.max, pas: q.pas, date: q.date, photo: q.photo };
    if (q.sur) { e.q.sur = q.sur; e.q.toi = q.toi; }
    a.bonne = q.bonne; a.info = q.info; a.rep = {}; a.surs = {};
  }
  function creer(o) {
    var e = { id: hasard(1e9).toString(36) + hasard(1e9).toString(36), tour: 0, numero: 1, duree: o.duree || DUREE / 1000, total: Math.min(o.total, o.questions.length), gens: o.gens.map(function (j) { return { id: j.id, pseudo: j.pseudo }; }), points: {}, gagnants: [] };
    var a = { id: e.id, file: copier(o.questions) };
    e.gens.forEach(function (j) { e.points[j.id] = 0; });
    poser(e, a, o.maintenant); return { etat: e, arbitre: a };
  }
  function repondre(e, a, de, d) {
    if (e.phase !== "question" || !d || d.tour !== e.tour || e.faits.indexOf(de) >= 0 || !(de in e.points)) return false;
    var v = Number(d.valeur); if (!isFinite(v) || d.valeur === null) return false;
    v = arrondir(Math.max(e.q.min, Math.min(e.q.max, v)), e.q.pas); e.faits.push(de);
    if (e.q.sur === de) a.bonne = v; else { a.rep[de] = v; if (d.sur) a.surs[de] = true; }
    return true;
  }
  function complet(e, presents) { return e.phase === "question" && e.gens.every(function (j) { return presents.indexOf(j.id) < 0 || e.faits.indexOf(j.id) >= 0; }); }

  function noter(rep, bonne, q, joueurs, double, surs) {
    var ids = Object.keys(rep), r = {}, n = joueurs;
    ids.forEach(function (id) {
      var ecart = arrondir(Math.abs(rep[id] - bonne), .001);
      var rang = ids.filter(function (x) { return arrondir(Math.abs(rep[x] - bonne), .001) < ecart; }).length;
      // Le tout dernier ne marque rien, même à deux ou trois joueurs.
      var g = rang < n - 1 ? GAINS[rang] || 0 : 0, pile = ecart <= Math.max((q.max - q.min) * .01, 1e-9);
      r[id] = { valeur: rep[id], ecart: ecart, rang: rang, pile: pile, gain: (g + (pile ? BONUS : 0)) * (double ? 2 : 1) };
      if (surs && surs[id]) { r[id].sur = true; r[id].gain = r[id].gain ? r[id].gain * 2 : -PERTE * (double ? 2 : 1); }
    });
    return r;
  }
  function reveler(e, a, maintenant) {
    if (e.phase !== "question") return false;
    if (e.q.sur && a.bonne == null) { // la personne visée n'a pas répondu
      var qui = e.q.sur;
      if (a.file.length > e.total - e.numero) poser(e, a, maintenant); else if (e.numero < e.total) { e.numero++; poser(e, a, maintenant); } else { finir(e); return true; }
      e.annule = { qui: qui, tour: e.tour }; return true;
    }
    var r = noter(a.rep, a.bonne, e.q, e.gens.length - (e.q.sur ? 1 : 0), e.double, a.surs), id;
    for (id in r) e.points[id] = Math.max(0, e.points[id] + r[id].gain);
    if (e.q.sur) e.points[e.q.sur] += 2;
    e.phase = "revele"; e.revele = { bonne: a.bonne, info: a.info, rep: r, t0: maintenant };
    return true;
  }
  function suivante(e, a, maintenant, passer) {
    if (passer) { if (e.phase !== "question" || a.file.length <= e.total - e.numero) return false; poser(e, a, maintenant); return true; }
    if (e.phase !== "revele") return false;
    if (e.numero >= e.total) return finir(e);
    e.numero++; poser(e, a, maintenant); return true;
  }
  function finir(e) {
    var haut = Math.max.apply(null, e.gens.map(function (j) { return e.points[j.id]; }));
    e.phase = "fin"; e.tour++; e.q = e.revele = null; e.gagnants = haut > 0 ? e.gens.filter(function (j) { return e.points[j.id] === haut; }).map(function (j) { return j.id; }) : []; return true;
  }
  function reprendre(e, maintenant) { if (!e.pause) return false; var d = maintenant - e.pause; delete e.pause; if (e.fin) e.fin += d; if (e.revele) e.revele.t0 += d; return true; }

  // Le déroulé de la révélation, en millisecondes depuis t0. Les téléphones attendent « resultat » pour ne rien gâcher.
  function rythme(n) {
    var pas = n ? Math.min(850, 7000 / n) : 0, aiguille = 900 + n * pas + 900;
    return { premiere: 900, pas: pas, aiguille: aiguille, balayage: 3200, resultat: aiguille + 3400, points: aiguille + 4600 };
  }
  // Où va l'aiguille pendant son balayage (0 à 1 = la règle) : elle dépasse, hésite, puis se pose.
  function balayer(p, but) {
    if (p >= 1) return but;
    var loin = but > .5 ? Math.max(0, but - .32) : Math.min(1, but + .32), f = function (x) { return x * x * (3 - 2 * x); };
    if (p < .34) return loin > but ? loin * f(p / .34) : 1 - (1 - loin) * f(p / .34);
    if (p < .66) { var autre = Math.max(0, Math.min(1, but + (but - loin) * .3)); return loin + (autre - loin) * f((p - .34) / .32); }
    var a = Math.max(0, Math.min(1, but + (but - loin) * .3)); return a + (but - a) * f((p - .66) / .34);
  }

  function arrondir(v, pas) { var k = Math.round(1 / pas); return pas < 1 ? Math.round(Math.round(v * k) / k * 1e4) / 1e4 : Math.round(v / pas) * pas; }
  function nombre(v, date) {
    var s = String(Math.round(Math.abs(v) * 100) / 100).split("."); if (!date) s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, "\u202f");
    return (v < 0 ? "−" : "") + s.join(",");
  }
  // « 1 mois », « 1 jour », « 0,5 jour » : au singulier, l'unité perd son s ou son x.
  function unite(v, u) { return Math.abs(v) < 2 && u.length > 3 && u !== "mois" ? u === "yeux" ? "œil" : u.replace(/[sx]$/, "") : Math.abs(v) < 2 && u === "ans" ? "an" : u; }
  function mesure(v, q) { var u = unite(v, q.unite); return nombre(v, q.date) + (u ? "\u00a0" + u : ""); }
  function ecartTexte(r, q) { return r.ecart === 0 ? "pile dessus !" : "à " + (q.date ? nombre(r.ecart) + "\u00a0an" + (r.ecart >= 2 ? "s" : "") : mesure(r.ecart, q)) + (r.pile ? " !" : ""); }
  function classement(e) { return e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }); }
  function place(e, id) { return e.gens.filter(function (j) { return e.points[j.id] > e.points[id]; }).length + 1; }

  return { RESERVE: RESERVE, melanger: melanger, finir: finir, reprendre: reprendre, hasard: hasard, tirer: tirer, creer: creer, repondre: repondre, complet: complet, noter: noter, reveler: reveler, suivante: suivante, rythme: rythme, balayer: balayer, arrondir: arrondir, nombre: nombre, unite: unite, mesure: mesure, ecartTexte: ecartTexte, classement: classement, place: place };
})();
if (typeof module !== "undefined") module.exports = Moteur;
