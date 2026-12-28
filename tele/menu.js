// Le menu de la TV, le même dans tous les jeux : volume, plein écran, quitter. ES5, sans grid ni gap.
// À la souris : le bouton rond paraît dès qu'elle bouge. À la télécommande ou au clavier : Retour, Échap ou M. Flèches haut et bas : le volume, sans ouvrir le menu.
// Un téléphone peut aussi le régler (bouton du son pendant une partie) : TeleTV donne ses messages « _regler » à MenuTV.regler.
var MenuTV = (function () {
  "use strict";
  if (/[?&]essai=1/.test(location.search)) return { regler: function () {} }; // TV simulée : le téléphone garde la main
  var bouton, menu = null, jauge = null, cacher = 0, partir = 0, code = /\/tv\/[^\/]*$/.test(location.pathname);
  function fait(n, c, t) { var e = document.createElement(n); if (c) e.className = c; if (t) e.appendChild(document.createTextNode(t)); return e; }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function style() {
    var s = fait("style"); s.appendChild(document.createTextNode(
      ".mt-rond{position:fixed;z-index:120;right:2.4vw;top:2.4vw;width:4.4vw;height:4.4vw;min-width:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:rgba(10,10,14,.72);color:#fff;opacity:0;pointer-events:none;cursor:pointer;-webkit-transition:opacity .25s;transition:opacity .25s}" +
      ".mt-rond.vu{opacity:1;pointer-events:auto}.mt-rond svg{display:block;width:52%;height:52%;margin:auto}" +
      ".mt-fond{position:fixed;z-index:121;left:0;top:0;right:0;bottom:0;background:rgba(6,6,10,.72);-webkit-animation:mt-fondu .2s;animation:mt-fondu .2s}" +
      ".mt-boite{position:absolute;right:0;top:0;bottom:0;width:36vw;min-width:320px;max-width:100%;padding:4vw 3vw;background:#15151b;color:#fff;font:500 2.2vw/1.25 'Host Grotesk',Arial,sans-serif;overflow:auto;-webkit-animation:mt-entre .32s cubic-bezier(.2,.9,.3,1);animation:mt-entre .32s cubic-bezier(.2,.9,.3,1)}" +
      ".mt-boite h2{margin:0 0 2vw;font-size:3.2vw;line-height:1;font-weight:700;letter-spacing:-.03em}" +
      ".mt-boite button{display:block;position:relative;width:100%;min-height:5vw;margin:0 0 .9vw;padding:.8vw 1.6vw;border:0;border-radius:1vw;background:#26262f;color:#fff;font:inherit;text-align:left;cursor:pointer}" +
      ".mt-boite button:focus{outline:.35vw solid #fff;outline-offset:.2vw}.mt-boite .mt-quitter{margin-top:2.2vw}" +
      ".mt-barre{display:block;height:.7vw;margin-top:.7vw;border-radius:1vw;background:#000;overflow:hidden}.mt-barre i{display:block;height:100%;background:#fff;-webkit-transition:width .15s;transition:width .15s}" +
      ".mt-boite p{margin:1.6vw 0 0;color:#b9b9c4;font-size:1.5vw}" +
      ".mt-jauge{position:fixed;z-index:122;left:50%;top:5vw;width:30vw;margin-left:-15vw;padding:1.2vw 1.6vw;border-radius:1.2vw;background:rgba(10,10,14,.86);color:#fff;font:600 1.8vw/1.2 'Host Grotesk',Arial,sans-serif}" +
      "@media(max-width:900px){.mt-boite{font-size:17px}.mt-boite h2{font-size:26px}.mt-boite p{font-size:15px}.mt-boite button{min-height:52px;border-radius:14px}.mt-barre{height:8px}.mt-jauge{font-size:16px}}" +
      "@-webkit-keyframes mt-entre{from{-webkit-transform:translateX(100%)}}@keyframes mt-entre{from{transform:translateX(100%)}}@-webkit-keyframes mt-fondu{from{opacity:0}}@keyframes mt-fondu{from{opacity:0}}")); document.head.appendChild(s);
  }
  function pour(v) { return Math.round(v * 100); }
  function barre(v) { var b = fait("span", "mt-barre"), i = fait("i"); i.style.width = pour(v) + "%"; b.appendChild(i); return b; }
  function changer(cle, pas) { Sons.volume(cle, Math.max(0, Math.min(1, Math.round((Sons.volume(cle) + pas) * 10) / 10))); if (cle === "vb") Sons.jouer("pop", { force: true }); }
  // Le volume général : musique et bruitages ensemble.
  function regler(pas) {
    changer("vm", pas); changer("vb", pas); if (menu) return remplir();
    if (jauge) document.body.removeChild(jauge); jauge = fait("div", "mt-jauge", Sons.volume("vm") ? "Volume" : "Son coupé"); jauge.appendChild(barre(Sons.volume("vm"))); document.body.appendChild(jauge);
    clearTimeout(cacher); cacher = setTimeout(function () { if (jauge) document.body.removeChild(jauge); jauge = null; }, 1600);
  }
  /* ---------- Quitter ---------- */
  function haut() { try { return window.top !== window && window.top.document ? window.top : window; } catch (e) { return window; } }
  // La TV oublie cette partie et montre un nouveau code. Les téléphones, eux, continuent.
  function autre() { try { if (typeof Acces !== "undefined") { Acces.memo("mien", null); Acces.memo("code", null); } haut().history.replaceState(null, "", "?"); } catch (e) { partir = 1; } Sons.musique(null); location.replace("../tv/?neuf=1"); }
  function accueil() { haut().location.href = haut().location.href.replace(/[^\/]*\/[^\/]*$/, ""); }
  function plein() { var d = haut().document, e = d.documentElement; try { if (d.fullscreenElement) d.exitFullscreen(); else e.requestFullscreen()["catch"](function () {}); } catch (x) { partir = 0; } fermer(); }

  /* ---------- Le menu ---------- */
  var ici = 0, boutons = [];
  function remplir() {
    var b = menu.firstChild; b.innerHTML = ""; boutons = []; b.appendChild(fait("h2", "", "Menu"));
    function un(t, fn, c) { var x = fait("button", c, t); x.type = "button"; x.onclick = fn; b.appendChild(x); boutons.push(x); return x; }
    function volume(t, cle) { var x = un(t + " : " + (Sons.volume(cle) ? pour(Sons.volume(cle)) + " %" : "coupé"), function (e) { var r = x.getBoundingClientRect(); changer(cle, e.clientX && e.clientX < r.left + r.width / 2 ? -.1 : .1); remplir(); }); x.pas = function (p) { changer(cle, p); remplir(); }; x.appendChild(barre(Sons.volume(cle))); }
    un("Reprendre", fermer); volume("Musique", "vm"); volume("Bruitages", "vb");
    if (haut().document.fullscreenEnabled) un(haut().document.fullscreenElement ? "Quitter le plein écran" : "Plein écran", plein);
    if (!code) un("Quitter la partie sur cette TV", autre, "mt-quitter"); un("Retour au menu des jeux", accueil, code ? "mt-quitter" : "");
    b.appendChild(fait("p", "", code ? "Flèches gauche et droite pour régler le volume." : "Flèches gauche et droite pour régler le volume. Quitter ici n'arrête pas la partie sur les téléphones."));
    boutons[Math.min(ici, boutons.length - 1)].focus();
  }
  function ouvrir() { if (menu) return; ici = 0; bouton.className = "mt-rond"; menu = fait("div", "mt-fond"); menu.appendChild(fait("div", "mt-boite")); menu.onclick = function (e) { if (e.target === menu) fermer(); }; document.body.appendChild(menu); remplir(); }
  function fermer() { if (menu) document.body.removeChild(menu); menu = null; }
  function touche(e) {
    var k = e.keyCode, retour = k === 27 || k === 461 || k === 10009 || e.key === "GoBack" || e.key === "BrowserBack", saisie = document.getElementById(code ? "saisie" : "entree"), tape = saisie && saisie.style.display !== "none";
    if (!menu) {
      if (tape || e.ctrlKey || e.metaKey || e.altKey) return;
      if (retour || !code && k === 77) ouvrir(); else if (!code && (k === 38 || k === 40)) regler(k === 38 ? .1 : -.1); else return;
    } else if (retour || k === 77) fermer();
    else if (k === 38 || k === 40) { ici = (ici + (k === 38 ? boutons.length - 1 : 1)) % boutons.length; boutons[ici].focus(); }
    else if (k === 37 || k === 39) { if (boutons[ici].pas) boutons[ici].pas(k === 37 ? -.1 : .1); }
    else if (k === 13 || k === 32) { if (boutons[ici].pas) boutons[ici].pas(.1); else boutons[ici].click(); }
    else return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }
  style(); bouton = fait("button", "mt-rond"); bouton.type = "button"; bouton.setAttribute("aria-label", "Menu : volume, quitter"); bouton.setAttribute("tabindex", "-1"); bouton.innerHTML = svg("M4 7h16M4 12h16M4 17h16"); bouton.onclick = ouvrir; document.body.appendChild(bouton);
  var dernier = 0; function bouge() { if (menu) return; bouton.className = "mt-rond vu"; clearTimeout(dernier); dernier = setTimeout(function () { bouton.className = "mt-rond"; }, 3000); }
  document.addEventListener("mousemove", bouge); document.addEventListener("touchstart", bouge); document.addEventListener("keydown", touche, true);
  return { regler: function (x) { if (x && x.quitter) autre(); else regler(x && x.pas < 0 ? -.1 : .1); }, ouvrir: ouvrir };
})();
