// Le compte du joueur, partagé par le menu et par tous les jeux.
//   Compte.moi()                      -> { pseudo, photo, stats, style, passe }
//   await Compte.joueurs()            -> tous les joueurs du groupe, toi compris
//   Compte.terminer("Mon jeu", true)  -> compte une partie (true = gagnée) pour ce téléphone
//   Compte.avatar(joueur)             -> élément rond avec la photo, ou l'initiale, et le contour gagné
//   Compte.couleur(joueur)            -> la couleur du joueur, choisie dans son profil ou tirée de son pseudo
//   Compte.debut(cle, numéro)              -> le salon dit quand la partie commence : l'expérience tient compte de la durée
//   Compte.pannes()                   -> les dernières erreurs, pour le bouton « Ça a planté » du profil
//   Compte.changerStyle({...}) / Compte.changerPasse({...}) / Compte.apresPartie(fn)
// Les statistiques sont rangées par nom de jeu ; les clés qui commencent par "_" sont réservées (_style, _passe, _mois, _semaine, _face).
const Compte = (() => {
  const CLE = "longduzeub.compte";
  const vide = () => ({ pseudo: "", photo: "", stats: {}, groupe: "", secours: "" });
  let memoire = vide();
  try { memoire = { ...vide(), ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}

  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch {} };
  const complet = j => ({ ...j, stats: j.stats ?? {}, style: j.stats?._style ?? {}, passe: j.stats?._passe ?? {} });
  const envoi = () => ({ pseudo: memoire.pseudo, photo: memoire.photo, stats: memoire.stats });
  const moi = () => complet(envoi());
  const partage = typeof FIREBASE !== "undefined" && !!FIREBASE;

  let base;
  function connecter() {
    base ??= import("./partage.js").then(m => m.ouvrir(FIREBASE)).catch(e => { base = null; throw e; });
    return base;
  }

  // siBesoin : ne renvoie pas une fiche identique plus d'une fois par jour (le menu le demande à chaque ouverture).
  const ENVOYE = "longduzeub.envoye";
  const empreinte = () => { let h = 0; for (const c of memoire.groupe + memoire.secours + JSON.stringify(envoi())) h = (h * 31 + c.charCodeAt(0)) | 0; return h + "." + new Date().toDateString(); };
  async function synchroniser(siBesoin = false) {
    if (!partage || !(memoire.groupe || memoire.secours) || !memoire.pseudo) return;
    const e = empreinte();
    try { if (siBesoin === true && localStorage.getItem(ENVOYE) === e) return; } catch {}
    const b = await connecter();
    await Promise.all([memoire.groupe && b.ecrire(memoire.groupe, envoi()), memoire.secours && b.ecrire(memoire.secours, copieSecours())]);
    try { localStorage.setItem(ENVOYE, e); } catch {}
  }

  async function joueurs() {
    const seul = memoire.pseudo ? [{ ...moi(), toi: true }] : [];
    if (!partage || !memoire.groupe) return seul;
    const b = await connecter();
    const tous = await b.lire(memoire.groupe), partis = anciens([...tous, moi()]);
    const autres = tous.filter(j => j.id !== b.id && !partis.has(j.id)).map(complet);
    return [...seul, ...autres];
  }

  function modifier(champs) { Object.assign(memoire, champs); garder(); return synchroniser(); }

  // Quand la partie a commencé, gardé pour survivre à un rechargement. Une partie longue (Tueur) a sa propre clé.
  const DEBUT = "longduzeub.debut", lireDebuts = () => { try { return JSON.parse(localStorage.getItem(DEBUT)) ?? {}; } catch { return {}; } };
  function debut(cle, n) { const d = lireDebuts(); if (d[cle]?.n === n) return; for (const k in d) if (!(Date.now() - d[k].t < 8 * 864e5)) delete d[k]; d[cle] = { n, t: Date.now() }; try { localStorage.setItem(DEBUT, JSON.stringify(d)); } catch {} }
  // La minuterie repart à chaque fin : une revanche compte sa propre durée.
  function minutes(cle) { const d = lireDebuts(), t = d[cle]?.t; if (!t) return 0; d[cle].t = Date.now(); try { localStorage.setItem(DEBUT, JSON.stringify(d)); } catch {} return (Date.now() - t) / 6e4; }
  // Au-delà de dix minutes, une partie rapporte plus : 4 points par minute, 240 au plus.
  const enPlus = m => Math.round(Math.min(240, Math.max(0, m - 10) * 4));
  const jourLocal = () => { const d = new Date(); return Math.floor((Date.now() - d.getTimezoneOffset() * 6e4) / 864e5); };
  const semaine = () => Math.floor((jourLocal() + 3) / 7), mois = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  // Le compte du mois et de la semaine : { n: numéro, j: { jeu: [parties, victoires] } }, remis à zéro quand le numéro change.
  function periode(cle, n, jeu, gagne) { const v = memoire.stats[cle], a = v?.n === n ? v : { n, j: {} }, [p, w] = a.j[jeu] ?? [0, 0]; return { ...a, j: { ...a.j, [jeu]: [p + 1, w + (gagne ? 1 : 0)] } }; }
  // Face-à-face : qui a gagné quand l'autre a perdu. Envoyé avec la partie suivante, pour ne pas écrire deux fois.
  function face(id, pseudo, jeu, gagne) {
    const f = { ...memoire.stats._face }, x = f[id] ?? { n: pseudo, j: {} }, [v, d] = x.j[jeu] ?? [0, 0]; delete f[id];
    f[id] = { n: pseudo, j: { ...x.j, [jeu]: gagne ? [v + 1, d] : [v, d + 1] } }; for (const k of Object.keys(f).slice(0, -40)) delete f[k];
    memoire.stats = { ...memoire.stats, _face: f }; garder();
  }

  const suites = [], essai = () => typeof Essai !== "undefined" && Essai.actif; // une partie avec des bots ne compte pas
  function terminer(jeu, gagne, details = {}) {
    if (essai()) return Promise.resolve();
    const s = memoire.stats[jeu] ?? { p: 0, v: 0 };
    const plus = enPlus(minutes(details.duree ?? "soiree"));
    memoire.stats = { ...memoire.stats, [jeu]: { ...s, p: s.p + 1, v: s.v + (gagne ? 1 : 0), ...(s.x || plus ? { x: (s.x || 0) + plus } : {}) }, _mois: periode("_mois", mois(), jeu, gagne), _semaine: periode("_semaine", semaine(), jeu, gagne) };
    garder();
    for (const f of suites) try { f({ jeu, gagne: !!gagne, details }); } catch (e) { console.error(e); }
    return synchroniser().catch(() => {});
  }
  const ranger = (cle, champs) => modifier({ stats: { ...memoire.stats, [cle]: { ...memoire.stats[cle], ...champs } } }).catch(() => {});
  const changerStyle = champs => ranger("_style", champs);
  const changerPasse = champs => ranger("_passe", champs);
  const parJeu = j => Object.entries(j.stats ?? {}).filter(([k]) => !k.startsWith("_"));

  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const nouveauCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(n => LETTRES[n % 32]).join("");

  async function rejoindre(saisie) {
    const code = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z2-9]{10}$/.test(code)) throw new Error("Ce code n'est pas complet : il a 10 caractères.");
    if (!(await (await connecter()).lire(code)).length) throw new Error("Aucun groupe avec ce code. Vérifie-le avec tes amis.");
    await changerGroupe(code);
  }
  const creer = () => changerGroupe(nouveauCode());
  async function changerGroupe(code) {
    await (await connecter()).ecrire(code, envoi());
    memoire.groupe = code; garder(); if (memoire.secours) synchroniser().catch(() => {});
  }
  async function quitter() {
    await (await connecter()).effacer(memoire.groupe);
    memoire.groupe = ""; garder();
  }

  // Code de secours : une copie du compte rangée sous un code connu de son seul propriétaire. Il suffit de le taper sur un nouveau téléphone.
  // Firebase refuse d'effacer la fiche de l'ancien téléphone, donc la nouvelle dit laquelle elle remplace (stats._anciens).
  const copieSecours = () => ({ ...envoi(), stats: { ...memoire.stats, _groupe: { code: memoire.groupe } } });
  const anciens = l => new Set(l.flatMap(j => Object.keys(j.stats?._anciens ?? {})));
  async function creerSecours() {
    if (!memoire.pseudo) throw new Error("Enregistre d'abord ton pseudo.");
    if (!memoire.secours) { const code = nouveauCode(); await (await connecter()).ecrire(code, { ...copieSecours() }); memoire.secours = code; garder(); }
    return memoire.secours;
  }
  // Avec un code de secours, le compte revient. Avec un code de groupe, `choisir(liste)` demande d'abord lequel des joueurs on est.
  async function retrouver(saisie, choisir) {
    const code = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z2-9]{10}$/.test(code)) throw new Error("Ce code n'est pas complet : il a 10 caractères.");
    const b = await connecter(), l = await b.lire(code), partis = anciens(l), reste = l.filter(j => !partis.has(j.id)).sort((x, y) => total(y).p - total(x).p);
    if (!reste.length) throw new Error("Aucun compte avec ce code. Vérifie-le.");
    const secours = !!reste[0].stats?._groupe, v = secours ? reste[0] : await choisir(reste.filter(j => j.id !== b.id).map(complet));
    if (!v) return false;
    const { _groupe, ...stats } = v.stats, vieux = { ...stats._anciens }; if (v.id !== b.id) vieux[v.id] = 1; delete vieux[b.id];
    memoire = { pseudo: v.pseudo, photo: v.photo, stats: { ...stats, _anciens: vieux }, groupe: !secours ? code : /^[A-Z2-9]{10}$/.test(_groupe.code) ? _groupe.code : "", secours: secours ? code : "" };
    garder(); await synchroniser(); return true;
  }
  // Efface tout ce que l'app garde de ce joueur, sur ce téléphone et chez Firebase.
  async function toutEffacer() {
    if (partage && (memoire.groupe || memoire.secours)) { const b = await connecter(); for (const c of [memoire.groupe, memoire.secours]) if (c) await b.effacer(c); }
    memoire = vide(); for (const k of Object.keys(localStorage)) if (k.startsWith("longduzeub")) localStorage.removeItem(k);
    try { indexedDB.deleteDatabase("longduzeub-album"); } catch {} // les albums des soirées
  }

  function total(j) {
    let p = 0, v = 0;
    for (const [, s] of parJeu(j)) { p += Number(s?.p) || 0; v += Number(s?.v) || 0; }
    return { p, v, taux: p ? Math.round(100 * v / p) : null };
  }

  // Une couleur par joueur, la même partout. Assez foncées pour une initiale blanche.
  const COULEURS = ["#b3263c", "#b4511b", "#8a6700", "#3f7a22", "#0f7660", "#12708f", "#2f5bc4", "#6a45c9", "#a2349f", "#b02f6b", "#6b5544", "#50606e"];
  function couleur(j) { const c = j?.style?.couleur ?? j?.stats?._style?.couleur; if (COULEURS.includes(c)) return c; let h = 0; for (const l of j?.pseudo ?? "") h = (h * 31 + l.codePointAt(0)) >>> 0; return COULEURS[h % COULEURS.length]; }
  // Dans un salon, deux joueurs n'ont pas la même couleur (jusqu'à 12) : le premier arrivé garde la sienne, une couleur choisie passe avant une couleur tirée du pseudo.
  function distinguer(l) {
    const pris = new Set(), choisie = j => COULEURS.includes(j.style?.couleur);
    for (const j of [...l.filter(choisie), ...l.filter(j => !choisie(j))]) { let k = COULEURS.indexOf(couleur(j)); if (pris.size < 12) while (pris.has(k)) k = (k + 5) % 12; pris.add(k); j.style = { ...j.style, couleur: COULEURS[k] }; }
    return l;
  }

  function avatar(j) {
    const s = document.createElement("span"); s.className = "rond";
    const contour = j.style?.contour ?? j.stats?._style?.contour;
    if (/^[a-z0-9-]{1,30}$/.test(contour ?? "")) s.classList.add("contour-" + contour);
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(j.photo ?? "")) {
      const i = new Image(); i.alt = ""; i.src = j.photo; s.append(i);
    } else if (j.pseudo) { s.append([...j.pseudo][0].toUpperCase()); s.style.background = couleur(j); }
    else s.innerHTML = '<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><path d="M3 21c0-5 4-7.5 9-7.5s9 2.5 9 7.5Z"/></svg>';
    return s;
  }

  // Recadre au centre et réduit la photo (environ 15 Ko).
  async function reduire(fichier) {
    const url = URL.createObjectURL(fichier);
    try {
      const i = new Image(); i.src = url; await i.decode();
      const c = Math.min(i.naturalWidth, i.naturalHeight), t = document.createElement("canvas");
      t.width = t.height = 256;
      t.getContext("2d").drawImage(i, (i.naturalWidth - c) / 2, (i.naturalHeight - c) / 2, c, c, 0, 0, 256, 256);
      for (let q = .82; q > .2; q -= .15) { const d = t.toDataURL("image/jpeg", q); if (d.length <= 60000) return d; }
      throw new Error();
    } catch { throw new Error("Cette image ne s'ouvre pas. Essaie avec une autre."); }
    finally { URL.revokeObjectURL(url); }
  }

  // Confort de lecture, choisi dans le profil : textes plus gros, moins d'animations.
  const CONFORT = "longduzeub.confort", confort = () => { try { return JSON.parse(localStorage.getItem(CONFORT)) ?? {}; } catch { return {}; } };
  function appliquer() { const c = confort(), h = document.documentElement; h.classList.toggle("gros-texte", !!c.gros); h.classList.toggle("calme", !!c.calme); }
  function changerConfort(champs) { try { localStorage.setItem(CONFORT, JSON.stringify({ ...confort(), ...champs })); } catch {} appliquer(); }
  appliquer(); addEventListener("storage", e => { if (e.key === CONFORT) appliquer(); });

  // Journal des pannes : les vingt dernières erreurs, gardées sur ce téléphone seulement.
  const PANNES = "longduzeub.pannes", pannes = () => { try { return JSON.parse(localStorage.getItem(PANNES)) ?? []; } catch { return []; } };
  function noter(texte, ou = "") {
    const l = pannes(), x = { t: Date.now(), page: location.pathname.split("/").slice(-2).join("/"), e: String(texte).slice(0, 300), ou: String(ou).split("/").slice(-2).join("/").slice(0, 80) };
    if (l.at(-1)?.e === x.e && x.t - l.at(-1).t < 60000) return; try { localStorage.setItem(PANNES, JSON.stringify([...l, x].slice(-20))); } catch {}
  }
  addEventListener("error", e => { if (e.message) noter(e.message, `${e.filename}:${e.lineno}`); });
  addEventListener("unhandledrejection", e => noter(e.reason?.message ?? e.reason, e.reason?.stack?.split("\n")[1] ?? ""));

  return { resteSemaine: () => 7 - (jourLocal() + 3) % 7, COULEURS, couleur, distinguer, debut, face, semaine, mois, confort, changerConfort, pannes, noter, moi, joueurs, terminer, apresPartie: f => suites.push(f), changerStyle, changerPasse, parJeu, connecter, avatar, total, modifier, synchroniser, reduire, creer, rejoindre, quitter, partage, creerSecours, retrouver, toutEffacer, secours: () => memoire.secours, groupe: () => memoire.groupe };
})();
