// Les écrans du « Braquage » sur les téléphones. Règles dans moteur.js, dessins dans decor.js, écran TV dans tv.html et tv.js.
{
const JEU = "Braquage", MIN = 2, MAX = 10, CLE = "longduzeub.braquage";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");

/* ---------- Mémoire du téléphone ---------- */
let memo = { longueur: 1, niveau: 0, tv: false, univers: "classique", comptee: "", record: 0, nouveau: "", pouvoirs: true, traitre: false, route: true, campagne: false, camp: { n: 0, butin: 0, materiel: [] }, etoiles: {} };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
// Le téléphone qu'on tient ou qu'on tourne. L'iPhone demande l'accord pendant un appui, une seule fois.
const Mouvement = {
  promesse: null, surSecousse: null, surAngle: null, faut: !!window.DeviceMotionEvent?.requestPermission,
  demander() {
    if (this.promesse) return this.promesse; const M = window.DeviceMotionEvent, O = window.DeviceOrientationEvent; if (!M || !O) return Promise.resolve(false);
    return this.promesse = (M.requestPermission ? Promise.all([M.requestPermission(), O.requestPermission?.()]).then(l => l.every(x => !x || x === "granted")) : Promise.resolve(true)).then(oui => {
      if (oui) { this.faut = false; addEventListener("devicemotion", e => { const a = e.accelerationIncludingGravity; if (a?.x != null) this.surSecousse?.(a); }); addEventListener("deviceorientation", e => { if (e.alpha != null) this.surAngle?.(e.alpha); }); } return oui;
    }).catch(() => { this.promesse = null; return false; });
  },
};
const ETOILE = "M0-44L13-14 45-12 20 9 29 41 0 23-29 41-20 9-45-12-13-14Z";
const etoiles = (n, classe = "") => { const d = el("span", { class: "etoiles " + classe, role: "img", "aria-label": `${n} étoile${n > 1 ? "s" : ""} sur 3` }); d.innerHTML = [0, 1, 2].map(i => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${ETOILE}" fill="${i < n ? "#ffd97a" : "none"}" stroke="${i < n ? "#ffd97a" : "#fff"}" stroke-opacity="${i < n ? 1 : .55}" stroke-width="7" stroke-linejoin="round"/></svg>`).join(""); return d; };
function dessin(s, classe = "") { const d = el("div", { class: "dessin " + classe }); d.innerHTML = Decor.dessiner(s); return d; }
function petit(contenu, classe = "") { const d = el("span", { class: "signe " + classe }); d.innerHTML = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${contenu}</svg>`; return d; }
let bulle;
function signaler(texte, classe = "") { bulle?.remove(); bulle = el("p", { class: "bulle " + classe, role: "status" }, texte.replace(/ ([!?:])/g, "\u00a0$1")); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), classe === "vert" ? 2200 : 3500); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; titre.className = ""; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }
const logo = () => el("img", { class: "logo", src: "../commun/objets/braquage.png", alt: "", width: 100, height: 100 });

/* ---------- Choix de l'univers : une affiche par univers ---------- */
const affiches = () => [...Object.entries(UNIVERS), ["hasard", { nom: "Au hasard", accroche: "La surprise du chef", accent: "#c3b4ff" }]];
const univers = () => affiches().find(([id]) => id === memo.univers) ?? affiches()[0];
function choixUnivers(classe, apres) {
  const liste = el("div", { class: "affiches " + classe, role: "group", "aria-label": "Univers" }, affiches().map(([id, u]) => el("button", { type: "button", "aria-pressed": String(univers()[0] === id), style: `--a:${u.accent}`,
    onclick(ev) { memo.univers = id; garder(); for (const b of liste.children) b.setAttribute("aria-pressed", String(b === ev.currentTarget)); if (classe === "rail") centrer(ev.currentTarget, "smooth"); apres?.(u); } },
    el("img", { class: "photo", src: `photos/fonds/${id}-p.jpg`, alt: "", width: 640, height: 360, draggable: "false" }), el("span", {}, el("b", {}, u.nom), el("small", {}, u.accroche), memo.etoiles[id] && etoiles(memo.etoiles[id])))));
  const centrer = (b, behavior) => liste.scrollTo({ left: b.offsetLeft - (liste.clientWidth - b.offsetWidth) / 2, behavior });
  if (classe === "rail") requestAnimationFrame(() => { const b = liste.querySelector("[aria-pressed=true]"); if (b) centrer(b, "instant"); });
  return liste;
}

/* ---------- Accueil ---------- */
function accueil() {
  const page = Accueil.creer({ teinte: "#173f70", photo: "../commun/photos/braquage.jpg", film: { src: "../commun/scenes/braquage", bruits: [[.12, "coffre"], [1.15, "piece"]] }, nom: "Braquage", phrase: "Ouvrez le coffre ensemble avant l'arrivée de la police.", detail: `De ${MIN} à ${MAX} joueurs, ${Object.keys(UNIVERS).length} univers`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Sur la TV", action: () => aideTV() }] });
  page.classList.add("avec-affiches"); page.querySelector(".ac-boutons").before(el("div", { class: "choix" }, el("h2", {}, "Choisis ton univers"), choixUnivers("rail")));
  montrer(JEU, page);
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image: "photos/cle.png", texte: "Chaque téléphone montre une information différente. Parlez, sans montrer votre écran." }, { image: "photos/eclair.png", texte: "Chacun a un pouvoir, à utiliser une seule fois. Choisissez bien le moment." }, { image: "photos/police_car.png", texte: "Chaque erreur fait perdre du temps. Vous gagnez ou perdez ensemble." }, { image: "photos/star.png", texte: "Trois étoiles : réussir, garder un quart du temps, et une erreur au plus sans coup de main." }]),
    Accueil.regles(["Chaque téléphone montre une information différente. Personne ne peut réussir seul.",
    "Parlez, décrivez, comptez à voix haute, mais ne montrez jamais votre écran.",
    "Chaque erreur fait perdre du temps. Vous gagnez ou vous perdez tous ensemble.", "Au milieu du casse, l'équipe vote pour son chemin : le raccourci fait gagner du temps, mais les erreurs y coûtent double.", "Avec l'option « Un traître parmi vous », un joueur sabote en secret. Votez contre lui avant la dernière étape."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Écran TV ---------- */
const lienTV = code => new URL("tv.html" + (code ? "?code=" + code : ""), location.href).href;
function aideTV(code) {
  const court = Salon.adresseTV, mot = el("p", { class: "doux", role: "status" });
  const partager = async () => { try { if (navigator.share) await navigator.share({ url: lienTV(code) }); else { await navigator.clipboard.writeText(lienTV(code)); mot.textContent = "Lien copié."; } } catch {} };
  const diffuser = window.PresentationRequest && (() => new PresentationRequest([lienTV(code)]).start().then(() => { mot.textContent = "L'écran s'ouvre sur la TV."; }).catch(e => { mot.textContent = e.name === "NotAllowedError" || e.name === "AbortError" ? "" : "Aucun Chromecast trouvé. Utilise le navigateur de la TV."; }));
  ouvrir(el("h2", {}, "Le jeu sur la TV"),
    el("p", {}, "La TV montre le chrono, les portes, les fils et le coffre. Les téléphones gardent les secrets."),
    el("ol", { class: "etapes" },
      el("li", {}, "Ouvre le navigateur Internet de la TV."),
      el("li", {}, "Tape cette adresse : ", el("b", { class: "adresse" }, court)),
      el("li", {}, "Choisis « Taper le code d'une partie déjà ouverte », puis entre ", code ? ["le code ", el("b", {}, code)] : "le code de la partie", ".")),
    el("p", { class: "doux" }, "Ta TV n'a pas de navigateur ? Branche un ordinateur ou une console avec un câble, ou ouvre l'écran sur une tablette et recopie-la sur la TV."),
    diffuser && bouton("Essayer avec un Chromecast", diffuser),
    bouton("Envoyer le lien de l'écran", partager), mot,
    el("a", { class: "btn lien", href: lienTV(code) }, "Ouvrir l'écran sur cet appareil"),
    bouton("Fermer", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
function options(zone, salon) {
  const refaire = () => { garder(); options(zone, salon); };
  const bascule = (cle, nom, detail) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(!!memo[cle]), onclick() { memo[cle] = !memo[cle]; refaire(); } }, el("span", {}, el("b", {}, nom), el("small", {}, detail)), el("i"));
  const nb = salon.joueurs?.length ?? 2, min = l => Moteur.duree(l, memo.niveau) / 60 | 0;
  if (!zone._suit) { zone._suit = true; salon.ecouter?.("joueurs", () => { if (zone.isConnected) options(zone, salon); }); }
  const puces = (cle, l) => el("div", { class: "puces" }, l.map((x, i) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === i), onclick() { memo[cle] = i; refaire(); } }, x.nom)));
  zone.classList.add("options");
  zone.replaceChildren(
    el("div", { class: "puces" }, [[false, "Un casse"], [true, "La campagne"]].map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo.campagne === v), onclick() { memo.campagne = v; refaire(); } }, t))),
    ...(memo.campagne ? campagne(refaire) : [el("h2", {}, "Univers"), choixUnivers("grille")]),
    el("h2", {}, "Durée"), Aides.formules(Moteur.LONGUEURS.map((x, i) => ({ nom: ["Rapide", "Normale", "Longue"][i], detail: `${x.n} étapes, ${min(i)} min`, valeurs: { longueur: i } })), memo, v => { Object.assign(memo, v); refaire(); }),
    el("h2", {}, "Difficulté"), puces("niveau", Moteur.NIVEAUX),
    el("p", { class: "doux" }, `${Moteur.NIVEAUX[memo.niveau].faute} secondes perdues par erreur.`),
    bascule("pouvoirs", "Un pouvoir chacun", "À utiliser une seule fois dans la partie."),
    bascule("route", "Choix du chemin", "Au milieu du casse, l'équipe vote."),
    bascule("traitre", "Un traître parmi vous", nb < 4 && memo.traitre ? "Il faut être 4 : sans traître pour l'instant." : "Dès 4 joueurs. L'un de vous sabote en secret."),
    el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo.tv), onclick() { memo.tv = !memo.tv; refaire(); if (memo.tv) aideTV(salon.code); } },
      el("span", {}, el("b", {}, "Jouer avec une TV"), el("small", {}, memo.tv ? "Le décor s'affiche sur la TV." : "Le décor s'affiche sur chaque téléphone.")), el("i")),
    memo.tv ? bouton("Comment brancher la TV ?", () => aideTV(salon.code), "lien") : "");
}

// Neuf casses à la suite, un par univers. Le butin s'ajoute et paie le matériel du prochain. Tout est gardé sur le téléphone de l'hôte.
const SUITE = Object.keys(UNIVERS);
function campagne(refaire) {
  const c = memo.camp, somme = n => Decor.argent(n, "€");
  if (c.n >= SUITE.length) return [el("div", { class: "campagne" }, el("b", {}, "Campagne terminée"), el("p", { class: "somme" }, somme(c.butin)), el("p", { class: "doux" }, "Les neuf casses sont réussis."), bouton("Nouvelle campagne", () => { memo.camp = { n: 0, butin: 0, materiel: [] }; refaire(); }))];
  const u = UNIVERS[SUITE[c.n]];
  return [el("div", { class: "campagne", style: `--photo-u:url("photos/fonds/${SUITE[c.n]}-p.jpg")` }, el("small", {}, `Casse ${c.n + 1} sur ${SUITE.length}`), el("b", {}, u.nom), el("p", {}, `Butin : ${somme(c.butin)}`)),
    el("h2", {}, "Matériel pour ce casse"),
    el("div", { class: "boutique" }, Object.entries(Moteur.MATERIEL).map(([id, m]) => { const a = c.materiel.includes(id); return el("button", { type: "button", class: "bascule", "aria-pressed": String(a), disabled: !a && c.butin < m.prix, onclick() { c.butin += a ? m.prix : -m.prix; c.materiel = a ? c.materiel.filter(x => x !== id) : [...c.materiel, id]; refaire(); } }, el("span", {}, el("b", {}, m.nom), el("small", {}, m.detail)), el("em", {}, a ? "Pris" : somme(m.prix))); })),
    el("p", { class: "doux" }, c.n || c.butin ? "Le matériel sert une fois, même si le casse rate. Le butin reste." : "Réussis un casse pour gagner ton premier butin.")];
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, vuBravo = null, vuFlash = null, vuBonus = null, saisie = {}, ecranIci = false, zones = null;
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = id => el("span", { class: "av" }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e), "rouge"); };
const ids = () => s.joueurs.map(j => j.id);

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "braquage", titre: JEU, min: MIN, max: MAX, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.surAction(a => changer((e, x) => Moteur.agir(e, x, a, ids(), s.maintenant())));
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("prive", suivre); s.ecouter("canaux", verifier);
  s.ecouter("hote", () => { arbitre = null; if (["plan", "fin"].includes(E()?.phase)) cle = ""; suivre(); verifier(); });
  s.ecouter("joueurs", () => { if (E()?.phase === "plan") cle = ""; suivre(); verifier(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans l'équipe" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function quitterEcran() { cle = ""; Aides.pause(); lacher(); habiller(); bilan = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; Aides.pause(); lacher(); habiller(); cle = ""; bilan = null; vuBravo = vuFlash = null; ecranIci = false; if (fenetre.open) fenetre.close(); montrer(JEU, el("div", { class: "vide" }, logo(), el("p", {}, "L'hôte prépare le plan…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); const e = E(), joue = ["jeu", "route", "vote"].includes(e?.phase);
  Aides.partie([{ texte: "Les règles", action: regles }, s.estHote && joue && !e.pause && { texte: "Mettre en pause", detail: "Le chrono s'arrête pour tout le monde.", action: () => changer((x, a) => Moteur.pause(x, a, true, s.maintenant())) },
    s.estHote && joue && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(rate) },
    { texte: "Quitter", detail: "Tes informations passent aux autres.", action: quitter }]);
};
function quitter() {
  const autres = s.estHote && E()?.phase === "jeu" ? s.joueurs.filter(j => !j.moi) : [];
  ouvrir(el("h2", {}, "Quitter l'équipe ?"), el("p", { class: "doux" }, "Tes informations passent aux autres, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }),
    autres.length > 0 && el("h2", {}, "Quelqu'un ne répond plus ?"), autres.length > 0 && el("ul", { class: "liste" }, autres.map(j => el("li", {}, avatar(j.id), el("b", {}, j.pseudo), el("button", { type: "button", class: "retirer", onclick() { fenetre.close(); s.exclure(j.id).catch(rate); } }, "Retirer")))));
}

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
// Les joueurs ne reçoivent leurs informations que si elles ont changé.
let envoyes = "";
function publier(e, a) {
  if (e.phase === "fin" && a.traitre) e.traitre = a.traitre;
  arbitre = a; const prives = Moteur.prives(e, a, ids()), t = JSON.stringify(prives), neuf = t !== envoyes; envoyes = t;
  return s.ecrireTout({ etat: e, canaux: { arbitre: { membres: [], data: a } }, ...(neuf ? { prives } : {}) }).catch(x => { envoyes = ""; rate(x); });
}
// Change une copie de l'état puis l'envoie. Un nouvel hôte attend d'abord de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await new Promise(ok => setTimeout(ok, 150));
  if (!secret()) return; const e = structuredClone(E()), a = structuredClone(arbitre);
  if (agir(e, a) !== false) return publier(e, a);
}
let enTic = false;
function verifier() {
  if (!s?.estHote || !["jeu", "route", "vote"].includes(E()?.phase) || !s.joueurs.some(j => j.moi) || !secret()) return;
  const parti = E().gens.some(j => !j.parti && !ids().includes(j.id)) || arbitre.pieces.some(x => !ids().includes(x.pour));
  if (parti) changer((e, a) => Moteur.partis(e, a, ids()));
  else if (!enTic && Moteur.tic(structuredClone(E()), structuredClone(arbitre), ids(), s.maintenant())) { enTic = true; Promise.resolve(changer((e, a) => Moteur.tic(e, a, ids(), s.maintenant()))).finally(() => { enTic = false; }); }
}
setInterval(() => { if (!["jeu", "route", "vote"].includes(E()?.phase) || E().pause) return; chrono(); verifier(); }, 500);

// Couleurs de l'univers sur toute la page.
const U = () => Moteur.U(E() ?? {}), infos = e => Moteur.infos(e);
let fondVu = "";
function habiller(u) { const r = document.documentElement; r.style.setProperty("--accent", u?.accent ?? "#ffc23d"); const p = u ? new URL(Decor.photo(E(), true), location.href).href : ""; if (p !== fondVu) { fondVu = p; r.style.setProperty("--photo", p ? `url("${p}")` : "none"); r.classList.toggle("en-photo", !!p); } }

/* ---- Suivi */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) { const p = Moteur.creer(s.joueurs, { ...memo, ...(memo.campagne && memo.camp.n < SUITE.length ? { campagne: memo.camp.n, materiel: memo.camp.materiel } : { campagne: null }), univers: memo.campagne && memo.camp.n < SUITE.length ? SUITE[memo.camp.n] : memo.univers === "hasard" ? Object.keys(UNIVERS)[Moteur.hasard(Object.keys(UNIVERS).length)] : memo.univers }); envoyes = ""; publier(p.etat, p.arbitre); } return; }
  Sons.tv(s.essai && parent.essaiSortir && !ecranIci); // en mode bots, la TV simulée est juste au-dessus. Sinon les téléphones gardent le son : cette TV ne sait pas dire si le sien marche
  annoncer(e); habiller(U());
  Aides.pause({ oui: !!e.pause && e.phase !== "fin", hote: s.estHote, reprendre: () => changer((x, a) => Moteur.pause(x, a, false, s.maintenant())) });
  const c = [e.id, e.phase, e.etape].join();
  if (e.phase === "jeu") { if (c !== cle) { cle = c; saisie = {}; lacher(); if (fenetre.open) fenetre.close(); Sons.commun("coffre"); etape(e); } else rafraichir(e); return; }
  if (e.phase === "route" || e.phase === "vote") { if (c !== cle) { cle = c; lacher(); if (fenetre.open) fenetre.close(); Sons.commun("nouvelle"); zones = null; } return e.phase === "route" ? route(e) : vote(e); }
  if (c === cle) return; cle = c; lacher(); if (fenetre.open) fenetre.close();
  e.phase === "plan" ? plan(e) : fin(e);
}
function annoncer(e) {
  const b = e.bravo ? e.id + e.bravo.n : "", f = e.flash ? e.id + e.flash.n : "", o = e.bonus ? e.id + e.bonus.n : "";
  if (vuBravo !== null) { if (b && b !== vuBravo) { Sons.commun("bon"); signaler(e.bravo.texte, "vert"); } else if (f && f !== vuFlash && !e.flash.cout) { Sons.commun("faux"); signaler(`${e.flash.texte} L'équipe est couverte.`); } else if (o && o !== vuBonus) { Sons.commun("bon"); signaler(e.bonus.texte + ".", "vert"); } else if (f && f !== vuFlash) { Sons.commun(e.flash.cout === Moteur.AIDE ? "papier" : "faux"); signaler(`${e.flash.texte} −${e.flash.cout}\u00a0s`, e.flash.cout === Moteur.AIDE ? "" : "rouge"); if (e.flash.cout !== Moteur.AIDE) { scene.classList.remove("secoue"); void scene.offsetWidth; scene.classList.add("secoue"); } } }
  vuBravo = b; vuFlash = f; vuBonus = o;
}

/* ---- Le plan */
function plan(e) {
  const moi = e.gens.find(j => j.id === s.moi);
  montrer("Le plan", dessin(Decor.porte(false, false, e), "porte"),
    el("div", { class: "centre" }, el("h2", {}, e.lieu), el("p", {}, `Votre cible : ${e.butin}.`)),
    moi && el("p", { class: "role" }, "Dans l'équipe, tu es ", el("b", {}, moi.role), ".", moi.pouvoir && el("small", {}, el("b", {}, Moteur.POUVOIRS[moi.pouvoir].nom), " : " + Moteur.POUVOIRS[moi.pouvoir].detail)),
    s.prive?.id === e.id && e.avecTraitre && el("p", { class: "role " + (s.prive.traitre ? "traitre" : "") }, s.prive.traitre ? "Tu es le traître. Fais rater le casse sans te faire repérer." : "Tu es loyal. L'un des autres est peut-être un traître."),
    Mouvement.faut && el("button", { type: "button", class: "btn", onclick(ev) { const b = ev.currentTarget; Mouvement.demander().then(() => b.remove()); } }, "Autoriser les mouvements du téléphone"),
    el("p", { class: "doux centre" }, e.tv ? "Regardez la TV et gardez vos téléphones pour vous." : "Asseyez-vous ensemble et gardez vos téléphones pour vous."),
    el("ul", { class: "equipe" }, s.joueurs.map(j => el("li", {}, avatar(j.id), el("b", {}, j.pseudo)))),
    el("div", { class: "bas" }, s.estHote ? bouton(`Lancer le chrono (${Decor.minutes(e.duree)})`, ev => { ev.currentTarget.disabled = true; changer((x, a) => Moteur.depart(x, a, ids(), s.maintenant())); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} lance le chrono.`)));
}

/* ---- Choix du chemin et vote */
function route(e) {
  const c = e.chemin, noms = U().route, n = k => ids().filter(id => c.voix[id] === k).length;
  montrer("", el("div", { class: "centre" }, el("h2", {}, "Quel chemin ?"), el("p", { class: "doux" }, "Votez tous. Le chrono tourne toujours.")),
    el("div", { class: "voies" }, [0, 1].map(k => el("button", { type: "button", "aria-pressed": String(c.voix[s.moi] === k), onclick() { agir("voie", { v: k }); } }, el("b", {}, noms[k]), el("span", {}, `Étape : ${U().etapes[c.types[k]][0]}`), el("small", {}, k ? "Le chemin sûr, rien de spécial." : `${Moteur.RACCOURCI} secondes gagnées, mais les erreurs coûtent double.`), el("em", {}, `${n(k)} voix`)))));
  chrono();
}
function vote(e) {
  const fait = (e.votants ?? []).includes(s.moi);
  montrer("", el("div", { class: "centre" }, el("h2", {}, "Qui est le traître ?"), el("p", { class: "doux" }, "Le chrono est arrêté. Parlez, puis votez en secret. Bien vu : une minute gagnée. Raté : une minute perdue.")),
    fait ? el("p", { class: "attente" }, `Vote envoyé. ${e.votants.length} sur ${s.joueurs.length} ont voté.`) : el("div", { class: "suspects" }, s.joueurs.filter(j => !j.moi).map(j => el("button", { type: "button", onclick(ev) { for (const b of ev.currentTarget.parentNode.children) b.disabled = true; agir("vote", { v: j.id }); } }, avatar(j.id), el("b", {}, j.pseudo)))));
  chrono();
}

/* ---- Une étape */
const ASTUCES = { tous: "Lis tes informations à voix haute, sans montrer ton écran.", lasers: "Annoncez la case avant de pousser le pion.", courant: "Essayez chaque interrupteur une fois et retenez.", cles: "Une seule personne compte pour tout le monde.", pas: "Un pas rapide, puis un pas lent.", immobile: "Pose ton téléphone, puis garde le doigt dessus.", quiz: "Lisez toutes les réponses avant d'appuyer." };
function chrono() { const e = E(); if (e?.phase === "vote") { titre.className = "chrono"; titre.textContent = Decor.minutes((e.voteFin - (e.pause || s.maintenant())) / 1000); return; } if (!["jeu", "route"].includes(e?.phase)) return; const r = (e.fin - (e.pause || s.maintenant())) / 1000; titre.textContent = Decor.minutes(r); titre.className = "chrono" + (r < 60 ? " presse" : ""); document.body.classList.toggle("urgence", r < 60); Sons.decompte(e.id, Math.ceil(r)); if (r < 60 && r > 55) Sons.scene("minute|" + e.id, "alerte", { volume: .5 }); }
function etape(e) {
  zones = { vue: el("div"), sais: el("div", { class: "bloc" }), agir: el("div", { class: "bloc" }), aide: el("div", { class: "bloc" }), don: el("div", { class: "bloc" }), cles: {} };
  montrer("", el("div", { class: "centre" }, el("p", { class: "numero" }, `Étape ${e.etape + 1} sur ${e.etapes.length}`), el("h2", {}, infos(e)[0]), e.univers !== "classique" && el("p", { class: "legende" }, infos(e)[1]), el("p", { class: "doux but" }, Moteur.ETAPES[e.type].but(U()))), zones.vue, zones.sais, zones.agir, zones.don, zones.aide);
  if (e.risque) zones.vue.before(el("p", { class: "conseil" }, "Raccourci : les erreurs coûtent double ici."));
  Aides.astuce("braquage." + e.type, ASTUCES[e.type] ?? ASTUCES.tous); chrono(); rafraichir(e);
}
// Chaque partie de l'écran n'est refaite que si ce qu'elle montre a changé.
function rafraichir(e) {
  if (!zones) return;
  const p = s.prive?.id === e.id && s.prive.etape === e.etape ? s.prive.pieces : null, tv = e.tv && !ecranIci;
  const refaire = (nom, dep, fn) => { const k = JSON.stringify(dep); if (zones.cles[nom] !== k) { zones.cles[nom] = k; zones[nom].replaceChildren(...[fn()].flat().filter(Boolean)); } };
  if (e.type === "immobile" && zones.agir.firstChild && zones.agir.firstChild === saisie.rond) { const c = e.commun; ACTIONS.immobile(e); zones.cles.agir = JSON.stringify([e.main, c, p, fiche(e.main).pseudo]); if (saisie.tenu && !c.tenus[s.moi]) saisie.rond.reposer(); saisie.tenu = !!c.tenus[s.moi]; }
  const lasers = e.type === "lasers" ? (p ?? []).filter(x => x.k === "laser").map(x => x.v) : [];
  refaire("vue", [e.commun, tv, lasers, e.gens.map(j => j.parti)], () => tv ? e.type === "lasers" ? dessin(Decor.scene(e, { mobile: true, lasers, sansPion: true })) : bouton("Voir l'écran de la TV ici", () => { ecranIci = true; rafraichir(E()); }, "lien") : dessin(Decor.scene(e, { mobile: true, lasers }), e.type));
  refaire("sais", [p, s.essai && [Equipe.sait(e), e.commun.i]], () => p ? [savoir(e, p), s.essai && Equipe.dire(e, s, { el, petit })].flat() : el("p", { class: "doux centre" }, "Tes informations arrivent…"));
  refaire("agir", [e.main, e.commun, p, fiche(e.main).pseudo], () => !p ? null : e.main && e.main !== s.moi ? el("p", { class: "attente" }, el("b", {}, fiche(e.main).pseudo), " " + infos(e)[2] + ".") : ACTIONS[e.type](e, p));
  const moi = e.gens.find(j => j.id === s.moi), q = moi?.pouvoir, seul = q === "main" ? !e.main || e.main === s.moi : q === "oreille" ? ["pas", "cles", "immobile"].includes(e.type) : q === "indice" && e.aide.length > 1;
  refaire("don", [q, moi?.use, seul, s.prive?.sabotages, !!e.verdict, e.main === s.moi && q], () => [q && !moi.use && el("button", { type: "button", class: "pouvoir", disabled: seul, onclick(ev) { ev.currentTarget.disabled = true; agir("pouvoir", {}); } }, el("small", {}, "Ton pouvoir"), el("b", {}, Moteur.POUVOIRS[q].nom), el("span", {}, seul ? "Pas utile à cette étape, garde-le." : Moteur.POUVOIRS[q].detail)),
    s.prive?.traitre && !e.verdict && el("button", { type: "button", class: "pouvoir sabote", disabled: !s.prive.sabotages, onclick(ev) { ev.currentTarget.disabled = true; agir("sabotage", {}); } }, el("small", {}, "Traître"), el("b", {}, "Saboter"), el("span", {}, s.prive.sabotages ? `${Moteur.SABOTAGE} secondes perdues, personne ne sait par qui. Encore ${s.prive.sabotages}.` : "Plus de sabotage."))]);
  refaire("aide", [e.gratuit, e.aide], () => [...e.aide.map(t => el("p", { class: "conseil" }, t)), e.aide.length < 2 ? bouton(e.gratuit ? "Demander un coup de main (gratuit)" : `Demander un coup de main (−${Moteur.AIDE} s)`, () => confirmer(e, "aide"), "lien") : bouton("Passer cette étape (−2 min)", () => confirmer(e, "passer"), "lien")]);
}
function confirmer(e, type) {
  const ok = () => { fenetre.close(); agir(type, type === "aide" ? { n: e.aide.length } : {}); };
  ouvrir(el("h2", {}, type === "aide" ? "Un coup de main ?" : "Passer cette étape ?"), el("p", { class: "doux" }, type === "aide" ? e.gratuit ? "Toute l'équipe voit le conseil. Celui-ci est gratuit." : `Toute l'équipe voit le conseil et perd ${Moteur.AIDE} secondes.` : "Toute l'équipe perd 2 minutes."), bouton(type === "aide" ? "Oui, aidez-nous" : "Passer l'étape", ok, "fort"), bouton("On continue sans", () => fenetre.close()));
}
const agir = (type, data) => s.agir(type, { ...data, etape: E().etape }).catch(rate);
const jouerCoup = (v, plus) => agir("jouer", { v, ...plus });
// Un appui à la fois : le bouton revient quand l'état change, ou après 2 secondes.
function coup(v, ev, plus) { const z = [...zones.agir.querySelectorAll("button:not(:disabled)")]; z.forEach(b => b.disabled = true); setTimeout(() => z.forEach(b => b.isConnected && (b.disabled = false)), ev ?? 1500); return jouerCoup(v, plus); }

/* Ce que sait ce téléphone */
function savoir(e, p) {
  const textes = p.filter(x => x.texte), de = k => p.filter(x => x.k === k), r = [];
  if (!p.length) return null;
  if (e.type === "lasers") return el("p", { class: "doux centre" }, de("laser").length > 1 ? `Personne d'autre ne voit tes ${de("laser").length} ${U().lasers.danger[1]}.` : "Regarde bien la case rouge, personne d'autre ne la voit.");
  if (e.type === "courant" || e.type === "quiz") return null;
  r.push(el("h3", {}, "À dire aux autres"));
  if (de("lettre").length) r.push(el("ul", { class: "table" }, de("lettre").map(x => el("li", {}, petit(Decor.secret(e.commun.style ?? "glyphes", x.s), "large"), el("b", {}, x.l)))));
  if (de("signe").length) r.push(el("ul", { class: "table" }, de("signe").map(x => el("li", { "aria-label": `${U().signes?.[x.s][0] ?? Moteur.SIGNES[x.s]} : ${x.n}` }, petit(U().signes ? Decor.image(U().signes[x.s][1], 0, 0, 100) : Decor.signe(x.s, 'fill="#ffe08a"')), el("b", {}, x.n)))));
  if (textes.length) r.push(el("ul", { class: "infos" }, textes.map(x => el("li", {}, x.texte))));
  return r;
}

// Un doigt posé et un téléphone calme. Dès que ça bouge, tout le monde le sait.
let lacherRond = null; const lacher = () => { document.querySelector(".aide-bulle")?.remove(); lacherRond?.(); lacherRond = null; document.body.classList.remove("urgence"); };
function poser() {
  const b = el("button", { type: "button", class: "poser" }, petit(Decor.image(U().fige, 0, 0, 100)), el("span")); let tient = false, repos = null, depuis = 0;
  const fin = () => { if (!tient) return; tient = false; Mouvement.surSecousse = null; if (E()?.type === "immobile" && E().phase === "jeu") agir("jouer", { v: 0 }); };
  b.onpointerdown = ev => { ev.preventDefault(); if (tient || E()?.pause) return; try { b.setPointerCapture(ev.pointerId); } catch {} if (!Mouvement.faut) Mouvement.demander(); tient = true; depuis = Date.now(); repos = null; agir("jouer", { v: 1 });
    Mouvement.surSecousse = a => { if (Date.now() - depuis < 900) return; repos ??= a; const d = Math.hypot(a.x - repos.x, a.y - repos.y, a.z - repos.z); repos = { x: repos.x * .9 + a.x * .1, y: repos.y * .9 + a.y * .1, z: repos.z * .9 + a.z * .1 }; if (d > 1.8 && E()?.commun?.depuis != null) fin(); }; };
  b.onpointerup = b.onpointercancel = fin; b.oncontextmenu = ev => ev.preventDefault();
  b.reposer = () => { tient = false; Mouvement.surSecousse = null; }; lacherRond = b.reposer; return b;
}

/* Ce que ce téléphone peut faire */
function choix(n, nom, colonnes, valider) {
  const ok = bouton("Choisis d'abord", () => coup(saisie.v), "fort", { disabled: true });
  const g = el("div", { class: "touches", style: `--c:${colonnes}` }, Array.from({ length: n }, (_, i) => el("button", { type: "button", class: "touche", "aria-pressed": "false", onclick() { saisie.v = i; maj(); } }, nom(i))));
  const maj = () => { [...g.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === saisie.v))); if (saisie.v != null) { ok.disabled = false; ok.textContent = valider(saisie.v); } };
  maj(); return [g, ok];
}
const FLECHES = { haut: "M12 20V5M5 12l7-7 7 7", bas: "M12 4v15M5 12l7 7 7-7", gauche: "M20 12H5M12 5l-7 7 7 7", droite: "M4 12h15M12 5l7 7-7 7" };
const fleche = d => { const x = el("span", { class: "fleche" }); x.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FLECHES[d]}"/></svg>`; return x; };
const ACTIONS = {
  ronde: () => [el("h3", {}, "À toi de choisir l'heure"), ...choix(12, Moteur.heure, 4, i => `Y aller à ${Moteur.heure(i)}`)],
  badge: () => [el("h3", {}, "À toi de choisir la photo"), ...choix(12, i => i + 1, 6, i => `Choisir le numéro ${i + 1}`)],
  digicode() {
    saisie.code ??= "";
    const cases = el("div", { class: "code" }), ok = bouton("Valider le code", () => { const v = saisie.code; saisie.code = ""; maj(); coup(v); }, "fort");
    const maj = () => { cases.replaceChildren(...[0, 1, 2, 3].map(i => el("span", {}, saisie.code[i] ?? ""))); ok.disabled = saisie.code.length < 4; };
    const t = (n, fn, nom) => el("button", { type: "button", class: "touche grande", "aria-label": nom, onclick: fn }, n);
    maj(); return [el("h3", {}, "C'est toi qui tapes le code"), cases, el("div", { class: "touches", style: "--c:3" }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => t(n, () => { if (saisie.code.length < 4) saisie.code += n; maj(); })), el("span"), t(0, () => { if (saisie.code.length < 4) saisie.code += 0; maj(); }), t("←", () => { saisie.code = saisie.code.slice(0, -1); maj(); }, "Effacer")), ok];
  },
  terminal(e) {
    const c = el("input", { class: "champ mdp", maxlength: (e.commun.lg ?? e.commun.signes.length), autocomplete: "off", autocapitalize: "characters", autocorrect: "off", spellcheck: "false", "aria-label": "Mot de passe", placeholder: "_ ".repeat((e.commun.lg ?? e.commun.signes.length)).trim(), enterkeyhint: "go" });
    return [el("h3", {}, "C'est toi qui tapes le mot de passe"), el("form", { class: "duo", onsubmit(ev) { ev.preventDefault(); const v = c.value.trim(); if (v.length < (e.commun.lg ?? e.commun.signes.length)) return signaler(`Il faut ${(e.commun.lg ?? e.commun.signes.length)} lettres.`); coup(v); } }, c, el("button", { class: "btn fort" }, "Entrer"))];
  },
  ordre(e) {
    const o = U().ordre;
    if (o) return [el("h3", {}, "À toi de jouer, dans l'ordre"), el("div", { class: "touches", style: "--c:2" }, e.commun.couleurs.map((c, i) => [o.objets[c], i]).sort((a, b) => a[0][0].localeCompare(b[0][0])).map(([x, i]) => el("button", { type: "button", class: "touche objet", disabled: e.commun.coupes.includes(i), onclick: () => coup(i) }, el("img", { src: `photos/${x[1]}.png`, alt: "", width: 44, height: 44 }), el("span", {}, x[0]))))];
    const ordre = e.commun.couleurs.map((c, i) => [c, i]).sort((a, b) => a[0].localeCompare(b[0]));
    return [el("h3", {}, "C'est toi qui tiens la pince"), el("div", { class: "touches", style: "--c:2" }, ordre.map(([c, i]) => el("button", { type: "button", class: "touche fil " + c, disabled: e.commun.coupes.includes(i), onclick: () => coup(i) }, e.commun.coupes.includes(i) ? `${c}, coupé` : `Couper le ${c}`)))];
  },
  courant: (e, p) => [el("h3", {}, "Tes interrupteurs"), el("div", { class: "touches", style: `--c:${Math.min(3, p.length)}` }, p.map(x => x.i).sort((a, b) => a - b).map(i => el("button", { type: "button", class: "touche inter", onclick: () => coup(i) }, i + 1)))],
  lasers: (e, p) => [el("h3", {}, "Tu peux pousser le pion"), el("div", { class: "touches", style: `--c:${Math.min(2, p.filter(x => x.k === "dir").length)}` }, p.filter(x => x.k === "dir").map(x => el("button", { type: "button", class: "touche dir", onclick: () => coup(x.d) }, fleche(x.d), x.d)))],
  cles(e) { const fait = !!e.commun.tours[s.moi]; return el("button", { type: "button", class: "grosse-cle" + (fait ? " tournee" : ""), onclick: () => coup(1, 1000) }, petit(U().cles.image ? Decor.image(U().cles.image, 0, 0, 100) : Decor.signe("cle", 'fill="#5c2e00"')), el("span", {}, fait ? U().cles.fait : U().cles.bouton)); },
  immobile(e) {
    const c = e.commun, tient = !!c.tenus[s.moi], n = ids().filter(id => c.tenus[id]).length;
    // Le rond reste le même élément tant qu'on tient, sinon le doigt perdrait l'appui.
    const rond = saisie.rond ??= poser(); rond.classList.toggle("tenu", tient); rond.classList.toggle("compte", c.depuis != null); rond.style.setProperty("--d", c.dure + "s");
    rond.lastChild.textContent = c.depuis != null ? "Ne bouge plus" : tient ? `${n} sur ${s.joueurs.length}` : "Garde le doigt ici"; return [rond];
  },
  quiz: (e, p) => { const l = p.filter(x => x.q === e.commun.i); return [el("h3", {}, l.length > 1 ? "Tes réponses" : "Ta réponse"), el("div", { class: "touches", style: "--c:1" }, l.map(x => el("button", { type: "button", class: "touche reponse", onclick: () => coup(x.rep, 1500, { i: e.commun.i }) }, x.rep))), el("p", { class: "doux centre" }, "Touche une réponse seulement si l'équipe est d'accord.")]; },
  rangee: () => [el("h3", {}, "À toi de choisir"), ...choix(8, i => i + 1, 4, i => `Prendre le numéro ${i + 1}`)],
  pas(e) { const moi = e.commun.de === s.moi && s.joueurs.length > 1; return [el("button", { type: "button", class: "grosse-cle" + (moi ? " tournee" : ""), disabled: moi, onclick: () => coup(1, 700) }, petit(Decor.image(U().pas.image, 0, 0, 100)), el("span", {}, moi ? "Aux autres" : "Un pas"))]; },
  places(e) {
    const P = U().places, n = e.commun.items.length; saisie.pl ??= Array(n).fill(null); const v = saisie.pl;
    const vignette = i => { const [nom, im] = P.items[e.commun.items[i]], court = P.courts?.[e.commun.items[i]] ?? nom.replace(/^(le |la |les |l')/, ""); return [im[0] === "*" ? petit(Decor.place(0, 48, .68, Decor.objet({ c: im.slice(1) }, "cristal"))) : el("img", { src: `photos/${im}.png`, alt: "", width: 44, height: 44 }), el("span", {}, court)]; };
    const places = el("div", { class: "touches", style: `--c:${n}` }), reste = el("div", { class: "touches", style: "--c:2" }), ok = bouton("Valider les places", () => coup(v), "fort");
    const maj = () => {
      places.replaceChildren(...v.map((i, k) => el("button", { type: "button", class: "touche case", "aria-label": `Place ${k + 1}`, "aria-pressed": String(k === (saisie.k ?? v.indexOf(null))), onclick() { if (v[k] != null) v[k] = null; saisie.k = k; maj(); } }, el("small", {}, k + 1), i == null ? "" : vignette(i))));
      reste.replaceChildren(...e.commun.items.map((_, i) => i).filter(i => !v.includes(i)).map(i => el("button", { type: "button", class: "touche objet", onclick() { const k = saisie.k != null && v[saisie.k] == null ? saisie.k : v.indexOf(null); v[k] = i; saisie.k = null; maj(); } }, vignette(i))));
      ok.disabled = v.includes(null);
    };
    maj(); return [el("h3", {}, "À toi de placer tout le monde"), places, reste, ok];
  },
  coffre() {
    saisie.v ??= [0, 1, 2, 3].map(() => [null, 0]); saisie.i ??= 0; const v = saisie.v;
    const cases = el("div", { class: "crans" }), num = el("b"), aiguille = el("div", { class: "molette", role: "slider", tabindex: 0, "aria-label": "Molette", "aria-valuemin": 0, "aria-valuemax": 19 }), sens = el("div", { class: "touches", style: "--c:2" }), ok = bouton("Valider la combinaison", () => coup(v), "fort");
    aiguille.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${Decor.defs()}<circle r="98" fill="url(#d-acier)"/>${Array.from({ length: 20 }, (_, i) => `<g transform="rotate(${i * 18})"><path d="M0-94V-${i % 5 ? 86 : 80}" stroke="#fff" stroke-width="${i % 5 ? 2 : 4}"/>${i % 5 ? "" : `<text y="-64" text-anchor="middle" fill="#fff" font-size="15" font-weight="600">${i}</text>`}</g>`).join("")}<g class="tourne"><circle r="50" fill="url(#d-or)"/><path d="M0-58L10-38H-10Z" fill="#ffc23d"/></g><circle r="32" fill="#1b1b30"/></svg>`; aiguille.append(num);
    const regler = n => { v[saisie.i][1] = (n + 20) % 20; maj(); };
    const maj = () => {
      const [d, n] = v[saisie.i]; num.textContent = n; aiguille.setAttribute("aria-valuenow", n); aiguille.querySelector(".tourne").style.transform = `rotate(${n * 18}deg)`;
      cases.replaceChildren(...v.map(([a, b], i) => el("button", { type: "button", "aria-label": `Médaillon ${i + 1}`, "aria-pressed": String(i === saisie.i), onclick() { saisie.i = i; maj(); } }, el("small", {}, i + 1), a ? fleche(a === "D" ? "droite" : "gauche") : "", el("b", {}, a ? b : "…"))));
      sens.replaceChildren(...[["G", "gauche"], ["D", "droite"]].map(([k, t]) => el("button", { type: "button", class: "touche dir", "aria-pressed": String(d === k), onclick() { v[saisie.i][0] = k; maj(); } }, fleche(t), t)));
      ok.disabled = v.some(x => !x[0]); ok.textContent = ok.disabled ? "Règle les 4 médaillons" : "Valider la combinaison";
    };
    const viser = ev => { const r = aiguille.getBoundingClientRect(); regler(Math.round((Math.atan2(ev.clientX - r.left - r.width / 2, r.top + r.height / 2 - ev.clientY) / Math.PI * 180 + 360) / 18) % 20); };
    aiguille.onpointerdown = ev => { aiguille.setPointerCapture(ev.pointerId); viser(ev); }; aiguille.onpointermove = ev => { if (aiguille.hasPointerCapture(ev.pointerId)) viser(ev); };
    aiguille.onkeydown = ev => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key]; if (d) { ev.preventDefault(); regler(v[saisie.i][1] + d); } };
    // Le téléphone à plat tourne comme une vraie molette, un cran tous les 12 degrés.
    const tourner = window.DeviceOrientationEvent && "ontouchstart" in window && el("button", { type: "button", class: "btn lien", "aria-pressed": "false", onclick(ev) {
      const b = ev.currentTarget; if (Mouvement.surAngle) { Mouvement.surAngle = null; b.textContent = "Tourner avec le téléphone"; return; }
      Mouvement.demander().then(oui => { if (!oui) return signaler("Ton téléphone n'autorise pas les mouvements."); b.textContent = "Arrêter de tourner"; let avant = null, reste = 0; signaler("Pose le téléphone à plat et tourne-le comme une molette.");
        Mouvement.surAngle = x => { if (!aiguille.isConnected) { Mouvement.surAngle = null; return; } if (avant != null) { let d = avant - x; if (d > 180) d -= 360; if (d < -180) d += 360; reste += d; const k = Math.trunc(reste / 12); if (k) { reste -= k * 12; regler(v[saisie.i][1] + k); navigator.vibrate?.(8); } } avant = x; }; }); } }, "Tourner avec le téléphone");
    maj(); const pas = (t, d, nom) => el("button", { type: "button", class: "touche grande", "aria-label": nom, onclick: () => regler(v[saisie.i][1] + d) }, t);
    return [el("h3", {}, "À toi de régler la combinaison"), cases, sens, el("div", { class: "reglage" }, pas("−", -1, "Un de moins"), aiguille, pas("+", 1, "Un de plus")), tourner, ok];
  },
};

/* ---- Fin */
function fin(e) {
  Sons.commun(e.gagne ? "piece" : "alerte", { volume: .6 }); Sons.fin(e.id, e.gagne);
  const traitre = e.traitre === s.moi, gagne = traitre ? !e.gagne : e.gagne; document.body.classList.remove("urgence");
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; if (!s.essai && e.etoiles > (memo.etoiles[e.univers] ?? 0)) memo.etoiles[e.univers] = e.etoiles;
    if (!s.essai && s.estHote && e.campagne != null && e.campagne === memo.camp.n) { memo.camp.materiel = []; if (e.gagne) { memo.camp.butin += e.somme; memo.camp.n++; } } if (e.somme > memo.record && !s.essai) { memo.nouveau = memo.record ? e.id : ""; memo.record = e.somme; } garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, gagne, { butin: e.somme }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const n = e.temps.length;
  montrer(e.gagne ? "Gagné" : "Raté", dessin(Decor.porte(e.gagne, !e.gagne, e), "porte"),
    el("div", { class: "centre" }, el("h2", {}, e.gagne ? U().gagne : U().perdu), e.gagne && etoiles(e.etoiles, "grandes"),
      e.gagne ? el("p", { class: "somme" }, Decor.argent(e.somme, U().monnaie)) : el("p", {}, n ? `Vous avez passé ${n} étape${n > 1 ? "s" : ""} sur ${e.etapes.length}.` : "Vous n'avez passé aucune étape."),
      e.gagne && el("p", {}, `Vous repartez avec ${e.butin}.`), e.gagne && el("p", { class: "doux" }, memo.nouveau === e.id ? "C'est ton nouveau record." : `Il restait ${Decor.minutes(e.reste)} au chrono.`)),
    el("ul", { class: "liste chronos" }, e.etapes.map((t, i) => el("li", { class: i < n ? "" : "ratee" }, el("b", {}, U().etapes[t][0]), el("span", {}, i >= n ? "Pas atteinte" : e.temps[i] == null ? "Passée" : Decor.minutes(e.temps[i]))))),
    el("p", { class: "doux centre" }, `${e.fautes} erreur${e.fautes > 1 ? "s" : ""}, ${e.aides} coup${e.aides > 1 ? "s" : ""} de main`),
    e.traitre && el("p", { class: "role traitre" }, traitre ? e.gagne ? "Tu étais le traître, et l'équipe a réussi quand même." : "Tu étais le traître. Mission accomplie." : [el("b", {}, fiche(e.traitre).pseudo), e.gagne ? " était le traître." : " était le traître et gagne la partie."]),
    e.campagne != null && el("p", { class: "role" }, e.gagne ? e.campagne + 1 < SUITE.length ? `Campagne : ${e.campagne + 1} casse${e.campagne ? "s" : ""} sur ${SUITE.length}. Prochaine cible : ${UNIVERS[SUITE[e.campagne + 1]].nom}.` : "Campagne terminée, les neuf casses sont réussis !" : "Campagne : ce casse est à retenter. Le butin déjà gagné reste."),
    bilan, el("div", { class: "bas" }, s.estHote ? bouton(e.campagne != null && e.gagne ? "Continuer la campagne" : "Refaire un braquage", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`)));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
