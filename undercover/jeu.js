// Les écrans de l'Undercover, sur un seul téléphone ou en ligne. Les règles sont dans moteur.js.
{
const JEU = "Undercover";
const ROLES = {
  civil: { nom: "Civil", un: "un civil", titre: "Le mot de la majorité",
    but: "Démasquer tous les infiltrés avant qu'il ne reste qu'un seul civil.",
    jeu: "Donne un indice assez clair pour rassurer les autres civils, mais assez flou pour ne pas offrir ton mot à Mister White.",
    exemple: "Ton mot est « Plage ». « Serviette » rassure sans tout dire, alors que « Sable » donne presque la réponse." },
  undercover: { nom: "Undercover", un: "un undercover", titre: "Un mot voisin, sans le savoir",
    but: "Survivre jusqu'à ce qu'il ne reste qu'un seul civil.",
    jeu: "Ton mot ressemble à celui des civils et rien ne te dit que tu es l'intrus. Écoute les indices : s'ils collent mal à ton mot, c'est sûrement toi. Fonds-toi alors dans la masse.",
    exemple: "Tu as « Piscine » et quelqu'un dit « Coquillage ». Tu comprends que les autres ont « Plage » : dis « Soleil »." },
  blanc: { nom: "Mister White", un: "Mister White", titre: "Aucun mot, que du bluff",
    but: "Survivre avec les undercovers, ou deviner le mot des civils.",
    jeu: "Tu sais que tu n'as pas de mot. Copie l'ambiance des indices et reste vague. Si tu es éliminé, tu as une dernière chance : trouve le mot des civils et tu gagnes tout seul.",
    exemple: "Tu entends « Vacances » puis « Serviette ». Tente « Été », et prépare déjà ta réponse : « Plage »." },
  juge: { nom: "Le Juge", titre: "Il départage les égalités", bref: "Tu tranches les égalités.",
    but: "Le même que celui de ton camp.",
    jeu: "Quand le vote finit à égalité, c'est toi qui choisis qui sort. Sans Juge en vie, on revote, puis personne ne sort.",
    exemple: "Léa et Tom ont deux voix chacun. Le Juge se montre et élimine Tom." },
  fantome: { nom: "Le Fantôme", titre: "Il vote depuis l'au-delà", bref: "Éliminé, tu votes encore.",
    but: "Le même que celui de ton camp.",
    jeu: "Une fois éliminé, tu ne donnes plus d'indice, mais tu continues à voter à chaque tour.",
    exemple: "Tu sors au premier tour. Au deuxième, ta voix peut encore faire tomber un infiltré." },
  vengeur: { nom: "Le Vengeur", titre: "Il ne part jamais seul", bref: "Éliminé, tu emportes quelqu'un.",
    but: "Le même que celui de ton camp.",
    jeu: "Quand tu es éliminé, tu choisis aussitôt un joueur qui sort avec toi. Réfléchis-y avant, car tu peux emporter un allié.",
    exemple: "Tu es civil et on t'élimine par erreur. Tu emportes celui qui a mené le vote contre toi." },
  mime: { nom: "Le Mime", titre: "Un tour sur deux sans parler", bref: "Un tour sur deux, tu mimes ton indice.",
    but: "Le même que celui de ton camp.",
    jeu: "Au deuxième tour, puis au quatrième et ainsi de suite, tu mimes ton indice sans un mot. Si les indices sont écrits dans l'app, tu n'as droit qu'aux émojis.",
    exemple: "Ton mot est « Tennis ». Mime plutôt un spectateur qui tourne la tête qu'un coup de raquette." },
  amoureux: { nom: "Les Amoureux", titre: "Deux joueurs liés", bref: "",
    but: "Le même que celui de ton camp, en gardant ton amoureux en vie.",
    jeu: "Deux joueurs sont liés et le savent dès le début. Si l'un est éliminé, l'autre sort aussitôt. Ils peuvent être dans des camps opposés.",
    exemple: "Tom est éliminé. Inès, son amoureuse, sort avec lui alors que personne n'a voté contre elle." },
  bouffon: { nom: "Le Bouffon", titre: "Il veut sortir le premier", bref: "Fais-toi éliminer en premier.",
    but: `Être le premier éliminé par un vote, pour ${Moteur.POINTS.bouffon} points de bonus.`,
    jeu: "Attire les soupçons au premier tour, sans que ce soit trop visible. Si tu ne sors pas en premier, tu joues normalement avec ton camp.",
    exemple: "Ton mot est « Plage » et tu dis « Voiture ». Ça sent l'infiltré, donc tout le monde vote contre toi." },
};
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const de = n => /^[aeiouhàâéèêëîïôöùûü]/i.test(n) ? `d'${n}` : `de ${n}`;
const scene = $("#scene"), fenetre = $("#fenetre");

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.undercover";
const memo = {
  joueurs: null, scores: {}, vues: [], bannies: [], soiree: [], maison: [], partie: null, compte: "",
  options: { auto: true, undercovers: 1, blancs: 0, pouvoirs: ["juge", "fantome"], categories: Object.keys(MOTS), chrono: 0, double: false, images: false, bots: 0, ecrit: true },
};
try {
  const g = JSON.parse(localStorage.getItem(CLE)) ?? {};
  Object.assign(memo, g, { options: { ...memo.options, ...g.options } });
} catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };
const o = memo.options;
o.categories = o.categories.filter(c => MOTS[c] || c === "Nos mots");
// Les catégories ajoutées après coup s'activent toutes seules, sauf si le joueur avait fait son propre choix.
memo.connues ??= ["À table", "Animaux", "Tous les jours", "Lieux", "Écrans et stars", "Sports et loisirs", "Gens et métiers", "Soirée et vie"];
const toutPris = memo.connues.every(c => o.categories.includes(c));
for (const c of Object.keys(MOTS)) if (!memo.connues.includes(c)) { memo.connues.push(c); if (toutPris && !o.categories.includes(c)) o.categories.push(c); }
if (!memo.joueurs) { const p = Compte.moi().pseudo; memo.joueurs = p ? [{ id: "moi", pseudo: p }] : []; }

let ecran = "accueil", etat = null, salon = null, amis = [], choix = "", cle = "", arrets = [];
let chronoTic, suspense = "", minuteries = [];

/* ---------- Joueurs et photos ---------- */
const enLigne = () => !!salon;
const moi = () => enLigne() ? salon.moi : "moi";
const pseudo = id => (etat?.joueurs ?? memo.joueurs).find(j => j.id === id)?.pseudo ?? "";
function fiche(id) {
  if (enLigne()) return salon.joueurs.find(j => j.id === id) ?? { pseudo: pseudo(id), photo: "" };
  if (id === "moi") return { ...Compte.moi(), pseudo: pseudo(id) || Compte.moi().pseudo };
  return amis.find(j => "g-" + j.id === id) ?? { pseudo: pseudo(id) };
}
// Sans photo, chacun a sa couleur pour se repérer.
const COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"];
const av = (id, c = "") => `<span class="av ${c}" data-av="${e(id)}"></span>`;
function photos(racine) {
  for (const s of racine.querySelectorAll("[data-av]")) {
    const a = Compte.avatar(fiche(s.dataset.av)), i = (etat?.joueurs ?? memo.joueurs).findIndex(j => j.id === s.dataset.av);
    if (!a.querySelector("img") && i >= 0) a.style.background = COULEURS[i % COULEURS.length];
    s.replaceChildren(a);
  }
}
// Après l'affichage, pour que l'entrée dans le jeu reste fluide.
setTimeout(() => Compte.joueurs().then(l => { amis = l.filter(j => !j.toi); if (ecran !== "preparer") photos(scene); else if (!$("#nom")?.value) preparer(false); }).catch(() => {}), 700);

/* ---------- Affichage ---------- */
function montrer(html, { titre = JEU, retour = true, nouvelle = true } = {}) {
  const champ = $("#texte"), garde = champ && champ.dataset.cle === cle ? { v: champ.value, f: document.activeElement === champ } : null;
  const lisait = !nouvelle && ouverte && scene.contains(ouverte) ? ouverte.dataset.secret : null;
  if (!fenetre.contains(ouverte)) ouverte = null;
  scene.innerHTML = html;
  $("#titre").textContent = titre;
  $("#retour").setAttribute("aria-label", retour ? "Retour" : "Retour au menu");
  photos(scene);
  const c2 = $("#texte");
  if (garde && c2) { c2.value = garde.v; if (garde.f) c2.focus(); }
  const c = lisait !== null && $(".secret", scene);
  if (c && c.dataset.secret === lisait) { c.classList.add("fixe"); montrerCarte(c); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove("fixe"))); }
  if (nouvelle) scrollTo(0, 0);
}
function ouvrir(html) {
  fenetre.innerHTML = `<div class="dedans">${html}</div>`; photos(fenetre);
  if (!fenetre.open) fenetre.showModal();
  fenetre.scrollTop = 0;
}
const fermer = () => fenetre.open && fenetre.close();
fenetre.addEventListener("click", ev => { if (ev.target === fenetre) fermer(); });
fenetre.addEventListener("close", () => { fenetre.innerHTML = ""; if (ouverte && !ouverte.isConnected) ouverte = null; });
const btn = (a, t, c = "", v = "", plus = "") => `<button type="button" class="btn ${c}" data-a="${a}" data-v="${e(v)}" ${plus}>${t}</button>`;

/* ---------- Accueil ---------- */
function accueil() {
  ecran = "accueil"; etat = null;
  montrer("", { retour: false });
  scene.append(Accueil.creer({ teinte: "#7d1c3a", photo: "../commun/photos/undercover.jpg", film: { src: "../commun/scenes/undercover", net: true, bruits: [[.35, "glisse"], [1.65, "pop"]] }, nom: JEU, phrase: "Tout le monde a le même mot. Sauf un.", detail: "De 2 à 16 joueurs",
    boutons: [memo.partie && { icone: "reprendre", texte: "Reprendre la partie", detail: "Là où vous en étiez", action: BOUTONS.reprendre, fort: true },
      { icone: "chacun", texte: "Un téléphone chacun", detail: "Ensemble ou à distance", action: enligne, fort: !memo.partie }, { icone: "seul", texte: "Un seul téléphone", detail: "On se le passe", action: BOUTONS.local }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les 9 rôles", action: () => roles() }] }));
}
function regles() {
  ouvrir(`<h2>Comment on joue</h2><div id="anim"></div>
<h2>Qui gagne</h2><p class="doux">Les civils gagnent quand tous les infiltrés sont sortis. Les infiltrés gagnent s'il ne reste qu'un civil.</p>
<h2>Les points</h2><p class="doux">Victoire des civils : ${Moteur.POINTS.civil} points chacun. Victoire des infiltrés : ${Moteur.POINTS.undercover} points chacun. Mister White devine le mot : ${Moteur.POINTS.devine} points pour lui seul. Un éliminé qui mise sur le bon camp : ${Moteur.POINTS.pari} point.</p>
<div class="bas">${btn("fermer", "Compris", "fort large")}${btn("roles", "Découvrir les rôles", "lien large")}</div>`);
  $("#anim").replaceWith(Aides.regles([{ image: "../commun/objets/undercover.png", texte: "Chacun découvre son mot en secret. L'infiltré a un mot voisin, sans le savoir." }, { image: "personnages/civil.png", texte: "Dans l'ordre affiché, chacun donne un indice sur son mot, en un mot." },
    { image: "personnages/juge.png", texte: "On discute, puis on vote pour éliminer un suspect." }, { image: "personnages/undercover.png", texte: "Son rôle est révélé. On recommence jusqu'à la victoire d'un camp." }]));
}
// La présentation : une page par rôle, à faire glisser. En partie, seulement les rôles en jeu.
const CAMPS = ["civil", "undercover", "blanc"];
function rolesEnJeu() {
  if (!etat) return [...CAMPS, ...Moteur.POUVOIRS];
  const { undercovers, blancs, pouvoirs } = etat.options, n = etat.joueurs.length;
  return ["civil", ...(undercovers ? ["undercover"] : []), ...(blancs ? ["blanc"] : []), ...Moteur.POUVOIRS.filter(p => pouvoirs.includes(p) && n >= (Moteur.MINIMUM[p] ?? 3))];
}
let pageRole = 0;
function roles(debut) {
  const l = rolesEnJeu(), page = (r, i) => { const x = ROLES[r], min = Moteur.MINIMUM[r];
    return `<article class="page-role r-${r}" id="role-${i}"><div class="heros">${Dessins.role(r)}</div><h2>${x.nom}</h2><p class="sous">${x.titre}</p>
<dl><dt>Son but</dt><dd>${x.but}</dd><dt>Comment le jouer</dt><dd>${x.jeu}</dd><dt>Exemple</dt><dd>${x.exemple}</dd></dl>
${CAMPS.includes(r) ? "" : `<p class="doux">C'est un pouvoir : il s'ajoute à ton camp, civil ou infiltré.${min ? ` À partir de ${min} joueurs.` : ""}</p>`}</article>`; };
  ouvrir(`<nav class="vignettes" aria-label="Les rôles">${l.map((r, i) => `<button type="button" data-a="page-role" data-v="${i}" aria-label="${ROLES[r].nom}">${Dessins.role(r)}</button>`).join("")}</nav>
<div class="defile" tabindex="0" aria-label="Présentation des rôles">${l.map(page).join("")}</div>
<div class="bas">${btn("role-suivant", "Rôle suivant", "fort large")}${btn("fermer", "Fermer", "lien large")}</div>`);
  const d = $(".defile", fenetre), v = [...fenetre.querySelectorAll(".vignettes button")], suivant = $("[data-a=role-suivant]", fenetre);
  const suivre = () => {
    pageRole = Math.max(0, Math.min(l.length - 1, Math.round(d.scrollLeft / d.clientWidth)));
    v.forEach((b, i) => i === pageRole ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    const b = v[pageRole], n = b.parentNode; n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2;
    suivant.textContent = pageRole === l.length - 1 ? "Revenir au premier" : `Suivant : ${ROLES[l[pageRole + 1]].nom}`;
  };
  d.addEventListener("scroll", suivre, { passive: true });
  const i = Math.max(0, l.indexOf(debut)); d.scrollLeft = i * d.clientWidth; suivre();
}
function allerRole(i) { const d = $(".defile", fenetre); d.scrollTo({ left: i * d.clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }

/* ---------- Réglages, partagés entre la préparation et la salle d'attente ---------- */
let zoneOptions = null, nombre = () => 3;
const taille = () => { const h = nombre(); return Math.max(3, ecran === "preparer" || Essai.actif ? h : h + nbBots(h)); };
function composition(n) {
  if (o.auto) return Moteur.conseil(n);
  const max = Moteur.maxInfiltres(n);
  let undercovers = Math.min(o.undercovers, max), blancs = Math.min(o.blancs, max - undercovers);
  if (undercovers + blancs < 1) undercovers = 1;
  return { undercovers, blancs };
}
const ecartee = p => memo.bannies.includes(p.join("/"));
const nbPaires = () => o.categories.reduce((n, c) => n + (c === "Nos mots" ? memo.maison : MOTS[c] ?? []).filter(p => !ecartee(p)).length, 0);
function options(avecEcrit) {
  const n = taille(), c = composition(n), max = Moteur.maxInfiltres(n), total = c.undercovers + c.blancs;
  const compteur = (cle, r) => `<div class="compteur">${Dessins.role(r)}<b>${ROLES[r].nom}</b><div>
<button type="button" data-a="moins" data-v="${cle}" aria-label="Moins : ${ROLES[r].nom}" ${c[cle] < 1 || total < 2 ? "disabled" : ""}>−</button><output>${c[cle]}</output>
<button type="button" data-a="plus" data-v="${cle}" aria-label="Plus : ${ROLES[r].nom}" ${total >= max ? "disabled" : ""}>+</button></div></div>`;
  const h = nombre(), theme = Object.keys(THEMES).find(t => memeListe(o.categories, categoriesDe(t)));
  return `<h2>Le rythme</h2><div data-formules="${n}"></div>${n > 8 && o.double ? `<p class="doux">Tant que vous êtes plus de 8, les deux joueurs les plus visés sortent à chaque vote.</p>` : ""}
${avecEcrit && !salon?.essai && !Essai.actif ? `<h2>Des bots pour compléter</h2><div class="compteur"><b>Bots</b><div><button type="button" data-a="bots" data-v="-1" aria-label="Moins de bots" ${nbBots(h) <= Math.max(0, 3 - h) ? "disabled" : ""}>−</button><output>${nbBots(h)}</output><button type="button" data-a="bots" data-v="1" aria-label="Plus de bots" ${h + nbBots(h) >= 16 ? "disabled" : ""}>+</button></div></div>${h < 3 ? `<p class="doux">Il faut être 3 : les bots prennent les places vides.</p>` : ""}` : ""}
<h2>On joue avec</h2><div class="puces"><button type="button" data-a="images" data-v="" aria-pressed="${!o.images}">Des mots</button><button type="button" data-a="images" data-v="1" aria-pressed="${o.images}">Des photos</button></div>
${o.images ? `<p class="doux">Deux photos proches au lieu de deux mots, ${Object.values(PHOTOS).flat().length} paires. <a href="credits.html">Auteurs des photos</a></p>` : `<h2>Le thème de la soirée</h2><div class="puces">${Object.keys(THEMES).map(t => `<button type="button" data-a="theme" data-v="${e(t)}" aria-pressed="${t === theme}">${e(t)}</button>`).join("")}</div>`}
<h2>Les infiltrés</h2><p class="doux">Pour ${pl(n, "joueur")} : ${pl(n - total, "civil")} contre ${pl(total, "infiltré")}${o.auto ? ", dosage conseillé" : ""}.</p>
${compteur("undercovers", "undercover")}${compteur("blancs", "blanc")}${o.auto ? "" : btn("auto", "Revenir au dosage conseillé", "lien large")}
<h2>Les pouvoirs</h2><div class="pouvoirs">${Moteur.POUVOIRS.map(p => {
    const min = Moteur.MINIMUM[p] ?? 3, on = o.pouvoirs.includes(p);
    return `<button type="button" data-a="pouvoir" data-v="${p}" aria-pressed="${on}">${Dessins.role(p)}<b>${ROLES[p].nom}</b><span>${n < min ? `À partir de ${min} joueurs` : { juge: "Tranche les égalités", fantome: "Vote même éliminé", vengeur: "Emporte quelqu'un", mime: "Mime un tour sur deux", amoureux: "Sortent ensemble", bouffon: "Veut sortir en premier" }[p]}</span></button>`;
  }).join("")}</div>${btn("roles", "Comprendre les rôles", "lien large")}
${o.images ? "" : `<details class="choix-mots" ${detailsOuverts ? "open" : ""}><summary>Choisir les mots en détail</summary><p class="doux">${nbPaires().toLocaleString("fr-FR")} paires dans le tirage${memo.bannies.length ? `, ${memo.bannies.length} écartée${memo.bannies.length > 1 ? "s" : ""} par toi` : ""}.</p><div class="puces">${[...Object.keys(MOTS), "Nos mots"].map(c => `<button type="button" data-a="categorie" data-v="${e(c)}" aria-pressed="${o.categories.includes(c)}">${e(c)}${c === "Nos mots" ? ` (${memo.maison.length})` : ""}</button>`).join("")}</div>${memo.bannies.length ? btn("debannir", "Remettre les paires écartées", "lien large") : ""}</details>
${btn("maison", "Ajouter nos propres mots", "large")}`}
<h2>Le débat</h2><div class="puces">${[[0, "Sans chrono"], [60, "1 min"], [120, "2 min"], [180, "3 min"]].map(([s, t]) => `<button type="button" data-a="chrono" data-v="${s}" aria-pressed="${o.chrono === s}">${t}</button>`).join("")}</div>
${avecEcrit ? `<h2>Les indices</h2><div class="puces"><button type="button" data-a="ecrit" data-v="1" aria-pressed="${o.ecrit}">Écrits dans l'app</button><button type="button" data-a="ecrit" data-v="" aria-pressed="${!o.ecrit}">Dits à voix haute</button></div>` : ""}`;
}
const redessiner = () => { garder(); if (ecran === "preparer") preparer(false); else if (zoneOptions) poserOptions(); };
// Les réglages d'une partie en ligne, dans la salle d'attente.
function poserOptions() { zoneOptions.querySelector(".ici")?.remove(); let z = $("#zone-options", zoneOptions); if (!z) { z = document.createElement("div"); z.id = "zone-options"; z.className = "options-salon"; zoneOptions.append(z); } z.innerHTML = options(true); formules(z); }
// Des réglages tout faits, avec la durée estimée pour ce nombre de joueurs.
function formules(racine) {
  const el = racine.querySelector("[data-formules]"); if (!el) return; const n = Number(el.dataset.formules);
  const duree = (chrono, double) => { const vite = double && n > 8 ? (n - 8) / 2 : 0, tours = Math.max(2, Math.ceil((n - 1) / 2) - vite / 2); return `Environ ${Math.max(3, Math.round(1 + tours * (chrono + n * 9 + 25) / 60))} min`; };
  el.replaceWith(Aides.formules([["Rapide", 60, true], ["Normale", 120, false], ["Longue", 180, false]].map(([nom, chrono, double]) => ({ nom, detail: duree(chrono, double), valeurs: { chrono, double } })), o, v => { Object.assign(o, v); redessiner(); }));
}
let detailsOuverts = false;
document.addEventListener("toggle", ev => { if (ev.target.matches?.(".choix-mots")) detailsOuverts = ev.target.open; }, true);
// Un thème coche d'un coup les bonnes catégories.
const THEMES = { "Tout": null, "Ciné et séries": ["Écrans et stars"], "Bouffe": ["À table"], "Voyage": ["Lieux", "Nature et sciences", "Animaux"], "Fête": ["Soirée et vie", "Sports et loisirs", "Marques et style"], "Souvenirs du groupe": ["Nos mots"] };
const categoriesDe = t => THEMES[t] ?? Object.keys(MOTS), memeListe = (a, b) => a.length === b.length && b.every(c => a.includes(c));
const nbBots = h => Math.min(16 - h, Math.max(o.bots, 3 - h, 0));
function maison() {
  ouvrir(`<h2>Nos mots</h2><p class="doux">Ajoute des mots proches : vos potes, vos profs, vos soirées. Ils restent sur ce téléphone.</p>
<form id="fmaison"><input class="champ" id="m1" maxlength="30" placeholder="Premier mot" aria-label="Premier mot" required autocomplete="off"><input class="champ" id="m2" maxlength="30" placeholder="Mot proche" aria-label="Mot proche" required autocomplete="off"><button class="btn fort">Ajouter</button></form>
<ul class="paires">${memo.maison.map((p, i) => `<li><span>${e(p[0])} / ${e(p[1])}</span><button type="button" data-a="oter-paire" data-v="${i}" aria-label="Retirer ${e(p[0])}">${croix}</button></li>`).join("") || "<li><span class='doux'>Aucune paire pour l'instant.</span></li>"}</ul>
<div class="bas">${btn("fermer", "Terminé", "large")}</div>`);
}
const croix = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

/* ---------- Préparation sur un seul téléphone ---------- */
function preparer(nouvelle = true) {
  ecran = "preparer"; nombre = () => memo.joueurs.length;
  const pris = new Set(memo.joueurs.map(j => j.id)), n = memo.joueurs.length;
  const reste = [...(Compte.moi().pseudo && !pris.has("moi") ? [{ id: "moi", pseudo: Compte.moi().pseudo }] : []), ...amis.map(j => ({ id: "g-" + j.id, pseudo: j.pseudo })).filter(j => !pris.has(j.id))];
  montrer(`<h2>Les joueurs</h2><p class="doux">Dans l'ordre où vous êtes assis.</p>
<ul class="gens">${memo.joueurs.map(j => `<li>${av(j.id)}<b>${e(j.pseudo)}</b><button type="button" data-a="oter" data-v="${e(j.id)}" aria-label="Retirer ${e(j.pseudo)}">${croix}</button></li>`).join("")}</ul>
<form id="fjoueur"><input class="champ" id="nom" maxlength="16" placeholder="Ajouter un prénom" aria-label="Ajouter un prénom" autocomplete="off" autocapitalize="words" enterkeyhint="done" required><button class="btn">Ajouter</button></form>
<p class="alerte" id="alerte" role="status"></p>
${reste.length ? `<div class="puces amis">${reste.map(j => `<button type="button" data-a="ami" data-v="${e(j.id)}">${av(j.id)}${e(j.pseudo)}</button>`).join("")}</div>` : ""}
${options(false)}
${Object.values(memo.scores).some(Boolean) ? btn("zero", "Remettre les scores à zéro", "lien large") : ""}
<div class="bas">${n < 3 ? `<p>Encore ${pl(3 - n, "joueur")} pour commencer</p>` : ""}${btn("distribuer", "Distribuer les mots", "fort large", "", n < 3 ? "disabled" : "")}</div>`, { titre: "Préparer la partie", nouvelle });
  formules(scene);
}

/* ---------- Lancer une partie ---------- */
function tirerPaire() {
  const toutes = (o.images ? Object.values(PHOTOS).flat().map(([a, , b]) => [a, b]) : o.categories.flatMap(c => c === "Nos mots" ? memo.maison : MOTS[c] ?? [])).filter(p => !ecartee(p));
  const sac = toutes.length ? toutes : Object.values(MOTS).flat();
  const autres = salon ? Salon.dejaVues(salon, sac.map(p => p.join("/"))) : []; // déjà eues sur le téléphone d'un autre
  let neuves = sac.filter(p => !memo.vues.includes(p.join("/"))); if (neuves.some(p => !autres.includes(p.join("/")))) neuves = neuves.filter(p => !autres.includes(p.join("/")));
  if (!neuves.length) { const s = new Set(sac.map(p => p.join("/"))); memo.vues = memo.vues.filter(v => !s.has(v)); neuves = sac; }
  const p = neuves[Math.floor(Math.random() * neuves.length)];
  memo.vues.push(p.join("/"));
  return p;
}
function nouvelle(joueurs, scores) {
  const paire = tirerPaire(); garder();
  const p = Moteur.creer({ joueurs, paire, options: { ...composition(joueurs.length), pouvoirs: o.pouvoirs, chrono: o.chrono, double: enLigne() && o.double, images: o.images, ecrit: enLigne() && (o.ecrit || !!salon.essai) } });
  return { ...p, numero: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), scores };
}
const total = (p = etat) => { const s = { ...p.scores }; for (const id in p.gains) s[id] = (s[id] ?? 0) + p.gains[id]; return s; };

function lancer() {
  if (enLigne()) {
    const js = salon.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo }));
    if (!salon.essai) { const noms = Robot.NOMS.filter(n => !js.some(j => j.pseudo.toLowerCase() === n.toLowerCase())); for (let i = nbBots(js.length); i > 0; i--) js.push({ id: "bot" + i, pseudo: noms[i % noms.length], bot: true }); }
    if (js.length < 3) return ouvrir(`<h2>Pas assez de joueurs</h2><p class="doux">Il faut être au moins 3 dans le salon.</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`);
    publier(nouvelle(js, scores));
  } else {
    memo.scores = etat?.phase === "fin" ? total() : memo.scores;
    etat = nouvelle(memo.joueurs, memo.scores); ecran = "partie"; sauver(); jouerEcran();
  }
}
const sauver = () => { memo.partie = etat && etat.phase !== "fin" ? etat : null; if (etat?.phase === "fin") memo.scores = total(); garder(); };
const heure = () => enLigne() ? salon.maintenant() : Date.now();

function agir(action) {
  if (enLigne()) return salon.agir(action.type, { ...action, repere: repere(etat) }).catch(() => signaler("Pas envoyé. Vérifie ta connexion, puis réessaie."));
  const s = Moteur.jouer(etat, { ...action, t: heure() });
  if (s === etat) return;
  etat = s; sauver(); jouerEcran();
}

/* ---------- En ligne ----------
   L'hôte fait tourner le moteur. Il écrit pour tous la partie sans les secrets, pour chacun son mot,
   et dans le canal « arbitre » la partie entière, que seul l'hôte (ou son remplaçant) peut lire. */
let maitre = null, scores = {}, brut = "";
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let envoyes = {}; // la partie secrète de chacun, telle qu'envoyée la dernière fois
function publier(p) {
  if (p.numero !== maitre?.numero) envoyes = {};
  maitre = p; const prives = {}, partie = { partie: Moteur.public(p) };
  for (const { id, bot } of p.joueurs) if (!bot) { const d = { numero: p.numero, ...Moteur.prive(p, id) }, t = JSON.stringify(d); if (envoyes[id] !== t) { envoyes[id] = t; prives[id] = d; } }
  salon.tele?.ecrire(partie, { leger: true }); // tout de suite sur la TV, avant le passage par Firestore
  salon.ecrireTout({ etat: partie, canaux: { arbitre: { membres: [salon.moi], data: p } }, prives }).catch(() => { envoyes = {}; signaler("La partie n'a pas été envoyée aux autres. Vérifie ta connexion."); });
  animerBots();
}
// Les bots qui complètent la table : le téléphone de l'hôte joue pour eux.
let botsFaits = new Set();
function animerBots() {
  const p = maitre, s = salon; if (!p || !s?.estHote) return;
  const e = Moteur.public(p), r = repere(p);
  for (const { id, bot } of p.joueurs) if (bot) {
    const d = Robot.decider(e, Moteur.prive(p, id), id, p.secrets, p.motCivil), c = r + id + d?.type; if (!d || botsFaits.has(c)) continue; botsFaits.add(c);
    setTimeout(() => {
      if (salon !== s || !s.estHote || !maitre || repere(maitre) !== r) return;
      if (maitre.pause) return void botsFaits.delete(c); // la reprise les relance
      const n = Moteur.jouer(maitre, { ...d.faire(), type: d.type, id, t: heure() }); if (n !== maitre) publier(n);
    }, d.min + Math.random() * (d.max - d.min));
  }
}
const HOTE = ["suite", "forcer", "accepter", "pause", "prolonger"], ELIMINE = ["parier", "bruit"];
async function recevoirAction({ de: id, type, data }) {
  const s = salon;
  for (let i = 0; !maitre && i < 100 && salon === s; i++) await pause(100);
  if (!s || salon !== s || !s.estHote || !maitre) return;
  const p = maitre, dernier = p.sortis.at(-1)?.id;
  if (HOTE.includes(type) ? id !== s.hote : ["deviner", "venger"].includes(type) ? id !== dernier : type === "trancher" ? p.secrets[id]?.pouvoir !== "juge" || !p.vivants.includes(id) : !["vu", "indice", "vote", ...ELIMINE].includes(type)) return;
  // Un bouton pressé deux fois, ou trop tard, ne doit pas agir sur l'étape d'après.
  if (type !== "vu" && !ELIMINE.includes(type) && data?.repere !== repere(p)) return;
  const n = Moteur.jouer(p, { ...data, type, id, t: heure() });
  if (n !== p) publier(n);
}
const repere = p => [p.numero, p.phase, p.tour, p.sortis.length, p.bilan?.second ? 1 : 0].join(".");
function recevoir() {
  const p = salon?.etat?.partie; if (!p) return;
  const m = salon.prive?.numero === p.numero ? salon.prive : null, t = JSON.stringify([p, m]);
  if (t === brut) return;
  brut = t;
  etat = { ...p, secrets: p.secrets ?? (m ? { [moi()]: { camp: m.blanc ? "blanc" : "", mot: m.mot, pouvoir: m.pouvoir, amour: m.amour } } : {}), hors: m };
  if (etat.phase === "fin") scores = total();
  Aides.pause({ oui: !!etat.pause, hote: jeSuisHote(), reprendre: () => agir({ type: "pause" }) });
  if (etat.bruit && dernierBruit !== etat.numero + etat.bruit.n) { if (dernierBruit !== null) { Sons.commun(etat.bruit.nom); signaler("Un fantôme rôde autour de la table…"); } dernierBruit = etat.numero + etat.bruit.n; } dernierBruit ??= "";
  ecran = "partie"; jouerEcran();
}
let dernierBruit = null; // null : la page vient de s'ouvrir, un vieux bruit ne se rejoue pas
const jeSuisHote = () => !!salon?.estHote;
const infos = () => enLigne() ? etat : Moteur.public(etat);
function attenteHote() { Aides.pause(); ecran = "salon"; etat = null; brut = ""; cle = ""; maitre = null; montrer(`<div class="attente">${Dessins.role("undercover")}<p>L'hôte mélange les mots…</p></div>`); }
async function enligne() {
  if (typeof Salon === "undefined") return ouvrir(`<h2>Le mode en ligne ne se charge pas</h2><p class="doux">Vérifie ta connexion, puis rouvre le jeu.</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`);
  ecran = "salon";
  const s = await Salon.ouvrir({
    jeu: "undercover", titre: JEU, min: 2, max: 16, tv: true, memoire: () => ({ vues: memo.vues }),
    reglages(el, s) {
      nombre = () => s.joueurs?.length ?? 3; zoneOptions = el; s.tele = Tele.lier(s);
      el.replaceChildren(aideTV(s)); poserOptions();
      s.ecouter("joueurs", () => { if (zoneOptions === el && el.isConnected) poserOptions(); });
    },
  });
  if (!s) { zoneOptions = null; return accueil(); }
  salon = s; s.tele ??= Tele.lier(s); scores = {}; envoyes = {}; botsFaits = new Set(); dernierBruit = null; attenteHote();
  const debuter = () => { if (s.estHote && !s.etat?.partie) lancer(); };
  const reprendreMain = () => { if (!s.estHote) maitre = null; else if (!maitre && s.canaux.arbitre && s.canaux.arbitre.numero === s.etat?.partie?.numero) { maitre = s.canaux.arbitre; animerBots(); } };
  arrets = [s.tele.quand("message", recevoirAction),
    s.ecouter("etat", recevoir), s.ecouter("prive", recevoir), s.ecouter("canaux", reprendreMain),
    s.ecouter("joueurs", () => photos(scene)),
    s.ecouter("hote", () => { reprendreMain(); if (etat) jouerEcran(true); }),
    s.ecouter("attente", attenteHote), s.ecouter("lancement", debuter),
    s.ecouter("fin", raison => { partir(false); ouvrir(`<h2>${raison === "exclu" ? "Tu n'es plus dans le salon" : raison === "perdu" ? "Connexion perdue" : "Le salon est fermé"}</h2><p class="doux">${raison === "perdu" ? "Touche « Un téléphone chacun » pour reprendre la partie." : "Tu peux créer un autre salon quand tu veux."}</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`); }),
  ];
  debuter();
}
// Dit à l'hôte comment mettre la partie sur une TV, puis qu'elle est reliée.
function aideTV(s) {
  const p = document.createElement("p"); p.className = "doux aide-tv"; p.setAttribute("role", "status");
  if (s.essai) { if (parent === window) { const b = document.createElement("button"); b.type = "button"; b.className = "btn large"; b.textContent = "Avec une TV simulée"; b.onclick = () => { location.href = "../commun/essai.html?jeu=undercover"; }; return b; } return p; }
  s.tele.quand("tv", ({ lien }) => { p.innerHTML = lien === "absente" ? `Avec une TV, si vous voulez : ouvre <b>${e(Salon.adresseTV)}</b> dessus et entre le code <b>${e(s.code)}</b>.` : "<b>La TV est reliée.</b>"; });
  return p;
}
const surTV = () => !!salon?.tele && salon.tele.lienTV !== "absente";
let bulle;
function signaler(t) {
  bulle?.remove(); bulle = document.createElement("p"); bulle.className = "bulle"; bulle.setAttribute("role", "status"); bulle.textContent = t;
  document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 5000);
}
function partir(prevenir = true) {
  for (const a of arrets) a?.(); arrets = [];
  if (prevenir) try { salon?.quitter(); } catch {}
  salon = null; maitre = null; zoneOptions = null; Aides.pause(); etat = null; clearInterval(chronoTic); fermer(); accueil();
}

/* ---------- La carte secrète ---------- */
function dos(id) {
  let im = null;
  try { im = Passe.skin("undercover", enLigne() || id === "moi" ? fiche(id) : undefined)?.image; } catch {}
  return im ? `<img src="${e(im)}" alt="">` : `<img class="objet-dos" src="../commun/photos/undercover.jpg" alt="">`;
}
const CONSIGNES = ["Touche la carte pour la voir.", "Touche encore la carte pour la cacher."];
const carte = id => `<button type="button" class="secret" data-secret="${e(id)}" aria-label="Carte secrète, toucher pour la retourner"><span class="tourne"><span class="face dos">${dos(id)}</span><span class="face devant"></span></span></button>
<p class="consigne">${CONSIGNES[0]}</p>`;
const FICHIERS = Object.fromEntries(Object.values(PHOTOS).flat().flatMap(([a, x, b, y]) => [[a, x], [b, y]]));
const image = mot => etat?.options.images && FICHIERS[mot] ? `<img class="photo" src="images/${FICHIERS[mot]}.jpg" alt="">` : "";
function lire(id) {
  const s = Moteur.prive(etat, id), p = ROLES[s.pouvoir];
  return `${s.blanc ? `${Dessins.role("blanc")}<b class="mot">Mister White</b><span>Tu n'as pas de mot. Écoute, bluffe et devine celui des civils.</span>` : image(s.mot) ? `<span>Ta photo</span>${image(s.mot)}` : `<span>Ton mot</span><b class="mot ${/\S{12}/.test(s.mot) ? "long" : ""}">${e(s.mot)}</b>`}
${p ? `<span class="pv">${Dessins.role(s.pouvoir)}<span><b>${s.amour ? `Amoureux ${e(de(pseudo(s.amour)))}` : p.nom}</b> ${s.amour ? "Si l'un sort, l'autre aussi." : p.bref}</span></span>` : ""}`;
}
// Un toucher retourne la carte, un autre la recache. « lue » : le joueur peut passer à la suite.
let ouverte = null, lue = "";
const consigne = (el, i) => { const c = el.parentNode?.querySelector(".consigne"); if (c) c.textContent = CONSIGNES[i]; };
function montrerCarte(el) {
  ouverte = el; $(".devant", el).innerHTML = lire(el.dataset.secret); el.classList.add("ouverte"); el.setAttribute("aria-expanded", "true"); consigne(el, 1);
  const v = $("#vu"); if (v && scene.contains(el)) { lue = etat.numero + el.dataset.secret; v.disabled = false; }
}
function cacherCarte() {
  if (!ouverte) return;
  const el = ouverte; ouverte = null; el.classList.remove("ouverte"); el.setAttribute("aria-expanded", "false"); consigne(el, 0);
  setTimeout(() => { if (ouverte !== el) { const d = $(".devant", el); if (d) d.innerHTML = ""; } }, 260);
}
document.addEventListener("click", ev => {
  const c = ev.target.closest?.(".secret"); if (!c) return;
  Sons.jouer("carte"); if (ouverte === c) cacherCarte(); else { cacherCarte(); montrerCarte(c); }
});
// Personne ne retrouve un mot affiché en rouvrant l'app.
document.addEventListener("visibilitychange", () => { if (document.hidden) cacherCarte(); });
document.addEventListener("contextmenu", ev => { if (ev.target.closest?.(".secret")) ev.preventDefault(); });

/* ---------- La partie ---------- */
const ilJoue = id => enLigne() ? id === moi() : true;
const meneur = () => !enLigne() || salon.estHote;
const attendre = t => `<p class="patiente"><i></i>${t}</p>`;
const suivant = (t = "Continuer") => meneur() ? btn("suite", t, "fort large") : attendre("L'hôte lance la suite");
const pauser = () => meneur() && etat.options.chrono ? `<div class="duo">${btn("pause", "Mettre en pause", "lien")}${btn("prolonger", "Une minute de plus", "lien")}</div>` : "";
const forcerVote = () => salon?.estHote ? btn("suite", "Passer au vote sans attendre", "lien large") : "";
const forcer = t => enLigne() && salon.estHote ? btn("forcer", t, "lien large") : "";
const tuiles = (ids, detail = () => "") => `<div class="tuiles">${ids.map(id => `<button type="button" data-a="choisir" data-v="${e(id)}" aria-pressed="${choix === id}">${av(id)}<b>${e(pseudo(id))}</b>${detail(id)}</button>`).join("")}</div>`;
const pastille = id => { const s = etat.sortis.find(x => x.id === id); return s ? Dessins.role(s.camp) : ""; };
const indicesDe = id => etat.indices.filter(i => i.id === id).map(i => `<q>${e(i.texte)}</q>`).join("");

function jouerEcran(memeEcran = false) {
  const nc = repere(etat), neuf = nc !== cle;
  if (neuf) { cle = nc; choix = ""; minuteries.forEach(clearTimeout); minuteries = []; clearInterval(chronoTic); if (!memeEcran) fermer(); }
  (ECRANS[etat.phase] ?? (() => {}))(neuf && !memeEcran);
  if (neuf && !memeEcran) Sons.commun({ distribution: "cartes", indices: "papier", vote: "gong", juge: "gong", blanc: "suspense", personne: "faux", vengeance: "gong", reponse: etat.reponse?.juste ? "bon" : "faux" }[etat.phase]);
}
const plateau = (html, neuf, titre) => montrer(html.replace(/<div class="bas(?![\s\S]*<div class="bas)/, t => horsJeu() + t), { nouvelle: neuf, titre: titre ?? `Tour ${etat.tour}` });
// Ce que fait un éliminé, en ligne : miser sur le camp gagnant, puis voir tous les mots, et faire peur aux vivants une fois.
function horsJeu() {
  const m = etat.hors, moiMeme = moi(); if (!enLigne() || !m || etat.phase === "fin" || !etat.sortis.some(s => s.id === moiMeme)) return "";
  const dernier = etat.sortis.at(-1).id === moiMeme && ["revelation", "blanc", "reponse", "vengeance"].includes(etat.phase); if (dernier) return "";
  const mise = m.misable ? `<h2>Mise sur le camp gagnant</h2><p class="doux">${Moteur.POINTS.pari} point si tu as raison.${m.pouvoir === "fantome" ? "" : " Ensuite, tu verras tous les mots."}</p><div class="miser">${btn("parier", `${Dessins.role("civil")}Civils`, "", "civils")}${btn("parier", `${Dessins.role("undercover")}Infiltrés`, "", "infiltres")}</div>${btn("parier", "Ne pas miser", "lien large", "")}` : m.pari ? `<p class="doux centre">Tu as misé sur les ${m.pari === "civils" ? "civils" : "infiltrés"}.</p>` : "";
  const tout = m.tout ? `<h2>Tu vois tout</h2><p class="doux">Ne dis rien, même avec les yeux.</p><ul class="toutvoir">${m.tout.map(j => `<li class="${etat.vivants.includes(j.id) ? "" : "sorti"}">${av(j.id)}<div><b>${e(pseudo(j.id))}</b><small>${j.mot ? e(j.mot) : "Aucun mot"}</small></div>${Dessins.role(j.camp)}</li>`).join("")}</ul>` : "";
  const peur = etat.bruits?.includes(moiMeme) ? "" : `<h2>Fais peur aux vivants</h2><p class="doux">Un seul bruit par partie${surTV() ? ", il sort de la TV" : ""}.</p><div class="puces">${[["porte", "Une porte"], ["tonnerre", "Le tonnerre"], ["gong", "Un gong"]].map(([b, t]) => `<button type="button" data-a="bruit" data-v="${b}">${t}</button>`).join("")}</div>`;
  return `<section class="horsjeu">${mise}${tout}${peur}</section>`;
}
const monMot = () => !enLigne() || etat.secrets[moi()] ? btn("mot", etat.options.images ? (enLigne() ? "Revoir ma photo" : "Revoir une photo") : enLigne() ? "Revoir mon mot" : "Revoir un mot", "lien large") : "";

// Le même calcul est dans tv.js : le temps de poser les votes, puis de tourner la carte.
const attenteTV = p => { const s = p.sortis.at(-1), n = (s.cause === "vote" || s.cause === "juge") && p.sortis.at(-2)?.tour !== s.tour ? Object.keys(p.bilan?.votes ?? {}).length : 0; return 1600 + Math.min(4800, n * 600); };
const ECRANS = {
  distribution(neuf) {
    const id = enLigne() ? moi() : etat.joueurs[etat.vus.length].id;
    const present = etat.joueurs.some(j => j.id === id);
    if (enLigne() && present && !etat.secrets[id]) return plateau(`<div class="attente">${Dessins.role("undercover")}<p>Ton mot arrive…</p></div>`, neuf, "Ton mot secret");
    if (!present || (enLigne() && etat.vus.includes(id))) {
      const m = etat.joueurs.filter(j => !etat.vus.includes(j.id));
      return plateau(`<h2 class="centre">${present ? "C'est noté" : "Tu regardes cette partie"}</h2><p class="doux centre">On attend ${e(m.map(j => j.pseudo).join(", "))}.</p>
<div class="rangee">${etat.joueurs.map(j => av(j.id, etat.vus.includes(j.id) ? "" : "gris")).join("")}</div>${monMot()}<div class="bas">${forcer("Commencer sans attendre")}</div>`, neuf, etat.options.images ? "Les photos secrètes" : "Les mots secrets");
    }
    plateau(`<div class="qui">${enLigne() ? "" : "<p>Passe le téléphone à</p>"}${av(id, "grand")}<h2>${e(pseudo(id))}</h2></div>${carte(id)}
<div class="bas">${btn("vu", enLigne() ? (etat.options.images ? "J'ai vu ma photo" : "J'ai lu mon mot") : "J'ai vu, je cache", "fort large", id, `id="vu" ${lue === etat.numero + id ? "" : "disabled"}`)}</div>`, neuf, enLigne() ? (etat.options.images ? "Ta photo secrète" : "Ton mot secret") : `${etat.options.images ? "Photo" : "Mot"} ${etat.vus.length + 1} sur ${etat.joueurs.length}`);
  },
  // Chaque joueur dans l'ordre de passage : la table se débrouille, l'app ne fait pas défiler les tours.
  indices(neuf) {
    const p = infos(), ecrit = etat.options.ecrit, m = moi();
    const texte = id => etat.indices.find(i => i.tour === etat.tour && i.id === id)?.texte;
    const avant = id => ecrit ? etat.indices.filter(i => i.tour < etat.tour && i.id === id).map(i => e(i.texte)).join(", ") : "";
    const ecrire = ecrit && etat.ordre.includes(m) && !texte(m), restants = ecrit ? etat.ordre.filter(id => !texte(id)).length : 0;
    plateau(`<h2 class="centre">L'ordre de passage</h2><p class="doux centre">${etat.options.images ? "Décris ta photo en un mot, dans cet ordre." : ecrit ? "Chacun écrit un indice en un mot, dans cet ordre." : "Chacun donne un indice en un mot, dans cet ordre."}</p>
<ol class="passage ${etat.ordre.length > 8 ? "serre" : ""}">${etat.ordre.map((id, i) => `<li class="${enLigne() && id === m ? "toi" : ""}"><span class="rang">${i + 1}</span>${av(id)}<div><b>${e(pseudo(id))}</b>${p.mime === id ? `<small>${ecrit ? "Le Mime : en émojis" : "Le Mime : sans parler"}</small>` : ""}${avant(id) ? `<small>Avant : ${avant(id)}</small>` : ""}</div>${p.mime === id ? Dessins.role("mime") : ""}${texte(id) ? `<q>${e(texte(id))}</q>` : ""}</li>`).join("")}</ol>
<div class="duo">${monMot()}${btn("roles", "Les rôles", "lien")}</div>
<div class="bas">${ecrire ? `<form id="findice"><input class="champ" id="texte" data-cle="${cle}" maxlength="40" placeholder="${p.mime === m ? "Tes émojis" : "Ton indice"}" aria-label="Ton indice" autocomplete="off" enterkeyhint="send" required><button class="btn fort">Envoyer</button></form><p class="alerte" id="alerte" role="status"></p>` : ""}${ecrit ? (restants && !ecrire ? attendre(`Encore ${pl(restants, "indice")}`) : "") + forcerVote() : meneur() ? btn("suite", "Passer au vote", "fort large") : attendre("L'hôte lance le vote quand tout le monde a parlé")}</div>`, neuf);
    if (neuf && etat.vivants.includes(m)) Aides.astuce("undercover.indice", "Un seul mot, ni trop clair ni trop vague. Si les indices des autres collent mal à ton mot, l'infiltré, c'est toi.");
  },
  vote(neuf) {
    const cibles = etat.candidats.length ? etat.candidats : etat.vivants, p = infos(), second = !!etat.bilan?.second;
    const fant = etat.sortis.filter(s => s.pouvoir === "fantome").map(s => s.id);
    const titre = second ? "Égalité, on revote" : "Qui est l'infiltré ?";
    const chrono = etat.options.chrono ? `<p class="chrono" role="timer"><span id="temps"></span></p>${pauser()}` : "";
    let corps;
    if (!enLigne()) corps = `<p class="doux centre">Débattez, puis votez à main levée. Touche le joueur qui sort.</p>${tuiles(cibles)}${monMot()}
<div class="bas">${btn("designer", choix ? `Éliminer ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}${btn("egalite", second ? "Encore égalité, personne ne sort" : "Égalité", "large")}</div>`;
    else {
      const fait = p.ontVote.includes(moi()), droit = p.votants.includes(moi());
      const nb = `${p.ontVote.length} vote${p.ontVote.length > 1 ? "s" : ""} sur ${p.votants.length}`;
      corps = !droit || fait
        ? `<p class="doux centre">${fait ? "Ton vote est enregistré." : "Tu regardes le vote."} ${nb}.</p><div class="rangee">${p.votants.map(x => av(x, p.ontVote.includes(x) ? "fait" : "gris")).join("")}</div>${monMot()}<div class="bas">${forcer("Clore le vote maintenant")}</div>`
        : `<p class="doux centre">Débattez, puis vote en secret. ${nb}.</p>${tuiles(cibles.filter(x => x !== moi()), indicesDe)}${monMot()}<div class="bas">${btn("voter", choix ? `Voter contre ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}${forcer("Clore le vote maintenant")}</div>`;
    }
    plateau(`<h2 class="centre">${titre}</h2>${chrono}${fant.length ? `<p class="note">${Dessins.role("fantome")}<span>${e(fant.map(pseudo).join(" et "))} vote encore.</span></p>` : ""}${corps}`, neuf);
    if (chrono) battre();
    if (neuf) Aides.astuce("undercover.vote", "Un indice trop vague, c'est louche. Trop précis aussi : Mister White écoute.");
  },
  juge(neuf) {
    const a = !enLigne() || (etat.vivants.includes(moi()) && etat.secrets[moi()]?.pouvoir === "juge");
    plateau(`<div class="entree">${Dessins.role("juge")}<h2>Égalité</h2><p>${enLigne() ? (a ? "Tu es le Juge. Qui sort ?" : "Le Juge choisit qui sort.") : "Le Juge se montre et choisit qui sort."}</p></div>
${a ? tuiles(etat.candidats) + `<div class="bas">${btn("trancher", choix ? `Éliminer ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}</div>` : attendre("Le Juge réfléchit") + `<div class="bas">${forcer("Passer, personne ne sort")}</div>`}`, neuf);
  },
  revelation(neuf) {
    const s = etat.sortis.at(-1), n = e(pseudo(s.id)), c = etat.numero + s.id, court = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const cause = { vote: "quitte la partie", juge: "sort, le Juge a tranché", vengeance: "part avec le Vengeur", amour: "sort par amour" }[s.cause];
    const joue = suspense !== c; suspense = c;
    const votes = enLigne() && s.cause !== "amour" && s.cause !== "vengeance" && etat.bilan ? `<ul class="bulletins">${Object.entries(etat.bilan.votes).map(([a, b]) => `<li>${av(a)}<span>${e(pseudo(a))} a voté contre <b>${e(pseudo(b))}</b></span></li>`).join("")}</ul>` : "";
    plateau(`<div class="revele ${joue ? "suspense" : ""}"><p>${av(s.id)}<span><b>${n}</b> ${cause}</span></p><div class="perso">${Dessins.role(s.camp)}</div>
<div class="verdict"><h2>C'était ${ROLES[s.camp].un}</h2>${s.pouvoir ? `<p class="note">${Dessins.role(s.pouvoir)}<span>${s.pouvoir === "amoureux" ? `En couple avec ${e(pseudo(s.amour))}` : ROLES[s.pouvoir].nom}</span></p>` : ""}${votes}</div></div>
<div class="bas ${joue ? "apres" : ""}" ${joue && surTV() ? `style="animation-delay:${attenteTV(etat)}ms"` : ""}>${suivant()}</div>`, neuf);
    if (joue && surTV()) minuteries.push(setTimeout(() => scene.querySelector(".suspense")?.classList.replace("suspense", "eclat"), attenteTV(etat))); // la TV fait tomber les votes un par un, le téléphone l'attend
    else if (joue) {
      minuteries.push(setTimeout(() => { scene.querySelector(".suspense")?.classList.replace("suspense", "eclat"); Sons.commun("revele"); }, court ? 300 : 1550));
      if (!court) for (const [i, t] of [0, 350, 650, 900, 1120, 1300, 1430].entries()) minuteries.push(setTimeout(() => Sons.commun("suspense", { vitesse: 1 + i * .07 }), t));
    }
  },
  personne(neuf) {
    plateau(`<div class="entree">${Dessins.role("civil")}<h2>Personne ne sort</h2><p>Le vote n'a pas départagé les suspects. Nouveau tour d'indices.</p></div><div class="bas">${suivant("Tour suivant")}</div>`, neuf);
  },
  blanc(neuf) {
    const id = etat.sortis.at(-1).id, a = ilJoue(id);
    plateau(`<div class="entree">${Dessins.role("blanc")}<h2>${enLigne() && a ? "Ta dernière chance" : `La dernière chance ${e(de(pseudo(id)))}`}</h2><p>${a ? "Quel est le mot des civils ?" : "Mister White cherche le mot des civils."}</p></div>
${a ? `<form id="fblanc"><input class="champ" id="texte" data-cle="${cle}" maxlength="40" placeholder="Le mot des civils" aria-label="Le mot des civils" autocomplete="off" required><button class="btn fort">Valider</button></form>` : attendre("Réponse en cours")}<div class="bas">${enLigne() && !a ? forcer("Passer sa réponse") : ""}</div>`, neuf);
  },
  reponse(neuf) {
    const r = etat.reponse;
    plateau(`<div class="entree">${Dessins.role("blanc")}<p>${e(pseudo(r.id))} ${r.texte ? "propose" : "ne répond pas"}</p>${r.texte ? `<h2 class="propose">${e(r.texte)}</h2>` : ""}<p class="${r.juste ? "bon" : "faux"}">${r.juste ? "C'est le mot des civils" : "Ce n'est pas le mot des civils"}</p></div>
<div class="bas">${suivant(r.juste ? "Voir le résultat" : "Continuer")}${!r.juste && r.texte && meneur() ? btn("accepter", "Compter la réponse juste quand même", "lien large") : ""}</div>`, neuf);
  },
  vengeance(neuf) {
    const id = etat.sortis.at(-1).id, a = ilJoue(id);
    plateau(`<div class="entree">${Dessins.role("vengeur")}<h2>La vengeance ${e(de(pseudo(id)))}</h2><p>${a ? (enLigne() ? "Qui emportes-tu avec toi ?" : `${e(pseudo(id))} choisit qui emporter.`) : "Le Vengeur choisit qui emporter."}</p></div>
${a ? tuiles(etat.vivants) + `<div class="bas">${btn("venger", choix ? `Emporter ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}</div>` : attendre("Choix en cours") + `<div class="bas">${forcer("Passer sa vengeance")}</div>`}`, neuf);
  },
  fin(neuf) {
    const g = etat.gagnant, t = total();
    const titre = { civils: "Les civils gagnent", infiltres: etat.options.undercovers + etat.options.blancs > 1 ? "Les infiltrés gagnent" : "L'infiltré gagne", devin: "Mister White gagne" }[g];
    const heros = { civils: ["civil", "civil", "civil"], infiltres: etat.options.blancs ? ["undercover", "blanc"] : ["undercover"], devin: ["blanc"] }[g];
    const ordre = [...etat.joueurs].sort((a, b) => (t[b.id] ?? 0) - (t[a.id] ?? 0));
    plateau(`<div class="podium ${neuf ? "eclat" : ""}">${heros.map(r => `<i>${Dessins.role(r)}</i>`).join("")}</div><h2 class="gagne">${titre}</h2>
<div class="mots"><div>${Dessins.role("civil")}<span>Civils</span>${image(etat.motCivil)}<b>${e(etat.motCivil)}</b></div>${etat.options.undercovers ? `<div>${Dessins.role("undercover")}<span>Undercover</span>${image(etat.motUnder)}<b>${e(etat.motUnder)}</b></div>` : ""}</div>
${meneur() ? `<button type="button" class="btn lien large" data-a="bannir" aria-pressed="${ecartee(maPaire())}">${ecartee(maPaire()) ? "Paire écartée. La remettre ?" : "Trop facile ou trop dure ? Ne plus la revoir"}</button>` : ""}
<div id="bilan"></div>
<h2>Les points</h2><ol class="scores">${ordre.map(j => { const s = etat.secrets[j.id], x = etat.gains[j.id] ?? 0; return `<li class="${etat.gagnants.includes(j.id) ? "vainqueur" : ""}">${av(j.id)}<div><b>${e(j.pseudo)}</b><span>${ROLES[s.camp].nom}${s.pouvoir ? `, ${ROLES[s.pouvoir].nom.replace(/^Les? /, "").toLowerCase()}` : ""}</span></div><i>${Dessins.role(s.camp)}</i><em>${x ? `+${x}` : ""}</em><strong>${t[j.id] ?? 0}</strong></li>`; }).join("")}</ol>
${moments()}
<div class="bas">${meneur() ? btn("rejouer", "Rejouer", "fort large") + btn("changer", enLigne() ? "Changer les réglages ou inviter" : "Changer les réglages", "lien large") : attendre("L'hôte peut relancer une partie")}</div>`, neuf, "Fin de la partie");
    compter(); if (neuf) Sons.fin(etat.numero, enLigne() && etat.joueurs.some(j => j.id === moi()) ? etat.gagnants.includes(moi()) : undefined);
  },
};
const maPaire = () => { const p = [etat.motCivil, etat.motUnder], r = [...p].reverse(), k = memo.vues.at(-1); return k === r.join("/") ? r : p; };
// Le vote le plus à côté de la plaque, les bons paris, puis tous les mots de la soirée.
function moments() {
  const l = Moteur.aCote(etat), noms = x => e(x.map(pseudo).join(" et ")), paris = etat.parieurs ?? [];
  if (!memo.soiree.some(x => x.numero === etat.numero)) { memo.soiree = [...memo.soiree.filter(x => Date.now() - x.t < 12 * 3600e3), { numero: etat.numero, t: Date.now(), mots: [etat.motCivil, etat.options.undercovers ? etat.motUnder : ""], gagnant: etat.gagnant }].slice(-40); garder(); }
  return `${l.length ? `<h2>Le vote le plus à côté</h2><ul class="bulletins">${l.map(x => `<li>${av(x.id)}<span><b>${e(pseudo(x.id))}</b>, côté civils, a voté contre ${noms([...new Set(x.contre)])}, du même camp.</span></li>`).join("")}</ul>` : ""}
${paris.length ? `<p class="doux centre">${noms(paris)} ${paris.length > 1 ? "avaient" : "avait"} misé sur le bon camp : +${Moteur.POINTS.pari} point${paris.length > 1 ? " chacun" : ""}.</p>` : ""}
${memo.soiree.length > 1 ? `<h2>Les mots de la soirée</h2><ul class="historique">${[...memo.soiree].reverse().map(x => `<li><span>${e(x.mots.filter(Boolean).join(" / "))}</span><small>${{ civils: "Civils", infiltres: "Infiltrés", devin: "Mister White" }[x.gagnant]}</small></li>`).join("")}</ul>` : ""}`;
}
let dernierBilan = null;
function compter() {
  const id = moi();
  if (!etat.secrets[id]) return;
  if (memo.compte !== etat.numero) {
    memo.compte = etat.numero; garder();
    const s = etat.secrets[id];
    try { Promise.resolve(Compte.terminer(JEU, etat.gagnants.includes(id), { role: s.camp, pouvoir: s.pouvoir, points: etat.gains[id] ?? 0 })).catch(() => {}); } catch {}
    try { dernierBilan = { numero: etat.numero, el: Passe.bilan() }; } catch { dernierBilan = null; }
  }
  if (dernierBilan?.numero === etat.numero && dernierBilan.el) $("#bilan").append(dernierBilan.el);
}
function battre() {
  clearInterval(chronoTic); let avant = 0;
  const t = () => {
    const el = $("#temps"); if (!el) return clearInterval(chronoTic);
    const s = Math.max(0, Math.ceil(((etat?.fin || 0) - (etat?.pause || heure())) / 1000));
    el.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "Votez";
    el.parentNode.classList.toggle("urgent", s <= 10); Sons.decompte(cle, s);
    if (!s) { clearInterval(chronoTic); if (avant > 0) { document.body.classList.add("temps-ecoule"); setTimeout(() => document.body.classList.remove("temps-ecoule"), 1600); } } avant = s; // un éclair, pour ceux qui ont coupé le son
  };
  t(); chronoTic = setInterval(t, 250);
}

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const dire = t => { const a = $("#alerte"); if (a) a.textContent = t; };
const BOUTONS = {
  local: () => preparer(), enligne, regles, fermer,
  reprendre() { etat = memo.partie; ecran = "partie"; cle = ""; jouerEcran(); pauseLocale(); },
  oter(v) { memo.joueurs = memo.joueurs.filter(j => j.id !== v); delete memo.scores[v]; redessiner(); },
  ami(v) {
    if (memo.joueurs.length >= 16) return dire("16 joueurs au maximum.");
    memo.joueurs.push({ id: v, pseudo: v === "moi" ? Compte.moi().pseudo : amis.find(j => "g-" + j.id === v).pseudo }); redessiner();
  },
  plus(v) { regler(v, 1); }, moins(v) { regler(v, -1); }, auto() { o.auto = true; redessiner(); },
  pouvoir(v) { o.pouvoirs = alterner(o.pouvoirs, v); redessiner(); },
  categorie(v) { if (v === "Nos mots" && !memo.maison.length) return maison(); const l = alterner(o.categories, v); if (l.length) o.categories = l; redessiner(); },
  chrono(v) { o.chrono = Number(v); redessiner(); }, ecrit(v) { o.ecrit = !!v; redessiner(); },
  zero() { memo.scores = {}; redessiner(); },
  maison, "oter-paire"(v) { memo.maison.splice(Number(v), 1); if (!memo.maison.length) { o.categories = o.categories.filter(c => c !== "Nos mots"); if (!o.categories.length) o.categories = Object.keys(MOTS); } redessiner(); maison(); },
  distribuer: lancer, rejouer: lancer,
  changer() {
    if (!enLigne()) { memo.partie = null; return preparer(); }
    salon.rejouer().catch(() => signaler("Le salon ne répond pas. Vérifie ta connexion, puis réessaie."));
  },
  // La carte se referme d'abord, puis le téléphone passe au suivant.
  vu(v) { const b = $("#vu"); if (b) b.disabled = true; const attente = ouverte ? 280 : 0; cacherCarte(); setTimeout(() => agir({ type: "vu", id: v }), attente); }, roles: () => roles(), "page-role": allerRole, "role-suivant": () => allerRole((pageRole + 1) % rolesEnJeu().length),
  choisir(v) { choix = v; jouerEcran(true); },
  designer: () => agir({ type: "designer", cible: choix }), egalite: () => agir({ type: "egalite" }),
  voter: () => { agir({ type: "vote", id: moi(), cible: choix }); }, trancher: () => agir({ type: "trancher", cible: choix }), venger: () => agir({ type: "venger", cible: choix }),
  suite: () => agir({ type: "suite" }), forcer: () => agir({ type: "forcer" }), accepter: () => agir({ type: "accepter" }),
  pause: () => { agir({ type: "pause" }); if (!enLigne()) pauseLocale(); }, prolonger: () => agir({ type: "prolonger" }),
  parier: v => agir({ type: "parier", id: moi(), camp: v }), bruit: v => agir({ type: "bruit", id: moi(), nom: v }),
  bots(v) { o.bots = nbBots(nombre()) + Number(v); redessiner(); }, images(v) { o.images = !!v; redessiner(); },
  theme(v) { if (v === "Souvenirs du groupe" && !memo.maison.length) return maison(); o.categories = [...categoriesDe(v)]; redessiner(); },
  bannir() { const k = maPaire().join("/"); memo.bannies = alterner(memo.bannies, k); garder(); jouerEcran(true); }, debannir() { memo.bannies = []; redessiner(); },
  mot() {
    if (enLigne()) return voirMot(moi());
    ouvrir(`<h2>À qui est le mot ?</h2><p class="doux">Les autres ne regardent pas.</p><div class="tuiles">${etat.joueurs.map(j => `<button type="button" data-a="voir" data-v="${e(j.id)}">${av(j.id)}<b>${e(j.pseudo)}</b></button>`).join("")}</div><div class="bas">${btn("fermer", "Fermer", "large")}</div>`);
  },
  voir: v => voirMot(v), quitter: () => { if (enLigne()) partir(); else { fermer(); accueil(); } },
};
function pauseLocale() { Aides.pause({ oui: !!etat?.pause, hote: true, reprendre: () => { agir({ type: "pause" }); pauseLocale(); }, detail: "Le chrono est arrêté." }); }
function voirMot(id) { ouvrir(`<div class="qui">${av(id, "grand")}<h2>${e(pseudo(id))}</h2></div>${carte(id)}<div class="bas">${btn("fermer", "Fermer", "large")}</div>`); }
function regler(v, d) { const c = composition(taille()); c[v] += d; Object.assign(o, c, { auto: false }); redessiner(); }

document.addEventListener("click", ev => {
  const b = ev.target.closest?.("[data-a]"); if (!b || b.disabled) return;
  const muet = ["vu", "suite", "designer", "voter", "trancher", "venger"].includes(b.dataset.a);
  // En ligne, un bouton envoyé ne repart pas deux fois avant la réponse de l'hôte.
  if (enLigne() && (muet || ["forcer", "indice", "accepter", "parier", "bruit", "pause"].includes(b.dataset.a))) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 4000); }
  BOUTONS[b.dataset.a](b.dataset.v);
});
document.addEventListener("submit", ev => {
  const f = ev.target.id; if (!["fjoueur", "findice", "fblanc", "fmaison"].includes(f)) return;
  ev.preventDefault();
  if (f === "fjoueur") {
    const p = $("#nom").value.trim(); if (!p) return;
    if (memo.joueurs.length >= 16) return dire("16 joueurs au maximum.");
    if (memo.joueurs.some(j => j.pseudo.toLowerCase() === p.toLowerCase())) return dire(`${p} est déjà dans la liste.`);
    memo.joueurs.push({ id: "x" + Date.now().toString(36) + memo.joueurs.length, pseudo: p }); redessiner(); $("#nom").focus({ preventScroll: true });
  } else if (f === "fmaison") {
    const a = $("#m1").value.trim(), b = $("#m2").value.trim(); if (!a || !b) return;
    memo.maison.push([a, b]); if (!o.categories.includes("Nos mots")) o.categories.push("Nos mots");
    redessiner(); maison(); $("#m1").focus();
  } else if (f === "findice") {
    const t = $("#texte").value.trim(); if (!t) return;
    const p = infos(), s = Moteur.prive(etat, moi());
    if (p.mime === moi() && /[\p{L}]/u.test(t)) return dire("Seulement des émojis ce tour-ci.");
    if (s.mot && Moteur.simplifier(t) === Moteur.simplifier(s.mot)) return dire("C'est ton mot secret. Trouve un indice.");
    $("#findice button").disabled = true; agir({ type: "indice", id: moi(), texte: t });
    const b = $("#findice button"); if (b) setTimeout(() => { b.disabled = false; }, 4000);
  } else { const t = $("#texte").value.trim(); if (t) agir({ type: "deviner", texte: t }); }
});
$("#retour").onclick = ev => {
  if (ecran === "accueil") return;
  ev.preventDefault();
  if (ecran === "preparer") return accueil();
  if (ecran === "partie" && etat && !(etat.phase === "fin" && !enLigne()))
    return Aides.partie([{ texte: "Les règles", action: regles }, { texte: "Les rôles en jeu", action: () => roles() }, meneur() && etat.phase === "vote" && etat.fin > heure() && { texte: "Mettre en pause", detail: "Le chrono s'arrête chez tout le monde.", action: BOUTONS.pause },
      enLigne() && salon.estHote && { texte: "Terminer la partie", detail: "Tout le monde revient dans la salle d'attente.", action: BOUTONS.changer, sur: true },
      { texte: "Quitter", detail: enLigne() ? "Les autres continuent sans toi." : "Tu pourras la reprendre depuis l'accueil du jeu.", action: BOUTONS.quitter, sur: enLigne() }]);
  accueil();
};
accueil(); if (new URLSearchParams(location.search).get("code") || Essai.actif) enligne();
}
