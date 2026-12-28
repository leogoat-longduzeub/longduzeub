// La liaison entre les téléphones et la TV, à poser sur un salon (commun/salon.js). Mode d'emploi : BASE-TV.md.
// Chaque téléphone est relié directement à l'hôte et à la TV. Si le réseau l'empêche, tout passe par Firestore, plus lentement.
const Tele = (() => {
  const LENT = 1000, LENT_VIF = 2500, MAX_SECOURS = 8000;
  const deja = new WeakMap();
  const lier = s => { if (s.essai) return Essai.lier(s); let l = deja.get(s); if (!l) deja.set(s, l = new Liaison(s)); return l; };

  class Liaison {
    constructor(s) {
      this.s = s; this.moi = s.moi; this._f = {}; this._n = 0; this._ses = Math.random().toString(36).slice(2, 8); this._neuf = Paire.tri();
      this._paires = {}; // hôte : une par joueur, plus « tv ». Autres : « hote » et « tv ».
      this._essais = {}; this._demandes = {}; this._aFaire = []; this._vifs = new Map(); this._boites = {}; this._dates = {}; this._tv = null; this._photos = {};
      this.etat = s.etat; this._debut = s.maintenant();
      s.surAction(a => this._action(a));
      this._arrets = [
        s.ecouter("etat", e => this._recevoirEtat(e)),
        s.ecouter("canaux", c => this._lireBoite(c["tele-" + this.moi])),
        s.ecouter("joueurs", () => this._gens()),
        s.ecouter("phase", () => this._direPhase()),
        s.ecouter("hote", () => this._changerHote()),
        s.ecouter("attente", () => { this._essais = {}; this.etat = s.etat; this._v = 0; }),
        s.ecouter("fin", () => this.fermer()),
      ];
      this._horloge = setInterval(() => this._veiller(), 1000);
      this._reveil = () => { if (!document.hidden) { this._essais = {}; for (const p of Object.values(this._paires)) p.battre(); setTimeout(() => this._veiller(), 1500); } };
      document.addEventListener("visibilitychange", this._reveil);
    }

    // ---- événements : message, etat, tv, liens
    quand(evt, fn) {
      (this._f[evt] ??= new Set()).add(fn);
      if (evt === "etat" && this.etat) fn(this.etat);
      if (evt === "tv") fn(this._resumeTV(false));
      if (evt === "liens") fn(this.lien);
      return () => this._f[evt].delete(fn);
    }
    _dire(evt, v) { for (const f of [...(this._f[evt] ?? [])]) try { f(v); } catch (e) { console.error(e); } }

    // ---- état des liens
    _ouverte(nom) { return !!this._paires[nom]?.ouvert; }
    get lien() { return this.s.estHote || this._ouverte("hote") ? "direct" : "secours"; }
    get lienTV() {
      if (!this._tv) return "absente"; if (this._ouverte("tv")) return "direct";
      return !this.s.estHote && this._ouverte("hote") && this._tv.direct ? "relais" : "secours";
    }
    // Vrai si la TV peut vraiment jouer du son : elle le dit elle-même (tele/tv.js), car son navigateur le bloque jusqu'à un appui.
    get sonTV() { return !!this._tv && this._son?.ses === this._tv.ses && this._son.oui; }
    get lent() { return this.lienTV === "secours" || this.lien === "secours"; }
    get latence() { const p = this._paires.tv ?? this._paires.hote; return p?.ouvert ? p.rtt : null; }
    lienDe(id) { return id === this.moi ? "direct" : this._paires[id]?.ouvert ? "direct" : this._essais[id]?.vu ? "coupe" : "secours"; }
    // Heure commune à tous, celle de l'hôte. Précise à quelques millisecondes quand la liaison est directe.
    maintenant() { const p = this._paires.hote; return !this.s.estHote && p?.ecart != null ? Date.now() + p.ecart : this.s.maintenant(); }
    _resumeTV(neuve) { return { lien: this.lienTV, neuve }; }

    // ---- envoyer. dest : "hote", "tv", "tous" (tous les autres téléphones) ou l'id d'un joueur
    envoyer(dest, type, data = null) { return this._partir({ d: dest, f: this.moi, y: type, v: data, t: Math.round(this.maintenant()), i: `${this._ses}${this.moi.slice(0, 5)}${++this._n}` }); }
    vif(dest, type, data = null) { return this._partir({ d: dest, f: this.moi, y: type, v: data, t: Math.round(this.maintenant()), r: 1 }); }
    _partir(m) {
      if (this.s.fini) return false;
      const h = this.s.estHote;
      if (m.d === "hote" && h || m.d === this.moi) { queueMicrotask(() => this._livrer(m)); return true; }
      if (m.d === "tous" && h) { for (const j of this.s.joueurs) if (j.id !== this.moi && j.id !== m.f) this._partir({ ...m, d: j.id }); return true; }
      if (m.d === "tv" && !this._tv) return false;
      const pris = nom => { const p = this._paires[nom]; return !!p?.ouvert && (m.r ? p.vif(m) : p.envoyer(m)); };
      if (m.d === "tv" && pris("tv")) return true;
      if (h) return pris(m.d) || this._secours(m);
      return pris("hote") || this._secours(m);
    }
    // Sans liaison directe : des paquets espacés dans Firestore, pour ne pas vider le quota gratuit.
    _secours(m) {
      const nom = this.s.estHote ? m.d : "hote";
      if (JSON.stringify(m).length > MAX_SECOURS) { if (!m.y.startsWith("_")) console.warn("tele : message trop gros sans liaison directe", m.y); return false; }
      if (m.r) this._vifs.set(nom + m.d + m.f + m.y, { nom, m }); else this._aFaire.push({ nom, m });
      this._proche ??= setTimeout(() => { this._proche = null; this._vider(); }, 40); return true;
    }
    _vider() {
      if (this.s.fini) return; clearTimeout(this._bientot);
      const t = Date.now(), noms = new Set(this._aFaire.map(x => x.nom)), prets = [];
      let suite = Infinity;
      for (const [k, x] of this._vifs) { const du = (this._dates["v" + x.nom] ?? 0) + LENT_VIF; if (noms.has(x.nom) || du <= t) { prets.push(x); this._vifs.delete(k); noms.add(x.nom); this._dates["v" + x.nom] = t; } else suite = Math.min(suite, du); }
      for (const nom of noms) {
        const du = (this._dates[nom] ?? 0) + LENT; if (du > t) { suite = Math.min(suite, du); for (const x of prets) if (x.nom === nom) this._vifs.set(nom + x.m.d + x.m.f + x.m.y, x); continue; }
        this._dates[nom] = t; const lot = [...this._aFaire, ...prets].filter(x => x.nom === nom).map(x => x.m); this._aFaire = this._aFaire.filter(x => x.nom !== nom);
        if (this.s.estHote) this._poster(nom, lot);
        else { let paquet = [], n = 0; const partir = () => { if (paquet.length) this.s.agir("tele:m", paquet).catch(() => {}); paquet = []; n = 0; }; for (const m of lot) { const l = JSON.stringify(m).length; if (n + l > 9000) partir(); paquet.push(m); n += l + 1; } partir(); }
      }
      if (suite < Infinity) this._bientot = setTimeout(() => this._vider(), Math.max(20, suite - Date.now()));
    }
    // Boîte d'un joueur ou de la TV : la réponse à sa demande de liaison et ses derniers messages.
    _poster(nom, lot, plus) {
      const membre = nom === "tv" ? this._tv?.id : nom; if (!membre) return;
      const b = this._boites[nom] ??= { ...(this.s.canaux["tele-" + nom] ?? {}), l: [] }; Object.assign(b, plus);
      const t = this.maintenant(); b.l = [...b.l.filter(m => t - m.t < 25000), ...lot]; while (JSON.stringify(b.l).length > 45000) b.l.shift();
      this.s.canal("tele-" + nom, [membre], { ...b }).catch(e => console.warn("tele", e.code));
    }
    _lireBoite(b) {
      if (!b || this.s.estHote) return;
      const p = this._paires.hote; if (b.n && p && b.n === p.n && !p.repondu) { p.repondu = true; p.conclure(b.sdp).catch(() => p.fermer()); }
      for (const m of b.l ?? []) if (m.t > this._debut - 4000) this._arriver(m, "hote");
    }

    // ---- recevoir
    _action(a) {
      if (a.type === "tele:o") return void this._repondre(a.de, a.data);
      if (a.type === "tele:m") { for (const m of [].concat(a.data ?? [])) this._arriver({ ...m, f: a.de }, a.de); return; }
      this._livrer({ f: a.de, y: a.type, v: a.data, t: a.t, i: a.id });
    }
    _arriver(m, par) {
      if (!m?.y) return;
      if (par === "tv") m.f = "tv";
      if (this.s.estHote) {
        if (par !== "tv") m.f = par;
        if (m.d !== "hote" && m.d !== this.moi) { // l'hôte fait passer
          if (!this._neuf(m.i)) return; this._partir(m);
          if (m.d === "tous") this._livrer({ ...m, i: 0 }); return;
        }
      }
      this._livrer(m);
    }
    _livrer(m) {
      if (!this._neuf(m.i)) return;
      if (m.y[0] === "_") return this._interne(m);
      this._dire("message", { de: m.f, type: m.y, data: m.v, t: m.t, vif: !!m.r });
    }
    _interne(m) {
      if (m.y === "_etat") return this._recevoirEtat(m.v);
      if (m.y === "_tv" && m.f === this.s.hote) { const neuve = !!m.v && m.v.ses !== this._tv?.ses; this._tv = m.v; if (neuve) { this._essais.tv = null; this._paires.tv?.fermer(); } this._dire("tv", this._resumeTV(neuve)); this._veiller(); return; }
      if (m.y === "_son" && m.f === "tv") { this._son = m.v; this._dire("tv", this._resumeTV(false)); return; }
      if (m.y === "_sig" && m.f === "tv") { const p = this._paires.tv; if (p && p.n === m.v.n && !p.repondu) { p.repondu = true; p.conclure(m.v.sdp).catch(() => p.fermer()); } }
    }

    // ---- état public de la partie, écrit par l'hôte
    ecrire(etat, plus = {}) {
      if (!this.s.estHote) return Promise.resolve();
      etat.v = this._v = Math.max((this._v ?? 0) + 1, (etat.v ?? 0) + 1, Math.round(this.maintenant())); this.etat = etat;
      this._diffuser(etat); if (!plus.leger) return this.s.ecrireTout({ ...plus, etat }).catch(e => console.warn("tele", e.code));
      queueMicrotask(() => this._dire("etat", etat)); return Promise.resolve();
    }
    modifier(champs, plus) { return this.ecrire({ ...this.etat, ...champs }, plus); }
    _direPhase() { if (this.s.estHote && this._ouverte("tv")) this._paires.tv.envoyer({ d: "tv", f: this.moi, y: "_phase", v: this.s.phase, t: Date.now(), i: 0 }); }
    _diffuser(etat, seul) { for (const [nom, p] of Object.entries(this._paires)) if (p.ouvert && (!seul || nom === seul)) p.envoyer({ d: nom, f: this.moi, y: "_etat", v: etat, t: Date.now(), i: 0 }); }
    _recevoirEtat(e) { if (!e) return; if (e.v && e.v < (this._v ?? 0)) return; const meme = e.v && e.v === this._v && !this.s.estHote; this._v = e.v ?? 0; this.etat = e; if (!meme) this._dire("etat", e); }

    // ---- liaisons directes
    _creer(nom, n) {
      this._paires[nom]?.fermer(); const l = this, e = this._essais[nom] ??= { n: 0, t: 0 };
      const p = this._paires[nom] = new Paire({
        heure: () => l.maintenant(), message: m => l._arriver(m, nom),
        traine: r => r.forEach(m => m.y !== "_etat" && l._secours(m)),
        ouvert() { e.n = 0; e.vu = true; clearTimeout(p.limite); l._ouvrir(nom); },
        ferme(perdus) { clearTimeout(p.limite); if (l._paires[nom] === p) delete l._paires[nom]; e.t = Date.now(); if (l.s.fini) return; for (const m of perdus) if (m.y !== "_etat") l._partir(m); l._bouger(nom); },
      });
      p.n = n; p.limite = setTimeout(() => { if (!p.ouvert) p.fermer(); }, 20000); return p;
    }
    _ouvrir(nom) {
      if (this.s.estHote) {
        if (this.etat && this.etat.v) this._diffuser(this.etat, nom);
        if (nom === "tv") { this._photos = {}; this._direPhase(); this._annoncerTV(); } else this._partir({ d: nom, f: this.moi, y: "_tv", v: this._etatTV(), t: Date.now() });
      }
      this._bouger(nom);
    }
    _bouger(nom) {
      if (this.s.estHote) { if (nom === "tv") this._annoncerTV(); this._gens(); }
      this._dire("liens", this.lien); if (this._tv) this._dire("tv", this._resumeTV(false));
    }
    _etatTV() { return this._tv && { id: this._tv.id, ses: this._tv.ses, direct: this._ouverte("tv") }; }
    // Dit aux joueurs où en est la TV ; `nouveaux` : seulement à ceux qui ne la connaissent pas encore.
    _annoncerTV(nouveaux) { const v = this._etatTV(); this._dits ??= {}; for (const j of this.s.joueurs) if (j.id !== this.moi && (!nouveaux && this._ouverte(j.id) || this._dits[j.id] !== v?.ses)) { this._dits[j.id] = v?.ses; this._partir({ d: j.id, f: this.moi, y: "_tv", v, t: Math.round(this.maintenant()), i: `${this._ses}tv${++this._n}` }); } }
    // Les demandes : un joueur demande à l'hôte (par Firestore) et à la TV (à travers l'hôte). La TV demande à l'hôte.
    async _demander(nom) {
      const e = this._essais[nom] ??= { n: 0, t: 0 }; if (!Paire.possible() || this._paires[nom] || Date.now() - e.t < [0, 5000, 20000, 60000][Math.min(e.n, 3)] || e.n > 6) return;
      e.n++; e.t = Date.now(); const p = this._creer(nom, `${this._ses}${++this._n}`);
      try { const sdp = await p.offrir(); if (p.fini) return; if (nom === "hote") await this.s.agir("tele:o", { n: p.n, sdp }); else this.envoyer("tv", "_sig", { n: p.n, sdp }); } catch (x) { console.warn("tele", x); p.fermer(); }
    }
    async _repondre(nom, { n, sdp } = {}) {
      if (!Paire.possible() || !n || !sdp || this._demandes[nom] === n) return; this._demandes[nom] = n;
      const p = this._creer(nom, n);
      try { const r = await p.accepter(sdp); if (!p.fini) { delete this._dates[nom]; this._poster(nom, [], { n, sdp: r }); } } catch (x) { console.warn("tele", x); p.fermer(); }
    }
    _veiller() {
      if (this.s.fini) return this.fermer();
      if (!this.s.estHote && this.s.hote && !document.hidden) { this._demander("hote"); if (this._tv) this._demander("tv"); }
    }
    _changerHote() {
      const h = this.s.hote; if (!h || h === this._hote) return; const avant = this._hote; this._hote = h;
      if (avant) { for (const [nom, p] of Object.entries(this._paires)) if (nom !== "tv" || this.s.estHote) p.fermer(); this._essais = {}; this._demandes = {}; this._boites = {}; }
      this._arretTV?.(); this._arretTV = null;
      if (this.s.estHote) { this._suivreTV(); if (this.etat?.v) this._v = this.etat.v; }
      this._veiller(); this._dire("liens", this.lien);
    }
    // L'hôte surveille le casier de la TV.
    _suivreTV() {
      const { f, b } = this.s;
      this._arretTV = f.onSnapshot(f.doc(b.db, "salons", Paire.casier(this.s.code)), d => {
        const v = d.exists() && d.data(); if (!v || v.jeu !== "tele" || d.metadata.fromCache || v.expire?.toMillis() < this.s.maintenant()) return;
        let c; try { c = JSON.parse(v.etat); } catch { return; }
        const neuve = this._tv?.ses !== c.ses; this._tv = { id: v.hote, ses: c.ses };
        if (neuve) { this._photos = {}; delete this._boites.tv; this._dire("tv", this._resumeTV(true)); this._annoncerTV(); this._gens(true); }
        if (c.n) this._repondre("tv", c);
        for (const m of c.l ?? []) if (m.t > this._debut - 4000) this._arriver(m, "tv");
      }, e => console.warn("tele tv", e.code));
    }
    // L'hôte tient la TV au courant des joueurs ; les photos seulement par la liaison directe.
    _gens(force) {
      if (!this.s.estHote || !this._tv) return; this._annoncerTV(true);
      const l = this.s.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, style: j.style, hote: j.id === this.s.hote, lien: this.lienDe(j.id) })), t = JSON.stringify([l, this._ouverte("tv")]);
      if (t !== this._gensDits || force) { this._gensDits = t; this.envoyer("tv", "_gens", l); }
      if (this._ouverte("tv")) for (const j of this.s.joueurs) if (j.photo && this._photos[j.id] !== j.photo) { this._photos[j.id] = j.photo; this.envoyer("tv", "_photo", { id: j.id, photo: j.photo }); }
    }
    fermer() { clearInterval(this._horloge); clearTimeout(this._bientot); clearTimeout(this._proche); this._arrets.forEach(f => f()); this._arretTV?.(); document.removeEventListener("visibilitychange", this._reveil); for (const p of Object.values(this._paires)) p.fermer(); deja.delete(this.s); }
  }
  return { lier };
})();
