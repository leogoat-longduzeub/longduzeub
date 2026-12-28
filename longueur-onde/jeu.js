// Les écrans de « Sur la même longueur d'onde ». Les règles sont dans moteur.js, les cadrans dans themes.js.
{
const TITRE = "Sur la même longueur d'onde", JEU = "Longueur d'onde", MIN = 2, MAX = 16, CLE = "longduzeub.longueuronde", TEINTE = "#74205f";
const PHOTO = "../commun/photos/longueur-onde.jpg", OBJET = "../commun/objets/longueur-onde.png";
const PHRASE = "Un indice, un cadran, et ton équipe qui comprend tout de travers.";
const CAMPS = ["Les dorés", "Les turquoise"];
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
let memo = { genres: Object.keys(THEMES), mode: "equipes", longueur: "normale", duree: 90, vues: [], comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.genres = memo.genres.filter(g => THEMES[g]); if (!memo.genres.length) memo.genres = Object.keys(THEMES);
if (!Moteur.LONGUEURS[memo.longueur]) memo.longueur = "normale";
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(TITRE, Accueil.creer({ teinte: TEINTE, photo: PHOTO, nom: TITRE, phrase: PHRASE, detail: `De ${MIN} à ${MAX} joueurs, en équipes dès 4`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Un cadran va d'un extrême à l'autre, par exemple de « Froid » à « Chaud ». Une zone à viser y est cachée.",
    "Seul le guide voit la zone. Il donne un indice qui tombe pile à cet endroit : « Un bain tiède », si elle est au milieu.",
    "Son équipe en discute et chacun place son aiguille. L'aiguille de l'équipe est la moyenne de toutes.",
    "En plein dans l'or : 4 points. Juste à côté : 3, puis 2. L'autre équipe gagne 1 point si elle devine de quel côté se trouve la zone, sauf si vous êtes dans l'or.",
    "Le guide ne dit plus rien après son indice, et n'utilise ni nombre ni mot écrit sur le cadran."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const permis = g => g !== "Trash" || !Salon.toutPublic(); // la soirée « Tout public »
const actifs = () => { const l = memo.genres.filter(permis); return l.length ? l : Object.keys(THEMES).filter(permis); };
const reserve = () => actifs().flatMap(g => THEMES[g]);
const MODES = { equipes: ["Deux équipes", "Chaque équipe vise à son tour, l'autre parie contre elle. Il faut être 4."], solo: ["Chacun pour soi", "Chacun vise en secret. Le guide gagne la moyenne des autres. Il faut être 3."], ensemble: ["Tous ensemble", "Une seule équipe contre le jeu. Il faut 2 points par tour en moyenne pour gagner."] };
function options(zone, salon) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone, salon); };
  const choix = (cle, l) => el("div", { class: "puces egales" }, l.map(([v, texte]) => puce(texte, memo[cle] === v, () => { memo[cle] = v; redessiner(); })));
  const note = el("p", { class: "doux" }), noter = () => { const n = salon?.joueurs?.length ?? 0, m = Moteur.mode(memo.mode, n); note.textContent = n > 1 && m !== memo.mode ? `Vous n'êtes que ${n} : ce sera « Tous ensemble ».` : MODES[memo.mode][1]; };
  zone._arret?.(); zone._arret = salon?.ecouter?.("joueurs", noter); noter();
  zone.classList.add("options");
  zone.replaceChildren(...[
    el("h2", {}, "Façon de jouer"), el("div", { class: "puces" }, Object.entries(MODES).map(([v, [texte]]) => puce(texte, memo.mode === v, () => { memo.mode = v; redessiner(); }))), note,
    el("h2", {}, "Longueur"), choix("longueur", [["courte", "Courte"], ["normale", "Normale"], ["longue", "Longue"]]),
    el("h2", {}, "Temps pour viser"), choix("duree", [[45, "45 s"], [90, "1 min 30"], [0, "Sans limite"]]),
    ...Salon.choixAmbiance(redessiner), el("h2", {}, "Cadrans"),
    el("div", { class: "puces" }, Object.keys(THEMES).filter(permis).map(g => puce(g, actifs().includes(g), () => {
      const l = memo.genres.includes(g) ? memo.genres.filter(x => x !== g) : [...memo.genres, g];
      if (l.some(permis)) memo.genres = l; else signaler("Garde au moins un genre."); redessiner();
    })))].filter(Boolean));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, horloge = 0, avant = null, file = Promise.resolve();
let maj = null, mien = { cle: "", v: 50, pose: false }; // maj : ce qui bouge sans refaire l'écran ; mien : mon aiguille
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const presents = () => s.joueurs.map(j => j.id);
const joue = e => e.gens.some(j => j.id === s.moi);
const monCamp = e => e.gens.find(j => j.id === s.moi)?.camp;

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "longueur-onde", titre: TITRE, min: MIN, max: MAX, reglages: options, memoire: () => ({ vues: memo.vues }) }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.surAction(recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("prive", suivre); s.ecouter("joueurs", suivre);
  s.ecouter("hote", () => { arbitre = null; cle = ""; suivre(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  clearInterval(horloge); horloge = setInterval(tic, 200);
  eveil();
}
function vider() { cle = ""; bilan = null; avant = null; maj = null; if (fenetre.open) fenetre.close(); }
function quitterEcran() { vider(); clearInterval(horloge); veille?.release?.().catch(() => {}); veille = null; accueil(); }
function preparer() { vider(); arbitre = null; Sons.musique("longueur-onde"); montrer("Longueur d'onde", el("div", { class: "vide" }, el("img", { src: OBJET, alt: "", draggable: "false" }), el("p", {}, "On règle les cadrans…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); const e = E();
  const pousse = s.estHote && { indice: ["Changer de guide", "Si le guide ne répond plus."], vise: ["Arrêter de viser", "On garde les aiguilles déjà placées."], pari: ["Arrêter les paris", "On ouvre le cadran."] }[e?.phase];
  Aides.partie([{ texte: "Comment jouer", action: regles }, pousse && { texte: pousse[0], detail: pousse[1], action: () => s?.agir("pousser", { n: e.n }).catch(rate) },
    { texte: "Quitter", detail: "Les autres continuent sans toi.", sur: true, action() { const p = s; if (!p) return; s = null; p.quitter(); quitterEcran(); } }]);
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
// Tout part d'un coup. La cible ne va qu'au guide, avec le numéro de l'état auquel elle correspond.
function envoi(e, a, neuf) { return { etat: e, ...(neuf && { canaux: { arbitre: { membres: [], data: a } } }), ...(neuf && e.phase === "indice" && e.guide && { prives: { [e.guide]: { n: e.n, tour: e.tour, id: e.id, cible: a.cible } } }) }; }
function demarrer() {
  const tous = reserve(), p = Moteur.creer({ gens: s.joueurs, themes: Moteur.trier(tous, [...Salon.dejaVues(s, tous.map(t => t.cle)), ...memo.vues]), mode: Moteur.mode(memo.mode, s.joueurs.length), longueur: memo.longueur, duree: memo.duree });
  arbitre = p.arbitre; noter(p.etat); s.ecrireTout(envoi(p.etat, arbitre, true)).catch(rate);
}
const noter = e => { if (!e.theme) return; const c = e.theme.gauche + " / " + e.theme.droite; if (memo.vues.at(-1) === c) return; memo.vues = [...memo.vues.filter(t => t !== c), c].slice(-300); garder(); };
// Change l'état puis l'envoie, un changement à la fois. agir rend false s'il n'y a rien à changer.
function changer(agir) {
  return file = file.then(async () => {
    for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150); // un nouvel hôte attend un instant les données secrètes
    const a = secret(); if (!a) return; const e = structuredClone(E()), t = JSON.stringify(a);
    if (agir(e, a, s.maintenant()) === false) return;
    s.ecrireTout(envoi(e, a, JSON.stringify(a) !== t)).catch(rate);
  }).catch(x => console.error(x));
}
function recevoir({ de, type, data }) {
  data ??= {}; const bon = e => data.n === e.n;
  if (type === "camp") return changer(e => de === data.id || de === s.hote ? Moteur.changerCamp(e, data.id) : false);
  if (type === "melanger") return changer(e => de === s.hote ? Moteur.remelanger(e) : false);
  if (type === "commencer") return changer((e, a) => de === s.hote && bon(e) ? Moteur.commencer(e, a, presents()) : false);
  if (type === "autre") return changer((e, a) => bon(e) ? Moteur.autre(e, a, de) : false);
  if (type === "indice") return changer((e, a, t) => Moteur.donner(e, de, data, t));
  if (type === "viser") return changer((e, a) => Moteur.viser(e, a, de, data, presents()));
  if (type === "parier") return changer(e => Moteur.parier(e, de, data, presents()));
  if (type === "suite") return changer((e, a) => bon(e) && (de === e.guide || de === s.hote || !presents().includes(e.guide)) ? Moteur.suite(e, a, presents()) : false);
  if (type === "pousser") return changer((e, a, t) => bon(e) && de === s.hote ? Moteur.pousser(e, a, presents(), t) : false);
}
let occupe = false;
function surveiller() {
  if (occupe || !E()?.phase || E().phase === "fin" || !s.joueurs.some(j => j.moi)) return; const a = secret(); if (!a) return;
  if (Moteur.avancer(structuredClone(E()), structuredClone(a), presents(), s.maintenant()) === false) return;
  occupe = true; changer((e, a, t) => Moteur.avancer(e, a, presents(), t)).finally(() => occupe = false);
}

/* ---------- Le cadran ---------- */
// De 0 (à gauche) à 100 (à droite), sur un demi-cercle de centre (200, 200).
const angle = v => 180 - v * 1.8, pt = (r, v) => { const a = angle(v) * Math.PI / 180; return [(200 + r * Math.cos(a)).toFixed(2), (200 - r * Math.sin(a)).toFixed(2)]; };
const part = (r, a, b) => { a = Math.max(0, a); b = Math.min(100, b); return `M200 200L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}Z`; };
let numero = 0;
function cadran({ theme, cible = null, ferme = false, aiguille = null, regler = null }) {
  const id = "c" + ++numero, traits = Array.from({ length: 21 }, (_, i) => `M${pt(i % 5 ? 160 : 154, i * 5)}L${pt(168, i * 5)}`).join("");
  const zone = c => { const [or, trois, deux] = Moteur.ZONES.map(z => z[0]); return `<path class="z2" d="${part(170, c - deux, c + deux)}"/><path class="z3" d="${part(170, c - trois, c + trois)}"/><path class="z4" d="${part(170, c - or, c + or)}"/>`
    + [[c, 4], [c - 6.25, 3], [c + 6.25, 3], [c - 12, 2], [c + 12, 2]].filter(([v]) => v > 1 && v < 99).map(([v, n]) => { const [x, y] = pt(134, v); return `<text x="${x}" y="${y}" class="n${n}" dy=".36em" transform="rotate(${90 - angle(v)} ${x} ${y})">${n}</text>`; }).join(""); };
  const dessin = el("div", { class: "cadran" });
  dessin.innerHTML = `<svg viewBox="0 0 400 226" aria-hidden="true"><defs><clipPath id="${id}"><path d="M30 200a170 170 0 0 1 340 0z"/></clipPath><linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b54f9b"/><stop offset=".22" stop-color="#84276e"/><stop offset="1" stop-color="#4d1540"/></linearGradient><linearGradient id="${id}o" x1="0" x2="1"><stop offset="0" stop-color="#94651c"/><stop offset=".3" stop-color="#f4d48a"/><stop offset=".6" stop-color="#c08a35"/><stop offset="1" stop-color="#f0cc7c"/></linearGradient><linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d3377"/><stop offset="1" stop-color="#5a1a4b"/></linearGradient><radialGradient id="${id}n" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d9a24a"/><stop offset="1" stop-color="#7d5416"/></radialGradient></defs>
<path d="M6 200a194 194 0 0 1 388 0v14a10 10 0 0 1-10 10H16a10 10 0 0 1-10-10z" fill="url(#${id}p)"/><path d="M${pt(186, 14)}A186 186 0 0 1 ${pt(186, 38)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
<path d="M27 201a173 173 0 0 1 346 0z" fill="#17121a" stroke="url(#${id}o)" stroke-width="4"/>
<g clip-path="url(#${id})"><g class="zone">${cible === null ? "" : zone(cible)}</g><path class="traits" d="${traits}"/><g class="volet${ferme ? " ferme" : ""}"><path d="M30 200a170 170 0 0 1 340 0z" fill="url(#${id}v)"/><path class="traits" d="${traits}"/></g></g>
<g class="commune" hidden><path d="M200 200V42" /></g><g class="aiguille" hidden><path d="M194.500 200 198.700 40h2.600l4.200 160z"/></g><circle cx="200" cy="200" r="19" fill="url(#${id}n)"/><circle cx="200" cy="200" r="8" fill="#17121a"/></svg>`;
  const tetes = el("div", { class: "tetes" }); dessin.append(tetes);
  const g = c => dessin.querySelector(c), tourner = (x, v) => { x.toggleAttribute("hidden", v == null); if (v != null) x.style.transform = `rotate(${(v - 50) * 1.8}deg)`; };
  const bords = el("div", { class: "bords" }, el("b", {}, theme.gauche), el("b", {}, theme.droite)), bloc = el("div", { class: "bloc" }, dessin, bords);
  const c = { bloc, v: aiguille,
    poser(v) { c.v = v; tourner(g(".aiguille"), v); dessin.setAttribute("aria-valuenow", Math.round(v ?? 50)); },
    commune(v) { tourner(g(".commune"), v); },
    // Les photos des joueurs sur le bord. Celles qui se touchent s'écartent vers le centre.
    tetes(l) {
      const mis = []; const garde = new Map([...tetes.children].map(x => [x.dataset.id, x]));
      for (const [qui, v] of [...l].sort((a, b) => a[1] - b[1])) {
        let r = 186; while (r > 90 && mis.some(m => Math.hypot(pt(r, v)[0] - m[0], pt(r, v)[1] - m[1]) < 27)) r -= 14; const p = pt(r, v); mis.push(p);
        const x = garde.get(qui) ?? el("span", { "data-id": qui }, avatar(qui)); garde.delete(qui); x.style.left = p[0] / 4 + "%"; x.style.top = p[1] / 2.26 + "%"; if (!x.isConnected) tetes.append(x);
      }
      for (const x of garde.values()) x.remove();
    },
    reveler(cible, vite) { g(".zone").innerHTML = zone(cible); const v = g(".volet"); v.classList.add("ferme"); v.getBoundingClientRect(); if (vite) v.style.transition = "none"; v.classList.remove("ferme"); },
  };
  if (aiguille !== null) c.poser(aiguille);
  if (regler) {
    dessin.classList.add("reglable"); for (const [k, v] of Object.entries({ role: "slider", tabindex: 0, "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": `De « ${theme.gauche} » à « ${theme.droite} »` })) dessin.setAttribute(k, v);
    let tient = false;
    const lire = ev => { const b = dessin.getBoundingClientRect(), x = ev.clientX - b.left - b.width / 2, y = Math.max(0, b.top + b.height * 200 / 226 - ev.clientY); if (Math.hypot(x, y) < b.width * .05) return; c.poser(Math.min(100, Math.max(0, 100 - Math.atan2(y, x) / Math.PI * 100))); regler(c.v, false); };
    dessin.onpointerdown = ev => { if (dessin.classList.contains("fige")) return; tient = true; try { dessin.setPointerCapture(ev.pointerId); } catch {} lire(ev); };
    dessin.onpointermove = ev => { if (tient) lire(ev); };
    dessin.onpointerup = dessin.onpointercancel = () => { if (tient) { tient = false; regler(c.v, true); } };
    dessin.onkeydown = ev => { const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[ev.key]; if (!d || dessin.classList.contains("fige")) return; ev.preventDefault(); c.poser(Math.min(100, Math.max(0, (c.v ?? 50) + d))); regler(c.v, true); };
  }
  return c;
}

/* ---------- Écrans ---------- */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const secretPret = e.phase === "indice" && e.guide === s.moi && s.prive?.n === e.n && s.prive.id === e.id;
  const c = [e.id, e.n, s.hote, secretPret, presents().includes(s.moi)].join(); // après un rechargement, l'état arrive parfois avant la liste des joueurs
   if (c === cle) return maj?.(e); cle = c; maj = null;
  const a = avant, neuf = a?.id !== e.id || a.n !== e.n; avant = { id: e.id, n: e.n, tour: e.tour, phase: e.phase }; if (neuf && fenetre.open) fenetre.close();
  noter(e);
  ({ camps, indice, vise, pari, revele, fin })[e.phase](e, neuf && a?.id === e.id ? a : null); maj?.(e);
}
const envoyer = (type, plus) => ev => { const b = ev.currentTarget; b.disabled = true; s.agir(type, { n: E().n, ...plus }).catch(x => { b.disabled = false; rate(x); }); };
const moment = e => `Tour ${e.tour} sur ${e.total}`;
function score(e, gains = {}) {
  const plus = k => gains[k] ? el("i", {}, "+" + gains[k]) : null;
  if (e.mode === "equipes") return el("div", { class: "score" }, [0, 1].map(c => el("div", { class: `camp${c}` + (c === e.camp ? " vise" : "") }, el("span", {}, CAMPS[c]), el("strong", {}, String(e.scores[c]), plus(c)))));
  if (e.mode === "ensemble") return el("div", { class: "score" }, el("div", { class: "vise" }, el("span", {}, `Objectif : ${e.but} points`), el("strong", {}, String(e.scores.tous), plus("tous"))));
  return null;
}
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const parole = e => el("p", { class: "indice" + (e.indice.length > 24 ? " long" : "") + (e.indice ? "" : " dit") }, e.indice || "Indice donné à voix haute");
const qui = (...t) => el("p", { class: "qui", role: "status" }, ...t);

function camps(e) {
  const hote = s.estHote, bas = el("div", { class: "bas" });
  montrer("Les équipes", el("p", { class: "doux centre" }, hote ? "Touche un joueur pour le changer d'équipe." : "Touche ton nom pour changer d'équipe."),
    el("div", { class: "equipes" }, [0, 1].map(c => el("section", { class: "camp" + c }, el("h2", {}, CAMPS[c]), el("ul", {}, e.gens.filter(j => j.camp === c).map(j => el("li", {}, el("button", { type: "button", disabled: !hote && j.id !== s.moi, onclick: envoyer("camp", { id: j.id }) }, avatar(j.id), el("b", {}, nom(j.id))))))))), bas);
  maj = e => { const ok = Moteur.possible(e, presents()); bas.replaceChildren(...(hote ? [bouton(ok ? "C'est parti" : "Il faut 2 joueurs par équipe", envoyer("commencer"), "fort", { disabled: !ok }), bouton("Mélanger les équipes", envoyer("melanger"), "lien")] : [el("p", {}, `${fiche(s.hote).pseudo} lance quand tout le monde est prêt.`)])); };
}

function indice(e, a) {
  const moi = e.guide === s.moi, cible = moi && s.prive?.n === e.n && s.prive.id === e.id ? s.prive.cible : null;
  if (a) Sons.commun("carte");
  if (!moi) {
    const c = cadran({ theme: e.theme, ferme: true });
    return montrer(moment(e), score(e), el("div", { class: "meneur" }, avatar(e.guide, "grand"), qui(`${nom(e.guide)} cherche un indice`)), c.bloc, el("div", { class: "bas" }, el("p", { class: "doux" }, !joue(e) ? "Tu joueras à la prochaine partie." : e.mode === "equipes" && monCamp(e) !== e.camp ? "Ensuite, tu parieras contre son équipe." : "Ensuite, tu viseras avec ton aiguille.")));
  }
  if (a && !calme.matches) try { navigator.vibrate?.(60); } catch {}
  const c = cadran({ theme: e.theme, cible, ferme: cible === null }), champ = el("input", { class: "champ", maxlength: 60, placeholder: "Ton indice", "aria-label": "Ton indice", autocomplete: "off", enterkeyhint: "send" });
  const aller = bouton("Je l'ai dit à voix haute", ev => envoyer("indice", { texte: champ.value })(ev), "fort", { disabled: cible === null });
  champ.oninput = () => { aller.textContent = champ.value.trim() ? "Envoyer l'indice" : "Je l'ai dit à voix haute"; };
  champ.onkeydown = ev => { if (ev.key === "Enter" && champ.value.trim()) aller.click(); };
  montrer("À toi de guider", score(e), qui("Trouve un indice qui tombe pile dans l'or"), c.bloc, champ,
    el("div", { class: "bas" }, aller, e.refus > 0 ? bouton(`Autre cadran (${e.refus})`, envoyer("autre"), "lien") : null));
  Aides.astuce("longueuronde.guide", "Toi seul vois la zone. Ni nombre, ni mot écrit sur le cadran, et après l'indice tu ne dis plus rien.");
}

const temps = () => el("div", { class: "temps", role: "timer" });
function vise(e, a) {
  const moi = Moteur.viseurs(e, presents()).includes(s.moi), solo = e.mode === "solo", guide = e.guide === s.moi, k = e.id + e.n;
  if (a) Sons.commun("envoye");
  if (mien.cle !== k) { const v = e.aiguilles[s.moi]; mien = { cle: k, v: v ?? 50, pose: v != null, t: 0 }; }
  const cible = guide && s.prive?.tour === e.tour && s.prive.id === e.id ? s.prive.cible : null;
  const partir = ok => { mien.t = Date.now(); return s.agir("viser", { n: e.n, v: mien.v, ok }).catch(rate); };
  const c = cadran({ theme: e.theme, cible, ferme: cible === null, aiguille: moi ? mien.v : null, regler: moi && ((v, lache) => { mien.v = v; mien.pose = true; voir(E()); if (lache && !solo) partir(false); }) });
  const etat = qui(), bas = el("div", { class: "bas" });
  montrer(moment(e), score(e), el("div", { class: "meneur petit" }, avatar(e.guide), parole(e)), c.bloc, e.limite ? temps() : null, etat, bas);
  let dernier = "";
  const voir = e => {
    const l = Moteur.viseurs(e, presents()), faits = l.filter(id => e.faits.includes(id)), pret = faits.includes(s.moi), v = { ...e.aiguilles }; if (moi && !solo) { delete v[s.moi]; if (mien.pose) v[s.moi] = mien.v; }
    const autres = Object.entries(v).filter(([id]) => id !== s.moi); c.tetes(autres);
    if (!moi) c.poser(Moteur.moyenne(Object.values(v))); else c.commune(autres.length ? Moteur.moyenne(Object.values(v)) : null);
    c.bloc.firstChild.classList.toggle("fige", pret);
    etat.textContent = moi && !pret ? solo ? "Place ton aiguille, sans la montrer" : l.length > 1 ? "Discutez, puis place ton aiguille" : "Place ton aiguille" : faits.length ? `${liste(faits.map(nom))} ${faits.length > 1 ? "sont prêts" : faits[0] === s.moi ? "es prêt" : "est prêt"}` : guide ? "Plus un mot, ils visent !" : e.mode === "equipes" ? `${CAMPS[e.camp]} visent` : "Les autres visent";
    const t = [moi, pret, mien.pose, l.length].join(); if (t === dernier) return; dernier = t;
    bas.replaceChildren(moi ? pret ? bouton("Changer mon aiguille", ev => { ev.currentTarget.disabled = true; partir(false); }) : bouton("Valider mon aiguille", ev => { ev.currentTarget.disabled = true; partir(true); }, "fort", { disabled: !mien.pose }) : el("p", { class: "doux" }, guide ? "Garde ton visage le plus neutre possible." : joue(e) ? "Écoute bien, tu paries juste après." : "Tu joueras à la prochaine partie."));
  };
  maj = voir; if (moi) Aides.astuce("longueuronde.vise", solo ? "Glisse ton doigt sur le cadran pour tourner l'aiguille." : "Glisse ton doigt sur le cadran. Le trait doré est la moyenne de l'équipe : c'est lui qui compte.");
}

function pari(e, a) {
  const l = () => Moteur.parieurs(E(), presents()), moi = l().includes(s.moi), c = cadran({ theme: e.theme, ferme: true, aiguille: e.aiguille }), etat = qui(), bas = el("div", { class: "bas" });
  if (a) Sons.commun("suspense"); c.tetes(Object.entries(e.aiguilles));
  const choix = moi && el("div", { class: "cotes" }, [["g", "Plus à gauche", "M15 5l-7 7 7 7"], ["d", "Plus à droite", "M9 5l7 7-7 7"]].map(([v, texte, d]) => { const b = el("button", { type: "button", "data-c": v, onclick: () => { s.agir("parier", { n: e.n, cote: v }).catch(rate); for (const x of choix.children) x.setAttribute("aria-pressed", x === b); Sons.jouer("carte"); } }); b.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; b.append(el("b", {}, texte)); return b; }));
  montrer(moment(e), score(e), el("div", { class: "meneur petit" }, avatar(e.guide), parole(e)), c.bloc, e.limite ? temps() : null, etat, choix, bas);
  maj = e => {
    const tous = l(), n = tous.filter(id => e.paris[id]).length; etat.textContent = moi ? "Où se cache la zone ?" : `${CAMPS[1 - e.camp]} parient contre ${monCamp(e) === e.camp ? "vous" : CAMPS[e.camp].toLowerCase()}`;
    if (choix && e.paris[s.moi]) for (const x of choix.children) x.setAttribute("aria-pressed", x.dataset.c === e.paris[s.moi]);
    bas.replaceChildren(el("p", { class: "doux" }, n ? `${n} sur ${tous.length} ${n > 1 ? "ont" : "a"} parié` : moi ? "1 point si la majorité de ton équipe a raison." : "Ils gagnent 1 point s'ils trouvent le bon côté."));
  };
}

function revele(e, a) {
  const r = e.resultat, solo = e.mode === "solo", c = cadran({ theme: e.theme, ferme: true, aiguille: solo ? e.aiguilles[s.moi] ?? null : e.aiguille }), anime = !!a && !calme.matches;
  c.tetes(Object.entries(e.aiguilles).filter(([id]) => !solo || id !== s.moi));
  const pts = solo ? r.gains[s.moi] ?? 0 : r.gains[e.mode === "equipes" ? e.camp : "tous"], camp = e.mode === "equipes" ? CAMPS[e.camp] : "";
  const mot = solo ? e.guide === s.moi ? "La moyenne des autres" : pts === 4 ? "En plein dans l'or !" : pts ? "Pas loin" : e.aiguilles[s.moi] == null ? "Pas d'aiguille, pas de point" : "À côté"
    : e.aiguille === null ? "Personne n'a visé" : pts === 4 ? "En plein dans l'or !" : pts === 3 ? "Tout près !" : pts === 2 ? "Limite, mais ça compte" : "Complètement à côté";
  const suivant = e.tour >= e.total ? "Voir le résultat" : "Tour suivant", peut = e.guide === s.moi || s.estHote;
  const texte = e.mode === "equipes" && r.pari ? r.bon ? `Et ${CAMPS[1 - e.camp].toLowerCase()} ont parié du bon côté : 1 point.` : pts === 4 ? "Le pari ne rapporte rien contre un 4." : `Le pari de ${CAMPS[1 - e.camp].toLowerCase().replace("les ", "l'équipe des ")} est raté.` : e.mode === "equipes" && e.aiguille !== null ? "Pas de pari gagnant : il faut une majorité." : "";
  const suite = el("div", { class: "suite" + (anime ? " tard" : "") }, el("p", { class: "gain" + (pts === 4 ? " or" : "") }, `+${pts}`, el("small", {}, camp && el("span", {}, camp), mot)), texte && el("p", { class: "doux centre" }, texte),
    solo && el("ul", { class: "table" }, e.gens.filter(j => j.id in r.gains).sort((x, y) => r.gains[y.id] - r.gains[x.id]).map(j => el("li", {}, avatar(j.id), el("b", {}, nom(j.id)), el("em", {}, "+" + r.gains[j.id])))));
  montrer(moment(e), score(e, anime ? {} : r.gains), el("div", { class: "meneur petit" }, avatar(e.guide), parole(e)), c.bloc, suite,
    el("div", { class: "bas" }, peut ? bouton(suivant, envoyer("suite"), "fort") : el("p", { class: "doux" }, `${nom(e.guide)} ou l'hôte passe au tour suivant.`)));
  if (!anime) { if (a) Sons.commun("revele"); return c.reveler(r.cible, true); }
  Sons.commun("revele"); setTimeout(() => { if (s && E()?.n === e.n) c.reveler(r.cible); }, 350);
  setTimeout(() => { if (!s || E()?.n !== e.n || !suite.isConnected) return; suite.classList.remove("tard"); scene.querySelector(".score")?.replaceWith(score(e, r.gains)); if (solo && e.guide !== s.moi || !solo) (solo ? Sons.jouer : Sons.commun)(pts === 4 ? "applaudir" : pts ? "piece" : "faux"); }, 1650);
}

function fin(e) {
  const moi = e.gagnants.includes(s.moi), egal = e.mode === "equipes" && e.scores[0] === e.scores[1];
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (joue(e) && e.tour) { Compte.terminer(JEU, moi, { points: e.mode === "equipes" ? e.scores[monCamp(e)] : e.mode === "solo" ? e.scores[s.moi] : e.scores.tous }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  if (e.tour) Sons.fin(e.id, joue(e) ? moi : undefined);
  const lignes = e.mode === "equipes" ? [0, 1].sort((x, y) => e.scores[y] - e.scores[x]).map(c => el("li", { class: `camp${c}` }, el("div", {}, el("b", {}, CAMPS[c]), el("small", {}, liste(e.gens.filter(j => j.camp === c).map(j => nom(j.id))))), el("strong", {}, String(e.scores[c]))))
    : e.mode === "solo" ? [...e.gens].sort((x, y) => e.scores[y.id] - e.scores[x.id]).map(j => el("li", { class: e.gagnants.includes(j.id) ? "moi" : "" }, avatar(j.id), el("b", {}, nom(j.id)), el("strong", {}, String(e.scores[j.id])))) : [];
  const phrase = !e.tour || e.tour < e.total && e.mode === "ensemble" ? "La partie s'arrête là, il manque des joueurs" : e.mode === "ensemble" ? moi || e.gagnants.length ? "Vous êtes sur la même longueur d'onde !" : "Vous ne captez pas la même radio" : egal ? "Égalité parfaite !" : e.mode === "equipes" ? `${CAMPS[e.scores[0] > e.scores[1] ? 0 : 1]} gagnent !` : e.gagnants.length > 1 ? `${liste(e.gagnants.map(nom))} gagnent !` : moi ? "Tu gagnes la partie !" : e.gagnants.length ? `${nom(e.gagnants[0])} gagne la partie !` : "Personne n'a marqué";
  montrer("Résultat", el("div", { class: "vide court" }, el("img", { src: OBJET, alt: "", draggable: "false" })), el("h2", { class: "centre grand" }, phrase),
    e.mode === "ensemble" && el("p", { class: "gain" + (e.gagnants.length ? " or" : "") }, String(e.scores.tous), el("small", {}, el("span", {}, `points sur ${4 * e.total}`), `Il en fallait ${e.but}`)),
    lignes.length > 0 && el("ol", { class: "liste scores" }, lignes), bilan,
    el("div", { class: "bas" }, s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", { role: "status" }, `${fiche(s.hote).pseudo} peut relancer une partie.`)));
}

/* ---------- L'heure ---------- */
function tic() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.phase) return;
  if (s.estHote) surveiller();
  if (!e.limite) return; const reste = (e.limite - s.maintenant()) / 1000, zone = scene.querySelector(".temps"), n = Math.max(0, Math.ceil(reste)), concerne = e.phase === "pari" ? Moteur.parieurs(e, presents()) : Moteur.viseurs(e, presents());
  if (zone) { const t = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; if (zone.textContent !== t) zone.textContent = t; zone.classList.toggle("presse", n <= 10); }
  if (concerne.includes(s.moi)) Sons.decompte(e.id + e.n, n);
  // Chacun pour soi : une aiguille placée mais pas validée part toute seule à la fin du temps.
  if (reste <= 0 && e.phase === "vise" && e.mode === "solo" && mien.cle === e.id + e.n && mien.pose && !mien.fini && !e.faits.includes(s.moi) && concerne.includes(s.moi)) { mien.fini = true; s.agir("viser", { n: e.n, v: mien.v, ok: true }).catch(rate); }
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
