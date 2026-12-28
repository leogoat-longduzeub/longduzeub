// L'écran TV du loup-garou : le village vu par tout le monde, et la voix de la narratrice. ES5, pour les vieilles TV.
// Il ne reçoit que l'état public (Moteur.publique), le même que tous les téléphones : aucun secret n'arrive ici.
(function () {
  "use strict";
  var t = null, coupe = false, vu = "", lu = -1, ligne = -1, ouvert = false, bientotDit = false, moment = "", bruit = null, eclair = -1;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var TITRES = { cartes: "Regardez votre carte", nuit: "La nuit tombe", cupidon: "Cupidon vise deux cœurs", amoureux: "Les amoureux", garde: "Le garde fait sa ronde", voyante: "La voyante regarde", vision: "Un secret se dévoile", sauvage: "L'enfant sauvage", chien: "Le chien-loup hésite", trappeur: "Le trappeur pose son piège", louvoyant: "Le loup devin flaire", renard: "Le renard renifle", detective: "Le détective enquête", colere: "La colère des loups", grand: "Le grand méchant loup", hurleur: "Un hurlement", pretre: "Le prêtre prie", assassin: "L'assassin rôde", pyromane: "Une odeur d'essence", dictateur: "Le dictateur", peur: "Trop peur pour voter", coup: "Coup d'État", loups: "Les loups chassent", noir: "Le loup noir hésite", blanc: "Le loup blanc rôde", sorciere: "La sorcière", corbeau: "Le corbeau s'envole", flute: "Une flûte résonne", charmes: "Les envoûtés", aube: "Le jour se lève", capitaine: "Élection du capitaine", elu: "Le nouveau capitaine", corbeau_jour: "Le signe du corbeau", debat: "Débat", parole: "Temps de parole", evenement: "Un évènement", vote: "Vote", verdict: "Verdict", chasseur: "Le dernier tir", tir: "Coup de feu", succession: "Le successeur", fin: "Fin de la partie" };
  var CAUSES = { loups: "Victime des loups", poison: "Empoisonné par la sorcière", rouille: "Blessé par l'épée rouillée", piege: "Pris dans un piège", eau: "Brûlé par l'eau bénite", eau_rate: "S'est trompé de cible", assassin: "Tué par l'assassin", feu: "Mort dans l'incendie", coup: "Condamné par le dictateur", coup_rate: "Renversé par le village", bouc: "Payé pour les autres", chagrin: "Mort de chagrin", vote: "Condamné par le village", chasseur: "Abattu par le chasseur", blanc: "Tué par le loup blanc", depart: "A quitté la partie" };
  var VICTOIRES = { village: "Le village gagne", loups: "Les loups gagnent", amoureux: "Les amoureux gagnent", blanc: "Le loup blanc gagne", assassin: "L'assassin gagne", pyromane: "Le pyromane gagne", mercenaire: "Le mercenaire gagne", flute: "Le joueur de flûte gagne", ange: "L'ange gagne", personne: "Personne ne gagne" };
  var SURPRISES = { brouillard: ["Brouillard", "On ne saura pas qui a voté contre qui"], fete: ["Jour de fête", "Plus de temps pour débattre"], orage: ["Orage", "Le débat sera très court"], silence: ["Jour de silence", "Pas un mot jusqu'au vote"] };
  var ICONES = {
    capitaine: '<svg viewBox="0 0 24 24"><path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5Z" fill="#ffd35c"/><path d="M5 19h14v2H5Z" fill="#e59a12"/></svg>',
    corbeau: '<svg viewBox="0 0 24 24"><path d="M2 11l6-3c1-4 6-5 9-2s3 6 5 13l-5-3c-5 2-9-1-9-5Z" fill="#0f1020" stroke="#fff" stroke-width="1.200"/><circle cx="11" cy="8.500" r="1.200" fill="#ff4a3d"/></svg>',
    muet: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8404f"/><path d="M6 12h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
    fait: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#2aa866"/><path d="M6 12.500l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var NUIT_ROUGE = { loups: 1, noir: 1, blanc: 1, colere: 1, grand: 1, hurleur: 1, assassin: 1 };

  /* ---------- Joueurs et cartes ---------- */
  function fiche(id) { var i, l = t.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function nom(id) { var f = fiche(id), n = t.etat.noms && t.etat.noms[id]; return n || f && f.pseudo || "?"; }
  function rond(id, pseudo) {
    var f = fiche(id), n = pseudo || nom(id), h = 0, i; if (f && /^data:image\/|^https:\/\//.test(f.photo || "")) return '<span class="rond" style="background-image:url(&quot;' + esc(f.photo) + '&quot;)"></span>';
    for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return '<span class="rond" style="background-color:hsl(' + h + ',55%,45%)">' + esc(n.charAt(0).toUpperCase()) + "</span>";
  }
  function image(role) { return '<img class="role" src="cartes/' + (ROLES_TV[role] ? role : "villageois") + '.jpg" alt="">'; }
  function grille(E, ids, faits) {
    var s = "", i, id, j, masque = E.masque;
    for (i = 0; i < ids.length; i++) {
      id = ids[i]; j = trouver(E.joueurs, id);
      s += '<span class="tete' + (j.vivant || masque.indexOf(id) >= 0 ? "" : " mort") + '">' + rond(id) + (E.capitaine === id ? '<i class="badge">' + ICONES.capitaine + "</i>" : "") + (E.corbeau === id ? '<i class="badge gauche">' + ICONES.corbeau + "</i>" : "") + (E.peur === id ? '<i class="badge gauche bas">' + ICONES.muet + "</i>" : "") + (faits && faits.indexOf(id) >= 0 ? '<i class="badge bas">' + ICONES.fait + "</i>" : "") + '<span class="nom">' + esc(nom(id)) + "</span></span>";
    }
    return '<div class="milieu gens' + (ids.length <= 10 ? " peu" : "") + '">' + s + "</div>";
  }
  function trouver(l, id) { for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return {}; }
  function tous(E, vivants) { var l = [], i; for (i = 0; i < E.joueurs.length; i++) if (!vivants || E.joueurs[i].vivant) l.push(E.joueurs[i].id); return l; }
  function deces(E, morts, sinon) {
    var s = "", i, m, j; if (!morts.length) return '<p class="dort">' + sinon + "</p>";
    for (i = 0; i < morts.length; i++) { m = morts[i]; j = trouver(E.joueurs, m.id); s += '<div class="defunt">' + (j.role ? image(j.role) : rond(m.id)) + "<b>" + esc(nom(m.id)) + "</b><small>" + (j.role ? ROLES_TV[j.role].nom + ". " : "") + (m.cause === "chagrin" || m.cause === "vote" || E.options.reveler ? CAUSES[m.cause] || "" : "") + "</small></div>"; }
    return '<div class="' + (morts.length > 3 ? "serre" : "") + '">' + s + "</div>";
  }
  function vedette(id, texte) { return '<div class="milieu vedette">' + rond(id) + "<b>" + esc(nom(id)) + "</b><small>" + (texte || "") + "</small></div>"; }

  /* ---------- Ce que montre chaque moment ---------- */
  function scrutin(E, e, visible) {
    var l = [], k, i, j, qui, s = "", blancs = 0, c = e.data.choix || {}, droite = "";
    for (k in e.data.voix) l.push(k); l.sort(function (a, b) { return e.data.voix[b] - e.data.voix[a]; });
    for (k in c) if (!c[k]) blancs++; if (e.data.blancs !== undefined) blancs = e.data.blancs;
    for (i = 0; i < l.length && i < 5; i++) { qui = []; for (k in c) if (c[k] === l[i]) qui.push(esc(nom(k))); s += '<div class="ligne">' + rond(l[i]) + "<b>" + esc(nom(l[i])) + "</b><small>" + (qui.join(", ") || (e.data.brume ? "Dans le brouillard" : "Le corbeau")) + "</small><i>" + e.data.voix[l[i]] + "</i></div>"; }
    if (blancs) s += '<p class="info">' + blancs + (blancs > 1 ? " votes blancs" : " vote blanc") + "</p>";
    if (visible) droite = e.data.gracie ? '<div class="defunt">' + image("idiot") + "<b>" + esc(nom(e.data.id)) + "</b><small>Gracié, mais ne vote plus</small></div>" : deces(E, e.data.morts, "Personne n'est condamné");
    return '<div class="voix' + (visible ? "" : " seule") + '">' + s + "</div>" + (visible ? '<div class="tete-a-droite">' + droite + "</div>" : "");
  }
  function finale(E) {
    var s = "", i, l = E.joueurs.slice(), g = E.gagnants || []; l.sort(function (a, b) { return (g.indexOf(b.id) >= 0 ? 1 : 0) - (g.indexOf(a.id) >= 0 ? 1 : 0); });
    for (i = 0; i < l.length; i++) s += '<span class="tete ' + (g.indexOf(l[i].id) >= 0 ? "gagne" : "perd") + '">' + image(l[i].infecte ? "loup" : l[i].role) + '<span class="nom">' + esc(nom(l[i].id)) + '</span><span class="nom">' + ROLES_TV[l[i].role].nom.replace("méchant loup", "méchant") + "</span></span>";
    return '<div class="milieu final' + (l.length <= 12 ? " large" : "") + '">' + s + "</div>";
  }
  function dormir(E, e) {
    var r = e.nom === "vision" ? e.data.de : e.nom === "loups" ? "loup" : e.nom === "colere" ? "louveteau" : e.nom;
    return '<div class="milieu">' + (ROLES_TV[r] && (r === "loup" || E.composition.indexOf(r) >= 0) ? image(r) : '<img class="logo" src="../commun/objets/loup-garou.png" alt=""><p class="dort">Fermez les yeux</p>') + "</div>";
  }
  function contenu(E, e, visible) {
    var d = e.data || {}, ours;
    switch (e.nom) {
      case "aube": if (!visible) return grille(E, tous(E)); ours = d.ours === true ? "L'ours grogne : un loup est à côté de son maître." : d.ours === false ? "L'ours est calme ce matin." : ""; return '<div class="milieu">' + deces(E, d.morts, "Personne n'est mort cette nuit") + (ours ? '<p class="info">' + ours + "</p>" : "") + (d.signe ? '<p class="info souffle">Les morts soufflent <b>« ' + esc(d.signe) + " »</b></p>" : "") + "</div>";
      case "coup": case "tir": return visible ? '<div class="milieu">' + deces(E, d.morts, "") + "</div>" : grille(E, tous(E));
      case "evenement": return visible ? '<div class="milieu surprise"><b>' + SURPRISES[d.quoi][0] + "</b><p>" + SURPRISES[d.quoi][1] + "</p></div>" : grille(E, tous(E));
      case "parole": return vedette(d.id, "A la parole");
      case "peur": return visible ? vedette(d.id, "Ne vote pas aujourd'hui") : grille(E, tous(E));
      case "elu": return visible ? vedette(d.id, "Sa voix compte double") : grille(E, tous(E));
      case "corbeau_jour": return visible ? vedette(d.id, "Deux voix contre") : grille(E, tous(E));
      case "verdict": return scrutin(E, e, visible);
      case "fin": return finale(E);
      case "chasseur": case "succession": return visible && e.acteurs ? vedette(e.acteurs[0], e.nom === "chasseur" ? "Choisit sa cible…" : "Choisit son successeur…") : grille(E, tous(E));
    }
    if (E.jour || e.nom === "cartes") return grille(E, tous(E), e.faits);
    return dormir(E, e);
  }
  function attente() {
    var l = t.gens || [], s = "", i; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id, l[i].pseudo) + '<span class="nom">' + esc(l[i].pseudo) + "</span></span>";
    return '<div class="milieu"><img class="logo" src="../commun/objets/loup-garou.png" alt=""><p class="dort">Sur ton téléphone, ouvre Loup-garou et entre ce code</p><span class="code">' + esc(t.code) + '</span><div class="venus">' + s + "</div></div>";
  }
  function changerMoment(m) { if (moment === m) return; moment = m; document.body.className = m; Sons.musique(m === "jour" ? "loup-jour" : "loup-nuit"); }
  function texte(id, x) { var e = $(id); if (e.textContent !== x) e.textContent = x; }

  function dessiner() {
    if (!t) return; var E = t.etat, e = E && E.etape, visible, morts, i, cle, jour;
    if (t.phase !== "jeu" || !e) {
      cle = "attente" + JSON.stringify(t.gens); if (cle === vu) return; vu = cle; lu = -1; changerMoment("nuit"); Voix.taire();
      texte("quand", ""); texte("titre", "Loup-garou"); texte("minuteur", ""); texte("recit", ""); $("scene").innerHTML = attente(); return;
    }
    visible = t.maintenant() >= e.ouvert - 50; morts = e.data && e.data.morts || []; E.masque = [];
    // Tant que la narratrice n'a pas fini, on ne montre pas qui vient de mourir.
    if (!visible && /^(aube|tir|verdict|coup)$/.test(e.nom)) for (i = 0; i < morts.length; i++) E.masque.push(morts[i].id);
    cle = JSON.stringify([e.n, visible, E.pause, e.faits, e.data, E.joueurs, E.capitaine, E.corbeau, E.peur, E.noms, t.gens]); if (cle === vu) return; vu = cle;
    jour = E.jour && e.nom !== "cartes";
    changerMoment(e.nom === "fin" ? (/^(village|amoureux|ange)$/.test(E.vainqueur) ? "jour" : "sang") : NUIT_ROUGE[e.nom] ? "sang" : jour ? "jour" : "nuit");
    texte("quand", E.tour && e.nom !== "fin" ? (jour ? "Jour " : "Nuit ") + E.tour : ""); texte("titre", E.pause ? "Partie en pause" : e.nom === "fin" ? VICTOIRES[E.vainqueur] : TITRES[e.nom] || "");
    $("scene").innerHTML = contenu(E, e, visible);
  }

  /* ---------- La voix ---------- */
  // Par le moteur de son commun, qu'un seul appui sur OK réveille pour toute la soirée ; sinon par un lecteur ordinaire.
  var Voix = (function () {
    var lecteur = null, permis = false, muette = false, brut = {}, file = [], joue = false, essai = 0, garde = 0, source = null, tour = 0, dernier = 0, avant = null;
    function moteur() { var c = null, h; try { h = Sons.hote && Sons.hote(); c = (h ? h.Sons : Sons).preter(); } catch (e) { c = null; } return c && c.state === "running" ? c : null; }
    function marche() { return !!moteur() || permis; }
    // Un court silence : s'il passe, la TV a le droit de parler. Sinon il faut un appui sur la télécommande.
    function silence() { var s = "", i; for (i = 0; i < 800; i++) s += "\x80"; return "data:audio/wav;base64," + btoa("RIFF\x44\x03\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x40\x1f\x00\x00\x40\x1f\x00\x00\x01\x00\x08\x00data\x20\x03\x00\x00" + s); }
    function ok() { if (permis) return; permis = true; dire(); }
    function reveiller() {
      if (marche() || joue || +new Date() - essai < 400) return; essai = +new Date(); if (!lecteur) { try { lecteur = new Audio(); } catch (e) { return; } lecteur.onplaying = ok; lecteur.onended = lecteur.onerror = suite; }
      lecteur.src = silence(); lancer();
    }
    function lancer() { var p; try { p = lecteur.play(); } catch (e) { return refus(e); } if (p && p.then) p.then(ok, refus); }
    function refus(e) { if (e && e.name === "NotAllowedError") { permis = false; file = []; dire(); } if (!e || e.name !== "AbortError") suite(); }
    function suite() { clearTimeout(garde); joue = false; source = null; if (file.length) return partir(file.shift()); Sons.baisser(false); }
    function partir(k) {
      if (k.limite < +new Date()) return suite(); var n = ++tour, c = moteur(); joue = true; Sons.baisser(true);
      clearTimeout(garde); garde = setTimeout(suite, (NARRATION.durees[k.nom] + 4) * 1000); // un lecteur qui se bloque ne coupe pas la suite
      if (!c) { if (!lecteur) return suite(); lecteur.src = "voix/comedienne/" + k.nom + ".mp3"; return lancer(); }
      lire(k.nom, function (d) {
        if (n !== tour) return; if (!d) return suite();
        var p = c.decodeAudioData(d.slice(0), function (b) {
          if (n !== tour) return; source = c.createBufferSource(); source.buffer = b; source.connect(c.destination); source.onended = function () { if (n === tour) suite(); }; source.start(0);
        }, function () { if (n === tour) suite(); }); if (p && p["catch"]) p["catch"](function () {});
      });
    }
    function lire(nomK, fn) {
      if (brut[nomK]) return fn(brut[nomK]); var x = new XMLHttpRequest(); x.open("GET", "voix/comedienne/" + nomK + ".mp3"); x.responseType = "arraybuffer";
      x.onload = function () { if (x.status === 200) brut[nomK] = x.response; fn(brut[nomK] || null); }; x.onerror = function () { fn(null); }; x.send();
    }
    // Une phrase attend la fin de la précédente ; trop en retard, elle est sautée (le texte reste à l'écran).
    function parler(k) { if (!marche() || muette) return; file.push({ nom: k, limite: +new Date() + 3500 }); if (!joue) suite(); }
    function taire() { file = []; tour++; clearTimeout(garde); joue = false; try { if (source) source.stop(0); } catch (e) { /* déjà finie */ } source = null; try { if (lecteur && permis) lecteur.pause(); } catch (e2) { /* rien à arrêter */ } Sons.baisser(false); }
    // Toutes les phrases d'avance (3 Mo), une par une.
    function preparer() { var l = [], k; for (k in NARRATION.textes) l.push(k); (function suivant() { if (l.length) lire(l.shift(), function (d) { setTimeout(suivant, d ? 60 : 3000); }); })(); }
    // Prévient le téléphone de l'hôte : il se tait tant que la TV confirme qu'elle parle.
    function dire() {
      var m = marche(), bloque = !m && t && t.phase === "jeu" && t.etat.options && t.etat.options.lieu === "piece"; avant = m;
      $("bas").innerHTML = bloque ? "Appuie sur OK pour que la narratrice parle ici. En attendant, elle parle sur le téléphone de l'hôte." : coupe ? "Plus de réseau. La TV réessaie…" : "";
      if (t) { dernier = +new Date(); t.envoyer("hote", "voixTV", { ok: m, duree: t.lent ? 60000 : 14000 }); }
    }
    setInterval(function () { if (t && (marche() !== avant || +new Date() - dernier > (t.lent ? 25000 : 5000))) dire(); }, 500);
    return { parler: parler, taire: taire, reveiller: reveiller, preparer: preparer, dire: dire, marche: marche, couper: function (oui) { muette = !!oui; if (muette) taire(); } };
  })();
  var gestes = ["keydown", "click", "touchend"], g; for (g = 0; g < gestes.length; g++) document.addEventListener(gestes[g], Voix.reveiller, true);

  /* ---------- L'hôte ne répond plus ---------- */
  // L'arbitre est sur le téléphone de l'hôte : s'il s'éteint, l'étape ne finit jamais. La TV le dit au lieu de rester figée ; tele/tv.js revient à l'accueil au bout de 5 minutes.
  var change = +new Date(), perdue = 0, enPanne = false;
  function surveiller(E, e, h) {
    var ici = +new Date(), retard = !E.pause && e.nom !== "fin" && (e.fin ? h - Math.max(e.fin, e.ouvert) > 6000 : perdue && ici - Math.max(perdue, change) > 45000), i, l = t.gens || [], qui = "";
    if (retard !== enPanne) {
      enPanne = !!retard; for (i = 0; i < l.length; i++) if (l[i].hote) qui = l[i].pseudo;
      if (enPanne) $("panne").innerHTML = "<b>" + (qui ? "Le téléphone " + (/^[aeiouyàâéèêëîïôù]/i.test(qui) ? "d'" : "de ") + esc(qui) : "Le téléphone de l'hôte") + " ne répond plus</b><p>Rallume-le et rouvre la partie : elle reprend où elle en était. Si un autre joueur a la partie à l'écran, il prend le relais dans une minute.</p>";
      $("panne").style.display = enPanne ? "block" : "none";
    }
  }

  /* ---------- Le temps : phrases, minuteur, révélations ---------- */
  function battre() {
    if (!t || t.phase !== "jeu") return; var E = t.etat, e = E.etape, h, i, k, x, debut, reste, montre, ici, m = $("minuteur"); if (!e) return; surveiller(E, e, t.maintenant());
    if (E.pause) { Voix.taire(); return; } h = t.maintenant(); ici = E.options.lieu === "piece"; debut = e.debut;
    if (lu !== e.n) {
      lu = e.n; ligne = -1; ouvert = h > e.ouvert + 1500; bientotDit = false; Voix.taire(); Voix.dire();
      if (e.nom === "fin") Sons.fin(E.id); else if (ici && Voix.marche()) Sons.jouer({ cartes: "cartes", nuit: "loup", aube: "oiseau", capitaine: "cloche", vote: "cloche" }[e.nom], { volume: .7 });
    }
    for (k = 0; k < e.narr.length; k++) debut -= (NARRATION.durees[e.narr[k]] + .35) * 1000;
    for (k = 0, x = debut, i = -1; k < e.narr.length; x += (NARRATION.durees[e.narr[k]] + .35) * 1000, k++) if (h >= x) i = k;
    while (ligne < i) { // sur un réseau lent, deux phrases peuvent arriver ensemble : elles se suivent
      ligne++; k = e.narr[ligne]; texte("recit", NARRATION.textes[k].replace(/ ([?!:;])/g, "\u00a0$1")); $("recit").className = ""; void $("recit").offsetWidth; $("recit").className = "entre";
      for (x = debut, reste = 0; reste < ligne; reste++) x += (NARRATION.durees[e.narr[reste]] + .35) * 1000;
      if (ici && h - x < 3000) Voix.parler(k);
    }
    if (!ouvert && h >= e.ouvert) { ouvert = true; if (ici && Voix.marche() && e.data && e.data.morts && e.data.morts.length) Sons.jouer("gong"); }
    k = E.id + "." + (E.bruit ? E.bruit.n : 0); if (bruit !== null && bruit !== k && E.bruit && ici) { Sons.jouer(E.bruit.nom); $("bas").innerHTML = "Un fantôme rôde dans le village…"; setTimeout(Voix.dire, 5000); } bruit = k;
    reste = e.fin && h >= e.ouvert ? Math.max(0, Math.ceil((e.fin - h) / 1000)) : null; montre = reste !== null && e.nom !== "fin" && !!e.acteurs; // la nuit, comme sur les téléphones : pas de minuteur, il pourrait trahir un rôle
    texte("minuteur", !montre ? "" : reste > 59 ? Math.floor(reste / 60) + ":" + ("0" + reste % 60).slice(-2) : String(reste)); m.className = montre && reste <= 10 ? "presse" : "";
    if (montre && !reste && eclair !== e.n && /^(debat|parole|vote)$/.test(e.nom)) { eclair = e.n; $("eclair").className = ""; void $("eclair").offsetWidth; $("eclair").className = "oui"; }
    if (e.nom === "debat" && reste === 15 && !bientotDit && e.fin - e.ouvert > 40000) { bientotDit = true; if (ici) Voix.parler("bientot"); }
    dessiner();
  }

  t = TeleTV.ouvrir({ jeu: "loup-garou",
    etat: function () { change = +new Date(); setTimeout(dessiner, 0); if (t && t.phase !== "jeu" && enPanne) { enPanne = false; $("panne").style.display = "none"; } }, gens: function () { setTimeout(dessiner, 0); },
    message: function (m) { if (m.type === "couper") Voix.couper(m.data); },
    lien: function (l) { coupe = l === "coupe"; perdue = l === "direct" ? 0 : perdue || +new Date(); setTimeout(Voix.dire, 0); } });
  if (!t) return;
  Voix.reveiller(); dessiner(); setInterval(battre, 150); setTimeout(Voix.preparer, 1500);
})();
