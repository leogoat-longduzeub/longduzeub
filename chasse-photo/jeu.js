// Les écrans de « Chasse photo ». Les règles sont dans moteur.js, les défis dans defis.js, les photos dans images.js.
{
const JEU = "Chasse photo", MIN = 3, MAX = 16, MAISON = "Nos défis", CLE = "longduzeub.chassephoto";
const GRACE = 15000; // après la fin du temps, le délai laissé aux photos encore en route
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), visionneuse = document.getElementById("visionneuse"), appareil = document.getElementById("appareil");

/* ---------- Mémoire du téléphone ---------- */
const DEPART = ["Objets", "Mises en scène", "Défis créatifs", "Soirée", "En équipe"].filter(t => DEFIS[t]);
let memo = { themes: DEPART, total: 6, duree: 180, galerie: false, categories: false, remake: false, maison: [], vus: [], comptee: "", vote: null, envoi: null };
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
// Des confettis aux couleurs du jeu, une seule fois, sans gêner les boutons.
function confettis() {
  if (calme.matches) return; const z = el("div", { class: "confettis", "aria-hidden": "true" }, Array.from({ length: 44 }, (_, i) => el("i", { style: `left:${Math.random() * 100}%;--c:${["#f1c68e", "#fff", "#e0912f", "#ffe2b0"][i % 4]};--d:${Math.random() * .7}s;--v:${2 + Math.random() * 1.6}s;--x:${Math.random() * 120 - 60}px;--r:${360 + Math.random() * 720}deg` })));
  document.body.append(z); setTimeout(() => z.remove(), 4600);
}
const calme = matchMedia("(prefers-reduced-motion:reduce)");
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
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos défis", action: () => maison() }] }));
}
function regles() {
  const o = n => `../undercover/personnages/${n}.png`;
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([
    { image: "../commun/objets/chasse-photo.png", texte: "Tout le monde reçoit le même défi et part le photographier avant la fin du temps." },
    { image: o("fantome"), texte: "Les photos s'affichent sans le nom de leur auteur." },
    { image: o("juge"), texte: "Chacun vote pour sa préférée, jamais pour la sienne." },
    { image: o("bouffon"), texte: "Tu marques 1 point par voix reçue, et 2 de plus si ta photo arrive en tête." }]),
    el("p", { class: "doux" }, "Défis en équipe : une seule photo par équipe, et chacun de l'équipe marque les points. Il faut être au moins 4."),
    el("p", { class: "doux" }, "Votes par catégorie : une voix pour la plus drôle, une pour la plus belle, une pour la plus gênante. Chaque catégorie gagnée rapporte 1 point de plus."),
    el("p", { class: "doux" }, "Remake : pour le dernier défi, tout le monde refait à sa façon la photo la plus aimée de la partie."),
    el("p", { class: "doux" }, "Avec une TV, les photos y défilent en grand pendant le vote."),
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
// À plus de huit, regarder les photos prend du temps : moins de défis, et plus courts.
function formules(n) {
  const l = n > 8 ? [["Rapide", 3, 60], ["Normale", 5, 120], ["Longue", 8, 180]] : [["Rapide", 4, 60], ["Normale", 6, 180], ["Longue", 10, 300]];
  return l.map(([nom, total, duree]) => ({ nom, detail: `${total} défis, environ ${dureeDe(total, duree)} min`, valeurs: { total, duree } }));
}
const dureeDe = (total, duree) => Math.round(total * (duree + 75) / 60 / 5) * 5 || 5;
let attendu = null, tele = null;
function options(zone, salon = attendu) {
  if (salon !== attendu) { attendu = salon; let n = salon.joueurs.length; const t = tele = el("p", { class: "doux" });
    Tele.lier(salon).quand("tv", ({ lien }) => t.replaceChildren(...(lien === "absente" ? ["Avec une TV : ouvre ", el("b", {}, Salon.adresseTV), " dessus et entre le code ", el("b", {}, salon.code), ". Les photos y défilent en grand."] : [el("b", {}, "La TV est prête.")])));
    salon.ecouter("joueurs", l => { if (l.length > 8 !== n > 8 && zone.isConnected) options(zone); n = l.length; }); }
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  zone.classList.add("options");
  const bascule = (cle, nom, oui, non = oui) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo[cle]), onclick() { memo[cle] = !memo[cle]; redessiner(); } }, el("span", {}, el("b", {}, nom), el("small", {}, memo[cle] ? oui : non)), el("i"));
  zone.replaceChildren(...[tele,
    el("h2", {}, "Partie"), Aides.formules(formules(salon.joueurs.length), memo, v => { Object.assign(memo, v); redessiner(); }),
    el("h2", {}, "Temps pour chaque photo"),
    el("div", { class: "puces egales" }, [60, 120, 180, 300].map(n => puce(temps(n), memo.duree === n, () => { memo.duree = n; redessiner(); }))),
    el("h2", {}, "Nombre de défis"),
    el("div", { class: "puces egales" }, [3, 4, 5, 6, 8, 10].map(n => puce(n, memo.total === n, () => { memo.total = n; redessiner(); }))),
    el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, [...Object.keys(DEFIS), MAISON].map(t => puce(t === MAISON ? `${t} (${memo.maison.length})` : t, memo.themes.includes(t), () => {
      if (t === MAISON && !memo.maison.length) return maison(redessiner);
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))),
    bouton("Écrire nos défis", () => maison(redessiner), "lien"),
    memo.themes.includes("En équipe") && el("p", { class: "doux" }, "Les défis en équipe sortent à partir de 4 joueurs."),
    bascule("categories", "Voter par catégorie", "Trois voix : la plus drôle, la plus belle, la plus gênante.", "Une seule voix, pour sa préférée."),
    bascule("remake", "Finir par un remake", "Le dernier défi : refaire la photo la plus aimée de la partie.", "Le dernier défi est un défi comme les autres."),
    bascule("galerie", "Autoriser les anciennes photos", "On peut aussi choisir dans sa galerie.", "Il faut prendre la photo sur le moment.")].filter(Boolean));
}

/* ---------- Partie ---------- */
let s = null, L = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false;
let prise = null;            // la photo prise, pas encore envoyée : { tour, id, blob, texte, url }
const vues = new Map();      // photo -> adresse locale de l'image, gardée pour l'album
const fichiers = new Map();  // photo -> l'image elle-même, pour l'enregistrer
const morceaux = new Map();  // hôte : photos en cours d'arrivée
const E = () => s && L?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const jeJoue = e => e.gens.some(j => j.id === s.moi);

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "chasse-photo", titre: "Chasse photo", min: MIN, max: MAX, tv: true, reglages: (zone, salon) => { Tele.lier(salon); options(zone, salon); }, memoire: () => ({ vues: memo.vus, maison: memo.maison }) }); } finally { entree = false; attendu = null; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); preparer();
  L.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("canaux", c => { garderPhotos(c); if (E()?.phase) pied(); }); L.quand("etat", suivre);
  s.ecouter("hote", () => { arbitre = null; morceaux.clear(); suivre(); if (E()?.phase) pied(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase) pied(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function oublierPhotos() { jeter(); for (const u of vues.values()) URL.revokeObjectURL(u); vues.clear(); fichiers.clear(); morceaux.clear(); }
function quitterEcran() { cle = ""; bilan = null; memo.envoi = null; garder(); Aides.pause(); veille?.release?.().catch(() => {}); veille = null; fermerTout(); accueil(); oublierPhotos(); }
function preparer() { arbitre = null; cle = ""; bilan = null; Aides.pause(); fermerTout(); montrer("Chasse photo", el("div", { class: "vide" }, logo(), el("p", {}, "L'hôte prépare les défis…"))); if (!E()?.phase) oublierPhotos(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); fermerTout();
  const e = E(), enJeu = e?.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles },
    enJeu && s.estHote && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => s?.agir("pause").catch(rate) },
    enJeu && s.estHote && { texte: "Terminer la partie", detail: "On passe tout de suite au classement.", action: () => s?.agir("terminer").catch(rate), sur: true },
    { texte: "Quitter la partie", detail: enJeu ? "Les autres continuent. Tu ne pourras revenir qu'à la prochaine." : "", action: () => { const p = s; s = null; p.quitter(); quitterEcran(); }, sur: !!enJeu }]);
};

/* ---- Photos reçues */
function garderPhotos(canaux) {
  let neuve = false;
  for (const [nom, d] of Object.entries(canaux ?? {})) {
    const id = nom.startsWith("photo-") && nom.slice(6);
    if (!id || vues.has(id) || typeof d?.d !== "string") continue;
    const b = Images.decoder(d.d); fichiers.set(id, b); vues.set(id, URL.createObjectURL(b)); neuve = true;
  }
  if (neuve) for (const i of document.querySelectorAll("img[data-photo]:not([src])")) if (vues.has(i.dataset.photo)) i.src = vues.get(i.dataset.photo);
}
const motDe = p => { const e = E(), m = e?.mots?.[p] ?? e?.album?.find(a => a.photo === p)?.mot; return m ? `«\u00a0${m}\u00a0»` : ""; };
const image = (id, alt = "") => el("img", { "data-photo": id, src: vues.get(id), alt, decoding: "async", draggable: "false" });

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = (etat, canaux = {}) => L.ecrire(etat, { canaux: { arbitre: { membres: [], data: arbitre }, ...canaux } });
function demarrer() {
  const possibles = reserve(), seuls = possibles.filter(q => !EN_EQUIPE.has(q));
  // À trois, pas d'équipes : ces défis restent de côté.
  const tous = s.joueurs.length > 3 ? possibles : seuls.length ? seuls : DEFIS["Objets"], defis = Salon.glisser(s, Moteur.tirer(tous, [...Salon.dejaVues(s, tous), ...memo.vus], memo.total + Moteur.RESERVE), memo.total), p = Moteur.creer({ gens: s.joueurs, defis, total: memo.total, duree: memo.duree, galerie: memo.galerie, remake: memo.remake, equipes: EN_EQUIPE, categories: memo.categories ? CATEGORIES.length : 0, t: L.maintenant() });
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
  if (!s?.estHote) return;
  if (type === "veux") return de === "tv" ? donnerTV(data?.photo) : undefined;
  if (type === "pause" || type === "reprendre") return de === s.hote ? changer(e => type === "pause" ? Moteur.pauser(e, L.maintenant()) : Moteur.reprendre(e, L.maintenant())) : undefined;
  if (type === "terminer") return de === s.hote ? changer((e, a) => { if (e.phase === "fin") return false; if (e.phase === "vote") Moteur.compter(e, a, L.maintenant()); e.pause = 0; e.total = e.numero; Moteur.suivante(e, a, L.maintenant(), presents()); }) : undefined;
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data?.tour, data?.pour)) return false; if (Moteur.complet(e, presents())) Moteur.compter(e, a, L.maintenant()); });
  if (type === "photo") {
    const { tour, id, i, n, d, mot } = data ?? {}, e = E();
    if (typeof d !== "string" || d.length > Images.MORCEAU || !(n >= 1 && n <= Images.MORCEAUX) || !(i >= 0 && i < n) || e?.phase !== "chasse" || tour !== e.tour || e.faits.includes(de)) return;
    const k = de + "/" + id, l = morceaux.get(k) ?? {}; l[i] = d; morceaux.set(k, l);
    if (Object.keys(l).length < n) return;
    morceaux.delete(k); const texte = Array.from({ length: n }, (_, x) => l[x] ?? "").join("");
    return changer((e, a) => {
      if (!Moteur.rendre(e, a, de, tour, id, mot)) return false;
      const equipiers = e.equipes ? Moteur.equipe(e, de).filter(x => x !== de) : [];
      if (!e.pause && Moteur.complet(e, presents())) Moteur.exposer(e, a, L.maintenant());
      // Les équipiers apprennent quelle photo est la leur, sans que les autres le sachent.
      return { canaux: { ...Object.fromEntries(equipiers.map(x => ["equipe-" + x, { membres: [x], data: { partie: e.id, tour, id } }])), ["photo-" + id]: { membres: e.gens.map(j => j.id), data: { d: texte } } } };
    });
  }
}
// La TV demande les photos une par une. Sans liaison directe, elles partent en petits paquets.
async function donnerTV(id) {
  if (!/^[a-z0-9]{8,24}$/.test(id)) return;
  for (let k = 0; k < 6 && s && !s.canaux["photo-" + id]; k++) await pause(300); // l'état arrive parfois avant la photo
  const d = s?.canaux["photo-" + id]?.d; if (!d) return;
  const taille = L.lienTV === "secours" ? 7000 : d.length, n = Math.ceil(d.length / taille);
  for (let i = 0; i < n; i++) L.envoyer("tv", "photo", { id, i, n, d: d.slice(i * taille, (i + 1) * taille) });
}
const presents = () => s.joueurs.map(j => j.id);
// Tour suivant : seules les photos gagnantes restent en ligne, pour l'album.
const avancer = (tour, passer) => changer((e, a) => {
  if (e.tour !== tour || e.phase !== (passer ? "chasse" : "resultat") || passer && e.faits.length) return false;
  const canaux = Object.fromEntries(Moteur.inutiles(e).map(p => ["photo-" + p, null]));
  Moteur.suivante(e, a, L.maintenant(), presents(), passer); morceaux.clear(); return { canaux };
});
const presser = (tour, phase) => changer((e, a) => { if (e.tour !== tour || e.phase !== phase) return false; Moteur[phase === "chasse" ? "exposer" : "compter"](e, a, L.maintenant()); });

/* ---- Horloge : une seule, chaque seconde. L'appareil photo peut geler la page : au retour, on laisse d'abord passer les photos. */
let dernier = Date.now(), reveil = 0, occupe = false;
setInterval(() => {
  const t = Date.now(); if (t - dernier > 4000) reveil = t; dernier = t;
  const e = E(); if (!s || s.phase !== "jeu" || !e?.phase) return;
  if (e.pause) return;
  if (e.phase === "chasse") {
    const reste = e.fin - L.maintenant(); aiguille(reste, e);
    if (reste <= 0 && prise?.tour === e.tour && !prise.envoyee) envoyer();
  }
  renvoyer(e);
  if (!s.estHote || occupe || t - reveil < 8000 || !s.joueurs.some(j => j.moi)) return;
  const tous = Moteur.complet(e, presents());
  if (e.phase === "chasse" && (tous || L.maintenant() > e.fin + GRACE)) { occupe = true; presser(e.tour, "chasse").finally(() => occupe = false); }
  else if (e.phase === "vote" && tous) { occupe = true; presser(e.tour, "vote").finally(() => occupe = false); }
}, 1000);

/* ---- Écrans */
// Avec une TV, elle dévoile les gagnants marche par marche : les téléphones attendent la fin pour ne rien gâcher.
let lever = 0;
const rideau = e => L.lienTV !== "absente" && e.debut && !e.pause ? Math.min(Moteur.suspense(e), e.debut + Moteur.suspense(e) - L.maintenant()) : 0;
function suspense(e) {
  montrer(e.phase === "fin" ? "Fin de la chasse" : entete(e), el("div", { class: "vide devoile" }, logo(), el("h2", {}, "Regarde la TV"), el("p", { class: "doux" }, e.phase === "fin" ? "Le podium arrive…" : "Les photos gagnantes arrivent…")));
}
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  Aides.pause({ oui: e.pause && e.phase !== "fin", hote: s.estHote, reprendre: () => s?.agir("reprendre").catch(rate) });
  const attend = rideau(e), c = [e.id, e.tour, e.phase, attend > 0].join();
  clearTimeout(lever); if (attend > 0) lever = setTimeout(suivre, attend + 50);
  if (c === cle) return pied();
  const direct = cle.startsWith(e.id); cle = c; fermerTout(); if (e.phase === "fin") compterPartie(e); if (attend > 0) return suspense(e); Sons.commun({ chasse: "depart", vote: "papier", resultat: "revele" }[e.phase]); if (e.phase === "resultat" && direct && e.resultats.some(r => r.gagne)) Sons.commun("applaudir", { volume: .4, dans: .4 });
  if (prise && (prise.tour !== e.tour || e.phase !== "chasse")) { if (!prise.recue && !e.photos.includes(prise.id) && !e.resultats.some(r => r.photo === prise.id)) signaler("Ta photo est arrivée trop tard."); jeter(); }
  ({ chasse: chasser, vote: voter, resultat, fin })[e.phase](e, direct);
}
const defi = (e, petit) => el("div", { class: "defi" + (petit ? " petit" : "") + (e.defi.length > 48 ? " long" : "") }, el("span", {}, "Photographie"), el("h2", {}, e.defi));
const entete = e => `Défi ${e.numero} sur ${e.total}`;
let zoneBas = null, zonePrise = null, cadran = null;

function monEquipe(e) {
  const l = Moteur.equipe(e, s.moi); if (l.length < 2) return null;
  return el("div", { class: "equipe" }, el("div", {}, l.map(id => avatar(id))), el("p", {}, el("b", {}, `Avec ${liste(l.filter(id => id !== s.moi).map(id => fiche(id).pseudo))}`), " Une seule photo pour toute l'équipe."));
}
/* Chasse */
function chasser(e) {
  zoneBas = el("div", { class: "bas" }); zonePrise = el("div", { class: "prise" });
  cadran = el("div", { class: "cadran", role: "timer" }, el("b"), el("i", {}, el("u")));
  if (!document.hidden && !e.pause) Aides.astuce("chasse.photo", "Une seule photo compte. Tu peux la refaire avant de la rendre.");
  montrer(e.modele ? "Le remake" : entete(e), defi(e), e.modele && el("div", { class: "modele" }, el("button", { type: "button", class: "photo", "aria-label": "Voir la photo à refaire en grand", onclick: () => agrandir([e.modele.photo], 0) }, image(e.modele.photo)), el("p", {}, el("b", {}, "La photo à refaire"), `De ${liste((e.modele.avec ?? [e.modele.de]).map(id => id === s.moi ? "toi" : fiche(id).pseudo))}. Touche-la pour la voir en grand.`)), e.equipes && jeJoue(e) && monEquipe(e), cadran, zonePrise, zoneBas); aiguille(e.fin - L.maintenant(), e); pied();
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
  Sons.jouer("photo"); if (!calme.matches) { const f = el("div", { class: "eclat" }); document.body.append(f); setTimeout(() => f.remove(), 700); } zonePrise?.classList.add("charge");
  try {
    const p = await Images.reduire(f); if (!encore()) return tard();
    const mot = prise?.mot; jeter(); prise = { ...p, mot, tour, partie, id: Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join(""), url: URL.createObjectURL(p.blob) };
    if (L.maintenant() >= E().fin) envoyer(); else pied();
  } catch (x) { signaler(x.message); }
  finally { zonePrise?.classList.remove("charge"); }
};
function jeter() { if (prise) URL.revokeObjectURL(prise.url); prise = null; }
async function envoyer() {
  const p = prise; if (!p || !s) return;
  if (!p.essais) Sons.jouer("envoye"); p.envoyee = true; p.essais = (p.essais ?? 0) + 1; p.t = Date.now(); pied();
  memo.envoi = { partie: p.partie, tour: p.tour, id: p.id }; garder();
  const l = Images.couper(p.texte);
  try { await Promise.all(l.map((d, i) => s.agir("photo", { tour: p.tour, id: p.id, i, n: l.length, d, ...(p.mot ? { mot: p.mot } : {}) }))); }
  catch (x) { if (prise === p && p.essais >= 4) { p.envoyee = false; p.essais = 0; rate(x); pied(); } }
}
// Si l'hôte change ou se recharge pendant l'envoi, la photo repart.
function renvoyer(e) {
  if (e.phase === "chasse" && prise?.envoyee && !prise.recue && prise.essais < 5 && Date.now() - prise.t > 12000 * prise.essais) envoyer();
}
const maPhoto = e => { const d = s.canaux["equipe-" + s.moi]; return d?.partie === e.id && d.tour === e.tour ? d.id : maSeule(e); };
const maSeule = e => memo.envoi?.partie === e.id && memo.envoi.tour === e.tour ? memo.envoi.id : null;

function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return;
  ({ chasse: piedChasse, vote: piedVote, resultat: piedResultat, fin: piedFin })[e.phase](e);
}
// En équipe, un seul nom par équipe pendant la chasse.
const attendus = e => { const l = s.joueurs.filter(j => !e.faits.includes(j.id) && e.gens.some(g => g.id === j.id)); return e.equipes && e.phase === "chasse" ? l.filter((j, i) => l.findIndex(x => Moteur.equipe(e, j.id).includes(x.id)) === i) : l; };
const rendues = e => e.equipes ? e.equipes.filter(q => q.some(id => e.faits.includes(id))).length : e.faits.length;
function attente(l, debut, quoi) { return el("p", { role: "status" }, !l.length ? "Tout le monde est prêt !" : l.length > 3 ? `${debut} Il manque ${l.length} ${quoi}.` : `${debut} On attend ${liste(l.map(j => j.moi ? "la tienne" : j.pseudo))}.`); }
function piedChasse(e) {
  const fait = e.faits.includes(s.moi), fini = L.maintenant() >= e.fin, joue = jeJoue(e);
  if (fait && prise) prise.recue = true;
  const vue = prise?.url ?? (fait ? vues.get(maPhoto(e)) : null), etat = [vue, prise?.envoyee, fait, fini].join();
  if (zonePrise.dataset.etat !== etat) {
    zonePrise.dataset.etat = etat;
    zonePrise.replaceChildren(...[
      vue ? el("div", { class: "tirage" + (prise && !prise.vue ? " neuf" : "") }, el("img", { src: vue, alt: "Ta photo" }), (fait || prise?.envoyee) && el("span", { class: "tampon rendu" }, fait ? e.equipes ? "Photo de l'équipe" : "Photo rendue" : "Envoi…"))
        : fait ? el("p", { class: "doux centre" }, "Ta photo est rendue.")
        : fini || !joue ? el("p", { class: "doux centre" }, joue ? "Tu n'as pas rendu de photo pour ce défi." : "Tu regardes cette partie.")
        : el("button", { type: "button", class: "declencheur", onclick: photographier }, logo(), el("b", {}, "Prendre la photo"))].filter(Boolean));
  }
  if (prise) prise.vue = true;
  const l = attendus(e), libre = prise && !prise.envoyee && !fait;
  // Le champ de légende reste en place tant qu'on écrit : l'écran se met à jour à chaque photo rendue par les autres.
  const place = libre ? prise.id + (s.estHote && e.faits.length > 0) : "";
  if (libre && zoneBas.dataset.prise === place) return; zoneBas.dataset.prise = place;
  zoneBas.replaceChildren(...[
    libre && el("input", { class: "champ mot", maxlength: Moteur.LEGENDE, value: prise.mot ?? "", placeholder: "Ajouter une légende", "aria-label": "Légende de la photo, si tu veux", autocomplete: "off", enterkeyhint: "done", oninput: ev => { if (prise) prise.mot = ev.target.value.trim(); }, onkeydown: ev => { if (ev.key === "Enter") ev.target.blur(); } }),
    prise && !prise.envoyee && !fait ? el("div", { class: "duo" }, bouton("Refaire", photographier), bouton("Rendre cette photo", envoyer, "fort"))
      : fait ? attente(l, "C'est rendu !", "photos") : fini ? el("p", { role: "status" }, "On ramasse les dernières photos…") : el("p", { class: "compte", role: "status" }, e.faits.length ? `${pl(rendues(e), "photo")} ${rendues(e) > 1 ? "rendues" : "rendue"} sur ${rendues(e) + l.length}` : "Le temps continue pendant que tu prends la photo."),
    s.estHote && (e.faits.length ? bouton("Finir sans attendre", () => presser(e.tour, "chasse"), "lien") : e.passable && !prise && bouton("Changer de défi", () => avancer(e.tour, true), "lien"))].filter(Boolean));
}

/* Vote. memo.vote.pour : une photo par catégorie (ou une seule photo), et parti dit si le vote est envoyé. */
const combien = e => e.categories || 1;
const choix = e => memo.vote?.id === e.id && memo.vote.tour === e.tour && Array.isArray(memo.vote.pour) ? memo.vote.pour : [];
const aVote = e => e.faits.includes(s.moi) || choix(e).length > 0 && !!memo.vote.parti;
const nomCategorie = (e, c) => e.categories ? CATEGORIES[c] : "Ton vote";
function voter(e) {
  zoneBas = el("div", { class: "bas" });
  if (!document.hidden && !e.pause) e.categories ? Aides.astuce("chasse.categories", "Une même photo peut gagner plusieurs catégories.") : Aides.astuce("chasse.vote", "Touche une photo pour la voir en grand, puis vote.");
  montrer(entete(e), defi(e, true), el("div", { class: "mur" }, e.photos.map((p, i) => el("button", { type: "button", class: "photo", "data-id": p, "aria-label": `Photo ${i + 1}`, style: `--i:${i}`, onclick: () => agrandir(e.photos, i) }, el("span", { class: "vue" }, image(p), el("em", { class: "numero" }, i + 1)), ...(motDe(p) ? [el("span", { class: "mot" }, motDe(p))] : [])))), zoneBas); pied();
}
function piedVote(e) {
  const pour = choix(e), fait = aVote(e), mienne = maPhoto(e), plein = Array.from({ length: combien(e) }, (_, c) => pour[c]).every(Boolean);
  for (const b of scene.querySelectorAll(".mur .photo")) {
    const id = b.dataset.id, noms = pour.map((p, c) => p === id ? nomCategorie(e, c) : null).filter(Boolean);
    b.classList.toggle("choisie", noms.length > 0); b.classList.toggle("palie", fait && !noms.length);
    b.querySelector(".tampon")?.remove(); if (noms.length || id === mienne) b.append(el("span", { class: "tampon" }, noms.length ? enTitre(noms) : e.equipes ? "La vôtre" : "La tienne"));
  }
  const l = attendus(e).filter(j => !(j.moi && fait)), manque = Array.from({ length: combien(e) }, (_, c) => c).filter(c => !pour[c]);
  zoneBas.replaceChildren(...[
    fait ? attente(l, "A voté !", "votes") : !jeJoue(e) ? el("p", {}, "Le groupe vote.") : !e.categories ? el("p", {}, "Touche une photo pour voter.")
      : plein ? bouton("Envoyer mes votes", envoyerVote, "fort") : el("p", {}, `Il te reste : ${liste(manque.map(c => CATEGORIES[c].toLowerCase()))}.`),
    s.estHote && e.faits.length > 0 && bouton("Compter sans attendre", () => presser(e.tour, "vote"), "lien")].filter(Boolean));
}
function donnerVoix(photo, c = 0) {
  const e = E(); if (e?.phase !== "vote" || aVote(e)) return;
  const pour = Array.from({ length: combien(e) }, (_, i) => choix(e)[i] ?? null); pour[c] = pour[c] === photo ? null : photo;
  memo.vote = { id: e.id, tour: e.tour, pour, parti: false }; garder();
  if (!e.categories) { visionneuse.close(); return envoyerVote(); }
  Sons.jouer("pop"); pied();
}
function envoyerVote() {
  const e = E(), v = memo.vote; if (e?.phase !== "vote" || aVote(e)) return; v.parti = true; garder(); pied();
  s.agir("vote", { tour: e.tour, pour: v.pour }).catch(x => { v.parti = false; garder(); rate(x); pied(); });
}

/* Photo en grand : on glisse de l'une à l'autre. infos(photo) donne la légende. */
function agrandir(photos, debut, infos = () => null) {
  const bande = el("div", { class: "bande" }, photos.map(p => el("figure", {}, image(p, "Photo en grand")))), bas = el("div", { class: "legende" });
  let ici = -1;
  const maj = () => {
    const k = Math.max(0, Math.min(photos.length - 1, Math.round(bande.scrollLeft / (bande.clientWidth || 1)))); if (k === ici) return; ici = k;
    const p = photos[k], e = E(), t = [infos(p), motDe(p)].filter(Boolean), peut = e?.phase === "vote" && !aVote(e) && jeJoue(e);
    bas.replaceChildren(...[photos.length > 1 && el("small", {}, `${k + 1} sur ${photos.length}`), ...t.map(x => el("p", {}, x)),
      peut && (p === maPhoto(e) ? el("p", {}, e.equipes ? "C'est la photo de ton équipe, tu ne peux pas voter pour elle." : "C'est ta photo, tu ne peux pas voter pour elle.")
        : e.categories ? el("div", { class: "categories" }, CATEGORIES.map((n, c) => el("button", { type: "button", class: "puce", "aria-pressed": String(choix(e)[c] === p), onclick() { donnerVoix(p, c); ici = -1; maj(); } }, n)))
        : bouton("Voter pour cette photo", () => donnerVoix(p), "fort")),
      e?.phase !== "vote" && e?.phase !== "chasse" && bouton("Enregistrer ou partager", () => partager(p))].filter(Boolean));
  };
  bande.onscroll = maj;
  visionneuse.replaceChildren(el("button", { type: "button", class: "fermer", "aria-label": "Fermer", onclick: () => visionneuse.close() }, "×"), bande, bas);
  if (!visionneuse.open) visionneuse.showModal();
  bande.scrollLeft = debut * bande.clientWidth; maj();
}
const partager = p => enregistrer([p]);
// Le partage du téléphone sait enregistrer plusieurs photos d'un coup ; ailleurs, elles sont téléchargées une par une.
async function enregistrer(photos) {
  const l = photos.filter(p => fichiers.has(p)).map((p, i) => new File([fichiers.get(p)], `chasse-photo-${String(i + 1).padStart(2, "0")}-${p.slice(0, 4)}.jpg`, { type: "image/jpeg" }));
  if (!l.length) return signaler("Les photos n'ont pas fini d'arriver. Réessaie dans un instant.");
  try {
    if (navigator.canShare?.({ files: l })) return await navigator.share({ files: l });
    for (const f of l) { const u = URL.createObjectURL(f), a = el("a", { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); await pause(250); }
  } catch (x) { if (x.name !== "AbortError") signaler("Les photos n'ont pas pu être enregistrées."); }
}

/* Résultat */
const prenom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const auteurs = r => liste((r.avec ?? [r.de]).map(prenom));
const enTitre = l => l.map((n, i) => i ? n.toLowerCase() : n).join(", "), lauriers = r => enTitre((r.titres ?? []).map(c => CATEGORIES[c]));
const classement = e => [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]);
function resultat(e, direct) {
  const tetes = e.resultats.filter(r => r.gagne), autres = e.resultats.filter(r => !r.gagne), ordre = [...tetes, ...autres], photos = ordre.map(r => r.photo), moi = e.resultats.find(r => (r.avec ?? [r.de]).includes(s.moi));
  const infos = p => { const r = e.resultats.find(x => x.photo === p); return `${lauriers(r) ? lauriers(r) + ". " : ""}${auteurs(r)}, ${pl(r.voix, "voix")}`; };
  const carte = (r, i) => el("button", { type: "button", class: "photo", "aria-label": infos(r.photo), onclick: () => agrandir(photos, i, infos) }, image(r.photo), lauriers(r) && el("span", { class: "tampon" }, lauriers(r)), motDe(r.photo) && el("span", { class: "mot" }, motDe(r.photo)), el("span", { class: "auteur" }, avatar(r.de, "mini"), el("b", {}, auteurs(r)), el("em", {}, pl(r.voix, "voix"))));
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), defi(e, true),
    !e.resultats.length && el("div", { class: "vide" }, logo(), el("p", {}, "Personne n'a rendu de photo.")),
    e.resultats.length === 1 && el("p", { class: "centre" }, tetes[0].avec ? `Une seule photo rendue : 2 points pour ${liste(tetes[0].avec.map(id => id === s.moi ? "toi" : fiche(id).pseudo))}.` : `Une seule photo rendue : ${tetes[0].de === s.moi ? "tu gagnes" : prenom(tetes[0].de) + " gagne"} 2 points.`),
    e.resultats.length > 1 && !tetes.length && el("p", { class: "centre" }, "Aucune photo n'a reçu de voix."),
    tetes.length > 0 && el("div", { class: "tete" + (tetes.length > 1 ? " mur" : "") + (direct ? " anime" : "") }, tetes.map(carte)),
    moi && el("p", { class: "gain" + (moi.points ? " oui" : "") }, moi.points ? `+${pl(moi.points, "point")} pour ${moi.avec ? "chacun de ton équipe" : "ta photo"}` : `0 point pour ${moi.avec ? "votre" : "ta"} photo cette fois`),
    autres.length > 0 && el("div", { class: "mur" }, autres.map((r, i) => carte(r, i + tetes.length))),
    el("h2", { class: "sous" }, "Classement"), tableau(e), zoneBas); pied();
}
const tableau = e => el("ol", { class: "liste scores" }, classement(e).map((j, i) => el("li", { class: e.gagnants?.includes(j.id) ? "gagnant" : "", style: `--i:${i}` }, avatar(j.id), el("b", {}, prenom(j.id)), el("strong", {}, pl(e.points[j.id], "point")))));
function piedResultat(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Défi suivant" : "Voir le gagnant", ev => { ev.currentTarget.disabled = true; avancer(e.tour, false); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}

/* Fin */
function compterPartie(e) {
  if (memo.comptee === e.id) return; memo.comptee = e.id; garder();
  if (jeJoue(e)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
}
function fin(e, direct) {
  Sons.fin(e.id, jeJoue(e) ? e.gagnants.includes(s.moi) : undefined);
  // Les photos gagnantes entrent dans l'album de la soirée. Chaque téléphone les a déjà : rien à envoyer.
  if (!s.essai) Salon.album().then(async A => { for (let k = 0; k < 20 && s && e.album.some(a => !fichiers.has(a.photo)); k++) await pause(500); for (const a of e.album) if (s && fichiers.has(a.photo)) await A.ajouter(s, { id: "cp-" + a.photo, texte: a.mot ? `${a.defi} : « ${a.mot}\u00a0»` : a.defi, par: liste((a.avec ?? [a.de]).map(id => fiche(id).pseudo)), de: a.de, image: fichiers.get(a.photo), partage: false }); }).catch(() => {});
  const g = e.gagnants, noms = g.map(prenom), album = e.album.map(a => a.photo), infos = p => { const a = e.album.find(x => x.photo === p); return `${a.defi[0].toUpperCase() + a.defi.slice(1)}, par ${liste((a.avec ?? [a.de]).map(id => id === s.moi ? "toi" : fiche(id).pseudo))}`; };
  if (direct && g.length) confettis();
  zoneBas = el("div", { class: "bas" });
  montrer("Fin de la chasse",
    g.length > 0 && el("div", { class: "elus" }, g.slice(0, 4).map(id => avatar(id, g.length > 1 ? "grand" : "geant"))),
    el("h2", { class: "centre" }, !g.length ? "Personne n'a marqué de point" : g.length > 1 ? `${liste(noms)}, à égalité` : g[0] === s.moi ? "Tu gagnes la chasse !" : `${noms[0]} gagne la chasse !`),
    tableau(e), bilan,
    album.length > 0 && el("h2", { class: "sous" }, "L'album des gagnantes"),
    album.length > 0 && el("div", { class: "mur" }, e.album.map((a, i) => el("button", { type: "button", class: "photo", "aria-label": infos(a.photo), onclick: () => agrandir(album, i, infos) }, image(a.photo), lauriers(a) && el("span", { class: "tampon" }, lauriers(a)), a.mot && el("span", { class: "mot" }, `«\u00a0${a.mot}\u00a0»`), el("span", { class: "auteur" }, avatar(a.de, "mini"), el("b", {}, auteurs(a)))))),
    vues.size > 0 && el("div", { class: "enregistrer" }, album.length > 0 && bouton("Enregistrer l'album", () => enregistrer(album)), vues.size > album.length && bouton(`Toutes les photos (${vues.size})`, () => enregistrer([...vues.keys()]))),
    zoneBas); pied();
}
function piedFin() {
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
