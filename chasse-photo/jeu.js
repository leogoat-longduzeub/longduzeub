// Les écrans de « Chasse photo ». Les règles sont dans moteur.js, les défis dans defis.js, les photos dans images.js.
{
const JEU = "Chasse photo", MIN = 3, MAX = 16, MAISON = "Nos défis", CLE = "longduzeub.chassephoto";
const GRACE = 15000; // après la fin du temps, le délai laissé aux photos encore en route
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), visionneuse = document.getElementById("visionneuse"), appareil = document.getElementById("appareil");

/* ---------- Mémoire du téléphone ---------- */
const DEPART = ["Objets", "Mises en scène", "Défis créatifs", "Soirée"].filter(t => DEFIS[t]);
let memo = { themes: DEPART, total: 6, duree: 180, galerie: false, maison: [], vus: [], comptee: "", vote: null, envoi: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => DEFIS[t] || t === MAISON && memo.maison.length);
if (!memo.themes.length) memo.themes = DEPART;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 && !/[sx]$/.test(m) ? "s" : ""}`;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const logo = () => el("img", { class: "appareil", src: "../commun/objets/chasse-photo.png", alt: "", width: 100, height: 100 });
const pause = ms => new Promise(ok => setTimeout(ok, ms));
const temps = n => n < 60 ? `${n} s` : `${n / 60} min`;
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
const fermerTout = () => { for (const d of [fenetre, visionneuse]) if (d.open) d.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#b27a22", photo: "../commun/photos/chasse-photo.jpg", film: { src: "../commun/scenes/chasse-photo", bruits: [[.73, "photo"]] }, nom: "Chasse photo", phrase: "Un défi, quelques minutes, une seule photo.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos défis", action: () => maison() }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Tout le monde reçoit le même défi et part le photographier avant la fin du temps.",
    "Les photos s'affichent sans le nom de leur auteur, et chacun vote pour sa préférée.",
    "Tu marques 1 point par voix reçue, et 2 de plus si ta photo arrive en tête."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Nos défis ---------- */
function propre(t) { t = t.trim().replace(/\s+/g, " ").replace(/^(photographier?|prendre en photo|prends en photo)\s+/i, "").replace(/[\s.!]+$/, ""); return t && t[0].toLowerCase() + t.slice(1); }
function maison(apres = () => {}) {
  const champ = el("input", { class: "champ", id: "nouveau", maxlength: 90, autocomplete: "off", placeholder: "le frigo de Léo", enterkeyhint: "done" });
  const mot = el("p", { class: "doux", role: "status" }), ul = el("ul", { class: "liste maison" });
  const dessiner = () => {
    mot.textContent = memo.maison.length ? "" : "Vos lieux, vos objets, vos blagues. Ils restent sur ce téléphone.";
    ul.replaceChildren(...memo.maison.map((q, i) => el("li", {}, el("span", {}, q), el("button", { type: "button", "aria-label": "Effacer : " + q, onclick() { memo.maison.splice(i, 1); if (!memo.maison.length) { memo.themes = memo.themes.filter(t => t !== MAISON); if (!memo.themes.length) memo.themes = DEPART; } garder(); dessiner(); apres(); } }, "×"))));
  };
  const ajouter = e => {
    e.preventDefault(); const q = propre(champ.value);
    if (!q) return champ.focus();
    if (memo.maison.includes(q)) { mot.textContent = "Ce défi est déjà dans la liste."; return; }
    memo.maison.unshift(q); if (!memo.themes.includes(MAISON)) memo.themes = [...memo.themes, MAISON];
    champ.value = ""; garder(); dessiner(); champ.focus(); apres();
  };
  dessiner();
  ouvrir(el("h2", {}, MAISON), el("form", { onsubmit: ajouter }, el("label", { for: "nouveau" }, "Photographie…"), champ, el("button", { class: "btn fort" }, "Ajouter")), mot, ul, bouton("Fermer", () => fenetre.close()));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const reserve = () => [...new Set(memo.themes.flatMap(t => t === MAISON ? memo.maison : DEFIS[t] ?? []))];
function options(zone) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  zone.classList.add("options");
  zone.replaceChildren(
    el("h2", {}, "Temps pour chaque photo"),
    el("div", { class: "puces egales" }, [60, 120, 180, 300].map(n => puce(temps(n), memo.duree === n, () => { memo.duree = n; redessiner(); }))),
    el("h2", {}, "Nombre de défis"),
    el("div", { class: "puces egales" }, [4, 6, 8, 10].map(n => puce(n, memo.total === n, () => { memo.total = n; redessiner(); }))),
    el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, [...Object.keys(DEFIS), MAISON].map(t => puce(t === MAISON ? `${t} (${memo.maison.length})` : t, memo.themes.includes(t), () => {
      if (t === MAISON && !memo.maison.length) return maison(redessiner);
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))),
    bouton("Écrire nos défis", () => maison(redessiner), "lien"),
    el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo.galerie), onclick() { memo.galerie = !memo.galerie; redessiner(); } },
      el("span", {}, el("b", {}, "Autoriser les anciennes photos"), el("small", {}, memo.galerie ? "On peut aussi choisir dans sa galerie." : "Il faut prendre la photo sur le moment.")), el("i")));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false;
let prise = null;            // la photo prise, pas encore envoyée : { tour, id, blob, texte, url }
const vues = new Map();      // photo -> adresse locale de l'image, gardée pour l'album
const morceaux = new Map();  // hôte : photos en cours d'arrivée
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const jeJoue = e => e.gens.some(j => j.id === s.moi);

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "chasse-photo", titre: "Chasse photo", min: MIN, max: MAX, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; preparer();
  s.surAction(recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("canaux", garderPhotos); s.ecouter("etat", suivre);
  s.ecouter("hote", () => { arbitre = null; morceaux.clear(); suivre(); if (E()?.phase) pied(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase) pied(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function oublierPhotos() { jeter(); for (const u of vues.values()) URL.revokeObjectURL(u); vues.clear(); morceaux.clear(); }
function quitterEcran() { cle = ""; bilan = null; memo.envoi = null; garder(); veille?.release?.().catch(() => {}); veille = null; fermerTout(); accueil(); oublierPhotos(); }
function preparer() { arbitre = null; cle = ""; bilan = null; fermerTout(); montrer("Chasse photo", el("div", { class: "vide" }, logo(), el("p", {}, "L'hôte prépare les défis…"))); if (!E()?.phase) oublierPhotos(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Photos reçues */
function garderPhotos(canaux) {
  let neuve = false;
  for (const [nom, d] of Object.entries(canaux ?? {})) {
    const id = nom.startsWith("photo-") && nom.slice(6);
    if (!id || vues.has(id) || typeof d?.d !== "string") continue;
    vues.set(id, URL.createObjectURL(Images.decoder(d.d))); neuve = true;
  }
  if (neuve) for (const i of document.querySelectorAll("img[data-photo]:not([src])")) if (vues.has(i.dataset.photo)) i.src = vues.get(i.dataset.photo);
}
const image = (id, alt = "") => el("img", { "data-photo": id, src: vues.get(id), alt, decoding: "async", draggable: "false" });

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = (etat, canaux = {}) => s.ecrireTout({ etat, canaux: { arbitre: { membres: [], data: arbitre }, ...canaux } }).catch(rate);
function demarrer() {
  const defis = Moteur.tirer(reserve(), memo.vus, memo.total + Moteur.RESERVE), p = Moteur.creer({ gens: s.joueurs, defis, total: memo.total, duree: memo.duree, galerie: memo.galerie, t: s.maintenant() });
  const joues = defis.slice(0, memo.total);
  memo.vus = [...memo.vus.filter(q => !joues.includes(q)), ...joues].slice(-500); garder();
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
// Un nouvel hôte peut attendre un instant avant de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()), r = agir(e, a); if (r !== false) return publier(e, r?.canaux);
}
async function recevoir({ de, type, data }) {
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data?.tour, data?.pour)) return false; if (Moteur.complet(e, presents())) Moteur.compter(e, a); });
  if (type === "photo") {
    const { tour, id, i, n, d } = data ?? {}, e = E();
    if (typeof d !== "string" || d.length > Images.MORCEAU || !(n >= 1 && n <= Images.MORCEAUX) || !(i >= 0 && i < n) || e?.phase !== "chasse" || tour !== e.tour || e.faits.includes(de)) return;
    const k = de + "/" + id, l = morceaux.get(k) ?? {}; l[i] = d; morceaux.set(k, l);
    if (Object.keys(l).length < n) return;
    morceaux.delete(k); const texte = Array.from({ length: n }, (_, x) => l[x] ?? "").join("");
    return changer((e, a) => {
      if (!Moteur.rendre(e, a, de, tour, id)) return false;
      if (Moteur.complet(e, presents())) Moteur.exposer(e, a);
      return { canaux: { ["photo-" + id]: { membres: e.gens.map(j => j.id), data: { d: texte } } } };
    });
  }
}
const presents = () => s.joueurs.map(j => j.id);
// Tour suivant : seules les photos gagnantes restent en ligne, pour l'album.
const avancer = (tour, passer) => changer((e, a) => {
  if (e.tour !== tour || e.phase !== (passer ? "chasse" : "resultat") || passer && e.faits.length) return false;
  const canaux = Object.fromEntries(Moteur.inutiles(e).map(p => ["photo-" + p, null]));
  Moteur.suivante(e, a, s.maintenant(), passer); morceaux.clear(); return { canaux };
});
const presser = (tour, phase) => changer((e, a) => { if (e.tour !== tour || e.phase !== phase) return false; phase === "chasse" ? Moteur.exposer(e, a) : Moteur.compter(e, a); });

/* ---- Horloge : une seule, chaque seconde. L'appareil photo peut geler la page : au retour, on laisse d'abord passer les photos. */
let dernier = Date.now(), reveil = 0, occupe = false;
setInterval(() => {
  const t = Date.now(); if (t - dernier > 4000) reveil = t; dernier = t;
  const e = E(); if (!s || s.phase !== "jeu" || !e?.phase) return;
  if (e.phase === "chasse") {
    const reste = e.fin - s.maintenant(); aiguille(reste, e);
    if (reste <= 0 && prise?.tour === e.tour && !prise.envoyee) envoyer();
  }
  renvoyer(e);
  if (!s.estHote || occupe || t - reveil < 8000 || !s.joueurs.some(j => j.moi)) return;
  const tous = Moteur.complet(e, presents());
  if (e.phase === "chasse" && (tous || s.maintenant() > e.fin + GRACE)) { occupe = true; presser(e.tour, "chasse").finally(() => occupe = false); }
  else if (e.phase === "vote" && tous) { occupe = true; presser(e.tour, "vote").finally(() => occupe = false); }
}, 1000);

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = [e.id, e.tour, e.phase].join();
  if (c === cle) return pied();
  const direct = cle.startsWith(e.id); cle = c; fermerTout(); Sons.commun({ chasse: "depart", vote: "papier", resultat: "revele" }[e.phase]); if (e.phase === "resultat" && direct && e.resultats.some(r => r.gagne)) Sons.commun("applaudir", { volume: .4, dans: .4 });
  if (prise && (prise.tour !== e.tour || e.phase !== "chasse")) { if (!prise.recue && !e.photos.includes(prise.id) && !e.resultats.some(r => r.photo === prise.id)) signaler("Ta photo est arrivée trop tard."); jeter(); }
  ({ chasse: chasser, vote: voter, resultat, fin })[e.phase](e, direct);
}
const defi = (e, petit) => el("div", { class: "defi" + (petit ? " petit" : "") + (e.defi.length > 48 ? " long" : "") }, el("span", {}, "Photographie"), el("h2", {}, e.defi));
const entete = e => `Défi ${e.numero} sur ${e.total}`;
let zoneBas = null, zonePrise = null, cadran = null;

/* Chasse */
function chasser(e) {
  zoneBas = el("div", { class: "bas" }); zonePrise = el("div", { class: "prise" });
  cadran = el("div", { class: "cadran", role: "timer" }, el("b"), el("i", {}, el("u")));
  montrer(entete(e), defi(e), cadran, zonePrise, zoneBas); aiguille(e.fin - s.maintenant(), e); pied();
}
function aiguille(reste, e) {
  if (!cadran?.isConnected) return;
  const n = Math.max(0, Math.min(e.duree, Math.ceil(reste / 1000)));
  cadran.firstChild.textContent = n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : "Terminé !";
  cadran.lastChild.firstChild.style.transform = `scaleX(${n / e.duree})`; cadran.classList.toggle("vite", n <= 20); Sons.decompte(cle, n);
  if (!n !== cadran.fini) { cadran.fini = !n; if (!n) Sons.commun("cloche"); pied(); }
}
function photographier() {
  const e = E(); if (e?.phase !== "chasse") return;
  e.galerie ? appareil.removeAttribute("capture") : appareil.setAttribute("capture", "environment");
  appareil.dataset.tour = e.tour; appareil.dataset.partie = e.id; appareil.value = ""; appareil.click();
}
appareil.onchange = async () => {
  const f = appareil.files[0], tour = Number(appareil.dataset.tour), partie = appareil.dataset.partie; if (!f || !s) return;
  const encore = () => s && E()?.id === partie && E().phase === "chasse" && E().tour === tour;
  const tard = () => signaler(E()?.phase === "chasse" ? "Le défi a changé, reprends une photo." : "Trop tard, le temps est écoulé.");
  if (!encore()) return tard();
  Sons.jouer("photo"); zonePrise?.classList.add("charge");
  try {
    const p = await Images.reduire(f); if (!encore()) return tard();
    jeter(); prise = { ...p, tour, partie, id: Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join(""), url: URL.createObjectURL(p.blob) };
    if (s.maintenant() >= E().fin) envoyer(); else pied();
  } catch (x) { signaler(x.message); }
  finally { zonePrise?.classList.remove("charge"); }
};
function jeter() { if (prise) URL.revokeObjectURL(prise.url); prise = null; }
async function envoyer() {
  const p = prise; if (!p || !s) return;
  if (!p.essais) Sons.jouer("envoye"); p.envoyee = true; p.essais = (p.essais ?? 0) + 1; p.t = Date.now(); pied();
  memo.envoi = { partie: p.partie, tour: p.tour, id: p.id }; garder();
  const l = Images.couper(p.texte);
  try { await Promise.all(l.map((d, i) => s.agir("photo", { tour: p.tour, id: p.id, i, n: l.length, d }))); }
  catch (x) { if (prise === p && p.essais >= 4) { p.envoyee = false; p.essais = 0; rate(x); pied(); } }
}
// Si l'hôte change ou se recharge pendant l'envoi, la photo repart.
function renvoyer(e) {
  if (e.phase === "chasse" && prise?.envoyee && !prise.recue && prise.essais < 5 && Date.now() - prise.t > 12000 * prise.essais) envoyer();
}
const maPhoto = e => memo.envoi?.partie === e.id && memo.envoi.tour === e.tour ? memo.envoi.id : null;

function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return;
  ({ chasse: piedChasse, vote: piedVote, resultat: piedResultat, fin: piedFin })[e.phase](e);
}
const attendus = e => s.joueurs.filter(j => !e.faits.includes(j.id) && e.gens.some(g => g.id === j.id));
function attente(l, debut, quoi) { return el("p", { role: "status" }, !l.length ? "Tout le monde est prêt !" : l.length > 3 ? `${debut} Il manque ${l.length} ${quoi}.` : `${debut} On attend ${liste(l.map(j => j.moi ? "la tienne" : j.pseudo))}.`); }
function piedChasse(e) {
  const fait = e.faits.includes(s.moi), fini = s.maintenant() >= e.fin, joue = jeJoue(e);
  if (fait && prise) prise.recue = true;
  const vue = prise?.url ?? (fait ? vues.get(maPhoto(e)) : null), etat = [vue, prise?.envoyee, fait, fini].join();
  if (zonePrise.dataset.etat !== etat) {
    zonePrise.dataset.etat = etat;
    zonePrise.replaceChildren(...[
      vue ? el("div", { class: "tirage" }, el("img", { src: vue, alt: "Ta photo" }), (fait || prise?.envoyee) && el("span", { class: "tampon" }, fait ? "Photo rendue" : "Envoi…"))
        : fait ? el("p", { class: "doux centre" }, "Ta photo est rendue.")
        : fini || !joue ? el("p", { class: "doux centre" }, joue ? "Tu n'as pas rendu de photo pour ce défi." : "Tu regardes cette partie.")
        : el("button", { type: "button", class: "declencheur", onclick: photographier }, logo(), el("b", {}, "Prendre la photo"))].filter(Boolean));
  }
  const l = attendus(e);
  zoneBas.replaceChildren(...[
    prise && !prise.envoyee && !fait ? el("div", { class: "duo" }, bouton("Refaire", photographier), bouton("Rendre cette photo", envoyer, "fort"))
      : fait ? attente(l, "C'est rendu !", "photos") : fini ? el("p", { role: "status" }, "On ramasse les dernières photos…") : el("p", { class: "compte", role: "status" }, e.faits.length ? `${pl(e.faits.length, "photo")} ${e.faits.length > 1 ? "rendues" : "rendue"} sur ${e.faits.length + l.length}` : "Le temps continue pendant que tu prends la photo."),
    s.estHote && (e.faits.length ? bouton("Finir sans attendre", () => presser(e.tour, "chasse"), "lien") : e.passable && !prise && bouton("Changer de défi", () => avancer(e.tour, true), "lien"))].filter(Boolean));
}

/* Vote */
const monVote = e => memo.vote?.id === e.id && memo.vote.tour === e.tour ? memo.vote.pour : null;
function voter(e) {
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), defi(e, true), el("div", { class: "mur" }, e.photos.map((p, i) => el("button", { type: "button", class: "photo", "data-id": p, "aria-label": `Photo ${i + 1}`, onclick: () => agrandir(e.photos, i) }, image(p)))), zoneBas); pied();
}
function piedVote(e) {
  const vote = monVote(e), fait = vote || e.faits.includes(s.moi), mienne = maPhoto(e);
  for (const b of scene.querySelectorAll(".mur .photo")) {
    b.classList.toggle("choisie", b.dataset.id === vote); b.classList.toggle("palie", !!fait && b.dataset.id !== vote);
    b.querySelector(".tampon")?.remove(); if (b.dataset.id === vote || b.dataset.id === mienne) b.append(el("span", { class: "tampon" }, b.dataset.id === vote ? "Ton vote" : "La tienne"));
  }
  const l = attendus(e).filter(j => !(j.moi && vote));
  zoneBas.replaceChildren(...[
    fait ? attente(l, "A voté !", "votes") : el("p", {}, jeJoue(e) ? "Touche une photo pour voter." : "Le groupe vote."),
    s.estHote && e.faits.length > 0 && bouton("Compter sans attendre", () => presser(e.tour, "vote"), "lien")].filter(Boolean));
}
function donnerVoix(pour) {
  const e = E(); if (e?.phase !== "vote" || monVote(e) || e.faits.includes(s.moi)) return;
  memo.vote = { id: e.id, tour: e.tour, pour }; garder(); visionneuse.close(); pied();
  s.agir("vote", { tour: e.tour, pour }).catch(x => { memo.vote = null; garder(); rate(x); pied(); });
}

/* Photo en grand : on glisse de l'une à l'autre. infos(photo) donne la légende. */
function agrandir(photos, debut, infos = () => null) {
  const bande = el("div", { class: "bande" }, photos.map(p => el("figure", {}, image(p, "Photo en grand")))), bas = el("div", { class: "legende" });
  let ici = -1;
  const maj = () => {
    const k = Math.max(0, Math.min(photos.length - 1, Math.round(bande.scrollLeft / (bande.clientWidth || 1)))); if (k === ici) return; ici = k;
    const p = photos[k], e = E(), t = infos(p), peut = e?.phase === "vote" && !monVote(e) && !e.faits.includes(s.moi) && jeJoue(e);
    bas.replaceChildren(...[photos.length > 1 && el("small", {}, `${k + 1} sur ${photos.length}`), t && el("p", {}, t),
      peut && (p === maPhoto(e) ? el("p", {}, "C'est ta photo, tu ne peux pas voter pour elle.") : bouton("Voter pour cette photo", () => donnerVoix(p), "fort")),
      e?.phase !== "vote" && bouton("Enregistrer ou partager", () => partager(p))].filter(Boolean));
  };
  bande.onscroll = maj;
  visionneuse.replaceChildren(el("button", { type: "button", class: "fermer", "aria-label": "Fermer", onclick: () => visionneuse.close() }, "×"), bande, bas);
  if (!visionneuse.open) visionneuse.showModal();
  bande.scrollLeft = debut * bande.clientWidth; maj();
}
async function partager(p) {
  try {
    const f = new File([await (await fetch(vues.get(p))).blob()], `chasse-photo-${p.slice(0, 4)}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] });
    const a = el("a", { href: vues.get(p), download: f.name }); document.body.append(a); a.click(); a.remove();
  } catch (x) { if (x.name !== "AbortError") signaler("Cette photo n'a pas pu être partagée."); }
}

/* Résultat */
const prenom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const classement = e => [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]);
function resultat(e, direct) {
  const tetes = e.resultats.filter(r => r.gagne), autres = e.resultats.filter(r => !r.gagne), ordre = [...tetes, ...autres], photos = ordre.map(r => r.photo), moi = e.resultats.find(r => r.de === s.moi);
  const infos = p => { const r = e.resultats.find(x => x.photo === p); return `${prenom(r.de)}, ${pl(r.voix, "voix")}`; };
  const carte = (r, i) => el("button", { type: "button", class: "photo", "aria-label": infos(r.photo), onclick: () => agrandir(photos, i, infos) }, image(r.photo), el("span", { class: "auteur" }, avatar(r.de, "mini"), el("b", {}, prenom(r.de)), el("em", {}, pl(r.voix, "voix"))));
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), defi(e, true),
    !e.resultats.length && el("div", { class: "vide" }, logo(), el("p", {}, "Personne n'a rendu de photo.")),
    e.resultats.length === 1 && el("p", { class: "centre" }, `Une seule photo rendue : ${tetes[0].de === s.moi ? "tu gagnes" : prenom(tetes[0].de) + " gagne"} 2 points.`),
    e.resultats.length > 1 && !tetes.length && el("p", { class: "centre" }, "Aucune photo n'a reçu de voix."),
    tetes.length > 0 && el("div", { class: "tete" + (tetes.length > 1 ? " mur" : "") + (direct ? " anime" : "") }, tetes.map(carte)),
    moi && el("p", { class: "gain" + (moi.points ? " oui" : "") }, moi.points ? `+${pl(moi.points, "point")} pour ta photo` : "0 point pour ta photo cette fois"),
    autres.length > 0 && el("div", { class: "mur" }, autres.map((r, i) => carte(r, i + tetes.length))),
    el("h2", { class: "sous" }, "Classement"), tableau(e), zoneBas); pied();
}
const tableau = e => el("ol", { class: "liste scores" }, classement(e).map(j => el("li", { class: e.gagnants?.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("b", {}, prenom(j.id)), el("strong", {}, pl(e.points[j.id], "point")))));
function piedResultat(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Défi suivant" : "Voir le gagnant", ev => { ev.currentTarget.disabled = true; avancer(e.tour, false); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}

/* Fin */
function fin(e) {
  Sons.fin(e.id, jeJoue(e) ? e.gagnants.includes(s.moi) : undefined);
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (jeJoue(e)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const g = e.gagnants, noms = g.map(prenom), album = e.album.map(a => a.photo), infos = p => { const a = e.album.find(x => x.photo === p); return `${a.defi[0].toUpperCase() + a.defi.slice(1)}, par ${a.de === s.moi ? "toi" : fiche(a.de).pseudo}`; };
  zoneBas = el("div", { class: "bas" });
  montrer("Fin de la chasse",
    g.length > 0 && el("div", { class: "elus" }, g.slice(0, 4).map(id => avatar(id, g.length > 1 ? "grand" : "geant"))),
    el("h2", { class: "centre" }, !g.length ? "Personne n'a marqué de point" : g.length > 1 ? `${liste(noms)}, à égalité` : g[0] === s.moi ? "Tu gagnes la chasse !" : `${noms[0]} gagne la chasse !`),
    tableau(e), bilan,
    album.length > 0 && el("h2", { class: "sous" }, "L'album des gagnantes"),
    album.length > 0 && el("div", { class: "mur" }, e.album.map((a, i) => el("button", { type: "button", class: "photo", "aria-label": infos(a.photo), onclick: () => agrandir(album, i, infos) }, image(a.photo), el("span", { class: "auteur" }, avatar(a.de, "mini"), el("b", {}, prenom(a.de)))))),
    zoneBas); pied();
}
function piedFin() {
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
