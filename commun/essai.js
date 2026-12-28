// Partie d'essai : jouer seul contre des bots, sans connexion et sans TV. Mode d'emploi : BASE-COMMUNE.md.
// Tout se passe dans la mémoire de ce téléphone. Rien n'est compté dans les statistiques, le classement ni le passe.
//   Essai.actif                      -> vrai quand la page est ouverte avec ?essai=1
//   Essai.bouton({ tv: true })       -> le bouton « Essayer avec des bots » pour Accueil.creer
//   Essai.robots(b => (etat, prive) => { … })   -> dans mon-jeu/bots.js : le cerveau d'un bot, rappelé à chaque nouveauté
//     b.s : son salon (même usage que Salon)   b.L : sa liaison TV (si tele/liaison.js est chargé)   b.moi   b.n (0, 1, 2…)
//     b.une(cle, min, max, fn) : fait fn une seule fois par clé, après un délai au hasard entre min et max millisecondes
const Essai = (() => {
  const params = new URLSearchParams(location.search), actif = params.get("essai") === "1", jeu = location.pathname.split("/").at(-2);
  const NOMS = ["Robo", "Zigzag", "Turbo", "Pixel", "Boulon", "Gizmo", "Bidule", "Tournevis", "Cosmo", "Ressort", "Câblo", "Puce", "Vortex", "Klaxon", "Moteur"];
  const copie = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v)), hasard = n => Math.floor(Math.random() * n);
  let cerveau = null, salle = null;

  // Ce que tout le monde partage ; chaque joueur en reçoit des copies, comme avec un vrai salon.
  class Commun {
    constructor(options) { this.options = options; this.gens = []; this.phase = "attente"; this.partie = 0; this.etat = {}; this.prives = {}; this.canaux = {}; this.positions = {}; this.file = Promise.resolve(); this.lies = new Map(); this.tv = null; }
    get hote() { return this.gens[0]; }
    diffuser(quoi) { for (const g of [...this.gens]) g._recevoir(quoi); }
    fiches() { return Compte.distinguer(this.gens.map(g => ({ ...g.fiche, id: g.moi, data: g.maData }))); }
  }

  class Joueur {
    constructor(commun, id, fiche) {
      this.c = commun; this.moi = id; this.fiche = { pseudo: fiche.pseudo, photo: fiche.photo ?? "", style: fiche.style ?? {}, arrive: Date.now() + commun.gens.length };
      this.maData = {}; this.essai = true; this.code = "ESSAI"; this.jeu = commun.options.jeu; this.fini = false; this._f = {}; this._t = {};
      this.joueurs = []; this.etat = {}; this.prive = null; this.canaux = {}; this.positions = {};
      commun.gens.push(this); commun.diffuser("joueurs");
    }
    get hote() { return this.c.gens[0]?.moi ?? ""; }
    get estHote() { return this.c.gens[0] === this; }
    get phase() { return this.c.phase; }
    get partie() { return this.c.partie; }
    maintenant() { return Date.now(); }
    ecouter(evt, fn) { (this._f[evt] ??= new Set()).add(fn); const v = this._valeur(evt); if (v !== undefined) fn(v); return () => this._f[evt].delete(fn); }
    _valeur(e) { return { etat: this.etat, joueurs: this.joueurs, prive: this.prive ?? undefined, canaux: this.canaux, positions: this.positions, hote: this.hote }[e]; }
    _dire(evt, v = this._valeur(evt)) { for (const fn of [...(this._f[evt] ?? [])]) try { fn(v); } catch (e) { console.error(e); } }
    _lire(quoi) {
      const c = this.c, h = this.estHote;
      if (quoi === "joueurs") return c.fiches().map(j => ({ ...j, moi: j.id === this.moi }));
      if (quoi === "etat") return c.etat;
      if (quoi === "prive") return c.prives[this.moi] ?? null;
      if (quoi === "canaux") return Object.fromEntries(Object.entries(c.canaux).filter(([, x]) => h || x.membres.includes(this.moi)).map(([k, x]) => [k, x.data]));
      return Object.fromEntries(Object.entries(c.positions).filter(([, x]) => h || x.pour.includes(this.moi) || x.pour.includes("tous")).map(([k, x]) => [k, x.data]));
    }
    _recevoir(quoi) { if (this.fini) return; const v = copie(this._lire(quoi)), t = JSON.stringify(v); if (this._t[quoi] === t) return; this._t[quoi] = t; this[quoi] = v; this._dire(quoi); }

    // ---- tout le monde
    async agir(type, data = null) {
      const a = { id: Math.random().toString(36).slice(2, 12), de: this.moi, type, data: copie(data), t: Date.now() }, c = this.c;
      c.file = c.file.then(async () => { while (!c.hote?._surAction && !c.hote?.fini) await new Promise(ok => setTimeout(ok, 100)); if (!c.hote.fini) await c.hote._surAction(a); }).catch(e => console.error(e));
    }
    async maFiche(data) { this.maData = { ...this.maData, ...copie(data) }; this.c.diffuser("joueurs"); }
    async position(data, pour = "tous") { if (data == null) delete this.c.positions[this.moi]; else this.c.positions[this.moi] = { pour: [this.moi, ...[].concat(pour)], data }; this.c.diffuser("positions"); }
    effacerPosition() { return this.position(null); }
    suivrePositions() {}
    async quitter() { if (this.estHote) sortir(); else retirer(this); }

    // ---- hôte
    surAction(fn) { this._surAction = fn; }
    ecrire(etat) { return this.ecrireTout({ etat }); }
    modifier(champs) { return this.ecrire({ ...this.etat, ...champs }); }
    prive_(id, data) { return this.ecrireTout({ prives: { [id]: data } }); }
    canal(nom, membres, data) { return this.ecrireTout({ canaux: { [nom]: { membres, data } } }); }
    async ecrireTout({ etat, prives = {}, canaux = {} } = {}) {
      if (!this.estHote) return; const c = this.c;
      if (etat !== undefined) { this.etat = etat; this._t.etat = JSON.stringify(etat); c.etat = copie(etat); queueMicrotask(() => this._dire("etat")); }
      for (const [k, v] of Object.entries(copie(prives))) v === null ? delete c.prives[k] : c.prives[k] = v;
      for (const [k, v] of Object.entries(copie(canaux))) v === null ? delete c.canaux[k] : c.canaux[k] = v;
      await new Promise(ok => setTimeout(ok, 40));
      if (!this.fini) for (const q of ["canaux", "prive", "etat"]) c.diffuser(q);
    }
    async exclure(id) { const g = this.c.gens.find(x => x.moi === id); if (g && g !== this) { retirer(g); g._dire("fin", "exclu"); } }
    async _phase(phase) { this.c.phase = phase; for (const g of [...this.c.gens]) g._dire("phase", phase); this.c.tv?.phase(phase); }
    async lancer() { this.c.partie++; await this._phase("jeu"); }
    async rejouer() { const c = this.c; c.prives = {}; c.canaux = {}; c.positions = {}; c.etat = {}; for (const g of c.gens) g.maData = {}; for (const q of ["prive", "canaux", "positions", "etat", "joueurs"]) c.diffuser(q); await this._phase("attente"); }
    fermer() { return this.quitter(); }
  }

  /* ---------- Les bots ---------- */
  const DEPART = { undercover: 5, braquage: 2, rafale: 4, tueur: 4 };
  function ajouter() {
    const c = salle, pris = c.gens.map(g => g.fiche.pseudo), nom = NOMS.find(n => !pris.includes(n)); if (!nom || c.gens.length >= c.options.max) return null;
    const s = new Joueur(c, "bot" + NOMS.indexOf(nom).toString(36) + "essai", { pseudo: nom }); animer(s, NOMS.indexOf(nom)); return s;
  }
  function retirer(g) { const c = g.c; g.fini = true; g.arreter?.(); c.gens = c.gens.filter(x => x !== g); delete c.prives[g.moi]; delete c.positions[g.moi]; c.lies.delete(g.moi); c.diffuser("joueurs"); c.diffuser("canaux"); c.tv?.gens(); }
  function animer(s, n) {
    if (!cerveau) return;
    const L = typeof Tele === "undefined" ? null : Tele.lier(s); let minuteries = new Set(), faits = new Set(), penser = null;
    const b = { s, L, moi: s.moi, n, hasard, pris: l => l[hasard(l.length)],
      une(cle, min, max, fn) {
        if (faits.has(cle)) return; faits.add(cle);
        const m = setTimeout(async () => { minuteries.delete(m); if (s.fini || s.phase !== "jeu") return; try { await fn(); } catch (e) { console.error("bot", s.fiche.pseudo, e); } }, min + Math.random() * (max - min)); minuteries.add(m);
      } };
    const vider = () => { minuteries.forEach(clearTimeout); minuteries.clear(); faits = new Set(); penser = null; };
    const reflechir = () => { const e = L ? L.etat : s.etat; if (s.fini || s.phase !== "jeu" || !e || !Object.keys(e).length) return; penser ??= cerveau(b); try { penser(e, s.prive); } catch (x) { console.error("bot", s.fiche.pseudo, x); } };
    for (const q of ["etat", "prive", "canaux", "joueurs"]) s.ecouter(q, reflechir); L?.quand("etat", reflechir);
    s.ecouter("phase", p => { vider(); if (p === "jeu") reflechir(); }); s.arreter = vider;
  }

  // Remplace la connexion d'un vrai salon (voir Salon.ouvrir).
  function creer(options) {
    const c = salle = new Commun(options), m = Compte.moi(), moi = new Joueur(c, "moiessai", { ...m, pseudo: m.pseudo || "Moi" });
    const n = Math.min(options.max, Math.max(options.min, params.has("bots") ? 1 + Number(params.get("bots")) : 1 + (options.bots ?? DEPART[jeu] ?? 3)));
    if (cerveau) while (c.gens.length < n) ajouter();
    return moi;
  }
  // En haut de la salle d'attente, à la place du code.
  function carton(s) {
    const d = document.createElement("div"), t = document.createElement("b"), p = document.createElement("span"); d.className = "salon-essai"; t.textContent = "Partie d'essai"; p.textContent = "Rien n'est compté dans tes statistiques, le classement ni le passe."; d.append(t, p);
    if (cerveau) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "Ajouter un bot"; b.onclick = () => { ajouter(); salle.tv?.gens(); }; d.append(b); s.ecouter("joueurs", l => { b.hidden = l.length >= Math.min(salle.options.max, NOMS.length + 1); }); }
    return d;
  }

  /* ---------- La liaison avec la TV, sans réseau ---------- */
  class Lien {
    constructor(s) {
      this.s = s; this.moi = s.moi; this.c = s.c; this._f = {}; this.etat = s.etat; this.latence = 1; this.lien = "direct"; this.lent = false; this.c.lies.set(s.moi, this);
      s.surAction(a => this._livrer({ de: a.de, type: a.type, data: a.data, t: a.t, vif: false }));
      s.ecouter("etat", e => { if (e.v && e.v < (this._v ?? 0)) return; const meme = e.v && e.v === this._v; this._v = e.v ?? 0; this.etat = e; if (!meme || s.estHote) this._dire("etat", e); });
      s.ecouter("attente", () => { this.etat = s.etat; this._v = 0; });
      s.ecouter("joueurs", () => this.c.tv?.gens());
    }
    quand(evt, fn) { (this._f[evt] ??= new Set()).add(fn); if (evt === "etat" && this.etat) fn(this.etat); if (evt === "tv") fn({ lien: this.lienTV, neuve: false }); if (evt === "liens") fn("direct"); return () => this._f[evt].delete(fn); }
    _dire(evt, v) { for (const f of [...(this._f[evt] ?? [])]) try { f(v); } catch (e) { console.error(e); } }
    _livrer(m) { if (!this.s.fini) this._dire("message", m); }
    get lienTV() { return this.c.tv ? "direct" : "absente"; }
    lienDe() { return "direct"; }
    maintenant() { return Date.now(); }
    _partir(dest, type, data, vif) { return poster(this.c, this.moi, dest, type, data, vif); }
    envoyer(dest, type, data = null) { return this._partir(dest, type, data, false); }
    vif(dest, type, data = null) { return this._partir(dest, type, data, true); }
    ecrire(etat, plus = {}) {
      if (!this.s.estHote) return Promise.resolve();
      etat.v = this._v = Math.max((this._v ?? 0) + 1, (etat.v ?? 0) + 1, Date.now()); this.etat = etat;
      const t = JSON.stringify(etat); setTimeout(() => { for (const l of this.c.lies.values()) if (l !== this && !l.s.fini && etat.v > (l._v ?? 0)) { l._v = etat.v; l.etat = JSON.parse(t); l._dire("etat", l.etat); } this.c.tv?.etat(JSON.parse(t)); }, 8);
      const { leger, ...reste } = plus; if (!leger) return this.s.ecrireTout({ ...reste, etat });
      queueMicrotask(() => this._dire("etat", etat)); return Promise.resolve();
    }
    modifier(champs, plus) { return this.ecrire({ ...this.etat, ...champs }, plus); }
    fermer() { this.c.lies.delete(this.moi); }
  }
  function poster(c, de, dest, type, data, vif) {
    const m = JSON.stringify({ de, type, data, t: Date.now(), vif }), a = d => setTimeout(() => d === "tv" ? c.tv?.message(JSON.parse(m)) : c.lies.get(d === "hote" ? c.hote.moi : d)?._livrer(JSON.parse(m)), 8);
    if (dest === "tv" && !c.tv) return false;
    if (dest === "tous") { for (const id of c.lies.keys()) if (id !== de) a(id); } else a(dest); return true;
  }
  const liens = new WeakMap(), lier = s => { let l = liens.get(s); if (!l) liens.set(s, l = new Lien(s)); return l; };

  // La TV simulée : appelée par tele/tv.js depuis le cadre du haut de essai.html. Même résultat que TeleTV.ouvrir.
  function ouvrirTV(o) {
    const dire = (nom, ...v) => { if (o[nom]) try { o[nom](...v); } catch (e) { console.error(e); } };
    const T = { code: "ESSAI", gens: [], lent: false, lien: "direct", phase: "attente", etat: {}, maintenant: () => Date.now(), envoyer: (d, y, x) => poster(salle, "tv", d, y, x ?? null, false), vif: (d, y, x) => poster(salle, "tv", d, y, x ?? null, true), fermer() {} };
    let v = 0; const attendre = setInterval(() => {
      const c = salle; if (!c) return; clearInterval(attendre);
      c.tv = {
        message: m => dire("message", m),
        etat(e) { if (e.v && e.v <= v) return; v = e.v ?? 0; T.etat = e; dire("etat", e, T.phase); },
        phase(p) { T.phase = p; if (p === "attente") { v = 0; T.etat = {}; } dire("etat", T.etat, p); },
        gens() { const l = c.fiches().map((j, i) => ({ id: j.id, pseudo: j.pseudo, photo: j.photo, style: j.style, hote: !i, lien: "direct" })), t = JSON.stringify(l); if (t === this.dits) return; this.dits = t; T.gens = l; dire("gens", l); },
      };
      dire("lien", "direct"); c.tv.gens(); T.phase = c.phase; const e = lier(c.hote).etat; if (e?.v) c.tv.etat(copie(e)); else dire("etat", T.etat, T.phase);
      for (const l of c.lies.values()) l._dire("tv", { lien: "direct", neuve: true });
    }, 60);
    return T;
  }

  /* ---------- Entrer et sortir ---------- */
  const ouvrir = (url, remplacer) => { const f = parent !== window && parent.essaiSortir ? parent : window; remplacer ? f.location.replace(url) : f.location.href = url; };
  let sorti = false;
  function sortir() { if (sorti) return; sorti = true; for (const g of salle?.gens ?? []) { g.fini = true; g.arreter?.(); } ouvrir(new URL("./", location.href).href, true); }
  const bouton = ({ tv = false, detail = "Seul, rien n'est compté" } = {}) => ({ icone: "robot", texte: "Essayer avec des bots", detail, action: () => ouvrir(new URL(tv ? `../commun/essai.html?jeu=${jeu}` : "./?essai=1", location.href).href) });
  if (actif) {
    window.essaiTV = ouvrirTV; window.essaiEtat = () => salle && { phase: salle.phase, etat: JSON.stringify(salle.etat) }; // la TV du Braquage relit l'état elle-même
    // La flèche du menu, hors partie, revient à l'accueil du jeu.
    addEventListener("click", e => { const a = e.target.closest?.("a[href]"); if (a && !e.defaultPrevented) { e.preventDefault(); sortir(); } });
  }
  return { actif, robots: f => { cerveau = f; }, bouton, creer, carton, lier, sortir, get salle() { return salle; } };
})();
