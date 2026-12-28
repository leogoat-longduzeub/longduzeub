// Les écrans de « La bombe ». Les règles sont dans moteur.js, les thèmes dans themes.js.
{
const JEU = "La bombe", MIN = 3, MAX = 16, CLE = "longduzeub.labombe", TEINTE = "#8a3412";
// Les images 3D de l’accueil et du jeu.
const PHOTO = "../commun/photos/la-bombe.jpg", BOMBE = "../commun/objets/la-bombe.png";
const PHRASE = "Réponds, passe la bombe, ne sois pas le dernier à la tenir.";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
let memo = { genres: ["Tout le monde", "Culture", "Entre potes", "Trash"], vies: 3, meche: "normale", tour: false, vus: [], comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.genres = memo.genres.filter(g => THEMES[g]); if (!memo.genres.length) memo.genres = Object.keys(THEMES);
if (!Moteur.MECHES[memo.meche]) memo.meche = "normale";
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
function montrer(nom, classe, ...contenu) { titre.textContent = nom; document.documentElement.classList.toggle("chaud", classe === "chaud"); scene.className = classe; scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }
const bombe = (classe = "") => el("div", { class: "bombe " + classe }, el("img", { src: BOMBE, alt: "", draggable: "false" }));

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, "", Accueil.creer({ teinte: TEINTE, photo: PHOTO, nom: JEU, phrase: PHRASE, detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun, dans la même pièce", action: jouer, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Un thème s'affiche. Celui qui a la bombe allume la mèche quand tout le monde est prêt.",
    "Tu as la bombe ? Dis une réponse à voix haute, puis touche le nom d'un joueur pour la lui passer. On ne répète pas une réponse déjà donnée.",
    "La réponse ne vaut rien ? Les autres touchent « Je refuse ». Si plus de la moitié refuse, la bombe revient.",
    "Personne ne sait quand elle explose. Celui qui la tient perd une vie. Le dernier en vie gagne."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const permis = g => g !== "Trash" || !Salon.toutPublic(); // la soirée « Tout public »
const actifs = () => { const l = memo.genres.filter(permis); return l.length ? l : Object.keys(THEMES).filter(permis); };
const reserve = () => actifs().flatMap(g => THEMES[g]);
function options(zone) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  const choix = (cle, l) => el("div", { class: "puces egales" }, l.map(([v, texte]) => puce(texte, memo[cle] === v, () => { memo[cle] = v; redessiner(); })));
  const [min, max] = Moteur.MECHES[memo.meche];
  zone.classList.add("options");
  zone.replaceChildren(...[
    el("h2", {}, "Vies"), choix("vies", [[1, "1"], [2, "2"], [3, "3"], [5, "5"]]),
    el("h2", {}, "Mèche"), choix("meche", [["courte", "Courte"], ["normale", "Normale"], ["longue", "Longue"]]), el("p", { class: "doux" }, `Elle explose entre ${min} et ${max} secondes.`),
    el("h2", {}, "La bombe passe"), choix("tour", [[false, "À qui tu veux"], [true, "Au suivant"]]), memo.tour && el("p", { class: "doux" }, "Dans l'ordre de la liste des joueurs."),
    ...Salon.choixAmbiance(redessiner), el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, Object.keys(THEMES).filter(permis).map(g => puce(g, actifs().includes(g), () => {
      const l = memo.genres.includes(g) ? memo.genres.filter(x => x !== g) : [...memo.genres, g];
      if (l.some(permis)) memo.genres = l; else signaler("Garde au moins un genre."); redessiner();
    })))].filter(Boolean));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, horloge = 0, tictac = 0, avant = null, file = Promise.resolve();
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const presents = () => s.joueurs.map(j => j.id);
const joue = e => e.gens.some(j => j.id === s.moi);

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "la-bombe", titre: JEU, min: MIN, max: MAX, reglages: options, memoire: () => ({ vues: memo.vus }) }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.surAction(recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre);
  s.ecouter("hote", () => { arbitre = null; cle = ""; suivre(); });
  s.ecouter("joueurs", suivre);
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  clearInterval(horloge); horloge = setInterval(tic, 100);
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; avant = null; clearInterval(horloge); veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; avant = null; if (fenetre.open) fenetre.close(); Sons.musique("la-bombe"); montrer(JEU, "", el("div", { class: "vide" }, bombe("moyenne"), el("p", {}, "La bombe arrive…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  Aides.partie([{ texte: "Comment jouer", action: regles }, { texte: "Quitter", detail: "Les autres continuent sans toi.", sur: true, action() { const p = s; if (!p) return; s = null; p.quitter(); quitterEcran(); } }]);
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
function demarrer() {
  const tous = reserve(), p = Moteur.creer({ gens: s.joueurs, themes: Moteur.trier(tous, [...Salon.dejaVues(s, tous), ...memo.vus]), vies: memo.vies, meche: memo.meche, tour: memo.tour });
  arbitre = p.arbitre; noter(p.etat); s.ecrireTout({ etat: p.etat, canaux: { arbitre: { membres: [], data: arbitre } } }).catch(rate);
}
const noter = e => { memo.vus = [...memo.vus.filter(t => t !== e.theme), e.theme].slice(-400); garder(); };
// Change l'état puis l'envoie, un changement à la fois. agir rend false s'il n'y a rien à changer.
// Les secrets ne repartent que s'ils ont bougé : passer la bombe ne coûte qu'une écriture.
function changer(agir) {
  return file = file.then(async () => {
    for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150); // un nouvel hôte attend un instant les données secrètes
    const a = secret(); if (!a) return; const e = structuredClone(E()), t = JSON.stringify(a), theme = e.theme;
    if (agir(e, a, s.maintenant()) === false) return;
    if (e.theme !== theme) noter(e);
    s.ecrireTout({ etat: e, ...(JSON.stringify(a) !== t && { canaux: { arbitre: { membres: [], data: a } } }) }).catch(rate);
  }).catch(x => console.error(x));
}
function recevoir({ de, type, data }) {
  data ??= {};
  if (type === "passer") return changer((e, a, t) => Moteur.passer(e, a, de, data, t));
  if (type === "contester") return changer((e, a, t) => t >= a.boum ? false : Moteur.contester(e, de, data, presents(), t));
  const droit = e => data.n === e.n && (de === e.porteur || de === s.hote);
  if (type === "allumer") return changer((e, a, t) => droit(e) ? Moteur.allumer(e, a, t) : false);
  if (type === "autre") return changer((e, a) => droit(e) ? Moteur.autreTheme(e, a) : false);
}
let occupe = false;
function surveiller() {
  if (occupe || !E()?.phase || E().phase === "fin" || !s.joueurs.some(j => j.moi)) return; const a = secret(); if (!a) return;
  if (Moteur.avancer(structuredClone(E()), structuredClone(a), presents(), s.maintenant()) === false) return;
  occupe = true; changer((e, a, t) => Moteur.avancer(e, a, presents(), t)).finally(() => occupe = false);
}

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = JSON.stringify([e.id, e.n, e.theme, e.porteur === s.moi ? 0 : e.contre, e.vies, presents(), s.hote]); if (c === cle) return; cle = c;
  const a = avant; avant = { id: e.id, n: e.n, phase: e.phase, porteur: e.porteur };
  const neuf = a?.id !== e.id || a.n !== e.n; if (neuf && fenetre.open && e.phase !== "pret") fenetre.close();
  Sons.musique(e.phase === "meche" ? null : "la-bombe"); // pendant la mèche, on n'entend que le tic-tac
  if (e.phase === "pret") pret(e); else if (e.phase === "meche") meche(e, a, neuf); else if (e.phase === "boum") boum(e, neuf && a?.phase === "meche"); else fin(e);
}
const vies = (e, id) => el("span", { class: "vies", role: "img", "aria-label": e.vies[id] > 0 ? pl(e.vies[id], "vie") : "Éliminé" }, Array.from({ length: e.max }, (_, i) => el("i", { class: i < e.vies[id] ? "" : "vide-vie" })));
const table = e => el("ul", { class: "table" }, e.gens.map(j => el("li", { class: (j.id === e.porteur ? "tient" : "") + (e.vies[j.id] > 0 ? "" : " mort") }, avatar(j.id), el("b", {}, nom(j.id)), vies(e, j.id))));
const theme = e => el("h2", { class: "theme" + (e.theme.length > 45 ? " long" : "") }, e.theme);
const envoyer = (type, plus) => ev => { const b = ev.currentTarget; b.disabled = true; s.agir(type, { n: E().n, ...plus }).catch(x => { b.disabled = false; rate(x); }); };

function pret(e) {
  const moi = e.porteur === s.moi, hote = s.estHote;
  montrer(`Manche ${e.manche}`, moi ? "chaud" : "", theme(e), bombe("moyenne"),
    el("p", { class: "qui", role: "status" }, moi ? "Tu commences. Tout le monde est prêt ?" : `${nom(e.porteur)} commence.`), table(e),
    (moi || hote) && el("div", { class: "bas" }, bouton("Allumer la mèche", envoyer("allumer"), moi ? "fort" : ""), bouton("Autre thème", envoyer("autre"), "lien")));
}

function meche(e, a, neuf) {
  const moi = e.porteur === s.moi, recue = neuf && a?.porteur !== e.porteur, p = e.passe;
  if (neuf) {
    if (a?.phase === "pret") Sons.commun("depart");
    else if (moi) { Sons.jouer("alerte", { volume: .7 }); try { navigator.vibrate?.([70, 40, 70]); } catch {} }
    tictac = 0;
  }
  if (moi) {
    const permis = Moteur.cibles(e), autres = e.gens.filter(j => j.id !== s.moi && e.vies[j.id] > 0 && (!e.tour || permis.includes(j.id)));
    const b = bombe("grande" + (recue && a ? " arrive" : ""));
    montrer("Tu as la bombe", "chaud", theme(e), b,
      el("p", { class: "qui", role: "status" }, p?.rendue ? "Réponse refusée ! Trouve autre chose." : "Dis ta réponse, puis passe-la à"),
      el("div", { class: "cibles" + (autres.length > 6 ? " serrees" : autres.length === 1 ? " seule" : "") }, autres.map(j => el("button", { type: "button", "data-muet": "", disabled: !permis.includes(j.id), onclick: () => lancer(e, j.id, b) }, avatar(j.id), el("b", {}, nom(j.id))))));
    return;
  }
  const peut = joue(e) && Moteur.refusable(e) && p.de !== s.moi, dit = e.contre.includes(s.moi), faut = Moteur.seuil(e, presents());
  montrer(`Manche ${e.manche}`, "", theme(e),
    el("div", { class: "porteur" + (recue ? " neuf" : "") }, avatar(e.porteur, "geant"), bombe("petite")),
    el("p", { class: "qui", role: "status" }, p?.rendue ? `Refusé ! La bombe revient à ${nom(e.porteur)}.` : `${nom(e.porteur)} a la bombe`),
    table(e),
    el("div", { class: "bas" }, p && !p.rendue && p.de === s.moi && e.contre.length ? el("p", {}, `Ta réponse est refusée par ${e.contre.length} sur ${faut}`)
      : peut ? bouton(dit ? `Refusée par ${e.contre.length} sur ${faut}` : `Je refuse la réponse de ${fiche(p.de).pseudo}` + (e.contre.length ? ` (${e.contre.length} sur ${faut})` : ""), envoyer("contester"), "", { disabled: dit }) : el("p", { class: "doux" }, e.vies[s.moi] > 0 ? "Prépare ta réponse." : joue(e) ? "Tu es éliminé, mais tu peux refuser les réponses." : "Tu joueras à la prochaine partie.")));
}
// La bombe s'envole tout de suite ; l'hôte confirme juste après.
async function lancer(e, vers, b) {
  const zone = scene.querySelector(".cibles"); if (zone.inert) return; zone.inert = true;
  const attente = Moteur.GARDER + 50 - (s.maintenant() - e.recue); if (attente > 0) await pause(attente);
  if (!s || E().n !== e.n || E().phase !== "meche") return;
  Sons.jouer("elan"); b.classList.add("part"); zone.classList.add("envoi");
  const revenir = () => { if (s && E()?.n === e.n && zone.isConnected) { zone.inert = false; zone.classList.remove("envoi"); b.classList.remove("part"); } };
  s.agir("passer", { n: e.n, a: vers }).then(() => setTimeout(revenir, 4000), x => { revenir(); rate(x); });
}

function boum(e, vient) {
  const id = e.porteur, moi = id === s.moi, reste = e.vies[id], vivants = Moteur.debout(e).length;
  if (vient) { Sons.commun("explosion"); if (moi) try { navigator.vibrate?.(500); } catch {} }
  montrer("Boum !", "chaud", el("div", { class: "eclate" + (vient ? " anime" : "") }, el("div", { class: "eclats" }, Array.from({ length: 14 }, (_, i) => el("i", { style: `--a:${i * 360 / 14 + i % 3 * 7}deg;--d:${120 + i % 4 * 26}px` }))), avatar(id, "geant")),
    el("h2", { class: "theme" }, moi ? "Elle t'explose dans les mains" : `Elle explose sur ${nom(id)}`),
    el("p", { class: "qui", role: "status" }, reste > 0 ? `${moi ? "Il te reste" : "Encore"} ${pl(reste, "vie")}` : moi ? "Tu es éliminé" : vivants > 1 ? `Éliminé, plus que ${vivants} joueurs` : "Éliminé"), table(e));
  if (vient && !calme.matches) scene.animate?.([{ transform: "none" }, { transform: "translate(-12px,7px)" }, { transform: "translate(11px,-8px)" }, { transform: "translate(-8px,-5px)" }, { transform: "translate(5px,4px)" }, { transform: "none" }], { duration: 480 });
}

function fin(e) {
  const g = e.gagnant, moi = g === s.moi;
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (joue(e)) { Compte.terminer(JEU, moi, { manches: e.manche }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  Sons.fin(e.id, moi);
  montrer("Classement", "", g && el("div", { class: "elu" }, avatar(g, "geant")),
    el("h2", { class: "centre" }, !g ? "Personne n'a survécu" : moi ? "Tu gagnes la partie !" : `${nom(g)} gagne la partie !`),
    el("ol", { class: "liste scores" }, Moteur.classement(e).map((id, i) => el("li", { class: id === g ? "moi" : "" }, el("strong", {}, i + 1), avatar(id), el("b", {}, nom(id)), vies(e, id)))),
    bilan, el("div", { class: "bas" }, s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", { role: "status" }, `${fiche(s.hote).pseudo} peut relancer une partie.`)));
}

// Le tic-tac sort du téléphone qui a la bombe : le bruit se promène dans la pièce.
// Il accélère avec le temps écoulé, jamais selon l'heure de l'explosion, que personne ne connaît.
function tic() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.phase) return;
  if (s.estHote) surveiller();
  if (e.phase !== "meche" || e.porteur !== s.moi || document.hidden) return;
  const t = s.maintenant(), f = Math.min(1, Math.max(0, (t - e.debut) / (Moteur.MECHES[e.meche][1] * 1000))), pas = 850 - 600 * f;
  if (t - tictac < pas) return; tictac = t; Sons.jouer("tic", { vitesse: 1 + f * .35 });
  if (!calme.matches) scene.querySelector(".bombe img")?.animate?.([{ transform: "scale(1)" }, { transform: `scale(${1.06 + f * .08}) rotate(${f * 4}deg)` }, { transform: "scale(1)" }], { duration: Math.min(260, pas * .8), easing: "ease-out" });
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
