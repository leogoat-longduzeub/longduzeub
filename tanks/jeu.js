// « Bataille de tanks » sur les téléphones : accueil, options de l'hôte, manette, fin de partie.
// La TV calcule tout (moteur.js) et dessine l'arène (tv.js, dessin.js). Liaison : ../tele/ (voir BASE-TV.md).
{
const JEU = "Bataille de tanks", MAX = 8, CLE = "longduzeub.tanks";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
let memo = { equipes: false, manches: 5, robots: 4, comptee: "", inverse: false };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.flat().filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
const fermer = () => { if (fenetre.open) fenetre.close(); };
fenetre.onclick = e => { if (e.target === fenetre) fermer(); };
function montrer(...contenu) { scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }
function dessinTank(couleur, taille) { const c = el("canvas", { class: "mon-tank", "aria-hidden": "true" }), k = Math.min(3, devicePixelRatio || 1); c.width = c.height = taille * k; c.style.width = c.style.height = taille + "px"; Dessin.tank(c.getContext("2d"), c.width * .45, c.height / 2, -.5, -.5, couleur, taille * k * .92); return c; }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(Accueil.creer({ teinte: "#4a5530", photo: "../commun/photos/tanks.jpg", film: { src: "../commun/scenes/tank", net: true, bruits: [[1, "tir"]] }, nom: "Bataille de tanks", phrase: "L'arène est sur la TV, ton téléphone est la manette.", detail: `Jusqu'à ${MAX} joueurs, avec une TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Sur la TV", action: () => aideTV() }] }));
}
function regles() {
  const images = Object.keys(Dessin.NOMS).map(t => { const c = el("canvas", { width: 96, height: 96 }), x = c.getContext("2d"); x.scale(2, 2); Dessin.bonus(x, t, 24, 24, 22); return el("li", {}, c, Dessin.NOMS[t]); });
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Tiens ton téléphone couché, comme une manette. Le pouce gauche fait rouler ton tank. Le pouce droit tire : touche pour tirer devant toi, glisse pour viser ailleurs.",
    "Trois touches et ton tank explose. Les obus rebondissent une fois sur l'acier et cassent les briques. Attention au tien !",
    "Tu es détruit ? Tu lâches des bombes depuis le ciel jusqu'à la fin de la manche.",
    "Un tank détruit vaut 1 point, le dernier debout en gagne 3. Au bout de 45 secondes, la lave avance."]),
    el("h2", {}, "Les bonus"), el("ul", { class: "bonus" }, images), bouton("Compris", fermer, "fort"));
}
const court = Salon.adresseTV; // redirige vers ../tv/
const etapesTV = code => el("ol", { class: "etapes" }, el("li", {}, "Ouvre le navigateur Internet de la TV, ou branche un ordinateur dessus."), el("li", {}, "Tape cette adresse : ", el("b", { class: "adresse" }, court)),
  el("li", {}, code ? ["Sur la TV, choisis « Taper le code » et entre ", el("b", {}, code), "."] : "Touche « Jouer » ici, puis entre le code affiché par la TV."));
function aideTV(code) { ouvrir(el("h2", {}, "Le jeu sur la TV"), etapesTV(code), el("p", { class: "doux" }, "Mets la TV et les téléphones sur le même Wi-Fi : la manette répond alors tout de suite."), code && el("a", { class: "btn lien", href: new URL("tv.html?code=" + code, location.href).href, target: "_blank" }, "Ouvrir l'arène sur cet appareil"), bouton("Fermer", fermer, "fort")); }

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
let camps = {}, L = null;
const campDe = (j, i) => camps[j.id] ?? i % 2;
function options(zone, salon) {
  L = Tele.lier(salon); zone.classList.add("options");
  const puces = (cle, liste) => el("div", { class: "puces" }, liste.map(([v, nom]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === v), onclick() { memo[cle] = v; garder(); dessiner(); } }, nom)));
  function dessiner() {
    if (!zone.isConnected && zone.dataset.vu) return; zone.dataset.vu = 1; const tv = L.lienTV !== "absente";
    zone.replaceChildren(
      el("button", { type: "button", class: "etat-tv" + (tv ? " oui" : ""), onclick: () => aideTV(salon.code) }, el("i"), el("span", {}, tv ? "La TV est reliée" : "La TV n'est pas encore reliée"), tv ? "" : el("b", {}, "Aide")),
      el("h2", {}, "Mode"), puces("equipes", [[false, "Chacun pour soi"], [true, "Deux équipes"]]),
      memo.equipes ? el("div", { class: "camps" }, salon.joueurs.map((j, i) => { const c = campDe(j, i); return el("button", { type: "button", class: "camp c" + c, "aria-label": `${j.pseudo}, équipe ${c ? "bleue" : "orange"}, changer`, onclick() { camps[j.id] = 1 - c; dessiner(); } }, j.pseudo); })) : "",
      memo.equipes ? el("p", { class: "doux" }, "Touche un nom pour le changer d'équipe.") : "",
      el("h2", {}, "Manches"), puces("manches", [[3, "3"], [5, "5"], [8, "8"]]),
      el("h2", {}, "Tanks robots"), puces("robots", [[0, "Aucun"], [4, "Jusqu'à 4 tanks"], [8, "Jusqu'à 8"]]));
  }
  dessiner(); const arrets = [salon.ecouter("joueurs", dessiner), L.quand("tv", dessiner)]; const f = salon.ecouter("phase", p => { if (p === "jeu") { arrets.forEach(a => a()); setTimeout(() => f()); } });
}

/* ---------- Partie ---------- */
let s = null, vue = null, manette = null, ecran = null, veille = null, entree = false, cle = "", battement = 0, vuTouche = 0, vuBombe = 0, battementTir = 0;
const E = () => L?.etat ?? {};

async function jouer() {
  if (entree) return; entree = true; camps = {};
  let v; try { v = await Salon.ouvrir({ jeu: "tanks", titre: JEU, min: 1, max: MAX, tv: true, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); commencer();
  s.ecouter("attente", ranger); s.ecouter("lancement", commencer); s.ecouter("hote", () => { cle = ""; lancer(); suivre(); });
  L.quand("etat", suivre); L.quand("tv", ({ neuve }) => { if (neuve) L.envoyer("tv", "bonjour"); suivre(); }); L.quand("liens", suivre);
  L.quand("message", m => {
    if (m.de === "tv" && m.type === "vue" && m.data?.n === E().n) { vue = m.data; suivre(); }
    if (m.type === "memo" && s.estHote && m.data?.n === E().n && !E().memo?.fin) L.modifier({ memo: m.data }); // la TV confie les scores à l'hôte
  });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", fermer, "fort")); });
  eveil();
}
function commencer() { vue = null; cle = ""; lancer(); suivre(); }
// L'hôte écrit qui joue et les options ; la TV fait le reste.
function lancer(encore) {
  if (!s?.estHote || s.phase !== "jeu" || (E().n && !encore)) return;
  const gens = s.joueurs.slice(0, MAX).map((j, i) => ({ id: j.id, pseudo: j.pseudo, camp: campDe(j, i) }));
  L.ecrire({ n: Math.random().toString(36).slice(2, 9), gens, equipes: memo.equipes, manches: memo.manches, robots: Math.max(memo.robots, s.essai ? 4 : gens.length < 2 ? 2 : 0) });
}
function ranger() { cle = ""; vue = null; retirerManette(); montrer(el("p", { class: "attente" }, "L'hôte prépare la partie…")); fermer(); }
function retirerManette() { manette?.arreter(); manette = null; ecran?.remove(); ecran = null; clearInterval(battement); battement = 0; document.documentElement.classList.remove("en-jeu", "debout", "inverse", "sur-tele"); try { parent.essaiPaysage?.(false); } catch {} }
// La manette se tient toujours couchée. Si l'iPhone bloque la rotation de l'écran, c'est la page qui tourne.
function coucher() {
  if (!manette) return; const debout = innerWidth < innerHeight, c = document.documentElement.classList;
  c.toggle("debout", debout); c.toggle("inverse", debout && memo.inverse); manette.tourner(!debout ? 0 : memo.inverse ? -90 : 90);
}
addEventListener("resize", coucher);
function quitterEcran() { cle = ""; vue = null; retirerManette(); veille?.release?.().catch(() => {}); veille = null; fermer(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
function quitter() { ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Un robot prendra ton tank, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", fermer, "fort"), bouton("Quitter", () => { const p = s; s = null; p?.quitter(); quitterEcran(); })); }
document.getElementById("retour").onclick = e => { if (s) { e.preventDefault(); quitter(); } };

function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E();
  if (e.memo?.fin && e.memo.n === e.n) return resultat(e);
  if (e.n && e.gens && !e.gens.some(g => g.id === s.moi)) { if (cle !== "dehors") { cle = "dehors"; retirerManette(); montrer(el("p", { class: "attente" }, "Cette partie a commencé sans toi. Tu joueras la prochaine.")); } return; }
  if (L.lienTV === "absente") { if (cle !== "tv") { cle = "tv"; retirerManette(); montrer(el("div", { class: "carte sans-tv" }, el("h2", {}, "Il manque la TV"), etapesTV(s.code), el("p", { class: "doux" }, "La bataille commence dès que l'arène s'affiche.")), s.estHote && bouton("Ouvrir l'arène sur un autre appareil", () => aideTV(s.code), "lien")); } return; }
  if (!vue || vue.n !== e.n) { if (cle !== "charge") { cle = "charge"; retirerManette(); montrer(el("p", { class: "attente" }, "La TV prépare l'arène…")); L.envoyer("tv", "bonjour"); } return; }
  if (vue.ph === "fin") return; // l'état final arrive par l'hôte
  if (!manette) installer(); jouerVue();
}

/* ---------- La manette ---------- */
const COEUR = '<svg viewBox="-12 -12 24 24" width="24" height="24" aria-hidden="true"><path d="M0 9C-15-2-9-13 0-6 9-13 15-2 0 9Z"/></svg>';
let parts = {};
function installer() {
  cle = "jeu"; retirerManette(); fermer(); montrer();
  manette = Manette.creer({ envoyer: c => { if (L.vif("tv", "m", c) && c.tir && vue.viv && vue.ph === "jeu" && !battementTir) { battementTir = setTimeout(() => battementTir = 0, 600); manette.recharge(600); } } });
  parts = { tank: el("div"), nom: el("b"), coeurs: el("div", { class: "coeurs" }), points: el("div", { class: "points" }), mot: el("div", { class: "ma-message", role: "status" }), bonus: el("div", { class: "ma-bonus" }), lent: el("p", { class: "ma-lent", hidden: true }, "Ta liaison avec la TV est trop lente : un robot conduit ton tank. Mets ton téléphone sur le même Wi-Fi que la TV.") };
  const sortie = el("button", { type: "button", class: "sortie", "aria-label": "Quitter la partie", onclick: quitter }); sortie.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  const demi = el("button", { type: "button", class: "sortie demi", "aria-label": "Retourner la manette de l'autre côté", onclick() { memo.inverse = !memo.inverse; garder(); coucher(); } }); demi.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>';
  ecran = el("div", { class: "ecran" }, el("div", { class: "barre" }, sortie, demi, parts.tank, el("div", { class: "qui" }, parts.nom, parts.coeurs), parts.points), parts.lent, el("div", { class: "milieu" }, parts.mot, parts.bonus), manette.element);
  document.body.append(ecran); document.documentElement.classList.add("en-jeu");
  // Partie d'essai : la TV simulée passe en grand, et la manette se pose dessus.
  try { if (s.essai && parent.essaiPaysage) { parent.essaiPaysage(true); document.documentElement.classList.add("sur-tele"); } } catch {}
  coucher(); vuTouche = vue.touche; vuBombe = vue.bombe?.[0] ?? 0; parts.coul = "";
  // On répète l'état de la manette : un paquet perdu ne laisse jamais le tank rouler tout seul, et la TV sait que je suis là.
  let lent = 0; battement = setInterval(() => { lent = L.lent ? lent + 1 : 0; parts.lent.hidden = lent < 40; if (manette && !document.hidden && !L.lent) L.vif("tv", "m", manette.etat()); }, 100);
}
function jouerVue() {
  const v = vue, jeu = v.ph === "jeu";
  if (parts.coul !== v.coul) { parts.coul = v.coul; ecran.style.setProperty("--moi", v.coul); parts.tank.replaceChildren(dessinTank(v.coul, 54)); parts.nom.textContent = Compte.moi().pseudo; }
  parts.coeurs.innerHTML = COEUR.repeat(3); parts.coeurs.setAttribute("aria-label", v.v + " vies"); [...parts.coeurs.children].forEach((c, i) => c.classList.toggle("vide", i >= v.v));
  parts.points.replaceChildren(el("b", {}, String(v.pts)), v.pts > 1 ? "points" : "point");
  manette.mode(!jeu ? "pause" : v.viv ? "tank" : "avion");
  ecran.dataset.phase = v.ph;
  const t = v.ph === "compte" ? ["Manche " + v.m, "Repère ta couleur sur la TV"] : v.ph === "bilan" ? [v.g === 1 ? "Manche gagnée !" : v.g === 0 ? "Manche perdue" : "Match nul", "La suite arrive sur la TV"] : v.viv ? ["", ""] : ["Tank détruit", "Vise et lâche des bombes"];
  parts.mot.replaceChildren(...(t[0] ? [el("b", {}, t[0]), el("span", {}, t[1])] : []));
  const b = jeu && v.viv ? v.bonus : []; parts.bonus.replaceChildren(...b.map(n => { const c = el("canvas", { width: 80, height: 80 }), x = c.getContext("2d"); x.scale(2, 2); Dessin.bonus(x, n, 20, 20, 18); return el("span", {}, c, Dessin.NOMS[n]); }));
  if (v.touche > vuTouche) { Sons.jouer(v.viv ? "impact" : "explosion"); ecran.classList.remove("touche"); void ecran.offsetWidth; ecran.classList.add("touche"); navigator.vibrate?.(v.viv ? 120 : [200, 80, 200]); } vuTouche = v.touche;
  if (v.bombe && v.bombe[0] !== vuBombe) { vuBombe = v.bombe[0]; if (vuBombe) manette.recharge(v.bombe[1]); }
  if (v.ph === "compte") manette.recharge(0);
}

/* ---------- Fin ---------- */
function resultat(e) {
  if (cle === "fin" + e.n + s.estHote) return; cle = "fin" + e.n + s.estHote; retirerManette(); fermer();
  const f = e.memo, moi = f.tanks.find(t => t.id === s.moi), gagne = !!moi && f.gagnants.includes(moi.camp); if (moi) Sons.fin(e.n, gagne);
  const humains = f.tanks.filter(t => !t.robot).length, compte = humains > 1;
  if (moi && compte && memo.comptee !== e.n) { memo.comptee = e.n; garder(); Compte.terminer(JEU, gagne, { points: f.points[moi.camp], detruits: moi.detruits }); }
  const ordre = f.points.map((p, i) => i).sort((a, b) => f.points[b] - f.points[a]);
  const lignes = ordre.map(c => { const l = f.tanks.filter(t => t.camp === c), j = s.joueurs.find(x => x.id === l[0]?.id); return el("li", { class: l.some(t => t.id === s.moi) ? "moi" : "" }, e.equipes ? dessinTank(Dessin.couleurCamp({ equipes: true }, c), 44) : j ? Compte.avatar(j) : dessinTank(l[0].coul, 44), el("div", {}, el("b", {}, e.equipes ? Dessin.nomCamp({ equipes: true }, c) : l[0].pseudo), el("small", {}, e.equipes ? l.map(t => t.pseudo).join(", ") : `${l[0].detruits} ${l[0].detruits > 1 ? "tanks détruits" : "tank détruit"}`)), el("b", { class: "score" }, String(f.points[c]))); });
  montrer(el("div", { class: "fin" }, moi && dessinTank(moi.coul, 120), el("h2", {}, gagne ? (f.gagnants.length > 1 ? "Égalité en tête !" : "Victoire !") : "Perdu !"), !compte && el("p", { class: "doux" }, "Une partie contre des robots seulement ne compte pas dans tes statistiques.")),
    el("ul", { class: "liste" }, lignes), compte && moi && Passe.bilan(),
    el("div", { class: "bas" }, s.estHote ? [bouton("Revanche", ev => { ev.target.disabled = true; vue = null; lancer(true); }, "fort"), bouton("Changer les options", ev => { ev.target.disabled = true; s.rejouer().catch(x => { ev.target.disabled = false; ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer)); }); }, "lien")] : el("p", { class: "doux" }, "L'hôte peut lancer une revanche.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
