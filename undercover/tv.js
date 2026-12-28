// L'écran TV d'Undercover : l'ordre de passage, les indices écrits, les votes qui tombent un par un et la révélation. ES5, pour les vieilles TV.
// Il ne reçoit que l'état public (Moteur.public), le même que tous les téléphones : aucun mot secret n'arrive ici avant la fin.
(function () {
  "use strict";
  var t = null, coupe = false, vu = "", etape = "", depuis = 0, poses = -1, dernierBruit = null, sec = -1, fantome = 0;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var CAMPS = { civil: "C'était un civil", undercover: "C'était un undercover", blanc: "C'était Mister White" };
  var POUVOIRS = { juge: "Le Juge", fantome: "Le Fantôme, qui vote encore", vengeur: "Le Vengeur", mime: "Le Mime", amoureux: "Les Amoureux", bouffon: "Le Bouffon" };
  var CAUSES = { vote: "est éliminé par le vote", juge: "sort, le Juge a tranché", vengeance: "part avec le Vengeur", amour: "sort par amour" };
  var COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"]; // les mêmes que sur les téléphones
  var FAIT = '<i class="badge"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#2aa866"/><path d="M6 12.500l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';

  function fiche(id) { var i, l = t.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function nom(id) { var i, p = t.etat.partie, l = p ? p.joueurs : []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i].pseudo; i = fiche(id); return i ? i.pseudo : "?"; }
  function rond(id) {
    var f = fiche(id), n = nom(id), i, p = t.etat.partie, l = p && t.phase === "jeu" ? p.joueurs : t.gens || []; if (f && /^data:image\/|^https:\/\//.test(f.photo || "")) return '<span class="rond" style="background-image:url(&quot;' + esc(f.photo) + '&quot;)"></span>';
    for (i = 0; i < l.length - 1 && l[i].id !== id; i++) {} return '<span class="rond" style="background-color:' + COULEURS[i % COULEURS.length] + '">' + esc(n.charAt(0).toUpperCase()) + "</span>";
  }
  function perso(r) { return '<img src="personnages/' + r + '.png" alt="">'; }
  function photo(mot) { var k, i, l; for (k in PHOTOS) for (i = 0, l = PHOTOS[k]; i < l.length; i++) { if (l[i][0] === mot) return l[i][1]; if (l[i][2] === mot) return l[i][3]; } return ""; }
  function noms(ids) { var l = [], i; for (i = 0; i < ids.length; i++) l.push(nom(ids[i])); return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
  // Des visages, avec une coche pour ceux qui ont fait leur choix, et parfois une ligne sous le nom.
  function visages(ids, faits, dessous, gris) {
    var s = "", i, id; for (i = 0; i < ids.length; i++) { id = ids[i]; s += '<span class="tete' + (gris && gris(id) ? " gris" : "") + '">' + rond(id) + (faits && faits.indexOf(id) >= 0 ? FAIT : "") + '<span class="nom">' + esc(nom(id)) + "</span>" + (dessous ? '<span class="mots-dits">' + esc(dessous(id)) + "</span>" : "") + "</span>"; }
    return '<div class="milieu gens' + (ids.length <= 8 ? " peu" : "") + (dessous ? " dits" : "") + '">' + s + "</div>";
  }
  function indice(p, id, tour) { var i; for (i = 0; i < p.indices.length; i++) if (p.indices[i].id === id && p.indices[i].tour === tour) return p.indices[i].texte; return ""; }
  function indices(p, id) { var l = [], i; for (i = 0; i < p.indices.length; i++) if (p.indices[i].id === id) l.push(p.indices[i].texte); return l.slice(-2).join(", "); }
  function ids(l) { var r = [], i; for (i = 0; i < l.length; i++) r.push(l[i].id); return r; }
  function grand(r, titre, texte, id) { return '<div class="milieu heros">' + (id ? '<div class="cote">' + perso(r) + '</div><div class="cote">' + rond(id) : perso(r)) + "<h2>" + esc(titre) + "</h2><p>" + texte + "</p>" + (id ? "</div>" : "") + "</div>"; }

  /* ---------- La révélation : les votes un par un, une silhouette, puis la vérité ---------- */
  // Le même calcul est dans jeu.js (attenteTV) : les téléphones attendent la TV.
  function bulletins(p) { var s = p.sortis[p.sortis.length - 1], l = [], k, deux = p.sortis[p.sortis.length - 2]; if (p.bilan && (s.cause === "vote" || s.cause === "juge") && !(deux && deux.tour === s.tour)) for (k in p.bilan.votes) l.push([k, p.bilan.votes[k]]); return l; }
  function pas(n) { return Math.min(600, 4800 / Math.max(1, n)); }
  function revelation(p, temps) {
    var s = p.sortis[p.sortis.length - 1], l = bulletins(p), n = Math.min(l.length, Math.floor(temps / pas(l.length))), i, c = {}, ordre = [], h = "", k;
    if (l.length && temps < l.length * pas(l.length) + 500) {
      if (n !== poses) { if (n > 0 && poses >= 0) Sons.jouer("pop", { vitesse: 1 + n * .04 }); poses = n; }
      for (i = 0; i < l.length; i++) if (!c[l[i][1]]) { c[l[i][1]] = []; ordre.push(l[i][1]); }
      for (i = 0; i < n; i++) c[l[i][1]].push(l[i][0]);
      ordre.sort();
      for (i = 0; i < ordre.length; i++) { h += '<div class="urne">' + rond(ordre[i]) + "<b>" + esc(nom(ordre[i])) + "</b><strong>" + (c[ordre[i]].length || "") + "</strong><div>"; for (k = 0; k < c[ordre[i]].length; k++) h += "<em" + (l[n - 1][0] === c[ordre[i]][k] ? "" : ' style="animation:none"') + ">" + rond(c[ordre[i]][k]) + "</em>"; h += "</div></div>"; }
      return { cle: "v" + n, titre: "Les votes", html: '<div class="milieu gens">' + h + "</div>" };
    }
    var fini = temps >= l.length * pas(l.length) + 1600;
    if (poses !== 1000 && poses !== 2000) { poses = 1000; Sons.jouer("suspense"); } if (fini && poses !== 2000) { poses = 2000; Sons.jouer("revele"); }
    return { cle: fini ? "r" : "s", titre: "Qui était-ce ?", html: '<div class="milieu heros"><div class="cote sortant">' + rond(s.id) + "<b>" + esc(nom(s.id)) + "</b><p>" + CAUSES[s.cause] + '</p></div><div class="cote ' + (fini ? "verite" : "ombre") + '">' + perso(s.camp) + "<h2>" + (fini ? CAMPS[s.camp] : "…") + "</h2><p>" + (fini && s.pouvoir ? (s.pouvoir === "amoureux" ? "En couple avec " + esc(nom(s.amour)) : POUVOIRS[s.pouvoir]) : "&nbsp;") + "</p></div></div>" };
  }
  function finale(p) {
    var g = p.gagnant, l = p.joueurs.slice(), s = "", i, id, f; function pts(x) { return (p.scores && p.scores[x] || 0) + (p.gains[x] || 0); }
    function mot(titre, m) { f = p.options.images ? photo(m) : ""; return "<div><span>" + titre + "</span>" + (f ? '<i class="photo" style="background-image:url(images/' + f + '.jpg)"></i>' : "") + "<b>" + esc(m) + "</b></div>"; }
    l.sort(function (a, b) { return pts(b.id) - pts(a.id); }); var max = p.options.images ? 9 : 15;
    for (i = 0; i < l.length && i < max; i++) { id = l[i].id; s += '<div class="score' + (p.gagnants.indexOf(id) >= 0 ? " gagne" : "") + '">' + rond(id) + perso(p.secrets[id].camp) + esc(l[i].pseudo) + "<i>" + pts(id) + "</i></div>"; }
    return { titre: g === "civils" ? "Les civils gagnent" : g === "devin" ? "Mister White gagne" : p.options.undercovers + p.options.blancs > 1 ? "Les infiltrés gagnent" : "L'infiltré gagne", html: '<div class="milieu"><div class="duo-mots">' + mot("Civils", p.motCivil) + (p.options.undercovers ? mot("Undercover", p.motUnder) : "") + '</div><div class="scores">' + s + "</div></div>" };
  }

  function contenu(p, temps) {
    var i, id, s = "", x, d = p.sortis.length ? p.sortis[p.sortis.length - 1].id : "", ecrit = p.options.ecrit, cibles, attendu = "";
    switch (p.phase) {
      case "distribution": return { titre: p.options.images ? "Les photos secrètes" : "Les mots secrets", bas: "Chacun lit " + (p.options.images ? "sa photo" : "son mot") + " sur son téléphone, sans le montrer", html: visages(ids(p.joueurs), p.vus) };
      case "indices":
        for (i = 0; i < p.ordre.length; i++) if (ecrit && !attendu && !indice(p, p.ordre[i], p.tour)) attendu = p.ordre[i];
        for (i = 0; i < p.ordre.length; i++) { id = p.ordre[i]; x = indice(p, id, p.tour); s += '<div class="place' + (id === attendu ? " tour" : "") + '"><i>' + (i + 1) + "</i>" + rond(id) + "<b>" + esc(nom(id)) + '</b><span class="mot">' + (x ? "« " + esc(x) + " »" : p.mime === id ? "Le Mime, sans parler" : ecrit && id === attendu ? "Réfléchit…" : "") + "</span></div>"; }
        return { titre: "L'ordre de passage", bas: ecrit ? "Un mot chacun, sur son téléphone" : "Un mot chacun, à voix haute", html: '<div class="milieu gens' + (p.ordre.length > 12 ? " serre" : "") + '">' + s + "</div>" };
      case "vote": cibles = p.candidats.length ? p.candidats : p.vivants;
        x = p.vivants.slice(); for (i = 0; i < p.votants.length; i++) if (x.indexOf(p.votants[i]) < 0) x.push(p.votants[i]);
        return { titre: p.pause ? "Pause" : p.bilan && p.bilan.second ? "Égalité, on revote" : "Qui est l'infiltré ?", bas: p.bilan && p.bilan.second ? "Entre " + esc(noms(cibles)) : p.ontVote.length + (p.ontVote.length > 1 ? " votes" : " vote") + " sur " + p.votants.length, html: visages(x, p.ontVote, ecrit ? function (id) { return indices(p, id); } : null, function (id) { return cibles.indexOf(id) < 0; }) };
      case "juge": return { titre: "Égalité", bas: "", html: grand("juge", "Le Juge choisit", "Entre " + esc(noms(p.candidats))) };
      case "revelation": return revelation(p, temps);
      case "personne": return { titre: "Résultat du vote", html: grand("civil", "Personne ne sort", "Nouveau tour d'indices") };
      case "blanc": return { titre: "Dernière chance", html: grand("blanc", nom(d), "Cherche " + (p.options.images ? "ce que montrait la photo" : "le mot") + " des civils", d) };
      case "reponse": return { titre: "Sa réponse", html: '<div class="milieu heros">' + perso("blanc") + "<h2>" + (p.reponse.texte ? "« " + esc(p.reponse.texte) + " »" : "Pas de réponse") + '</h2><p class="' + (p.reponse.juste ? "juste" : "rate") + '">' + (p.reponse.juste ? "C'est la bonne réponse" : "Ce n'est pas ça") + "</p></div>" };
      case "vengeance": return { titre: "La vengeance", html: grand("vengeur", nom(d), "Choisit qui emporter", d) };
      case "fin": return finale(p);
    }
    return { titre: "Undercover", html: "" };
  }
  function attente() {
    var l = t.gens || [], s = "", i; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id) + '<span class="nom">' + esc(l[i].pseudo) + "</span></span>";
    return '<div class="milieu attente"><img class="logo" src="../commun/objets/undercover.png" alt=""><p>Sur ton téléphone, ouvre Undercover et entre ce code</p><span class="code">' + esc(t.code) + '</span><div class="gens">' + s + "</div></div>";
  }
  function texte(id, x) { var e = $(id); if (e.innerHTML !== x) e.innerHTML = x; }
  function battre() {
    if (!t) return; var p = t.etat && t.etat.partie, c, cle, reste, m = $("minuteur"), h = +new Date();
    if (t.phase !== "jeu" || !p) { cle = "attente" + JSON.stringify(t.gens); if (cle !== vu) { vu = cle; etape = ""; dernierBruit = null; texte("quand", ""); texte("titre", "Undercover"); texte("minuteur", ""); texte("bas", ""); $("scene").innerHTML = attente(); } return; }
    c = [p.numero, p.phase, p.tour, p.sortis.length, p.bilan && p.bilan.second ? 1 : 0].join(".");
    if (c !== etape) { // une page rouverte en pleine révélation ne rejoue pas les votes
      depuis = etape ? h : 0; etape = c; poses = -1; sec = -1; if (depuis || p.phase !== "revelation") {
        if (p.phase === "fin") Sons.fin(p.numero); else if (p.phase !== "revelation") Sons.jouer({ distribution: "cartes", indices: "papier", vote: "gong", juge: "gong", blanc: "suspense", personne: "faux", vengeance: "gong", reponse: p.reponse && p.reponse.juste ? "bon" : "faux" }[p.phase]);
      } else poses = 2000;
    }
    if (p.bruit && dernierBruit !== null && dernierBruit !== p.numero + p.bruit.n) { Sons.jouer(p.bruit.nom); fantome = h + 4000; } dernierBruit = p.bruit ? p.numero + p.bruit.n : "";
    x = contenu(p, h - depuis); cle = c + (x.cle || JSON.stringify([p.vus, p.indices.length, p.ontVote, p.pause])) + JSON.stringify(t.gens);
    if (cle !== vu) { vu = cle; $("scene").innerHTML = x.html; texte("titre", x.titre); texte("quand", p.tour && p.phase !== "fin" ? "Tour " + p.tour : ""); }
    texte("bas", coupe ? "Plus de réseau. La TV réessaie…" : h < fantome ? "Un fantôme rôde autour de la table…" : x.bas || "");
    reste = p.phase === "vote" && p.fin ? Math.max(0, Math.ceil((p.fin - (p.pause || t.maintenant())) / 1000)) : null;
    texte("minuteur", reste === null ? "" : reste ? Math.floor(reste / 60) + ":" + ("0" + reste % 60).slice(-2) : "Votez"); m.className = reste !== null && reste <= 10 && !p.pause ? "presse" : "";
    if (reste !== null && reste !== sec) { if (!p.pause) Sons.decompte(c, reste); if (!reste && sec > 0) { $("eclair").className = ""; void $("eclair").offsetWidth; $("eclair").className = "oui"; } sec = reste; }
  }
  var x;
  t = TeleTV.ouvrir({ jeu: "undercover", etat: function () { setTimeout(battre, 0); }, gens: function () { setTimeout(battre, 0); }, message: function () {}, lien: function (l) { coupe = l === "coupe"; } });
  if (!t) return; battre(); setInterval(battre, 100);
})();
