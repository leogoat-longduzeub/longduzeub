// L'arbitre : fait tourner le moteur sur le téléphone de l'hôte et envoie à chacun ce qu'il a le droit de voir.
// Toute la partie est gardée dans un canal sans membre ("arbitre"), que seul l'hôte peut lire : un nouvel hôte peut donc reprendre.
class Arbitre {
  constructor(s, G) {
    this.s = s; this.G = G; this.vu = {};
    if (!s.tele) s.surAction(a => this.recevoir(a)); // en ligne, la liaison TV tient la boîte des actions : voir relierTV dans jeu.js
    this.h = setInterval(() => { if (!s.estHote) return this.arreter(); if (Moteur.tic(this.G, s.maintenant())) this.publier(); }, 400);
    this.publier();
  }
  static nouvelle(s, { roles, options }) {
    const G = Moteur.nouvelle({ joueurs: s.joueurs, roles, options }, s.maintenant() + 1200);
    G.noms = Object.fromEntries(s.joueurs.map(j => [j.id, j.pseudo]));
    G.id = Math.random().toString(36).slice(2, 10);
    G.fils = { village: [], loups: [], morts: [] };
    return new Arbitre(s, G);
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
    for (const id of G.ordre) { const p = Moteur.privee(G, id); if (change("p" + id, p)) envoi.prives[id] = p; }
    const canal = (nom, membres, data) => { if (membres.length && change("c" + nom, [membres, data])) envoi.canaux[nom] = { membres, data }; };
    const m = Moteur.meute(G), c = Moteur.cimetiere(G);
    canal("loups", m.membres, { ...m, fil: G.fils.loups });
    canal("morts", c.membres, { ...c, fil: G.fils.morts });
    if (G.fils.village.length) canal("village", G.ordre, { fil: G.fils.village });
    if (change("g", G)) envoi.canaux.arbitre = { membres: [], data: G };
    if (envoi.etat) s.tele?.ecrire(envoi.etat, { leger: true }); // tout de suite sur la TV, avant le passage par Firestore
    return s.ecrireTout(envoi).catch(() => { this.vu = {}; });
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
      setTimeout(() => { if (!this.parti) this.agir("jeu", this.choisir(j.id, p, d), j.id); }, Math.max(0, E.ouvert - Date.now()) + 900 + Math.random() * 3200);
    }
  }
  choisir(id, p, d) {
    const h = l => l[Math.floor(Math.random() * l.length)], n = d.n, meute = this.tous?.loups?.membres ?? [], loup = meute.includes(id);
    const vivant = x => this.etat.joueurs.find(j => j.id === x).vivant;
    if (d.type === "espion") return { n, espion: true };
    if (d.type === "chien") return { n, oui: Math.random() < .5 };
    if (d.type === "pyromane") return d.essence.length > 2 && Math.random() < .6 ? { n, feu: true } : { n, id: h(d.cibles) ?? null };
    if (d.juge && Math.random() < .15) setTimeout(() => this.agir("jeu", { n, juge: true }, id), 0);
    if (d.type === "noir") return { n, oui: Math.random() < .5 };
    if (d.type === "sorciere") return { n, vie: !!d.victime && Math.random() < .6, mort: d.mort && Math.random() < .2 ? h(d.cibles) : null };
    if (d.type !== "cible") return { n };
    if (d.max === 2) return { n, ids: [...d.cibles].sort(() => Math.random() - .5).slice(0, 2) };
    let c = d.cibles.filter(x => x !== p.amoureux);
    if (loup && ["vote", "chasseur", "hurleur", "louvoyant"].includes(d.etape)) c = c.filter(x => !meute.includes(x));
    if (["loups", "colere"].includes(d.etape)) { const deja = Object.values(this.tous.loups.choix); if (deja.length) c = [h(deja)]; }
    if (!loup && ["vote", "chasseur"].includes(d.etape)) { const vus = p.infos.filter(i => i.type === "vision" && (ROLES[i.role].camp === "loups" || i.role === "blanc") && vivant(i.ids[0])).map(i => i.ids[0]); if (vus.length) c = [vus[0]]; }
    if (["pretre", "dictateur"].includes(d.etape) && Math.random() < .75) return { n, id: null };
    if (d.min === 0 && (d.etape === "corbeau" || !c.length) && Math.random() < .3) return { n, id: null };
    return { n, id: h(c.length ? c : d.cibles) ?? null };
  }
}
