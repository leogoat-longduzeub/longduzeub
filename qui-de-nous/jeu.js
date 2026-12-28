// Les écrans de « Qui de nous ? ». Les règles sont dans moteur.js, les questions dans questions.js.
{
const JEU = "Qui de nous", MIN = 3, MAX = 16, MAISON = "Nos questions", ADULTE = "Osé 18+", CLE = "longduzeub.quidenous";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
const THEMES = Object.keys(QUESTIONS).filter(t => t !== ADULTE);
let memo = { themes: THEMES, rythme: 1, defense: false, devine: false, portraits: {}, montrer: false, maison: [], vues: [], comptee: "", vote: null, connus: null, locaux: null };
// Rapide, normal ou long : moins de questions quand on est nombreux, car chaque vote prend plus de temps.
const combien = (rythme, n) => (n > 8 ? [6, 10, 18] : [8, 15, 25])[rythme] ?? 15;
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
// Les thèmes ajoutés au jeu depuis la dernière fois sont cochés d'office.
const ANCIENS = ["Caractère", "Survie", "Soirée", "Argent", "Amour", "Téléphone et internet", "Vie de tous les jours", "École et travail", "Voyages", "Absurde"];
for (const t of THEMES) if (!(memo.connus ?? ANCIENS).includes(t) && !memo.themes.includes(t)) memo.themes.push(t);
memo.connus = Object.keys(QUESTIONS);
// Le thème pour adultes est décoché à chaque ouverture du jeu.
memo.themes = memo.themes.filter(t => t !== ADULTE && QUESTIONS[t] || t === MAISON && memo.maison.length);
if (!memo.themes.length) memo.themes = [...THEMES];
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
const main = () => el("img", { class: "main", src: "../commun/objets/qui-de-nous.png", alt: "", width: 100, height: 100 });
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
  montrer("Qui de nous ?", Accueil.creer({ teinte: "#125a62", photo: "../commun/photos/qui-de-nous.jpg", film: { src: "../commun/scenes/qui-de-nous", bruits: [[.2, "glisse"], [1.14, "revele"], [1.52, "ressort"]] }, nom: "Qui de nous ?", phrase: "Une question, un vote secret, un coupable.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [gardee && { icone: "reprendre", texte: "Reprendre la partie", detail: "Là où vous en étiez", action: () => jouerLocal(gardee), fort: true },
      { icone: "chacun", texte: "Un téléphone chacun", detail: "Ensemble ou à distance", action: jouer, fort: !gardee }, { icone: "seul", texte: "Un seul téléphone", detail: "On se le passe", action: preparerLocal }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos questions", action: () => maison() }, Object.keys(memo.portraits).length > 0 && { texte: "Nos portraits", action: portraits }].filter(Boolean) }));
}
function regles() {
  const im = "../commun/objets/qui-de-nous.png";
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image: im, texte: "Chacun désigne en secret la personne du groupe qui correspond à la question." }, { image: im, texte: "Quand tout le monde a voté, la photo du plus désigné s'affiche." },
    { image: im, texte: "1 point si tu as voté comme la majorité, 2 points si tu t'es désigné toi-même avec raison." }]),
    el("p", { class: "doux" }, "En option : le plus désigné se défend 15 secondes avant un second vote, et chacun devine combien de voix il va recevoir pour 1 point de plus."),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Nos portraits : ce que le groupe pense de chacun, de soirée en soirée ---------- */
const themeDe = q => Object.keys(QUESTIONS).find(t => QUESTIONS[t].includes(q)) ?? MAISON;
// Une partie finie s'ajoute au portrait de chacun, retrouvé par son pseudo.
function retenir(e) {
  for (const j of e.gens) {
    const p = memo.portraits[j.pseudo.trim().toLowerCase()] ??= { nom: j.pseudo, themes: {}, parties: 0, mieux: null }; p.nom = j.pseudo; p.parties++; p.vu = Date.now();
    for (const h of e.histoire) if (h.voix[j.id]) { const t = themeDe(h.q); p.themes[t] = (p.themes[t] ?? 0) + h.voix[j.id]; }
    const d = Moteur.dossier(e, j.id); if (d && d.n >= (p.mieux?.n ?? 0)) p.mieux = d;
  }
  const l = Object.entries(memo.portraits); if (l.length > 40) memo.portraits = Object.fromEntries(l.sort((a, b) => (b[1].vu ?? 0) - (a[1].vu ?? 0)).slice(0, 40)); // les plus récents
}
const portraitDe = pseudo => Moteur.portrait(memo.portraits[pseudo.trim().toLowerCase()]?.themes);
function portraits() {
  const l = Object.values(memo.portraits).sort((a, b) => b.parties - a.parties);
  ouvrir(el("h2", {}, "Nos portraits"), el("p", { class: "doux" }, "Ils se complètent à chaque partie finie sur ce téléphone."),
    el("ul", { class: "liste portraits" }, l.map(p => {
      const t = Moteur.portrait(p.themes), som = Object.values(p.themes).reduce((a, b) => a + b, 0), g = [...groupe, ...(s?.joueurs ?? []), Compte.moi()].find(j => j.pseudo?.toLowerCase() === p.nom.toLowerCase()) ?? { pseudo: p.nom };
      return el("li", {}, el("span", { class: "av" }, Compte.avatar(g)), el("div", {}, el("b", {}, p.nom), el("strong", {}, t ? t.titre : "Encore un mystère"),
        el("small", {}, `${pl(p.parties, "partie")}, ${pl(som, "voix")}` + (t ? `, dont ${t.voix} en « ${t.theme} »` : "")), p.mieux && el("small", {}, `Son record : ${p.mieux.q} (${pl(p.mieux.n, "voix")})`)));
    })),
    bouton("Tout effacer", ev => { const b = ev.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = "Toucher encore pour effacer"; return; } memo.portraits = {}; garder(); fenetre.close(); if (!s) accueil(); }, "lien"), bouton("Fermer", () => fenetre.close(), "fort"));
}

/* ---------- Nos questions ---------- */
function propre(t) {
  t = t.trim().replace(/\s+/g, " ").replace(/^qui (de|d'entre) nous\s*/i, "").replace(/[\s?]+$/, "");
  return t && t[0].toLowerCase() + t.slice(1);
}
function maison(apres = () => {}) {
  const champ = el("input", { class: "champ", id: "nouvelle", maxlength: 90, autocomplete: "off", placeholder: "raconte les pires histoires", enterkeyhint: "done" });
  const mot = el("p", { class: "doux", role: "status" }), ul = el("ul", { class: "liste maison" });
  const dessiner = () => {
    mot.textContent = memo.maison.length ? "" : "Vos blagues, vos profs, vos vacances. Elles restent sur ce téléphone.";
    ul.replaceChildren(...memo.maison.map((q, i) => el("li", {}, el("span", {}, q + " ?"), el("button", { type: "button", "aria-label": "Effacer : " + q, onclick() { memo.maison.splice(i, 1); if (!memo.maison.length) { memo.themes = memo.themes.filter(t => t !== MAISON); if (!memo.themes.length) memo.themes = [...THEMES]; } garder(); dessiner(); apres(); } }, "×"))));
  };
  const ajouter = e => {
    e.preventDefault(); const q = propre(champ.value);
    if (!q) return champ.focus();
    if (memo.maison.includes(q)) { mot.textContent = "Cette question est déjà dans la liste."; return; }
    memo.maison.unshift(q); if (!memo.themes.includes(MAISON)) memo.themes.push(MAISON);
    champ.value = ""; garder(); dessiner(); champ.focus(); apres();
  };
  dessiner();
  ouvrir(el("h2", {}, MAISON), el("form", { onsubmit: ajouter }, el("label", { for: "nouvelle" }, "Qui de nous…"), champ, el("button", { class: "btn fort" }, "Ajouter")), mot, ul, bouton("Fermer", () => fenetre.close()));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
// Les thèmes trash se taisent quand la soirée est « Tout public ».
const TRASH = ["Trash", "Coups bas", ADULTE], permis = t => !Salon.toutPublic() || !TRASH.includes(t);
const actifs = () => { const l = memo.themes.filter(permis); return l.length ? l : THEMES.filter(permis); };
const reserve = () => [...new Set(actifs().flatMap(t => t === MAISON ? memo.maison : QUESTIONS[t] ?? []))];
let combienJoueurs = () => MIN;
function options(zone) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  const bascule = (cle, titre, oui, non) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo[cle]), onclick() { memo[cle] = !memo[cle]; redessiner(); } }, el("span", {}, el("b", {}, titre), el("small", {}, memo[cle] ? oui : non)), el("i"));
  zone.classList.add("options");
  zone.replaceChildren(
    el("h2", {}, "Le rythme"),
    Aides.formules(["Rapide", "Normale", "Longue"].map((nom, i) => { const n = Math.max(MIN, combienJoueurs()), q = combien(i, n); return { nom, detail: `${q} questions, ${Math.max(5, Math.round(q * (30 + n * 2 + (memo.defense ? 35 : 0)) / 300) * 5)} min`, valeurs: { rythme: i } }; }), memo, v => { Object.assign(memo, v); redessiner(); }),
    ...Salon.choixAmbiance(redessiner), el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, [...Object.keys(QUESTIONS), MAISON].filter(permis).map(t => puce(t === MAISON ? `${t} (${memo.maison.length})` : t, actifs().includes(t), () => {
      if (t === MAISON && !memo.maison.length) return maison(redessiner);
      if (t === ADULTE && !memo.themes.includes(t)) return ouvrir(el("h2", {}, "Réservé aux adultes"), el("p", { class: "doux" }, "Ce thème parle de sexe et de séduction. Active-le seulement si tous les joueurs ont 18 ans ou plus et sont d'accord."),
        bouton("Tout le monde a 18 ans", () => { fenetre.close(); memo.themes.push(ADULTE); redessiner(); }, "fort"), bouton("Annuler", () => fenetre.close()));
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.some(permis)) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))),
    bouton("Écrire nos questions", () => maison(redessiner), "lien"),
    bascule("defense", "Défends-toi", "Le plus désigné a 15 secondes pour plaider, puis on revote.", "Un seul vote par question."),
    bascule("devine", "Deviner ses voix", "1 point de plus si tu devines combien de voix tu reçois.", "On vote, c'est tout."),
    bascule("montrer", "Montrer qui a voté pour qui", "Tout le monde verra les votes.", "Les votes restent secrets."));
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
  const mettre = l => { gens = l; options(zone); memo.locaux = gens.map(({ id, pseudo }) => ({ id, pseudo })); garder(); dessiner(); };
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
  combienJoueurs = () => gens.length; options(zone); dessiner();
  montrer("Qui joue ?", ul, amis, el("form", { class: "ajout", onsubmit(ev) { ev.preventDefault(); const p = champ.value.trim().replace(/\s+/g, " "); if (p && ajouter({ id: "p" + Date.now().toString(36) + Moteur.hasard(1e6), pseudo: p })) champ.value = ""; champ.focus(); } }, champ, el("button", { class: "btn" }, "Ajouter")), zone, el("div", { class: "bas" }, mot, lancer));
  if (Compte.groupe()) Compte.joueurs().then(l => { groupe = l.filter(j => !j.toi).map(({ id, pseudo, photo, style }) => ({ id, pseudo, photo, style })); if (ul.isConnected) dessiner(); }).catch(() => {});
}
// Une partie sur un seul téléphone imite un salon dont ce téléphone est l'hôte. s.moi est le joueur qui tient le téléphone.
function jouerLocal({ joueurs, etat, arbitre: secrets }) {
  arbitre = null; cle = ""; bilan = null; zoneBas = null; retour = null;
  s = { local: true, phase: "jeu", estHote: true, moi: null, joueurs, etat, canaux: { arbitre: secrets },
    async ecrireTout({ etat, canaux }) { this.etat = etat; this.canaux.arbitre = canaux.arbitre.data; Locale.ecrire(etat.phase === "fin" ? null : { joueurs, etat, arbitre: this.canaux.arbitre }); suivre(); },
    agir(type, data) { return recevoir({ de: this.moi, type, data }); },
    async rejouer() { s = null; preparerLocal(); }, quitter() {} };
  if (etat) suivre(); else demarrer();
  eveil();
}
// À qui le tour de voter ? Le dernier à voter commence la question suivante : une passe de moins.
function passer(e) {
  const n = e.gens.length, debut = (n - e.tour % n) % n, j = e.gens.map((_, i) => e.gens[(debut + i) % n]).find(j => !e.faits.includes(j.id));
  s.moi = null; zoneBas = el("div", { class: "bas" });
  if (!j) {
    montrer(entete(e), question(e), el("div", { class: "vide" }, main(), el("p", { class: "passe" }, "Posez le téléphone au milieu.")), zoneBas);
    zoneBas.append(bouton("Révéler", () => changer((x, a) => x.tour === e.tour && x.phase === "vote" ? Moteur.reveler(x, a, heure()) : false), "fort")); return;
  }
  montrer(entete(e), question(e), el("div", { class: "vide" }, el("p", { class: "doux" }, e.faits.length ? `${e.faits.length} sur ${n} ont voté. Passe le téléphone à` : "Donne le téléphone à"), avatar(j.id, "geant"), el("b", { class: "passe" }, fiche(j.id).pseudo)), zoneBas);
  zoneBas.append(bouton(`Je suis ${fiche(j.id).pseudo}`, () => { s.moi = j.id; voter(e); }, "fort"), e.passable ? bouton("Passer la question", () => changer((x, a) => x.tour === e.tour ? Moteur.suivante(x, a, true) : false), "lien") : "");
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false;
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

// Les réglages dans la salle d'attente, avec la TV en premier.
function reglagesSalon(place, s) {
  s.tele = Tele.lier(s); const zone = el("div"), tv = s.essai ? parent === window && bouton("Avec une TV simulée", () => { location.href = "../commun/essai.html?jeu=qui-de-nous"; }) : el("p", { class: "doux", role: "status" });
  combienJoueurs = () => s.joueurs?.length ?? MIN; place.replaceChildren(...[tv, zone].filter(Boolean)); place.classList.add("options"); options(zone);
  if (!s.essai) s.tele.quand("tv", ({ lien }) => tv.replaceChildren(...(lien === "absente" ? ["Avec une TV, si vous voulez : ouvre ", el("b", {}, Salon.adresseTV), " dessus et entre le code ", el("b", {}, s.code), "."] : [el("b", {}, "La TV est reliée.")])));
  let n = combienJoueurs(); s.ecouter("joueurs", () => { if (zone.isConnected && n !== s.joueurs.length) { n = s.joueurs.length; options(zone); } });
}
const surTV = () => !!s?.tele && s.tele.lienTV !== "absente";
async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "qui-de-nous", titre: "Qui de nous ?", min: MIN, max: MAX, tv: true, reglages: reglagesSalon, memoire: () => memo }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; s.tele ??= Tele.lier(s); arbitre = null; preparer();
  s.tele.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("canaux", verifier);
  s.ecouter("hote", () => { arbitre = null; suivre(); if (E()?.phase) pied(); verifier(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase === "vote") pied(); verifier(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Un téléphone chacun » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; if (fenetre.open) fenetre.close(); montrer("Qui de nous ?", el("div", { class: "vide" }, main(), el("p", {}, "L'hôte choisit les questions…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) { if (retour) { ev.preventDefault(); retour(); } return; } ev.preventDefault();
  Aides.partie([{ texte: "Les règles", action: regles },
    s.estHote && !s.local && E()?.phase && { texte: "Terminer la partie", detail: "Tout le monde revient dans la salle d'attente.", action: () => s.rejouer().catch(rate), sur: true },
    { texte: "Quitter", detail: s.local ? E().phase === "fin" ? "Le classement ne sera plus affiché." : "Elle reste sur ce téléphone, vous pourrez la reprendre." : "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie.", sur: !s.local, action: () => { const p = s; s = null; p.quitter(); quitterEcran(); } }]);
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = etat => { s.tele?.ecrire(etat, { leger: true }); return s.ecrireTout({ etat, canaux: { arbitre: { membres: [], data: arbitre } } }).catch(rate); }; // la TV d'abord, sans attendre Firestore
const heure = () => s.local ? Date.now() : s.maintenant();
function demarrer() {
  const total = combien(memo.rythme, s.joueurs.length), tous = reserve(), questions = Salon.glisser(s, Moteur.tirer(tous, [...Salon.dejaVues(s, tous), ...memo.vues], total + Moteur.RESERVE), total), p = Moteur.creer({ gens: s.joueurs, questions, total, montrer: memo.montrer, defense: memo.defense, devine: memo.devine });
  const jouees = questions.slice(0, total);
  memo.vues = [...memo.vues.filter(q => !jouees.includes(q)), ...jouees].slice(-1000); garder();
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
// Un nouvel hôte peut attendre un instant avant de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()); if (agir(e, a) !== false) return publier(e);
}
async function recevoir({ de, type, data }) {
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data ?? {})) return false; if (!s.local && Moteur.complet(e, s.joueurs.map(j => j.id))) Moteur.reveler(e, a, heure()); });
}
function verifier() { if (s?.estHote && E()?.phase === "vote" && s.joueurs.some(j => j.moi) && Moteur.complet(E(), s.joueurs.map(j => j.id))) changer((e, a) => Moteur.complet(e, s.joueurs.map(j => j.id)) ? Moteur.reveler(e, a, heure()) : false); }

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = [e.id, e.tour, e.phase].join(), direct = cle === [e.id, e.tour, "vote"].join();
  if (s.local) { s.moi = null; if (e.phase === "vote") { cle = c; if (fenetre.open) fenetre.close(); if (!e.faits.length) Sons.jouer("papier"); return passer(e); } }
  if (c === cle) { if (e.phase === "vote") pied(); return; }
  cle = c; if (fenetre.open) fenetre.close(); if (e.phase === "vote") Sons.commun("papier");
  if (e.phase === "vote") { voter(e); if (!e.accuse) Aides.astuce("quidenous.vote", "Vote pour celui que tu vois gagner, pas forcément pour ta victime préférée : les points vont à ceux qui votent comme la majorité."); }
  else if (e.phase === "defense") defense(e, direct); else if (e.phase === "resultat") direct && !calme.matches ? suspense(e, c) : resultat(e); else fin(e);
}
const question = (e, petite) => el("div", { class: "question" + (petite ? " petite" : "") + (e.question.length > 50 ? " longue" : "") }, el("span", {}, "Qui de nous"), el("h2", {}, e.question + " ?"));
const colonnes = n => n > 9 ? 4 : n === 4 ? 2 : 3;
const entete = e => `Question ${e.numero} sur ${e.total}`;
const rappel = e => e.accuse && el("p", { class: "centre doux" }, `Second vote, après ${e.accuse === s.moi ? "ta défense" : `la défense de ${fiche(e.accuse).pseudo}`}. Seul celui-là compte.`);
// Mon vote reste sur mon téléphone : les autres savent seulement que j'ai voté.
const monVote = e => !s.local && memo.vote?.id === e.id && memo.vote.tour === e.tour ? memo.vote.pour : null;
let choix = null, zoneBas = null;

function grille(e, plus = {}) { return el("div", { class: "grille", style: `--c:${colonnes(e.gens.length)}` }, e.gens.map(j => el(plus.onclick ? "button" : "div", { class: "tete", "data-id": j.id, ...(plus.onclick ? { type: "button", "aria-pressed": "false", onclick: () => plus.onclick(j.id) } : {}) }, avatar(j.id), el("b", {}, j.id === s.moi ? "Moi" : fiche(j.id).pseudo)))); }
function voter(e) {
  choix = monVote(e); zoneBas = el("div", { class: "bas" });
  pari = null; montrer(entete(e), question(e), rappel(e), grille(e, { onclick(id) { if (monVote(E()) || E().faits.includes(s.moi)) return; choix = id; pied(); } }), e.devine && !e.accuse && !monVote(e) && !e.faits.includes(s.moi) && devinette(e), zoneBas);
  pied();
}
// Combien de voix pour toi ? « ? » : on ne parie pas.
let pari = null;
function devinette(e) {
  const n = el("output", {}, "?"), changerPari = d => { pari = Math.min(e.gens.length, Math.max(0, (pari ?? 0) + d)) || null; n.textContent = pari ?? "?"; };
  return el("div", { class: "devinette" }, el("span", {}, el("b", {}, "Combien de voix pour toi\u00a0?"), el("small", {}, "1 point de plus si c'est juste")), el("button", { type: "button", "aria-label": "Une voix de moins", onclick: () => changerPari(-1) }, "−"), n, el("button", { type: "button", "aria-label": "Une voix de plus", onclick: () => changerPari(1) }, "+"));
}
// Le plus désigné plaide sa cause. L'hôte ouvre le second vote quand le temps est fini, ou avant.
let tic = 0;
function defense(e, anime) {
  const moi = e.accuse === s.moi, n = el("b", { class: "compte", role: "timer" }, "15"); zoneBas = el("div", { class: "bas" });
  montrer(entete(e), question(e, true), el("div", { class: "elus" + (anime ? " anime" : "") }, el("div", {}, avatar(e.accuse, "geant"), el("b", {}, moi ? "Défends-toi !" : `${fiche(e.accuse).pseudo}, défends-toi !`))), el("p", { class: "centre doux" }, `${pl(e.avant, "voix")} contre ${nom(e.accuse)}. On revote juste après.`), n, zoneBas);
  piedDefense(e); Sons.commun("cloche"); clearInterval(tic); let avant = 99;
  const battre = () => {
    if (E()?.phase !== "defense" || !n.isConnected) return clearInterval(tic);
    const r = Math.max(0, Math.ceil((e.fin - heure()) / 1000)); if (r === avant) return; avant = r; n.textContent = r; n.classList.toggle("urgent", r <= 5); Sons.decompte(cle, r);
    if (!r) { document.body.classList.add("temps-ecoule"); setTimeout(() => document.body.classList.remove("temps-ecoule"), 1600); if (s.estHote) revoter(e); }
  };
  battre(); tic = setInterval(battre, 200);
}
const revoter = e => changer((x, a) => x.tour === e.tour ? Moteur.revoter(x, a) : false);
const piedDefense = e => zoneBas.replaceChildren(s.estHote ? bouton("Revoter", ev => { ev.currentTarget.disabled = true; revoter(e); }, "fort") : el("p", {}, "Écoutez bien, on revote."));
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return;
  if (e.phase === "resultat") return piedResultat(e);
  if (e.phase === "fin") return piedFin();
  if (e.phase === "defense") return piedDefense(e);
  const vote = monVote(e) || e.faits.includes(s.moi), attendus = s.joueurs.filter(j => !e.faits.includes(j.id) && !(j.moi && vote) && e.gens.some(g => g.id === j.id));
  for (const b of scene.querySelectorAll(".tete")) { b.setAttribute("aria-pressed", String(b.dataset.id === choix)); b.disabled = !!vote; }
  zoneBas.replaceChildren(...[
    vote ? el("p", { role: "status" }, attendus.length ? attendus.length > 3 ? `A voté ! Il manque ${attendus.length} votes.` : `A voté ! On attend ${liste(attendus.map(j => j.pseudo))}.` : s.joueurs.length ? "Tout le monde a voté !" : "A voté !")
      : bouton(choix ? choix === s.moi ? "Voter pour moi" : `Voter pour ${fiche(choix).pseudo}` : "Choisis quelqu'un", envoyer, "fort", { disabled: !choix }),
    s.estHote && !s.local && (e.passable || e.faits.length) && el("div", { class: "duo" },
      e.passable && bouton("Passer la question", () => changer((x, a) => x.tour === e.tour && x.phase === "vote" ? Moteur.suivante(x, a, true) : false), "lien"),
      e.faits.length > 0 && bouton("Révéler sans attendre", () => changer((x, a) => x.tour === e.tour && x.phase === "vote" ? Moteur.reveler(x, a, heure()) : false), "lien"))].filter(Boolean));
}
function envoyer() {
  const e = E(); if (!choix || monVote(e)) return; Sons.jouer("envoye");
  if (s.local) return s.agir("vote", { tour: e.tour, pour: choix, voix: pari });
  scene.querySelector(".devinette")?.remove();
  memo.vote = { id: e.id, tour: e.tour, pour: choix }; garder(); pied();
  s.agir("vote", { tour: e.tour, pour: choix, voix: pari }).catch(x => { memo.vote = null; garder(); rate(x); if (E()?.tour === e.tour) pied(); });
}

// La lumière saute d'une photo à l'autre, ralentit, puis s'arrête sur le plus désigné.
// Avec une TV, les votes tombent un par un sur le grand écran : le téléphone attend la fin (même calcul dans tv.js).
const attenteTV = e => Math.min(6000, Object.values(e.voix).reduce((a, b) => a + b, 0) * 600) + 900;
async function suspense(e, c) {
  if (surTV()) { montrer(entete(e), el("div", { class: "vide" }, main(), el("p", { class: "passe" }, "Regardez la TV…"))); await pause(attenteTV(e)); if (cle === c) resultat(e, true); return; }
  const g = grille(e), tetes = [...g.children]; g.classList.add("suspense");
  montrer(entete(e), question(e), g, el("p", { class: "centre doux" }, "Le groupe a choisi…"));
  const but = e.elus.length ? tetes.findIndex(t => t.dataset.id === e.elus[0]) : -1;
  let avant = -1;
  for (let i = 0; i < 13; i++) {
    let k; do k = i === 12 && but >= 0 ? but : Moteur.hasard(tetes.length); while (k === avant && !(i === 12) || i === 11 && k === but);
    tetes[avant]?.classList.remove("ici"); tetes[k].classList.add("ici"); avant = k; Sons.commun("suspense", { vitesse: 1 + i * .05 });
    await pause(70 + i * i * 1.9); if (cle !== c) return;
  }
  await pause(350); if (cle === c) resultat(e, true);
}
function resultat(e, anime) {
  Sons.commun("revele"); if (anime && e.elus.length) Sons.commun("applaudir", { volume: .4, dans: .4 });
  const vote = monVote(e), total = Object.values(e.voix).reduce((a, b) => a + b, 0), n = Math.max(...Object.values(e.voix));
  const votants = id => e.qui && el("span", { class: "votants" }, Object.keys(e.qui).filter(v => e.qui[v] === id).map(v => { const a = avatar(v, "mini"); a.title = fiche(v).pseudo; a.setAttribute("role", "img"); a.setAttribute("aria-label", fiche(v).pseudo); return a; }));
  const autres = Object.entries(e.voix).filter(([id]) => !e.elus.includes(id)).sort((a, b) => b[1] - a[1]);
  const gagne = vote ? Moteur.gain(s.moi, vote, e.elus) : 0;
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), question(e, true),
    e.elus.length ? el("div", { class: "elus" + (e.elus.length > 1 ? " plusieurs" : "") + (anime ? " anime" : "") }, e.elus.map(id => el("div", {}, avatar(id, "geant"), el("b", {}, id === s.moi ? "C'est toi !" : fiche(id).pseudo), votants(id))))
      : el("div", { class: "elus" }, main(), el("b", {}, "Personne ne sort du lot")),
    el("p", { class: "centre" }, e.elus.length > 1 ? `Égalité, ${pl(n, "voix")} chacun` : e.elus.length ? `${n} voix sur ${total}` : "Chaque vote est allé à quelqu'un de différent."),
    vote && el("p", { class: "gain" + (gagne ? " oui" : "") }, gagne === 2 ? "+2 points, tu te connais bien" : gagne ? "+1 point, tu as voté comme la majorité" : `0 point, tu avais voté pour ${nom(vote)}`),
    e.justes?.length > 0 && el("p", { class: "gain" + (e.justes.includes(s.moi) ? " oui" : "") }, `Voix bien devinées, +1 point : ${liste(e.justes.map(nom))}`),
    e.accuse && el("p", { class: "centre doux" }, !e.elus.includes(e.accuse) ? "La défense a marché !" : (e.voix[e.accuse] ?? 0) < e.avant ? "La défense a sauvé quelques voix." : "La défense n'a convaincu personne."),
    autres.length > 0 && el("ul", { class: "liste voix" }, autres.map(([id, v]) => el("li", {}, avatar(id), el("b", {}, id === s.moi ? "Toi" : fiche(id).pseudo), votants(id), el("span", {}, pl(v, "voix"))))),
    zoneBas);
  pied();
}
function piedResultat(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Question suivante" : "Voir le classement", ev => { ev.currentTarget.disabled = true; changer((x, a) => x.tour === e.tour && x.phase === "resultat" ? Moteur.suivante(x, a) : false); }, "fort")
    : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}

function fin(e) {
  Sons.fin(e.id, s.local ? undefined : e.gagnants.includes(s.moi));
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; if (!s.essai) retenir(e); garder();
    const moi = s.local ? "moi" : s.moi; // sur un seul téléphone, seul son propriétaire est compté
    if (e.gens.some(j => j.id === moi)) { Compte.terminer(JEU, e.gagnants.includes(moi), { points: e.points[moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const rang = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]), g = e.gagnants, noms = g.map(id => id === s.moi ? "Toi" : fiche(id).pseudo);
  const phrase = !g.length ? "Personne n'est d'accord avec personne" : g.length > 1 ? `${liste(noms)}, à égalité` : g[0] === s.moi ? "Tu connais le mieux le groupe" : `${noms[0]} connaît le mieux le groupe`;
  zoneBas = el("div", { class: "bas" });
  montrer("Classement",
    g.length > 0 && el("div", { class: "elus anime" + (g.length > 1 ? " plusieurs" : "") }, g.slice(0, 4).map(id => el("div", {}, avatar(id, "geant")))),
    el("h2", { class: "centre" }, phrase),
    el("ol", { class: "liste final" }, rang.map(j => { const d = Moteur.dossier(e, j.id); return el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("div", {}, el("b", {}, fiche(j.id).pseudo), portraitDe(j.pseudo) && el("em", {}, portraitDe(j.pseudo).titre), el("small", {}, d ? `Son dossier : ${d.q} (${pl(d.n, "voix")})` : "Jamais désigné de la partie")), el("strong", {}, pl(e.points[j.id], "point"))); })),
    bilan, Object.keys(memo.portraits).length > 0 && bouton("Nos portraits", portraits), zoneBas);
  pied();
}
function piedFin() {
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
