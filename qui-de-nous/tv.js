// L'écran TV de « Qui de nous ? » : la question en grand, les votes qui tombent un par un sur les photos, puis le désigné. ES5, pour les vieilles TV.
// Il ne reçoit que l'état public : les votes ne portent un visage que si l'hôte a choisi de les montrer.
(function () {
  "use strict";
  var t = null, coupe = false, vu = "", etape = "", depuis = 0, poses = -1, sec = -1;
  var COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"];
  var FAIT = '<i class="badge"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#2aa866"/><path d="M6 12.500l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function gens() { return t.phase === "jeu" && t.etat.gens || t.gens || []; }
  function trouver(l, id) { for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function nom(id) { var f = trouver(t.gens || [], id) || trouver(gens(), id); return f ? f.pseudo : "?"; }
  function rond(id) {
    var f = trouver(t.gens || [], id), l = gens(), i; if (f && /^data:image\/|^https:\/\//.test(f.photo || "")) return '<span class="rond" style="background-image:url(&quot;' + esc(f.photo) + '&quot;)"></span>';
    for (i = 0; i < l.length - 1 && l[i].id !== id; i++) {} return '<span class="rond" style="background-color:' + COULEURS[i % COULEURS.length] + '">' + esc(nom(id).charAt(0).toUpperCase()) + "</span>";
  }
  function voix(n) { return n + " voix"; }
  function visages(l, faits) { var s = "", i; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id) + (faits && faits.indexOf(l[i].id) >= 0 ? FAIT : "") + '<span class="nom">' + esc(nom(l[i].id)) + "</span></span>"; return '<div class="milieu gens' + (l.length <= 10 ? " peu" : "") + '">' + s + "</div>"; }

  // Les votes, dans un ordre qui garde le suspense : une voix chacun à tour de rôle, le plus désigné toujours en dernier.
  function bulletins(e) {
    var l = [], k, i, reste = [], qui = {}, ordre = []; for (k in e.voix) ordre.push(k); ordre.sort(function (a, b) { return e.voix[a] - e.voix[b]; });
    if (e.qui) for (k in e.qui) (qui[e.qui[k]] = qui[e.qui[k]] || []).push(k);
    for (i = 0; i < ordre.length; i++) reste.push(e.voix[ordre[i]]);
    for (k = true; k;) { k = false; for (i = 0; i < ordre.length; i++) if (reste[i] > 0) { reste[i]--; l.push([qui[ordre[i]] ? qui[ordre[i]].shift() : "", ordre[i]]); k = true; } }
    return l;
  }
  function resultat(e, temps) {
    var l = bulletins(e), pas = Math.min(600, 6000 / Math.max(1, l.length)), n = Math.min(l.length, Math.floor(temps / pas)), i, k, c = {}, s = "", g = e.gens, serre;
    if (temps < l.length * pas + 900) { // le même calcul est dans jeu.js (attenteTV)
      if (n !== poses) { if (n > 0 && poses >= 0) Sons.jouer("pop", { vitesse: 1 + n * .04 }); poses = n; }
      for (i = 0; i < l.length; i++) c[l[i][1]] = c[l[i][1]] || []; for (i = 0; i < n; i++) c[l[i][1]].push(i); k = 0; for (i in c) k++; serre = k > 8;
      for (i = 0; i < g.length; i++) if (c[g[i].id]) { s += '<div class="urne">' + rond(g[i].id) + "<b>" + esc(nom(g[i].id)) + "</b><strong>" + (c[g[i].id].length || "") + "</strong><div>"; for (k = 0; k < c[g[i].id].length; k++) s += "<em" + (c[g[i].id][k] === n - 1 ? "" : ' style="animation:none"') + ">" + (l[c[g[i].id][k]][0] ? rond(l[c[g[i].id][k]][0]) : '<span class="rond jeton"></span>') + "</em>"; s += "</div></div>"; }
      return { cle: "v" + n, bas: "Les votes tombent…", html: '<div class="milieu gens' + (serre ? " serre" : "") + '">' + s + "</div>" };
    }
    if (poses !== 1000) { poses = 1000; Sons.jouer("revele"); if (e.elus.length) Sons.jouer("applaudir", { volume: .4, dans: .4 }); }
    for (i = 0; i < e.elus.length && i < 5; i++) s += '<div class="elu">' + rond(e.elus[i]) + "<b>" + esc(nom(e.elus[i])) + '</b><span class="voix">' + voix(e.voix[e.elus[i]]) + "</span></div>";
    return { cle: "r", bas: e.accuse ? e.elus.indexOf(e.accuse) < 0 ? "La défense de " + esc(nom(e.accuse)) + " a marché !" : "La défense n'a pas suffi" : e.elus.length > 1 ? "Égalité" : "", html: '<div class="milieu' + (e.elus.length > 1 ? " plusieurs" : "") + '">' + (s || '<p class="rate">Personne ne sort du lot</p>') + "</div>" };
  }
  function dossier(e, id) { var m = null, i, n; for (i = 0; i < e.histoire.length; i++) { n = e.histoire[i].voix[id] || 0; if (n > (m ? m.n : 0)) m = { q: e.histoire[i].q, n: n }; } return m; }
  function contenu(e, temps) {
    var l, s = "", i, d;
    if (e.phase === "vote") return { bas: e.accuse ? "Second vote : la défense de " + esc(nom(e.accuse)) + " vous a-t-elle convaincus ?" : e.faits.length + (e.faits.length > 1 ? " votes" : " vote") + " sur " + e.gens.length, html: visages(e.gens, e.faits) };
    if (e.phase === "defense") return { bas: "On revote juste après", html: '<div class="milieu defend"><div class="elu">' + rond(e.accuse) + "<b>" + esc(nom(e.accuse)) + '</b><span class="voix">' + voix(e.avant) + ", défends-toi !</span></div>" + '<span class="compte" id="compte"></span></div>' };
    if (e.phase === "resultat") return resultat(e, temps);
    l = e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; });
    for (i = 0; i < l.length; i++) { d = dossier(e, l[i].id); s += '<div class="score' + (e.gagnants.indexOf(l[i].id) >= 0 ? " gagne" : "") + '">' + rond(l[i].id) + "<b>" + esc(nom(l[i].id)) + "</b><small>" + (d ? esc(d.q) : "Jamais désigné") + "</small><i>" + e.points[l[i].id] + "</i></div>"; }
    return { bas: "", html: '<div class="milieu gens' + (l.length > 8 ? " court" : "") + '">' + s + "</div>" };
  }
  function attente() {
    var l = t.gens || [], s = "", i; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id) + '<span class="nom">' + esc(l[i].pseudo) + "</span></span>";
    return '<div class="milieu attente"><img class="logo" src="../commun/objets/qui-de-nous.png" alt=""><p>Sur ton téléphone, ouvre Qui de nous ? et entre ce code</p><span class="code">' + esc(t.code) + '</span><div class="gens">' + s + "</div></div>";
  }
  function texte(id, x) { var e = $(id); if (e.innerHTML !== x) e.innerHTML = x; }
  function battre() {
    if (!t) return; var e = t.etat, c, cle, x, h = +new Date(), reste, m = $("minuteur");
    if (t.phase !== "jeu" || !e || !e.phase) { cle = "attente" + JSON.stringify(t.gens); if (cle !== vu) { vu = cle; etape = ""; document.body.className = "debut"; texte("numero", ""); texte("minuteur", ""); texte("question", ""); texte("bas", ""); $("scene").innerHTML = attente(); } return; }
    c = [e.id, e.tour, e.phase].join(".");
    if (c !== etape) { depuis = etape ? h : 0; etape = c; poses = depuis ? -1 : 1000; sec = -1; if (e.phase === "vote") Sons.jouer("papier"); if (e.phase === "defense") Sons.jouer("cloche"); if (e.phase === "fin") Sons.fin(e.id); }
    x = contenu(e, h - depuis); cle = c + (x.cle || e.faits.join()) + JSON.stringify(t.gens);
    if (cle !== vu) {
      vu = cle; document.body.className = ""; $("scene").innerHTML = x.html; texte("numero", e.phase === "fin" ? "" : e.numero + " / " + e.total);
      texte("question", e.phase === "fin" ? "<small>Classement</small>" + (e.gagnants.length === 1 ? esc(nom(e.gagnants[0])) + " connaît le mieux le groupe" : e.gagnants.length ? "Égalité" : "Personne n'est d'accord") : "<small>Qui de nous</small>" + esc(e.question) + "&nbsp;?"); $("question").className = e.phase !== "fin" && e.question.length > 55 ? "longue" : "";
    }
    texte("bas", coupe ? "Plus de réseau. La TV réessaie…" : x.bas);
    reste = e.phase === "defense" ? Math.max(0, Math.ceil((e.fin - t.maintenant()) / 1000)) : null;
    if (reste !== null && reste !== sec) { if ($("compte")) $("compte").innerHTML = reste; Sons.decompte(c, reste); if (!reste && sec > 0) { $("eclair").className = ""; void $("eclair").offsetWidth; $("eclair").className = "oui"; } sec = reste; }
    if (reste !== null && $("compte") && !$("compte").innerHTML) $("compte").innerHTML = reste;
  }
  t = TeleTV.ouvrir({ jeu: "qui-de-nous", etat: function () { setTimeout(battre, 0); }, gens: function () { setTimeout(battre, 0); }, message: function () {}, lien: function (l) { coupe = l === "coupe"; } });
  if (!t) return; battre(); setInterval(battre, 100);
})();
