// Les téléphones du « Plus proche gagne ». Les règles sont dans moteur.js, le grand écran dans ecran.js.
{
const JEU = "Le plus proche", NOM = "Le plus proche gagne", MIN = 2, MAX = 12, CLE = "longduzeub.plusproche";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const THEMES = Object.keys(QUESTIONS);

let memo = { themes: THEMES, total: 10, vues: [], comptee: "", rep: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => QUESTIONS[t]); if (!memo.themes.length) memo.themes = [...THEMES];
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const objet = theme => { const e = el("div", { class: "objet" }); e.innerHTML = Objets.svg(theme); return e; };
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const insecable = t => t.replace(/ ([?!:»])/g, "\u00a0$1"), pause = ms => new Promise(ok => setTimeout(ok, ms));
const points = n => `${n} point${n > 1 ? "s" : ""}`, ieme = n => n === 1 ? "1er" : n + "e";
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(NOM, Accueil.creer({ teinte: "#8f2236", photo: "../commun/photos/plus-proche.jpg", film: { src: "../commun/scenes/plus-proche", bruits: [[1, "impact"], [1.42, "impact"], [1.9, "piece"]] }, nom: "Le plus proche gagne", phrase: "Combien pèse un éléphant\u00a0? Vise au plus juste.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "La TV et un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Sur la TV", action: surTV }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["La TV pose une question dont la réponse est un nombre.",
    "Tu as 45 secondes pour régler ton curseur et valider, sans rien dire.",
    "La TV montre toutes les réponses, puis la bonne. Les trois plus proches marquent 3, 2 et 1 points. Le dernier ne marque jamais.",
    "Pile dessus, tu gagnes 2 points de plus. La dernière question compte double."]), bouton("Compris", () => fenetre.close(), "fort"));
}
function surTV() {
  ouvrir(el("h2", {}, "Sur la TV"), Accueil.regles([`Dans le navigateur de la TV, ou d'un ordinateur branché dessus, ouvre ${Salon.adresseTV}`, "Entrez sur vos téléphones le code affiché à l'écran.", "Sans TV, on peut jouer quand même : tout s'affiche aussi sur les téléphones."]), bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
function options(zone) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte), redessiner = () => { garder(); options(zone); };
  zone.classList.add("options");
  zone.replaceChildren(el("h2", {}, "Nombre de questions"), el("div", { class: "puces egales" }, [6, 10, 15].map(n => puce(n, memo.total === n, () => { memo.total = n; redessiner(); }))),
    el("h2", {}, "Thèmes"), el("div", { class: "puces" }, THEMES.map(t => puce(t, memo.themes.includes(t), () => {
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))));
}

/* ---------- Partie ---------- */
let s = null, L = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, zoneBas = null, horloge = null, valeur = null, envoi = 0, geste = 0;
const E = () => s && L?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo, avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "plus-proche", titre: NOM, min: MIN, max: MAX, tv: true, reglages(zone, salon) { Tele.lier(salon); options(zone); } }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); preparer(); L.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  L.quand("etat", suivre); s.ecouter("canaux", verifier);
  s.ecouter("hote", () => { arbitre = null; suivre(); if (E()?.phase) pied(); verifier(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase) pied(); verifier(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; clearInterval(horloge); horloge = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; zoneBas = null; if (fenetre.open) fenetre.close(); montrer(NOM, el("div", { class: "vide" }, el("img", { src: "../commun/objets/plus-proche.png", alt: "" }), el("p", {}, "La partie commence…"))); clearInterval(horloge); horloge = setInterval(tic, 200); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Côté hôte : son téléphone garde les réponses et compte les points. */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = etat => L.ecrire(etat, { canaux: { arbitre: { membres: [], data: arbitre } } });
function demarrer() {
  const questions = Moteur.tirer(QUESTIONS, memo.themes, memo.vues, memo.total + Moteur.RESERVE), p = Moteur.creer({ gens: s.joueurs, questions, total: memo.total, maintenant: L.maintenant() });
  const jouees = questions.slice(0, memo.total).map(q => q.texte);
  memo.vues = [...memo.vues.filter(q => !jouees.includes(q)), ...jouees]; garder();
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()); if (agir(e, a, L.maintenant()) !== false) return publier(e);
}
const presents = () => s.joueurs.map(j => j.id);
async function recevoir({ de, type, data }) {
  if (type === "reponse" && s?.estHote) return changer((e, a, m) => { if (!Moteur.repondre(e, a, de, data)) return false; if (Moteur.complet(e, presents())) Moteur.reveler(e, a, m + 800); });
}
let verifie = 0;
function verifier() {
  const e = E(); if (!s?.estHote || e?.phase !== "question" || !s.joueurs.some(j => j.moi) || Date.now() < verifie) return;
  // Trois secondes de plus que le chrono : le temps que les derniers curseurs arrivent tout seuls.
  if (Moteur.complet(e, presents()) || L.maintenant() > e.fin + 3000) { verifie = Date.now() + 2000; changer((x, a, m) => x.tour === e.tour ? Moteur.reveler(x, a, m + 500) : false); }
}

/* ---- Écrans */
// Sans TV, le téléphone montre la réponse après un court suspense.
const attente = e => e.revele.t0 + (L.lienTV === "absente" ? 1500 : Moteur.rythme(Object.keys(e.revele.rep).length).resultat + 700);
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E(); if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const secretTV = e.phase === "revele" && L.maintenant() < attente(e), c = [e.id, e.tour, e.phase, secretTV].join();
  if (c === cle) { if (e.phase === "question") pied(); return; }
  cle = c; if (fenetre.open) fenetre.close(); Sons.commun(e.phase === "question" ? "nouvelle" : secretTV ? "suspense" : e.phase === "fin" ? null : "revele");
  if (e.phase === "question") question(e); else if (e.phase === "fin") fin(e); else if (secretTV) regarder(e); else resultat(e);
}
// Le chrono, l'envoi automatique du curseur à la fin du temps, et la fin du suspense.
function tic() {
  const e = E(); if (!s || s.phase !== "jeu" || !e?.phase) return;
  if (e.phase === "revele") return suivre(); if (e.phase !== "question") return;
  const reste = e.fin - L.maintenant(), barre = scene.querySelector(".temps");
  if (barre) { barre.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, reste / Moteur.DUREE))})`; barre.classList.toggle("vite", reste < 10000); Sons.decompte(cle, Math.ceil(reste / 1000)); }
  if (reste <= 0 && valeur !== null && !maReponse(e)) envoyer();
  // La réponse n'est pas arrivée chez l'hôte (coupure) : on la renvoie.
  const r = maReponse(e); if (r && !e.faits.includes(s.moi) && Date.now() - envoi > 4000) transmettre(r);
  verifier();
}
const entete = e => `Question ${e.numero} sur ${e.total}`;
const maReponse = e => memo.rep?.id === e.id && memo.rep.tour === e.tour ? memo.rep : null;

function question(e) {
  zoneBas = el("div", { class: "bas" }); valeur = maReponse(e)?.valeur ?? null;
  montrer(entete(e), el("div", { class: "temps" }, el("i")), el("div", { class: "enonce" }, objet(e.q.theme), e.double && el("span", { class: "double" }, "Points doublés"), el("h2", {}, insecable(e.q.texte).split(" ").flatMap(m => [el("span", { class: "mot" }, m), " "]))), curseur(e), zoneBas);
  pied(); tic();
}
function curseur(e) {
  const q = e.q, n = Math.round((q.max - q.min) / q.pas), fige = () => maReponse(e) || E()?.tour !== e.tour || e.faits.includes(s.moi);
  const lu = el("output", { class: "lu" }), plein = el("div", { class: "plein" }), rond = el("div", { class: "bouton" });
  const c = el("div", { class: "curseur", role: "slider", tabindex: "0", "aria-label": "Ta réponse", "aria-valuemin": q.min, "aria-valuemax": q.max }, plein, rond);
  const dessiner = () => {
    const p = valeur === null ? .5 : (valeur - q.min) / (q.max - q.min), t = valeur === null ? "?" : Moteur.mesure(valeur, q);
    plein.style.width = `calc(${p * 100}% + 6px)`; rond.style.left = p * 100 + "%"; lu.textContent = t; lu.className = "lu" + (t.length > 11 ? " long" : "") + (valeur === null ? " rien" : ""); c.classList.toggle("neuf", valeur === null);
    if (valeur !== null) { c.setAttribute("aria-valuenow", valeur); c.setAttribute("aria-valuetext", t); }
  };
  const mettre = v => { if (fige()) return; const avant = valeur; valeur = Math.max(q.min, Math.min(q.max, Moteur.arrondir(v, q.pas))); if (valeur !== avant) { dessiner(); Sons.jouer("tic", { volume: .5 }); } if (avant === null) pied();
    if (Date.now() - geste > 350 && !L.lent && L.lienTV !== "absente") { geste = Date.now(); L.vif("tv", "regle"); } };
  const milieu = () => valeur ?? (q.min + q.max) / 2, large = Math.max(1, Math.round(n / 50)) * q.pas;
  // Toucher le rond ne le fait pas sauter ; toucher ailleurs sur la règle l'amène sous le doigt.
  let prise = null;
  c.onpointerdown = ev => { if (fige()) return; ev.preventDefault(); c.focus({ preventScroll: true }); c.setPointerCapture(ev.pointerId); const r = c.getBoundingClientRect(), x = r.left + (milieu() - q.min) / (q.max - q.min) * r.width; prise = Math.abs(ev.clientX - x) < 36 ? ev.clientX - x : 0; c.classList.add("tenu"); c.onpointermove(ev); };
  c.onpointermove = ev => { if (prise === null) return; const r = c.getBoundingClientRect(); mettre(q.min + Math.max(0, Math.min(1, (ev.clientX - prise - r.left) / r.width)) * (q.max - q.min)); };
  c.onpointerup = c.onpointercancel = () => { prise = null; c.classList.remove("tenu"); };
  c.onkeydown = ev => { const d = { ArrowRight: q.pas, ArrowUp: q.pas, ArrowLeft: -q.pas, ArrowDown: -q.pas, PageUp: large, PageDown: -large }[ev.key]; if (d) { ev.preventDefault(); mettre(milieu() + d); } };
  const cran = (texte, sens, dit) => { // un appui : un cran ; maintenu : de plus en plus vite
    let t; const stop = () => { clearTimeout(t); t = null; }, aller = k => { mettre(milieu() + sens * q.pas * (k > 25 ? 10 : k > 12 ? 4 : 1)); t = setTimeout(aller, k ? Math.max(40, 130 - k * 6) : 380, k + 1); };
    const b = el("button", { type: "button", class: "fin", "aria-label": dit, onpointerdown(ev) { ev.preventDefault(); stop(); aller(0); }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop, oncontextmenu: ev => ev.preventDefault(), onclick(ev) { if (!ev.detail) mettre(milieu() + sens * q.pas); } }, texte); return b;
  };
  dessiner();
  return el("div", { class: "reglage" }, lu, c, el("div", { class: "bouts" }, el("span", {}, Moteur.mesure(q.min, q)), cran("−", -1, "Un peu moins"), cran("+", 1, "Un peu plus"), el("span", {}, Moteur.mesure(q.max, q))));
}
function transmettre({ tour, valeur }) { envoi = Date.now(); L.envoyer("hote", "reponse", { tour, valeur }); }
function envoyer() {
  const e = E(); if (valeur === null || maReponse(e)) return;
  Sons.jouer("envoye"); memo.rep = { id: e.id, tour: e.tour, valeur }; garder(); transmettre(memo.rep); pied();
}
function pied() {
  const e = E(); if (!zoneBas?.isConnected || !e?.phase) return;
  if (e.phase === "revele") return piedResultat(e); if (e.phase === "fin") return piedFin();
  const fait = maReponse(e) || e.faits.includes(s.moi), attendus = s.joueurs.filter(j => !e.faits.includes(j.id) && !(j.moi && fait) && e.gens.some(g => g.id === j.id));
  scene.querySelector(".reglage")?.classList.toggle("fige", !!fait);
  zoneBas.replaceChildren(...[
    fait ? el("p", { role: "status" }, attendus.length > 3 ? `C'est noté ! Il manque ${attendus.length} réponses.` : attendus.length ? `C'est noté ! On attend ${liste(attendus.map(j => j.pseudo))}.` : "C'est noté !")
      : bouton(valeur === null ? "Déplace le curseur" : "Valider", envoyer, "fort", { disabled: valeur === null }),
    s.estHote && !e.faits.length && !fait && bouton("Changer de question", () => changer((x, a, m) => x.tour === e.tour ? Moteur.suivante(x, a, m, true) : false), "lien")].filter(Boolean));
}

function regarder(e) {
  const r = e.revele.rep[s.moi]; zoneBas = null;
  montrer(entete(e), el("div", { class: "vide" }, objet(e.q.theme), el("p", { class: "doux" }, r ? "Tu as répondu" : "Tu n'as pas répondu à temps."), r && el("b", {}, Moteur.mesure(r.valeur, e.q)), el("p", {}, L.lienTV === "absente" ? "Et la bonne réponse est…" : "Regarde la TV !")));
}
function resultat(e) {
  const r = e.revele, q = e.q, moi = r.rep[s.moi], ids = Object.keys(r.rep).sort((a, b) => r.rep[a].ecart - r.rep[b].ecart);
  if (moi?.gain) Sons.jouer("piece", { dans: .3 });
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), el("p", { class: "centre doux" }, insecable(q.texte)), el("div", { class: "bonne" }, el("b", {}, Moteur.mesure(r.bonne, q)), el("span", {}, insecable(r.info))),
    el("p", { class: "moi" + (moi?.gain ? " oui" : "") }, !moi ? "Tu n'as pas répondu à temps" : moi.gain ? `${moi.pile ? "Pile dessus" : ieme(moi.rang + 1)} ! +${points(moi.gain)}` : `${ieme(moi.rang + 1)}, pas de point cette fois`),
    ids.length > 0 && el("ul", { class: "liste resultats" }, ids.map(id => el("li", { class: r.rep[id].rang ? "" : "premier" }, avatar(id), el("div", {}, el("b", {}, nom(id)), el("small", {}, `${Moteur.mesure(r.rep[id].valeur, q)}, ${Moteur.ecartTexte(r.rep[id], q)}`)), el("strong", {}, r.rep[id].gain ? "+" + r.rep[id].gain : "0")))), zoneBas);
  pied();
}
function piedResultat(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Question suivante" : "Voir le podium", ev => { ev.currentTarget.disabled = true; changer((x, a, m) => x.tour === e.tour ? Moteur.suivante(x, a, m) : false); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}
function fin(e) {
  Sons.fin(e.id, e.gagnants.includes(s.moi));
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const g = e.gagnants; zoneBas = el("div", { class: "bas" });
  montrer("Classement", g.length > 0 && el("div", { class: "gagnants" }, g.slice(0, 4).map(id => avatar(id, "geant"))),
    el("h2", { class: "centre" }, !g.length ? "Personne n'a marqué" : g.length > 1 ? `${liste(g.map(nom))}, à égalité` : g[0] === s.moi ? "Tu as gagné !" : `${nom(g[0])} a gagné !`),
    el("ol", { class: "liste resultats" }, Moteur.classement(e).map(j => el("li", { class: g.includes(j.id) ? "premier" : "" }, avatar(j.id), el("div", {}, el("b", {}, nom(j.id)), el("small", {}, ieme(Moteur.place(e, j.id)))), el("strong", {}, points(e.points[j.id]))))), bilan, zoneBas);
  pied();
}
function piedFin() { zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`)); }

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
