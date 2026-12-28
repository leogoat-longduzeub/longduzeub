// Salons en ligne : salle d'attente, joueurs, état partagé, secrets, actions, positions.
// Mode d'emploi : commentaires ci-dessous et BASE-COMMUNE.md. L'hôte est l'arbitre de la partie.
const Salon = (() => {
  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", CLE = "longduzeub.salon", VIE = 12 * 3600e3, JOUR = 24 * 3600e3;
  const code6 = () => [...crypto.getRandomValues(new Uint8Array(6))].map(n => LETTRES[n % 32]).join("");
  // Une partie « longue » (tout un week-end) a son propre souvenir : jouer à autre chose entre-temps ne l'efface pas.
  const souvenirDe = longue => { const cle = longue ? `${CLE}.${longue}` : CLE; return { lire() { try { return JSON.parse(localStorage.getItem(cle)) ?? {}; } catch { return {}; } }, ecrire(v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} } }; };
  const lireJSON = (t, d) => { try { return t ? JSON.parse(t) : d; } catch { return d; } };
  const RACINE = new URL("../", document.currentScript.src).href, params = new URLSearchParams(location.search);
  // On arrive d'un autre jeu avec tout le salon (voir changerJeu) : on entre sans rien demander. L'adresse est nettoyée pour qu'un rechargement reste normal.
  const enSuite = params.get("suite") === "1"; if (enSuite) { params.delete("suite"); history.replaceState(history.state, "", "?" + params); }
  // L'adresse à taper sur la TV : le lien court pour l'ancienne adresse de l'app, sinon celle où l'app est ouverte.
  const adresseTV = /mrtoad6834/.test(location.host) ? "lgzbgames.github.io/tv" : (RACINE + "tv").replace(/^https?:\/\//, "");
  const pause = ms => new Promise(ok => setTimeout(ok, ms));

  function phrase(e) {
    if (e?.code === "permission-denied") return "Firebase refuse l'accès. Si le jeu en ligne n'a encore jamais marché, il faut publier les nouvelles règles Firebase.";
    if (e?.code === "resource-exhausted") return "La limite gratuite de Firebase est atteinte pour aujourd'hui. Le jeu en ligne revient demain matin.";
    if (e?.code || !e?.message || /import|fetch|module/i.test(e.message)) return "Pas de connexion. Vérifie ton réseau, puis réessaie.";
    return e.message;
  }

  // ---- la soirée : tant qu'on garde le même code, chacun compte ses points (3 la victoire, 1 la partie) et les montre dans sa fiche, au champ style._soir :
  // { c: code, p: parties, v: victoires, d: { j: dossier du jeu, t: heure, g: 1 si gagné } }. Aucune règle Firebase à changer.
  const SOIR = "longduzeub.soir", SOIREES = "longduzeub.soirees", lireCle = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch { return d; } }, garderCle = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };
  const monSoir = code => { const s = lireCle(SOIR, null); return s?.c === code ? s : { c: code, p: 0, v: 0, d: null, vus: {} }; };
  const monStyle = code => { const { vus, ...s } = monSoir(code), y = { ...Compte.moi().style }; if (s.p) y._soir = s; const t = JSON.stringify(y); return t.length <= 2000 ? t : "{}"; };
  const points = (j, code) => { const s = j?.style?._soir; return s?.c === code ? (Number(s.p) || 0) + 2 * (Number(s.v) || 0) : 0; };
  let courante = null;
  Compte.apresPartie(({ jeu, gagne }) => {
    const s = courante; if (!s || s.fini || s.longue) return;
    const m = monSoir(s.code); m.p++; if (gagne) m.v++; m.d = { j: s.jeu, t: Math.round(s.maintenant()), g: gagne ? 1 : 0 }; garderCle(SOIR, m);
    const l = lireCle(SOIREES, []); let x = l.at(-1); if (x?.c !== s.code) l.push(x = { c: s.code, t: Date.now(), gens: [], jeux: [] });
    x.gens = [...new Set([...x.gens, ...s.joueurs.map(j => j.pseudo)])].slice(0, 30); x.jeux.push({ nom: jeu, t: m.d.t, g: gagne ? [Compte.moi().pseudo] : [] }); garderCle(SOIREES, l.slice(-30));
    s.f.updateDoc(s.sous("joueurs", s.moi), { style: monStyle(s.code) }).catch(() => {}); comparer(s);
  });
  // Les autres annoncent leur résultat de la même partie : on note les face-à-face et les gagnants de la soirée.
  function comparer(s) {
    const m = monSoir(s.code), d = m.d; if (!d || s.longue) return; let neuf = false; const l = lireCle(SOIREES, []), x = l.at(-1), jeu = x?.c === s.code ? x.jeux.at(-1) : null;
    for (const j of s.joueurs) {
      const a = j.style?._soir?.d; if (j.moi || !a || a.j !== d.j || !(Math.abs(a.t - d.t) < 90000) || m.vus?.[j.id] === a.t) continue;
      (m.vus ??= {})[j.id] = a.t; neuf = true; if (!!a.g !== !!d.g && jeu) Compte.face(j.id, j.pseudo, jeu.nom, !!d.g); if (a.g && jeu && !jeu.g.includes(j.pseudo)) jeu.g.push(j.pseudo);
    }
    if (neuf) { garderCle(SOIR, m); garderCle(SOIREES, l); }
  }

  class Partie {
    constructor(b, code, longue = "", jeu = "") {
      this.jeuVoulu = jeu;
      this.longue = longue; this.souvenir = souvenirDe(longue);
      this.b = b; this.f = b.f; this.code = code; this.moi = b.id;
      this.hote = ""; this.phase = "attente"; this.partie = 0; this.jeu = "";
      this.joueurs = []; this.etat = {}; this.prive = null; this.canaux = {}; this.positions = {};
      this.fini = false; this._f = {}; this._arrets = {}; this._decalage = 0; this._brut = {}; this._vues = new Set(); this._file = Promise.resolve(); this._battu = 0;
      this.ref = this.f.doc(b.db, "salons", code);
    }
    get estHote() { return this.hote === this.moi; }
    sous(...c) { return c.length % 2 ? this.f.collection(this.ref, ...c) : this.f.doc(this.ref, ...c); }
    maintenant() { return Date.now() + this._decalage; }

    // ---- événements
    ecouter(evt, fn) {
      (this._f[evt] ??= new Set()).add(fn);
      const v = this._valeur(evt); if (v !== undefined) fn(v);
      return () => this._f[evt].delete(fn);
    }
    _valeur(e) { return { etat: this.etat, joueurs: this.joueurs, prive: this.prive ?? undefined, canaux: this.canaux, positions: this.positions, hote: this.hote }[e]; }
    _dire(evt, v = this._valeur(evt)) { for (const fn of [...(this._f[evt] ?? [])]) try { fn(v); } catch (e) { console.error(e); } }

    async _brancher() {
      courante = this;
      const { onSnapshot, query, where, orderBy } = this.f;
      const rate = nom => e => { console.warn("salon", nom, e.code); if (nom === "salon" || nom === "joueurs") this._pourquoi(); };
      let pret; const debut = new Promise(ok => pret = ok);
      this._arrets.salon = onSnapshot(this.ref, d => {
        if (!d.exists()) { if (!d.metadata.fromCache) this._terminer("ferme"); return; }
        const v = d.data();
        if (v.jeu !== this.jeuVoulu) { if (!d.metadata.fromCache && !d.metadata.hasPendingWrites) this._changerDePage(v.jeu); return; } // l'hôte emmène tout le monde sur un autre jeu
        if (d.metadata.hasPendingWrites && this.hote && v.hote !== this.hote) return; // changement d'hôte pas encore accepté
        const avant = { hote: this.hote, phase: this.phase, partie: this.partie };
        this.jeu = v.jeu; this.hote = v.hote; this.phase = v.phase; this.partie = v.partie;
        this._battement = v.battement?.toMillis() ?? this._battement;
        if (!this._attend && v.etat !== this._brut.etat) { this._brut.etat = v.etat; this.etat = lireJSON(v.etat, {}); this._dire("etat"); }
        if (avant.hote !== this.hote) { this._role(); this._dire("hote"); }
        if (avant.phase === "jeu" && this.phase === "attente") { this._maData = {}; this.f.updateDoc(this.sous("joueurs", this.moi), { data: "{}" }).catch(() => {}); }
        if (this.phase === "jeu") Compte.debut(this.longue ? "long." + this.longue : "soiree", this.code + this.jeu + this.partie);
        if (avant.phase !== this.phase || avant.partie !== this.partie) this._dire("phase", this.phase);
        pret();
      }, rate("salon"));
      this._arrets.joueurs = onSnapshot(this.sous("joueurs"), l => {
        const vu = l.docs.map(d => { const v = d.data({ serverTimestamps: "estimate" }); return { id: d.id, pseudo: v.pseudo, photo: v.photo, style: lireJSON(v.style, {}), data: lireJSON(v.data, {}), arrive: v.arrive?.toMillis() ?? 0, moi: d.id === this.moi }; })
          .sort((a, c) => a.arrive - c.arrive || (a.id < c.id ? -1 : 1));
        if (!l.metadata.fromCache && this._dedans && !vu.some(j => j.moi)) return this._terminer("exclu");
        if (vu.some(j => j.moi)) this._dedans = true;
        Compte.distinguer(vu); const t = JSON.stringify(vu); if (t !== this._brut.joueurs) { this._brut.joueurs = t; this.joueurs = vu; comparer(this); this._dire("joueurs"); }
      }, rate("joueurs"));
      this._arrets.prive = onSnapshot(this.sous("prives", this.moi), d => { const t = d.data()?.data; if (t !== this._brut.prive) { this._brut.prive = t; this.prive = lireJSON(t, null); this._dire("prive", this.prive); } }, rate("prive"));
      await Promise.race([debut, pause(12000).then(() => { throw Object.assign(new Error(), { code: "unavailable" }); })]);
      this._horloge = setInterval(() => this._veiller(), 5000);
      if (!this.longue) album().then(A => A.suivre(this)).catch(() => {});
    }
    async _pourquoi() {
      if (this.fini) return; let raison = "perdu";
      try { const d = await this.f.getDoc(this.ref); if (!d.exists() || d.data().expire.toMillis() < this.maintenant()) raison = "ferme"; else if (!(await this.f.getDoc(this.sous("joueurs", this.moi))).exists()) raison = "exclu"; } catch {}
      this._terminer(raison);
    }
    // L'hôte voit tous les secrets, les autres seulement les leurs.
    _role() {
      const { onSnapshot, query, where, orderBy } = this.f, h = this.estHote;
      for (const k of ["canaux", "positions", "actions"]) { this._arrets[k]?.(); delete this._arrets[k]; }
      const suivre = (nom, q, lire) => { this._arrets[nom] = onSnapshot(q, l => { const v = Object.fromEntries(l.docs.filter(d => nom !== "canaux" || !this._album(l, d)).map(d => [d.id, lire(d)])), t = JSON.stringify(v); if (t !== this._brut[nom]) { this._brut[nom] = t; this[nom] = v; this._dire(nom); } }, e => console.warn("salon", nom, e.code)); };
      suivre("canaux", h ? this.sous("canaux") : query(this.sous("canaux"), where("membres", "array-contains", this.moi)), d => lireJSON(d.data().data, null));
      if (this._gps) this._suivrePositions(suivre, h);
      this._suivre = suivre;
      if (h && this.longue) this._battre();
      if (h) this._arrets.actions = onSnapshot(query(this.sous("actions"), orderBy("t")), l => {
        for (const c of l.docChanges()) if (c.type !== "removed" && !c.doc.metadata.hasPendingWrites && !this._vues.has(c.doc.id)) { this._vues.add(c.doc.id); const v = c.doc.data(); this._traiter({ id: c.doc.id, de: v.de, type: v.type, data: lireJSON(v.data, null), t: v.t?.toMillis() }); }
      }, e => console.warn("salon actions", e.code));
    }
    // Les photos de l'album (canaux « album-… ») vont à album.js, jamais au jeu.
    _album(l, d) {
      if (!d.id.startsWith("album-")) return false;
      const t = d.data().data; if ((this._photos ??= new Map()).get(d.id) !== t.length) { this._photos.set(d.id, t.length); album().then(A => A.recu(this, d.id.slice(6), lireJSON(t, null))).catch(() => this._photos.delete(d.id)); }
      return true;
    }
    _suivrePositions(suivre, h) {
      const { query, where } = this.f;
      suivre("positions", h ? this.sous("positions") : query(this.sous("positions"), where("pour", "array-contains-any", [this.moi, "tous"])), d => lireJSON(d.data().data, {}));
    }
    // À appeler pour recevoir les positions (évite des lectures aux jeux qui n'en ont pas besoin).
    suivrePositions() { if (!this._gps) { this._gps = true; if (this._suivre) this._suivrePositions(this._suivre, this.estHote); } }
    _traiter(a) {
      if (a.type === "album") { album().then(A => A.action(this, a)).catch(e => console.warn("album", e)).finally(() => this.f.deleteDoc(this.sous("actions", a.id)).catch(() => {})); return; }
      (this._attente ??= []).push(a);
      this._file = this._file.then(async () => {
        while (!this._surAction && !this.fini) await pause(150);
        if (this.fini) return; this._attente.shift();
        try { await this._surAction(a); await this._vider(); } catch (e) { console.error(e); }
        this.f.deleteDoc(this.sous("actions", a.id)).catch(() => {});
      });
    }
    // Partie longue : chaque battement repousse la fin à dans 24 h (les règles Firebase acceptent 25 h au plus).
    _battre() { return this.f.updateDoc(this.ref, { battement: this.f.serverTimestamp(), ...(this.longue && { expire: this.f.Timestamp.fromMillis(this.maintenant() + JOUR) }) }).catch(() => {}); }
    // Battement de l'hôte ; si l'hôte a disparu, un autre téléphone allumé prend sa place.
    _veiller() {
      if (this.fini || document.hidden || !this._battement) return;
      const age = this.maintenant() - this._battement;
      if (this.estHote) { if (age > 22000) this._battre(); }
      else if (age > 65000 && !this._reprise) {
        this._reprise = true;
        pause(Math.random() * 4000).then(async () => { if (this.maintenant() - this._battement > 60000) await this.f.updateDoc(this.ref, { hote: this.moi, battement: this.f.serverTimestamp() }); }).catch(() => {}).finally(() => setTimeout(() => this._reprise = false, 10000));
      }
    }

    // ---- tout le monde
    async _entrer(neuf) {
      const m = Compte.moi(), t0 = Date.now(), ref = this.sous("joueurs", this.moi), deja = await this.f.getDoc(ref).catch(() => null);
      const base = { pseudo: m.pseudo, photo: m.photo, style: monStyle(this.code) };
      if (deja?.exists()) { this._maData = neuf ? {} : lireJSON(deja.data().data, {}); await this.f.updateDoc(ref, neuf ? { ...base, data: "{}" } : base); }
      else { this._maData = {}; await this.f.setDoc(ref, { ...base, data: "{}", arrive: this.f.serverTimestamp() });
        const milieu = (t0 + Date.now()) / 2, s = await this.f.getDoc(ref).catch(() => null); const a = s?.data()?.arrive?.toMillis(); if (a) this._decalage = a - milieu; }
    }
    agir(type, data = null) { return this.f.setDoc(this.f.doc(this.sous("actions")), { de: this.moi, type, data: JSON.stringify(data), t: this.f.serverTimestamp() }); }
    maFiche(data) { this._maData = { ...this._maData, ...data }; return this.f.updateDoc(this.sous("joueurs", this.moi), { data: JSON.stringify(this._maData) }); }
    // position(null) l'efface. Celle d'un salon sans hôte depuis 2 h devient illisible.
    position(data, pour = "tous") { if (data == null) return this.effacerPosition(); return this.f.setDoc(this.sous("positions", this.moi), { pour: [...new Set([this.moi, ...[].concat(pour)])], data: JSON.stringify(data), t: this.f.serverTimestamp() }); }
    effacerPosition() { return this.f.deleteDoc(this.sous("positions", this.moi)).catch(() => {}); }
    async quitter() {
      if (this.fini) return; const autres = this.joueurs.filter(j => !j.moi);
      try {
        await this.effacerPosition();
        if (this.estHote) { if (!autres.length) return await this.fermer(); await this._vider(); await this.f.updateDoc(this.ref, { hote: autres[0].id, battement: this.f.serverTimestamp() }); }
        this._terminer("quitte", true); await this.f.deleteDoc(this.sous("joueurs", this.moi));
      } catch (e) { console.warn(e); } finally { this._terminer("quitte", true); }
    }
    _terminer(raison, muet) {
      if (this.fini) return; this.fini = true; clearInterval(this._horloge); Object.values(this._arrets).forEach(f => f());
      if (this.souvenir.lire().code === this.code && raison !== "perdu" && raison !== "change") this.souvenir.ecrire({});
      if (!muet) this._dire("fin", raison);
    }

    _changerDePage(jeu) {
      if (this.fini || !/^[a-z-]{2,30}$/.test(jeu)) return;
      this._terminer("change", true); souvenirDe("").ecrire({ code: this.code, jeu, hote: this.estHote, t: Date.now() });
      location.replace(`${RACINE}${jeu}/?code=${this.code}&suite=1`);
    }

    // ---- hôte
    // Tout le salon passe à un autre jeu, avec le même code. Chaque téléphone change de page dès que Firebase a accepté.
    async changerJeu(jeu) {
      if (!this.estHote || jeu === this.jeu) return;
      await this._vider(); await this._nettoyer("prives", "canaux", "positions", "actions");
      await this.f.updateDoc(this.ref, { jeu, phase: "attente", etat: "{}", battement: this.f.serverTimestamp() });
    }
    async passerHote(id) { if (!this.estHote) return; await this._vider(); await this.f.updateDoc(this.ref, { hote: id, battement: this.f.serverTimestamp() }); }
    surAction(fn) { this._surAction = fn; }
    ecrire(etat) { this.etat = etat; return this.ecrireTout({ etat }); }
    modifier(champs) { return this.ecrire({ ...this.etat, ...champs }); }
    prive_(id, data) { return this.ecrireTout({ prives: { [id]: data } }); }
    canal(nom, membres, data) { return this.ecrireTout({ canaux: { [nom]: { membres, data } } }); }
    // Écriture groupée : { etat, prives: { id: data }, canaux: { nom: { membres, data } } }. Une donnée null efface.
    ecrireTout({ etat, prives, canaux } = {}) {
      if (!this.estHote) return Promise.resolve();
      const p = this._attend ??= { prives: {}, canaux: {} };
      if (etat !== undefined) { this.etat = etat; p.etat = true; }
      Object.assign(p.prives, prives); Object.assign(p.canaux, canaux);
      if (etat !== undefined) queueMicrotask(() => this._dire("etat"));
      return p.fin ??= pause(40).then(() => this._vider());
    }
    async _vider() {
      const p = this._attend; if (!p) return;
      const l = this.f.writeBatch(this.b.db), t = JSON.stringify(this.etat ?? {});
      if (p.etat) { this._brut.etat = t; l.update(this.ref, { etat: t, battement: this.f.serverTimestamp() }); }
      for (const [id, d] of Object.entries(p.prives)) d === null ? l.delete(this.sous("prives", id)) : l.set(this.sous("prives", id), { data: JSON.stringify(d) });
      for (const [n, c] of Object.entries(p.canaux)) c === null ? l.delete(this.sous("canaux", n)) : l.set(this.sous("canaux", n), { membres: c.membres, data: JSON.stringify(c.data) });
      this._attend = null;
      try { await l.commit(); } catch (e) { console.warn("salon écriture", e.code); if (e.code === "permission-denied") this._brut.etat = undefined; throw e; }
    }
    exclure(id) { return this.f.deleteDoc(this.sous("joueurs", id)); }
    async _phase(phase, plus) { await this._vider(); await this.f.updateDoc(this.ref, { phase, ...plus, battement: this.f.serverTimestamp() }); }
    lancer() { return this._phase("jeu", { partie: this.partie + 1 }); }
    async _nettoyer(...noms) {
      for (const n of noms) { const l = await this.f.getDocs(this.sous(n)); for (let i = 0; i < l.docs.length; i += 400) { const b = this.f.writeBatch(this.b.db); l.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); } }
    }
    async rejouer() { if (!this.estHote) return; await this._vider(); await this._nettoyer("prives", "canaux", "positions", "actions"); this.etat = {}; this._brut.etat = "{}"; await this._phase("attente", { etat: "{}" }); }
    async fermer() { if (!this.estHote) return; try { await this.f.updateDoc(this.ref, { expire: this.f.Timestamp.fromMillis(1000), battement: this.f.serverTimestamp() }); await this._nettoyer("prives", "canaux", "positions", "actions", "joueurs"); } catch {} this._terminer("ferme", true); await this.f.deleteDoc(this.ref).catch(() => {}); }
  }

  const nettoyer = saisie => String(saisie).toUpperCase().replace(/[^A-Z0-9]/g, "");
  // `choisi` : code affiché par la TV. Si quelqu'un vient d'ouvrir cette partie, on la rejoint au lieu de l'écraser.
  async function creer(jeu, longue = false, choisi = "", max = 60) {
    if (choisi) { choisi = nettoyer(choisi); if (!/^[A-HJ-NP-Z2-9]{6}$/.test(choisi)) throw new Error("Ce code n'est pas celui d'une TV. Vérifie-le à l'écran."); }
    const cle = longue ? jeu : "", souvenir = souvenirDe(cle);
    const b = await Compte.connecter(), { getDoc, setDoc, serverTimestamp, Timestamp } = b.f;
    const vieux = souvenir.lire(); // un seul salon à la fois : on efface le précédent si c'était le mien
    if (vieux.code && vieux.hote) { const p = new Partie(b, vieux.code, cle); p.hote = b.id; await p.fermer().catch(() => {}); }
    for (let k = 0; ; k++) {
      const p = new Partie(b, choisi || code6(), cle, jeu), d = await getDoc(p.ref);
      if (choisi && d.exists()) { if (d.data().expire.toMillis() > Date.now()) return rejoindre(choisi, jeu, max, longue); await b.f.deleteDoc(p.ref).catch(() => {}); }
      else if (d.exists() && k < 5) continue;
      const ecrit = setDoc(p.ref, { jeu, hote: b.id, phase: "attente", partie: 0, etat: "{}", battement: serverTimestamp(), expire: Timestamp.fromMillis(Date.now() + (longue ? JOUR : VIE)) });
      if (choisi) try { await ecrit; } catch (e) { if (e.code === "permission-denied" && (await getDoc(p.ref)).exists()) return rejoindre(choisi, jeu, max, longue); throw e; }
      await ecrit; await p._entrer(); await p._brancher(); souvenir.ecrire({ code: p.code, jeu, hote: true, t: Date.now() }); return p;
    }
  }
  async function rejoindre(saisie, jeu, max = 60, longue = false) {
    const code = nettoyer(saisie);
    if (!/^[A-Z2-9]{6}$/.test(code)) throw new Error("Le code a 6 caractères, par exemple K7PRZM.");
    const b = await Compte.connecter(), p = new Partie(b, code, longue ? jeu : "", jeu), d = await b.f.getDoc(p.ref);
    if (!d.exists() || d.data().expire.toMillis() < Date.now()) throw Object.assign(new Error("Aucune partie avec ce code. Vérifie-le avec l'hôte."), { absente: code });
    const v = d.data(); if (v.jeu !== jeu) { p._changerDePage(v.jeu); throw new Error("Ce code est celui d'un autre jeu, on y va."); }
    const deja = (await b.f.getDoc(p.sous("joueurs", b.id))).exists();
    if (v.phase === "jeu" && !deja) throw Object.assign(new Error("La partie a déjà commencé. Garde cet écran ouvert : tu entreras tout seul à la prochaine."), { attend: code });
    await p._entrer(v.phase === "attente");
    if (!deja && (await b.f.getDocs(p.sous("joueurs"))).size > max) { await b.f.deleteDoc(p.sous("joueurs", b.id)); throw new Error(`Ce salon est complet (${max} joueurs).`); }
    await p._brancher(); p.souvenir.ecrire({ code, jeu, hote: v.hote === b.id, t: Date.now() }); return p;
  }

  // Arrivé en retard : prévient quand la partie en cours est finie, ou quand le salon passe à un autre jeu. Rend de quoi arrêter.
  function guetter(code, jeu, fn) {
    let arret = null, fini = false; const stop = () => { fini = true; arret?.(); };
    Compte.connecter().then(b => { if (!fini) arret = b.f.onSnapshot(b.f.doc(b.db, "salons", code), d => { if (fini || d.metadata.fromCache) return; const v = d.data(); if (!v || v.phase === "attente" || v.jeu !== jeu) { stop(); fn(); } }, stop); }).catch(() => {});
    return stop;
  }

  // ---- écrans (entrée et salle d'attente)
  const el = (nom, attrs = {}, ...enfants) => { const e = document.createElement(nom); for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v); e.append(...enfants.filter(x => x != null)); return e; };
  function voile() {
    const v = el("div", { class: "salon-voile", role: "dialog", "aria-modal": "true" }), page = el("main", { class: "page" }); v.append(page); document.body.append(v); document.documentElement.classList.add("salon-ouvert");
    return { v, page, fermer() { v.remove(); document.documentElement.classList.remove("salon-ouvert"); } };
  }
  const FLECHE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>';
  function entete(titre, retour) { const r = el("button", { type: "button", "aria-label": "Retour", onclick: retour }); r.innerHTML = FLECHE; return Sons.poser(el("header", { class: "haut" }, r, el("h1", {}, titre))); }

  // Une feuille qui monte du bas. Rend de quoi la fermer.
  function feuille(titre, ...dedans) {
    const d = el("dialog", { class: "salon-feuille", "aria-label": titre }), fermer = () => { d.close(); d.remove(); };
    d.append(el("div", {}, el("h2", {}, titre), ...dedans, el("button", { class: "btn lien", type: "button", onclick: fermer }, "Fermer")));
    d.onclick = e => { if (e.target === d) fermer(); }; d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); return fermer;
  }
  const scripts = {};
  const charger = chemin => scripts[chemin] ??= new Promise((ok, non) => document.head.append(el("script", { src: RACINE + chemin, onload: ok, onerror() { delete scripts[chemin]; non(Object.assign(new Error(), { code: "unavailable" })); } })));

  // ---- invitation : le lien passe par le menu, qui trouve le jeu en cours. Il reste donc bon si le salon change de jeu.
  const lien = code => `${RACINE}?code=${code}`;
  async function inviter(code, titre, bouton) {
    const text = `Rejoins-moi sur Longduzeub, on joue à ${titre}. Code : ${code}`, url = lien(code);
    try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text}\n${url}`); const avant = bouton.textContent; bouton.textContent = "Invitation copiée"; setTimeout(() => bouton.textContent = avant, 2500); } } catch {}
  }
  async function montrerQR(code) {
    try { await charger("tele/qrcode.js"); } catch { return; }
    const q = qrcode(0, "M"); q.addData(lien(code)); q.make(); const n = q.getModuleCount(); let t = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) t += `M${x} ${y}h1v1h-1z`;
    const carre = el("div", { class: "salon-qr" }); carre.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="Carré à scanner"><path fill="#111" d="${t}"/></svg>`;
    feuille("Scanne pour jouer", carre, el("p", {}, "Avec l'app : Rejoindre, puis Scanner. Sans l'app : l'appareil photo du téléphone suffit."), el("b", { class: "salon-qr-code" }, code));
  }
  const boutonsInviter = (code, titre) => { const b = el("button", { class: "btn", type: "button", onclick: () => inviter(code, titre, b) }, "Inviter"); return el("div", { class: "salon-inviter" }, b, el("button", { class: "btn", type: "button", onclick: () => montrerQR(code) }, "Carré à scanner")); };

  // ---- changer de jeu sans changer de salon : l'hôte choisit, les autres disent ce qui leur ferait envie.
  const dossier = j => j.page.replace("/", "");
  const nomStats = j => j.stats ?? j.nom, genres = j => (j.envie ?? "").split(" ").map(k => ENVIES[k]).filter(Boolean).join(", ");
  const jamaisJoue = j => { const m = Compte.moi().stats ?? {}; return Compte.total(Compte.moi()).p > 0 && !m[nomStats(j)]?.p; };
  const dejaCeSoir = s => { const x = lireCle(SOIREES, []).at(-1); return new Set(x?.c === s.code ? x.jeux.map(g => g.nom) : []); };
  async function choisirJeu(s) {
    try { await charger("jeux.js"); } catch { return; }
    const n = s.joueurs.length, mot = el("p", { role: "status" }, s.estHote ? "Tout le monde suit, avec le même code." : "L'hôte verra ce qui te fait envie.");
    const voix = {}; for (const j of s.joueurs) if (j.data?.envie) voix[j.data.envie] = (voix[j.data.envie] ?? 0) + 1;
    const l = JEUX.filter(j => j.page && j.soiree !== false && dossier(j) !== s.jeu).map(j => ({ j, d: dossier(j), v: voix[dossier(j)] ?? 0, non: n > j.max ? `${j.max} joueurs au plus` : n < j.min ? `Il faut être ${j.min}` : "" })).map(x => ({ ...x, vu: dejaCeSoir(s).has(nomStats(x.j)), neuf: jamaisJoue(x.j) })).sort((a, b) => !!a.non - !!b.non || b.v - a.v || a.vu - b.vu);
    const rares = l.filter(x => x.neuf).length <= l.length / 2; // les signaler tous ne dirait rien
    const ul = el("ul", { class: "salon-jeux" }, ...l.map(({ j, d, v, non, vu, neuf }) => { const i = el("img", { src: RACINE + (j.photo || j.image), alt: "", loading: "lazy" }), c = el("span", { style: `background:${j.teinte}` }, i);
      return el("li", {}, el("button", { type: "button", disabled: !!non, onclick: async () => {
        if (!s.estHote) { fermer(); s.maFiche({ envie: d }).catch(() => {}); return; }
        ul.inert = true; mot.textContent = `On passe à ${j.nom}…`; try { await s.changerJeu(d); } catch (e) { ul.inert = false; mot.textContent = phrase(e); }
      } }, c, el("div", {}, el("b", {}, j.nom), el("small", {}, non || [v ? `${v} ${v > 1 ? "envies" : "envie"}` : "", vu ? "Déjà joué ce soir" : v ? "" : genres(j), neuf && !vu && rares ? "jamais essayé" : "", j.tv ? "avec une TV" : ""].filter(Boolean).join(", "))))); }));
    const suite = s.estHote && !s.essai ? el("button", { class: "btn", type: "button", onclick: () => { fermer(); soiree().then(S => S.preparer(s, l)).catch(() => {}); } }, "Enchaîner plusieurs jeux") : null;
    const fermer = feuille(s.estHote ? "Changer de jeu" : "Proposer un jeu", mot, suite, ul);
  }
  // Tout ce qui entoure la soirée (score, suite de jeux, tirage, image à partager) est dans soiree.js, chargé quand on en a besoin.
  const soiree = () => Promise.all([charger("jeux.js"), charger("commun/soiree.js")]).then(() => Soiree);
  // Les titres de fin (titres.js) et les réactions (reactions.js) accompagnent la partie dès son début.
  const accompagner = s => { if (s.longue || s.fini) return; charger("commun/titres.js").then(() => { if (!s.fini) Titres.suivre(s); }).catch(() => {}); charger("commun/reactions.js").then(() => { if (!s.fini && s.phase === "jeu") Reactions.ouvrir(s); }).catch(() => {}); };
  function apresBilan(e) { const s = courante; if (!s || s.fini || s.longue) return; if (typeof Titres !== "undefined") Titres.montrer(e, s); soiree().then(S => S.bilan(e, s)).catch(() => {}); }
  // L'album de la soirée. Un jeu y note un moment fort avec Salon.moment?.("Léo a tout trouvé"), sur chaque téléphone.
  const album = () => charger("commun/album.js").then(() => Album);
  const moment = texte => { const s = courante; if (s && !s.fini && !s.longue) album().then(A => A.noter(s, { texte })).catch(() => {}); };
  const outils = { el, feuille, points, choisirJeu: s => choisirJeu(s), RACINE, soirees: () => lireCle(SOIREES, []) };

  // Le réseau tombe : on le dit, et on le dit aussi quand il revient. Firebase renvoie tout seul ce qui attendait.
  let bandeau = null;
  function reseau() {
    if (navigator.onLine === false && courante && !courante.fini) { bandeau ??= el("p", { class: "salon-reseau", role: "status" }); bandeau.textContent = "Connexion perdue. La partie reprend dès que le réseau revient."; (document.querySelector("dialog[open]") ?? document.body).append(bandeau); }
    else if (bandeau) { const b = bandeau; bandeau = null; b.textContent = "Connexion revenue."; setTimeout(() => b.remove(), 2000); }
  }
  addEventListener("offline", reseau); addEventListener("online", reseau);

  const nomJeu = d => typeof JEUX === "undefined" ? d : JEUX.find(j => j.page && dossier(j) === d)?.nom ?? d;

  function ouvrir({ jeu, titre, min = 2, max = 20, reglages, longue = false, tv = false, memoire }) {
    return new Promise(ok => {
      const e = voile(); let fini = false, guet = null, auto = enSuite && !!params.get("code") && !!Compte.moi().pseudo;
      const sortir = v => { guet?.(); if (!fini) { fini = true; e.fermer(); ok(v); } };
      const entrer = s => { guet?.(); if (fini) return s.quitter(); salle(e, s, { titre, min, max, reglages, longue, memoire, sortir }); };
      if (typeof Essai !== "undefined" && Essai.actif) return entrer(Essai.creer({ jeu, min, max })); // seul avec des bots, sans connexion
      async function accueil(message = "") {
        const mot = el("p", { class: "salon-mot", role: "status" }, message), boutons = [], ouvrirTV = el("div", { class: "salon-bloc" });
        const essayer = f => async ev => { ev?.preventDefault(); if (!Compte.moi().pseudo) { const p = pseudo.value.trim(); if (!p) { mot.textContent = "Choisis d'abord ton pseudo."; pseudo.focus(); return; } Compte.modifier({ pseudo: p }).catch(() => {}); }
          boutons.forEach(b => b.disabled = true); mot.textContent = "Connexion…"; ouvrirTV.replaceChildren(); guet?.();
          try { entrer(await f()); } catch (x) { console.warn(x); if (fini) return; mot.textContent = phrase(x); boutons.forEach(b => b.disabled = false);
            if (x.attend) guet = guetter(x.attend, jeu, () => { if (!fini && e.v.isConnected) essayer(() => rejoindre(x.attend, jeu, max, longue))(); });
            // Avec `tv`, la TV affiche un code avant que la partie existe : le premier qui le tape ouvre la partie.
            if (tv && x.absente) { mot.textContent = "Personne n'a encore ouvert cette partie. Si ce code est affiché sur la TV, ouvre-la."; ouvrirTV.replaceChildren(el("button", { class: "btn fort", type: "button", onclick: essayer(() => creer(jeu, longue, x.absente, max)) }, "Ouvrir la partie de la TV")); } } };
        const pseudo = el("input", { class: "champ", id: "salon-pseudo", maxlength: 16, autocomplete: "nickname", enterkeyhint: "done" });
        const code = el("input", { class: "champ salon-code", id: "salon-code", maxlength: 7, autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "K7PRZM", "aria-label": "Code de la partie", enterkeyhint: "go" });
        code.value = (new URLSearchParams(location.search).get("code") ?? "").slice(0, 6).toUpperCase();
        guet?.(); const bc = el("button", { class: "btn fort", type: "button", onclick: essayer(() => creer(jeu, longue)) }, "Créer une partie"), br = el("button", { class: "btn" }, "Rejoindre"); boutons.push(bc, br);
        const v = souvenirDe(longue ? jeu : "").lire(); let reprise = null;
        if (v.code && v.jeu === jeu && Date.now() - v.t < (longue ? 7 * JOUR : VIE)) { reprise = el("button", { class: "btn fort", type: "button", onclick: essayer(() => rejoindre(v.code, jeu, max, longue)) }, `Reprendre la partie ${v.code}`); boutons.push(reprise); bc.classList.remove("fort"); }
        e.page.replaceChildren(entete(titre, () => { sortir(null); }),
          Compte.moi().pseudo ? "" : el("div", { class: "salon-bloc" }, el("label", { for: "salon-pseudo" }, "Ton pseudo"), pseudo),
          el("div", { class: "salon-bloc" }, reprise, bc, el("p", { class: "salon-ou" }, tv ? "ou entre le code de la TV ou d'un ami" : "ou entre le code de l'hôte"), el("form", { class: "salon-rejoindre", onsubmit: essayer(() => rejoindre(code.value, jeu, max, longue)) }, code, br)), mot, ouvrirTV);
        if (auto) { auto = false; essayer(() => rejoindre(params.get("code"), jeu, max, longue))(); }
      }
      if (!Compte.partage) { e.page.replaceChildren(entete(titre, () => sortir(null)), el("p", { class: "salon-mot" }, "Le jeu en ligne n'est pas activé.")); return; }
      e.accueil = accueil; accueil();
    });
  }

  // ---- Ce que chacun apporte : les questions déjà jouées sur son téléphone et les siennes, écrites à la main. Elles passent par sa fiche, dans la salle d'attente.
  // Le jeu donne Salon.ouvrir({ …, memoire: () => ({ vues: [textes], maison: [textes] }) }), puis au lancement :
  //   Salon.dejaVues(s, textes)      ceux que les autres ont déjà eus, à mettre avant les siens : Moteur.tirer(tous, [...Salon.dejaVues(s, tous), ...memo.vues], n)
  //   Salon.glisser(s, tirees, total) glisse des lignes écrites par les autres parmi les premières tirées, une sur quatre au plus
  let apports = { code: "", vues: new Set(), lignes: new Map(), noms: [], oui: true, passees: new Set() };
  const empreinte = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  function apporter(s, memoire) {
    const m = memoire(); let place = 6000; const boite = (m.maison ?? []).filter(x => typeof x === "string" && (place -= x.length) > 0).slice(0, 60);
    const vu = (m.vues ?? []).slice(-300).map(empreinte).join(" "); if (vu || boite.length) s.maFiche({ vu, boite }).catch(() => {});
  }
  function recueillir(s) {
    if (apports.code !== s.code) apports = { code: s.code, vues: new Set(), lignes: new Map(), noms: [], oui: true, passees: new Set() };
    apports.lignes.clear(); apports.noms = [];
    for (const j of s.joueurs) { if (j.moi) continue; const d = j.data ?? {}; if (typeof d.vu === "string") d.vu.split(" ").forEach(h => apports.vues.add(h));
      if (Array.isArray(d.boite) && d.boite.length) { apports.noms.push(j.pseudo); d.boite.slice(0, 60).forEach(x => { if (typeof x === "string" && x.trim()) apports.lignes.set(x.trim().slice(0, 160), j.id); }); } }
  }
  const dejaVues = (s, textes) => s.code && s.code === apports.code ? textes.filter(t => apports.vues.has(empreinte(t))) : [];
  const boite = s => s.code && s.code === apports.code && apports.oui ? [...apports.lignes.keys()].filter(x => !apports.passees.has(x)) : [];
  function glisser(s, tirees, total) {
    const l = boite(s).filter(x => !tirees.includes(x)), places = [...Array(Math.min(total, tirees.length)).keys()], prendre = t => t.splice(Math.floor(Math.random() * t.length), 1)[0];
    for (let n = Math.min(l.length, Math.ceil(places.length / 4)); n > 0; n--) { const x = prendre(l); tirees[prendre(places)] = x; apports.passees.add(x); }
    return tirees;
  }
  // ---- L'ambiance, choisie une fois pour tous les jeux qui ont des thèmes trash. À poser en haut des réglages du jeu : ...Salon.choixAmbiance(redessiner)
  const AMBIANCE = "longduzeub.ambiance", toutPublic = () => lireCle(AMBIANCE, "") === "public";
  function choixAmbiance(apres) {
    const puce = (nom, v) => el("button", { type: "button", class: "puce", "aria-pressed": String(toutPublic() === v), onclick: () => { garderCle(AMBIANCE, v ? "public" : "potes"); apres(); } }, nom);
    return [el("h2", {}, "L'ambiance, pour tous les jeux"), el("div", { class: "puces" }, puce("Sans filtre", false), puce("Tout public", true))];
  }

  // Le son d'arrivée, à choisir dans le profil.
  const SONS_JOUEUR = ["cloche", "klaxon", "buzz", "gong", "loup", "oiseau", "tonnerre", "ressort", "piece", "applaudir"];
  function salle(e, s, { titre, min, max, reglages, longue, memoire, sortir }) {
    const arrets = [], liste = el("ul", { class: "liste salon-joueurs" }), etat = el("p", { class: "salon-mot", role: "status" }), options = el("div", { class: "salon-options" });
    const interBoite = el("button", { class: "salon-boite", type: "button", role: "switch", hidden: true, onclick: () => { apports.oui = !apports.oui; dessiner(); } }, el("span", {}, el("b", {}), el("small", {})), el("i"));
    const lancer = el("button", { class: "btn fort", type: "button", onclick: async () => { lancer.disabled = true; try { await s.lancer(); } catch (x) { etat.textContent = phrase(x); lancer.disabled = false; } } }, "Lancer la partie");
    const changer = s.essai || longue ? null : el("button", { class: "btn", type: "button", onclick: () => choisirJeu(s) });
    // « Je suis prêt » et « téléphone verrouillé » passent par la fiche du joueur, seulement dans la salle d'attente.
    const maLigne = () => s.joueurs.find(j => j.id === s.moi)?.data ?? {}, pret = el("button", { class: "btn salon-pret", type: "button", onclick: () => s.maFiche({ pret: maLigne().pret ? 0 : 1 }).catch(() => {}) });
    const tirer = el("button", { class: "btn", type: "button", onclick: () => soiree().then(S => S.tirage(s)).catch(() => {}) }, "Tirer au sort");
    const souvenirs = el("div"); if (!s.essai && !longue) album().then(A => souvenirs.append(A.bouton(s))).catch(() => {});
    const veille = () => { if (!s.essai && !s.fini) s.maFiche({ loin: document.hidden ? 1 : 0 }).catch(() => {}); }; document.addEventListener("visibilitychange", veille); arrets.push(() => document.removeEventListener("visibilitychange", veille));
    const lesPrix = el("div"), voirPrix = () => { if (s.essai || longue) return; if (s.joueurs.some(j => j.data?.prix)) soiree().then(S => S.guetterPrix(s)).catch(() => {}); const oui = s.estHote && (lireCle(SOIREES, []).at(-1)?.c === s.code) && dejaCeSoir(s).size > 1; if (oui !== !!lesPrix.firstChild) lesPrix.replaceChildren(...(oui ? [el("button", { class: "btn", type: "button", style: "margin-top:8px", onclick: () => soiree().then(S => S.donnerPrix(s)).catch(() => {}) }, "Finir la soirée, remise des prix")] : [])); };
    const dernierTirage = () => Math.max(0, ...s.joueurs.map(j => j.data?.tirage?.t ?? 0)); let tirageVu = s.joueurs.length ? dernierTirage() : -1; // -1 : la liste n'est pas encore arrivée, un ancien tirage ne se remontre pas
    const guetterTirage = () => { if (tirageVu < 0) { if (s.joueurs.length) tirageVu = dernierTirage(); return; } const j = s.joueurs.filter(j => j.data?.tirage?.t > tirageVu).sort((a, b) => b.data.tirage.t - a.data.tirage.t)[0]; if (!j) return; tirageVu = j.data.tirage.t; soiree().then(S => S.montrerTirage(s, j.data.tirage, j.pseudo)).catch(() => {}); };
    const finir = () => { arrets.forEach(f => f()); };
    e.page.replaceChildren(entete(titre, async () => { finir(); s.quitter(); e.accueil ? e.accueil() : sortir(null); }),
      s.essai ? Essai.carton(s) : el("div", { class: "salon-carton" }, el("span", {}, "Code de la partie"), el("b", {}, s.code), boutonsInviter(s.code, titre)), liste, pret, el("div", { class: "salon-deux" }, changer, tirer), lesPrix, souvenirs, interBoite, options, el("div", { class: "salon-pied" }, etat, lancer));
    Sons.salon(s); let avant = s.joueurs.length, connus = new Set(s.joueurs.map(j => j.id));
    const gerer = j => { const fermer = feuille(j.pseudo, s.passerHote ? el("button", { class: "btn", type: "button", onclick: () => { fermer(); s.passerHote(j.id).catch(() => {}); } }, "Donner le rôle d'hôte") : null, el("button", { class: "btn", type: "button", onclick: () => { fermer(); s.exclure(j.id).catch(() => {}); } }, "Retirer de la partie")); };
    if (changer) charger("jeux.js").then(() => dessiner(), () => {});
    const detail = j => { const l = [j.id === s.hote ? "Hôte" : j.moi ? "Toi" : "", j.data?.loin && !j.moi ? "Téléphone verrouillé" : j.data?.pret && j.id !== s.hote ? "Prêt" : ""].filter(Boolean).join(", ").replace(", P", ", p").replace(", T", ", t"); return l ? el("small", {}, l) : null; };
    const dessiner = () => {
      const n = s.joueurs.length; if (n > avant) { const neuf = s.joueurs.find(j => !connus.has(j.id)); Sons.commun(SONS_JOUEUR.includes(neuf?.style?.son) ? neuf.style.son : "pop"); } avant = n; connus = new Set(s.joueurs.map(j => j.id)); const tete = Math.max(0, ...s.joueurs.map(j => points(j, s.code)));
      liste.replaceChildren(...s.joueurs.map(j => { const li = el("li", {}, Compte.avatar(j), el("div", {}, el("b", {}, j.pseudo), detail(j), points(j, s.code) ? el("small", {}, `${points(j, s.code)} point${points(j, s.code) > 1 ? "s" : ""} ce soir${points(j, s.code) === tete ? ", en tête" : ""}`) : null, j.data?.envie && changer ? el("small", {}, "Envie de " + nomJeu(j.data.envie)) : null));
        if (s.estHote && !j.moi) { const x = el("button", { type: "button", class: "salon-exclure", "aria-label": "Options pour " + j.pseudo, onclick: () => gerer(j) }); x.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="19" cy="12" r="2.200"/></svg>'; li.append(x); } return li; }));
      if (changer) changer.textContent = s.estHote ? "Changer de jeu" : "Proposer un jeu";
      const prets = s.joueurs.filter(j => j.data?.pret || j.id === s.hote).length; pret.hidden = s.estHote || s.essai; pret.textContent = maLigne().pret ? "Prêt, touche pour annuler" : "Je suis prêt"; pret.setAttribute("aria-pressed", !!maLigne().pret); guetterTirage(); voirPrix();
      if (memoire) { recueillir(s); const k = apports.lignes.size; interBoite.hidden = !s.estHote || !k; interBoite.setAttribute("aria-checked", String(apports.oui)); interBoite.querySelector("b").textContent = k > 1 ? `${k} idées maison des autres` : "1 idée maison des autres"; interBoite.querySelector("small").textContent = apports.oui ? `Celles de ${apports.noms.join(", ")} se glissent dans la partie.` : "On ne les prend pas."; }
      lancer.hidden = !s.estHote; lancer.disabled = n < min || n > max; options.hidden = !s.estHote;
      etat.textContent = n < min ? `Il faut au moins ${min} joueurs, vous êtes ${n}.` : s.estHote ? (s.essai || prets === n ? `${n} joueur${n > 1 ? "s prêts" : " prêt"}.` : `${prets} prêt${prets > 1 ? "s" : ""} sur ${n}. Tu peux lancer quand même.`) : "L'hôte va lancer la partie.";
    };
    if (reglages) reglages(options, s);
    if (memoire) apporter(s, memoire);
    arrets.push(s.ecouter("joueurs", dessiner), s.ecouter("hote", dessiner));
    const depart = () => { if (s.phase !== "jeu") return; Sons.commun("ouvrir"); finir(); sortir(s); };
    arrets.push(s.ecouter("phase", depart), s.ecouter("fin", r => { finir(); e.accueil?.(r === "exclu" ? "L'hôte t'a retiré de la partie." : r === "perdu" ? "Connexion perdue. Tu peux reprendre la partie." : "L'hôte a fermé la partie."); }));
    if (!s._retour) { s._retour = true; // après s.rejouer() : la salle d'attente revient, puis « lancement » relance le jeu
      s.ecouter("phase", p => { if (p === "attente" && s._joue) { s._joue = false; const v = voile(); s._dire("attente", true); salle(v, s, { titre, min, max, reglages, longue, memoire, sortir: x => { v.fermer(); if (!x) { location.href = "./"; return; } if (s._f.lancement?.size) s._dire("lancement", s); else location.reload(); } }); } else if (p === "jeu") { s._joue = true; accompagner(s); } }); }
    if (s.phase === "jeu" && !s._joue) { s._joue = true; accompagner(s); } // page rouverte en pleine partie
    dessiner(); depart();
  }

  document.head.append(el("style", {}, `
.salon-voile{position:fixed;inset:0;z-index:50;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--nuit);color:#fff}
.salon-ouvert body{overflow:hidden}
.salon-voile main.page{display:flex;flex-direction:column;min-height:100%}
.salon-bloc{display:grid;gap:12px;margin-bottom:20px}.salon-bloc label{color:var(--doux)}
.salon-ou{margin:10px 0 0;text-align:center;color:var(--doux)}
.salon-rejoindre{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}.salon-rejoindre .btn{width:auto}
.salon-code{text-transform:uppercase;letter-spacing:.14em;font-weight:600}
.salon-mot{min-height:1.4em;margin:8px 0 12px;text-align:center;color:#fff}
.salon-carton{display:grid;justify-items:center;gap:2px;margin-bottom:16px;padding:16px;border-radius:22px;background:var(--degrade)}
.salon-carton>b{font-size:42px;line-height:1.15;letter-spacing:.1em;margin-right:-.1em}
.salon-essai{display:grid;gap:4px;margin-bottom:16px;padding:16px;border-radius:22px;background:var(--carte);text-align:center}.salon-essai>b{font-size:22px}.salon-essai>span{color:var(--doux)}.salon-essai .btn{margin-top:10px;background:#ffffff1a}
.salon-carton .btn{width:auto;min-height:44px;margin-top:8px;background:#0003;font-size:16px}
.salon-inviter{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.salon-pret{margin-top:12px}.salon-pret[aria-pressed=true]{background:#fff;color:#111}
.salon-boite{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin-top:12px;padding:14px 16px;border:0;border-radius:18px;background:#ffffff14;color:#fff;font:inherit;text-align:left;cursor:pointer}.salon-boite[hidden]{display:none}.salon-boite small{display:block;margin-top:2px;opacity:.75;font-size:14px}.salon-boite i{position:relative;flex:none;width:52px;height:32px;border-radius:16px;background:#0006;transition:background .15s}.salon-boite i:after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.salon-boite[aria-checked=true] i{background:#fff}.salon-boite[aria-checked=true] i:after{background:#1f1f25;transform:translateX(20px)}
.salon-deux{display:flex;gap:8px;margin-top:12px}.salon-deux .btn{flex:1 1 0;padding:10px 12px}
.salon-reseau{position:fixed;z-index:120;left:12px;right:12px;top:calc(10px + var(--haut));max-width:536px;margin:0 auto;padding:12px 16px;border-radius:20px;background:#fff;color:#111;font-weight:600;text-align:center}
.salon-feuille{width:100%;max-width:560px;max-height:none;margin:auto auto 0;padding:0;border:0;background:none;color:#fff;overflow:visible}.salon-feuille::backdrop{background:#0009}
.salon-feuille>div{display:grid;gap:10px;max-height:88dvh;overflow:auto;padding:22px 18px calc(12px + var(--bas));border-radius:28px 28px 0 0;background:var(--carte)}
.salon-feuille h2{margin:0;font-size:24px;line-height:1.15;font-weight:600;text-align:center;overflow-wrap:anywhere}.salon-feuille p{margin:0;text-align:center;color:var(--doux)}
.salon-feuille .btn:not(.lien){background:#ffffff1a}
.salon-qr{justify-self:center;width:min(100%,300px);border-radius:24px;overflow:hidden;background:#fff}.salon-qr svg{display:block;width:100%}
.salon-qr-code{justify-self:center;font-size:30px;letter-spacing:.12em;margin-right:-.12em}
.salon-jeux{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.salon-jeux button{display:flex;align-items:center;gap:14px;width:100%;min-height:68px;padding:6px;border:0;border-radius:20px;background:none;color:#fff;text-align:left;cursor:pointer}.salon-jeux button:active{background:#ffffff14}.salon-jeux button:disabled{opacity:.4}
.salon-jeux span{position:relative;flex:none;width:56px;height:56px;border-radius:17px;overflow:hidden}.salon-jeux img{position:absolute;left:0;top:0;width:100%;transform:scale(1.06) translateY(-9%);transform-origin:50% 0}
.salon-jeux b{display:block;font-size:18px;font-weight:600}.salon-jeux small{color:var(--doux);font-size:15px}
.salon-joueurs>li>div{flex:1;overflow-wrap:anywhere}.salon-joueurs b{font-weight:600}.salon-joueurs small{display:block;color:var(--doux);font-size:14px}
.salon-exclure{display:grid;place-items:center;width:44px;height:44px;margin-right:-8px;padding:0;border:0;border-radius:50%;background:none;color:var(--doux)}
.salon-options:not(:empty){margin-top:16px}
.salon-pied{position:sticky;bottom:0;margin-top:auto;padding:14px 0 calc(4px + var(--bas));background:linear-gradient(transparent,var(--nuit) 22px)}`));
  return { dejaVues, boite, glisser, toutPublic, choixAmbiance, soiree, album, moment, apresBilan, outils, SONS_JOUEUR, ouvrir, creer, rejoindre, phrase, guetter, boutonsInviter, choisirJeu, enSuite, adresseTV };
})();
