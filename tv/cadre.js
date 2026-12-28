// La TV ouvre l'écran d'un jeu dans un cadre plein écran : cette page reste dessous et prête son moteur de son, autorisé par un seul appui sur OK (voir « haute » dans ../commun/sons.js).
// ES5. Sans son possible, ou déjà dans un cadre, on change simplement de page.
var Cadre = (function () {
  "use strict";
  var cadre = null;
  // jeu : le nom du dossier, pour lancer sa musique. Rend faux s'il faut changer de page.
  function ouvrir(url, jeu, code) {
    if (window.top !== window) return false; if (!Sons.possible()) return false;
    cadre = document.createElement("iframe"); cadre.title = "Écran du jeu"; cadre.setAttribute("allow", "autoplay; fullscreen; screen-wake-lock");
    cadre.onload = function () { try { cadre.contentWindow.focus(); document.title = cadre.contentWindow.document.title; } catch (e) { location.replace(url); } }; // les touches de la télécommande vont au jeu
    cadre.src = url; if (jeu !== "braquage") Sons.entrer(jeu + "/"); else Sons.musique(null);
    document.getElementById("tv").style.display = "none"; document.body.appendChild(cadre);
    try { history.replaceState(null, "", "?code=" + code); } catch (e) { return true; } // recharger la page reprend la partie
    return true;
  }
  window.addEventListener("focus", function () { if (cadre) try { cadre.contentWindow.focus(); } catch (e) { return; } });
  return { ouvrir: ouvrir };
})();
