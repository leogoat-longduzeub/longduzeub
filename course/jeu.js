// Course de fous, sur les téléphones : le volant, les options, les scores. La course elle-même tourne sur la TV (tv.js).
{
const JEU = "Course de fous", MAX = 8, CLE = "longduzeub.course";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
let memo = { courses: 3, mini: 4, aide: true, folies: true, elan: true, mode: "incliner", sens: 1, regle: false, comptee: "", tours: {} };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
if (![1, 3, 5].includes(memo.courses)) memo.courses = memo.courses === 4 ? 5 : 3; // les anciens choix
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const svg = (html, classe = "") => { const e = el("div", { class: classe }); e.innerHTML = html; return e; };
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, ieme = n => n + (n === 1 ? "er" : "e");
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#6d727b", photo: "../commun/photos/course.jpg", film: { src: "../commun/scenes/course", net: true, bruits: [[.14, "pneus"], [.58, "pneus"], [1.18, "choc"]] }, nom: "Course de fous", phrase: "La course est sur la TV, ton téléphone est le volant.", detail: "De 1 à 8 joueurs et une TV",
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })], liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les objets", action: objets }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image: "../commun/objets/course.png", texte: "Tiens ton téléphone couché et incline-le comme un volant." }, { image: "images/cadeau.png", texte: "Roule sur un cadeau, puis touche l'objet pour l'utiliser." }, { image: "images/turbo.png", texte: "Prends les tremplins et les sentiers pour gagner du temps." }, { image: "images/trophee.png", texte: "Le premier prend 10 points. La dernière course compte double." }]), Accueil.regles([`Ouvre ${Salon.adresseTV} sur la TV, puis entre son code sur les téléphones.`,
    "Tiens ton téléphone à l'horizontale et incline-le comme un volant. Ta voiture accélère toute seule.",
    "Roule sur les cadeaux pour avoir un objet, puis touche-le pour l'utiliser.",
    "Pendant la course, des folies touchent tout le monde : vaches, verglas, voitures géantes.",
    "Un sentier de terre raccourcit le tour, mais on y roule moins vite. En l'air, rien ne peut te toucher.",
    "La voiture transparente refait le meilleur tour du circuit : bats-la pour prendre le record.",
    "Le but : gagner la coupe. Le premier d'une course prend 10 points, le deuxième 8, puis 6, 5, 4, 3, 2 et 1.",
    "Le meilleur tour de la course donne 2 points de plus. La dernière course compte double."]), bouton("Compris", () => fenetre.close(), "fort"));
}
function objets() {
  ouvrir(el("h2", {}, "Les objets"), el("ul", { class: "liste" }, Object.entries(Moteur.OBJETS).map(([id, o]) => el("li", {}, el("img", { src: `images/${id}.png`, alt: "", width: 44, height: 44 }), el("div", {}, el("b", {}, o.nom), el("small", { class: "doux", style: "display:block" }, o.aide))))), bouton("Fermer", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte ---------- */
function options(zone, salon) {
  L = Tele.lier(salon); if (lus !== salon) { lus = salon; lireRecords(); }
  const refaire = () => { garder(); options(zone, salon); };
  const choix = (cle, l) => el("div", { class: "puces" }, l.map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === v), onclick() { memo[cle] = v; refaire(); } }, t)));
  const bascule = (cle, nom, detail) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo[cle]), onclick() { memo[cle] = !memo[cle]; refaire(); } }, el("span", {}, el("b", {}, nom), el("small", {}, detail)), el("i"));
  zone.classList.add("options");
  zone.replaceChildren(el("h2", {}, "Durée de la coupe"), Aides.formules([["Rapide", 1, "1 course, 3 min"], ["Normale", 3, "3 courses, 8 min"], ["Longue", 5, "5 courses, 13 min"]].map(([nom, n, detail]) => ({ nom, detail, valeurs: { courses: n } })), memo, v => { Object.assign(memo, v); refaire(); }),
    el("h2", {}, "Voitures robots"), choix("mini", [[0, "Aucune"], [4, "Pour être 4"], [8, "Pour être 8"]]),
    bascule("aide", "Aide à la conduite", "La voiture se remet dans le sens de la piste."), bascule("folies", "Folies", "Vaches, verglas, voitures géantes."), bascule("elan", "Coup de pouce aux derniers", "Un peu plus de vitesse et de meilleurs objets quand on est loin derrière."));
}

/* ---------- Partie ---------- */
let s = null, L = null, arrets = [], cle = "", toi = null, volant = null, bilan = null, veille = null, entree = false, pret = "", suiteAuto = 0, demande = 0, finVue = "";
const E = () => L?.etat, robot = id => id.startsWith("robot-");
const fiche = id => s?.joueurs.find(j => j.id === id) ?? { pseudo: E()?.noms?.[id]?.p ?? "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille, style: `--c:${Moteur.COULEURS[E()?.noms?.[id]?.c ?? 0]}` }, robot(id) ? el("span", { class: "robot" }, el("img", { src: "images/robot.png", alt: "" })) : Compte.avatar(fiche(id)));

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "course", titre: JEU, min: 1, max: MAX, tv: true, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; pret = ""; L = Tele.lier(s); arrets.forEach(f => f()); preparer();
  arrets = [L.quand("message", message), L.quand("etat", suivre), L.quand("tv", ({ neuve }) => { if (neuve) toi = null; bonjour(); suivre(); }), L.quand("liens", () => suivre()),
    s.ecouter("attente", () => { ranger(); preparer(); }), s.ecouter("lancement", () => { preparer(); if (s.estHote) nouvelle(); }), s.ecouter("hote", () => { if (s?.estHote && !E()?.id) nouvelle(); cle = ""; suivre(); }),
    s.ecouter("fin", raison => { quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); })];
  if (s.estHote && !E()?.id) nouvelle();
  eveil(); suivre();
}
function ranger() { Aides.pause(); essaiVolant?.(); volant?.fermer(); volant = null; if (fenetre.open) fenetre.close(); clearInterval(suiteAuto); }
function preparer() { ranger(); cle = ""; toi = null; bilan = null; montrer(JEU, el("div", { class: "vide" }, el("img", { src: "../commun/objets/course.png", alt: "", width: 110, height: 110 }), el("p", {}, "Les voitures arrivent…"))); }
function quitterEcran() { s = null; arrets.forEach(f => f()); arrets = []; ranger(); cle = ""; veille?.release?.().catch(() => {}); veille = null; accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { eveil(); if (!document.hidden) bonjour(); });
const pauser = oui => L.envoyer("tv", "pause", { oui });
function feuille() {
  const enCourse = E()?.phase === "course" && toi && L.lienTV !== "absente";
  Aides.partie([{ texte: "Les règles", action: regles }, s.estHote && enCourse && { texte: "Mettre en pause", detail: "La course s'arrête pour tout le monde.", action: () => pauser(true) },
    enCourse && memo.mode === "incliner" && inclinaison.vue && { texte: "Régler mon volant", detail: "Plus doux ou plus vif.", action: () => regler() },
    s.estHote && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(x => console.warn(x)) },
    { texte: "Quitter", detail: "Ta voiture finira la course toute seule.", sur: true, action: () => { const p = s; quitterEcran(); p.quitter(); } }]);
}
document.getElementById("retour").onclick = ev => { if (s) { ev.preventDefault(); feuille(); } };
const bonjour = () => { if (s && L && L.lienTV !== "absente") L.envoyer("tv", "bonjour"); };

/* ---- Records du tour : chacun garde les siens avec son compte, le groupe voit les meilleurs */
let records = {}, lus = null;
const mesTours = () => ({ ...memo.tours, ...Compte.moi().stats._course });
async function lireRecords() {
  const r = {}, voir = (tours, p) => { for (const c in Moteur.CIRCUITS) { const t = +tours?.[c]; if (t > 5 && (!r[c] || t < r[c].t)) r[c] = { t, p }; } };
  voir(mesTours(), Compte.moi().pseudo); records = { ...r };
  try { for (const j of await Compte.joueurs()) voir(j.stats?._course, j.pseudo); records = { ...r }; } catch (x) { console.warn(x); }
  const e = E(); if (s?.estHote && e?.phase === "course" && !e.manche && JSON.stringify(e.records) !== JSON.stringify(records)) L.modifier({ records });
}
function garderTour(e) {
  const x = e.arrivee?.find(x => x.id === s.moi), c = e.courses[e.manche], avant = mesTours()[c]; if (s.essai || !x?.mt || avant && avant <= x.mt) return;
  memo.tours = { ...mesTours(), [c]: x.mt }; garder(); Compte.modifier({ stats: { ...Compte.moi().stats, _course: memo.tours } }).catch(() => {});
}

/* ---- Côté hôte */
function nouvelle() {
  const c = Object.keys(Moteur.CIRCUITS); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  L.ecrire({ id: Math.random().toString(36).slice(2, 10), phase: "course", manche: 0, courses: c.slice(0, memo.courses), elan: memo.elan, mini: Math.max(memo.mini, s.essai ? 4 : 0), aide: memo.aide, folies: memo.folies, points: {}, gains: {}, records, noms: Object.fromEntries(s.joueurs.map((j, i) => [j.id, { p: j.pseudo, c: i % 8 }])) });
}
// Le meilleur tour de chaque circuit, point par point, reste sur le téléphone de l'hôte. La TV en fait un fantôme.
const CLE_FANTOMES = "longduzeub.course.fantomes", fantomes = () => { try { return JSON.parse(localStorage.getItem(CLE_FANTOMES)) ?? {}; } catch { return {}; } };
let fantomeDit = "";
function direFantome() { const e = E(), f = s?.estHote && e?.phase === "course" && fantomes()[e.courses[e.manche]]; if (f && toi && fantomeDit !== toi.cle) { fantomeDit = toi.cle; L.envoyer("tv", "fantome", { cle: toi.cle, ...f }); } }
function garderFantome(c, f) { const l = fantomes(); if (!f?.pts || l[c]?.t <= f.t) return; l[c] = f; try { localStorage.setItem(CLE_FANTOMES, JSON.stringify(l)); } catch {} }
function resultat(r) {
  const e = E(); if (!s.estHote || e?.phase !== "course" || r?.cle !== `${e.id}:${e.manche}`) return;
  const points = { ...e.points }, gains = {}, noms = { ...e.noms }, rec = { ...e.records }, c = e.courses[e.manche]; if (!s.essai) garderFantome(c, r.fantome);
  // La dernière course d'une coupe compte double, et le meilleur tour d'un joueur vaut 2 points.
  const fois = e.courses.length > 1 && e.manche + 1 === e.courses.length ? 2 : 1, bon = Math.min(...r.ordre.map(x => x.mt || Infinity)), rapide = r.ordre.find(x => x.mt === bon), record = !!rapide && !(rec[c]?.t <= bon);
  if (record) rec[c] = { t: bon, p: rapide.p };
  const arrivee = r.ordre.map(x => ({ id: x.id, t: x.t, mt: x.mt || 0, ...(x === rapide && { b: 1, r: record ? 1 : 0 }) }));
  r.ordre.forEach((x, i) => { gains[x.id] = (Moteur.POINTS[i] ?? 0) * fois + (x === rapide ? 2 : 0); points[x.id] = (points[x.id] ?? 0) + gains[x.id]; noms[x.id] = { p: x.p, c: x.c }; });
  // À égalité, la dernière course départage.
  const fin = e.manche + 1 >= e.courses.length, premier = Object.keys(points).sort((a, b) => points[b] - points[a] || r.ordre.findIndex(x => x.id === a) - r.ordre.findIndex(x => x.id === b))[0];
  L.modifier({ phase: fin ? "fin" : "entre", points, gains, noms, arrivee, records: rec, gagnants: fin && premier ? [premier] : [] });
}
const suivante = () => { const e = E(); if (s?.estHote && e?.phase === "entre") L.modifier({ phase: "course", manche: e.manche + 1 }); };

/* ---- Messages de la TV */
function message(m) {
  if (m.de !== "tv" || !s) return;
  if (m.type === "toi") { toi = m.data; Aides.pause({ oui: !!toi.pause, hote: s.estHote, reprendre: () => pauser(false) }); direFantome(); suivre(); if (toi?.etape === "pret" && pret === toi.cle) L.envoyer("tv", "pret", { cle: pret }); }
  if (m.type === "resultat") resultat(m.data);
  if (m.type === "chrono") volant?.chrono(m.data);
  if (m.type === "choc") { volant?.choc(m.data); Sons.jouer({ touche: "glisse", foudre: "tonnerre", tournis: "ressort", caisse: "bonus", accel: "elan" }[m.data], { volume: .5 }); }
}

/* ---------- Ce qu'on affiche ---------- */
function suivre() {
  if (!s) return; const e = E();
  if (L.lienTV === "absente") return changer("sans-tv:" + (e?.id ? 1 : 0), sansTV);
  if (!e?.id) return;
  if (e.phase === "course") {
    const n = `${e.id}:${e.manche}`;
    if (!toi || toi.cle !== n) { if (!cle.startsWith("attente")) { changer("attente:" + n, () => { ranger(); montrer(JEU, el("div", { class: "vide" }, el("img", { src: "../commun/objets/course.png", alt: "", width: 110, height: 110 }), el("p", {}, toi === null && e.manche === 0 ? "Regarde la TV, la piste arrive." : "La prochaine piste arrive sur la TV."))); }); clearTimeout(demande); demande = setTimeout(bonjour, 2500); } return; }
    if (toi.etape === "pret" && pret === "") return changer("pret:" + n, avantDepart);
    if (toi.etape === "pret") pret = n;
    if (pret === "") { pret = n; }
    return changer("volant", () => { if (fenetre.open) fenetre.close(); montrer(JEU); volant ??= creerVolant(); }), volant?.montrer(toi);
  }
  if (e.arrivee && e.phase === "entre") garderTour(e);
  if (e.phase === "entre") return changer(`entre:${e.manche}:${s.estHote}`, entre);
  if (e.arrivee) garderTour(e);
  if (e.phase === "fin" && finVue !== e.id) return changer("arrivee:" + e.id, () => { compter(e); arrivee(e); suiteAuto = setInterval(() => { finVue = e.id; suivre(); }, 8500); }); // la TV montre d'abord les temps
  if (e.phase === "fin") return changer(`fin:${s.estHote}`, fin);
}
function changer(c, dessin) { if (cle === c) return; if (c !== "volant") { volant?.fermer(); volant = null; } clearInterval(suiteAuto); cle = c; dessin(); }
function sansTV() {
  montrer("Allume la TV", el("div", { class: "tele" }, el("div", {}, el("small", {}, "1. Dans le navigateur de la TV, ouvre"), el("b", {}, Salon.adresseTV)), el("div", {}, el("small", {}, "2. Entre ce code sur la TV"), el("b", { class: "code" }, s.code))),
    el("p", { class: "doux centre" }, "Un ordinateur branché à la TV marche aussi. La course commence dès que la TV est là."));
}

/* ---- Avant le départ : l'iPhone ne donne l'inclinaison que pendant un appui */
const PRISE = '<svg viewBox="0 0 300 200" aria-hidden="true"><g class="tel"><rect x="40" y="48" width="220" height="104" rx="20" fill="#0f0f20" stroke="#fff" stroke-width="5"/><rect x="54" y="60" width="192" height="80" rx="10" fill="#ff5d4a"/><circle cx="150" cy="100" r="27" fill="none" stroke="#fff" stroke-width="8"/><path d="M125 100H175M150 102V126" stroke="#fff" stroke-width="8"/><path d="M38 78C18 72 14 128 38 124M262 78C282 72 286 128 262 124" fill="none" stroke="#ffd2b0" stroke-width="17" stroke-linecap="round"/></g></svg>';
function avantDepart() {
  const mot = el("p", { class: "doux centre", role: "status" }, "Ta voiture accélère toute seule.");
  const partir = async mode => {
    if (mode === "incliner" && !await inclinaison.demander()) { mot.textContent = "Ton téléphone refuse l'inclinaison. Joue avec les flèches, ou ferme le jeu et rouvre-le pour l'autoriser."; return; }
    if (mode === "incliner" && !memo.regle) { regler(() => { memo.regle = true; partir("incliner"); }); return; }
    memo.mode = mode; garder(); pret = toi?.cle ?? ""; if (!pret) return; L.envoyer("tv", "pret", { cle: pret }); suivre();
  };
  montrer("À vos volants", svg(PRISE, "prise"), el("h2", { class: "centre" }, "Tiens ton téléphone à l'horizontale et incline-le comme un volant"), mot,
    el("div", { class: "bas" }, ...(s.essai ? [bouton("Jouer avec des flèches", () => partir("fleches"), "fort"), bouton("Incliner le téléphone", () => partir("incliner"), "lien")] : [bouton("Prêt", () => partir("incliner"), "fort"), bouton("Jouer avec des flèches", () => partir("fleches"), "lien")])));
}

/* ---- Dix secondes pour essayer son volant et choisir sa sensibilité */
let essaiVolant = null;
function regler(apres) {
  essaiVolant?.(); let enCours = true, reste = 10, avant = 0, x = 0, chemin = 0; const toile = el("canvas", { width: 640, height: 230 }), c = toile.getContext("2d"), auto = Dessin.voiture(Moteur.COULEURS[toi?.c ?? 0], 3, toi?.c ?? 0);
  const chips = el("div", { class: "sensib" }, ["Douce", "Normale", "Vive"].map((t, i) => el("button", { type: "button", onclick() { memo.sens = i; garder(); marquer(); } }, t))), marquer = () => [...chips.children].forEach((b, i) => b.setAttribute("aria-pressed", String(memo.sens === i)));
  const fini = () => { fermer(); apres?.(); }, ok = el("button", { type: "button", class: "btn fort", onclick: fini }, apres ? "Prêt" : "C'est bon"), racine = el("div", { class: "volant essai", style: `--c:${Moteur.COULEURS[toi?.c ?? 0]}` }, el("b", {}, "Reste sur la route en inclinant ton téléphone"), toile, el("div", { class: "rang-essai" }, el("span", {}, "Sensibilité"), chips, ok));
  const fermer = () => { enCours = false; racine.remove(); essaiVolant = null; }; essaiVolant = fermer; marquer(); document.body.append(racine);
  const route = y => Math.sin((chemin + y) / 250) * 130 + Math.sin((chemin + y) / 105) * 26;
  requestAnimationFrame(function image(h) {
    if (!enCours) return; requestAnimationFrame(image); const dt = Math.min(.05, avant ? (h - avant) / 1000 : 0); avant = h; reste -= dt; chemin += dt * 150; x = Math.max(-290, Math.min(290, x + inclinaison.valeur * 420 * dt));
    racine.classList.toggle("debout", innerWidth < innerHeight); racine.classList.toggle("inverse", inclinaison.sens < 0);
    c.clearRect(0, 0, 640, 230); c.lineCap = c.lineJoin = "round"; for (const [l, coul] of [[150, "#ffffff"], [134, "#4d5058"]]) { c.beginPath(); for (let y = -20; y <= 250; y += 10) c.lineTo(320 + route(250 - y), y); c.lineWidth = l; c.strokeStyle = coul; c.stroke(); }
    c.save(); c.translate(320 + x, 180); c.rotate(-Math.PI / 2 + inclinaison.valeur * .5); c.drawImage(auto, -40, -40, 80, 80); c.restore();
    if (apres) { ok.textContent = `Prêt (${Math.max(0, Math.ceil(reste))})`; if (reste <= 0) fini(); }
  });
}

/* ---- L'inclinaison, lue à partir de la direction du haut dans le repère du téléphone */
const inclinaison = {
  valeur: 0, sens: 1, vue: false, active: false,
  async demander() {
    const D = window.DeviceOrientationEvent; if (!D) return false;
    if (D.requestPermission) try { if (await D.requestPermission() !== "granted") return false; } catch { return false; }
    if (!this.active) { this.active = true; addEventListener("deviceorientation", e => this.lire(e)); }
    if (!this.vue) await new Promise(ok => { let n = 0; const h = setInterval(() => { if (this.vue || ++n > 15) { clearInterval(h); ok(); } }, 50); });
    return this.vue;
  },
  lire({ beta, gamma }) {
    if (beta == null || gamma == null) return; this.vue = true;
    const r = Math.PI / 180, x = -Math.cos(beta * r) * Math.sin(gamma * r), y = Math.sin(beta * r);
    if (Math.abs(x) > .3 && Math.abs(x) > Math.abs(y) * .6) this.sens = x > 0 ? 1 : -1;
    const a = Math.atan2(y * this.sens, Math.max(Math.abs(x), .5)), m = Math.max(0, Math.abs(a) - .035) / ([.74, .52, .36][memo.sens] ?? .52);
    this.valeur = Math.sign(a) * Math.min(1, m);
  },
};

/* ---- Le volant */
const ROUE = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="82" fill="none" stroke="#0f0f20" stroke-width="30"/><circle cx="100" cy="100" r="82" fill="none" stroke="#fff" stroke-width="20"/><path d="M22 100H178M100 100V178" stroke="#fff" stroke-width="20"/><circle cx="100" cy="100" r="31" fill="var(--c)" stroke="#fff" stroke-width="9"/><path d="M88 18H112" stroke="var(--c)" stroke-width="20"/></svg>';
const FLECHE = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8"}"/></svg>`;
const EFFETS = { tourne: "Tu pars en vrille !", tournis: "Volant inversé !", mini: "Tu as rétréci !", bouclier: "Bouclier actif" };
function creerVolant() {
  const doigts = { gauche: false, droite: false, frein: false }; let info = null, dernier = 0, avant = null, doux = 0, tourVu = "", minuteur = 0, enCours = true, dessine = "";
  const geste = (classe, ...c) => el("button", { type: "button", class: "geste " + classe }, ...c);
  const tenir = (b, nomDoigt) => { const mettre = v => ev => { ev.preventDefault(); doigts[nomDoigt] = v; b.classList.toggle("appuye", v); if (v) try { b.setPointerCapture(ev.pointerId); } catch {} }; b.onpointerdown = mettre(true); b.onpointerup = b.onpointercancel = b.onlostpointercapture = mettre(false); return b; };
  const place = el("b"), tour = el("span"), roue = svg(ROUE, "roue"), etat = el("div", { class: "etat", role: "status" }), gauche = el("div", { class: "pouce" }), droite = el("div", { class: "pouce" });
  const mode = el("button", { type: "button", onclick: async () => { const v = memo.mode === "incliner" ? "fleches" : "incliner"; if (v === "incliner" && !await inclinaison.demander()) { etat.textContent = "Inclinaison refusée"; return; } memo.mode = v; garder(); disposer(); } });
  const objet = geste("objet"), racine = el("div", { class: "volant" }, gauche, el("div", { class: "milieu" }, el("div", { class: "infos" }, place, tour), roue, etat, el("div", { class: "reglages" }, mode, el("button", { type: "button", onclick: feuille }, "La partie"))), droite);
  objet.onpointerdown = ev => { ev.preventDefault(); objet.classList.add("appuye"); if (info?.objet && info.etape === "course") { L.envoyer("tv", "objet"); navigator.vibrate?.(30); } }; objet.onpointerup = objet.onpointercancel = objet.onpointerleave = () => objet.classList.remove("appuye");
  const bloquer = ev => ev.preventDefault(); racine.addEventListener("touchmove", bloquer, { passive: false }); racine.addEventListener("contextmenu", bloquer);
  function disposer() {
    const f = memo.mode === "fleches", frein = tenir(geste("", el("span", {}, "Frein")), "frein"); doigts.gauche = doigts.droite = doigts.frein = false; mode.textContent = f ? "Incliner" : "Flèches";
    if (!f) frein.append(el("small", {}, "Pour les virages serrés"));
    gauche.className = "pouce" + (f ? " fleches" : ""); droite.className = "pouce" + (f ? " petit" : "");
    if (f) { const g = tenir(geste("", svg(FLECHE(-1))), "gauche"), d = tenir(geste("", svg(FLECHE(1))), "droite"); g.setAttribute("aria-label", "Tourner à gauche"); d.setAttribute("aria-label", "Tourner à droite"); gauche.replaceChildren(g, d); droite.replaceChildren(objet, frein); }
    else { gauche.replaceChildren(frein); droite.replaceChildren(objet); }
  }
  const clavier = ev => { const v = ev.type === "keydown", k = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowDown: "frein" }[ev.key]; if (k) { doigts[k] = v; ev.preventDefault(); } else if (v && !ev.repeat && ev.key === " " && info?.objet) { L.envoyer("tv", "objet"); ev.preventDefault(); } };
  addEventListener("keydown", clavier); addEventListener("keyup", clavier);
  function boucle(h) {
    if (!enCours) return; requestAnimationFrame(boucle);
    const touche = doigts.droite - doigts.gauche, d = touche || (memo.mode === "incliner" ? inclinaison.valeur : 0);
    racine.classList.toggle("debout", innerWidth < innerHeight); racine.classList.toggle("inverse", memo.mode === "incliner" && inclinaison.sens < 0);
    doux += (d - doux) * .35; roue.firstChild.style.transform = `rotate(${(doux * 75).toFixed(1)}deg)`;
    const x = { d: Math.round(d * 100) / 100, f: doigts.frein };
    // 25 envois par seconde quand le volant bouge, 4 sinon. En liaison lente, la TV conduit à notre place.
    if (!L.lent && !document.hidden && h - dernier > 39 && (h - dernier > 250 || !avant || avant.d !== x.d || avant.f !== x.f)) { dernier = h; avant = x; L.vif("tv", "m", x); }
  }
  // Partie d'essai : la TV simulée passe en grand, et le volant se pose dessus.
  const poser = oui => { try { if (s?.essai && parent.essaiPaysage || !oui) { document.documentElement.classList.toggle("sur-tele", oui); parent.essaiPaysage?.(oui); } } catch {} };
  poser(true); disposer(); document.body.append(racine); requestAnimationFrame(boucle);
  return {
    montrer(t) {
      info = t; racine.style.setProperty("--c", Moteur.COULEURS[t.c]);
      place.textContent = t.fini || t.place ? ieme(t.fini || t.place) : ""; tour.textContent = `Tour ${t.tour}/${t.tours}`;
      etat.textContent = t.fini ? "Arrivé ! Regarde la TV" : t.etape === "pret" ? "Prêt. On attend les autres" : t.etape === "compte" ? "Regarde la TV !" : L.lent ? "Liaison lente : ta voiture roule seule, joue tes objets" : EFFETS[t.effet] ?? (tourVu || t.ecart || "");
      if (dessine !== String(t.objet)) { dessine = String(t.objet); const o = Moteur.OBJETS[t.objet]; objet.classList.toggle("plein", !!o); objet.replaceChildren(...(o ? [el("img", { src: `images/${t.objet}.png`, alt: "" }), el("span", {}, o.nom), el("small", {}, o.aide)] : [el("span", {}, "Pas d'objet"), el("small", {}, "Roule sur un cadeau")])); }
    },
    chrono(x) { tourVu = `${x.r ? "Record ! " : ""}Tour en ${Moteur.duree(x.t)} s`; clearTimeout(minuteur); minuteur = setTimeout(() => { tourVu = ""; }, 3000); if (info) this.montrer(info); },
    choc(type) {
      navigator.vibrate?.(type === "touche" ? [120, 60, 160] : type === "caisse" || type === "accel" ? 25 : 140);
      if (type === "accel") return; racine.style.setProperty("--flash", type === "caisse" ? "#fff" : type === "tournis" ? "#5fd0ff" : "#ff3d4f"); racine.classList.remove("eclair"); void racine.offsetWidth; racine.classList.add("eclair");
    },
    fermer() { enCours = false; removeEventListener("keydown", clavier); removeEventListener("keyup", clavier); racine.remove(); poser(false); },
  };
}

/* ---- Scores */
function arrivee(e) {
  montrer("Arrivée", el("h2", { class: "centre" }, "Les temps de la course"), el("ol", { class: "liste scores" }, e.arrivee.map((x, i) => el("li", { class: x.id === s.moi ? "moi" : "" }, avatar(x.id), el("div", {}, el("b", {}, nom(x.id)), el("small", {}, (x.t ? `${Moteur.duree(x.t)} s` : "Pas arrivé") + (x.b ? `, meilleur tour en ${Moteur.duree(x.mt)} s` : ""))), el("strong", {}, `+${e.gains[x.id]}`)))),
    el("div", { class: "bas" }, el("p", {}, "Regarde la TV pour le podium")));
}
const tableau = e => el("ol", { class: "liste scores" }, Object.keys(e.points).sort((a, b) => e.points[b] - e.points[a] || e.arrivee?.findIndex(x => x.id === a) - e.arrivee?.findIndex(x => x.id === b)).map(id => el("li", { class: id === s.moi ? "moi" : "" }, avatar(id), el("div", {}, el("b", {}, nom(id)), el("small", {}, `+${e.gains[id] ?? 0} dans cette course`)), el("strong", {}, pl(e.points[id], "point")))));
function entre() {
  const e = E(), bas = el("div", { class: "bas" }), mot = el("p"); let reste = 24;
  const dire = () => mot.textContent = `Prochaine course dans ${reste} s`;
  if (s.estHote) bas.append(bouton("Course suivante", suivante, "fort")); bas.append(mot); dire();
  suiteAuto = setInterval(() => { if (reste > 0) reste--; dire(); if (!reste) { clearInterval(suiteAuto); suivante(); mot.textContent = "Ça repart…"; } }, 1000);
  montrer("Classement", el("h2", { class: "centre" }, `${pl(e.manche + 1, "course")} sur ${e.courses.length}${e.manche + 2 === e.courses.length ? ", la dernière compte double" : ""}`), tableau(e), bas);
}
function compter(e) {
  const g = e.gagnants ?? []; if (memo.comptee === e.id) return; memo.comptee = e.id; garder();
  if (s.moi in e.points) { Compte.terminer(JEU, g.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
}
function fin() {
  const e = E(), g = e.gagnants ?? []; Sons.fin(e.id, g.includes(s.moi));
  compter(e);
  montrer("Podium", el("div", { class: "elus" }, g.map(id => avatar(id, "geant"))), el("h2", { class: "centre" }, (g[0] === s.moi ? "Tu gagnes" : `${nom(g[0] ?? "")} gagne`) + (e.courses.length > 1 ? " la coupe !" : " !")), tableau(e), bilan,
    el("div", { class: "bas" }, s.estHote ? bouton("Rejouer", async ev => { ev.target.disabled = true; try { await s.rejouer(); } catch (x) { console.warn(x); ev.target.disabled = false; } }, "fort") : el("p", {}, "L'hôte peut relancer une partie.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
