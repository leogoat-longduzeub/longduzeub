// Les écrans du « Menteur ». Les règles sont dans moteur.js, les questions dans questions.js.
{
const JEU = "Le menteur", MIN = 3, MAX = 16, CLE = "longduzeub.menteur";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
const THEMES = Object.keys(QUESTIONS);
let memo = { themes: THEMES, tours: 2, duree: 0, ecrit: false, vues: [], comptee: "", vote: null, choix: null, locaux: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => QUESTIONS[t]);
if (!memo.themes.length) memo.themes = [...THEMES];
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const masque = () => el("img", { class: "masque", src: "../commun/objets/menteur.png", alt: "" });
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
let retour = null; // ce que fait la flèche hors partie (null : retour au menu)
function accueil() {
  retour = null; const gardee = Locale.lire();
  montrer("Le menteur", Accueil.creer({ teinte: "#4d2a6e", photo: "../commun/photos/menteur.jpg", nom: "Le menteur", phrase: "Une question, une histoire. Vraie ou inventée ?", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [gardee && { icone: "reprendre", texte: "Reprendre la partie", detail: "Là où vous en étiez", action: () => jouerLocal(gardee), fort: true },
      { icone: "chacun", texte: "Un téléphone chacun", detail: "Ensemble ou à distance", action: jouer, fort: !gardee }, { icone: "seul", texte: "Un seul téléphone", detail: "On se le passe", action: preparerLocal }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Chacun son tour, un joueur reçoit une question et choisit en secret : dire la vérité ou bluffer.",
    "Il raconte sa réponse à voix haute. Les autres peuvent le cuisiner, puis votent : vérité ou bluff ?",
    "Deviner juste rapporte 1 point. Le menteur gagne 1 point par personne trompée, même en disant la vérité."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
function options(zone, seul = false) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const regler = champs => { Object.assign(memo, champs); garder(); options(zone, seul); };
  zone.classList.add("options");
  zone.replaceChildren(...[
    el("h2", {}, "Combien de fois chacun raconte"),
    el("div", { class: "puces egales" }, [1, 2, 3].map(n => puce(`${n} fois`, memo.tours === n, () => regler({ tours: n })))),
    !seul && el("h2", {}, "Temps pour raconter et voter"),
    !seul && el("div", { class: "puces egales" }, [[0, "Libre"], [60, "1 min"], [120, "2 min"]].map(([n, t]) => puce(t, memo.duree === n, () => regler({ duree: n })))),
    el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, THEMES.map(t => puce(t, memo.themes.includes(t), () => {
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      l.length ? regler({ themes: l }) : signaler("Garde au moins un thème.");
    }))),
    !seul && el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo.ecrit), onclick: () => regler({ ecrit: !memo.ecrit }) },
      el("span", {}, el("b", {}, "Réponses écrites"), el("small", {}, memo.ecrit ? "Pour jouer à distance : la réponse s'affiche chez tous." : "Coupé : on raconte à voix haute.")), el("i"))].filter(Boolean));
}

/* ---------- Un seul téléphone ---------- */
const Locale = {
  CLE: CLE + ".locale",
  lire() { try { return JSON.parse(localStorage.getItem(this.CLE)); } catch { return null; } },
  ecrire(p) { try { p ? localStorage.setItem(this.CLE, JSON.stringify(p)) : localStorage.removeItem(this.CLE); } catch {} },
};
let groupe = [];
function preparerLocal() {
  retour = accueil;
  const m = Compte.moi(), moi = { id: "moi", pseudo: m.pseudo || "Moi", photo: m.photo, style: m.style };
  // Le propriétaire du téléphone est « moi » ; les amis du groupe gardent leur identifiant, pour retrouver leur photo.
  let gens = (memo.locaux ?? [{ id: "moi" }]).map(j => j.id === "moi" ? moi : j);
  const champ = el("input", { class: "champ", id: "prenom", maxlength: 16, autocomplete: "off", placeholder: "Prénom", "aria-label": "Prénom du joueur", enterkeyhint: "done" });
  const ul = el("ul", { class: "liste" }), amis = el("div", { class: "puces" }), zone = el("div"), mot = el("p", { role: "status" });
  const lancer = bouton("Lancer la partie", () => jouerLocal({ joueurs: gens }), "fort");
  const mettre = l => { gens = l; memo.locaux = gens.map(({ id, pseudo }) => ({ id, pseudo })); garder(); dessiner(); };
  const ajouter = j => {
    if (gens.length >= MAX) return signaler(`${MAX} joueurs au maximum.`);
    if (gens.some(x => x.pseudo.toLowerCase() === j.pseudo.toLowerCase())) return signaler(`${j.pseudo} est déjà dans la liste.`);
    mettre([...gens, j]); return true;
  };
  const dessiner = () => {
    gens = gens.map(j => groupe.find(g => g.id === j.id) ?? j);
    ul.replaceChildren(...gens.map(j => el("li", {}, el("span", { class: "av" }, Compte.avatar(j)), el("b", { class: "nom" }, j.pseudo), el("button", { type: "button", class: "oter", "aria-label": "Retirer " + j.pseudo, onclick: () => mettre(gens.filter(x => x.id !== j.id)) }, "×"))));
    amis.replaceChildren(...[moi, ...groupe].filter(g => !gens.some(j => j.id === g.id)).map(g => el("button", { type: "button", class: "puce", onclick: () => ajouter(g) }, "+ " + g.pseudo)));
    amis.hidden = !amis.children.length; lancer.disabled = gens.length < MIN;
    mot.textContent = gens.length < MIN ? `Il faut au moins ${MIN} joueurs.` : `${gens.length} joueurs prêts.`;
  };
  options(zone, true); dessiner();
  montrer("Qui joue ?", ul, amis, el("form", { class: "ajout", onsubmit(ev) { ev.preventDefault(); const p = champ.value.trim().replace(/\s+/g, " "); if (p && ajouter({ id: "p" + Date.now().toString(36) + Moteur.hasard(1e6), pseudo: p })) champ.value = ""; champ.focus(); } }, champ, el("button", { class: "btn" }, "Ajouter")), zone, el("div", { class: "bas" }, mot, lancer));
  if (Compte.groupe()) Compte.joueurs().then(l => { groupe = l.filter(j => !j.toi).map(({ id, pseudo, photo, style }) => ({ id, pseudo, photo, style })); if (ul.isConnected) dessiner(); }).catch(() => {});
}
// Une partie sur un seul téléphone imite un salon dont ce téléphone est l'hôte. s.moi est le joueur qui tient le téléphone.
function jouerLocal({ joueurs, etat, arbitre: secrets }) {
  arbitre = null; cle = ""; bilan = null; zoneBas = null; retour = null;
  s = { local: true, phase: "jeu", estHote: true, moi: null, joueurs, etat, canaux: { arbitre: secrets }, maintenant: () => Date.now(),
    get prive() { return this.canaux.arbitre && this.etat?.phase === "choix" ? Moteur.fiche(this.etat, this.canaux.arbitre) : null; },
    async ecrireTout({ etat, canaux }) { this.etat = etat; this.canaux.arbitre = canaux.arbitre.data; Locale.ecrire(etat.phase === "fin" ? null : { joueurs, etat, arbitre: this.canaux.arbitre }); suivre(); },
    agir(type, data) { return recevoir({ de: this.moi, type, data }); },
    async rejouer() { s = null; preparerLocal(); }, quitter() {} };
  if (etat) suivre(); else demarrer();
  eveil();
}
// Le menteur prend le téléphone, choisit, raconte, puis note les votes des autres.
function donner(e) {
  const j = fiche(e.menteur); s.moi = null; zoneBas = el("div", { class: "bas" });
  montrer(entete(e), el("div", { class: "vide" }, el("p", { class: "doux" }, "Donne le téléphone à"), avatar(e.menteur, "geant"), el("b", { class: "passe" }, j.pseudo)), zoneBas);
  zoneBas.append(bouton(`Je suis ${j.pseudo}`, () => { s.moi = e.menteur; choisir(e); }, "fort"), bouton("Passer son tour", () => sauter(e), "lien"));
}
function noter(e) {
  const votes = {}, fini = bouton("Révéler", () => changer((x, a) => {
    if (x.tour !== e.tour || x.phase !== "recit") return false;
    for (const [id, bluff] of Object.entries(votes)) Moteur.voter(x, a, id, { tour: x.tour, bluff });
    return Moteur.reveler(x, a);
  }), "fort", { disabled: true });
  const lignes = Moteur.votants(e).map(j => {
    const duel = [[false, "Vérité"], [true, "Bluff"]].map(([v, t]) => el("button", { type: "button", class: v ? "faux" : "vrai", "aria-pressed": "false", "aria-label": `${j.pseudo} dit ${t.toLowerCase()}`, onclick(ev) {
      votes[j.id] = v; Sons.jouer("clic"); for (const b of duel) b.setAttribute("aria-pressed", String(b === ev.currentTarget)); fini.disabled = Object.keys(votes).length < lignes.length;
    } }, t));
    return el("li", {}, avatar(j.id), el("b", {}, fiche(j.id).pseudo), el("div", { class: "duel" }, duel));
  });
  zoneBas = el("div", { class: "bas" }, fini);
  montrer(entete(e), question(e, `${fiche(e.menteur).pseudo} raconte`), el("p", { class: "centre doux" }, "Raconte à voix haute. À trois, tout le monde lève le pouce pour la vérité ou le baisse pour le bluff. Note les votes ici."), el("ul", { class: "liste votes" }, lignes), zoneBas);
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, zoneBas = null, choix = null, tic = 0;
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const entete = e => `Histoire ${e.tour + 1} sur ${e.total}`;
const meme = (m, e) => m?.id === e.id && m.tour === e.tour;

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "menteur", titre: "Le menteur", min: MIN, max: MAX, reglages: z => options(z), memoire: () => memo }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; arbitre = null; preparer();
  s.surAction(recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("prive", suivre); s.ecouter("canaux", verifier);
  s.ecouter("hote", () => { arbitre = null; suivre(); pied(); verifier(); });
  s.ecouter("joueurs", () => { suivre(); pied(); verifier(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Un téléphone chacun » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function vider() { cle = ""; bilan = null; arbitre = null; clearInterval(tic); Sons.baisser(false); if (fenetre.open) fenetre.close(); }
function quitterEcran() { vider(); veille?.release?.().catch(() => {}); veille = null; accueil(); }
function preparer() { vider(); montrer("Le menteur", el("div", { class: "vide" }, masque(), el("p", {}, "L'hôte choisit les questions…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) { if (retour) { ev.preventDefault(); retour(); } return; } ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, s.local ? E().phase === "fin" ? "Le classement ne sera plus affiché." : "Elle reste sur ce téléphone, vous pourrez la reprendre." : "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
// La question du tour ne part qu'au menteur ; celle du tour d'avant s'efface.
function publier(etat) {
  const prives = etat.phase === "choix" ? { [etat.menteur]: Moteur.fiche(etat, arbitre) } : {};
  return s.ecrireTout({ etat, prives, canaux: { arbitre: { membres: [], data: arbitre } } }).catch(rate);
}
function demarrer() {
  const total = memo.tours * s.joueurs.length, toutes = memo.themes.flatMap(t => QUESTIONS[t]);
  const questions = Moteur.tirer(toutes, [...Salon.dejaVues(s, toutes), ...memo.vues], total * (1 + Moteur.CHANGES)), p = Moteur.creer({ gens: s.joueurs, questions, tours: memo.tours, duree: s.local ? 0 : memo.duree, ecrit: !s.local && memo.ecrit });
  arbitre = p.arbitre; publier(p.etat);
}
function vue(ligne) { memo.vues = [...memo.vues.filter(q => q !== ligne), ligne].slice(-1000); garder(); }
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
// Un nouvel hôte peut attendre un instant avant de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()); if (agir(e, a) !== false) return publier(e);
}
async function recevoir({ de, type, data }) {
  data ??= {};
  if (type === "autre") return changer((e, a) => { const q = a.questions[a.pos % a.questions.length]; if (!Moteur.changerQuestion(e, a, de, data)) return false; vue(q); });
  if (type === "pret") return changer((e, a) => { if (!Moteur.pret(e, a, de, data, s.maintenant())) return false; vue(a.questions[a.pos % a.questions.length]); });
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data)) return false; if (Moteur.complet(e, s.joueurs.map(j => j.id))) Moteur.reveler(e, a); });
}
const presents = () => s.joueurs.map(j => j.id);
function verifier() { if (s?.estHote && !s.local && E()?.phase === "recit" && s.joueurs.some(j => j.moi) && Moteur.complet(E(), presents())) changer((e, a) => Moteur.complet(e, presents()) ? Moteur.reveler(e, a) : false); }
const reveler = e => changer((x, a) => x.tour === e.tour ? Moteur.reveler(x, a) : false);
const sauter = e => changer((x, a) => x.tour === e.tour && x.phase === e.phase ? Moteur.suivant(x, a) : false);

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const p = e.phase === "choix" && e.menteur === s.moi && meme(s.prive, e) ? s.prive : null;
  const c = [e.id, e.tour, e.phase, p?.question ?? ""].join("|");
  if (c === cle) return pied();
  const direct = cle.startsWith([e.id, e.tour, "recit"].join("|")), nouveau = !cle.startsWith([e.id, e.tour, e.phase].join("|"));
  cle = c; clearInterval(tic); if (fenetre.open) fenetre.close();
  if (s.local && (e.phase === "verdict" || e.phase === "fin")) s.moi = null; // le téléphone est posé, il n'est à personne
  Sons.baisser(e.phase === "recit");
  if (e.phase === "choix") {
    if (nouveau) Sons.commun("papier");
    if (s.local) return s.moi === e.menteur && !nouveau ? choisir(e) : donner(e);
    return p ? choisir(e) : attendre(e);
  }
  if (e.phase === "recit") { if (nouveau) Sons.commun("carte"); return s.local ? noter(e) : raconter(e); }
  if (e.phase === "verdict") return verdict(e, c, direct && !calme.matches);
  fin(e);
}
// Un caractère invisible après le trait d'union : « as-tu » ne se coupe plus en fin de ligne.
const insecable = t => t.replace(/-/g, "-\u2060");
const question = (e, qui, plus = "") => el("div", { class: "question " + plus }, qui && el("span", { class: "qui" }, qui), el("h2", {}, insecable(e.question)));
// Les deux grandes touches, pour choisir comme pour voter.
function touches(textes, choisi) {
  return el("div", { class: "choix" }, [false, true].map(v => el("button", { type: "button", class: "touche " + (v ? "faux" : "vrai"), "aria-pressed": "false", onclick: () => { choix = v; Sons.jouer("clic"); choisi(); } }, el("b", {}, textes[+v][0]), textes[+v][1] && el("small", {}, textes[+v][1]))));
}
function peindre(verrou) { for (const b of scene.querySelectorAll(".touche")) { b.setAttribute("aria-pressed", String(choix !== null && b.classList.contains("faux") === choix)); b.disabled = verrou; } }

/* Le menteur découvre sa question et choisit. */
function choisir(e) {
  const p = s.prive; choix = null;
  const texte = e.ecrit && el("textarea", { class: "champ", id: "reponse", maxlength: Moteur.REPONSE, rows: 3, placeholder: "Écris ta réponse, vraie ou inventée", "aria-label": "Ta réponse" });
  const idee = bouton("Une idée de bluff", () => idee.replaceWith(el("p", { class: "idee" }, p.idee)), "lien");
  const go = bouton("Je suis prêt", async () => {
    const reponse = texte ? texte.value.trim() : ""; if (texte && !reponse) return texte.focus();
    go.disabled = true; Sons.jouer("envoye"); memo.choix = { id: e.id, tour: e.tour, bluff: choix }; garder();
    try { await s.agir("pret", { tour: e.tour, bluff: choix, reponse }); } catch (x) { go.disabled = false; rate(x); }
  }, "fort", { disabled: true });
  const dessiner = () => { peindre(false); go.disabled = choix === null; go.textContent = choix === null ? "Choisis d'abord" : "Je suis prêt"; };
  const autre = p.reste > 0 && bouton(`Changer de question (${p.reste})`, ev => { ev.currentTarget.disabled = true; s.agir("autre", { tour: e.tour }).catch(rate); }, "lien");
  zoneBas = el("div", { class: "bas choisir" }, go, autre || "");
  montrer(entete(e), el("div", { class: "question" }, el("span", { class: "qui" }, "Toi seul vois cette question"), el("h2", {}, insecable(p.question))),
    touches([["La vérité", "Raconte ce qui s'est passé"], ["Je bluffe", "Invente tout"]], dessiner), texte, p.idee && idee, zoneBas);
  dessiner();
}
function attendre(e) {
  zoneBas = el("div", { class: "bas" });
  const moi = e.menteur === s.moi;
  montrer(entete(e), el("div", { class: "vide" }, avatar(e.menteur, "geant"), el("b", { class: "passe" }, moi ? "C'est ton tour" : fiche(e.menteur).pseudo), el("p", { class: "doux" }, moi ? "Ta question arrive…" : "découvre sa question. Vérité ou bluff ?")), zoneBas);
  pied();
}

/* Le récit et les votes. */
const monVote = e => meme(memo.vote, e) ? memo.vote.bluff : null;
function raconter(e) {
  const moi = e.menteur === s.moi; choix = monVote(e); zoneBas = el("div", { class: "bas" });
  const chrono = e.finA && el("div", { class: "chrono", role: "timer" });
  let rappel = null;
  if (moi && meme(memo.choix, e)) rappel = bouton("Revoir mon choix", () => { rappel.textContent = memo.choix.bluff ? "Tu bluffes" : "Tu dis la vérité"; setTimeout(() => { rappel.textContent = "Revoir mon choix"; }, 1500); }, "lien");
  montrer(entete(e), el("div", { class: "question" }, avatar(e.menteur, "grand"), el("span", { class: "qui" }, moi ? "À toi de raconter" : `${fiche(e.menteur).pseudo} raconte`), el("h2", {}, insecable(e.question))),
    e.reponse && el("p", { class: "reponse" }, e.reponse), chrono,
    moi ? el("p", { class: "centre doux" }, e.reponse ? "Ta réponse est affichée chez tout le monde." : "Raconte à voix haute, et tiens bon s'ils te cuisinent.")
      : touches([["Vérité"], ["Bluff"]], () => pied()), rappel, zoneBas);
  if (chrono) {
    const battre = () => {
      const n = Math.max(0, Math.ceil((e.finA - s.maintenant()) / 1000)); chrono.textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; chrono.classList.toggle("vite", n <= 10);
      Sons.decompte(e.id + e.tour, n);
      // Une seconde de grâce, pour les votes partis au dernier moment.
      if (s.estHote && s.maintenant() > e.finA + 1000) { clearInterval(tic); reveler(e); }
    };
    battre(); tic = setInterval(battre, 250);
  }
  pied();
}
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected || s.local && e.phase !== "verdict" && e.phase !== "fin" || zoneBas.classList.contains("choisir")) return;
  if (e.phase === "verdict") return piedVerdict(e);
  if (e.phase === "fin") return piedFin();
  const moi = e.menteur === s.moi;
  if (e.phase === "choix") return zoneBas.replaceChildren(s.estHote && !moi ? bouton("Passer son tour", () => sauter(e), "lien") : "");
  const vote = !moi && (monVote(e) !== null || e.faits.includes(s.moi)), attendus = Moteur.votants(e).filter(j => !e.faits.includes(j.id) && !(j.id === s.moi && vote) && presents().includes(j.id));
  if (!moi) peindre(vote);
  zoneBas.replaceChildren(...[
    moi || vote ? el("p", { role: "status" }, !attendus.length ? "Tout le monde a voté !" : (vote ? "A voté ! " : "") + (attendus.length > 3 ? `Il manque ${attendus.length} votes.` : `On attend ${liste(attendus.map(j => fiche(j.id).pseudo))}.`))
      : bouton(choix === null ? "Vérité ou bluff ?" : choix ? "Voter bluff" : "Voter vérité", envoyer, "fort", { disabled: choix === null }),
    s.estHote && e.faits.length > 0 && bouton("Révéler sans attendre", () => reveler(e), "lien")].filter(Boolean));
}
function envoyer() {
  const e = E(); if (choix === null || monVote(e) !== null) return; Sons.jouer("envoye");
  memo.vote = { id: e.id, tour: e.tour, bluff: choix }; garder(); pied();
  s.agir("vote", { tour: e.tour, bluff: choix }).catch(x => { memo.vote = null; garder(); rate(x); pied(); });
}

/* Le verdict : la carte tremble, puis se retourne. */
async function verdict(e, c, suspense) {
  const lui = fiche(e.menteur).pseudo, moi = e.menteur === s.moi && !s.local, n = Object.keys(e.votes).length, t = Moteur.trompes(e);
  const carte = el("div", { class: "verdict" + (suspense ? "" : " ouvert"), role: "img", "aria-label": suspense ? "Suspense" : e.bluff ? "Bluff" : "Vérité" }, el("div", {}, el("span", { class: "dos" }, "?"), el("span", { class: e.bluff ? "faux" : "vrai" }, e.bluff ? "Bluff !" : "Vérité !")));
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), el("div", { class: "question petite" }, avatar(e.menteur, "grand"), el("h2", {}, insecable(e.question))), carte);
  if (suspense) {
    for (let i = 0; i < 4; i++) { Sons.commun("suspense", { vitesse: 1 + i * .12 }); await pause(420); if (cle !== c) return; }
    carte.classList.add("ouvert"); carte.setAttribute("aria-label", e.bluff ? "Bluff" : "Vérité");
  }
  Sons.commun("revele"); if (n && t === n) Sons.commun("applaudir", { volume: .4, dans: .4 });
  if (suspense) { await pause(650); if (cle !== c) return; }
  const vote = s.local ? undefined : e.votes[s.moi];
  if (vote !== undefined) Sons.jouer(vote === e.bluff ? "bon" : "faux");
  const camp = v => { const l = Object.keys(e.votes).filter(id => e.votes[id] === v); return el("div", { class: "camp" + (v === e.bluff ? " juste" : "") }, el("h3", {}, v ? "Ont dit bluff" : "Ont dit vérité"), l.length ? l.map(id => el("div", {}, avatar(id, "mini"), el("b", {}, id === s.moi && !s.local ? "Toi" : fiche(id).pseudo))) : el("p", {}, "Personne")); };
  const gain = moi ? t : vote === undefined ? null : +(vote === e.bluff);
  scene.append(el("div", { class: "apres" + (suspense ? " entre" : "") },
    el("h2", { class: "centre" }, !n ? "Personne n'a voté" : !t ? moi ? "Personne n'est tombé dans le panneau" : `Personne ne s'est fait avoir par ${lui}` : moi ? t === n ? "Tu as trompé tout le monde" : `Tu as trompé ${pl(t, "personne")} sur ${n}` : t === n ? `${lui} a trompé tout le monde` : `${lui} a trompé ${pl(t, "personne")} sur ${n}`),
    gain !== null && el("p", { class: "gain" + (gain ? " oui" : "") }, gain ? `+${pl(gain, "point")}` : "0 point"),
    n > 0 && el("div", { class: "camps" }, camp(false), camp(true)),
    e.bluff && el("p", { class: "centre doux" }, moi ? "Alors, c'est quoi la vraie réponse ?" : `Demandez à ${lui} la vraie réponse.`)), zoneBas);
  pied();
}
function piedVerdict(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.tour + 1 < e.total ? "Histoire suivante" : "Voir le classement", ev => { ev.currentTarget.disabled = true; sauter(e); }, "fort")
    : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}

function fin(e) {
  Sons.fin(e.id, s.local ? undefined : e.gagnants.includes(s.moi));
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    const moi = s.local ? "moi" : s.moi; // sur un seul téléphone, seul son propriétaire est compté
    if (e.gens.some(j => j.id === moi)) { Compte.terminer(JEU, e.gagnants.includes(moi), { points: e.points[moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const rang = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]), g = e.gagnants, noms = g.map(id => id === s.moi ? "toi" : fiche(id).pseudo);
  const phrase = !g.length ? "Aucun point, aucun menteur" : g.length > 1 ? `Égalité entre ${liste(noms)}` : g[0] === s.moi ? "Personne ne ment mieux que toi" : `Personne ne ment mieux que ${noms[0]}`;
  zoneBas = el("div", { class: "bas" });
  montrer("Classement",
    g.length > 0 && el("div", { class: "podium" }, g.slice(0, 3).map(id => avatar(id, g.length > 1 ? "grand" : "geant"))),
    el("h2", { class: "centre" }, phrase),
    el("ol", { class: "liste final" }, rang.map(j => { const b = Moteur.bilan(e, j.id); return el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("div", {}, el("b", {}, fiche(j.id).pseudo), el("small", {}, `${b.trompes ? `A trompé ${pl(b.trompes, "personne")}` : "N'a trompé personne"}, a vu juste ${b.justes} fois sur ${b.votes}`)), el("strong", {}, pl(e.points[j.id], "point"))); })),
    bilan, zoneBas);
  pied();
}
function piedFin() {
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
