// Les écrans du téléphone de « Dessin en direct ». Règles : moteur.js, feuille : toile.js, lien avec la TV : liaison.js.
{
const NOM = "Dessin en direct", MIN = 3, MAX = 10, CLE = "longduzeub.dessin";
const TEINTES = ["#e5386d", "#2a7bea", "#1f9d55", "#e8740c", "#8a3fd1", "#0f97a8", "#c22f2f", "#5563e8", "#a8751a", "#d13fb0"]; // les mêmes que sur la TV (ecran.js)
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), page = document.querySelector("main.page");
let memo = { tours: 1, duree: 90, niveau: "melange", vus: [], comptee: "", dessins: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const svg = d => { const t = document.createElement("template"); t.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`; return t.content.firstChild; };
const pause = ms => new Promise(ok => setTimeout(ok, ms));
const pts = n => `${n} point${n > 1 ? "s" : ""}`;
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, classe, ...contenu) { titre.textContent = nom; page.className = "page " + classe; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(NOM, "libre", Accueil.creer({ teinte: "#33457f", photo: "../commun/photos/dessin.jpg", film: { src: "../commun/scenes/dessin", bruits: [[.46, "crayon"], [1.0, "pop"], [1.2, "crayon"], [1.72, "pop"]] }, nom: "Dessin en direct", phrase: "Tu dessines ici, tout le monde le voit sur la TV.", detail: `De ${MIN} à ${MAX} joueurs, avec une TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Chacun son tour, un joueur choisit un mot et le dessine sur son téléphone.", "Le dessin apparaît en direct sur la TV. Dès que tu as une idée, buzze et dis ta réponse à voix haute.",
    "Le dessinateur touche Oui ou Non. Si c'est faux, ton buzzer est bloqué 10 secondes.", "Trouver vaut 3 points au début, puis 2, puis 1. Le dessinateur gagne autant que celui qui trouve."]),
    el("p", { class: "doux" }, "Interdit de dessiner des lettres ou des chiffres."), bouton("Compris", () => fenetre.close(), "fort"));
}
function options(zone) {
  const rang = (nom, cle, choix) => [el("h2", {}, nom), el("div", { class: "puces" }, choix.map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === v), onclick() { memo[cle] = v; garder(); options(zone); } }, t)))];
  zone.classList.add("options");
  zone.replaceChildren(...rang("Dessins par joueur", "tours", [[1, "1"], [2, "2"], [3, "3"]]), ...rang("Temps pour dessiner", "duree", [[60, "60 s"], [90, "90 s"], [120, "2 min"]]), ...rang("Mots", "niveau", [["facile", "Faciles"], ["melange", "Mélangés"], ["corse", "Corsés"]]));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, ticTac = 0, buzz = null, chrono = null;
const E = () => s && Liaison.etat(), present = () => s.joueurs.map(j => j.id), heure = () => Liaison.heure();
const fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "dessin", titre: NOM, min: MIN, max: MAX, tv: true, reglages(zone, s) { const o = el("div"); options(o); zone.append(Liaison.salle(s), o); } }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("prive", suivre); s.ecouter("canaux", () => {});
  s.ecouter("hote", () => { arbitre = null; cle = ""; suivre(); });
  s.ecouter("joueurs", () => { suivre(); if (s?.estHote && E()?.phase && E().phase !== "fin" && s.joueurs.some(j => j.moi)) changer((e, a) => Moteur.absents(e, a, heure(), present())); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  Liaison.ouvrir(s, { message: recevoir, etat: suivre, dessin: renvoyer, anciens: renvoyerAnciens });
  clearInterval(ticTac); ticTac = setInterval(battre, 200); eveil();
}
function quitterEcran() { cle = ""; bilan = null; chrono = null; clearInterval(ticTac); Liaison.fermer(); veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; chrono = null; if (fenetre.open) fenetre.close(); montrer(NOM, "", el("div", { class: "vide" }, el("img", { class: "logo", src: "../commun/objets/dessin.png", alt: "" }), el("p", {}, "La partie démarre…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."),
    s.estHote && E()?.phase && E().phase !== "fin" && bouton("Passer ce dessin", () => { fenetre.close(); const t = E().tour; changer((e, a) => e.tour === t && e.phase !== "fin" ? e.phase === "resultat" || e.phase === "choix" ? Moteur.suivant(e, a, heure(), present()) : Moteur.reveler(e, a, heure()) : false); }),
    bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
function publier(etat) {
  const p = {}, d = etat.dessinateur;
  // Seul le dessinateur reçoit les trois mots, puis celui qu'il a choisi.
  if (d && etat.phase !== "resultat") p[d] = { id: etat.id, tour: etat.tour, mots: arbitre.trios[etat.tour], mot: arbitre.mot?.mot ?? null };
  return Liaison.ecrire(etat, { prives: p, canaux: { arbitre: { membres: [], data: arbitre } } });
}
function demarrer() {
  const p = Moteur.creer({ gens: s.joueurs, tours: memo.tours, duree: memo.duree, niveau: memo.niveau, vus: memo.vus, maintenant: heure() }), vus = p.arbitre.trios.flat().map(m => m.mot);
  if (s.essai) Bots.preparer(p);
  memo.vus = [...memo.vus.filter(m => !vus.includes(m)), ...vus].slice(-150); garder();
  arbitre = p.arbitre; publier(p.etat);
}
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  if (!secret()) return; const e = structuredClone(E()), a = structuredClone(arbitre);
  if (agir(e, a) !== false) { arbitre = a; return publier(e); }
}
function recevoir({ de, type, data }) {
  if (!s?.estHote) return;
  if (type === "buzz") return candidat(de, data);
  if (data?.tour !== E()?.tour) return;
  if (type === "choix") return changer((e, a) => Moteur.choisir(e, a, de, data.i, heure()));
  if (type === "juge") return changer((e, a) => data.pour === e.buzz ? Moteur.juger(e, a, de, !!data.bon, heure()) : false);
}
// Deux buzz presque ensemble : on attend un instant, et le premier appui gagne, même si son réseau est plus lent.
function candidat(de, data) {
  const e = E(); if (e?.phase !== "dessin" || data?.tour !== e.tour) return;
  const t = Math.min(heure(), Math.max(heure() - 1500, Number(data.t) || heure())); if (!Moteur.peutBuzzer(e, de, t)) return;
  if (buzz) { if (t < buzz.t) buzz = { ...buzz, de, t }; return; }
  buzz = { de, t, tour: e.tour };
  setTimeout(() => { const b = buzz; buzz = null; if (s) changer(x => x.tour === b.tour ? Moteur.buzzer(x, b.de, b.t) : false); }, Liaison.attenteBuzz(s));
}
let occupe = false;
function battre() {
  if (!s || s.phase !== "jeu" || !E()?.phase) return; chrono?.();
  if (!s.estHote || occupe || buzz || E().phase === "fin") return;
  const a = secret(), t = heure(); if (!a) return; const e = E();
  if (e.fin <= t || Moteur.indices(structuredClone(e), a, t) !== false) { occupe = true; changer((x, y) => x.fin <= t ? Moteur.sonner(x, y, t, present()) : Moteur.indices(x, y, t)).finally(() => occupe = false); }
}

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (e?.phase === "salle") return;
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const mien = e.dessinateur === s.moi, p = s.prive?.id === e.id && s.prive.tour === e.tour ? s.prive : null, mot = p?.mot ?? (e.phase !== "choix" && choisi?.cle === cleDessin(e) ? choisi.mot : null);
  const c = [e.id, e.tour, e.phase, mien && (mot ?? (p ? "mots" : "")), e.buzz, e.rate?.n].join(); if (c === cle) return;
  if (cle.split(",")[2] !== e.phase) e.phase === "dessin" ? Sons.scene("debut|" + cleDessin(e), "depart") : Sons.commun({ choix: "papier", resultat: e.trouve ? "bon" : "cloche" }[e.phase]);
  cle = c; chrono = null; if (fenetre.open) fenetre.close();
  if (e.phase === "fin") return fin(e);
  if (e.phase === "resultat") return resultat(e);
  if (mien) return e.phase === "choix" ? choix(e, p) : mot ? atelier(e, mot) : montrer(NOM, "", el("div", { class: "vide" }, el("p", {}, "Ton mot arrive…")));
  buzzer(e);
}
const entete = e => `Dessin ${e.tour + 1} sur ${e.total}`, reste = e => Math.ceil(Moteur.reste(e, heure()) / 1000);
function choix(e, p) {
  const temps = el("p", { class: "chrono" }); chrono = () => { temps.textContent = `Le choix se fait tout seul dans ${reste(e)} s`; };
  const l = (p?.mots ?? []).map((m, i) => el("button", { type: "button", onclick() { l.forEach(b => b.disabled = true); choisi = { cle: cleDessin(e), mot: m.mot }; Liaison.dire("choix", { tour: e.tour, i }); setTimeout(() => l.forEach(b => b.disabled = false), 3000); } }, el("b", {}, m.mot), el("span", {}, m.theme)));
  montrer("À toi de dessiner !", "", el("h2", { style: "text-align:center" }, "Choisis ton mot en secret"), el("div", { class: "mots" }, l), temps); chrono();
}

/* L'atelier : le trait s'affiche tout de suite ici, et part vers la TV par petits paquets. */
let outil = { c: 0, e: 1 }, couleur = 0, feuille = null, ordres = [], envoi = 0, tenu = null, choisi = null;
const cleDessin = e => `${e.id}.${e.tour}`;
function envoyer() { envoi = 0; if (!ordres.length || !s || !feuille) return; const l = ordres; ordres = []; Liaison.ordres(E().id, E().tour, l); }
function ordre(o) {
  feuille.ordre(o); const d = ordres.at(-1);
  if (o[0] === 1 && d?.[0] === 1 && d.length < 60) d.push(...o.slice(1)); else ordres.push([...o]);
  envoi ||= setTimeout(envoyer, Liaison.rythme());
}
function renvoyer() { const e = E(); if (s && feuille && e?.dessinateur === s.moi && ["dessin", "buzz", "resultat"].includes(e.phase)) { ordres = []; Liaison.tout(e.id, e.tour, feuille.traits); } }
// La TV s'est rechargée et le demande : chacun lui rend ses dessins d'avant, pour la galerie de la fin.
function renvoyerAnciens() { const e = E(); if (e?.phase && memo.dessins?.id === e.id) for (const [d, t] of Object.entries(memo.dessins.l)) if (+d !== e.tour) Liaison.ancien(e.id, +d, t); }
function atelier(e, mot) {
  const papier = el("div", { class: "papier" + (e.phase === "buzz" ? " fige" : "") }), toile = el("canvas", { "aria-label": "Feuille de dessin" }), temps = el("span");
  const anciens = feuille?.cle === cleDessin(e) ? feuille.traits : memo.dessins?.id === e.id && memo.dessins.l[e.tour] || [];
  tenu = null; const f = Toile.creer(toile); f.cle = cleDessin(e); f.remplacer(anciens); const neuve = feuille?.cle !== f.cle, ranger = () => { if (memo.dessins?.id !== e.id) memo.dessins = { id: e.id, l: {} }; memo.dessins.l[e.tour] = f.traits; garder(); }; feuille = f; papier.append(toile);
  chrono = () => { const r = reste(E()); temps.textContent = r; temps.classList.toggle("vite", r <= 10); };
  const bas = e.phase === "buzz" ? juge(e, mot) : outils();
  montrer(entete(e), "dessine", el("div", { class: "atelier" }, el("div", { class: "mot" }, el("b", {}, mot), temps), papier, bas)); chrono();
  const taille = () => { const r = papier.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (r.width) f.taille(Math.round(r.width * d), Math.round(r.height * d)); }; taille();
  new ResizeObserver(taille).observe(papier);
  if (neuve && anciens.length) renvoyer();
  if (e.phase !== "dessin") return;
  let x0, y0, coin, trait = 0; const point = ev => [Math.round(Math.min(1, Math.max(0, (ev.clientX - coin.left) / coin.width)) * Toile.L), Math.round(Math.min(1, Math.max(0, (ev.clientY - coin.top) / coin.height)) * Toile.H)];
  toile.addEventListener("touchstart", ev => ev.preventDefault(), { passive: false });
  toile.onpointerdown = ev => {
    if (tenu !== null || ev.button) return; ev.preventDefault(); tenu = ev.pointerId; try { toile.setPointerCapture(tenu); } catch {}
    coin = toile.getBoundingClientRect(); [x0, y0] = point(ev); ordre([0, outil.c, outil.e, x0, y0]); if (Date.now() - trait > 1500) { trait = Date.now(); Sons.jouer("crayon", { volume: .35 }); }
  };
  toile.onpointermove = ev => {
    if (ev.pointerId !== tenu) return; const l = ev.getCoalescedEvents?.() ?? [], o = [1];
    for (const p of l.length ? l : [ev]) { const [x, y] = point(p); if (Math.hypot(x - x0, y - y0) >= 5) { o.push(x, y); x0 = x; y0 = y; } }
    if (o.length > 1) ordre(o);
  };
  toile.onpointerup = toile.onpointercancel = ev => { if (ev.pointerId !== tenu) return; tenu = null; ordre([4]); ranger(); };
}
const NOMS = ["Noir", "Gomme", "Rouge", "Orange", "Jaune", "Vert", "Bleu", "Violet", "Rose", "Marron"];
function outils() {
  const zone = el("div", { class: "outils" });
  const dessiner = () => zone.replaceChildren(
    el("div", { class: "couleurs" }, [0, 2, 3, 4, 5, 6, 7, 8, 9, 1].map(c => { const b = el("button", { type: "button", "aria-label": NOMS[c], "aria-pressed": String(outil.c === c), style: "background:" + Toile.COULEURS[c], onclick() { if (c === 1 !== (outil.c === 1)) outil.e = c === 1 ? 2 : 1; outil.c = c; dessiner(); } });
      if (c === 1) { b.style.color = "#17172b"; b.append(svg('<path d="M9 20 3.500 14.500a2 2 0 0 1 0-2.800L12 3.200a2 2 0 0 1 2.800 0l5.700 5.700a2 2 0 0 1 0 2.800L12.200 20ZM7.700 7.600l8.500 8.500M9 20h11"/>')); } return b; })),
    el("div", { class: "gestes" }, ["Trait fin", "Trait moyen", "Gros trait"].map((n, e) => el("button", { type: "button", "aria-label": n, "aria-pressed": String(outil.e === e), onclick() { outil.e = e; dessiner(); } }, el("i", { style: `width:${[7, 14, 26][e]}px;height:${[7, 14, 26][e]}px` }))),
      el("button", { type: "button", "aria-label": "Annuler le dernier trait", onclick() { if (tenu === null && feuille.traits.length) { ordre([2]); } } }, svg('<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>')),
      el("button", { type: "button", "aria-label": "Tout effacer", onclick() { if (tenu === null && feuille.traits.length) ordre([3]); } }, svg('<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>'))));
  dessiner(); return zone;
}
function juge(e, mot) {
  const dire = bon => () => { b.forEach(x => x.disabled = true); Liaison.dire("juge", { tour: e.tour, pour: e.buzz, bon }); setTimeout(() => b.forEach(x => x.disabled = false), 3000); }, b = [bouton("Non", dire(false), "non"), bouton("Oui !", dire(true), "oui")];
  return el("div", { class: "juge" }, el("h2", {}, `${fiche(e.buzz).pseudo} a buzzé`), s.essai && el("p", { class: "dit" }, `« ${Bots.reponse(e)} »`), el("p", {}, `Est-ce que sa réponse est « ${mot} » ?`), el("div", { class: "duo" }, b));
}

function buzzer(e) {
  const g = e.gens.find(j => j.id === s.moi), mot = el("p", { role: "status" }), b = el("button", { type: "button", class: "buzzer" }), qui = fiche(e.dessinateur).pseudo; let presse = 0;
  if (!g) return montrer(entete(e), "", el("div", { class: "vide" }, el("p", {}, "Regarde la TV, tu joueras à la prochaine partie.")));
  b.style.setProperty("--c", TEINTES[g.c]);
  const appuyer = ev => {
    ev.preventDefault(); if (b.disabled || presse) return; const t = heure(); presse = t; Sons.jouer("buzz"); b.classList.add("bas-presse"); navigator.vibrate?.(40); chrono();
    Liaison.dire("buzz", { tour: e.tour, t }); setTimeout(() => { presse = 0; b.classList.remove("bas-presse"); }, 2500); // si un autre a été plus rapide, l'écran change avant
  };
  b.onpointerdown = appuyer; b.onclick = appuyer; b.oncontextmenu = ev => ev.preventDefault();
  chrono = () => {
    const x = E(), t = heure(), bloque = Math.ceil(((x.bloques?.[s.moi] ?? 0) - t) / 1000); b.classList.toggle("moi", x.buzz === s.moi || !!presse);
    const [texte, dit] = x.phase === "choix" ? ["Prêt ?", `${qui} choisit son mot.`]
      : x.phase === "buzz" ? x.buzz === s.moi ? ["À toi !", s.essai ? "Écris ta réponse." : "Dis ta réponse à voix haute."] : ["Trop tard", `${fiche(x.buzz).pseudo} répond${s.essai ? ` : « ${Bots.reponse(x)} »` : "."}`]
      : bloque > 0 ? [String(bloque), "Raté ! Ton buzzer revient bientôt."] : [presse ? "Buzz !" : "Buzz", `Regarde la TV. Une idée ? ${pts(Moteur.valeur(x, t))} à gagner.`];
    if (b.textContent !== texte) b.textContent = texte; if (mot.textContent !== dit) mot.textContent = dit; b.disabled = x.phase !== "dessin" || bloque > 0;
  };
  // Partie d'essai : un bot n'entend pas, alors la réponse s'écrit.
  const champ = s.essai && e.phase === "buzz" && e.buzz === s.moi && el("input", { class: "champ", maxlength: 40, "aria-label": "Ta réponse", placeholder: "Ta réponse", autocomplete: "off", enterkeyhint: "send" });
  const ecrire = champ && el("form", { class: "ecrire", onsubmit(ev) { ev.preventDefault(); if (champ.value.trim()) { Bots.repondre(E(), champ.value); champ.disabled = true; } } }, champ, el("button", { class: "btn fort" }, "Répondre")); if (champ) setTimeout(() => champ.focus(), 50);
  montrer(entete(e), "", el("div", { class: "zone" }, mot, ecrire || b, el("p", { class: "points" }, `Tu as ${pts(e.points[s.moi])}`))); chrono();
  if (e.phase === "buzz" && e.buzz === s.moi) navigator.vibrate?.([80, 60, 80]);
}
function resultat(e) {
  const moi = [e.trouve, e.dessinateur].includes(s.moi) && e.trouve; envoyer();
  montrer(entete(e), "", el("div", { class: "vide" }, avatar(e.trouve ?? e.dessinateur, "geant"), el("p", { class: "doux" }, e.trouve ? `${e.trouve === s.moi ? "Tu as" : fiche(e.trouve).pseudo + " a"} trouvé` : "Personne n'a trouvé"), el("h2", { style: "font-size:36px" }, e.mot ?? ""), el("p", {}, moi ? `+${e.gain} pour toi, tu as ${pts(e.points[s.moi])}` : `Tu as ${pts(e.points[s.moi] ?? 0)}`)),
    s.estHote && el("div", { class: "bas" }, bouton(e.tour + 1 < e.total ? "Dessin suivant" : "Voir le classement", () => changer((x, a) => x.tour === e.tour && x.phase === "resultat" ? Moteur.suivant(x, a, heure(), present()) : false), "fort")));
}
function fin(e) {
  const g = Moteur.gagnants(e), joue = e.gens.some(j => j.id === s.moi); Sons.fin(e.id, joue ? g.includes(s.moi) : undefined);
  if (joue && memo.comptee !== e.id) { memo.comptee = e.id; garder(); Compte.terminer(NOM, g.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  montrer("Classement", "libre", el("h2", { style: "text-align:center" }, !g.length ? "Personne n'a rien trouvé !" : g.includes(s.moi) ? g.length > 1 ? "Victoire à égalité !" : "Tu as gagné !" : `${g.map(i => fiche(i).pseudo).join(" et ")} ${g.length > 1 ? "gagnent" : "gagne"} !`),
    el("ul", { class: "liste final" }, Moteur.classement(e).map(j => el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("div", {}, el("b", {}, j.id === s.moi ? "Toi" : fiche(j.id).pseudo)), el("strong", {}, e.points[j.id])))),
    bilan, el("p", { class: "doux", style: "text-align:center" }, "Tous vos dessins sont sur la TV."),
    el("div", { class: "bas" }, s.estHote ? bouton("Rejouer", ev => { ev.target.disabled = true; Liaison.ecrire({ phase: "salle" }); s.rejouer().catch(x => { ev.target.disabled = false; rate(x); }); }, "fort") : el("p", {}, "L'hôte peut relancer une partie.")));
}
accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer(); // ouvert par le carré à scanner de la TV
}
