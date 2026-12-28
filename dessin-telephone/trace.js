// Un dessin écrit en une courte suite de lettres, pour voyager en un seul message. Vieux JavaScript (ES5) : la TV s'en sert aussi.
// Chaque trait : « . », couleur, épaisseur, premier point (2 lettres pour x, 2 pour y), puis 2 lettres par point : l'écart avec le précédent.
// Les points tombent sur une grille de 4 en 4 (feuille de 1200 x 1000, voir ../dessin/toile.js).
var Trace = (function () {
  "use strict";
  var LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", PAS = 4, LOIN = 31, MAX = 7400; // MAX : l'encre d'un dessin ; un message de secours s'arrête à 8 000 lettres
  var COULEURS = 10, TAILLES = 3;
  function coder(traits) {
    var r = "", i, j, k, n, p, x, y, a, b, dx, dy;
    for (i = 0; i < traits.length; i++) {
      p = traits[i].p; x = Math.round(p[0] / PAS); y = Math.round(p[1] / PAS);
      r += "." + traits[i].c + traits[i].e + LETTRES.charAt(x >> 6) + LETTRES.charAt(x & 63) + LETTRES.charAt(y >> 6) + LETTRES.charAt(y & 63);
      for (j = 2; j + 1 < p.length; j += 2) {
        a = Math.round(p[j] / PAS); b = Math.round(p[j + 1] / PAS); n = Math.max(1, Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y)) / LOIN));
        for (k = n; k > 0; k--) { dx = Math.round((a - x) / k); dy = Math.round((b - y) / k); r += LETTRES.charAt(dx + LOIN) + LETTRES.charAt(dy + LOIN); x += dx; y += dy; }
      }
    }
    return r;
  }
  function borne(v, max) { return Math.max(0, Math.min(max, v)); }
  // Rend une liste de traits. Un texte abîmé donne un dessin incomplet, jamais une erreur.
  function decoder(texte) {
    var l = String(texte || "").slice(0, MAX + 200).split("."), r = [], i, j, t, x, y, p;
    function v(k) { return Math.max(0, LETTRES.indexOf(t.charAt(k))); }
    for (i = 1; i < l.length; i++) {
      t = l[i]; if (t.length < 6) continue; x = v(2) * 64 + v(3); y = v(4) * 64 + v(5); p = [borne(x * PAS, 1200), borne(y * PAS, 1000)];
      for (j = 6; j + 1 < t.length; j += 2) { x += v(j) - LOIN; y += v(j + 1) - LOIN; p.push(borne(x * PAS, 1200), borne(y * PAS, 1000)); }
      r.push({ c: borne(+t.charAt(0) || 0, COULEURS - 1), e: borne(+t.charAt(1) || 0, TAILLES - 1), p: p });
    }
    return r;
  }
  // Refait le dessin sous les yeux de tous, en « duree » ms. Rend une fonction qui l'arrête.
  function rejouer(feuille, traits, duree) {
    var total = 0, fait = 0, i = 0, j = 0, debut = +new Date(), arret = false;
    for (var k = 0; k < traits.length; k++) total += traits[k].p.length / 2;
    feuille.remplacer([]);
    function tour() {
      if (arret) return; var but = duree ? total * Math.min(1, (new Date() - debut) / duree) : total, s, o;
      while (fait < but && i < traits.length) {
        s = traits[i]; if (j === 0) { feuille.ordre([0, s.c, s.e, s.p[0], s.p[1]]); j = 2; fait++; }
        o = [1]; while (j < s.p.length && fait < but) { o.push(s.p[j], s.p[j + 1]); j += 2; fait++; }
        if (o.length > 1) feuille.ordre(o);
        if (j >= s.p.length) { feuille.ordre([4]); i++; j = 0; }
      }
      if (i < traits.length) setTimeout(tour, 30);
    }
    tour(); return function () { arret = true; };
  }
  return { coder: coder, decoder: decoder, rejouer: rejouer, MAX: MAX, PAS: PAS };
})();
