// Les règles du Fugitif, sans affichage ni réseau.
// Tout se calcule à partir de l'état du salon (écrit par l'hôte) et du journal d'événements :
// chaque téléphone arrive ainsi au même résultat, même après une coupure.
const Moteur = (() => {
  const MIN = 60000;
  // camps : noms affichés de chaque camp. solo : chacun pour soi, tout le monde est dans le camp f.
  // min : nombre de joueurs. conseil : temps proposés quand on choisit ce mode.
  // un : camp qui n'a qu'un joueur au départ. pouvoirs : liste imposée, sinon chaque camp a les siens.
  const MODES = {
    cavale: { nom: "Cavale", icone: "chasseur", min: 2, texte: "Les chasseurs traquent les fugitifs. Un fugitif attrapé est éliminé.", camps: { c: "Chasseur", f: "Fugitif" } },
    contagion: { nom: "Contagion", icone: "equipe", min: 2, texte: "Un fugitif attrapé devient chasseur. Le dernier en fuite a gagné.", camps: { c: "Chasseur", f: "Fugitif" } },
    solo: { nom: "Seul contre tous", icone: "fugitif", min: 2, un: "f", texte: "Un seul fugitif, et tous les autres à ses trousses.", camps: { c: "Chasseur", f: "Fugitif" } },
    gel: { nom: "Gel", icone: "gel", min: 3, texte: "Un fugitif attrapé est gelé sur place. Un coéquipier peut le libérer. Les chasseurs gagnent si tous sont gelés en même temps.", camps: { c: "Chasseur", f: "Fugitif" } },
    sardines: { nom: "Sardines", icone: "sardines", min: 3, un: "f", texte: "Un seul joueur se cache. Qui le trouve se cache avec lui. Le dernier à chercher a perdu.", camps: { c: "Chercheur", f: "Caché" }, conseil: { duree: 20, cache: 4 } },
    bombe: { nom: "Bombe", icone: "bombe", min: 3, solo: true, pouvoirs: ["brouilleur", "leurre", "bouclier", "trousse"], texte: "Touche quelqu'un pour lui passer la bombe. Celui qui l'a quand elle explose est éliminé.", camps: { f: "Joueur" }, conseil: { duree: 20, cache: 1, ping: 1 } },
    assassin: { nom: "Assassins", icone: "assassin", min: 3, solo: true, pouvoirs: ["brouilleur", "leurre", "bouclier", "trousse"], texte: "Chacun a une cible secrète, et quelqu'un te vise aussi. Élimine ta cible pour hériter de la sienne.", camps: { f: "Agent" }, conseil: { cache: 2, ping: 2 } },
    meteores: { nom: "Météorites", icone: "meteore", min: 2, solo: true, pouvoirs: ["bouclier", "trousse"], texte: "Des météorites tombent sur la carte. Sors des cercles à temps : deux impacts et tu es éliminé.", camps: { f: "Survivant" }, conseil: { duree: 10, cache: .5 } },
    drapeau: { nom: "Drapeau", icone: "drapeau", min: 2, moitie: true, pouvoirs: ["bouclier", "trousse", "blackout"], texte: "Deux équipes. Vole le drapeau adverse et ramène-le à ta base. Touché dans le camp adverse, tu repars de chez toi.", camps: { c: "Orange", f: "Turquoise" }, conseil: { duree: 20, cache: 2, ping: 2 } },
    balises: { nom: "Balises", icone: "radar", min: 2, fixe: true, texte: "Des balises sont posées sur la carte. Les fugitifs doivent toutes les activer avant la fin du temps. Les chasseurs les en empêchent.", camps: { c: "Chasseur", f: "Fugitif" }, conseil: { duree: 20, cache: 3 } },
  };
  // fixe : la zone ne rétrécit pas. signaux : les messages rapides envoyés à son camp.
  const SIGNAUX = { c: ["Je l'ai vu ici", "Venez ici", "Rien par ici", "Je garde ce coin"], f: ["Danger ici", "La voie est libre", "Rejoins-moi ici", "J'ai besoin d'aide"] };
  const SIGNAL = 90000, AVEC_SIGNAUX = ["cavale", "contagion", "solo", "gel", "drapeau", "balises"];
  // camp : f = fugitif, c = chasseur, "" = les deux. duree : dure le temps réglé par l'hôte.
  const POUVOIRS = {
    brouilleur: { camp: "f", nom: "Brouilleur", prix: 60, texte: "Ta prochaine position n'est pas envoyée." },
    leurre: { camp: "f", nom: "Leurre", prix: 50, viser: true, texte: "Ta prochaine position s'affiche à l'endroit de ton choix." },
    radar: { camp: "f", nom: "Radar", prix: 45, duree: true, texte: "Tu vois les chasseurs en direct pendant {d}." },
    bouclier: { camp: "f", nom: "Bouclier", prix: 40, duree: true, texte: "Plus rien ne te blesse pendant {d}." },
    scan: { camp: "c", nom: "Scan", prix: 70, texte: "Tous les fugitifs apparaissent tout de suite sur la carte." },
    drone: { camp: "c", nom: "Drone", prix: 45, viser: true, rayon: 150, texte: "Révèle les fugitifs à moins de 150 m d'un point de la carte." },
    piege: { camp: "c", nom: "Piège", prix: 35, rayon: 25, texte: "Posé là où tu es. Il révèle le fugitif qui passe à moins de 25 m." },
    masque: { camp: "c", nom: "Masque", prix: 50, duree: true, texte: "Le radar des fugitifs ne te voit plus pendant {d}." },
    blackout: { camp: "", nom: "Panne", prix: 90, duree: true, texte: "La carte des adversaires est coupée pendant {d}." },
    trousse: { camp: "", nom: "Trousse", prix: 40, texte: "Tu récupères 50 points de vie." },
  };
  // Les pièces ne servent qu'à payer les pouvoirs, elles ne décident jamais du vainqueur.
  const GAINS = { minute: 12, capture: 80, caisse: 50, balise: 60 };
  // Tous les temps sont en minutes. finale : taille du dernier cercle, en % du premier.
  const REGLAGES = { mode: "cavale", equipes: "hasard", chasseurs: 1, duree: 30, cache: 5, ping: 3, dehors: 1, meche: 3, impacts: 1, drapeaux: 2, balises: 4,
    retrecit: true, etapes: 4, attente: 6, vitesse: 2, pause: 4, finale: 20,
    voir: false, noms: false, pouvoirs: true, effets: .75, largages: true, premier: 5, intervalle: 10, vie: 6, nombre: 1, nuit: false, interdits: [], zone: null };
  // Les temps de la zone et des largages qui vont bien avec une durée de partie.
  function caler(duree) {
    const rond = v => v >= 1.5 ? Math.round(v) : Math.max(.5, Math.round(v * 2) / 2);
    return { attente: rond(duree * .2), vitesse: rond(duree / 15), pause: rond(duree * .13), etapes: 4, premier: rond(duree / 6), intervalle: rond(duree / 3), vie: rond(duree / 5) };
  }
  const finZone = r => r.attente + r.etapes * r.vitesse + (r.etapes - 1) * r.pause;

  const RAD = Math.PI / 180, TERRE = 6371008;
  function distance(a, b) {
    const x = (b.lng - a.lng) * RAD * Math.cos((a.lat + b.lat) / 2 * RAD), y = (b.lat - a.lat) * RAD;
    return Math.hypot(x, y) * TERRE;
  }
  const decaler = (p, est, nord) => ({ lat: p.lat + nord / TERRE / RAD, lng: p.lng + est / TERRE / RAD / Math.cos(p.lat * RAD) });
  function hasard(graine) {
    let a = graine >>> 0;
    return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function dansCercle(c, r, h) { const a = h() * 2 * Math.PI, d = Math.sqrt(h()) * r; return decaler(c, Math.cos(a) * d, Math.sin(a) * d); }
  // Zones interdites : des polygones [[lat, lng], …] dessinés par l'hôte. fond : à combien de mètres du bord on se trouve, 0 si on est dehors.
  function dansPolygone(p, l) {
    let dedans = false;
    for (let i = 0, k = l.length - 1; i < l.length; k = i++) if (l[i][0] > p.lat !== l[k][0] > p.lat && p.lng < (l[k][1] - l[i][1]) * (p.lat - l[i][0]) / (l[k][0] - l[i][0]) + l[i][1]) dedans = !dedans;
    return dedans;
  }
  function auBord(p, l) {
    const kx = RAD * Math.cos(p.lat * RAD) * TERRE, ky = RAD * TERRE; let mieux = Infinity;
    for (let i = 0; i < l.length; i++) {
      const [a, b] = [l[i], l[(i + 1) % l.length]].map(q => [(q[1] - p.lng) * kx, (q[0] - p.lat) * ky]), dx = b[0] - a[0], dy = b[1] - a[1], f = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy || 1)));
      mieux = Math.min(mieux, Math.hypot(a[0] + f * dx, a[1] + f * dy));
    }
    return mieux;
  }
  const fond = (g, p) => Math.max(0, ...(g.interdits ?? []).filter(l => dansPolygone(p, l)).map(l => auBord(p, l)));
  const interdit = (g, p) => (g.interdits ?? []).some(l => dansPolygone(p, l));
  // Un point tiré au hasard hors des zones interdites, autant que possible.
  function lieu(g, c, r, h) { let p; for (let k = 0; k < 25; k++) { p = dansCercle(c, r, h); if (!interdit(g, p)) break; } return p; }
  // Un trait de doigt simplifié : seuls restent les points qui s'écartent de plus de `ecart` mètres.
  function simplifier(l, ecart) {
    if (l.length < 3) return l; const kx = Math.cos(l[0][0] * RAD) * RAD * TERRE, ky = RAD * TERRE, a = l[0], b = l.at(-1); let loin = 0, ou = 0;
    for (let i = 1; i < l.length - 1; i++) {
      const [px, py, bx, by] = [(l[i][1] - a[1]) * kx, (l[i][0] - a[0]) * ky, (b[1] - a[1]) * kx, (b[0] - a[0]) * ky], n = bx * bx + by * by, f = n ? Math.max(0, Math.min(1, (px * bx + py * by) / n)) : 0, d = Math.hypot(px - f * bx, py - f * by);
      if (d > loin) { loin = d; ou = i; }
    }
    return loin > ecart ? [...simplifier(l.slice(0, ou + 1), ecart).slice(0, -1), ...simplifier(l.slice(ou), ecart)] : [a, b];
  }

  // Les pauses, dans l'ordre du journal brut. Le temps du jeu s'arrête pendant une pause :
  // horloge(l)(t) change une heure réelle en heure de jeu, la même sur tous les téléphones.
  function pauses(evenements) {
    const l = []; let ouverte = null;
    for (const v of evenements.filter(v => v.type === "pause" || v.type === "reprise").sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1))) {
      if (v.type === "pause" && !ouverte) l.push(ouverte = { id: v.id, de: v.de, a: v.t, b: Infinity, ...v.donnees });
      else if (v.type === "reprise" && ouverte && v.donnees?.id === ouverte.id) { ouverte.b = v.t; ouverte = null; }
    }
    return l;
  }
  const horloge = l => t => l.reduce((r, p) => r - Math.max(0, Math.min(t, p.b) - p.a), t);

  // Le trajet d'un joueur, pour le film : [secondes, est, nord, …] en écarts successifs, en mètres depuis le centre de la zone.
  function coder(trace, z) {
    let l = trace; while (l.length > 300) l = l.filter((_, i) => i % 2 === 0 || i === l.length - 1);
    const kx = RAD * Math.cos(z.lat * RAD) * TERRE, ky = RAD * TERRE, r = []; let a = [0, 0, 0];
    for (const [t, lat, lng] of l) { const b = [Math.round(t), Math.round((lng - z.lng) * kx), Math.round((lat - z.lat) * ky)]; r.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); a = b; }
    return r;
  }
  function decoder(l, z) {
    const r = []; let t = 0, x = 0, y = 0; if (!Array.isArray(l)) return r;
    for (let i = 0; i + 2 < l.length && i < 1200; i += 3) { t += +l[i] || 0; x += +l[i + 1] || 0; y += +l[i + 2] || 0; r.push({ t, ...decaler(z, x, y) }); }
    return r;
  }
  function melanger(liste, h = Math.random) {
    const l = [...liste];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  const chasseA = e => e.debut + e.reglages.cache * MIN;
  const finA = e => chasseA(e) + e.reglages.duree * MIN;

  // Ce qui se déduit du départ de la partie est calculé une seule fois : ces listes servent plusieurs fois par seconde.
  function unefois(calcul) {
    const faits = new WeakMap();
    return e => { let x = faits.get(e); if (!x || x.g !== e.graine || x.d !== e.debut || x.r !== e.reglages) faits.set(e, x = { g: e.graine, d: e.debut, r: e.reglages, v: calcul(e) }); return x.v; };
  }
  // Les cercles successifs, tirés une fois pour toutes à partir de la graine.
  const cercles = unefois(e => {
    const g = e.reglages, h = hasard(e.graine), z = g.zone, l = [{ lat: z.lat, lng: z.lng, r: z.r }];
    if (g.retrecit && !MODES[g.mode]?.fixe) for (let i = 1; i <= g.etapes; i++) {
      const r = Math.min(z.r, Math.max(30, z.r * Math.pow(g.finale / 100, i / g.etapes))), a = l[i - 1];
      l.push({ ...dansCercle(a, Math.max(0, a.r - r), h), r });
    }
    return l;
  });
  // La zone à l'instant t : cercle actuel, cercle suivant, et quand ça change.
  function zone(e, t) {
    const g = e.reglages, l = cercles(e), fin = finA(e);
    if (t >= e.debut) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], part = chasseA(e) + (g.attente + (i - 1) * (g.vitesse + g.pause)) * MIN, arrivee = part + g.vitesse * MIN;
      if (part >= fin) return { ...a, suivante: null, bouge: false, change: fin };
      if (t < part) return { ...a, suivante: b, bouge: false, change: part };
      if (t < arrivee) {
        const f = (t - part) / (arrivee - part), m = (x, y) => x + (y - x) * f;
        return { lat: m(a.lat, b.lat), lng: m(a.lng, b.lng), r: m(a.r, b.r), suivante: b, bouge: true, change: arrivee };
      }
    }
    return { ...(t < e.debut ? l[0] : l[l.length - 1]), suivante: null, bouge: false, change: fin };
  }

  // Les caisses : apparaissent en cours de partie, premier arrivé, premier servi.
  const caisses = unefois(e => {
    const g = e.reglages, l = [];
    if (!g.pouvoirs || !g.largages) return l;
    const h = hasard(e.graine ^ 0x5bd1e995);
    for (let k = 0; k < 60; k++) {
      const t = chasseA(e) + (g.premier + k * g.intervalle) * MIN;
      if (t >= finA(e)) break;
      const z = zone(e, t), c = z.suivante ?? z;
      for (let i = 0; i < g.nombre; i++) {
        const p = lieu(g, c, c.r * .8, h), sorte = h();
        l.push({ id: `${k}-${i}`, t, fin: t + g.vie * MIN, lat: p.lat, lng: p.lng, bonus: sorte < .5 ? "points" : "pouvoir", tirage: h() });
      }
    }
    return l;
  });
  const pouvoirsDe = (e, camp) => MODES[e.reglages.mode].pouvoirs ?? Object.keys(POUVOIRS).filter(p => !POUVOIRS[p].camp || POUVOIRS[p].camp === camp);
  const contenu = (e, caisse, camp) => {
    if (caisse.bonus === "points") return null;
    const l = pouvoirsDe(e, camp);
    return l[Math.floor(caisse.tirage * l.length)];
  };

  // Numéro de l'envoi de position : 0 avant la chasse, puis 1, 2, 3...
  const envoi = (e, t) => t < chasseA(e) ? 0 : 1 + Math.floor((t - chasseA(e)) / (e.reglages.ping * MIN));
  const envoiA = (e, n) => chasseA(e) + (n - 1) * e.reglages.ping * MIN;

  // Le code à donner quand on est touché. Il change à chaque fois qu'il a servi.
  function codeDe(e, uid, fois = 0) {
    let n = Math.imul(e.graine ^ fois * 7919, 2654435761) >>> 0;
    for (const c of uid) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
    return String(n % 10000).padStart(4, "0");
  }

  // Mode Drapeau : une base de chaque côté de la zone.
  function bases(e) {
    const g = e.reglages, z = g.zone, a = hasard(e.graine ^ 0x2545f491)() * 2 * Math.PI, d = z.r * .65; let b;
    // Le même axe tourne jusqu'à ce que les deux bases soient hors des zones interdites.
    for (let k = 0; k < 24; k++) { const x = Math.cos(a + k * Math.PI / 12) * d, y = Math.sin(a + k * Math.PI / 12) * d; b = { c: decaler(z, x, y), f: decaler(z, -x, -y) }; if (!interdit(g, b.c) && !interdit(g, b.f)) break; }
    return b;
  }
  // Mode Balises : des points bien écartés, tirés à partir de la graine.
  const RAYON_BALISE = 20, TEMPS_BALISE = 20000;
  const balises = unefois(e => {
    const g = e.reglages, l = [], h = hasard(e.graine ^ 0x6c8e9cf5); if (g.mode !== "balises") return l;
    for (let k = 0; k < g.balises; k++) {
      let mieux = null; // la plus éloignée des autres, parmi quelques essais
      for (let i = 0; i < 12; i++) { const p = lieu(g, g.zone, g.zone.r * .85, h), d = Math.min(g.zone.r, ...l.map(b => distance(b, p))); if (!mieux || d > mieux.d) mieux = { ...p, d }; }
      l.push({ id: k, lat: mieux.lat, lng: mieux.lng });
    }
    return l;
  });
  // Mode Météorites : les impacts à venir, annoncés un peu avant.
  const meteores = unefois(e => {
    const g = e.reglages, l = [], h = hasard(e.graine ^ 0x1b873593), pas = g.impacts * MIN;
    if (g.mode !== "meteores") return l;
    for (let k = 1; k < 400; k++) {
      const t = chasseA(e) + k * pas; if (t > finA(e)) break;
      const z = zone(e, t), r = Math.max(15, Math.min(60, z.r * .22));
      for (let i = 0; i < Math.min(7, 2 + Math.floor(k / 2)); i++) l.push({ id: `${k}-${i}`, t, annonce: t - Math.min(40000, pas * .8), r, ...lieu(g, z, z.r * .95, h) });
    }
    return l;
  });

  // Rejoue le journal et donne la situation à l'instant t. comptes : les événements qui ont eu un effet.
  function situation(e, evenements, t) {
    const g = e.reglages, mode = g.mode, M = MODES[mode], chasse = chasseA(e), fin = finA(e);
    const joueurs = {}, effets = [], prises = {}, pieges = {}, bilans = {}, ids = Object.keys(e.equipes).sort();
    for (const id of ids) joueurs[id] = { id, camp: e.equipes[id], depart: e.equipes[id], actif: true, captures: 0, sauvetages: 0, balises: 0, sorti: null, fois: 0, gele: 0, renvoye: 0 };
    const s = { joueurs, effets, prises, bilans, fini: null, bombe: null, porte: { c: "", f: "" }, score: { c: 0, f: 0 }, balises: {}, comptes: new Set() };
    const actifs = camp => ids.map(id => joueurs[id]).filter(j => j.actif && (!camp || j.camp === camp));
    const gagner = (quand, camp, l) => { s.fini = { t: quand, camp, gagnants: l.map(j => j.id) }; };
    const tous = camp => ids.map(id => joueurs[id]).filter(j => j.depart === camp);
    const ordre = melanger(ids, hasard(e.graine ^ 0x9e3779b9));
    if (M.solo) s.cible = id => { const n = ordre.length, i = ordre.indexOf(id); for (let k = 1; k < n; k++) { const o = ordre[(i + k) % n]; if (joueurs[o].actif) return o; } return ""; };

    function sortir(j, quand, par, cause = "capture") {
      j.sorti = { t: quand, par, cause };
      if (mode === "contagion" && cause !== "abandon") j.camp = "c"; else j.actif = false;
      for (const k of ["c", "f"]) if (s.porte[k] === j.id) s.porte[k] = "";
    }
    // La bombe : une nouvelle mèche à chaque explosion.
    let tirage = 0;
    function armer(quand) { const l = actifs(); if (l.length > 1) s.bombe = { porteur: l[Math.floor(hasard(e.graine ^ ++tirage * 40503)() * l.length)].id, depuis: quand, explose: quand + g.meche * MIN }; else s.bombe = null; }
    function avancer(jusqu) {
      if (mode !== "bombe" || jusqu < chasse) return;
      if (!tirage) armer(chasse);
      while (!s.fini && s.bombe && s.bombe.explose <= Math.min(jusqu, fin)) { const q = s.bombe.explose; sortir(joueurs[s.bombe.porteur], q, "", "bombe"); s.bombe = null; verifier(q); if (!s.fini) armer(q); }
    }
    function verifier(quand) {
      if (s.fini || quand < e.debut) return;
      const c = actifs("c"), f = actifs("f");
      if (M.solo) { if (f.length <= 1 && ids.length > 1) gagner(quand, "f", f); }
      else if (mode === "sardines") { if (!f.length) gagner(quand, "c", tous("c")); else if (c.length <= 1) gagner(quand, "f", f); }
      else if (mode === "contagion") { if (!f.length) gagner(quand, "c", tous("c")); else if (!c.length) gagner(quand, "f", f); }
      else if (!f.some(j => !j.gele)) gagner(quand, "c", tous("c"));
      else if (!c.length) gagner(quand, "f", tous("f"));
    }

    const l = evenements.filter(v => v.t >= e.debut - 5000).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    for (const v of l) {
      const j = joueurs[v.de], d = v.donnees ?? {}, parHote = v.de === e.hote || d.hote === true;
      // L'hôte peut arrêter la partie ou retirer un joueur dont le téléphone est éteint, même s'il ne joue pas ou s'il a changé en route.
      if (v.type === "arret" || v.type === "exclure") {
        avancer(v.t); if (s.fini || v.t > fin || v.t > t + 5000 || !parHote) continue;
        if (v.type === "arret") gagner(v.t, null, []);
        else if (joueurs[d.id]?.actif) { sortir(joueurs[d.id], v.t, "", "abandon"); s.comptes.add(v.id); if (s.bombe && !joueurs[s.bombe.porteur].actif) armer(v.t); verifier(v.t); }
        continue;
      }
      if (!j) continue;
      if (v.type === "bilan") { bilans[v.de] = d; continue; }
      avancer(v.t);
      if (s.fini || v.t > fin || v.t > t + 5000) continue;
      if (!j.actif) continue;
      if (v.type === "capture") {
        const c = joueurs[d.cible];
        if (v.t < chasse || !cibles(e, s, v.de, v.t).includes(d.cible) || d.code !== codeDe(e, d.cible, c.fois)) continue;
        s.comptes.add(v.id); c.fois++;
        if (mode === "gel" && j.camp === "f") { c.gele = 0; j.sauvetages++; }
        else {
          j.captures++;
          if (mode === "gel") c.gele = v.t;
          else if (mode === "sardines") { j.camp = "f"; j.rejoint = v.t; }
          else if (mode === "bombe") Object.assign(s.bombe, { avant: j.id, porteur: c.id, depuis: v.t });
          else if (mode === "drapeau") { c.renvoye = v.t; if (s.porte[j.camp] === c.id) s.porte[j.camp] = ""; }
          else sortir(c, v.t, v.de);
        }
      } else if (v.type === "rendu") {
        if (mode === "drapeau") { j.renvoye = v.t; for (const k of ["c", "f"]) if (s.porte[k] === j.id) s.porte[k] = ""; }
        else if (j.camp === "f") sortir(j, v.t, "", d.cause ?? "rendu");
      }
      else if (v.type === "abandon") sortir(j, v.t, "", "abandon");
      else if (v.type === "prise") { const k = j.camp === "c" ? "f" : "c"; if (mode === "drapeau" && v.t >= chasse && !j.renvoye && !s.porte[k]) { s.porte[k] = j.id; s.comptes.add(v.id); } }
      else if (v.type === "marque") { const k = j.camp === "c" ? "f" : "c"; if (s.porte[k] === j.id) { s.porte[k] = ""; s.comptes.add(v.id); if (++s.score[j.camp] >= g.drapeaux) gagner(v.t, j.camp, tous(j.camp)); } }
      else if (v.type === "balise") { if (mode === "balises" && v.t >= chasse && j.camp === "f" && d.id >= 0 && d.id < g.balises && !s.balises[d.id]) { s.balises[d.id] = { par: j.id, t: v.t }; j.balises++; s.comptes.add(v.id); if (Object.keys(s.balises).length >= g.balises) gagner(v.t, "f", tous("f")); } }
      else if (v.type === "retour") j.renvoye = 0;
      else if (v.type === "caisse") { if (!prises[d.id]) prises[d.id] = v.de; }
      else if (v.type === "declenche") { if (pieges[d.id]) pieges[d.id].fini = v.de; }
      else if (v.type === "pouvoir") {
        const p = POUVOIRS[d.p];
        if (!p || !pouvoirsDe(e, j.camp).includes(d.p)) continue;
        const f = { id: v.id, p: d.p, de: v.de, camp: j.camp, t: v.t, jusqu: v.t + (p.duree ? g.effets * MIN : 0), lat: d.lat, lng: d.lng };
        effets.push(f);
        if (d.p === "piege") pieges[v.id] = f;
      }
      if (s.bombe && !joueurs[s.bombe.porteur].actif) armer(v.t);
      verifier(v.t);
    }
    avancer(t);
    if (!s.fini && t >= fin) {
      if (mode === "drapeau") { const { c, f } = s.score, k = c > f ? "c" : "f"; gagner(fin, c === f ? "egal" : k, c === f ? [] : tous(k)); }
      else if (mode === "balises") gagner(fin, "c", tous("c"));
      else gagner(fin, "f", M.solo || mode === "contagion" || mode === "sardines" ? actifs("f") : tous("f"));
    }
    if (s.fini) s.fini.gagnants = s.fini.gagnants.filter(id => joueurs[id].sorti?.cause !== "abandon");
    return Object.assign(s, {
      enFuite: actifs("f").filter(j => !j.gele).length, chercheurs: actifs("c").length,
      pieges: Object.values(pieges).filter(p => !p.fini),
      phase: s.fini ? "fin" : t < e.debut ? "attente" : t < chasse ? "cache" : "chasse",
      actif: (p, qui) => effets.some(f => f.p === p && t < f.jusqu && qui(f)),
    });
  }
  // Qui ce joueur peut-il toucher en ce moment ? La bombe ne revient pas tout de suite à celui qui vient de la passer.
  const REPIT = 15000;
  function cibles(e, s, uid, t) {
    const j = s.joueurs[uid], mode = e.reglages.mode, l = f => Object.values(s.joueurs).filter(k => k.id !== uid && k.actif && f(k)).map(k => k.id);
    if (!j?.actif) return [];
    if (mode === "bombe") return s.bombe?.porteur === uid ? l(k => k.id !== s.bombe.avant || t - s.bombe.depuis > REPIT) : [];
    if (mode === "assassin") return [s.cible(uid)].filter(Boolean);
    if (mode === "meteores") return [];
    if (mode === "drapeau") return j.renvoye ? [] : l(k => k.camp !== j.camp && !k.renvoye);
    if (mode === "gel" && j.camp === "f") return j.gele ? [] : l(k => k.camp === "f" && k.gele);
    return j.camp === "c" ? l(k => k.camp === "f" && !k.gele) : [];
  }
  // Ce qu'un joueur encore en jeu voit d'un autre : "direct", "ping" (figé jusqu'à la prochaine révélation) ou rien.
  function voit(e, s, uid, autre) {
    const j = s.joueurs[uid], k = s.joueurs[autre], mode = e.reglages.mode;
    if (mode === "meteores") return "";
    if (mode === "assassin") return s.cible(uid) === autre ? "direct" : "";
    if (mode === "bombe") return "direct";
    if (mode === "drapeau") return j.camp === k.camp || s.porte[j.camp] === autre ? "direct" : "ping";
    if (k.camp === "f") return "direct";
    if (j.camp === "f") return e.reglages.voir ? "ping" : "";
    return mode === "sardines" ? "" : "direct";
  }
  // Les joueurs qui envoient leur position en continu ; les autres seulement aux révélations.
  const enContinu = (e, s, uid) => e.reglages.mode === "drapeau" || (e.reglages.mode === "bombe" ? s.bombe?.porteur === uid : e.reglages.mode !== "sardines" && s.joueurs[uid].camp === "c");
  const gagne = (e, s, uid) => !!s.fini?.gagnants.includes(uid);
  // Brouilleur ou leurre utilisé juste avant l'envoi n.
  const camouflage = (e, s, uid, n) => s.effets.filter(f => f.de === uid && (f.p === "brouilleur" || f.p === "leurre") && envoi(e, f.t) === n - 1).pop();

  // Un titre de fin par joueur, au plus, et jamais deux fois le même.
  function titres(e, s) {
    const r = {}, l = Object.values(s.joueurs).filter(j => j.sorti?.cause !== "abandon"), nb = (n, un, pl) => `${n} ${n > 1 ? pl : un}`, prises = id => Object.values(s.prises).filter(x => x === id).length, gadgets = id => s.effets.filter(f => f.de === id).length;
    const survie = !["drapeau", "sardines", "balises"].includes(e.reglages.mode), premier = l.filter(j => j.sorti).sort((a, b) => a.sorti.t - b.sorti.t)[0];
    for (const [nom, compte, dire, min] of [
      ["Terreur du quartier", j => j.captures, n => nb(n, "capture", "captures"), 2],
      ["Électricien de génie", j => j.balises, n => nb(n, "balise activée", "balises activées"), 1],
      ["Ange gardien", j => j.sauvetages, n => nb(n, "coéquipier libéré", "coéquipiers libérés"), 1],
      ["Insaisissable", j => +(survie && j.depart === "f" && !j.sorti && !j.gele && j.fois === 0), () => "Personne ne l'a touché", 1],
      ["Marathonien", j => Math.round(s.bilans[j.id]?.m ?? 0), n => n >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",")} km parcourus` : `${n} m parcourus`, 300],
      ["Chasseur de trésors", j => prises(j.id), n => nb(n, "caisse ouverte", "caisses ouvertes"), 2],
      ["Roi du gadget", j => gadgets(j.id), n => nb(n, "pouvoir utilisé", "pouvoirs utilisés"), 2],
      ["Goutte de sueur", j => +(j === premier && l.length > 2), () => "Premier sorti, premier reposé", 1],
    ]) { const v = l.filter(j => !r[j.id]).map(j => [j.id, compte(j)]).filter(x => x[1] >= min).sort((a, b) => b[1] - a[1])[0]; if (v) r[v[0]] = [nom, dire(v[1])]; }
    return r;
  }
  function equipes(ids, mode, nbChasseurs, h) {
    const m = MODES[mode], l = melanger(ids, h);
    const n = m.solo ? 0 : m.un === "f" ? l.length - 1 : m.moitie ? Math.floor(l.length / 2) : Math.max(1, Math.min(l.length - 1, nbChasseurs));
    return Object.fromEntries(l.map((id, i) => [id, i < n ? "c" : "f"]));
  }
  return { SIGNAUX, SIGNAL, AVEC_SIGNAUX, RAYON_BALISE, TEMPS_BALISE, balises, titres, MIN, MODES, POUVOIRS, GAINS, REGLAGES, caler, finZone, distance, decaler, hasard, dansCercle, fond, interdit, lieu, simplifier, pauses, horloge, coder, decoder, melanger, chasseA, finA, cercles, zone, caisses, contenu, envoi, envoiA, codeDe, pouvoirsDe, bases, meteores, cibles, voit, enContinu, situation, gagne, camouflage, equipes };
})();
if (typeof module !== "undefined") module.exports = Moteur;
