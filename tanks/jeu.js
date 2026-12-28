// « Bataille de tanks » sur les téléphones : accueil, options de l'hôte, manette, fin de partie.
// La TV calcule tout (moteur.js) et dessine l'arène (tv.js, dessin.js). Liaison : ../tele/ (voir BASE-TV.md).
{
const JEU = "Bataille de tanks", MAX = 8, CLE = "longduzeub.tanks";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
let memo = { mode: "solo", manches: 5, robots: 4, force: 1, elan: true, type: "moyen", comptee: "", inverse: false };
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
const image = f => { const c = el("canvas", { width: 360, height: 260 }); f(c.getContext("2d")); return c.toDataURL(); };
const tanks = (...l) => image(x => l.forEach(([a, b, taille, couleur, sens]) => Dessin.tank(x, a, b, sens, sens, couleur, taille)));
const etapes = () => [
  { image: tanks([170, 140, 190, "#3ddc84", -.5]), texte: "Tiens ton téléphone couché : le pouce gauche roule, le pouce droit tire." },
  { image: tanks([70, 130, 105, "#ffc93c", 0], [180, 130, 120, "#3ddc84", 0], [295, 130, 135, "#3f9bff", 0]), texte: "Choisis un tank léger, moyen ou lourd. Chacun a son pouvoir." },
  { image: image(x => Object.keys(Dessin.NOMS).slice(0, 4).forEach((n, i) => Dessin.bonus(x, n, 95 + i % 2 * 170, 72 + (i >> 1) * 120, 46))), texte: "Roule sur les bonus pour les prendre." },
  { image: tanks([100, 170, 130, "#ff4d5e", -.9], [270, 90, 130, "#c43bff", 2.3]), texte: "Trois touches et ton tank explose. Tes propres obus te touchent aussi !" }];
function regles() {
  const images = Object.keys(Dessin.NOMS).map(t => { const c = el("canvas", { width: 96, height: 96 }), x = c.getContext("2d"); x.scale(2, 2); Dessin.bonus(x, t, 24, 24, 22); return el("li", {}, c, Dessin.NOMS[t]); });
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles(etapes()), Accueil.regles(["Le pouce droit tire : touche pour tirer devant toi, glisse pour viser ailleurs. Le petit bouton au-dessus lance ton pouvoir.",
    "Léger : rapide, il fonce d'un coup avec l'Élan. Moyen : il tire vite et pose des mines. Lourd : 4 vies, son Onde repousse tout autour de lui.",
    "Les obus rebondissent une fois sur l'acier et cassent les briques. Attention au tien !",
    "Tu es détruit ? Tu lâches des bombes depuis le ciel jusqu'à la fin de la manche.",
    "Un tank détruit vaut 1 point, le dernier debout en gagne 3. Au bout de 45 secondes, la lave avance.",
    "Drapeau et Base : un tank détruit revient au bout de 3 secondes. Géant : tout le monde contre un seul tank énorme."]),
    el("h2", {}, "Les bonus"), el("ul", { class: "bonus" }, images), bouton("Compris", fermer, "fort"));
}
const court = Salon.adresseTV; // redirige vers ../tv/
const etapesTV = code => el("ol", { class: "etapes" }, el("li", {}, "Ouvre le navigateur Internet de la TV, ou branche un ordinateur dessus."), el("li", {}, "Tape cette adresse : ", el("b", { class: "adresse" }, court)),
  el("li", {}, code ? ["Sur la TV, choisis « Taper le code » et entre ", el("b", {}, code), "."] : "Touche « Jouer » ici, puis entre le code affiché par la TV."));
function aideTV(code) { ouvrir(el("h2", {}, "Le jeu sur la TV"), etapesTV(code), el("p", { class: "doux" }, "Mets la TV et les téléphones sur le même Wi-Fi : la manette répond alors tout de suite."), code && el("a", { class: "btn lien", href: new URL("tv.html?code=" + code, location.href).href, target: "_blank" }, "Ouvrir l'arène sur cet appareil"), bouton("Fermer", fermer, "fort")); }

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const MODES = [["solo", "Chacun pour soi", "Le dernier debout gagne la manche."], ["equipes", "Deux équipes", "La dernière équipe debout gagne la manche."], ["drapeau", "Drapeau", "Vole le drapeau d'en face et rapporte-le chez toi, trois fois."], ["base", "Base", "Détruis la base de l'autre équipe avant la tienne."], ["geant", "Contre le géant", "Tous ensemble contre un tank énorme."]];
const deuxCamps = m => m === "equipes" || m === "drapeau" || m === "base";
if (!MODES.some(m => m[0] === memo.mode)) memo.mode = "solo";
let camps = {}, L = null;
const campDe = (j, i) => camps[j.id] ?? i % 2;
function options(zone, salon) {
  L = Tele.lier(salon); zone.classList.add("options");
  const puces = (cle, liste) => el("div", { class: "puces" }, liste.map(([v, nom]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[cle] === v), onclick() { memo[cle] = v; if (cle === "mode") camps = {}; garder(); dessiner(); } }, nom)));
  function dessiner() {
    if (!zone.isConnected && zone.dataset.vu) return; zone.dataset.vu = 1; const tv = L.lienTV !== "absente";
    zone.replaceChildren(
      el("button", { type: "button", class: "etat-tv" + (tv ? " oui" : ""), onclick: () => aideTV(salon.code) }, el("i"), el("span", {}, tv ? "La TV est reliée" : "La TV n'est pas encore reliée"), tv ? "" : el("b", {}, "Aide")),
      el("h2", {}, "Mode"), puces("mode", MODES.map(m => [m[0], m[1]])), el("p", { class: "doux" }, MODES.find(m => m[0] === memo.mode)?.[2] ?? ""),
      deuxCamps(memo.mode) ? el("div", { class: "camps" }, salon.joueurs.map((j, i) => { const c = campDe(j, i); return el("button", { type: "button", class: "camp c" + c, "aria-label": `${j.pseudo}, équipe ${c ? "bleue" : "orange"}, changer`, onclick() { camps[j.id] = 1 - c; dessiner(); } }, j.pseudo); })) : "",
      deuxCamps(memo.mode) ? el("p", { class: "doux" }, "Touche un nom pour le changer d'équipe.") : "",
      el("h2", {}, "Durée"), Aides.formules([["Rapide", 3], ["Normale", 5], ["Longue", 8]].map(([nom, n]) => ({ nom, detail: `${n} manches, ${n * (memo.mode === "drapeau" || memo.mode === "base" ? 2 : 1)} min`, valeurs: { manches: n } })), memo, v => { Object.assign(memo, v); garder(); dessiner(); }),
      el("h2", {}, "Tanks robots"), puces("robots", [[0, "Aucun"], [4, "Jusqu'à 4 tanks"], [8, "Jusqu'à 8"]]),
      el("h2", {}, "Force des robots"), puces("force", [[0, "Facile"], [1, "Normale"], [2, "Difficile"]]),
      el("h2", {}, "Coup de pouce au dernier"), puces("elan", [[true, "Oui"], [false, "Non"]]), el("p", { class: "doux" }, "Celui qui a 3 points de retard commence la manche avec un bouclier."));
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
  const gens = s.joueurs.slice(0, MAX).map((j, i) => ({ id: j.id, pseudo: j.pseudo, camp: deuxCamps(memo.mode) ? campDe(j, i) : 0 }));
  L.ecrire({ n: Math.random().toString(36).slice(2, 9), gens, mode: memo.mode, equipes: deuxCamps(memo.mode), force: memo.force, elan: memo.elan, manches: memo.manches, robots: Math.max(memo.robots, s.essai || memo.mode === "geant" ? 4 : gens.length < 2 ? 2 : 0) });
}
function ranger() { Aides.pause(); cle = ""; vue = null; retirerManette(); montrer(el("p", { class: "attente" }, "L'hôte prépare la partie…")); fermer(); }
function retirerManette() { manette?.arreter(); manette = null; ecran?.remove(); ecran = null; clearInterval(battement); battement = 0; document.documentElement.classList.remove("en-jeu", "debout", "inverse", "sur-tele"); try { parent.essaiPaysage?.(false); } catch {} }
// La manette se tient toujours couchée. Si l'iPhone bloque la rotation de l'écran, c'est la page qui tourne.
function coucher() {
  if (!manette) return; const debout = innerWidth < innerHeight, c = document.documentElement.classList;
  c.toggle("debout", debout); c.toggle("inverse", debout && memo.inverse); manette.tourner(!debout ? 0 : memo.inverse ? -90 : 90);
}
addEventListener("resize", coucher);
function quitterEcran() { Aides.pause(); cle = ""; vue = null; retirerManette(); veille?.release?.().catch(() => {}); veille = null; fermer(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
const pauser = oui => L.envoyer("tv", "pause", { oui });
function feuille() {
  Aides.partie([{ texte: "Les règles", action: regles }, s.estHote && vue && { texte: "Mettre en pause", detail: "Tout s'arrête chez tout le monde.", action: () => pauser(true) },
    document.documentElement.classList.contains("debout") && { texte: "Retourner la manette", detail: "Pour la tenir de l'autre côté.", action: retourner },
    s.estHote && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(x => ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer))) },
    { texte: "Quitter", detail: "Un robot prendra ton tank jusqu'à la prochaine partie.", sur: true, action: () => { const p = s; s = null; p?.quitter(); quitterEcran(); } }]);
}
const retourner = () => { memo.inverse = !memo.inverse; garder(); coucher(); };
document.getElementById("retour").onclick = e => { if (s) { e.preventDefault(); feuille(); } };

function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); Aides.pause({ oui: !!vue?.pz && vue.n === e.n && !e.memo?.fin && L.lienTV !== "absente", hote: s.estHote, reprendre: () => pauser(false) });
  if (e.memo?.fin && e.memo.n === e.n) return resultat(e);
  if (e.n && e.gens && !e.gens.some(g => g.id === s.moi)) { if (cle !== "dehors") { cle = "dehors"; retirerManette(); montrer(el("p", { class: "attente" }, "Cette partie a commencé sans toi. Tu joueras la prochaine.")); } return; }
  if (L.lienTV === "absente") { if (cle !== "tv") { cle = "tv"; retirerManette(); montrer(el("div", { class: "carte sans-tv" }, el("h2", {}, "Il manque la TV"), etapesTV(s.code), el("p", { class: "doux" }, "La bataille commence dès que l'arène s'affiche.")), s.estHote && bouton("Ouvrir l'arène sur un autre appareil", () => aideTV(s.code), "lien")); } return; }
  if (!vue || vue.n !== e.n) { if (cle !== "charge") { cle = "charge"; retirerManette(); montrer(el("p", { class: "attente" }, "La TV prépare l'arène…")); L.envoyer("tv", "bonjour"); } return; }
  if (vue.ph === "fin") return; // l'état final arrive par l'hôte
  if (!manette) installer(); jouerVue();
}

/* ---------- La manette ---------- */
const COEUR = '<svg viewBox="-12 -12 24 24" width="24" height="24" aria-hidden="true"><path d="M0 9C-15-2-9-13 0-6 9-13 15-2 0 9Z"/></svg>';
let parts = {}, vuPouvoir = 0;
const cadence = () => Math.round((Moteur.TYPES[vue?.ty] ?? Moteur.TYPES.moyen).recharge * 1000);
function installer() {
  cle = "jeu"; retirerManette(); fermer(); montrer();
  manette = Manette.creer({ envoyer: c => { if (L.vif("tv", "m", c) && c.tir && vue.viv && vue.ph === "jeu" && !battementTir) { battementTir = setTimeout(() => battementTir = 0, cadence()); manette.recharge(cadence()); } } });
  parts = { tank: el("div"), nom: el("b"), coeurs: el("div", { class: "coeurs" }), points: el("div", { class: "points" }), mot: el("div", { class: "ma-message", role: "status" }), types: el("div", { class: "ma-types", hidden: true }), bonus: el("div", { class: "ma-bonus" }), lent: el("p", { class: "ma-lent", hidden: true }, "Ta liaison avec la TV est trop lente : un robot conduit ton tank. Mets ton téléphone sur le même Wi-Fi que la TV.") };
  const sortie = el("button", { type: "button", class: "sortie", "aria-label": "Règles, pause, quitter", onclick: feuille }); sortie.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const demi = el("button", { type: "button", class: "sortie demi", "aria-label": "Retourner la manette de l'autre côté", onclick: retourner }); demi.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>';
  ecran = el("div", { class: "ecran" }, el("div", { class: "barre" }, sortie, demi, parts.tank, el("div", { class: "qui" }, parts.nom, parts.coeurs), parts.points), parts.lent, el("div", { class: "milieu" }, parts.mot, parts.types, parts.bonus), manette.element);
  document.body.append(ecran); document.documentElement.classList.add("en-jeu");
  // Partie d'essai : la TV simulée passe en grand, et la manette se pose dessus.
  try { if (s.essai && parent.essaiPaysage) { parent.essaiPaysage(true); document.documentElement.classList.add("sur-tele"); } } catch {}
  parts.types.replaceChildren(...Object.entries(Moteur.TYPES).map(([k, t]) => el("button", { type: "button", "data-type": k, onclick() { memo.type = k; garder(); L.envoyer("tv", "type", { v: k }); marquerType(); } }, el("b", {}, t.nom), el("small", {}, t.aide), el("small", {}, "Pouvoir : " + t.pouvoir)))); marquerType();
  if (vue.ty !== memo.type && Moteur.TYPES[memo.type]) L.envoyer("tv", "type", { v: memo.type });
  coucher(); vuPouvoir = vue.pv?.[0] ?? 0; vuTouche = vue.touche; vuBombe = vue.bombe?.[0] ?? 0; parts.coul = "";
  // On répète l'état de la manette : un paquet perdu ne laisse jamais le tank rouler tout seul, et la TV sait que je suis là.
  let lent = 0; battement = setInterval(() => { lent = L.lent ? lent + 1 : 0; parts.lent.hidden = lent < 40; if (manette && !document.hidden && !L.lent) L.vif("tv", "m", manette.etat()); }, 100);
}
function marquerType() { for (const b of parts.types.children) b.setAttribute("aria-pressed", String(b.dataset.type === memo.type)); }
function jouerVue() {
  const v = vue, jeu = v.ph === "jeu";
  if (parts.coul !== v.coul) { parts.coul = v.coul; ecran.style.setProperty("--moi", v.coul); parts.tank.replaceChildren(dessinTank(v.coul, 54)); parts.nom.textContent = Compte.moi().pseudo; }
  parts.coeurs.innerHTML = COEUR.repeat(v.max); parts.coeurs.setAttribute("aria-label", v.v + " vies"); [...parts.coeurs.children].forEach((c, i) => c.classList.toggle("vide", i >= v.v));
  parts.points.replaceChildren(el("b", {}, String(v.pts)), v.pts > 1 ? "points" : "point");
  manette.mode(!jeu || v.rt ? "pause" : v.viv ? "tank" : "avion"); manette.pouvoir((Moteur.TYPES[v.ty] ?? Moteur.TYPES.moyen).pouvoir);
  ecran.dataset.phase = v.ph;
  const t = v.ph === "compte" ? ["Manche " + v.m, "Choisis ton tank"] : v.ph === "bilan" ? [v.g === 1 ? "Manche gagnée !" : v.g === 0 ? "Manche perdue" : "Match nul", "Choisis ton tank pour la suite"] : v.viv ? ["", ""] : v.rt ? ["Tank détruit", "Tu reviens dans 3 secondes"] : ["Tank détruit", "Vise et lâche des bombes"];
  parts.mot.replaceChildren(...(t[0] ? [el("b", {}, t[0]), el("span", {}, t[1])] : []));
  parts.types.hidden = jeu; if (jeu) Aides.astuce("tanks.manette", "Glisse sur le bouton rouge pour viser. Le petit bouton, c'est ton pouvoir.");
  const b = jeu && v.viv ? v.bonus : []; parts.bonus.replaceChildren(...b.map(n => { const c = el("canvas", { width: 80, height: 80 }), x = c.getContext("2d"); x.scale(2, 2); Dessin.bonus(x, n, 20, 20, 18); return el("span", {}, c, Dessin.NOMS[n]); }));
  if (v.touche > vuTouche) { Sons.jouer(v.viv ? "impact" : "explosion"); ecran.classList.remove("touche"); void ecran.offsetWidth; ecran.classList.add("touche"); navigator.vibrate?.(v.viv ? 120 : [200, 80, 200]); } vuTouche = v.touche;
  if (v.bombe && v.bombe[0] !== vuBombe) { vuBombe = v.bombe[0]; if (vuBombe) manette.recharge(v.bombe[1]); }
  if (v.pv && v.pv[0] !== vuPouvoir) { vuPouvoir = v.pv[0]; if (vuPouvoir) manette.recharge(v.pv[1], "pouvoir"); }
  if (v.ph === "compte") { manette.recharge(0); manette.recharge(0, "pouvoir"); }
}

/* ---------- Fin ---------- */
function resultat(e) {
  if (cle === "fin" + e.n + s.estHote) return; cle = "fin" + e.n + s.estHote; retirerManette(); fermer();
  const f = e.memo, moi = f.tanks.find(t => t.id === s.moi), gagne = !!moi && f.gagnants.includes(moi.camp); if (moi) Sons.fin(e.n, gagne);
  const humains = f.tanks.filter(t => !t.robot).length, compte = humains > 1;
  if (moi && compte && memo.comptee !== e.n) { memo.comptee = e.n; garder(); Compte.terminer(JEU, gagne, { points: f.points[moi.camp], detruits: moi.detruits }); }
  const ordre = f.points.map((p, i) => i).sort((a, b) => f.points[b] - f.points[a]);
  const parCamp = e.mode && e.mode !== "solo", p = { equipes: parCamp, mode: e.mode };
  const lignes = ordre.map(c => { const l = f.tanks.filter(t => t.camp === c), j = s.joueurs.find(x => x.id === l[0]?.id); return el("li", { class: l.some(t => t.id === s.moi) ? "moi" : "" }, parCamp ? dessinTank(Dessin.couleurCamp(p, c), 44) : j ? Compte.avatar(j) : dessinTank(l[0].coul, 44), el("div", {}, el("b", {}, parCamp ? Dessin.nomCamp(p, c) : l[0].pseudo), el("small", {}, parCamp ? l.map(t => t.pseudo).join(", ") : `${l[0].detruits} ${l[0].detruits > 1 ? "tanks détruits" : "tank détruit"}`)), el("b", { class: "score" }, String(f.points[c]))); });
  montrer(el("div", { class: "fin" }, moi && dessinTank(moi.coul, 120), el("h2", {}, gagne ? (f.gagnants.length > 1 ? "Égalité en tête !" : "Victoire !") : "Perdu !"), !compte && el("p", { class: "doux" }, "Une partie contre des robots seulement ne compte pas dans tes statistiques.")),
    el("ul", { class: "liste" }, lignes), compte && moi && Passe.bilan(),
    el("div", { class: "bas" }, s.estHote ? [bouton("Revanche", ev => { ev.target.disabled = true; vue = null; lancer(true); }, "fort"), bouton("Changer les options", ev => { ev.target.disabled = true; s.rejouer().catch(x => { ev.target.disabled = false; ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer)); }); }, "lien")] : el("p", { class: "doux" }, "L'hôte peut lancer une revanche.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
