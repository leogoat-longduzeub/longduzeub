// L'écran TV de « Bataille de tanks » : il fait tourner la partie (moteur.js), la dessine (dessin.js) et parle aux téléphones. ES5.
// Reçoit des téléphones : « m » { x, y, vx, vy, tir, pv }, « type » { v } (le tank choisi), « pause » { oui } (hôte seulement). Envoie : « vue » à chaque joueur quand quelque chose change pour lui, « memo » à l'hôte.
(function () {
  "use strict";
  var ROBOTS = ["Boulon", "Rouille", "Turbine", "Piston", "Ferraille", "Soudure", "Écrou", "Moteur"];
  function $(id) { return document.getElementById(id); }
  var dessin = Dessin.creer($("arene")), partie = null, num = "", fiches = {}, vus = {}, envoyees = {}, compteurs = {}, avant = 0, retard = 0, demo = false, finie = false, types = {}, limite = 0, ouverture = +new Date(), tele = null;

  function robots(n, camp) { var l = [], i; for (i = 0; i < n; i++) l.push({ id: "robot" + i, pseudo: ROBOTS[i], robot: true, camp: camp }); return l; }
  function lancerDemo() { demo = true; num = ""; partie = Moteur.creer({ joueurs: robots(6), manches: 99 }); partie.demo = true; }
  function attente(oui, texte) { $("attente").style.display = oui ? "block" : "none"; if (texte) $("mot").textContent = texte; }

  function commencer(e) {
    var l = [], i, noms, k, m, n; demo = false; finie = false; num = e.n; envoyees = {}; compteurs = {};
    for (i = 0; i < e.gens.length; i++) l.push({ id: e.gens[i].id, pseudo: e.gens[i].pseudo, camp: e.equipes ? e.gens[i].camp : undefined, type: types[e.gens[i].id] || e.gens[i].type });
    noms = robots(Math.max(0, Math.min(8, e.robots) - l.length));
    // En équipe, chaque robot rejoint le camp le moins nombreux.
    for (i = 0; i < noms.length; i++) { if (e.equipes) { for (m = 0, k = 0, n = 0; k < l.length; k++) if (l[k].camp) m++; else n++; noms[i].camp = m < n ? 1 : 0; } l.push(noms[i]); }
    if (e.equipes) { for (m = 0, k = 0; k < l.length; k++) m += l[k].camp; if (m === 0 || m === l.length) for (k = 0; k < l.length; k++) l[k].camp = k % 2; }
    partie = Moteur.creer({ joueurs: l, mode: e.mode || (e.equipes ? "equipes" : "solo"), force: e.force, elan: e.elan, manches: e.manches });
    // La TV a été rechargée pendant la partie : on repart des scores gardés par l'hôte.
    if (e.memo && e.memo.n === e.n) Moteur.reprendre(partie, e.memo);
    if (e.memo && e.memo.n === e.n && e.memo.fin) { finie = true; partie.phase = "fin"; }
    limite = +new Date() + 9000; attente(false);
  }
  // Un bruit par évènement et par image, pas plus : sinon huit tanks noient tout.
  var BRUITS = { compte: ["compte"], partez: ["depart"], tir: ["tir", .3], brique: ["brique", .5], touche: ["impact", .9], bouclier: ["impact", .5], mort: ["explosion"], bombe: ["explosion", .7], largage: ["largage", .5], bonus: ["bonus", .6], lave: ["alerte", .5], mine: ["explosion", .7], pouvoir: ["largage", .5], porte: ["impact", .25], base: ["impact", .7], vole: ["alerte", .4], capture: ["cloche"], bilan: ["cloche", .8] };
  function bruits() { for (var i = 0, b; i < partie.evenements.length; i++) if (partie.evenements[i].t === "fin") Sons.fin(num); else if (b = BRUITS[partie.evenements[i].t]) Sons.jouer(b[0], { volume: b[1] || 1, vitesse: b[0] === "tir" ? .9 + Math.random() * .2 : 1 }); }
  function memo(fin) {
    var l = [], i, k, pts = []; for (i = 0; i < partie.tanks.length; i++) { k = partie.tanks[i]; l.push({ id: k.id, pseudo: k.pseudo, robot: k.robot, camp: k.camp, detruits: k.detruits, type: k.type, coul: Dessin.couleurDe(partie, k) }); }
    for (i = 0; i < partie.camps.length; i++) pts.push(partie.camps[i].points);
    tele.envoyer("hote", "memo", { n: num, manche: partie.manche, points: pts, tanks: l, ordre: partie.ordre, gagnants: fin ? Moteur.meilleurs(partie) : [], fin: !!fin });
  }
  function vueDe(k) {
    var b = [], c = compteurs[k.id] || (compteurs[k.id] = { touche: 0, bombe: [0, 0], pv: [0, 0] });
    if (k.triple > 0) b.push("triple"); if (k.bouclier) b.push("bouclier"); if (k.turbo > 0) b.push("turbo"); if (k.rebond > 0) b.push("rebond");
    return { n: num, ph: partie.phase, m: partie.manche, v: Math.max(0, k.vies), max: k.max, ty: k.type, pv: c.pv, pz: partie.pause, rt: !k.vivant && k.retour > 0, viv: k.vivant, pts: partie.camps[k.camp].points, coul: Dessin.couleurDe(partie, k), bonus: b, touche: c.touche, bombe: c.bombe, g: partie.gagnant === null ? null : partie.gagnant === k.camp ? 1 : 0 };
  }
  // Tant que le lien direct se fait (6 secondes au plus), on ne remplit pas la boîte de secours.
  function prevenir() { var i, k, v, t; if (tele.lien !== "direct" && +new Date() - ouverture < 6000) return; for (i = 0; i < partie.tanks.length; i++) { k = partie.tanks[i]; if (k.robot) continue; v = vueDe(k); t = JSON.stringify(v); if (t !== envoyees[k.id]) { envoyees[k.id] = t; tele.envoyer(k.id, "vue", v); } } }
  function evenements() {
    var i, e, c; for (i = 0; i < partie.evenements.length; i++) {
      e = partie.evenements[i]; c = e.id && compteurs[e.id];
      if (c && (e.t === "touche" || e.t === "mort" || e.t === "bouclier")) c.touche++; else if (c && e.t === "pouvoir") c.pv = [c.pv[0] + 1, Moteur.TYPES[e.type].pause * 1000]; else if (c && e.t === "largage") c.bombe = [c.bombe[0] + 1, Math.round(Moteur.pauseBombe(partie) * 1000)];
      else if (e.t === "bilan") memo(false); else if (e.t === "fin") { finie = true; memo(true); }
    }
  }
  // Un joueur dont le téléphone se tait depuis 3 secondes est remplacé par un robot jusqu'à son retour.
  function absents(t) { for (var i = 0; i < partie.tanks.length; i++) { var k = partie.tanks[i]; if (!k.robot) { var a = !vus[k.id] || t - vus[k.id] > 3000; if (k.absent && !a) k.cmd = { x: 0, y: 0, vx: 0, vy: 0, tir: false, pv: false }; k.absent = a; } } }

  // Le compte à rebours attend que chaque manette réponde, 9 secondes au plus.
  function patienter(t) { if (t > limite) return false; for (var i = 0; i < partie.tanks.length; i++) if (partie.tanks[i].absent) return true; limite = 0; return false; }

  var image = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function tour() {
    image(tour); var t = +new Date(), dt = Math.min(0.1, (t - avant) / 1000); avant = t; if (!partie) return;
    if (!demo) { absents(t); if (partie.phase === "compte" && partie.manche === 1 && patienter(t)) { for (var i = 0; i < partie.tanks.length; i++) partie.tanks[i].absent = false; dessin.dessiner(partie, fiches, dt); prevenir(); return; } }
    // Le ralenti suit l'horloge de la salle, pas celle du jeu.
    if (partie.ralenti > 0) { partie.ralenti = Math.max(0, partie.ralenti - dt); retard += dt * 0.28; } else retard += dt;
    while (retard >= 1 / 60) { retard -= 1 / 60; Moteur.avancer(partie, 1 / 60); dessin.reagir(partie); if (!demo) { bruits(); evenements(); } }
    dessin.dessiner(partie, fiches, dt); if (!demo) prevenir();
  }

  tele = TeleTV.ouvrir({
    jeu: "tanks",
    etat: function (e, phase) {
      if (phase === "jeu" && e && e.n) { if (e.n !== num) commencer(e); }
      else { if (!demo) lancerDemo(); attente(true, phase === "jeu" ? "La bataille commence…" : "En attente du lancement par l'hôte"); }
    },
    gens: function (l) { var i, s; $("gens").innerHTML = ""; for (i = 0; i < l.length; i++) { fiches[l[i].id] = l[i]; s = document.createElement("span"); s.textContent = l[i].pseudo; $("gens").appendChild(s); } },
    message: function (m) {
      if (m.type === "bonjour") { delete envoyees[m.de]; if (finie) memo(true); return; }
      if (m.type === "type" && m.data && Moteur.TYPES[m.data.v]) { types[m.de] = m.data.v; if (partie && !demo) Moteur.choisir(partie, m.de, m.data.v); return; }
      if (m.type === "pause" && partie && !demo && m.data) { if (fiches[m.de] && fiches[m.de].hote) partie.pause = !!m.data.oui; return; }
      if (m.type === "m" && partie && !demo) { vus[m.de] = +new Date(); Moteur.commander(partie, m.de, m.data); }
    },
    lien: function (l) { $("coupe").style.display = l === "coupe" ? "block" : "none"; }
  });
  if (!tele) return;
  $("code").textContent = tele.code; lancerDemo(); avant = +new Date(); tour();
})();
