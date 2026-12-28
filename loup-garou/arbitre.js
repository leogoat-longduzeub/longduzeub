// Ce que joue un bot, dans une partie d'essai comme dans une vraie partie qu'il complète.
//   id : le bot, p : sa partie privée, d : ce qu'on lui demande, etat : l'état public, loups : { membres, choix } de la meute
const Robot = {
  NOMS: ["Basile", "Odette", "Gaspard", "Marceline", "Firmin", "Léontine", "Anatole", "Suzon", "Barnabé", "Philomène", "Honoré", "Clotilde", "Eustache", "Ondine", "Gontran", "Zélie", "Ambroise"],
  choisir({ id, p, d, etat, loups }) {
    const h = l => l[Math.floor(Math.random() * l.length)], n = d.n, meute = loups?.membres ?? [], loup = meute.includes(id);
    const vivant = x => etat.joueurs.find(j => j.id === x).vivant;
    if (d.type === "espion") return { n, espion: true };
    if (d.type === "chien") return { n, oui: Math.random() < .5 };
    if (d.type === "pyromane") return d.essence.length > 2 && Math.random() < .6 ? { n, feu: true } : { n, id: h(d.cibles) ?? null };
    if (d.type === "noir") return { n, oui: Math.random() < .5 };
    if (d.type === "sorciere") return { n, vie: !!d.victime && Math.random() < .6, mort: d.mort && Math.random() < .2 ? h(d.cibles) : null };
    if (d.type !== "cible") return { n };
    if (d.max === 2) return { n, ids: [...d.cibles].sort(() => Math.random() - .5).slice(0, 2) };
    let c = d.cibles.filter(x => x !== p.amoureux);
    if (loup && ["vote", "chasseur", "hurleur", "louvoyant"].includes(d.etape)) c = c.filter(x => !meute.includes(x));
    if (["loups", "colere"].includes(d.etape)) { const deja = Object.values(loups?.choix ?? {}); if (deja.length) c = [h(deja)]; }
    if (!loup && ["vote", "chasseur"].includes(d.etape)) { const vus = p.infos.filter(i => i.type === "vision" && (ROLES[i.role].camp === "loups" || i.role === "blanc") && vivant(i.ids[0])).map(i => i.ids[0]), louches = c.filter(x => meute.includes(x)); if (vus.length) c = [vus[0]]; else if (louches.length && Math.random() < .3) c = louches; } // un peu de flair, sinon les loups gagnent toujours
    if (["pretre", "dictateur"].includes(d.etape) && Math.random() < .75) return { n, id: null };
    if (d.min === 0 && (d.etape === "corbeau" || !c.length) && Math.random() < .3) return { n, id: null };
    return { n, id: h(c.length ? c : d.cibles) ?? null };
  },
};

// L'arbitre : fait tourner le moteur sur le téléphone de l'hôte et envoie à chacun ce qu'il a le droit de voir.
// Toute la partie est gardée dans un canal sans membre ("arbitre"), que seul l'hôte peut lire : un nouvel hôte peut donc reprendre.
class Arbitre {
  constructor(s, G) {
    this.s = s; this.G = G; this.vu = {};
    if (!s.tele) s.surAction(a => this.recevoir(a)); // en ligne, la liaison TV tient la boîte des actions : voir relierTV dans jeu.js
    this.h = setInterval(() => { if (!s.estHote) return this.arreter(); if (Moteur.tic(this.G, s.maintenant())) this.publier(); }, 400);
    this.publier();
  }
  // bots : combien de bots complètent la table. Le téléphone de l'hôte joue pour eux.
  static nouvelle(s, { roles, options, bots = 0 }) {
    const pris = s.joueurs.map(j => j.pseudo.toLowerCase()), noms = Robot.NOMS.filter(x => !pris.includes(x.toLowerCase())).sort(() => Math.random() - .5);
    const joueurs = [...s.joueurs, ...noms.slice(0, bots).map((pseudo, i) => ({ id: "bot" + i, pseudo }))];
    const G = Moteur.nouvelle({ joueurs, roles, options }, s.maintenant() + 1200);
    G.noms = Object.fromEntries(joueurs.map(j => [j.id, j.pseudo])); G.bots = joueurs.slice(s.joueurs.length).map(j => j.id);
    G.id = Math.random().toString(36).slice(2, 10);
    G.fils = { village: [], loups: [], morts: [] };
    return new Arbitre(s, G);
  }
  // Quelqu'un quitte la partie : un bot prend sa carte, et la lui rend s'il revient. La table garde ainsi ses rôles.
  presents(ids) {
    const G = this.G; if (this.fini || G.etape.nom === "fin") return; let change = false; G.bots ??= [];
    for (const id of G.ordre) {
      const la = ids.includes(id), remplace = G.remplaces?.[id];
      if (!la && !G.bots.includes(id)) { (G.remplaces ??= {})[id] = G.noms[id]; G.bots.push(id); G.noms[id] += " (bot)"; change = true; }
      else if (la && remplace) { G.noms[id] = remplace; delete G.remplaces[id]; G.bots = G.bots.filter(x => x !== id); this.vu = {}; change = true; }
    }
    if (change) this.publier();
  }
  arreter() { clearInterval(this.h); this.fini = true; }
  recevoir({ de, type, data }) {
    if (this.fini || !this.s.estHote || !this.G.joueurs[de]) return;
    if (type === "jeu" ? Moteur.action(this.G, de, data, this.s.maintenant()) : type === "dire" ? this.dire(de, data) : false) return this.publier();
  }
  // Où ce joueur a-t-il le droit d'écrire en ce moment ?
  static fil(etat, prive, id) {
    const j = etat.joueurs.find(x => x.id === id), e = etat.etape.nom;
    if (!j || etat.options.lieu !== "distance") return null;
    if (e === "fin") return "village";
    if (!j.vivant) return "morts";
    if (["loups", "colere"].includes(e)) return prive?.demande && ["cible", "fait"].includes(prive.demande.type) ? "loups" : null;
    return etat.jour ? "village" : null;
  }
  dire(de, data) {
    const G = this.G, texte = String(data?.texte ?? "").trim().slice(0, 160), ou = Arbitre.fil(Moteur.publique(G), Moteur.privee(G, de), de);
    if (!texte || !ou) return false;
    G.fils[ou].push({ de, texte }); G.fils[ou] = G.fils[ou].slice(-40);
    return true;
  }
  commande(nom, ...a) {
    const G = this.G, t = this.s.maintenant();
    if ({ passer: () => Moteur.passer(G, t), pause: () => Moteur.pauser(G, t), partir: () => Moteur.partir(G, a[0], t) }[nom]()) this.publier();
  }
  publier() {
    const { s, G, vu } = this, envoi = { prives: {}, canaux: {} };
    const change = (cle, v) => { const t = JSON.stringify(v); if (vu[cle] === t) return false; vu[cle] = t; return true; };
    const etat = { ...Moteur.publique(G), id: G.id, noms: G.noms };
    if (change("etat", etat)) envoi.etat = etat;
    const vrais = l => l.filter(id => !G.bots?.includes(id));
    for (const id of vrais(G.ordre)) { const p = Moteur.privee(G, id); if (change("p" + id, p)) envoi.prives[id] = p; }
    const canal = (nom, membres, data) => { if (membres.length && change("c" + nom, [membres, data])) envoi.canaux[nom] = { membres, data }; };
    const m = Moteur.meute(G), c = Moteur.cimetiere(G);
    canal("loups", vrais(m.membres), { ...m, fil: G.fils.loups });
    canal("morts", vrais(c.membres), { ...c, fil: G.fils.morts });
    if (G.fils.village.length) canal("village", vrais(G.ordre), { fil: G.fils.village });
    if (change("g", G)) envoi.canaux.arbitre = { membres: [], data: G };
    if (envoi.etat) s.tele?.ecrire(envoi.etat, { leger: true }); // tout de suite sur la TV, avant le passage par Firestore
    this.animer();
    return s.ecrireTout(envoi).catch(() => { this.vu = {}; });
  }
  animer() {
    const { G, s } = this, E = G.etape; if (!G.bots?.length || E.nom === "fin" || G.pause) return; this.faits ??= new Set();
    const vrais = Moteur.vivants(G).filter(id => !G.bots.includes(id));
    for (const id of G.bots) {
      const d = Moteur.demande(G, id), cle = id + ":" + E.n; if (!d || ["fait", "espionne"].includes(d.type) || this.faits.has(cle)) continue;
      if (E.nom === "debat" && !vrais.every(x => E.valides.includes(x))) continue; // les bots attendent que les vrais joueurs aient fini de débattre
      this.faits.add(cle);
      setTimeout(() => {
        if (this.fini || !s.estHote || this.G.etape.n !== d.n) return;
        if (this.G.pause) return void this.faits.delete(cle);
        const etat = Moteur.publique(this.G); if (d.juge && Math.random() < .15) Moteur.action(this.G, id, { n: d.n, juge: true }, s.maintenant());
        if (Moteur.action(this.G, id, Robot.choisir({ id, p: Moteur.privee(this.G, id), d, etat, loups: Moteur.meute(this.G) }), s.maintenant())) this.publier();
      }, Math.max(0, E.ouvert - s.maintenant()) + 900 + Math.random() * (E.nom === "vote" ? 7000 : 3200));
    }
  }
}

// Une partie sans réseau, avec la même forme qu'un salon : un seul téléphone, ou des robots.
class Local {
  constructor(joueurs, robots) {
    this.joueurs = joueurs; this.moi = joueurs[0].id; this.robots = robots; this.local = true;
    this.estHote = true; this.hote = this.moi; this.etat = {}; this.prive = null; this.canaux = {}; this.code = "local"; this.f = {}; this.fait = {};
  }
  maintenant() { return Date.now(); }
  ecouter(e, fn) { (this.f[e] ??= []).push(fn); return () => this.f[e] = this.f[e].filter(x => x !== fn); }
  emettre(e, v) { for (const fn of this.f[e] ?? []) fn(v); }
  surAction(fn) { this.recevoir = fn; }
  agir(type, data, de = this.moi) { return Promise.resolve().then(() => this.recevoir({ de, type, data })); }
  async ecrireTout({ etat, prives, canaux }) {
    if (etat) this.etat = etat;
    if (prives?.[this.moi]) this.prive = prives[this.moi];
    this.prives = { ...this.prives, ...prives };
    for (const [n, c] of Object.entries(canaux ?? {})) { this.tous = { ...this.tous, [n]: c.data }; if (c.membres.includes(this.moi)) this.canaux = { ...this.canaux, [n]: c.data }; }
    this.emettre("etat", this.etat);
    if (this.robots) this.reflechir();
  }
  quitter() { this.parti = true; }
  // Les robots jouent après un petit temps de réflexion.
  reflechir() {
    const E = this.etat.etape, moi = this.joueurs[0].id, vivant = this.etat.joueurs.find(j => j.id === moi).vivant;
    for (const j of this.joueurs.slice(1)) {
      const p = this.prives[j.id], d = p?.demande, cle = j.id + ":" + E.n;
      if (!d || ["fait", "espionne"].includes(d.type) || this.fait[cle]) continue;
      // Débat et lecture des cartes : ils attendent que tu aies fini.
      if (["debat", "cartes"].includes(E.nom) && vivant && !E.faits.includes(moi)) continue;
      this.fait[cle] = 1;
      setTimeout(() => { if (!this.parti) { if (d.juge && Math.random() < .15) this.agir("jeu", { n: d.n, juge: true }, j.id); this.agir("jeu", Robot.choisir({ id: j.id, p, d, etat: this.etat, loups: this.tous?.loups }), j.id); }; }, Math.max(0, E.ouvert - Date.now()) + 900 + Math.random() * 3200);
    }
  }
}
if (typeof module !== "undefined") module.exports = { Robot };
