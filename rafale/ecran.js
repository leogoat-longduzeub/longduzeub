// L'image de la TV. Elle se dessine avec l'état de la partie, l'heure commune et les nouvelles rapides des téléphones.
//   var e = Ecran.creer(element, { heure: function () {}, photo: function (id) { return "data:…" ou "" } });
//   e.etat(etat) ; e.direct(id, { n, p, f, x }) ; e.taille() ; e.arreter()
// n = manche, p = avancée de 0 à 1 (ou nombre de coups), f = a fini, x = endroit où la voiture s'est arrêtée.
// Vieux JavaScript (ES5) pour les TV anciennes. Tout texte venant d'un joueur passe par propre().
var Ecran = (function () {
  "use strict";
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function creer(cadre, o) {
    var J = Infos.JEUX, D = Dessins, e = null, vue = "", directs = {}, vivant = true, refs = {}, paris = {};
    cadre.className += " re-cadre";
    var re = document.createElement("div"); re.className = "re"; cadre.appendChild(re);
    re.innerHTML = '<div class="re-haut"><span class="g"></span><span class="m"></span><span class="d"></span></div><div class="re-centre"></div><div class="re-bas"></div><div class="re-sec" style="display:none"></div><div class="re-pause" style="display:none"><b>Pause</b>L\'hôte reprend sur son téléphone</div>';
    var haut = re.childNodes[0], centre = re.childNodes[1], bas = re.childNodes[2], sec = re.childNodes[3], voile = re.childNodes[4];
    function taille() { var l = cadre.clientWidth, h = cadre.clientHeight, z = Math.min(l / 1600, h / 900); if (!z) return; re.style.webkitTransform = re.style.transform = "translate(" + (l - 1600 * z) / 2 + "px," + (h - 900 * z) / 2 + "px) scale(" + z + ")"; }
    function gens(id) { for (var i = 0; i < e.gens.length; i++) if (e.gens[i].id === id) return e.gens[i]; return { pseudo: "?", c: 0 }; }
    function teinte(g) { return Infos.TEINTES[g.c % 12]; }
    function rond(g, plus) { var p = o.photo ? o.photo(g.id) : ""; return '<span class="re-rond" style="border-color:' + teinte(g) + ";" + (plus || "") + '">' + (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p || "") ? '<img alt="" src="' + p + '">' : propre(String(g.pseudo).charAt(0).toUpperCase())) + "</span>"; }
    function pose(n, x, v) { if (n && n["_" + x] !== v) { n["_" + x] = v; if (x === "texte") n.textContent = v; else if (x === "classe") n.className = v; else if (x === "html") n.innerHTML = v; else n.style[x] = v; } }
    function bouge(n, v) { if (n && n._t !== v) { n._t = v; n.style.webkitTransform = n.style.transform = v; } }

    /* ---- Les joueurs, en bas */
    function jetons() {
      var n = e.gens.length, l = Math.min(200, 1500 / n), s = "", i, k, g, v; refs.jetons = {};
      for (i = 0; i < n; i++) { g = e.gens[i]; v = ""; for (k = 0; k < e.vies; k++) v += "<i>" + D.svg(D.coeur(k < g.vies)) + "</i>";
        s += '<span class="re-jeton' + (g.vies > 0 ? "" : " mort") + '" style="width:' + l + 'px">' + rond(g) + (g.vies > 0 ? "" : '<span class="re-spectre">' + D.svg(D.fantome()) + "</span>") + '<span class="re-ok">' + D.svg('<path d="M15 55 40 80 86 24" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>') + "</span><b>" + propre(g.pseudo) + '</b><span class="re-vies">' + v + "</span></span>"; }
      bas.innerHTML = s; for (i = 0; i < n; i++) refs.jetons[e.gens[i].id] = bas.childNodes[i];
    }
    function vivants() { var i, n = 0; for (i = 0; i < e.gens.length; i++) if (e.gens[i].vies > 0) n++; return n; }
    function actifs() { var l = [], i; for (i = 0; i < e.gens.length; i++) if (!e.gens[i].parti) l.push(e.gens[i]); return l; }
    function entete(g, m, d) { pose(haut.childNodes[0], "texte", g); pose(haut.childNodes[1], "texte", m); pose(haut.childNodes[2], "texte", d); }

    /* ---- Une manche : un écran fixe, puis de petits changements à chaque image */
    function annonce() {
      var j = J[e.jeu]; centre.innerHTML = '<div class="re-logo">' + D.icone(e.jeu) + '</div><div class="re-annonce"><h2>' + propre(j.nom) + "</h2><p>" + propre(j.consigne) + "</p></div>";
    }
    function mot(t) { return '<div class="re-mot">' + (t || "") + "</div>"; }
    var MONTER = {
      feu: function () { return '<div class="re-feu"></div>' + mot("Touche ton téléphone quand c'est vert"); },
      suite: function (d) { var s = "", i; for (i = 0; i < 4; i++) s += '<div class="re-pad" style="left:' + (170 + i * 330) + 'px">' + D.svg(D.forme(i)) + "</div>"; return s + mot("Retiens bien la suite…"); },
      troupeau: function (d) { var s = "", i, b; for (i = 0; i < d.betes.length; i++) { b = d.betes[i]; s += '<div class="re-bete" style="left:' + (100 + b.c % 10 * 142 + b.dx) + "px;top:" + (64 + Math.floor(b.c / 10) * 108 + b.dy) + 'px">' + D.svg(D.bete(b.k)) + "</div>"; } return '<div class="re-mot" style="top:-6px">Combien de ' + Infos.BETES[d.cible] + " ?</div><div>" + s + "</div>"; },
      chrono: function (d) { return '<div class="re-chiffres">0,0</div>' + mot("Arrête-toi à " + d.cible / 1000 + " secondes"); },
      intrus: function () { return '<div class="re-grille"></div><div class="re-mot" style="left:1130px;right:40px;top:200px"></div>'; },
      vide: function () { var l = actifs(), h = Math.min(120, 540 / l.length), v = Math.min(118, h * 1.12), s = "", i; for (i = 0; i < l.length; i++) s += '<div class="re-voie" style="top:' + (i * h + 4) + "px;height:" + (h - 10) + 'px"><span class="nom" style="font-size:' + Math.min(30, h * .5) + 'px;line-height:' + (h - 14) + 'px;top:0">' + propre(l[i].pseudo) + '</span><div class="auto" style="width:' + v + "px;height:" + v + "px;margin-bottom:" + -v * .13 + 'px">' + D.svg(D.voiture(teinte(l[i]))) + '</div><span class="dit"></span></div>'; refs.larg = v; return s; }
    };
    function pistes() { var l = actifs(), h = Math.min(100, 540 / l.length), r = h - 12, s = "", i; for (i = 0; i < l.length; i++) s += '<div class="re-piste" style="top:' + (i * h + (540 - h * l.length) / 2) + "px;height:" + r + 'px"><span class="fil" style="background:' + teinte(l[i]) + '"></span><span class="fin"></span><span class="val" style="right:' + (r + 26) + 'px;line-height:' + r + "px;font-size:" + Math.min(44, r * .7) + 'px"></span>' + rond(l[i], "width:" + r + "px;height:" + r + "px;line-height:" + (r - 12) + "px;font-size:" + r * .5 + "px") + "</div>"; refs.r = r; return s; }
    var SUIVRE = {
      feu: function (d, t) { var c = "", i, m = "ATTENDS"; if (t >= d.vert) { c = " vert"; m = "VERT !"; } else for (i = 0; i < d.leurres.length; i++) if (t >= d.leurres[i].t && t < d.leurres[i].t + 700) { c = " " + d.leurres[i].c; m = "PAS ENCORE"; } pose(centre.firstChild, "classe", "re-feu" + c); pose(centre.firstChild, "texte", m); centre.firstChild.style.fontSize = m.length > 8 ? "60px" : ""; },
      suite: function (d, t) { var k = Math.floor(t / d.pas), a = k < d.suite.length && t % d.pas < d.pas * .68 && t >= 0 ? d.suite[k] : -1, i; for (i = 0; i < 4; i++) pose(centre.childNodes[i], "classe", "re-pad" + (i === a ? " allume" : "")); pose(centre.childNodes[4], "texte", t < Infos.vue("suite", d) ? "Retiens bien la suite…" : "À vous ! Refaites la suite de " + d.suite.length + " couleurs"); },
      troupeau: function (d, t) { var i, l = centre.childNodes[1]; if (t > d.voir) { pose(l, "display", "none"); pose(centre.firstChild, "html", '<div style="font-size:90px;line-height:110px;padding-top:180px">Combien de ' + Infos.BETES[d.cible] + " ?<br>Répondez !</div>"); return; } for (i = 0; i < d.betes.length; i++) bouge(l.childNodes[i], "translate(" + (d.betes[i].sens * 26 * Math.sin(t / 700 + i)).toFixed(1) + "px," + (-16 * Math.abs(Math.sin(t / 260 + i * 1.7))).toFixed(1) + "px)"); },
      chrono: function (d, t) { pose(centre.firstChild, "texte", t < d.visible ? (t / 1000).toFixed(1).replace(".", ",") : "?"); },
      intrus: function (d, t) { var k = Math.max(0, Math.min(2, Math.floor(t / d.pas))), i, s = ""; if (refs.k === k) return; refs.k = k; for (i = 0; i < 4; i++) s += '<em style="left:-74px;top:' + i * 144 + 'px">' + (i + 1) + "</em>"; for (i = 0; i < 16; i++) s += '<span style="left:' + i % 4 * 144 + "px;top:" + Math.floor(i / 4) * 144 + 'px">' + D.svg(D.caseIntrus(d.grilles[k], i)) + "</span>"; centre.childNodes[0].innerHTML = s; centre.childNodes[1].innerHTML = "Grille " + (k + 1) + "<br>sur 3"; },
      vide: function (d, t) { var l = actifs(), i, v, x, w = 1280 - refs.larg, q; for (i = 0; i < l.length; i++) { v = centre.childNodes[i]; q = directs[l[i].id]; x = q && q.x != null ? q.x : Infos.ou(d, t); if (x <= 1) { bouge(v.childNodes[1], "translateX(" + (x * w).toFixed(1) + "px)"); if (q && q.x != null) pose(v.childNodes[2], "texte", ((1 - x) * 100).toFixed(1).replace(".", ",") + " m"); } else { q = Math.min(1, (t - d.temps) / 500); if (q < 0) q = 1; bouge(v.childNodes[1], "translate(" + (w + refs.larg * (.75 + q * .5)) + "px," + q * q * 160 + "px) rotate(" + q * 100 + "deg)"); pose(v.childNodes[1], "opacity", q >= 1 ? "0" : "1"); if (q >= 1) pose(v.childNodes[2], "texte", "Tombé !"); } } }
    };
    function course(t) {
      var l = actifs(), i, q, p, v, max = 40, m = e.jeu === "martele" || e.jeu === "secouer";
      if (m) for (i = 0; i < l.length; i++) { q = directs[l[i].id]; if (q && q.p * 1.3 > max) max = q.p * 1.3; }
      for (i = 0; i < l.length; i++) { q = directs[l[i].id]; p = q && q.p || 0; v = centre.childNodes[i]; pose(v.childNodes[2], "texte", m ? p || "" : q && q.f ? "Fini !" : ""); p = Math.min(1, m ? p / max : p); p = p * (1460 - refs.r); bouge(v.childNodes[3], "translateX(" + p.toFixed(0) + "px)"); pose(v.childNodes[0], "width", (p + refs.r / 2).toFixed(0) + "px"); }
    }

    /* ---- Classement de la manche et fin */
    function bilan() {
      var l = e.bilan, n = l.length, col = n > 6 ? 2 : 1, parCol = Math.ceil(n / col), h = Math.min(82, (e.inverse ? 430 : 470) / parCol), s = "", i, r, g, x, y, perdus = [], sortis = [], t = .25, L = col === 2 ? 720 : 980;
      for (i = 0; i < n; i++) { r = l[i]; g = gens(r.id); x = col === 2 ? 70 + Math.floor(i / parCol) * 740 : 310; y = i % parCol * h + (e.inverse ? 34 : 0); if (r.perd) (r.sort ? sortis : perdus).push(propre(g.pseudo));
        s += '<div class="re-rang' + (r.perd ? " perd" : "") + (r.fantome ? " mort" : "") + '" style="left:' + x + "px;top:" + y + "px;width:" + L + "px;-webkit-animation-delay:" + (i * t + .2) + "s;animation-delay:" + (i * t + .2) + 's"><span class="n">' + (i + 1) + "</span>" + rond(g) + '<span class="p">' + propre(g.pseudo) + (r.fantome ? " (fantôme)" : "") + '</span><span class="s">' + propre(r.dit) + "</span></div>"; }
      function et(a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0]; }
      if (e.inverse) s = '<div class="re-surprise">Surprise ! C\'est le premier qui perd</div>' + s;
      x = e.egal ? "Égalité, personne ne perd" : sortis.length ? et(sortis) + (sortis.length > 1 ? " sont éliminés !" : " est éliminé !") + (perdus.length ? " " + et(perdus) + (perdus.length > 1 ? " perdent" : " perd") + " une vie." : "") : perdus.length ? et(perdus) + (perdus.length > 1 ? " perdent" : " perd") + " une vie" : "";
      // « est éliminé » suppose un genre : on écrit donc « quitte la course ».
      x = x.replace(" sont éliminés !", " quittent la course !").replace(" est éliminé !", " quitte la course !");
      centre.innerHTML = s + '<div class="re-verdict" style="font-size:' + (x.length > 42 ? 42 : 62) + "px;-webkit-animation-delay:" + (n * t + .4) + "s;animation-delay:" + (n * t + .4) + 's">' + x + "</div>";
    }
    function fin() {
      var p = e.podium, s = "", i, g, C = ["#ff5265", "#4d9dff", "#2fd68c", "#ffc93c", "#b06bff"], X = [650, 330, 970], H = [330, 235, 170], R = [150, 120, 110];
      for (i = 0; i < 26; i++) s += '<div class="re-confetti" style="left:' + (i * 61 + 20) + "px;top:-160px;background:" + C[i % 5] + ";-webkit-animation-delay:-" + (i * 1.7 % 4) + "s;animation-delay:-" + (i * 1.7 % 4) + "s;-webkit-animation-duration:" + (3 + i % 4 * .6) + "s;animation-duration:" + (3 + i % 4 * .6) + 's"></div>';
      for (i = 0; i < Math.min(3, p.length); i++) { g = gens(p[i]); s += '<div class="re-marche" style="left:' + X[i] + "px;height:" + H[i] + "px;-webkit-animation-delay:" + (1.2 - i * .4) + "s;animation-delay:" + (1.2 - i * .4) + 's">' + rond(g, "width:" + R[i] + "px;height:" + R[i] + "px;margin-left:" + -R[i] / 2 + "px;top:" + -(R[i] + 62) + "px;font-size:" + R[i] * .5 + "px;line-height:" + (R[i] - 12) + "px") + '<b style="top:-56px">' + propre(g.pseudo) + "</b>" + (i + 1) + "</div>"; }
      centre.innerHTML = s;
    }

    /* ---- Le duel : les deux derniers face à face, les autres parient */
    function pari() {
      var a = gens(e.duel[0]), b = gens(e.duel[1]), s = "", i, g, X = [430, 1170]; for (i = 0; i < 2; i++) { g = i ? b : a; s += '<div class="re-duel" style="left:' + (X[i] - 260) + 'px">' + rond(g, "width:220px;height:220px;font-size:110px;line-height:208px") + "<b>" + propre(g.pseudo) + '</b><span></span></div>'; }
      centre.innerHTML = s + '<div class="re-contre">contre</div><div class="re-mot" style="top:486px">Les éliminés parient sur leur téléphone</div>'; refs.duel = [centre.childNodes[0], centre.childNodes[1]];
    }
    function compterParis() { var n = [0, 0], k, i; for (k in paris) for (i = 0; i < 2; i++) if (paris[k] === e.duel[i]) n[i]++; for (i = 0; i < 2; i++) pose(refs.duel[i].lastChild, "texte", n[i] ? n[i] + (n[i] > 1 ? " paris" : " pari") : ""); }

    /* ---- Avant la partie : le code et ceux qui sont arrivés */
    function salle(gens, code) {
      var n = gens.length, l = Math.min(200, 1480 / Math.max(1, n)), s = "", i, k = JSON.stringify([code, gens]); if (e || k === vue) return; vue = k;
      entete("", "", ""); pose(sec, "display", "none"); centre.innerHTML = '<div class="re-logo" style="left:200px;top:-20px;width:400px;height:400px"><img alt="" src="../commun/objets/rafale.png" style="width:100%"></div><div class="re-annonce" style="left:680px;top:0"><h2>Mini-jeux en rafale</h2><p>Code de la partie</p><div class="re-code">' + propre(code) + '</div></div><div class="re-mot">' + (n < 2 ? "Rejoignez la partie sur vos téléphones" : "L'hôte peut lancer la partie") + "</div>";
      for (i = 0; i < n; i++) s += '<span class="re-jeton" style="width:' + l + 'px">' + rond({ id: gens[i].id, pseudo: gens[i].pseudo, c: i }) + "<b>" + propre(gens[i].pseudo) + "</b></span>"; bas.innerHTML = s;
    }
    function dessiner() {
      if (!e) return; pose(voile, "display", e.pause ? "block" : "none"); if (e.pause && e.phase !== "bilan") return; var t = o.heure() - (e.t0 || 0), d = e.d, j = J[e.jeu], v, k, i, id, q;
      v = e.id + e.n + e.phase; if (e.phase === "jeu") v += t < -3000 ? "a" : t < 0 ? "r" + Math.ceil(-t / 1000) : "j";
      if (v !== vue) {
        if (o.phase) o.phase(e, t); vue = v; refs = {}; jetons(); pose(sec, "display", e.phase === "jeu" && t >= 0 ? "block" : "none");
        k = vivants(); 
        if (e.phase === "fin") { entete("", gens(e.podium[0]).pseudo + " gagne la rafale !", ""); fin(); }
        else if (e.phase === "pari") { entete("", "Duel final", ""); pari(); }
        else if (e.phase === "debut" || !j) { entete("", "Mini-jeux en rafale", ""); centre.innerHTML = mot("La rafale commence…"); }
        else {
          entete(e.gauche || (e.duel ? "Duel" : "Manche " + e.no), e.phase === "jeu" && t < -3000 ? "" : j.nom, e.droite || k + " en course"); // gauche et droite : posés par le tournoi
          if (e.phase === "bilan") bilan(); else if (t < -3000) annonce(); else if (t < 0) centre.innerHTML = '<div class="re-rebours">' + Math.ceil(-t / 1000) + "</div>" + mot(j.court);
          else centre.innerHTML = j.course ? pistes() : MONTER[e.jeu](d);
        }
      }
      if (e.phase === "jeu" && t >= 0) { if (j.course) course(t); else SUIVRE[e.jeu](d, t); bouge(sec, "scaleX(" + Math.max(0, 1 - t / (e.fin - e.t0)).toFixed(3) + ")"); pose(sec, "classe", "re-sec" + (e.fin - e.t0 - t < 3000 && e.jeu !== "feu" && e.jeu !== "chrono" ? " vite" : "")); for (id in refs.jetons) { q = directs[id]; i = refs.jetons[id]; pose(i, "classe", i.className.replace(" re-fait", "") + (q && q.f ? " re-fait" : "")); } }
      if (e.phase === "pari") compterParis();
    }
    function boucle() { if (!vivant) return; dessiner(); (window.requestAnimationFrame || function (f) { setTimeout(f, 40); })(boucle); }
    window.addEventListener("resize", taille); taille(); boucle();
    return {
      etat: function (n) { if (!n || !n.gens) { e = null; vue = ""; return; } if (!e || e.phase !== "pari" && n.phase === "pari") paris = {}; if (!e || e.n !== n.n || e.id !== n.id) directs = {}; else if (e.pause && !n.pause) vue = ""; e = n; },
      direct: function (id, q) { var a; if (!e || !q || q.n !== e.n || e.phase !== "jeu") return; a = directs[id] || (directs[id] = {}); if (typeof q.p === "number") a.p = q.p; if (typeof q.x === "number") a.x = q.x; if (q.f) a.f = 1; },
      pari: function (id, sur) { paris[id] = sur; }, salle: salle, photos: function () { if (e) jetons(); }, taille: taille, dessiner: dessiner, arreter: function () { vivant = false; window.removeEventListener("resize", taille); }
    };
  }
  return { creer: creer };
})();
