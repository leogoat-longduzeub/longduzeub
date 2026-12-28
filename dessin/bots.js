// Les bots de « Dessin en direct » (voir commun/essai.js). Ils savent dessiner quelques mots, buzzent et disent leur réponse à l'écran.
// Leurs réponses s'affichent sur le téléphone, et la tienne s'écrit : le bot qui dessine la compare à son mot.
const Bots = (() => {
  const pas = (x0, y0, x1, y1, n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 30))) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n]).flat();
  // Un trait : couleur, épaisseur, points [x, y, x, y…] reliés par des lignes droites, ou par un arc.
  const T = (c, e, ...p) => { const r = [p[0], p[1]]; for (let i = 2; i < p.length; i += 2) r.push(p[i - 2], p[i - 1], ...pas(p[i - 2], p[i - 1], p[i], p[i + 1])); return { c, e, p: r }; };
  const R = (c, e, x, y, rx, ry = rx, a = 0, b = 360) => { const n = Math.max(8, Math.round(Math.abs(b - a) / 12)), r = []; for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; r.push(x + rx * Math.cos(t), y + ry * Math.sin(t)); } return { c, e, p: r }; };
  const S = (c, e, x, y, r0, r1, tours) => { const n = tours * 24, p = []; for (let i = 0; i <= n; i++) { const t = i / 24 * 2 * Math.PI, r = r0 + (r1 - r0) * i / n; p.push(x + r * Math.cos(t), y + r * Math.sin(t)); } return { c, e, p }; };
  // Couleurs : 0 noir, 2 rouge, 3 orange, 4 jaune, 5 vert, 6 bleu, 7 violet, 8 rose, 9 marron.
  const DESSINS = {
    "chat": ["Animal", R(0, 1, 600, 520, 260, 230), T(0, 1, 390, 385, 370, 200, 510, 305), T(0, 1, 690, 305, 830, 200, 810, 385), R(5, 1, 500, 480, 34, 44), R(5, 1, 700, 480, 34, 44), T(8, 2, 585, 570, 615, 570), R(0, 1, 555, 600, 45, 40, 0, 170), R(0, 1, 645, 600, 45, 40, 10, 180), T(0, 0, 450, 580, 250, 540), T(0, 0, 450, 610, 250, 630), T(0, 0, 750, 580, 950, 540), T(0, 0, 750, 610, 950, 630)],
    "escargot": ["Animal", S(9, 1, 640, 480, 15, 230, 3), T(3, 2, 250, 760, 950, 760), T(3, 2, 300, 750, 270, 560), T(3, 1, 270, 550, 210, 430), T(3, 1, 280, 550, 330, 430), R(0, 1, 210, 415, 14), R(0, 1, 330, 415, 14), R(0, 1, 250, 610, 40, 30, 60, 170)],
    "papillon": ["Animal", T(0, 2, 600, 300, 600, 740), R(7, 1, 420, 370, 170, 140), R(7, 1, 780, 370, 170, 140), R(3, 1, 460, 640, 130, 120), R(3, 1, 740, 640, 130, 120), R(4, 2, 420, 370, 50), R(4, 2, 780, 370, 50), T(0, 0, 595, 300, 520, 170), T(0, 0, 605, 300, 680, 170)],
    "parapluie": ["Objet", R(2, 1, 600, 480, 360, 300, 180, 360), R(2, 1, 360, 480, 120, 50, 180, 360), R(2, 1, 600, 480, 120, 50, 180, 360), R(2, 1, 840, 480, 120, 50, 180, 360), T(0, 1, 600, 170, 600, 820), R(0, 1, 540, 820, 60, 60, 0, 180), T(6, 0, 250, 80, 220, 160), T(6, 0, 900, 90, 870, 170), T(6, 0, 1040, 260, 1010, 340)],
    "bougie": ["Objet", T(6, 1, 500, 450, 500, 820, 700, 820, 700, 450, 500, 450), T(0, 1, 600, 450, 600, 380), T(3, 1, 600, 370, 540, 290, 600, 140, 660, 290, 600, 370), T(4, 2, 600, 330, 600, 260), R(9, 1, 600, 830, 200, 40), T(4, 0, 440, 230, 380, 200), T(4, 0, 760, 230, 820, 200)],
    "lunettes": ["Objet", R(0, 1, 400, 520, 170, 150), R(0, 1, 800, 520, 170, 150), R(0, 1, 600, 500, 35, 40, 180, 360), T(0, 1, 230, 500, 90, 400), T(0, 1, 970, 500, 1110, 400), T(6, 0, 340, 460, 400, 420), T(6, 0, 740, 460, 800, 420)],
    "ballon": ["Objet", R(0, 1, 600, 500, 300), T(0, 1, 600, 390, 700, 465, 660, 585, 540, 585, 500, 465, 600, 390), T(0, 1, 600, 390, 600, 210), T(0, 1, 700, 465, 880, 410), T(0, 1, 660, 585, 770, 740), T(0, 1, 540, 585, 430, 740), T(0, 1, 500, 465, 320, 410), T(5, 2, 200, 860, 1000, 860)],
    "échelle": ["Objet", T(9, 2, 470, 120, 470, 880), T(9, 2, 730, 120, 730, 880), ...[220, 340, 460, 580, 700, 820].map(y => T(9, 1, 480, y, 720, y))],
    "clé": ["Objet", R(4, 2, 350, 500, 150), R(0, 1, 350, 500, 50), T(4, 2, 510, 500, 980, 500), T(4, 2, 960, 500, 960, 640), T(4, 2, 850, 500, 850, 610)],
    "champignon": ["À manger ou à boire", R(2, 1, 600, 480, 330, 280, 180, 360), T(2, 1, 270, 480, 930, 480), T(0, 1, 500, 490, 480, 800, 720, 800, 700, 490), R(2, 1, 480, 370, 45), R(2, 1, 650, 300, 45), R(2, 1, 780, 410, 38), T(5, 2, 250, 850, 950, 850)],
    "sucette": ["À manger ou à boire", R(2, 1, 600, 380, 240), S(8, 1, 600, 380, 10, 200, 3), T(0, 1, 600, 625, 600, 920)],
    "pizza": ["À manger ou à boire", T(3, 2, 280, 260, 920, 260), T(4, 1, 290, 300, 600, 880, 910, 300), R(2, 2, 480, 390, 40), R(2, 2, 700, 420, 40), R(2, 2, 590, 590, 40), T(5, 1, 580, 340, 620, 360), T(5, 1, 540, 500, 570, 480), T(5, 1, 640, 700, 610, 720)],
    "glace": ["À manger ou à boire", T(9, 1, 430, 480, 600, 900, 770, 480, 430, 480), T(9, 0, 490, 480, 650, 770), T(9, 0, 710, 480, 550, 770), R(8, 1, 600, 370, 170, 150, 140, 400), R(9, 1, 600, 210, 120, 100, 150, 390), R(2, 2, 600, 95, 25)],
    "volcan": ["Lieu", T(9, 2, 180, 860, 480, 380, 720, 380, 1020, 860, 180, 860), T(2, 2, 520, 380, 480, 560), T(2, 2, 600, 380, 620, 640), T(2, 2, 680, 380, 730, 540), T(3, 1, 600, 360, 600, 130), T(3, 1, 560, 360, 440, 180), T(3, 1, 640, 360, 760, 180), R(0, 1, 420, 120, 60, 40), R(0, 1, 780, 110, 70, 45)],
    "fantôme": ["Personne ou métier", R(0, 1, 600, 400, 220, 230, 180, 360), T(0, 1, 380, 400, 370, 830, 450, 760, 530, 830, 600, 760, 680, 830, 750, 760, 830, 830, 820, 400), R(0, 2, 520, 400, 20, 32), R(0, 2, 680, 400, 20, 32), R(0, 1, 600, 540, 35, 50)],
    "bonhomme de neige": ["Expression ou idée", R(6, 1, 600, 720, 200), R(6, 1, 600, 410, 140), R(0, 1, 550, 380, 10), R(0, 1, 650, 380, 10), T(3, 2, 600, 420, 700, 450), T(0, 2, 480, 275, 720, 275), T(0, 1, 520, 270, 520, 120, 680, 120, 680, 270), R(0, 1, 600, 650, 10), R(0, 1, 600, 740, 10), T(9, 1, 410, 660, 240, 540), T(9, 1, 790, 660, 960, 540)],
    "arc-en-ciel": ["Expression ou idée", ...[2, 3, 4, 5, 6, 7].map((c, i) => R(c, 2, 600, 780, 470 - i * 55, 470 - i * 55, 180, 360)), R(6, 1, 170, 800, 90, 50), R(6, 1, 1030, 800, 90, 50)],
  };
  const LISTE = Object.entries(DESSINS).map(([mot, [theme, ...traits]]) => ({ mot, theme, traits }));
  const LETTRES = t => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^\s*(les|le|la|l'|l’|des|une|un|du)\s*(?=\S{3})/, (m, a) => /['’]$/.test(a) || /\s$/.test(m) ? "" : m).replace(/[^a-z0-9]/g, "").replace(/[sx]$/, "");
  function ecart(a, b) { let l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; } return l.at(-1); }
  const pareil = (a, b) => { a = LETTRES(a); b = LETTRES(b); return !!a && ecart(a, b) <= (b.length > 5 ? 1 : 0); };
  const secret = () => Essai.salle?.canaux.arbitre?.data.mot, bot = id => id !== Essai.salle?.hote.moi;
  const dites = new Map(), juges = new Map(); let ecrite = null;

  // Ce que dit celui qui a buzzé ; la même réponse tant que ce buzz dure.
  function reponse(e) {
    if (!e.buzz || !bot(e.buzz)) return ecrite?.cle === e.id + e.tour + e.buzz + e.rate?.n ? ecrite.texte : "";
    const cle = [e.id, e.tour, e.buzz, e.rate?.n].join(); if (dites.has(cle)) return dites.get(cle);
    const m = secret(); if (!m) return ""; const deja = [...dites].filter(([k]) => k.startsWith(e.id + "," + e.tour + ",")).map(([, v]) => v), chance = .2 + .25 * deja.length + (e.indices ?? 0) * .15;
    const memes = [...(MOTS[m.theme] ?? Object.values(MOTS)[0])].flat().filter(x => x !== m.mot && !deja.includes(x));
    const r = Math.random() < chance ? m.mot : memes[Math.floor(Math.random() * memes.length)]; dites.set(cle, r); return r;
  }
  // La réponse écrite par le joueur : le bot qui dessine la juge.
  function repondre(e, texte) { ecrite = { cle: e.id + e.tour + e.buzz + e.rate?.n, texte }; juges.get(e.dessinateur)?.(e, pareil(texte, secret()?.mot ?? "")); }
  // Les bots ne reçoivent que des mots qu'ils savent dessiner, et le joueur a plus de temps pour écrire sa réponse.
  function preparer({ etat, arbitre }) {
    let sac = []; const tirer = () => { if (!sac.length) sac = LISTE.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); const { mot, theme } = sac.pop(); return { mot, theme }; };
    arbitre.trios = arbitre.trios.map((t, i) => bot(etat.gens[i % etat.gens.length].id) ? [tirer(), tirer(), tirer()] : t); etat.reponse = 25000;
  }

  if (typeof Essai !== "undefined") Essai.robots(b => {
    let n = Math.floor(Math.random() * 1000), suite = null; const E = () => b.L.etat;
    juges.set(b.moi, (e, bon) => b.L.envoyer("hote", "juge", { tour: e.tour, pour: e.buzz, bon }));
    const envoyer = (e, o, r) => b.L.envoyer("tv", "trait", { p: e.id, d: e.tour, n: ++n, o, ...(r && { r: 1 }) });
    // Dessine petit à petit ; s'arrête pendant qu'un joueur répond.
    function dessiner(e, mot) {
      const traits = LISTE.find(x => x.mot === mot)?.traits; if (!traits) return;
      const dx = Math.round((Math.random() - .5) * 80), ordres = traits.flatMap(t => { const p = t.p.map((v, i) => Math.round(v + (i % 2 ? 0 : dx) + (Math.random() - .5) * 6)), l = [[0, t.c, t.e, p[0], p[1]]]; for (let i = 2; i < p.length; i += 6) l.push([1, ...p.slice(i, i + 6)]); l.push([4], null); return l; });
      envoyer(e, [], true); let i = 0, k = 0;
      const avancer = () => { const x = E(); if (x?.id !== e.id || x.tour !== e.tour || i >= ordres.length || b.s.fini || !["dessin", "buzz"].includes(x.phase)) return; let attente = 90; if (x.phase === "dessin") { const o = ordres[i++]; if (o) envoyer(e, [o]); else attente = 700; } b.une(["trait", e.id, e.tour, k++].join(), attente, attente + 30, avancer); };
      avancer();
    }
    // Une idée de temps en temps, tant que le dessin n'est pas trouvé.
    const chercher = (e, k) => b.une(["idee", e.id, e.tour, k].join(), k ? 15000 : 16000, k ? 35000 : e.duree * .7, () => {
      const x = E(); if (x.id !== e.id || x.tour !== e.tour || !["dessin", "buzz"].includes(x.phase)) return;
      if (x.phase === "dessin" && !(x.bloques?.[b.moi] > b.L.maintenant())) b.L.envoyer("hote", "buzz", { tour: e.tour, t: b.L.maintenant() }); chercher(e, k + 1);
    });
    return e => {
      const cle = [e.id, e.tour, e.phase, e.rate?.n].join(), mien = e.dessinateur === b.moi;
      if (e.phase === "choix" && mien) b.une(cle, 1500, 3500, () => b.L.envoyer("hote", "choix", { tour: e.tour, i: b.hasard(3) }));
      if (e.phase === "dessin" && mien && b.s.prive?.tour === e.tour && b.s.prive.mot && suite !== e.id + e.tour) { suite = e.id + e.tour; dessiner(e, b.s.prive.mot); }
      if (e.phase === "dessin" && !mien) chercher(e, 0);
      if (e.phase === "buzz" && mien && bot(e.buzz)) b.une(cle, 2500, 4000, () => b.L.envoyer("hote", "juge", { tour: e.tour, pour: e.buzz, bon: pareil(reponse(e), secret()?.mot ?? "") }));
    };
  });
  return { reponse, repondre, preparer };
})();
