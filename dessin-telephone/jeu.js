// Les écrans de « Dessin téléphoné » sur le téléphone. Règles : moteur.js, dessins : trace.js et ../dessin/toile.js.
{
const JEU = "Dessin téléphoné", MIN = 3, MAX = 12, CLE = "longduzeub.dessin-telephone", OBJET = "../commun/objets/dessin-telephone.png";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), page = document.querySelector("main.page");
const calme = () => matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.classList.contains("calme");

/* ---------- Mémoire du téléphone ---------- */
let memo = { manches: 1, rythme: "normal", vues: [], comptee: "", rendu: "", brouillon: null, vote: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, voix = n => `${n} voix`;
const deNom = n => /^[aeiouyhàâäéèêëîïôöûüœ]/i.test(n) ? "d'" + n : "de " + n;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const svg = d => { const t = document.createElement("span"); t.className = "icone"; t.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`; return t; };
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
let arrets = []; // les dessins en train de se refaire et les tailles surveillées, à lâcher quand l'écran change
function montrer(nom, classe, ...contenu) { arrets.forEach(f => f()); arrets = []; titre.textContent = nom; page.classList.toggle("dessine", classe === "dessine"); scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, "", Accueil.creer({ teinte: "#8a3565", photo: "../commun/photos/dessin-telephone.jpg", nom: JEU, phrase: "Une phrase, un dessin, et le message se perd en route.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton()], liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles(["Chacun écrit une phrase bien bizarre dans son carnet.", "Les carnets changent de main : tu dessines la phrase que tu reçois.", "Le suivant ne voit que ton dessin. Il écrit ce qu'il croit voir, et un autre redessine.",
    "À la fin, on ouvre les carnets un par un et on découvre le massacre.", "Chacun vote pour le dessin le plus drôle : un point par voix."].map(texte => ({ image: OBJET, texte }))), bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const NOMS_RYTHME = [["vite", "Rapide", "50 s par dessin"], ["normal", "Normal", "80 s par dessin"], ["libre", "Libre", "Sans chrono"]];
function options(zone, salon) {
  if (salon) { // appelé chez tout le monde : la liaison avec la TV se prépare tout de suite
    const tele = el("p", { class: "tele" }), choix = el("div"); zone.replaceChildren(tele, choix); zone.classList.add("options");
    Tele.lier(salon).quand("tv", ({ lien }) => tele.replaceChildren(...(lien === "absente" ? ["Une TV ? Ouvre ", el("b", {}, Salon.adresseTV), " et entre le code ", el("b", {}, salon.code), " : les carnets s'ouvriront en grand. Sinon, tout se joue sur les téléphones."] : [el("b", {}, "La TV est prête.")])));
    zone = choix;
  }
  zone.classList.add("options");
  const regler = v => { Object.assign(memo, v); garder(); options(zone); };
  zone.replaceChildren(el("h2", {}, "Rythme"), Aides.formules(NOMS_RYTHME.map(([rythme, nom, detail]) => ({ nom, detail, valeurs: { rythme } })), memo, regler),
    el("h2", {}, "Nombre de manches"), el("div", { class: "puces" }, [1, 2, 3].map(n => el("button", { type: "button", class: "puce", "aria-pressed": String(memo.manches === n), onclick: () => regler({ manches: n }) }, String(n)))));
}

/* ---------- Partie ---------- */
let s = null, L = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, zoneBas = null, horloge = 0, chrono = null, rendre = null;
const E = () => L?.etat, heure = () => E()?.pause || L.maintenant(), fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const presents = () => s.joueurs.map(j => j.id), joue = (e, id = s.moi) => e.gens.some(j => j.id === id);
const cleEtape = e => [e.id, e.manche, e.etape].join("."), reste = e => Math.max(0, Math.ceil((e.finA - heure()) / 1000));

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "dessin-telephone", titre: JEU, min: MIN, max: MAX, reglages: options, tv: true }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); preparer(); L.quand("message", recevoir); L.quand("etat", suivre);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("prive", suivre); s.ecouter("canaux", () => { if (E()?.phase === "vote" || E()?.phase === "fin") suivre(); });
  s.ecouter("hote", () => { arbitre = null; suivre(); pied(); }); s.ecouter("joueurs", () => { suivre(); pied(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  clearInterval(horloge); horloge = setInterval(tic, 250); eveil();
}
function vider() { cle = ""; bilan = null; arbitre = null; zoneBas = null; rendre = chrono = null; Aides.pause(); if (fenetre.open) fenetre.close(); }
function quitterEcran() { vider(); clearInterval(horloge); veille?.release?.().catch(() => {}); veille = null; accueil(); }
function preparer() { vider(); montrer(JEU, "", el("div", { class: "vide" }, el("img", { class: "objet", src: OBJET, alt: "" }), el("p", {}, "On distribue les carnets…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); const e = E(), encours = s.estHote && s.phase === "jeu" && e?.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, encours && e.finA && !e.pause && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => changer(x => x.pause || !x.finA ? false : void (x.pause = L.maintenant())) },
    encours && { texte: "Terminer la partie", detail: "On passe tout de suite au classement.", action: () => changer(x => { delete x.pause; Moteur.finir(x); }), sur: true },
    { texte: "Quitter", detail: "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie.", action: () => { const p = s; s = null; p.quitter(); quitterEcran(); }, sur: true }]);
};

/* ---- Côté hôte. Chaque carnet a son canal, fermé à tous pendant l'écriture, ouvert à tous après la lecture. */
function secret() {
  const e = E(); if (!s?.estHote || !e?.id) return null; if (arbitre?.id === e.id) return arbitre;
  const carnets = Object.fromEntries(Object.entries(s.canaux).filter(([, x]) => x?.id === e.id && x.pages)), v = s.canaux.votes;
  if (e.ordre.some((_, c) => !carnets[Moteur.cle(e, c)])) return null; // un nouvel hôte ne les a pas encore tous reçus
  return arbitre = structuredClone({ id: e.id, carnets, votes: v?.id === e.id && v.manche === e.manche ? v.votes : {} });
}
const dormir = ms => new Promise(ok => setTimeout(ok, ms));
function publier(e, a, avant) {
  const canaux = {}, prives = {}, neuve = !avant || avant.manche !== e.manche, tous = e.gens.map(j => j.id), ferme = e.phase === "etape" || e.phase === "montre";
  for (const [k, x] of Object.entries(a.carnets)) if (x.manche === e.manche && (neuve || JSON.stringify(x) !== a.ecrits?.[k])) canaux[k] = { membres: ferme ? [] : tous, data: x };
  if (!ferme && ["etape", "montre"].includes(avant?.phase)) for (const [k, x] of Object.entries(a.carnets)) if (x.manche === e.manche) canaux[k] = { membres: tous, data: x };
  if (e.phase === "vote" || neuve) canaux.votes = { membres: [], data: { id: e.id, manche: e.manche, votes: a.votes } };
  if (e.phase === "etape" && (neuve || avant.etape !== e.etape)) for (const j of e.gens) prives[j.id] = Moteur.fiche(e, a, j.id);
  a.ecrits = Object.fromEntries(Object.entries(a.carnets).map(([k, x]) => [k, JSON.stringify(x)]));
  return L.ecrire(e, { canaux, prives }).catch(rate);
}
function demarrer() { const p = Moteur.creer({ gens: s.joueurs, manches: memo.manches, rythme: memo.rythme, maintenant: L.maintenant() }); arbitre = p.a; publier(p.etat, p.a, null); }
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await dormir(150);
  const a = secret(); if (!a) return; const avant = E(), e = structuredClone(avant); if (agir(e, a) !== false) return publier(e, a, avant);
}
function recevoir({ de, type, data }) {
  data ??= {};
  if (type === "page") return changer((e, a) => { if (Moteur.rendre(e, a, de, data) === false) return false; if (Moteur.complet(e, presents())) Moteur.avancer(e, a, heure()); });
  if (type === "tourner") return changer((e, a) => Moteur.peutTourner(e, de, s.hote) && Moteur.tourner(e, a, data, heure()));
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data)) return false; if (Moteur.complet(e, presents())) Moteur.clore(e, a); });
}
let occupe = false;
function surveiller(e) {
  if (e.pause || occupe || !s.joueurs.some(j => j.moi) || !secret()) return;
  const passe = x => x.phase === "etape" && (Moteur.complet(x, presents()) || x.finA && heure() > x.finA + 3500), vote = x => x.phase === "vote" && Moteur.complet(x, presents());
  if (passe(e) || vote(e)) { occupe = true; changer((x, a) => passe(x) ? Moteur.avancer(x, a, heure()) : vote(x) ? Moteur.clore(x, a) : false).finally(() => occupe = false); }
}
const forcer = e => ev => { ev.currentTarget.disabled = true; changer((x, a) => x.phase !== e.phase || x.manche !== e.manche || x.etape !== e.etape ? false : x.phase === "etape" ? Moteur.avancer(x, a, heure()) : x.phase === "vote" ? Moteur.clore(x, a) : x.phase === "resultat" ? void Moteur.commencer(x, a, heure()) : false); };
const reprendre = () => changer(e => { if (!e.pause) return false; if (e.finA) e.finA += L.maintenant() - e.pause; delete e.pause; });

/* ---- Suivi */
function tic() {
  const e = E(); if (!s || s.phase !== "jeu" || !e?.phase) return;
  chrono?.(e);
  if (e.phase === "etape" && e.finA && !e.pause && rendre && heure() >= e.finA) rendre(true);
  if (s.estHote) surveiller(e);
}
const mesCarnets = e => Object.fromEntries(Object.entries(s.canaux).filter(([, x]) => x?.id === e.id && x.pages));
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E(); if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  Aides.pause({ oui: e.pause, hote: s.estHote, reprendre });
  const p = s.prive, prete = p?.id === e.id && p.manche === e.manche && p.etape === e.etape, fait = e.phase === "etape" && (e.faits.includes(s.moi) || memo.rendu === cleEtape(e));
  const c = [e.id, e.manche, e.phase, e.phase === "etape" ? [e.etape, fait, prete] : e.phase === "montre" ? e.carnet : e.phase === "vote" || e.phase === "fin" ? Object.keys(mesCarnets(e)).length : ""].join("|");
  if (c === cle) { if (e.phase === "montre") tournerPage(e); return pied(); }
  const nouveau = !cle.startsWith([e.id, e.manche, e.phase, e.phase === "etape" ? e.etape : ""].join("|")); cle = c; rendre = chrono = null; if (fenetre.open && e.phase !== "fin") fenetre.close();
  if (e.phase === "etape") {
    if (nouveau) Sons.commun("papier");
    if (!joue(e)) return patienter(e, "Tu joueras à la prochaine partie.");
    if (fait) return patienter(e); if (!prete) return patienter(e, "Ton carnet arrive…");
    return { phrase: ecrire, dessin: dessiner, devine: ecrire }[Moteur.genre(e.etape)](e, p);
  }
  if (e.phase === "montre") return lire(e);
  if (e.phase === "vote") { if (nouveau) Sons.commun("cloche"); return voter(e); }
  resultat(e, nouveau);
}
const entete = e => e.manches > 1 ? `Manche ${e.manche} sur ${e.manches}` : e.phase === "etape" ? `Étape ${e.etape + 1} sur ${e.etapes}` : JEU;
function envoyer(e, v) {
  rendre = null; memo.rendu = cleEtape(e); garder(); Sons.jouer("envoye"); suivre();
  s.agir("page", { manche: e.manche, etape: e.etape, v }).then(() => { memo.brouillon = null; garder(); }, x => { memo.rendu = ""; garder(); rate(x); suivre(); });
}
const brouillon = e => memo.brouillon?.cle === cleEtape(e) ? memo.brouillon.v : null;
const noter = (e, v) => { memo.brouillon = { cle: cleEtape(e), v }; garder(); };
function temps(e) {
  if (!e.finA) return null; const t = el("span", { class: "temps", role: "timer" });
  chrono = x => { const n = reste(x); t.textContent = n; t.classList.toggle("vite", n <= 10); if (!x.pause) Sons.decompte(cleEtape(x), n); }; chrono(e); return t;
}

/* ---- Écrire : la première phrase, ou ce qu'on croit voir */
function idee() { const l = PHRASES.filter(p => !memo.vues.includes(p)), p = (l.length ? l : PHRASES)[Moteur.hasard(l.length || PHRASES.length)]; memo.vues = [...memo.vues, p].slice(-90); garder(); return p; }
function ecrire(e, p) {
  const devine = e.etape > 0, champ = el("textarea", { class: "champ", id: "phrase", maxlength: Moteur.LONG, rows: 2, placeholder: devine ? "Je vois…" : "Un chat qui…", "aria-label": devine ? "Ce que tu vois" : "Ta phrase", enterkeyhint: "send", autocomplete: "off" }, brouillon(e) ?? "");
  const go = bouton("Envoyer", () => rendre?.(), "fort"), voir = () => { go.disabled = !Moteur.propre(champ.value); };
  champ.oninput = () => { noter(e, champ.value); voir(); }; champ.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); rendre?.(); } };
  const souffler = !devine && bouton("Souffle-moi une idée", () => { champ.value = idee(); noter(e, champ.value); voir(); }, "lien");
  zoneBas = null;
  montrer(entete(e), "", el("div", { class: "consigne" }, el("h2", {}, devine ? "Qu'est-ce que c'est ?" : "Écris une phrase à dessiner"), temps(e)),
    devine && papier(p.v, { vide: "La feuille est blanche. Invente !" }), !devine && el("p", { class: "doux" }, "Plus c'est bizarre, mieux c'est. Une seule scène, facile à imaginer."),
    champ, el("div", { class: "envoi" }, go, souffler));
  voir();
  rendre = force => { const v = Moteur.propre(champ.value) || (force && !devine ? idee() : ""); if (v || force) envoyer(e, v); };
}
// Une feuille avec un dessin dessus. duree : le dessin se refait tout seul en ce temps.
function papier(v, { duree = 0, vide = "Feuille blanche", taille = 720 } = {}) {
  const c = el("canvas", { role: "img", "aria-label": v ? "Dessin" : vide }), z = el("div", { class: "papier" }, c); c.width = taille; c.height = taille * Toile.H / Toile.L;
  const f = Toile.creer(c); if (!v) z.append(el("p", {}, vide)); else if (duree && !calme()) queueMicrotask(() => arrets.push(Trace.rejouer(f, Trace.decoder(v), duree))); else f.remplacer(Trace.decoder(v));
  return z;
}

/* ---- Dessiner */
const NOMS = ["Noir", "Gomme", "Rouge", "Orange", "Jaune", "Vert", "Bleu", "Violet", "Rose", "Marron"];
let outil = { c: 0, e: 1 };
function dessiner(e, p) {
  const zone = el("div", { class: "papier" }), toile = el("canvas", { "aria-label": "Feuille de dessin" }), f = Toile.creer(toile), jauge = el("i"), encre = el("div", { class: "encre", role: "img", "aria-label": "Encre restante", hidden: true }, jauge), go = bouton("J'ai fini", () => rendre?.(), "fort");
  zone.append(toile); f.remplacer(Trace.decoder(brouillon(e) ?? "")); let poids = 0, tenu = null, x0, y0, coin, son = 0;
  const peser = () => { poids = Trace.coder(f.traits).length; voir(); }, voir = () => { const r = Math.max(0, 1 - poids / Trace.MAX); encre.hidden = r > .4; jauge.style.width = r * 100 + "%"; go.disabled = !f.traits.length; };
  const ranger = () => { noter(e, Trace.coder(f.traits)); peser(); };
  montrer(entete(e), "dessine", el("div", { class: "consigne" }, el("div", {}, el("span", { class: "petit" }, (p.soi ? "Dessine ta phrase" : "Dessine") + ", sans lettres ni chiffres"), el("h2", { class: "sujet" }, p.v)), temps(e)), zone, encre, outils({ annuler() { if (tenu === null && f.traits.length) { f.ordre([2]); ranger(); } }, effacer() { if (tenu === null && f.traits.length) { f.ordre([3]); ranger(); } } }), go);
  zoneBas = null; peser();
  const taille = () => { const r = zone.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (r.width) f.taille(Math.round(r.width * d), Math.round(r.height * d)); }; taille(); const o = new ResizeObserver(taille); o.observe(zone); arrets.push(() => o.disconnect());
  const point = ev => [[ev.clientX - coin.left, coin.width, Toile.L], [ev.clientY - coin.top, coin.height, Toile.H]].map(([v, l, m]) => Math.round(Math.min(1, Math.max(0, v / l)) * m / Trace.PAS) * Trace.PAS);
  toile.addEventListener("touchstart", ev => ev.preventDefault(), { passive: false });
  toile.onpointerdown = ev => {
    if (tenu !== null || ev.button) return; ev.preventDefault(); if (poids > Trace.MAX - 20) return signaler("Plus d'encre ! Annule un trait pour en retrouver.");
    tenu = ev.pointerId; try { toile.setPointerCapture(tenu); } catch {} coin = toile.getBoundingClientRect(); [x0, y0] = point(ev); f.ordre([0, outil.c, outil.e, x0, y0]); poids += 7; voir();
    if (Date.now() - son > 1500) { son = Date.now(); Sons.jouer("crayon", { volume: .35 }); }
  };
  toile.onpointermove = ev => {
    if (ev.pointerId !== tenu) return; const l = ev.getCoalescedEvents?.() ?? [], r = [1], ecart = Math.max(14, Toile.TAILLES[outil.e] / 2.6);
    for (const q of l.length ? l : [ev]) { const [x, y] = point(q), d = Math.hypot(x - x0, y - y0); if (d >= ecart && poids < Trace.MAX - 20) { r.push(x, y); poids += 2 * Math.ceil(d / 124); x0 = x; y0 = y; } }
    if (r.length > 1) { f.ordre(r); voir(); }
  };
  toile.onpointerup = toile.onpointercancel = ev => { if (ev.pointerId !== tenu) return; tenu = null; f.ordre([4]); ranger(); };
  rendre = force => { if (f.traits.length || force) envoyer(e, Trace.coder(f.traits)); };
}
function outils({ annuler, effacer }) {
  const zone = el("div", { class: "outils" });
  const refaire = () => zone.replaceChildren(
    el("div", { class: "couleurs" }, [0, 2, 3, 4, 5, 6, 7, 8, 9, 1].map(c => { const b = el("button", { type: "button", "aria-label": NOMS[c], "aria-pressed": String(outil.c === c), style: "background:" + Toile.COULEURS[c], onclick() { if (c === 1 !== (outil.c === 1)) outil.e = c === 1 ? 2 : 1; outil.c = c; refaire(); } });
      if (c === 1) b.append(svg('<path d="M9 20 3.500 14.500a2 2 0 0 1 0-2.800L12 3.200a2 2 0 0 1 2.800 0l5.700 5.700a2 2 0 0 1 0 2.800L12.200 20ZM7.700 7.600l8.500 8.500M9 20h11"/>')); return b; })),
    el("div", { class: "gestes" }, ["Trait fin", "Trait moyen", "Gros trait"].map((n, i) => el("button", { type: "button", "aria-label": n, "aria-pressed": String(outil.e === i), onclick() { outil.e = i; refaire(); } }, el("i", { style: `width:${[7, 14, 26][i]}px;height:${[7, 14, 26][i]}px` }))),
      el("button", { type: "button", "aria-label": "Annuler le dernier trait", onclick: annuler }, svg('<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>')), el("button", { type: "button", "aria-label": "Tout effacer", onclick: effacer }, svg('<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>'))));
  refaire(); return zone;
}

/* ---- Attendre les autres */
let rangee = null;
function patienter(e, mot) {
  rangee = el("div", { class: "rangee" }, e.gens.map(j => el("div", { "data-id": j.id }, avatar(j.id), el("small", {}, j.id === s.moi ? "Toi" : fiche(j.id).pseudo)))); zoneBas = el("div", { class: "bas" });
  montrer(entete(e), "", el("div", { class: "vide" }, el("img", { class: "objet", src: OBJET, alt: "" }), el("h2", {}, mot ?? "C'est envoyé !"), rangee, temps(e)), zoneBas); pied();
}
const manquants = e => e.gens.filter(j => !e.faits.includes(j.id) && presents().includes(j.id) && !(j.id === s.moi && (e.phase === "vote" ? monVote(e) : memo.rendu === cleEtape(e))));
const attente = l => !l.length ? "Tout le monde a fini !" : l.length > 3 ? `Il manque encore ${l.length} joueurs.` : `On attend ${liste(l.map(j => j.id === s.moi ? "toi" : fiche(j.id).pseudo))}.`;
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return;
  if (e.phase === "etape") {
    const l = manquants(e); for (const d of rangee.children) d.classList.toggle("fait", !l.some(j => j.id === d.dataset.id));
    return zoneBas.replaceChildren(el("p", { role: "status" }, attente(l)), ...(s.estHote && e.faits.length ? [bouton("Continuer sans attendre", forcer(e), "lien")] : []));
  }
  if (e.phase === "montre") return piedLecture(e);
  if (e.phase === "vote") return piedVote(e);
  if (e.phase === "resultat") return zoneBas.replaceChildren(s.estHote ? bouton("Manche suivante", forcer(e), "fort") : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

/* ---- La lecture d'un carnet, page après page */
let pages = null;
const qui = id => id === s?.moi ? "Tu" : fiche(id).pseudo;
function legende(p, k) {
  const a = id => qui(id) + (id === s?.moi ? " as " : " a ");
  if (p.vide) return p.t === "dessin" ? a(p.de) + "laissé la feuille blanche" : `${id_(p.de)} rien écrit, l'app a mis`;
  return a(p.de) + (p.t === "dessin" ? "dessiné" : k ? "cru voir" : "écrit");
}
const id_ = id => id === s?.moi ? "Tu n'as" : fiche(id).pseudo + " n'a";
const vuePage = (p, k, duree = 0, i = 0) => el("section", { class: "feuillet " + p.t + (i ? " entre" : "") }, el("div", { class: "qui" }, avatar(p.de, "mini"), el("span", {}, legende(p, k))), p.t === "dessin" ? papier(p.v, { duree }) : el("p", { class: "phrase" }, p.v));
function lire(e) {
  pages = el("div", { class: "carnet" }); zoneBas = el("div", { class: "bas" }); const de = e.ordre[e.carnet];
  montrer(`Carnet ${e.carnet + 1} sur ${e.ordre.length}`, "", el("h2", { class: "centre" }, de === s.moi ? "Ton carnet" : `Le carnet ${deNom(fiche(de).pseudo)}`), pages, zoneBas);
  tournerPage(e); pied();
}
function tournerPage(e) {
  const avant = pages.children.length; if (avant >= e.pages.length) return;
  e.pages.slice(avant).forEach((p, i, l) => pages.append(vuePage(p, avant + i, i === l.length - 1 ? 1600 : 0, 1)));
  const p = e.pages.at(-1); Sons.commun(p.t === "dessin" ? "crayon" : avant ? "revele" : "papier");
  if (e.pages.length === e.etapes && Moteur.intact(e.pages)) { pages.append(el("p", { class: "intact" }, "Incroyable, la phrase a survécu !")); Sons.commun("applaudir", { volume: .5, dans: .3 }); }
  if (avant) requestAnimationFrame(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: calme() ? "auto" : "smooth" }));
}
function piedLecture(e) {
  const c = [e.carnet, e.page, s.estHote].join(); if (zoneBas.dataset.c === c) return; zoneBas.dataset.c = c;
  if (!Moteur.peutTourner(e, s.moi, s.hote)) return zoneBas.replaceChildren(el("p", {}, `${fiche(e.ordre[e.carnet]).pseudo} tourne les pages.`));
  const fini = e.page + 1 >= e.etapes, b = bouton(!fini ? e.pages.at(-1).t === "mot" ? "Voir le dessin" : "Et ensuite ?" : e.carnet + 1 < e.ordre.length ? "Carnet suivant" : "Passer au vote", () => { b.disabled = true; s.agir("tourner", { manche: e.manche, carnet: e.carnet, page: e.page }).catch(x => { b.disabled = false; rate(x); }); }, "fort");
  zoneBas.replaceChildren(b);
}

/* ---- Le vote */
const monVote = e => memo.vote?.cle === e.id + e.manche;
let choisi = null, cases = null;
function voter(e) {
  choisi = null; zoneBas = el("div", { class: "bas" });
  cases = el("div", { class: "galerie" }, Moteur.candidats(e, mesCarnets(e)).map(d => { const mien = d.de === s.moi; return el("button", { type: "button", "data-cle": d.cle, class: mien ? "mien" : "", "aria-pressed": "false", "aria-label": `${mien ? "Ton dessin" : "Dessin " + deNom(fiche(d.de).pseudo)} : ${d.phrase}`, onclick() { if (mien) return signaler("Pas de vote pour toi-même !"); if (monVote(e)) return; choisi = d.cle; Sons.jouer("clic"); pied(); } }, papier(d.v, { taille: 360 }), el("b", {}, d.phrase), el("small", {}, mien ? "Ton dessin" : "Par " + fiche(d.de).pseudo)); }));
  montrer("Le vote", "", el("h2", { class: "centre" }, "Quel est le dessin le plus drôle ?"), cases, zoneBas); pied();
}
function piedVote(e) {
  const fait = monVote(e) || e.faits.includes(s.moi) || !joue(e), garde = monVote(e) ? memo.vote.pour : choisi;
  for (const b of cases.children) { b.setAttribute("aria-pressed", String(b.dataset.cle === garde)); b.classList.toggle("fige", fait); }
  zoneBas.replaceChildren(fait ? el("p", { role: "status" }, attente(manquants(e))) : bouton(choisi ? "Voter pour ce dessin" : "Choisis un dessin", () => {
    memo.vote = { cle: e.id + e.manche, pour: choisi }; garder(); Sons.jouer("envoye"); pied(); s.agir("vote", { manche: e.manche, pour: choisi }).catch(x => { memo.vote = null; garder(); rate(x); pied(); });
  }, "fort", { disabled: !choisi }), ...(s.estHote && e.faits.length ? [bouton("Continuer sans attendre", forcer(e), "lien")] : []));
}

/* ---- Les résultats, après chaque manche et à la fin */
function resultat(e, nouveau) {
  const fin = e.phase === "fin", m = e.meilleurs, g = e.gagnants ?? [], auteurs = [...new Set(m.map(d => d.de))];
  if (fin) {
    if (nouveau) Sons.fin(e.id, joue(e) ? g.includes(s.moi) : undefined);
    if (memo.comptee !== e.id && joue(e)) { memo.comptee = e.id; garder(); Compte.terminer(JEU, g.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  } else if (nouveau) Sons.commun("applaudir", { volume: .5 });
  if (nouveau) verserAlbum(e).catch(x => console.warn(x));
  const rang = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]), noms = l => liste(l.map(id => id === s.moi ? "toi" : fiche(id).pseudo));
  const phrase = !m.length ? "Personne n'a voté" : m.length > 1 ? `Dessins préférés, à égalité : ${noms(auteurs)}` : auteurs[0] === s.moi ? "Ton dessin est le préféré" : `Le dessin préféré est ${deNom(noms(auteurs))}`;
  zoneBas = el("div", { class: "bas" });
  montrer(fin ? "Résultat" : entete(e), "", fin && g.length > 0 && el("div", { class: "podium" }, g.slice(0, 3).map(id => avatar(id, "grand"))), fin && el("h2", { class: "centre" }, g.length ? g.length > 1 ? `Égalité : ${noms(g)}` : g[0] === s.moi ? "Tu gagnes la partie" : `${noms(g)} gagne la partie` : "Personne ne gagne cette fois"),
    el(fin ? "p" : "h2", { class: "centre" }, phrase), m.map(d => el("section", { class: "feuillet elu" }, papier(d.v), el("p", { class: "phrase" }, d.phrase), el("small", {}, voix(d.n)))),
    el("ol", { class: "liste final" }, rang.map(j => el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("b", {}, fiche(j.id).pseudo), e.gains[j.id] && !fin ? el("small", {}, "+" + e.gains[j.id]) : null, el("strong", {}, pl(e.points[j.id], "point"))))),
    fin && carnets(e), fin && bilan, zoneBas);
  pied();
}
// L'auteur d'un dessin préféré le met dans l'album de la soirée, qui le donne aux autres.
async function verserAlbum(e) {
  const p = s, l = e.meilleurs.filter(d => d.de === p.moi && d.v); if (p.essai || !l.length) return; const A = await Salon.album();
  for (const d of l) {
    const c = el("canvas"), t = Toile.creer(c), f = el("canvas", { width: 900, height: 750 }), g = f.getContext("2d"); t.taille(900, 750); t.remplacer(Trace.decoder(d.v)); g.fillStyle = "#fff"; g.fillRect(0, 0, 900, 750); g.drawImage(c, 0, 0);
    const b = await new Promise(ok => f.toBlob(ok, "image/jpeg", .7)); if (b) await A.ajouter(p, { id: `t${e.manche}-${d.cle}-${e.id}`.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 48), type: "dessin", texte: d.phrase, par: fiche(d.de).pseudo, image: b });
  }
}
// Tous les carnets de la partie, à relire et à garder en image.
function carnets(e) {
  const l = Object.values(mesCarnets(e)).filter(x => x.pages.length === e.etapes).sort((a, b) => a.manche - b.manche || a.c - b.c); if (!l.length) return null;
  return el("div", { class: "relire" }, el("h2", {}, "Relire les carnets"), el("div", { class: "etagere" }, l.map(x => el("button", { type: "button", onclick: () => relire(x) }, avatar(x.pages[0].de), el("b", {}, x.pages[0].v), el("small", {}, "devenu"), el("b", {}, x.pages.at(-1).v)))));
}
function relire(x) {
  const zone = el("div", { class: "garder" }, el("p", { class: "doux" }, "L'image se prépare…"));
  ouvrir(el("h2", {}, `Le carnet ${deNom(fiche(x.pages[0].de).pseudo)}`), el("div", { class: "carnet" }, x.pages.map((p, k) => vuePage(p, k))), zone, bouton("Fermer", () => fenetre.close()));
  image(x).then(b => { // l'iPhone n'ouvre le partage que juste après un toucher : l'image est donc prête avant
    const f = new File([b], "carnet.jpg", { type: "image/jpeg" }); if (navigator.canShare?.({ files: [f] })) return zone.replaceChildren(bouton("Envoyer l'image", () => navigator.share({ files: [f] }).catch(() => {}), "fort"));
    const u = URL.createObjectURL(b); fenetre.addEventListener("close", () => setTimeout(() => URL.revokeObjectURL(u), 5000), { once: true }); zone.replaceChildren(el("a", { class: "btn fort", href: u, download: "carnet.jpg" }, "Enregistrer l'image"));
  }).catch(() => zone.replaceChildren());
}
async function image(x) {
  try { await document.fonts.load('600 60px "Host Grotesk"'); } catch {}
  const W = 1080, M = 60, D = W - 2 * M, t = document.createElement("canvas"), g = t.getContext("2d"), police = (n, p = 600) => `${p} ${n}px "Host Grotesk",system-ui,sans-serif`;
  const lignes = v => { g.font = police(58); const r = [""]; for (const m of v.split(" ")) { const a = (r.at(-1) + " " + m).trim(); if (r.at(-1) && g.measureText(a).width > D - 80) r.push(m); else r[r.length - 1] = a; } return r; };
  const blocs = x.pages.map((p, k) => ({ p, titre: legende(p, k).replace(/^Tu as/, fiche(p.de).pseudo + " a").replace(/^Tu n'as/, fiche(p.de).pseudo + " n'a"), l: p.t === "mot" ? lignes(p.v) : null })), h = b => 70 + (b.l ? b.l.length * 68 + 60 : D * Toile.H / Toile.L) + 46;
  t.width = W; t.height = M + blocs.reduce((n, b) => n + h(b), 0) + 60; g.fillStyle = "#3a1129"; g.fillRect(0, 0, W, t.height); let y = M;
  for (const b of blocs) {
    g.fillStyle = "#f3bcd8"; g.font = police(36); g.textAlign = "left"; g.fillText(b.titre, M, y + 40, D); let z = y + 70;
    g.fillStyle = b.l ? "#6d2850" : "#fff"; const ht = b.l ? b.l.length * 68 + 60 : D * Toile.H / Toile.L; g.beginPath(); g.roundRect(M, z, D, ht, 36); g.fill();
    if (b.l) { g.fillStyle = "#fff"; g.font = police(58); g.textAlign = "center"; b.l.forEach((m, i) => g.fillText(m, W / 2, z + 82 + i * 68, D - 40)); }
    else { const c = document.createElement("canvas"); c.width = D; c.height = ht; Toile.creer(c).remplacer(Trace.decoder(b.p.v)); g.save(); g.clip(); g.drawImage(c, M, z); g.restore(); }
    y += h(b);
  }
  g.fillStyle = "#f3bcd8"; g.font = police(32, 500); g.textAlign = "center"; g.fillText("Dessin téléphoné, Longduzeub", W / 2, t.height - 36);
  return new Promise((ok, non) => t.toBlob(b => b ? ok(b) : non(), "image/jpeg", .88));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
