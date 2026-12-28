// Les écrans du téléphone de « Dessin en direct ». Règles : moteur.js, feuille : toile.js, lien avec la TV : liaison.js.
{
const NOM = "Dessin en direct", MIN = 3, MAX = 10, CLE = "longduzeub.dessin";
const TEINTES = ["#e5386d", "#2a7bea", "#1f9d55", "#e8740c", "#8a3fd1", "#0f97a8", "#c22f2f", "#5563e8", "#a8751a", "#d13fb0"]; // les mêmes que sur la TV (ecran.js)
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), page = document.querySelector("main.page");
let memo = { tours: 1, duree: 90, niveau: "melange", defis: true, ecrit: false, maison: [], vus: [], comptee: "", dessins: null };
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
const dormir = ms => new Promise(ok => setTimeout(ok, ms));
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
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos mots", action: () => maison() }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles(["Chacun son tour, un joueur choisit un mot et le dessine sur son téléphone.", "Le dessin apparaît en direct sur la TV. Dès que tu as une idée, buzze et donne ta réponse.",
    "Si c'est faux, ton buzzer est bloqué 10 secondes.", "Trouver vaut 3 points au début, puis 2, puis 1. Le dessinateur gagne autant que celui qui trouve.", "Parfois, un défi : les yeux fermés, un seul trait, l'autre main, une seule couleur, ou à deux sur la même feuille. Il rapporte un point de plus."].map(texte => ({ image: "../commun/objets/dessin.png", texte }))),
    el("p", { class: "doux" }, "Interdit de dessiner des lettres ou des chiffres."), bouton("Compris", () => fenetre.close(), "fort"));
}
/* ---------- Nos mots ---------- */
function maison(apres = () => {}) {
  const champ = el("input", { class: "champ", id: "nouveau", maxlength: 30, autocomplete: "off", placeholder: "Le canapé de Léo", enterkeyhint: "done" }), mot = el("p", { class: "doux", role: "status" }), ul = el("ul", { class: "liste maison" });
  const dessiner = () => {
    mot.textContent = memo.maison.length ? "" : "Vos amis, vos profs, vos blagues. Un de ces mots est proposé à chaque dessin. Ils restent sur ce téléphone.";
    ul.replaceChildren(...memo.maison.map((t, i) => el("li", {}, el("span", {}, t), el("button", { type: "button", "aria-label": "Effacer : " + t, onclick() { memo.maison.splice(i, 1); garder(); dessiner(); apres(); } }, "×"))));
  };
  const ajouter = e => {
    e.preventDefault(); const t = champ.value.trim().replace(/\s+/g, " "); if (!t) return champ.focus();
    if (memo.maison.includes(t)) { mot.textContent = "Ce mot est déjà dans la liste."; return; }
    memo.maison.unshift(t); champ.value = ""; garder(); dessiner(); champ.focus(); apres();
  };
  dessiner();
  ouvrir(el("h2", {}, "Nos mots"), el("form", { onsubmit: ajouter }, el("label", { for: "nouveau" }, "À dessiner"), champ, el("button", { class: "btn fort" }, "Ajouter")), mot, ul, bouton("Fermer", () => fenetre.close()));
}
const minutes = v => Math.round(5 * v.tours * (v.duree * .6 + 30) / 60), DUREES = { Rapide: { tours: 1, duree: 60 }, Normal: { tours: 1, duree: 90 }, Longue: { tours: 2, duree: 90 } };
function options(zone) {
  const rang = (nom, cle, choix) => [el("h2", {}, nom), el("div", { class: "puces" }, choix.map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === v), onclick() { memo[cle] = v; garder(); options(zone); } }, t)))];
  zone.classList.add("options");
  const redessiner = () => { garder(); options(zone); }, bascule = (cle, nom, detail) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo[cle]), onclick() { memo[cle] = !memo[cle]; redessiner(); } }, el("span", {}, el("b", {}, nom), el("small", {}, detail)), el("i"));
  zone.replaceChildren(Aides.formules(Object.entries(DUREES).map(([nom, valeurs]) => ({ nom, detail: `${minutes(valeurs)} min à 5`, valeurs })), memo, v => { Object.assign(memo, v); redessiner(); }),
    bascule("defis", "Défis", "Un dessin sur deux : yeux fermés, un seul trait, à deux…"), bascule("ecrit", "Réponses écrites", "On tape sa réponse au lieu de la dire."),
    ...rang("Dessins par joueur", "tours", [[1, "1"], [2, "2"], [3, "3"]]), ...rang("Temps pour dessiner", "duree", [[60, "60 s"], [90, "90 s"], [120, "2 min"]]), ...rang("Mots", "niveau", [["facile", "Faciles"], ["melange", "Mélangés"], ["corse", "Corsés"]]), bouton(memo.maison.length ? `Nos mots (${memo.maison.length})` : "Ajouter nos mots", () => maison(redessiner), "lien"));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, ticTac = 0, buzz = null, chrono = null;
const E = () => s && Liaison.etat(), present = () => s.joueurs.map(j => j.id), heure = () => E()?.pause || Liaison.heure(); // en pause, le temps est arrêté partout
// Les dessinateurs du moment : un seul, ou deux quand la feuille est partagée.
const artiste = (e, id) => e.dessinateur === id || e.second === id;
const fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "dessin", titre: NOM, min: MIN, max: MAX, tv: true, reglages(zone, s) { const o = el("div"); options(o); zone.append(Liaison.salle(s), o); }, memoire: () => ({ maison: memo.maison }) }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("prive", suivre); s.ecouter("canaux", () => {});
  s.ecouter("hote", () => { arbitre = null; cle = ""; suivre(); });
  s.ecouter("joueurs", () => { suivre(); if (s?.estHote && E()?.phase && E().phase !== "fin" && s.joueurs.some(j => j.moi)) changer((e, a) => Moteur.absents(e, a, heure(), present())); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  Liaison.ouvrir(s, { message: recevoir, etat: suivre, dessin: renvoyer, anciens: renvoyerAnciens, galerie: recevoirDessin });
  clearInterval(ticTac); ticTac = setInterval(battre, 200); eveil();
}
function quitterEcran() { Aides.pause(); cle = ""; bilan = null; chrono = null; clearInterval(ticTac); Liaison.fermer(); veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; chrono = null; if (fenetre.open) fenetre.close(); montrer(NOM, "", el("div", { class: "vide" }, el("img", { class: "logo", src: "../commun/objets/dessin.png", alt: "" }), el("p", {}, "La partie démarre…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  const e = E(), hote = s.estHote && s.phase === "jeu" && e?.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, hote && !e.pause && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => changer(x => x.pause || x.phase === "fin" ? false : void (x.pause = Liaison.heure())) },
    hote && { texte: "Passer ce dessin", detail: "On donne le mot, sans point.", action: () => { const t = E().tour; changer((e, a) => e.tour === t && e.phase !== "fin" ? e.phase === "resultat" || e.phase === "choix" ? Moteur.suivant(e, a, heure(), present()) : Moteur.reveler(e, a, heure()) : false); }, sur: true },
    hote && { texte: "Terminer la partie", detail: "On passe tout de suite au classement.", action: () => changer((x, a) => { delete x.pause; return Moteur.finir(x, a, Liaison.heure()); }), sur: true },
    { texte: "Quitter", detail: "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie.", action: () => { const p = s; s = null; p.quitter(); quitterEcran(); }, sur: true }]);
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
  if (etat.second && arbitre.mot && etat.phase !== "resultat") p[etat.second] = { id: etat.id, tour: etat.tour, mot: arbitre.mot.mot };
  return Liaison.ecrire(etat, { prives: p, canaux: { arbitre: { membres: [], data: arbitre } } });
}
function demarrer() {
  const p = Moteur.creer({ gens: s.joueurs, tours: memo.tours, duree: s.joueurs.length > 8 ? Math.min(60, memo.duree) : memo.duree, niveau: memo.niveau, defis: memo.defis, ecrit: memo.ecrit, maison: [...new Set([...memo.maison, ...Salon.boite(s)])], vus: memo.vus, maintenant: heure() }), vus = p.arbitre.trios.flat().map(m => m.mot);
  if (s.essai) Bots.preparer(p);
  memo.vus = [...memo.vus.filter(m => !vus.includes(m)), ...vus].slice(-150); garder();
  arbitre = p.arbitre; publier(p.etat);
}
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await dormir(150);
  if (!secret()) return; const e = structuredClone(E()), a = structuredClone(arbitre);
  if (agir(e, a) !== false) { arbitre = a; return publier(e); }
}
function recevoir({ de, type, data }) {
  if (!s?.estHote) return;
  if (type === "buzz") return candidat(de, data);
  if (data?.tour !== E()?.tour) return;
  if (type === "choix") return changer((e, a) => Moteur.choisir(e, a, de, data.i, heure()));
  if (type === "reponse") return changer((e, a) => Moteur.repondre(e, a, de, data.texte, heure()));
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
  if (!s.estHote || occupe || buzz || E().phase === "fin" || E().pause) return;
  const a = secret(), t = heure(); if (!a) return; const e = E();
  if (e.fin <= t || Moteur.indices(structuredClone(e), a, t) !== false) { occupe = true; changer((x, y) => x.fin <= t ? Moteur.sonner(x, y, t, present()) : Moteur.indices(x, y, t)).finally(() => occupe = false); }
}

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (e?.phase === "salle") return;
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  Aides.pause({ oui: e.pause, hote: s.estHote, reprendre: () => changer(x => Moteur.reprendre(x, Liaison.heure())) });
  const mien = artiste(e, s.moi), p = s.prive?.id === e.id && s.prive.tour === e.tour ? s.prive : null, mot = p?.mot ?? (e.phase !== "choix" && choisi?.cle === cleDessin(e) ? choisi.mot : null);
  const c = [e.id, e.tour, e.phase, mien && (mot ?? (p ? "mots" : "")), e.buzz, e.texte, e.rate?.n].join(); if (c === cle) return;
  if (cle.split(",")[2] !== e.phase) e.phase === "dessin" ? Sons.scene("debut|" + cleDessin(e), "depart") : Sons.commun({ choix: "papier", resultat: e.trouve ? "bon" : "cloche" }[e.phase]);
  cle = c; chrono = null; if (fenetre.open) fenetre.close();
  if (e.phase === "fin") return fin(e);
  if (e.phase === "resultat") return resultat(e);
  if (mien) return e.phase === "choix" ? e.second === s.moi ? montrer(entete(e), "", el("div", { class: "vide" }, avatar(e.dessinateur, "geant"), consigne(e), el("p", {}, `${fiche(e.dessinateur).pseudo} choisit votre mot. Tu auras la moitié droite.`))) : choix(e, p) : mot ? atelier(e, mot) : montrer(NOM, "", el("div", { class: "vide" }, el("p", {}, "Ton mot arrive…")));
  buzzer(e);
}
const entete = e => `Dessin ${e.tour + 1} sur ${e.total}`, reste = e => Math.ceil(Moteur.reste(e, heure()) / 1000);
const consigne = e => e.defi && el("div", { class: "defi" }, el("b", {}, "Défi : " + Toile.DEFIS[e.defi][0].toLowerCase()), el("span", {}, e.second ? `Avec ${fiche(e.second === s.moi ? e.dessinateur : e.second).pseudo} : chacun dessine sa moitié de la feuille, sans se parler.` : Toile.DEFIS[e.defi][1]));
function choix(e, p) {
  const temps = el("p", { class: "chrono" }); chrono = () => { temps.textContent = `Le choix se fait tout seul dans ${reste(e)} s`; };
  const l = (p?.mots ?? []).map((m, i) => el("button", { type: "button", onclick() { l.forEach(b => b.disabled = true); choisi = { cle: cleDessin(e), mot: m.mot }; Liaison.dire("choix", { tour: e.tour, i }); setTimeout(() => l.forEach(b => b.disabled = false), 3000); } }, el("b", {}, m.mot), el("span", {}, m.theme)));
  montrer("À toi de dessiner !", "", el("h2", { style: "text-align:center" }, "Choisis ton mot en secret"), consigne(e), el("div", { class: "mots" }, l), temps); chrono();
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
function renvoyer() { const e = E(); if (s && feuille && e && artiste(e, s.moi) && ["dessin", "buzz", "resultat"].includes(e.phase)) { ordres = []; Liaison.tout(e.id, e.tour, feuille.traits); } }
// La TV s'est rechargée et le demande : chacun lui rend ses dessins d'avant, pour la galerie de la fin.
function renvoyerAnciens() { const e = E(); if (e?.phase && memo.dessins?.id === e.id) for (const [d, t] of Object.entries(memo.dessins.l)) if (+d !== e.tour) Liaison.ancien(e.id, +d, t); }
function atelier(e, mot) {
  const papier = el("div", { class: "papier" + (e.phase === "buzz" ? " fige" : "") }), toile = el("canvas", { "aria-label": "Feuille de dessin" }), temps = el("span");
  const anciens = feuille?.cle === cleDessin(e) ? feuille.traits : memo.dessins?.id === e.id && memo.dessins.l[e.tour] || [];
  tenu = null; const f = Toile.creer(toile); f.cle = cleDessin(e); f.remplacer(anciens); const neuve = feuille?.cle !== f.cle, ranger = () => { if (memo.dessins?.id !== e.id) memo.dessins = { id: e.id, l: {} }; memo.dessins.l[e.tour] = f.traits; garder(); }; feuille = f; papier.append(toile);
  chrono = () => { const r = reste(E()); temps.textContent = r; temps.classList.toggle("vite", r <= 10); page.classList.toggle("presse", r <= 10 && e.phase === "dessin"); };
  const bas = e.phase === "buzz" ? juge(e, mot) : outils(e), cache = e.defi === "yeux" && el("p", { class: "cache" }, "Les yeux fermés : ton dessin ne se voit que sur la TV.");
  if (cache) papier.classList.add("aveugle"); papier.append(...[cache, e.second && el("p", { class: "moitie" + (e.second === s.moi ? "" : " droite") }, `${fiche(e.second === s.moi ? e.dessinateur : e.second).pseudo} dessine ici`)].filter(Boolean));
  montrer(entete(e), "dessine", el("div", { class: "atelier" }, el("div", { class: "mot" }, el("b", {}, mot), temps), papier, bas)); chrono();
  const taille = () => { const r = papier.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (r.width) f.taille(Math.round(r.width * d), Math.round(r.height * d)); }; taille();
  new ResizeObserver(taille).observe(papier);
  if (neuve && anciens.length) renvoyer();
  if (e.phase !== "dessin") return;
  if (!e.defi) Aides.astuce("dessin.dessiner", "Dessine avec le doigt. Pas de lettres ni de chiffres !");
  const x1 = e.second === s.moi ? 615 : 0, x2 = e.second && e.second !== s.moi ? 585 : Toile.L; // à deux, chacun reste dans sa moitié
  let x0, y0, coin, trait = 0; const point = ev => [Math.round(Math.min(x2, Math.max(x1, (ev.clientX - coin.left) / coin.width * Toile.L))), Math.round(Math.min(1, Math.max(0, (ev.clientY - coin.top) / coin.height)) * Toile.H)];
  toile.addEventListener("touchstart", ev => ev.preventDefault(), { passive: false });
  toile.onpointerdown = ev => {
    if (tenu !== null || ev.button) return; ev.preventDefault(); if (e.defi === "trait" && feuille.traits.length) return signaler("Un seul trait, c'est fini !"); tenu = ev.pointerId; try { toile.setPointerCapture(tenu); } catch {}
    coin = toile.getBoundingClientRect(); [x0, y0] = point(ev); ordre([0, outil.c, outil.e, x0, y0]); if (Date.now() - trait > 1500) { trait = Date.now(); Sons.jouer("crayon", { volume: .35 }); }
  };
  toile.onpointermove = ev => {
    if (ev.pointerId !== tenu) return; const l = ev.getCoalescedEvents?.() ?? [], o = [1];
    for (const p of l.length ? l : [ev]) { const [x, y] = point(p); if (Math.hypot(x - x0, y - y0) >= 5) { o.push(x, y); x0 = x; y0 = y; } }
    if (o.length > 1) ordre(o);
  };
  toile.onpointerup = toile.onpointercancel = ev => { if (ev.pointerId !== tenu) return; tenu = null; ordre([4]); if (e.defi === "trait" && feuille.traits.at(-1)?.p.length < 12) ordre([2]); ranger(); }; // un effleurement ne compte pas comme le seul trait
}
const NOMS = ["Noir", "Gomme", "Rouge", "Orange", "Jaune", "Vert", "Bleu", "Violet", "Rose", "Marron"];
function outils(e) {
  const zone = el("div", { class: "outils" }), couleurs = e.defi === "couleur" ? [e.teinte, 1] : e.defi === "trait" ? [0, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 2, 3, 4, 5, 6, 7, 8, 9, 1];
  if (!couleurs.includes(outil.c)) outil = { c: couleurs[0], e: 1 };
  const dessiner = () => zone.replaceChildren(
    el("div", { class: "couleurs" }, couleurs.map(c => { const b = el("button", { type: "button", "aria-label": NOMS[c], "aria-pressed": String(outil.c === c), style: "background:" + Toile.COULEURS[c], onclick() { if (c === 1 !== (outil.c === 1)) outil.e = c === 1 ? 2 : 1; outil.c = c; dessiner(); } });
      if (c === 1) { b.style.color = "#17172b"; b.append(svg('<path d="M9 20 3.500 14.500a2 2 0 0 1 0-2.800L12 3.200a2 2 0 0 1 2.800 0l5.700 5.700a2 2 0 0 1 0 2.800L12.200 20ZM7.700 7.600l8.500 8.500M9 20h11"/>')); } return b; })),
    el("div", { class: "gestes" }, ["Trait fin", "Trait moyen", "Gros trait"].map((n, e) => el("button", { type: "button", "aria-label": n, "aria-pressed": String(outil.e === e), onclick() { outil.e = e; dessiner(); } }, el("i", { style: `width:${[7, 14, 26][e]}px;height:${[7, 14, 26][e]}px` }))),
      e.defi !== "trait" && el("button", { type: "button", "aria-label": "Annuler le dernier trait", onclick() { if (tenu === null && feuille.traits.length) { ordre([2]); } } }, svg('<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>')),
      e.defi !== "trait" && el("button", { type: "button", "aria-label": "Tout effacer", onclick() { if (tenu === null && feuille.traits.length) ordre([3]); } }, svg('<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>'))));
  dessiner(); return zone;
}
function juge(e, mot) {
  const dire = bon => () => { b.forEach(x => x.disabled = true); Liaison.dire("juge", { tour: e.tour, pour: e.buzz, bon }); setTimeout(() => b.forEach(x => x.disabled = false), 3000); }, b = [bouton("Non", dire(false), "non"), bouton("Oui !", dire(true), "oui")];
  if (e.second === s.moi || e.ecrit && !e.texte) return el("div", { class: "juge" }, el("h2", {}, `${fiche(e.buzz).pseudo} a buzzé`), el("p", {}, e.ecrit ? e.texte ? `« ${e.texte} »` : "Sa réponse s'écrit…" : `${fiche(e.dessinateur).pseudo} décide si c'est bon.`));
  return el("div", { class: "juge" }, el("h2", {}, `${fiche(e.buzz).pseudo} a ${e.ecrit ? "écrit" : "buzzé"}`), e.texte && el("p", { class: "dit" }, `« ${e.texte} »`), el("p", {}, e.ecrit ? `Le mot était « ${mot} ». Tu acceptes ?` : `Est-ce que sa réponse est « ${mot} » ?`), el("div", { class: "duo" }, b));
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
      : x.phase === "buzz" ? x.buzz === s.moi ? ["À toi !", x.ecrit ? "Écris ta réponse." : "Dis ta réponse à voix haute."] : ["Trop tard", `${fiche(x.buzz).pseudo} répond${x.texte ? ` : « ${x.texte} »` : "."}`]
      : bloque > 0 ? [String(bloque), "Raté ! Ton buzzer revient bientôt."] : [presse ? "Buzz !" : "Buzz", `Regarde la TV. Une idée ? ${pts(Moteur.valeur(x, t))} à gagner.`];
    if (b.textContent !== texte) b.textContent = texte; if (mot.textContent !== dit) mot.textContent = dit; b.disabled = x.phase !== "dessin" || bloque > 0;
  };
  // Réponses écrites (toujours avec des bots : ils n'entendent rien).
  const champ = e.ecrit && !e.texte && e.phase === "buzz" && e.buzz === s.moi && el("input", { class: "champ", maxlength: 40, "aria-label": "Ta réponse", placeholder: "Ta réponse", autocomplete: "off", enterkeyhint: "send" });
  const ecrire = champ && el("form", { class: "ecrire", onsubmit(ev) { ev.preventDefault(); if (champ.value.trim()) { Liaison.dire("reponse", { tour: e.tour, texte: champ.value.trim() }); champ.disabled = true; setTimeout(() => champ.disabled = false, 3000); } } }, champ, el("button", { class: "btn fort" }, "Répondre")); if (champ) setTimeout(() => champ.focus(), 50);
  montrer(entete(e), "", el("div", { class: "zone" }, mot, ecrire || b, el("p", { class: "points" }, `Tu as ${pts(e.points[s.moi])}`))); chrono();
  if (e.phase === "dessin") Aides.astuce("dessin.buzzer", "Une idée ? Touche le gros bouton avant les autres.");
  if (e.phase === "buzz" && e.buzz === s.moi) navigator.vibrate?.([80, 60, 80]);
}
function resultat(e) {
  const moi = [e.trouve, e.dessinateur, e.second].includes(s.moi) && e.trouve; envoyer();
  montrer(entete(e), "", el("div", { class: "vide" }, avatar(e.trouve ?? e.dessinateur, "geant"), el("p", { class: "doux" }, e.trouve ? `${e.trouve === s.moi ? "Tu as" : fiche(e.trouve).pseudo + " a"} trouvé` : "Personne n'a trouvé"), el("h2", { style: "font-size:36px" }, e.mot ?? ""), el("p", {}, moi ? `+${e.gain} pour toi, tu as ${pts(e.points[s.moi])}` : `Tu as ${pts(e.points[s.moi] ?? 0)}`)),
    s.estHote && el("div", { class: "bas" }, bouton(e.tour + 1 < e.total ? "Dessin suivant" : "Voir le classement", () => changer((x, a) => x.tour === e.tour && x.phase === "resultat" ? Moteur.suivant(x, a, heure(), present()) : false), "fort")));
}
function fin(e) {
  const g = Moteur.gagnants(e), joue = e.gens.some(j => j.id === s.moi); Sons.fin(e.id, joue ? g.includes(s.moi) : undefined);
  if (joue && memo.comptee !== e.id) { memo.comptee = e.id; garder(); Compte.terminer(NOM, g.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  verserAlbum(e).catch(x => console.warn(x));
  montrer("Classement", "libre", el("h2", { style: "text-align:center" }, !g.length ? "Personne n'a rien trouvé !" : g.includes(s.moi) ? g.length > 1 ? "Victoire à égalité !" : "Tu as gagné !" : `${g.map(i => fiche(i).pseudo).join(" et ")} ${g.length > 1 ? "gagnent" : "gagne"} !`),
    el("ul", { class: "liste final" }, Moteur.classement(e).map(j => el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("div", {}, el("b", {}, j.id === s.moi ? "Toi" : fiche(j.id).pseudo)), el("strong", {}, e.points[j.id])))),
    bilan, e.faits?.length > 0 && bouton("Voir et garder les dessins", () => galerie(e)),
    el("div", { class: "bas" }, s.estHote ? bouton("Rejouer", ev => { ev.target.disabled = true; Liaison.ecrire({ phase: "salle" }); s.rejouer().catch(x => { ev.target.disabled = false; rate(x); }); }, "fort") : el("p", {}, "L'hôte peut relancer une partie.")));
}
/* La galerie sur le téléphone : tous les dessins si la TV les donne, sinon les miens. */
let recus = null;
function recevoirDessin(d) { if (!recus || d?.p !== recus.id || !Array.isArray(d.t)) return; recus.l[d.d] = d.t; clearTimeout(recus.dessin); recus.dessin = setTimeout(recus.montrer, 150); }
function galerie(e) {
  const ul = el("div", { class: "galerie" }), dit = el("p", { class: "doux", role: "status" }, "Les dessins arrivent…"), garde = bouton("Enregistrer l'image", () => enregistrer(e, recus.l).catch(x => { if (x.name !== "AbortError") { console.warn(x); signaler("L'image n'a pas pu être enregistrée."); } }), "fort");
  recus = { id: e.id, l: memo.dessins?.id === e.id ? { ...memo.dessins.l } : {}, montrer() {
    const f = e.faits.filter(x => recus.l[x.tour]?.length); garde.disabled = !f.length; dit.hidden = f.length > 0; dit.textContent = "Aucun dessin sur ce téléphone.";
    ul.replaceChildren(...f.map(x => { const c = el("canvas"), t = Toile.creer(c); t.taille(480, 400); t.remplacer(recus.l[x.tour]); return el("figure", {}, c, el("figcaption", {}, el("b", {}, x.mot), auteurs(x))); }));
  } };
  ouvrir(el("h2", {}, "Vos dessins"), dit, ul, garde, bouton("Fermer", () => fenetre.close())); garde.disabled = true;
  if (Liaison.galerie()) setTimeout(() => recus?.montrer(), 2500); else recus.montrer();
}
// Chacun met ses propres dessins dans l'album de la soirée, qui les donne aux autres.
async function verserAlbum(e) {
  const l = memo.dessins?.id === e.id ? memo.dessins.l : {}; if (s.essai) return; const A = await Salon.album();
  for (const x of e.faits ?? []) if (x.de === s?.moi && l[x.tour]?.length) {
    const c = el("canvas"), t = Toile.creer(c); t.taille(900, 750); t.remplacer(l[x.tour]); const f = el("canvas", { width: 900, height: 750 }), g = f.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 900, 750); g.drawImage(c, 0, 0);
    const b = await new Promise(ok => f.toBlob(ok, "image/jpeg", .7)); if (b && s) await A.ajouter(s, { id: `d-${String(e.id).toLowerCase().replace(/[^a-z0-9]/g, "")}-${x.tour}`.slice(0, 48), type: "dessin", texte: x.mot, par: auteurs(x), image: b });
  }
}
const auteurs = x => [x.de, x.second].filter(Boolean).map(i => fiche(i).pseudo).join(" et ");
// Une seule image avec tous les dessins, à partager ou à enregistrer.
async function enregistrer(e, l) {
  const f = e.faits.filter(x => l[x.tour]?.length), n = f.length > 1 ? 2 : 1, L = 600, H = 600, c = el("canvas"); c.width = n * (L + 30) + 30; c.height = 130 + Math.ceil(f.length / n) * (H + 30);
  const g = c.getContext("2d"); g.fillStyle = "#33457f"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.font = "700 56px 'Host Grotesk',sans-serif"; g.fillText(NOM, 30, 68, c.width - 60);
  f.forEach((x, i) => {
    const X = 30 + i % n * (L + 30), Y = 130 + Math.floor(i / n) * (H + 30), d = el("canvas"), t = Toile.creer(d); t.taille(L, 500); t.remplacer(l[x.tour]);
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(X, Y, L, H, 28) : g.rect(X, Y, L, H); g.fill(); g.save(); g.clip(); g.drawImage(d, X, Y); g.restore();
    g.fillStyle = "#101524"; g.font = "700 34px 'Host Grotesk',sans-serif"; g.fillText(x.mot, X + 24, Y + 530, L - 48); g.font = "400 28px 'Host Grotesk',sans-serif"; g.fillText(auteurs(x), X + 24, Y + 570, L - 48);
  });
  const b = await new Promise(ok => c.toBlob(ok, "image/png")), fichier = new File([b], "dessins.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [fichier] })) return navigator.share({ files: [fichier] });
  const a = el("a", { href: URL.createObjectURL(b), download: "dessins.png" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer(); // ouvert par le carré à scanner de la TV
}
