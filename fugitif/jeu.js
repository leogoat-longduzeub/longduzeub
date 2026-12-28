// Le Fugitif : écrans, carte, position GPS et boucle de jeu.
{
const $ = id => document.getElementById(id), M = Moteur, ic = Icones.html;
const el = (nom, props = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), props); e.append(...enfants); return e; };
const html = (nom, code, classe = "") => { const e = document.createElement(nom); e.innerHTML = code; e.className = classe; return e; };
const DOUBLE = n => String(n).padStart(2, "0");
const duree = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${DOUBLE(s % 60)}`; };
const court = ms => ms < 60000 ? `${Math.round(ms / 1000)}\u00a0s` : `${Math.round(ms / 60000)}\u00a0min`;
const age = ms => ms < 20000 ? "à l'instant" : "il y a " + court(ms);
const metres = m => m >= 1000 ? `${(m / 1000).toFixed(m < 10000 ? 1 : 0).replace(".", ",")}\u00a0km` : `${Math.round(m)}\u00a0m`;
const TEINTE = { c: "#ff8145", f: "#1fc9c0", gel: "#d6ecff" };
// Ce que chaque mode dit au joueur : son rôle au départ, son action quand il touche quelqu'un, le moment d'avant-partie.
const ROLES = {
  c: "Attends que les fugitifs se cachent, puis attrape-les tous.", f: "Cache-toi dans la zone et ne te fais pas toucher.",
  gel: { c: "Attends, puis gèle tous les fugitifs en même temps.", f: "Fuis les chasseurs. Touche un coéquipier gelé pour le libérer." },
  sardines: { c: "Attends, puis trouve la cachette et glisse-toi dedans sans prévenir les autres.", f: "Trouve une cachette assez grande pour plusieurs. Ceux qui te trouvent s'y cachent avec toi." },
  bombe: { f: "Disperse-toi. La bombe tombera sur l'un de vous." }, assassin: { f: "Disperse-toi. Ta cible secrète s'affichera au départ." },
  meteores: { f: "Reste dans la zone et guette les cercles rouges." }, drapeau: { c: "Rejoins ta base orange, puis vole le drapeau turquoise.", f: "Rejoins ta base turquoise, puis vole le drapeau orange." },
  balises: { c: "Attends, puis défends les balises et attrape les fugitifs.", f: "Active toutes les balises : reste 20 secondes à côté de chacune." },
};
const ACTES = { gel: { c: "Geler", f: "Libérer" }, sardines: { c: "Trouvé" }, bombe: { f: "Passer" }, assassin: { f: "Éliminer" }, drapeau: { c: "Toucher", f: "Toucher" } };
const mode = () => (partie?.reglages ?? reglages).mode, regle = () => M.MODES[mode()], CAMP = camp => regle().camps[camp];
const iconeCamp = camp => mode() === "drapeau" ? "drapeau-" + camp : regle().solo ? regle().icone : mode() === "sardines" && camp === "f" ? "sardines" : camp === "c" ? "chasseur" : "fugitif";
const TRAITS = {
  cible: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>', panier: '<path d="M2 4h3l2.500 11h10L20 8H6"/><circle cx="9" cy="19.500" r="1.200"/><circle cx="16.500" cy="19.500" r="1.200"/>',
  reglage: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', joueurs: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  poche: '<rect x="7" y="2" width="10" height="20" rx="2.500"/><path d="M11 18.500h2"/>', code: '<path d="M9 4 7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  zone: '<path d="M12 2v6M9 5.500 12 8.500l3-3M12 22v-6M9 18.500 12 15.500l3 3M4 12h16"/>', oeil: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  bombe: '<circle cx="10" cy="14" r="7"/><path d="m15 9 3-3M18 6q2-3 4-1"/>', signal: '<path d="M4 5h16v11h-9l-5 4v-4H4ZM8 9h8M8 12.500h5"/>', balise: '<circle cx="12" cy="7" r="2"/><path d="M12 9v12M8 21h8M7.500 11.500a6.500 6.500 0 0 1 0-9M16.500 2.500a6.500 6.500 0 0 1 0 9"/>', drapeau: '<path d="M5 22V3M5 4q7-3 14 0v10q-7-3-14 0"/>',
  lampe: '<path d="M8 3h8v4l-2 3v11h-4V10L8 7ZM8 6.500h8M12 13v2"/>',
  caisse: '<path d="M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8"/>', alerte: '<path d="M12 3 2 20h20ZM12 10v4M12 17h.01"/>',
};
const trait = (n, t = 20) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAITS[n]}</svg>`;
const TUILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const CREDIT = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

let s = null, arrets = [], situation = null, boucle = null, ecran = "accueil";
function montrer(nom) {
  ecran = nom;
  for (const id of ["accueil", "connexion", "prepa", "role", "jeu", "fin"]) $(id).hidden = id !== nom;
  if (nom !== "jeu" && nom !== "role") scrollTo(0, 0);
}
const avatar = j => Compte.avatar(j ?? { pseudo: "?" });
const joueur = id => s.joueurs.find(j => j.id === id) ?? (moi?.noms?.[id] ? { id, pseudo: moi.noms[id] } : undefined);
const nom = id => id === s.moi ? "Toi" : joueur(id)?.pseudo ?? moi?.noms?.[id] ?? "Un joueur";

/* ---------- Fenêtre du bas ---------- */
const feuille = $("feuille");
function ouvrirFeuille(titre, ...contenu) {
  const x = el("button", { type: "button", textContent: "✕", ariaLabel: "Fermer", onclick: () => feuille.close() });
  feuille.replaceChildren(el("h2", {}, titre, x), ...contenu);
  if (!feuille.open) feuille.showModal();
}
feuille.onclick = e => { if (e.target === feuille) feuille.close(); };

/* ---------- Position ---------- */
const gps = { pos: null, suivi: null, erreur: "", cap: null };
function suivreGps(quand) {
  if (gps.suivi !== null) return;
  if (!navigator.geolocation) { gps.erreur = "Ce téléphone ne donne pas sa position."; quand?.(); return; }
  const recu = p => {
    gps.autorise = true; gps.pos = { lat: p.coords.latitude, lng: p.coords.longitude, p: Math.round(p.coords.accuracy), t: Date.now() };
    gps.erreur = ""; quand?.();
  };
  // Un téléphone immobile n'envoie parfois plus rien : on redemande la position.
  gps.relance = setInterval(() => { if (!document.hidden && gps.pos && Date.now() - gps.pos.t > 12000) navigator.geolocation.getCurrentPosition(recu, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }); }, 6000);
  gps.suivi = navigator.geolocation.watchPosition(recu, e => {
    gps.erreur = e.code === 1 ? "Position refusée. Sur iPhone : Réglages, Confidentialité et sécurité, Service de localisation, puis Safari ou Longduzeub sur « Lorsque l'app est active » avec « Position exacte ». Rouvre ensuite le jeu."
      : "Position introuvable. Va dehors, loin des murs, et réessaie.";
    if (e.code === 1) arreterGps();
    quand?.();
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function arreterGps() { if (gps.suivi !== null) navigator.geolocation.clearWatch(gps.suivi); clearInterval(gps.relance); gps.suivi = null; gps.pos = null; }
let boussole = false;
async function suivreBoussole() {
  if (boussole || typeof DeviceOrientationEvent === "undefined") return;
  boussole = true;
  try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") return; } catch { return; }
  addEventListener("deviceorientation", e => { if (e.webkitCompassHeading != null) { gps.cap = e.webkitCompassHeading; tournerMoi(); } });
}
// Garde l'écran allumé (iPhone : iOS 18.4 ou plus pour une app de l'écran d'accueil).
let veille = null;
async function garderAllume() { try { if (!veille || veille.released) veille = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && ecran === "jeu") { garderAllume(); tour(); } });

/* ---------- Accueil ---------- */

function aide() {
  const o = n => `../undercover/personnages/${n}.png`, l = [["capture", "La capture", "Touche le joueur, puis entre le code à 4 chiffres affiché sur son téléphone."],
    ["pouvoirs", "Des pouvoirs", "Survivre, capturer et ouvrir les caisses rapporte des pièces, à dépenser en pouvoirs."],
    ["trophee", "La victoire", "En Cavale, les fugitifs gagnent s'il en reste au moins un à la fin du temps. Les chasseurs gagnent s'ils les attrapent tous avant."],
    ["poche", "Garde l'app ouverte", "iPhone coupe la position si l'écran se verrouille. Utilise le mode Poche pendant que tu marches."]];
  const liste = l => { const u = el("ul", { className: "etapes" }); for (const [i, t, x] of l) { const li = html("li", ic(i, 52)); li.append(el("div", {}, el("b", { textContent: t }), el("span", { textContent: x }))); u.append(li); } return u; };
  ouvrirFeuille("Comment jouer", Aides.regles([
    { image: "../commun/objets/fugitif.png", texte: "Dehors, les fugitifs se cachent pendant que les chasseurs attendent. Ensuite, la chasse commence." },
    { image: o("undercover"), texte: "Les chasseurs ne voient un fugitif que toutes les quelques minutes. Entre deux, il peut filer." },
    { image: o("fantome"), texte: "Hors de la zone, tu perds de la vie et ta position est révélée. La zone rétrécit." },
    { image: o("vengeur"), texte: "Touché ? Tu donnes ton code. S'il reste un fugitif à la fin du temps, les fugitifs gagnent." }]),
    el("h3", { textContent: "En détail" }), liste(l), el("h3", { textContent: "Les modes de jeu" }), liste(Object.values(M.MODES).map(m => [m.icone, m.nom, m.texte])),
    el("p", { textContent: "Un souci ? Dans « La partie », touche « J'ai un problème » : tout le monde s'arrête et voit où tu es. En cas d'urgence, appelle le 112." }),
    el("p", { textContent: "Regarde autour de toi avant ton écran : ne traverse pas une route sans regarder, et n'entre jamais chez quelqu'un." }));
}
const CODE = "longduzeub.salon";
const reglagesDe = m => ({ ...M.REGLAGES, ...conseils(m), ...lire(cleMode(m), {}), mode: m, zone: null });
function accueillir() { Sons.salon(null); Sons.silence(false); Sons.musique("fugitif"); montrer("accueil"); }
// Même écran que les autres jeux : créer une partie ou entrer le code de l'hôte.
function ouvrirConnexion(message = "") {
  montrer("connexion"); $("mot").textContent = message;
  $("blocpseudo").hidden = !!Compte.moi().pseudo;
  const v = lire(CODE, {}), reprise = !!(v.code && v.jeu === "fugitif" && Date.now() - v.t < 12 * 3600e3); // une partie en cours peut être reprise
  $("reprendre").hidden = !reprise; $("creer").classList.toggle("fort", !reprise);
  $("reprendre").textContent = `Reprendre la partie ${v.code ?? ""}`; $("reprendre").onclick = () => connecter(() => Salon.rejoindre(v.code, "fugitif", 16));
}
let guet = null; // arrivé pendant une partie : on entre à la suivante
async function connecter(f) {
  const mot = $("mot"), b = document.querySelectorAll("#connexion .btn");
  if (!Compte.moi().pseudo) {
    const pseudo = $("pseudo").value.trim();
    if (!pseudo) { mot.textContent = "Choisis d'abord ton pseudo."; $("pseudo").focus(); return; }
    Promise.resolve(Compte.modifier({ pseudo })).catch(() => {});
  }
  guet?.(); mot.textContent = "Connexion…"; b.forEach(x => { x.disabled = true; });
  try { entrer(await f()); } catch (e) { console.warn(e); mot.textContent = Salon.phrase(e); if (e.attend) guet = Salon.guetter(e.attend, "fugitif", () => { if (ecran === "connexion") connecter(() => Salon.rejoindre(e.attend, "fugitif", 16)); }); }
  b.forEach(x => { x.disabled = false; });
}
$("retouraccueil").onclick = accueillir;
$("rejoindre").onsubmit = e => { e.preventDefault(); if (!$("code").value.trim()) { $("mot").textContent = "Entre le code donné par l'hôte."; $("code").focus(); return; } connecter(() => Salon.rejoindre($("code").value, "fugitif", 16)); };
$("creer").onclick = () => connecter(() => Salon.creer("fugitif"));
function optionsAccueil() { if (!s) reglages = reglagesDe(lire(MES_REGLAGES, {}).mode ?? "cavale"); ouvrirOptions(); }
$("accueil").lastElementChild.replaceWith(Accueil.creer({ teinte: "#b5451f", photo: "../commun/photos/fugitif.jpg", film: { src: "../commun/scenes/fugitif-police", bruits: [[.1, "sirene"], [.4, "pop"], [.6, "glisse"], [1.48, "ressort"]] }, nom: "Fugitif", phrase: "Un cache-cache grandeur nature, dehors, sur une vraie carte.", detail: "De 2 à 16 joueurs",
  boutons: [{ icone: "chacun", texte: "Un téléphone chacun", detail: "Dehors, avec tes amis", action: () => ouvrirConnexion(), fort: true }, { icone: "robot", texte: "Essayer avec des bots", detail: "Seul, rien n'est compté", action: () => entrer(salonEntrainement()) }],
  liens: [{ texte: "Comment jouer", action: aide }, { texte: "Options", action: optionsAccueil }] }));

/* ---------- Entrée dans un salon ---------- */
function entrer(salon) {
  s = salon; arrets.forEach(f => f()); arrets = [];
  const avant = lire(s.entrainement ? MES_ESSAIS : MES_REGLAGES, {}).mode;
  reglages = reglagesDe(M.MODES[avant] ? avant : "cavale");
  camps = {};
  arrets.push(s.ecouter("etat", surEtat), s.ecouter("joueurs", () => { if (ecran === "prepa") dessinerPrepa(); }), s.ecouter("hote", () => { if (ecran === "prepa") dessinerPrepa(); }),
    s.ecouter("phase", p => { if (p !== "attente") return; if (ecran === "prepa") maFichePrepa(); else surEtat({}); }), // le salon vide les fiches quand on rejoue
    s.ecouter("fin", raison => { if (!raison) return; sortir(); ouvrirConnexion(); ouvrirFeuille("Partie quittée", el("p", { textContent: raison === "exclu" ? "L'hôte t'a retiré de la partie." : raison === "perdu" ? "La connexion est perdue. Touche « Reprendre la partie » pour y retourner." : "L'hôte a fermé la partie." })); }));
}
function sortir() {
  clearInterval(boucle); boucle = null; arrets.forEach(f => f()); arrets = [];
  arreterGps(); veille?.release?.().catch(() => {}); veille = null;
  const ancien = s; s = null; partie = null; situation = null;
  try { ancien?.quitter(); } catch {}
  poche(false); Film.fermer(); Aides.pause(); $("secours").hidden = $("blanc").hidden = true; if (dessin) tracer(false); feuille.close(); accueillir();
}
function surEtat(e) {
  if (e?.debut && e.reglages) { if (partie?.debut !== e.debut) commencer(e); }
  else if (ecran !== "prepa") { Film.fermer(); Aides.pause(); partie = null; clearInterval(boucle); boucle = null; preparer(); }
  else dessinerPrepa();
}
function lire(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } }
function garder(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} }

/* ---------- Préparation ---------- */
const MES_REGLAGES = "longduzeub.fugitif.reglages", MES_ESSAIS = "longduzeub.fugitif.essai";
// Chaque mode garde ses propres réglages. Contre des robots, tout est plus court.
const cleMode = m => (s?.entrainement ? MES_ESSAIS : MES_REGLAGES) + "." + m;
const conseils = m => { const c = { ...M.MODES[m].conseil, ...(s?.entrainement ? { duree: 6, cache: .5, ping: m === "cavale" ? 1 : .5, meche: 1, impacts: .5, drapeaux: 1, balises: 3 } : {}) }; return { ...c, ...(c.duree ? M.caler(c.duree) : {}) }; };
let reglages, camps = {}, mini, cercle, centree = false, envoiPrepa;
const RAYONS = v => Math.round(80 * Math.pow(3000 / 80, v / 100) / 10) * 10;
// Tous les temps sont en minutes.
const temps = v => v < 1 || v % 1 ? (v < 1 ? `${Math.round(v * 60)} s` : `${Math.floor(v)} min ${DOUBLE(Math.round(v % 1 * 60))}`) : `${v} min`;
const MINUTES = [.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60];
const OPTIONS = {
  partie: ["La partie", [["duree", "Durée de la partie", [3, 5, 6, 10, 15, 20, 25, 30, 40, 45, 60, 75, 90, 120], temps], ["cache", r => M.MODES[r.mode].solo || M.MODES[r.mode].moitie ? "Temps pour se placer" : "Temps pour se cacher", MINUTES.slice(0, 14), temps],
    ["meche", "La bombe explose après", MINUTES.slice(0, 14), temps, r => r.mode === "bombe"], ["impacts", "Des météorites toutes les", [.5, .75, 1, 1.5, 2, 3, 5], temps, r => r.mode === "meteores"], ["drapeaux", "Drapeaux pour gagner", [1, 2, 3, 4, 5, 7, 10], v => v, r => r.mode === "drapeau"], ["balises", "Nombre de balises", [2, 3, 4, 5, 6, 8], v => v, r => r.mode === "balises"],
    ["ping", "Positions révélées toutes les", MINUTES.slice(0, 14), temps, r => r.mode !== "meteores"], ["dehors", "Survie hors de la zone", [.25, .5, .75, 1, 1.5, 2, 3, 5], temps],
    ["chasseurs", "Nombre de chasseurs", [1, 2, 3, 4, 5, 6, 7, 8], v => v, r => r.equipes === "hasard" && ["cavale", "contagion", "gel"].includes(r.mode) && !s?.entrainement]]],
  carte: ["Sur la carte", [["nuit", "Partie de nuit", null, r => r.nuit ? "Zone de 400 m au plus, carte sombre et bouton lampe." : "Zone plus petite, carte sombre et bouton lampe."],
    ["voir", r => r.mode === "sardines" ? "Les joueurs cachés voient les chercheurs" : "Les fugitifs voient les chasseurs", null, r => r.voir ? "En points, mis à jour en même temps que les révélations." : "Non, ils ne voient pas les autres venir.", r => !M.MODES[r.mode].solo && !M.MODES[r.mode].moitie],
    ["noms", "Afficher les noms", null, r => r.noms ? "Chaque point porte le nom du joueur." : "Tous les points sont anonymes.", r => !["assassin", "meteores"].includes(r.mode)]]],
  zone: ["La zone rétrécit", [["etapes", "Nombre de fois", [1, 2, 3, 4, 5, 6, 8], v => v], ["attente", "Première fois après", MINUTES, temps],
    ["vitesse", "Durée du rétrécissement", MINUTES.slice(0, 14), temps], ["pause", "Pause entre deux", MINUTES, temps, r => r.etapes > 1], ["finale", "Taille finale", [5, 10, 15, 20, 30, 40, 50, 60, 75], v => `${v} %`]], "retrecit"],
  pouvoirs: ["Pouvoirs", [["effets", "Durée des effets", [.25, .5, .75, 1, 1.5, 2, 3], temps]], "pouvoirs"],
  largages: ["Largages de caisses", [["premier", "Premier largage après", MINUTES, temps], ["intervalle", "Puis un largage toutes les", MINUTES, temps],
    ["nombre", "Caisses par largage", [1, 2, 3, 4, 5], v => v], ["vie", "Une caisse reste", MINUTES, temps]], "largages"],
};
const resume = g => { const m = M.MODES[g.mode], camps = !m.solo && !m.moitie; return [m.nom, `Partie ${temps(g.duree)}`, `${camps ? "Cachette" : "Départ"} ${temps(g.cache)}`, ...(g.mode === "bombe" ? [`Explosion ${temps(g.meche)}`] : []), ...(g.mode === "meteores" ? [`Météorites ${temps(g.impacts)}`] : [`Révélations ${temps(g.ping)}`]),
  ...(g.nuit ? ["De nuit"] : []), ...(m.moitie ? [`Drapeaux ${g.drapeaux}`] : m.fixe ? [`Balises ${g.balises}`] : [g.retrecit ? `Zone ×${g.etapes}` : "Zone fixe"]), ...(camps ? [g.voir ? `${m.camps.c}s visibles` : `${m.camps.c}s invisibles`] : []), ...(["assassin", "meteores"].includes(g.mode) ? [] : [g.noms ? "Noms affichés" : "Points anonymes"]),
  g.pouvoirs ? "Pouvoirs" : "Sans pouvoirs", ...(g.pouvoirs && g.largages ? [`Largages ${temps(g.intervalle)}`] : [])].map(t => el("span", { textContent: t })); };
function ouvrirOptions() {
  ouvrirFeuille("Options de la partie", el("div", { id: "options" }), el("button", { type: "button", className: "gros fort", textContent: "C'est bon", onclick: () => feuille.close() }));
  feuille.scrollTop = 0; dessinerOptions();
}
function dessinerOptions() {
  if (!$("options")) return;
  const g = reglages, blocs = [], bascule = (cle, texte, detail) => el("label", {}, el("span", {}, texte, detail ? el("small", { textContent: detail }) : ""), el("input", { type: "checkbox", checked: g[cle], onchange: e => changer({ [cle]: e.target.checked }) }));
  for (const [id, [titre, lignes, interrupteur]] of Object.entries(OPTIONS)) {
    if (id === "largages" && !g.pouvoirs || id === "zone" && (M.MODES[g.mode].moitie || M.MODES[g.mode].fixe) || id === "carte" && !lignes.some(l => !l[4] || l[4](g))) continue;
    const d = el("section", {}, interrupteur ? bascule(interrupteur, titre) : el("h3", { textContent: titre }));
    if (!interrupteur || g[interrupteur]) for (const [cle, titreLigne, valeurs, dit, montrerSi] of lignes) {
      if (montrerSi && !montrerSi(g)) continue;
      const texte = typeof titreLigne === "function" ? titreLigne(g) : titreLigne;
      if (!valeurs) { d.append(bascule(cle, texte, dit(g))); continue; }
      const avant = valeurs.filter(v => v < g[cle]).pop(), apres = valeurs.find(v => v > g[cle]);
      const b = (t, v) => el("button", { type: "button", textContent: t, ariaLabel: `${texte} ${t}`, disabled: v === undefined, onclick: () => changer({ [cle]: v }) });
      d.append(el("div", {}, texte, el("span", { className: "pas" }, b("−", avant), el("b", { textContent: dit(g[cle]) }), b("+", apres))));
    }
    const trop = id === "zone" && g.retrecit && M.finZone(g) > g.duree, loin = id === "largages" && g.largages && g.premier >= g.duree;
    if (trop || loin) d.append(el("p", { className: "note", textContent: trop ? `Il faut ${temps(M.finZone(g))} pour tout rétrécir, mais la partie dure ${temps(g.duree)}. La fin du rétrécissement sera coupée.` : "Le premier largage tombe après la fin de la partie." }));
    if (id === "partie") d.append(el("button", { type: "button", className: "adapter", textContent: `Adapter la zone et les largages à ${temps(g.duree)}`, onclick: () => changer(M.caler(g.duree)) }));
    blocs.push(d);
  }
  $("options").replaceChildren(...blocs);
}
// Des réglages tout faits, calculés à partir des temps conseillés pour chaque mode.
function formules(m) {
  const base = { duree: 30, cache: 5, ping: 3, ...conseils(m) }, pres = (l, v) => l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a), DUREES = OPTIONS.partie[1][0][2], COURTS = MINUTES.slice(0, 14);
  return [["Rapide", .5, .6, .7], ["Normale", 1, 1, 1], ["Longue", 2, 1.5, 1.5]].map(([nom, d, c, p]) => {
    const duree = pres(DUREES, base.duree * d), v = { duree, cache: pres(COURTS, base.cache * c), ping: pres(COURTS, base.ping * p), ...M.caler(duree) };
    return { nom, detail: temps(duree), valeurs: v };
  });
}
/* Le terrain : la zone, et des zones interdites dessinées au doigt. On peut le garder pour une autre fois. */
const TERRAINS = "longduzeub.fugitif.terrains", MAX_INTERDITS = 8;
let interdits = [], dessin = null, polys = [];
const ROUGE = { color: "#ff5a5a", weight: 2.5, fillColor: "#ff3b3b", fillOpacity: .32 };
function dessinerTerrain() {
  polys.forEach(p => p.remove()); polys = mini ? interdits.map(l => L.polygon(l, { ...ROUGE, interactive: false }).addTo(mini)) : [];
  $("dessiner").textContent = dessin ? "Entoure l'endroit avec ton doigt" : "Dessiner une zone interdite"; $("dessiner").setAttribute("aria-pressed", !!dessin); $("dessiner").disabled = !dessin && interdits.length >= MAX_INTERDITS;
  $("effacer").hidden = !interdits.length; $("effacer").textContent = "Effacer la dernière"; $("choixcarte").classList.toggle("trace", !!dessin);
  const l = lire(TERRAINS, []);
  $("terrains").replaceChildren(...l.map((t, i) => el("button", { type: "button", textContent: t.nom, onclick: () => ouvrirFeuille(t.nom, el("p", { textContent: `Zone de ${metres(t.r)}${t.interdits.length ? `, ${t.interdits.length} zone${t.interdits.length > 1 ? "s" : ""} interdite${t.interdits.length > 1 ? "s" : ""}` : ""}.` }),
    el("button", { type: "button", className: "gros fort", textContent: "Jouer ici", onclick: () => { feuille.close(); chargerTerrain(t); } }), el("button", { type: "button", className: "gros", textContent: "Supprimer ce terrain", onclick: () => { garder(TERRAINS, l.filter((_, k) => k !== i)); feuille.close(); dessinerTerrain(); } })) })),
    ...(l.length < 12 ? [el("button", { type: "button", textContent: "Garder ce terrain", onclick: garderTerrain })] : []));
}
function chargerTerrain(t) { interdits = t.interdits ?? []; centree = true; $("rayon").value = curseurDe(t.r); mini.setView(t, mini.getZoom()); cadrer(); dessinerTerrain(); }
function garderTerrain() {
  const i = el("input", { className: "champ", maxLength: 24, autocomplete: "off", placeholder: "Le parc", ariaLabel: "Nom du terrain" }), c = mini.getCenter();
  const f = el("form", { onsubmit: e => { e.preventDefault(); const n = i.value.trim(); if (!n) return i.focus(); garder(TERRAINS, [...lire(TERRAINS, []), { nom: n, lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), r: rayon(), interdits }]); feuille.close(); dessinerTerrain(); } }, i, el("button", { className: "gros fort", textContent: "Garder" }));
  ouvrirFeuille("Nom du terrain", el("p", { textContent: "La zone et les zones interdites restent sur ce téléphone." }), f); i.focus();
}
function tracer(oui) {
  dessin = oui ? [] : null; if (mini) mini.dragging[oui ? "disable" : "enable"](); dessinerTerrain();
}
function doigt(e) {
  if (!dessin) return; e.preventDefault(); e.stopPropagation(); const zone = $("minicarte");
  if (e.type === "pointerdown") { dessin = []; dessin.trait = L.polyline([], { ...ROUGE, interactive: false }).addTo(mini); try { zone.setPointerCapture(e.pointerId); } catch {} }
  if (!dessin.trait) return;
  const b = zone.getBoundingClientRect(), p = mini.containerPointToLatLng([e.clientX - b.left, e.clientY - b.top]); dessin.push([+p.lat.toFixed(5), +p.lng.toFixed(5)]); dessin.trait.setLatLngs(dessin);
  if (e.type !== "pointerup" && e.type !== "pointercancel") return;
  dessin.trait.remove(); const demi = Math.floor(dessin.length / 2), ecart = Math.max(3, rayon() / 90);
  // Le trait est coupé en deux pour simplifier une boucle fermée.
  let l = dessin.length > 5 ? [...M.simplifier(dessin.slice(0, demi + 1), ecart), ...M.simplifier(dessin.slice(demi), ecart).slice(1)] : []; if (l.length > 30) l = l.filter((_, i) => i % Math.ceil(l.length / 30) === 0);
  const large = l.length > 2 && Math.max(...l.map(a => M.distance({ lat: a[0], lng: a[1] }, { lat: l[0][0], lng: l[0][1] })));
  if (large > 8) interdits = [...interdits, l]; tracer(false);
}
$("dessiner").onclick = () => tracer(!dessin);
$("effacer").onclick = () => { interdits = interdits.slice(0, -1); dessinerTerrain(); };
for (const n of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) $("minicarte").addEventListener(n, doigt, { capture: true });

const maFichePrepa = () => s.maFiche({ j: [], camp: "", gps: !!gps.pos });
function preparer() {
  montrer("prepa"); Sons.silence(false); Sons.musique("fugitif");
  if (s.entrainement) $("gps").hidden = $("gpsnote").hidden = true; else { $("gps").hidden = $("gpsnote").hidden = false; if (gps.autorise) suivreGps(etatGps); etatGps(); }
  $("salon").hidden = !!s.entrainement; $("lecode").textContent = s.code; $("inviter").replaceChildren(...(s.entrainement ? [] : [Salon.boutonsInviter(s.code, "Fugitif")])); $("lancer").disabled = false;
  maFichePrepa();
  if (s.estHote) changer({}); else dessinerPrepa();
}
function etatGps() {
  const ok = !!gps.pos;
  $("gps").hidden = ok;
  $("gpsnote").textContent = gps.erreur || (ok ? `Position trouvée, précise à ${metres(gps.pos.p)}. Elle ne sert que pendant la partie.` : gps.suivi !== null ? "Recherche de ta position…" : "Le jeu a besoin de ta position pendant la partie.");
  if (ok && s && ecran === "prepa") {
    if (!joueur(s.moi)?.data?.gps) s.maFiche({ gps: true });
    if (mini && !centree) { centree = true; mini.setView(gps.pos, mini.getZoom()); cadrer(); }
  }
}
$("gps").onclick = () => { suivreBoussole(); suivreGps(etatGps); etatGps(); };
$("quitterprepa").onclick = () => { const seul = s?.entrainement; sortir(); if (!seul) ouvrirConnexion(); };
$("modifier").onclick = () => ouvrirOptions();
$("autrejeu").onclick = () => Salon.choisirJeu(s);
function creerMini() {
  mini = L.map("minicarte", { zoomControl: false, zoomSnap: .25 }).setView(gps.pos ?? [48.8556, 2.2986], 15);
  mini.attributionControl.setPrefix(false);
  L.tileLayer(TUILES, { maxZoom: 19, attribution: CREDIT }).addTo(mini);
  centree = !!gps.pos;
  cercle = L.circle(mini.getCenter(), { radius: 300, color: "#ff8145", weight: 2, fillColor: "#ff8145", fillOpacity: .13, interactive: false }).addTo(mini);
  mini.on("move", () => cercle.setLatLng(mini.getCenter()));
  cadrer(); dessinerTerrain();
}
const NUIT = 400, rayon = () => Math.min(RAYONS(+$("rayon").value), reglages.nuit ? NUIT : Infinity);
const curseurDe = r => Math.max(0, Math.min(100, 100 * Math.log(r / 80) / Math.log(3000 / 80)));
function cadrer() { cercle.setRadius(rayon()).setLatLng(mini.getCenter()); mini.fitBounds(mini.getCenter().toBounds(rayon() * 2.15), { animate: false }); cercle.setLatLng(mini.getCenter()); $("rayontxt").textContent = metres(rayon()) + (reglages.nuit && rayon() === NUIT ? ", le plus grand de nuit" : ""); }
$("rayon").oninput = () => mini && cadrer();
$("recentrer").onclick = () => { if (gps.pos) { mini.setView(gps.pos); cadrer(); } else { centree = false; suivreGps(etatGps); } };

function dessinerPrepa() {
  const hote = s.estHote, etat = s.etat ?? {}, choix = hote ? reglages.equipes : etat.equipesMode;
  $("hote").hidden = $("lancer").hidden = !hote;
  $("montrajet").hidden = !!s.entrainement; $("montrajet").querySelector("input").checked = lire(TRAJET, true);
  $("autrejeu").hidden = !!s.entrainement; $("autrejeu").textContent = hote ? "Changer de jeu" : "Proposer un jeu";
  const M1 = M.MODES[hote ? reglages.mode : etat.reglages?.mode ?? "cavale"];
  $("segequipes").hidden = !hote || !!M1.solo;
  $("resume").replaceChildren(...(hote ? resume(reglages) : etat.reglages ? resume({ ...M.REGLAGES, ...etat.reglages }) : [el("span", { textContent: "L'hôte prépare la partie" })])); $("modifier").hidden = !hote;
  if (hote) {
    if (!mini) creerMini(); else mini.invalidateSize();
    $("modes").replaceChildren(...Object.entries(M.MODES).map(([id, m]) => {
      const b = html("button", ic(m.icone, 40)); b.append(m.nom);
      b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", reglages.mode === id); b.onclick = () => { if (id !== reglages.mode) changer({ ...reglagesDe(id), equipes: reglages.equipes }); }; return b;
    }));
    $("modetexte").textContent = M.MODES[reglages.mode].texte;
    $("formules").replaceChildren(Aides.formules(formules(reglages.mode), reglages, v => changer(v)));
    dessinerOptions();
    // Contre des robots, on choisit son camp ; entre amis, la façon de faire les équipes.
    const choixSeg = s.entrainement ? [["f", M1.camps.f], ["c", M1.camps.c]] : [["hasard", "Équipes au hasard"], ["choix", "Au choix"]];
    $("segequipes").replaceChildren(...choixSeg.map(([v, texte]) => { const b = el("button", { type: "button", textContent: texte, onclick: () => { if (s.entrainement) { s.camp = v; dessinerPrepa(); } else changer({ equipes: v }); } }); b.setAttribute("aria-pressed", v === (s.entrainement ? s.camp : reglages.equipes)); return b; }));
  }
  $("equipesnote").textContent = M1.solo ? "Chacun joue pour soi." + (s.entrainement ? " Les autres sont des robots." : "") : s.entrainement ? "Choisis ton camp. Les autres joueurs sont des robots." : choix === "choix" ? (hote ? "Chacun choisit son camp. Tu peux aussi changer celui des autres." : "Choisis ton camp.")
    : choix === "hasard" ? "Les camps sont tirés au sort au lancement." : "Attends que l'hôte lance la partie.";
  $("inscrits").replaceChildren(...s.joueurs.map(j => {
    const li = el("li", {}, avatar(j), el("span", { className: "nom", textContent: j.pseudo + (j.id === s.moi ? " (toi)" : "") }, el("small", { textContent: s.entrainement ? "" : j.data?.gps ? "Position activée" : "Position pas encore activée" })));
    if (choix === "choix" && !s.entrainement && !M1.solo) {
      const c = campDe(j.id, etat), peut = hote || j.id === s.moi;
      li.append(el("span", { className: "choixcamp" }, ...["f", "c"].map(k => { const b = html("button", ic(M1.moitie ? "drapeau-" + k : k === "f" ? "fugitif" : "chasseur", 32), k); b.type = "button"; b.disabled = !peut; b.ariaLabel = `${j.pseudo} : ${M1.camps[k]}`; b.setAttribute("aria-pressed", c === k); b.onclick = () => { if (hote) { camps[j.id] = k; if (j.id === s.moi) s.maFiche({ camp: k }); changer({}); } else s.maFiche({ camp: k }); }; return b; })));
    }
    return li;
  }));
}
const campDe = (id, etat) => (s.estHote ? camps[id] : etat.camps?.[id]) || joueur(id)?.data?.camp || "";
const TRAJET = "longduzeub.fugitif.trajet";
$("montrajet").querySelector("input").onchange = e => garder(TRAJET, e.target.checked);
function changer(champs) {
  Object.assign(reglages, champs); if ("nuit" in champs && mini) cadrer(); $("blocage").textContent = "";
  const { zone, interdits: _, ...g } = reglages; garder(s?.entrainement ? MES_ESSAIS : MES_REGLAGES, g); garder(cleMode(g.mode), g);
  dessinerOptions(); if (!s) return;
  dessinerPrepa(); clearTimeout(envoiPrepa);
  if (!s.entrainement) envoiPrepa = setTimeout(() => { if (s?.estHote && ecran === "prepa") s.ecrire({ equipesMode: reglages.equipes, camps, reglages: g }); }, 900);
}
$("lancer").onclick = async () => {
  const ids = s.joueurs.map(j => j.id), non = t => { $("blocage").textContent = t; };
  let equipes;
  const m = M.MODES[reglages.mode];
  if (s.entrainement) equipes = s.equipesEssai(reglages.mode);
  else {
    if (ids.length < m.min) return non(`Il faut au moins ${m.min} joueurs pour ce mode.`);
    if (m.solo || reglages.equipes === "hasard") equipes = M.equipes(ids, reglages.mode, reglages.chasseurs);
    else {
      equipes = Object.fromEntries(ids.map(id => [id, campDe(id, {})]));
      const sans = ids.filter(id => !equipes[id]), nb = c => ids.filter(id => equipes[id] === c).length;
      if (sans.length) return non(`Pas encore de camp : ${sans.map(id => joueur(id).pseudo).join(", ")}.`);
      if (!nb("c") || !nb("f")) return non("Il faut au moins un joueur dans chaque camp.");
      if (m.un && nb(m.un) > 1) return non(`Dans ce mode, il faut un seul joueur dans le camp « ${m.camps[m.un]} ».`);
    }
    const sansGps = s.joueurs.filter(j => !j.data?.gps);
    if (sansGps.length && $("lancer").dataset.sur !== "1") { $("lancer").dataset.sur = "1"; return non(`Position pas activée : ${sansGps.map(j => j.pseudo).join(", ")}. Appuie encore pour lancer quand même.`); }
  }
  $("lancer").dataset.sur = "";
  clearTimeout(envoiPrepa);
  if (dessin) tracer(false); const c = mini.getCenter();
  $("lancer").disabled = true;
  try { await s.lancer?.(); } catch (e) { $("lancer").disabled = false; return non(Salon.phrase(e)); }
  s.ecrire({ debut: s.maintenant() + 7000, graine: crypto.getRandomValues(new Uint32Array(1))[0], hote: s.moi, equipes,
    reglages: { ...reglages, ...(m.moitie || m.fixe ? { retrecit: false } : {}), interdits, zone: { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), r: rayon() } } });
};

/* ---------- La partie ---------- */
let chutes = [], camps2 = null; // météorites et bases de la partie en cours
let partie = null, moi = null, carte, calques = {}, marques = {}, suivi = true, but = null, vise = null;
const CLE = "longduzeub.fugitif.partie";
// Tous les événements reçus sont gardés ici : la fiche d'un joueur disparaît quand il quitte le salon.
function journal() {
  for (const j of s.joueurs) { if (partie?.equipes[j.id]) moi.noms[j.id] = j.pseudo; for (const v of j.data?.j ?? []) if (v.t >= partie.debut - 5000) moi.connus[v.id] ??= { ...v, de: j.id }; }
  arretsJeu = M.pauses(Object.values(moi.connus)); heureJeu = M.horloge(arretsJeu);
  return Object.values(moi.connus).map(v => ({ ...v, t: heureJeu(v.t) }));
}
// L'heure du jeu : elle s'arrête pendant les pauses. Tout le jeu la suit, sauf le journal, écrit à l'heure réelle.
let arretsJeu = [], heureJeu = t => t;
const maintenant = () => heureJeu(s.maintenant()), enPause = () => arretsJeu.at(-1)?.b === Infinity ? arretsJeu.at(-1) : null;
const mien = () => situation?.joueurs[s.moi];
const enregistrer = () => garder(CLE, { ...moi, vus: [...moi.vus].slice(-150) });
function emettre(type, donnees = {}) {
  const v = { id: s.moi.slice(0, 6) + Math.random().toString(36).slice(2, 8), type, t: s.maintenant(), donnees };
  moi.connus[v.id] = { ...v, de: s.moi }; publierFiche();
  return v;
}
// Les vieux signaux s'effacent de ma fiche, pour qu'elle reste légère.
function signaler(m) {
  const p = gps.pos; if (!p || !mien()?.actif) return message("coeur", "Ta position n'est pas trouvée", true);
  if (s.maintenant() - (moi.signal ?? 0) < 8000) return message("poche", "Attends quelques secondes");
  moi.signal = s.maintenant(); for (const [id, v] of Object.entries(moi.connus)) if (v.de === s.moi && v.type === "signal" && maintenant() - heureJeu(v.t) > M.SIGNAL + 30000) delete moi.connus[id];
  emettre("signal", { m, lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5) }); tour();
}
const allies = () => Object.values(situation?.joueurs ?? {}).filter(k => k.id !== s.moi && k.actif && k.camp === mien()?.camp);
function choisirSignal() {
  const l = M.SIGNAUX[mien().camp].map((t, i) => [t, i]).filter(([, i]) => mien().camp !== "f" || i !== 3 || ["gel", "balises", "drapeau"].includes(mode()));
  ouvrirFeuille("Prévenir ton équipe", el("p", { textContent: `Seul${allies().length > 1 ? "s" : ""} ${allies().map(k => nom(k.id)).join(", ")} ${allies().length > 1 ? "voient" : "voit"} ce message, posé là où tu es.` }), el("div", { className: "liste-choix" }, ...l.map(([t, i]) => el("button", { type: "button", onclick: () => { feuille.close(); signaler(i); } }, el("b", { textContent: t })))));
}
function publierFiche() {
  Promise.resolve(s.maFiche({ j: Object.values(moi.connus).filter(v => v.de === s.moi).map(({ de, ...v }) => v) })).catch(() => {});
}
function commencer(e) {
  e.reglages = { ...M.REGLAGES, ...e.reglages };
  partie = e; clearTimeout(envoiPrepa); feuille.close();
  const garde = lire(CLE, null), id = s.code + e.debut;
  arretsJeu = []; heureJeu = t => t;
  moi = garde?.id === id ? { ...garde, vus: new Set(garde.vus) } : { id, pts: s.entrainement ? 80 : 0, pv: 100, m: 0, sac: {}, vus: new Set(), envoi: 0, demandes: {}, connus: {}, noms: {}, fini: false };
  moi.trace ??= []; pauseVue = ""; journal(); // l'horloge d'abord : la partie est peut-être en pause
  moi.dehors = 0; moi.interdit = false; moi.dernier = null; moi.dernierEnvoi = 0; moi.dit = {}; moi.arrivee = maintenant();
  chutes = M.meteores(e); camps2 = e.reglages.mode === "drapeau" ? M.bases(e) : null;
  situation = M.situation(e, journal(), maintenant()); s.suivrePositions?.();
  // Après une coupure, renvoyer ce qui n'était pas parti.
  if (Object.values(moi.connus).some(v => v.de === s.moi && !joueur(s.moi)?.data?.j?.some(w => w.id === v.id))) publierFiche();
  if (s.entrainement) { gps.pos = { lat: e.reglages.zone.lat, lng: e.reglages.zone.lng, p: 5, t: Date.now() }; but = null; s.ici = () => gps.pos; }
  else suivreGps(() => { if (ecran === "jeu") dessinerMoi(); });
  garderAllume();
  const t = maintenant();
  if (t < e.debut) annoncerRole(e.equipes[s.moi]); else ouvrirJeu();
  clearInterval(boucle); boucle = setInterval(tour, 1000);
}
function annoncerRole(camp) {
  const r = $("role"); r.style.setProperty("--lueur", camp === "c" ? "#8a3a1a" : camp === "f" ? "#0d5a60" : "#4a3a34");
  const texte = (ROLES[mode()] ?? ROLES)[camp];
  r.innerHTML = `${ic(camp ? iconeCamp(camp) : "equipe", 190)}<small>${!camp ? "" : regle().moitie ? "Ton équipe" : regle().solo ? "Mode" : "Tu es"}</small><h1>${!camp ? "Spectateur" : regle().solo ? regle().nom : CAMP(camp)}</h1><p>${texte ?? "La partie a été lancée sans toi. Tu joueras la prochaine."}</p><b></b>`;
  montrer("role"); ambiance(); if (s.entrainement || camp === "c") Sons.jouer("nouvelle");
}
function ouvrirJeu() {
  montrer("jeu"); ambiance();
  if (!carte) {
    carte = L.map("carte", { zoomControl: false, zoomSnap: .25 }); carte.attributionControl.setPrefix(false);
    L.tileLayer(TUILES, { maxZoom: 19, attribution: CREDIT }).addTo(carte);
    calques.hors = L.polygon([], { stroke: false, fillColor: "#000", fillOpacity: .28, interactive: false }).addTo(carte);
    calques.zone = L.circle([0, 0], { radius: 1, color: "#ff8145", weight: 2.5, fillColor: "#ff8145", fillOpacity: .13, interactive: false }).addTo(carte);
    calques.suite = L.circle([0, 0], { radius: 1, color: "#ffc42e", weight: 2.5, fillColor: "#ffc42e", fillOpacity: .07, interactive: false });
    calques.vise = L.circle([0, 0], { radius: 1, color: "#d63cec", weight: 3, fillColor: "#d63cec", fillOpacity: .2, interactive: false });
    calques.interdits = L.layerGroup().addTo(carte);
    calques.retour = L.polyline([], { color: "#fff", weight: 4, dashArray: "2 10", interactive: false }).addTo(carte);
    carte.on("dragstart", () => { suivi = false; });
    carte.on("click", e => {
      const p = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (vise) return viserPoint(p);
      if (s?.entrainement && partie && !moi.fini) but = p;
    });
  }
  for (const m of Object.values(marques)) m.remove();
  marques = {}; suivi = true;
  calques.interdits.clearLayers(); for (const l of partie.reglages.interdits ?? []) L.polygon(l, { ...ROUGE, interactive: false }).addTo(calques.interdits);
  $("jeu").classList.toggle("nuit", !!partie.reglages.nuit); $("lampe").hidden = !partie.reglages.nuit;
  if (!moi.dit.astuce) { moi.dit.astuce = 1; Aides.astuce("fugitif.poche", "Avant de marcher, touche le petit téléphone en bas à gauche : l'écran devient noir, mais le jeu continue."); }
  carte.invalidateSize(); carte.fitBounds(L.latLng(partie.reglages.zone).toBounds(partie.reglages.zone.r * 2.1), { animate: false });
  tour();
}
$("centrer").onclick = () => { suivi = true; if (gps.pos) carte.setView(gps.pos, Math.max(16, carte.getZoom())); };

// Un fugitif caché ne doit jamais être trahi par son téléphone : pendant la partie, seuls les chasseurs et les joueurs sortis entendent quelque chose.
function ambiance() {
  const camp = partie?.equipes?.[s?.moi], discret = !!s && !s.entrainement && (camp === "f" || regle().solo || regle().moitie) && !!mien()?.actif;
  Sons.musique(null); Sons.silence(discret);
}
const BRUITS = { capture: "cloche", gel: "cloche", caisse: "bonus", meteore: "explosion", bombe: "alerte", piece: "piece", drapeau: "nouvelle", assassin: "nouvelle" };
// En mode Poche, l'écran est noir : on choisit d'entendre ou non les alertes. Au départ, le téléphone d'un joueur qui se cache reste muet.
const SONS_POCHE = "longduzeub.fugitif.poche", VOLUMES = { coupes: 0, discrets: .22, forts: 1 };
const discret = () => { const camp = partie?.equipes?.[s?.moi]; return camp === "f" || regle().solo || regle().moitie; };
const sonsPoche = () => lire(SONS_POCHE, {})[discret() ? "cache" : "chasse"] ?? (discret() ? "coupes" : "forts");
function alerter(bruit, texte) {
  if ($("noir").hidden) return false; const v = VOLUMES[sonsPoche()], n = $("noiralerte");
  n.textContent = texte; n.classList.remove("vu"); n.offsetWidth; n.classList.add("vu"); $("noir").classList.remove("eclair"); $("noir").offsetWidth; $("noir").classList.add("eclair");
  if (v) Sons.jouer(bruit, { volume: v, force: true }); return true;
}
function message(icone, texte, alerte, bruit) {
  ambiance(); bruit ??= BRUITS[icone] ?? (alerte ? "alerte" : "nouvelle"); if (!alerter(bruit, texte)) Sons.jouer(bruit, { volume: .6 });
  const d = html("div", ic(icone, 30), alerte ? "alerte" : ""); d.append(texte);
  $("messages").append(d); while ($("messages").children.length > 3) $("messages").firstChild.remove();
  setTimeout(() => d.remove(), 5500);
}
function gagner(n, raison, icone = "piece") { if (!partie.reglages.pouvoirs) return; moi.pts += n; if (raison) message(icone, `+${n} ${raison}`); }
// Une seule fois par partie.
const uneFois = (cle, fn) => { if (!moi.dit[cle]) { moi.dit[cle] = 1; fn(); } };

function publier(q, p = gps.pos) {
  if (!p) return false;
  s.position({ lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5), p: p.p ?? 10, t: maintenant(), q }, "tous");
  moi.dernierEnvoi = maintenant(); moi.lieuEnvoi = { lat: p.lat, lng: p.lng };
  return true;
}

function tour() {
  if (!s || !partie) return;
  const e = partie, t = maintenant();
  if (s.entrainement && but && gps.pos && ecran === "jeu" && !enPause()) {
    const d = M.distance(gps.pos, but), f = Math.min(1, 3.2 / Math.max(d, .01));
    gps.pos = { lat: gps.pos.lat + (but.lat - gps.pos.lat) * f, lng: gps.pos.lng + (but.lng - gps.pos.lng) * f, p: 5, t: Date.now() };
    if (f === 1) but = null;
  } else if (s.entrainement && gps.pos) gps.pos.t = Date.now();
  if (t < e.debut) { const b = $("role").querySelector("b"); if (b) b.textContent = Math.ceil((e.debut - t) / 1000); return; }
  if (ecran === "role") ouvrirJeu();
  if (ecran !== "jeu") return;
  const avant = situation; situation = M.situation(e, journal(), t);
  const j = mien(), z = M.zone(e, t);
  if (j) { nouvelles(t); if (j.actif && !situation.fini && !enPause()) vivre(j, z, t); }
  else nouvelles(t);
  if (avant && avant.phase === "cache" && situation.phase === "chasse") { moment(regle().icone, regle().solo || regle().moitie ? "C'est parti !" : "La chasse commence !"); message(regle().icone, mode() === "assassin" && j ? `Ta cible : ${nom(situation.cible(s.moi))}` : regle().solo || regle().moitie ? "C'est parti !" : "La chasse est ouverte !"); }
  suivrePause();
  if (situation.fini) return terminer();
  annonces(z, t); dessiner(z, t); enregistrer();
}

/* ---------- Pause et problème ---------- */
let pauseVue = "";
function suivrePause() {
  const p = enPause(), ici = p && s.positions[p.de]?.q === "aide" ? s.positions[p.de] : p?.lat != null ? p : null, peut = p && (p.de === s.moi || s.estHote);
  Aides.pause({ oui: !!p && !p.probleme, hote: peut, reprendre, detail: peut ? undefined : `${nom(p?.de)} a mis la partie en pause.` });
  $("secours").hidden = !p?.probleme; $("barre").hidden = !!p?.probleme || !!vise;
  if (!p) { if (pauseVue) { message(regle().icone, "La partie reprend"); marques.aide?.remove(); delete marques.aide; pauseVue = ""; suivi = true; } return; }
  if (p.id !== pauseVue) {
    pauseVue = p.id; feuille.close(); if (vise) finVisee();
    if (p.probleme) { poche(false); document.querySelector(".aide-bulle")?.remove(); // on entend l'appel même sur un téléphone muet : la partie est arrêtée, il ne trahit plus personne
      Sons.jouer("alerte", { force: true }); if (ici) { suivi = false; carte.setView(ici, 17); } moi.aide = 0; }
  }
  if (!p.probleme) return;
  // Celui qui a besoin d'aide envoie sa position pendant toute la pause.
  if (p.de === s.moi && gps.pos && Date.now() - (moi.aide ?? 0) > 15000) { moi.aide = Date.now(); publier("aide"); }
  const d = $("secours"), loin = ici && gps.pos && p.de !== s.moi ? M.distance(gps.pos, ici) : null, cle = [p.id, loin && Math.round(loin / 5), !!ici, peut].join();
  if (d.dataset.cle === cle) return; d.dataset.cle = cle;
  d.replaceChildren(el("b", { textContent: p.de === s.moi ? "Tout le monde est prévenu" : `${nom(p.de)} a un problème` }),
    el("p", { textContent: p.de === s.moi ? "La partie est en pause et les autres voient où tu es. En cas d'urgence, appelle le 112." : `La partie est en pause. ${ici ? `Sa position est sur la carte${loin != null ? `, à ${metres(loin)} de toi` : ""}.` : "Sa position n'est pas encore connue."} En cas d'urgence, appelle le 112.` }),
    ...(peut ? [el("button", { type: "button", className: "gros fort", textContent: "Tout va bien, on reprend", onclick: reprendre })] : []),
    ...(ici && p.de !== s.moi ? [el("button", { type: "button", className: "gros", textContent: "Voir où c'est", onclick: () => { suivi = false; carte.setView(ici, 17); } })] : []));
}
function reprendre() { const p = enPause(); if (p) { emettre("reprise", { id: p.id }); tour(); } }
function arreterJeu(probleme) {
  if (enPause()) return; const p = probleme && gps.pos;
  emettre("pause", { ...(probleme ? { probleme: true } : {}), ...(p ? { lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5) } : {}) }); tour();
}

// Mes effets de jeu : blessures, positions à envoyer, points.
const BASE = 25; // rayon d'une base, en mètres
const pres = (p, b) => M.distance(p, b) - Math.min(p.p, 15) < BASE;
function vivre(j, z, t) {
  const e = partie, p = gps.pos, frais = p && Date.now() - p.t < 30000, chasse = situation.phase === "chasse";
  const abri = situation.actif("bouclier", f => f.de === s.moi) || j.gele || j.renvoye; // rien ne le blesse
  if (frais && p.p < 80) {
    // Distance parcourue
    if (!moi.dernier) moi.dernier = { ...p };
    const d = M.distance(moi.dernier, p), dt = (p.t - moi.dernier.t) / 1000;
    if (d > Math.max(8, p.p * .6)) {
      if (dt > 0 && d / dt < 9) moi.m += d;
      moi.dernier = { ...p };
    }
    const a = moi.trace.at(-1), sec = (t - e.debut) / 1000;
    if (!a || M.distance({ lat: a[1], lng: a[2] }, p) > 8 && sec - a[0] > 2) { moi.trace.push([Math.round(sec), +p.lat.toFixed(5), +p.lng.toFixed(5)]); if (moi.trace.length > 900) moi.trace = moi.trace.filter((_, i) => i % 2 === 0); }
    // Zone : la précision du GPS profite toujours au joueur
    const interdit = M.fond(e.reglages, p) > Math.min(p.p, 25), hors = interdit || M.distance(p, z) - Math.min(p.p, 25) > z.r; moi.interdit = interdit;
    if (hors) {
      if (!moi.dehors) { moi.dehors = t; message("coeur", interdit ? "Zone interdite, sors de là !" : "Tu es hors de la zone !", true); }
      if (!abri) { moi.pv = Math.max(0, moi.pv - 100 / (e.reglages.dehors * 60)); moi.cause = "zone"; }
      if (j.camp === "f" && chasse && mode() !== "meteores" && t - moi.dernierEnvoi > 12000) publier("dehors");
    } else { if (moi.dehors) message("bouclier", "Tu es de nouveau à l'abri"); moi.dehors = 0; }
    for (const m of chutes) if (t >= m.t && t - m.t < 6000 && !moi.vus.has("m" + m.id)) {
      moi.vus.add("m" + m.id);
      if (M.distance(m, p) + Math.min(p.p, 8) > m.r) continue;
      if (abri) { message("bouclier", "Ton bouclier a arrêté la météorite"); continue; }
      moi.pv = Math.max(0, moi.pv - 50); moi.cause = "meteore"; message("meteore", "Une météorite t'a touché !", true);
    }
    if (camps2 && chasse) {
      const autre = j.camp === "c" ? "f" : "c";
      if (j.renvoye) { if (pres(p, camps2[j.camp])) { emettre("retour"); moi.pv = 100; message("bouclier", "Tu es de retour en jeu"); } }
      else if (situation.porte[autre] === s.moi) { if (pres(p, camps2[j.camp])) emettre("marque"); }
      else if (!situation.porte[autre] && pres(p, camps2[autre])) emettre("prise");
    }
    if (mode() === "balises" && chasse && j.camp === "f") charger(p, t);
    // Caisses
    for (const c of M.caisses(e)) {
      if (t < c.t || t > c.fin || situation.prises[c.id] || moi.demandes[c.id]) continue;
      if (M.distance(c, p) < 25 + Math.min(p.p, 15)) { moi.demandes[c.id] = t; emettre("caisse", { id: c.id }); }
    }
  }
  if (!moi.pv && !moi.ko && !j.renvoye) {
    if (camps2) { emettre("rendu", { cause: "zone" }); moi.pv = 100; return; }
    moi.ko = t;
    if (j.camp === "f") { emettre("rendu", { cause: moi.cause ?? "zone" }); return; }
    message("coeur", "Sans vie : pas de capture ni de pouvoir pendant 1 minute", true);
  }
  if (moi.ko && j.camp === "c" && !moi.dehors && t - moi.ko > 60000) { moi.ko = 0; moi.pv = 50; message("coeur", "Tu es de retour en jeu"); }
  if (!chasse) return;
  // Caisse obtenue si personne n'a été plus rapide
  for (const [id, quand] of Object.entries(moi.demandes)) if (quand > 0 && t - quand > 2500) {
    if (situation.prises[id] === s.moi) {
      const cadeau = M.contenu(e, M.caisses(e).find(c => c.id === id), j.camp);
      if (cadeau) { moi.sac[cadeau] = (moi.sac[cadeau] ?? 0) + 1; message(cadeau, `Caisse : ${M.POUVOIRS[cadeau].nom} gratuit`); } else gagner(M.GAINS.caisse, "pièces dans la caisse", "caisse");
    } else message("caisse", "Un autre joueur a été plus rapide");
    moi.demandes[id] = -1;
  }
  const minute = Math.floor((t - M.chasseA(e)) / 60000);
  if (minute > (moi.minute ?? 0)) { gagner((minute - (moi.minute ?? 0)) * M.GAINS.minute); moi.minute = minute; }

  if (mode() === "meteores") return; // personne ne voit personne : aucune position ne part
  if (M.enContinu(e, situation, s.moi)) {
    moi.envoi = M.envoi(e, t);
    if (frais && (!moi.lieuEnvoi || (t - moi.dernierEnvoi > 15000 && M.distance(moi.lieuEnvoi, p) > 12) || t - moi.dernierEnvoi > 120000)) publier("direct");
    return;
  }
  // Les autres : révélations programmées
  const n = M.envoi(e, t);
  if (j.camp === "c") { if (n > moi.envoi && frais) { moi.envoi = n; if (e.reglages.voir) publier("ping"); } return; }
  if (n > moi.envoi && (frais || M.camouflage(e, situation, s.moi, n))) {
    const c = M.camouflage(e, situation, s.moi, n); moi.envoi = n;
    if (c?.p === "brouilleur") message("brouilleur", "Position brouillée, rien n'est parti");
    else if (c) { publier("ping", { lat: c.lat, lng: c.lng, p: 9 }); message("leurre", "Le leurre est parti à ta place"); }
    else { publier("ping"); message("radar", { bombe: "Tout le monde a vu ta position", assassin: "Ton assassin a vu ta position", sardines: "Les chercheurs ont vu ta position" }[mode()] ?? "Les chasseurs voient ta position", false, "revele"); }
  }
  // Révélations par les pouvoirs
  for (const f of situation.effets) {
    if (f.camp !== "c" || moi.vus.has("r" + f.id) || !frais || (f.p !== "scan" && f.p !== "drone")) continue;
    moi.vus.add("r" + f.id);
    if (t - f.t > 60000 || t < f.t) continue;
    if (f.p === "drone" && M.distance(f, p) > M.POUVOIRS.drone.rayon) continue;
    const c = M.camouflage(e, situation, s.moi, n + 1);
    if (c?.p === "brouilleur") { message("brouilleur", "Ton brouilleur bloque la détection"); continue; }
    publier(f.p); message(f.p, f.p === "scan" ? "Un scan révèle ta position !" : "Un drone t'a repéré !", true);
  }
  for (const f of situation.pieges) if (frais && t - f.t > 8000 && M.distance(f, p) < M.POUVOIRS.piege.rayon && !moi.vus.has("r" + f.id)) {
    moi.vus.add("r" + f.id); publier("piege"); emettre("declenche", { id: f.id }); message("piege", "Tu as déclenché un piège !", true);
  }
}

// Mode Balises : il faut rester à côté. Le compteur redescend quand on s'éloigne.
function charger(p, t) {
  const b = M.balises(partie).find(b => !situation.balises[b.id] && M.distance(b, p) - Math.min(p.p, 12) < M.RAYON_BALISE), dt = Math.min(3000, t - (moi.balise?.t ?? t));
  if (!b) { if (moi.balise) { moi.balise.t = t; if ((moi.balise.fait -= dt) <= 0) moi.balise = null; } return; }
  if (moi.balise?.id !== b.id) { moi.balise = { id: b.id, fait: 0, t }; message("radar", "Balise en cours, reste ici"); return; }
  moi.balise.t = t; moi.balise.fait += dt; moi.balise.la = t;
  if (moi.balise.fait >= M.TEMPS_BALISE) { emettre("balise", { id: b.id }); moi.balise = null; }
}

// Ce que les autres viennent de faire.
function nouvelles(t) {
  const j = mien();
  for (const v of journal().sort((a, b) => a.t - b.t)) {
    if (moi.vus.has(v.id) || v.t < partie.debut - 5000) continue;
    moi.vus.add(v.id);
    if (t - v.t > 45000) continue;
    const d = v.donnees ?? {}, ennemi = j && partie.equipes[v.de] && situation.joueurs[v.de]?.camp !== j.camp;
    if (v.type === "capture") {
      if (!situation.comptes.has(v.id)) continue;
      nouvelleCapture(v.de, d.cible, j);
      if (v.de === s.moi) gagner(M.GAINS.capture, { gel: "pièces", bombe: "pièces, bombe passée", sardines: "pièces" }[mode()] ?? "pièces pour ta capture", "capture");
    } else if (v.type === "rendu") {
      if (camps2) message("coeur", v.de === s.moi ? "Hors zone trop longtemps : repars à ta base" : `${nom(v.de)} repart à sa base`, v.de === s.moi);
      else if (v.de === s.moi) { message("coeur", { zone: "La zone a eu raison de toi", meteore: "Les météorites ont eu raison de toi" }[d.cause] ?? "Tu t'es rendu", true); if (j?.actif) { moi.pv = 100; moi.ko = 0; } else s.position(null); }
      else message(d.cause === "meteore" ? "meteore" : "fugitif", { zone: `${nom(v.de)} n'a pas survécu à la zone`, meteore: `${nom(v.de)} est éliminé par une météorite` }[d.cause] ?? `${nom(v.de)} se rend`);
    } else if (v.type === "prise" || v.type === "marque") {
      if (!situation.comptes.has(v.id)) continue;
      const image = "drapeau-" + (partie.equipes[v.de] === "c" ? "f" : "c");
      if (v.type === "prise") message(image, v.de === s.moi ? "Tu as le drapeau ! Ramène-le à ta base" : ennemi ? `${nom(v.de)} a volé votre drapeau !` : `${nom(v.de)} a pris le drapeau`, ennemi);
      else message(image, v.de === s.moi ? "Tu marques un point !" : `${nom(v.de)} marque un point`, ennemi);
    } else if (v.type === "balise") {
      if (!situation.comptes.has(v.id)) continue;
      const n = Object.keys(situation.balises).length; message("radar", v.de === s.moi ? `Balise activée ! ${n} sur ${partie.reglages.balises}` : `Balise ${d.id + 1} activée, ${n} sur ${partie.reglages.balises}`, ennemi); if (v.de === s.moi) gagner(M.GAINS.balise, "pièces pour la balise");
    } else if (v.type === "exclure") { if (situation.comptes.has(v.id)) { message("equipe", d.id === s.moi ? "L'hôte t'a retiré de la partie" : `${nom(d.id)} est retiré de la partie`); if (d.id === s.moi) s.position(null); } }
    else if (v.type === "signal") { if (v.de !== s.moi && j && !ennemi && M.SIGNAUX[j.camp][d.m]) message("equipe", `${nom(v.de)} : ${M.SIGNAUX[j.camp][d.m]}`, d.m === 0); }
    else if (v.type === "abandon") message("equipe", `${nom(v.de)} a quitté la partie`);
    else if (v.type === "caisse" && v.de !== s.moi && situation.prises[d.id] === v.de) message("caisse", `${nom(v.de)} ouvre une caisse`);
    else if (v.type === "declenche" && j?.camp === "c") { message("piege", `${partie.reglages.noms ? nom(v.de) : "Un fugitif"} a marché sur un piège !`); }
    else if (v.type === "pouvoir") {
      if (d.p === "blackout") { message("blackout", v.de === s.moi ? "La carte des adversaires est coupée" : `${nom(v.de)} déclenche une panne`, ennemi); }
      else if (d.p === "scan" && !ennemi && v.de !== s.moi) { message("scan", `${nom(v.de)} lance un scan`); }
    }
  }
}
// Un grand moment prend tout l'écran un instant : image, mot, et l'éclair des gyrophares. Rien en mode Poche ni pendant une saisie.
function moment(icone, mot, classe = "") {
  if (!$("noir").hidden || feuille.open) return; document.querySelector(".moment")?.remove();
  const d = html("div", `${ic(icone, 150)}<b></b>`, "moment " + classe); d.lastChild.textContent = mot; d.setAttribute("aria-hidden", "true"); $("jeu").append(d); setTimeout(() => d.remove(), 1900);
}
function nouvelleCapture(par, cible, j) {
  const m = mode(), subi = cible === s.moi, fait = par === s.moi, a = nom(par), b = nom(cible);
  if (subi) feuille.close();
  if (subi || fait) { const libre = m === "gel" && partie.equipes[par] === "f"; moment(libre ? "equipe" : { gel: "gel", bombe: "bombe", sardines: "sardines", assassin: "assassin" }[m] ?? "capture", libre ? (subi ? "Libéré !" : "Sauvé !") : m === "sardines" ? "Trouvé !" : m === "bombe" ? (subi ? "La bombe !" : "Passée !") : m === "gel" ? "Gelé !" : m === "drapeau" ? "Touché !" : m === "assassin" ? "Éliminé !" : "Attrapé !", subi && !libre ? "subi" : ""); }
  if (m === "gel") {
    const libere = partie.equipes[par] === "f";
    if (libere) message("gel", subi ? `${a} te libère, file !` : fait ? `Tu as libéré ${b}` : `${a} a libéré ${b}`);
    else { message("gel", subi ? "Tu es gelé ! Ne bouge plus" : `${b} est gelé`, subi); if (subi) publier("gel"); }
  } else if (m === "sardines") message("sardines", fait ? "Trouvé ! Cache-toi avec eux" : subi ? `${a} t'a trouvé et se cache avec toi` : `${a} a trouvé la cachette`);
  else if (m === "bombe") message("bombe", subi ? "Tu as la bombe ! Passe-la vite" : fait ? `Bombe passée à ${b}` : `${b} a la bombe`, subi);
  else if (m === "assassin") message("assassin", subi ? "Tu es éliminé" : fait && !situation.fini ? `Éliminé ! Ta nouvelle cible : ${nom(situation.cible(s.moi))}` : `${b} est éliminé`, subi);
  else if (m === "drapeau") message("drapeau", subi ? "Touché ! Repars à ta base" : `${b} est touché et repart à sa base`, subi);
  else if (m === "contagion" && subi) { message("capture", "Attrapé ! Tu deviens chasseur", true); moi.pv = 100; moi.ko = 0; }
  else message("capture", subi ? "Tu es attrapé" : `${b} s'est fait attraper par ${fait ? "toi" : a}`, subi);
  if (subi && !j?.actif) s.position(null);
}
function annonces(z, t) {
  const reste = M.finA(partie) - t, avant = z.change - t;
  if (situation.phase === "cache") {
    const r = Math.ceil((M.chasseA(partie) - t) / 1000);
    if (r <= 30) uneFois("cache30", () => message(regle().icone, regle().solo || regle().moitie ? "Départ dans 30 secondes" : "Plus que 30 secondes pour se cacher"));
    return;
  }
  $("jeu").classList.toggle("serre", z.bouge); if (z.bouge) uneFois("bouge" + Math.round(z.change), () => { message("coeur", "La zone rétrécit", false, "gong"); });
  else if (z.suivante && avant < 30000) uneFois("avant" + Math.round(z.change), () => { message("coeur", "La zone va rétrécir dans 30 secondes"); });
  for (const c of M.caisses(partie)) if (t > c.t && t < c.t + 20000) uneFois("caisse" + c.t, () => { message("caisse", partie.reglages.nombre > 1 ? "Des caisses viennent de tomber" : "Une caisse vient de tomber", false, "largage"); });
  for (const k of Object.values(situation.joueurs)) if (k.sorti?.cause === "bombe" && t - k.sorti.t < 20000) uneFois("boum" + k.id, () => { message("bombe", k.id === s.moi ? "Boum ! La bombe a explosé sur toi" : `Boum ! ${nom(k.id)} est éliminé`, true); if (k.id === s.moi) s.position(null); });
  if (situation.bombe) {
    if (situation.bombe.explose - t < 30000) uneFois("meche" + situation.bombe.explose, () => message("bombe", "La bombe explose dans 30 secondes", true));
    if (situation.bombe.porteur === s.moi && !situation.bombe.avant) uneFois("bombe" + situation.bombe.depuis, () => message("bombe", "La bombe est sur toi ! Passe-la vite", true));
  }
  if (chutes.some(m => t > m.annonce && t < m.t)) uneFois("chute" + chutes.find(m => m.t > t).t, () => message("meteore", "Des météorites arrivent !"));
  if (reste < 60000) uneFois("minute", () => { message(regle().icone, "Dernière minute !"); });
}

/* ---------- Dessin de la carte ---------- */
function rond(z) { const l = []; for (let i = 0; i < 72; i++) l.push(M.decaler(z, Math.cos(i * Math.PI / 36) * z.r, Math.sin(i * Math.PI / 36) * z.r)); return l; }
function marque(cle, p, classe, creer, etiquette) {
  let m = marques[cle];
  if (!m) {
    const d = el("div", {}, creer(), el("span"));
    m = marques[cle] = L.marker(p, { icon: L.divIcon({ className: "pion " + classe, html: d, iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(carte);
  }
  m.setLatLng(p); m.vu = true;
  const texte = m.getElement()?.querySelector("span:not(.rond)");
  if (texte) { texte.textContent = etiquette; texte.hidden = !etiquette; }
  return m;
}
// Les joueurs sont de petits points. Seul mon pion peut porter mon skin.
const point = () => el("i", { className: "point" });
function monPion() {
  let skin = null; try { skin = typeof Passe !== "undefined" ? Passe.skin("fugitif", Compte.moi()) : null; } catch {}
  return skin?.image ? el("img", { className: "skin", src: skin.image, alt: "" }) : el("i", { className: "cible" });
}
function dessinerMoi() {
  if (!gps.pos || !carte || !partie) return;
  const m = marque("moi", gps.pos, "moi", () => { const d = el("div", { className: "ici" }); d.append(html("u", '<svg viewBox="0 0 80 80" width="80" height="80"><path d="M40 40 22 9A36 36 0 0 1 58 9Z" fill="currentColor" opacity=".45"/></svg>'), monPion()); d.firstChild.hidden = true; return d; }, "");
  m.setZIndexOffset(1000); m.getElement()?.style.setProperty("--teinte", mien() ? teinte(mien()) : "#fff"); tournerMoi();
  if (suivi && !vise) carte.panTo(gps.pos);
}
function tournerMoi() { const i = marques.moi?.getElement()?.querySelector("u"); if (i && gps.cap != null) { i.hidden = false; i.style.transform = `rotate(${gps.cap}deg)`; } }
// Les joueurs vus par moments seulement : leurs points ne bougent qu'aux révélations.
function vueFigee(t) {
  const n = M.envoi(partie, t); if (!n) return {};
  if (moi.vue?.n !== n && t - M.envoiA(partie, n) > 4000) {
    const l = Object.values(situation.joueurs).filter(k => k.id !== s.moi && k.actif && M.voit(partie, situation, s.moi, k.id) === "ping" && s.positions[k.id] && !situation.actif("masque", f => f.de === k.id));
    moi.vue = { n, l: Object.fromEntries(l.map(k => [k.id, { ...s.positions[k.id], t }])) };
  }
  return moi.vue?.l ?? {};
}
// Orange pour ce qui menace ou ce qu'on chasse, turquoise pour les autres.
const teinte = k => k.gele ? TEINTE.gel : situation.bombe?.porteur === k.id || mode() === "assassin" && mien()?.actif && situation.cible(s.moi) === k.id ? TEINTE.c : TEINTE[k.camp];
let ronds = {};
function dessinerChutes(t) {
  const vus = new Set();
  for (const m of chutes) if (t > m.annonce && t < m.t + 1500) {
    vus.add(m.id); const tombe = t >= m.t;
    ronds[m.id] ??= L.circle(m, { radius: m.r, color: "#f0434f", weight: 3, dashArray: "6 8", fillColor: "#f0434f", interactive: false }).addTo(carte);
    ronds[m.id].setStyle({ fillOpacity: tombe ? .8 : .15 + .3 * (t - m.annonce) / (m.t - m.annonce) });
    marque("m" + m.id, m, "objet", () => html("div", ic("meteore", 26)), tombe ? "" : `${Math.ceil((m.t - t) / 1000)} s`);
  }
  for (const id in ronds) if (!vus.has(id)) { ronds[id].remove(); delete ronds[id]; }
}
function dessinerBases() {
  for (const k of ["c", "f"]) {
    if (!camps2) { calques["base" + k]?.remove(); continue; }
    (calques["base" + k] ??= L.circle([0, 0], { radius: BASE, weight: 3, color: TEINTE[k], fillColor: TEINTE[k], fillOpacity: .25, interactive: false })).setLatLng(camps2[k]).addTo(carte);
    marque("base" + k, camps2[k], "objet", () => html("div", ic("drapeau-" + k, 30)), "").getElement()?.classList.toggle("vole", !!situation.porte[k]);
  }
}
function dessiner(z, t) {
  const j = mien(), e = partie, camp = j?.camp;
  calques.hors.setLatLngs([[[85, -180], [85, 180], [-85, 180], [-85, -180]], rond(z)]); calques.zone.setLatLng(z).setRadius(z.r);
  if (z.suivante) calques.suite.setLatLng(z.suivante).setRadius(z.suivante.r).addTo(carte); else calques.suite.remove();
  for (const m of Object.values(marques)) m.vu = false;
  dessinerMoi(); dessinerChutes(t); dessinerBases();
  const bord = moi.dehors && gps.pos && j?.actif ? M.distance(gps.pos, z) - z.r : 0; // chemin le plus court vers la zone
  if (bord > 0) { const f = bord / (bord + z.r); calques.retour.setLatLngs([gps.pos, { lat: gps.pos.lat + (z.lat - gps.pos.lat) * f, lng: gps.pos.lng + (z.lng - gps.pos.lng) * f }]); } else calques.retour.setLatLngs([]);
  const radar = situation.actif("radar", f => f.de === s.moi);
  const vue = j?.actif ? vueFigee(t) : {}, porteurs = Object.values(situation.porte);
  for (const k of Object.values(situation.joueurs)) {
    if (k.id === s.moi || !k.actif || !camp) continue;
    // Un joueur éliminé voit tout le monde.
    const vu = !j.actif || radar && k.camp === "c" && !situation.actif("masque", f => f.de === k.id) ? "direct" : M.voit(e, situation, s.moi, k.id);
    const p = vu === "direct" ? s.positions[k.id] : vu ? vue[k.id] : null;
    if (!p || t - p.t > 20 * 60000 || p.t < e.debut) continue;
    const m = marque("j" + k.id + k.camp, p, "", point, porteurs.includes(k.id) ? "Drapeau" : k.gele ? "Gelé" : e.reglages.noms && mode() !== "assassin" ? nom(k.id) : ""), d = m.getElement();
    if (d) { d.style.setProperty("--teinte", teinte(k)); d.classList.toggle("vieux", t - p.t > 90000); d.classList.toggle("neuf", p.q !== "direct" && t - p.t < 4000); }
  }
  for (const c of M.caisses(e)) if (t > c.t && t < c.fin && !situation.prises[c.id]) marque("c" + c.id, c, "objet", () => html("div", ic("caisse", 26)), "");
  for (const b of M.balises(e)) {
    const prise = !!situation.balises[b.id], enCours = moi.balise?.id === b.id, d = marque("b" + b.id, b, "objet balise", () => html("div", `<i></i>${trait("balise", 24)}`), prise ? "Activée" : `Balise ${b.id + 1}`).getElement();
    d?.classList.toggle("prise", prise); d?.classList.toggle("charge", enCours); if (enCours) d?.style.setProperty("--fait", Math.min(1, moi.balise.fait / M.TEMPS_BALISE));
  }
  if (camp && j.actif) for (const v of Object.values(moi.connus)) if (v.type === "signal" && situation.joueurs[v.de]?.camp === camp && partie.equipes[v.de] && t - heureJeu(v.t) < M.SIGNAL && M.SIGNAUX[camp][v.donnees?.m]) marque("s" + v.id, v.donnees, "signal" + (v.donnees.m === 0 ? " rouge" : ""), () => html("div", trait("signal", 20)), M.SIGNAUX[camp][v.donnees.m]);
  if (camp === "c") for (const f of situation.pieges) marque("p" + f.id, f, "objet", () => html("div", ic("piege", 24)), "");
  const appel = enPause(), lieuAide = appel?.probleme && (s.positions[appel.de]?.q === "aide" ? s.positions[appel.de] : appel.lat != null ? appel : null);
  if (lieuAide && appel.de !== s.moi) marque("aide", lieuAide, "aide", point, nom(appel.de)).setZIndexOffset(2000);
  for (const [cle, m] of Object.entries(marques)) if (!m.vu) { m.remove(); delete marques[cle]; }

  const panne = j?.actif && situation.effets.find(f => f.p === "blackout" && f.camp !== camp && t < f.jusqu);
  $("panne").hidden = !panne; if (panne) $("pannetxt").textContent = `Retour dans ${Math.ceil((panne.jusqu - t) / 1000)} s`;
  $("jeu").classList.toggle("dehors", !!moi.dehors && !!j?.actif);

  const cache = situation.phase === "cache", reste = (cache ? M.chasseA(e) : M.finA(e)) - t;
  $("temps").textContent = duree(reste); $("temps").previousElementSibling.textContent = cache ? (regle().solo || regle().moitie ? "Départ" : "Cachette") : "Temps";
  $("rayonzone").textContent = metres(z.r);
  $("vie").firstElementChild.style.width = moi.pv + "%"; $("vie").className = moi.pv < 35 ? "bas" : ""; $("vie").hidden = !j?.actif || moi.pv >= 100;
  const infos = [], info = (icone, texte, chaud, suite) => { const d = html("div", trait(icone, 16), chaud ? "chaud" : ""); d.append(el("span", { textContent: texte })); if (suite) d.append(el("b", { textContent: suite })); infos.push(d); };
  const dans = ms => ms < 100000 ? `${Math.max(0, Math.ceil(ms / 1000))} s` : duree(ms);
  const { bombe, porte } = situation, autre = camp === "c" ? "f" : "c";
  if (cache) info("oeil", regle().moitie ? "Rejoins ta base" : regle().solo ? "Dispersez-vous" : camp === "f" ? "Va te cacher" : mode() === "sardines" ? "Une cachette se prépare" : "Les fugitifs se cachent");
  if (bombe) info("bombe", bombe.porteur === s.moi ? "Tu as la bombe" : `${nom(bombe.porteur)} a la bombe`, bombe.porteur === s.moi || bombe.explose - t < 30000, dans(bombe.explose - t));
  if (j?.actif && !cache) {
    if (mode() === "assassin") info("cible", "Ta cible", false, nom(situation.cible(s.moi)));
    if (j.gele) info("alerte", "Gelé : attends qu'on te libère", true);
    if (j.renvoye) info("drapeau", "Retourne à ta base", true, gps.pos ? metres(M.distance(gps.pos, camps2[camp])) : "");
    else if (porte[autre] === s.moi) info("drapeau", "Ramène le drapeau", true, gps.pos ? metres(M.distance(gps.pos, camps2[camp])) : "");
    if (mode() === "balises") { if (moi.balise && t - moi.balise.la < 2500) info("balise", "Reste ici", true, `${Math.max(1, Math.ceil((M.TEMPS_BALISE - moi.balise.fait) / 1000))} s`); else info("balise", camp === "f" ? "Balises activées" : "Balises perdues", false, `${Object.keys(situation.balises).length} sur ${e.reglages.balises}`); }
    if (porte[camp]) info("drapeau", "Votre drapeau est volé !", true);
  }
  const chute = chutes.find(m => m.t > t); if (chute && !cache) info("alerte", "Impacts dans", chute.annonce < t, dans(chute.t - t));
  if (z.suivante && !cache) info("zone", z.bouge ? `Rétrécit encore ${dans(z.change - t)}` : `Rétrécit dans ${dans(z.change - t)}`, z.bouge, `→ ${metres(z.suivante.r)}`);
  if (!cache && j && mode() !== "meteores") { const montre = camp === "f" && j.actif && !M.enContinu(e, situation, s.moi), n = M.envoi(e, t), q = M.envoiA(e, n + 1); if (q < M.finA(e)) info("oeil", `${montre ? "Ta position part" : "Positions"} dans ${dans(q - t)}`, montre && q - t < 20000); }
  const largage = !cache && M.caisses(e).find(c => c.t > t);
  if (largage && largage.t - t < 60000) info("caisse", `Largage dans ${dans(largage.t - t)}`);
  if (bord > 0) info("alerte", "Reviens dans la zone", true, metres(bord)); else if (moi.interdit) info("alerte", "Zone interdite, sors de là", true);
  if (!s.entrainement && j?.actif && (!gps.pos || Date.now() - gps.pos.t > 45000)) info("cible", gps.erreur ? "Position introuvable, va à découvert" : "Recherche du GPS…", true);
  if (s.entrainement && t - e.debut < 25000) info("cible", "Touche la carte pour marcher", true);
  $("infos").replaceChildren(...infos);
  $("jeu").style.setProperty("--sous", $("infos").offsetTop + $("tete").offsetTop + $("infos").offsetHeight + 10 + "px");
  $("jeu").style.setProperty("--camp", j ? teinte(j) : "#fff");
  const nb = mode() === "sardines" ? situation.chercheurs : situation.enFuite;
  $("restants").innerHTML = trait(camps2 ? "drapeau" : "joueurs", 18); $("restants").append(camps2 ? `${situation.score[camp ?? "c"]} à ${situation.score[autre]}` : nb);
  $("noirtemps").textContent = duree(reste);
  $("noirtxt").textContent = enPause() ? "Partie en pause" : moi.interdit ? "Zone interdite, sors de là !" : moi.dehors ? "Tu es hors de la zone !" : j?.gele ? "Tu es gelé" : j?.renvoye ? "Retourne à ta base" : bombe?.porteur === s.moi ? "Tu as la bombe !" : chute && chute.annonce < t && gps.pos && chutes.some(m => m.t === chute.t && M.distance(m, gps.pos) < m.r + 8) ? "Météorite sur toi, bouge !" : cache ? "La partie va commencer" : camps2 ? `Score ${situation.score[camp ?? "c"]} à ${situation.score[autre]}` : regle().solo ? `${nb} en jeu` : mode() === "sardines" ? `${nb} cherchent encore` : `${nb} en fuite`;
  dessinerBarre(j);
}
let barre = "";
function dessinerBarre(j) {
  const sac = Object.values(moi.sac).reduce((a, b) => a + b, 0), etat = !j ? "Tu regardes" : !j.actif ? "Éliminé" : moi.ko ? "Sans vie" : moi.interdit ? "Zone interdite" : moi.dehors ? "Hors zone" : situation.phase === "cache" ? (regle().solo || camps2 ? "Prépare-toi" : j.camp === "c" ? "Attends" : "Cache-toi")
    : j.gele ? "Gelé" : j.renvoye ? "Touché" : situation.bombe?.porteur === s.moi ? "Tu as la bombe" : "En jeu";
  // Mon action quand je peux toucher quelqu'un ; mon code quand quelqu'un peut me toucher.
  const t = maintenant(), acte = j && M.cibles(partie, situation, s.moi, t).length ? ACTES[mode()]?.[j.camp] ?? "Capturer" : "";
  const vise = !!j?.actif && Object.keys(situation.joueurs).some(id => M.cibles(partie, situation, id, t).includes(s.moi));
  $("moncode").hidden = !vise || !acte;
  const cle = [j?.camp, j?.actif, sac, moi.pts, etat, acte, vise, allies().length].join();
  if (cle === barre && $("barre").children.length) return; barre = cle;
  const b = (icone, texte, nomBouton, fn, classe = "") => { const x = html("button", trait(icone, 22), classe); x.type = "button"; x.ariaLabel = nomBouton; if (texte !== "") x.append(texte); x.onclick = fn; return x; };
  const l = [html("i", ""), el("div", {}, el("b", { textContent: j ? CAMP(j.camp) : "Spectateur" }), el("small", { textContent: etat }))];
  if (j?.actif) {
    if (acte) l.push(b(mode() === "bombe" ? "bombe" : "cible", acte, `${acte} un joueur`, capturer, "plein"));
    else if (vise) l.push(b("code", "Mon code", "Mon code de capture", monCode, "plein"));
    if (partie.reglages.pouvoirs) { const p = b("panier", moi.pts, `Pouvoirs, ${moi.pts} pièces`, boutique); if (sac) p.append(el("em", { textContent: sac })); l.push(p); }
  }
  $("prevenir").hidden = !j?.actif || !M.AVEC_SIGNAUX.includes(mode()) || !allies().length;
  $("barre").replaceChildren(...l); $("enpoche").hidden = !j?.actif;
}
$("moncode").innerHTML = trait("code", 20) + "Mon code"; $("moncode").onclick = () => monCode();
$("prevenir").innerHTML = trait("signal", 22); $("prevenir").onclick = () => choisirSignal();
$("menujeu").innerHTML = trait("reglage", 22); $("enpoche").innerHTML = trait("poche", 22);
$("menujeu").onclick = () => menuPartie(); $("restants").onclick = () => listeJoueurs(); $("enpoche").onclick = () => lire(SONS_POCHE, null) ? poche(true) : reglerPoche(true);
$("lampe").innerHTML = trait("lampe", 22); $("lampe").onclick = () => { $("blanc").hidden = false; garderAllume(); }; $("blanc").onclick = () => { $("blanc").hidden = true; };

/* ---------- Actions ---------- */
function boutique() {
  const j = mien(); if (!j?.actif) return;
  const chasse = situation.phase === "chasse";
  const l = M.pouvoirsDe(partie, j.camp).map(id => {
    const p = M.POUVOIRS[id];
    const libre = moi.sac[id] ?? 0, b = html("button", `${ic(id, 50)}<span></span><b></b>`); b.type = "button";
    b.children[1].append(p.nom, el("small", { textContent: p.texte.replace("{d}", temps(partie.reglages.effets)) }));
    if (libre) b.children[2].textContent = libre > 1 ? `Gratuit ×${libre}` : "Gratuit"; else { b.children[2].innerHTML = ic("piece", 24); b.children[2].append(p.prix); }
    b.disabled = !chasse || !!moi.ko || (!libre && moi.pts < p.prix) || (id === "trousse" && moi.pv >= 100);
    b.onclick = () => { feuille.close(); if (p.viser) commencerVisee(id); else utiliser(id); };
    return b;
  });
  ouvrirFeuille("Pouvoirs", el("p", { textContent: chasse ? `Tu as ${moi.pts} pièces.` : "Les pouvoirs s'ouvrent quand la partie commence vraiment." }), el("div", { className: "liste-p" }, ...l));
}
function utiliser(id, lieu) {
  const j = mien(), p = M.POUVOIRS[id]; if (!j?.actif || situation.phase !== "chasse" || moi.ko) return;
  if (id === "piege") { if (!gps.pos) return message("piege", "Position introuvable, réessaie", true); lieu = gps.pos; }
  if (moi.sac[id]) moi.sac[id]--; else if (moi.pts >= p.prix) moi.pts -= p.prix; else return;
  if (id === "trousse") moi.pv = Math.min(100, moi.pv + 50);
  emettre("pouvoir", { p: id, ...(lieu ? { lat: +lieu.lat.toFixed(5), lng: +lieu.lng.toFixed(5) } : {}) });
  if (id !== "blackout") message(id, { scan: "Scan lancé", drone: "Le drone survole le point", piege: "Piège posé", radar: "Radar allumé", bouclier: "Bouclier actif", masque: "Tu es masqué", trousse: "+50 de vie", brouilleur: "Prochaine position brouillée", leurre: "Leurre prêt" }[id]);
  tour();
}
function commencerVisee(id) {
  if (!$("panne").hidden) return message("blackout", "Ta carte est coupée, attends qu'elle revienne", true);
  vise = { id, p: null }; $("viser").hidden = false; $("barre").hidden = true; $("viserok").disabled = true;
  $("viser").firstElementChild.textContent = id === "drone" ? "Touche l'endroit à survoler" : "Touche l'endroit où envoyer le leurre, dans la zone";
}
function viserPoint(p) {
  const z = M.zone(partie, maintenant());
  if (M.distance(p, z) > z.r) { $("viser").firstElementChild.textContent = "Choisis un endroit dans la zone"; return; }
  vise.p = p; $("viserok").disabled = false; calques.vise.setLatLng(p).setRadius(vise.id === "drone" ? M.POUVOIRS.drone.rayon : 15).addTo(carte);
}
function finVisee() { vise = null; $("viser").hidden = true; $("barre").hidden = false; calques.vise?.remove(); }
$("viserannule").onclick = finVisee;
$("viserok").onclick = () => { const v = vise; finVisee(); if (v?.p) utiliser(v.id, v.p); };

const codeActuel = id => M.codeDe(partie, id, situation.joueurs[id].fois);
function monCode() {
  const code = codeActuel(s.moi); let sur = false;
  const b = el("button", { type: "button", className: "gros", textContent: "Je me rends" });
  b.onclick = () => { if (!sur) { sur = true; b.textContent = "Confirmer : je me rends"; return; } feuille.close(); emettre("rendu", {}); tour(); };
  ouvrirFeuille("Ton code", el("div", { className: "moncode", textContent: code }), el("p", { textContent: "Quelqu'un t'a touché ? Montre-lui ce code. Sinon, garde-le secret." }), regle().solo || regle().moitie ? "" : b);
}
function capturer() {
  if (situation.phase !== "chasse") return message(regle().icone, "Attends le début de la partie");
  if (moi.ko) return message("coeur", "Sans vie, tu ne peux pas capturer", true);
  if (camps2 && gps.pos && M.distance(gps.pos, camps2[mien().camp]) > M.distance(gps.pos, camps2[mien().camp === "c" ? "f" : "c"])) return message("drapeau", "Tu ne peux toucher que dans ta moitié de terrain", true);
  const ids = M.cibles(partie, situation, s.moi, maintenant());
  if (!ids.length) return;
  if (mode() === "assassin") return saisirCode(ids[0]);
  const l = ids.map(id => situation.joueurs[id]).map(j => {
    const p = s.positions[j.id], b = el("button", { type: "button", onclick: () => saisirCode(j.id) }, avatar(joueur(j.id)), el("span", {}, nom(j.id), el("small", { textContent: !partie.reglages.noms ? "" : p ? `Vu ${age(maintenant() - p.t)}` : "Pas encore vu" })), el("b"));
    return b;
  });
  ouvrirFeuille("Qui as-tu touché ?", el("div", { className: "liste-p" }, ...l));
}
function saisirCode(id) {
  const i = el("input", { id: "saisie", inputMode: "numeric", maxLength: 4, autocomplete: "off", ariaLabel: "Code à 4 chiffres" }), m = el("p", { textContent: `Entre le code affiché sur le téléphone de ${nom(id)}.` });
  const contenu = [m, i];
  i.oninput = () => {
    i.value = i.value.replace(/\D/g, ""); if (i.value.length < 4) return;
    if (i.value === codeActuel(id)) { feuille.close(); emettre("capture", { cible: id, code: i.value }); tour(); }
    else { i.value = ""; m.textContent = "Ce n'est pas le bon code."; i.classList.remove("secoue"); i.offsetWidth; i.classList.add("secoue"); }
  };
  if (s.entrainement) {
    const r = s.robots()[id]?.pos, d = r && gps.pos ? M.distance(r, gps.pos) : Infinity;
    contenu.push(el("p", { textContent: d < 25 ? `${nom(id)} est touché et te donne son code : ${codeActuel(id)}` : "Trop loin. Approche-toi à moins de 25 m pour toucher ce robot." }));
  }
  ouvrirFeuille(nom(id), ...contenu); i.focus();
}
function listeJoueurs() {
  const u = el("ul", { className: "rangs" }), chef = s.estHote || partie.hote === s.moi, la = id => s.joueurs.some(k => k.id === id);
  const retirer = j => { let sur = false; const b = el("button", { type: "button", className: "retirer", textContent: "Retirer", ariaLabel: `Retirer ${nom(j.id)} de la partie`, onclick: () => { if (!sur) { sur = true; b.textContent = "Confirmer"; return; } emettre("exclure", { id: j.id, hote: true }); feuille.close(); tour(); } }); return b; };
  for (const j of Object.values(situation.joueurs)) u.append(el("li", {}, avatar(joueur(j.id)), el("span", { className: "nom", textContent: nom(j.id) }, el("small", { textContent: !j.actif ? (j.sorti?.cause === "abandon" ? "Parti" : "Éliminé") : j.gele ? "Gelé" : regle().solo ? "En jeu" : CAMP(j.camp) + (j.captures ? `, ${j.captures} capture${j.captures > 1 ? "s" : ""}` : "") + (j.actif && !la(j.id) ? ", déconnecté" : "") })), chef && j.actif && j.id !== s.moi ? retirer(j) : html("span", ic(iconeCamp(j.camp), 34))));
  ouvrirFeuille("Joueurs", u, chef ? el("p", { className: "note", textContent: "Un téléphone est éteint ou quelqu'un est rentré ? Retire ce joueur pour que la partie puisse finir." }) : "");
}
function menuPartie() {
  const hote = s.estHote || partie.hote === s.moi, libre = !enPause();
  Aides.partie([{ texte: "Les règles", action: aide }, { texte: "Les options de cette partie", action: () => ouvrirFeuille("Options", el("div", { className: "puces" }, ...resume(partie.reglages))) },
    mien()?.actif && { texte: "Sons du mode Poche", detail: { coupes: "Coupés", discrets: "Discrets", forts: "Forts" }[sonsPoche()], action: () => reglerPoche(false) },
    libre && mien() && { texte: "J'ai un problème", detail: "Tout le monde s'arrête et voit où tu es.", action: () => arreterJeu(true), sur: true },
    libre && hote && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => arreterJeu(false) },
    hote && { texte: "Arrêter la partie", detail: "Elle s'arrête pour tout le monde.", action: () => { emettre("arret", { hote: true }); tour(); }, sur: true },
    s.entrainement ? { texte: "Quitter", action: sortir } : { texte: "Quitter la partie", detail: "Tu ne pourras pas revenir dans celle-ci.", action: () => { if (mien()?.actif) emettre("abandon"); setTimeout(sortir, 600); }, sur: true }]);
}

/* ---------- Mode poche ---------- */
let appui;
function reglerPoche(entrer) {
  const l = [["coupes", "Coupés", "Rien ne te trahit."], ["discrets", "Discrets", "Un petit son, à entendre de près."], ["forts", "Forts", "Pour entendre à travers la poche."]];
  ouvrirFeuille("Sons du mode Poche", el("p", { textContent: "Ils préviennent quand ta position part, quand la zone rétrécit et quand une caisse tombe." }),
    el("div", { className: "liste-choix" }, ...l.map(([v, t, d]) => { const b = el("button", { type: "button", onclick: () => { garder(SONS_POCHE, { ...lire(SONS_POCHE, {}), [discret() ? "cache" : "chasse"]: v }); if (VOLUMES[v]) Sons.jouer("revele", { volume: VOLUMES[v], force: true }); feuille.close(); if (entrer) poche(true); } }, el("b", { textContent: t }), el("small", { textContent: d })); b.setAttribute("aria-pressed", sonsPoche() === v); return b; })));
}
function poche(oui) { $("noir").hidden = !oui; document.querySelector(".moment")?.remove(); if (oui) { feuille.close(); garderAllume(); } }
$("noir").onpointerdown = () => { appui = setTimeout(() => poche(false), 1000); };
$("noir").onpointerup = $("noir").onpointercancel = $("noir").onpointerleave = () => clearTimeout(appui);
$("noir").oncontextmenu = e => e.preventDefault();

/* ---------- Fin ---------- */
function terminer() {
  if (ecran === "fin") return;
  const e = partie, j = mien(), bravo = M.gagne(e, situation, s.moi);
  clearInterval(boucle); boucle = null; feuille.close(); poche(false); finVisee(); Aides.pause(); $("secours").hidden = $("blanc").hidden = true;
  try { s.position(null); } catch {}
  veille?.release?.().catch(() => {}); veille = null;
  const premiere = !moi.fini;
  if (premiere) {
    moi.fini = true; enregistrer();
    if (j) emettre("bilan", { m: Math.round(moi.m), ...(lire(TRAJET, true) && moi.trace.length > 1 ? { trajet: M.coder(moi.trace, e.reglages.zone) } : {}) });
    if (j && situation.fini.camp && !s.entrainement) Compte.terminer("Fugitif", bravo, { metres: Math.round(moi.m), captures: j.captures });
  }
  arreterGps();
  if (s.entrainement) s.joueurs.forEach(k => { if (k.id !== s.moi && e.equipes[k.id]) k.data.j = [...(k.data.j ?? []), { id: "b" + k.id, type: "bilan", t: maintenant(), donnees: { m: 400 + Math.floor(Math.random() * 500), trajet: M.coder(s.traces()[k.id] ?? [], e.reglages.zone) } }]; });
  montrer("fin"); dessinerFin(true);
  Sons.silence(false); Sons.musique("fugitif"); Sons.fin(e.debut, j && situation.fini?.camp && situation.fini.camp !== "egal" ? bravo : undefined);
  arrets.push(s.ecouter("joueurs", () => { if (ecran === "fin" && partie) { situation = M.situation(partie, journal(), maintenant()); dessinerFin(false); } }));
}
function dessinerFin(tout) {
  const f = $("fin"), e = partie, j = mien(), bravo = M.gagne(e, situation, s.moi), camp = situation.fini?.camp;
  if (tout) {
    const n = situation.fini?.gagnants.length ?? 0, seul = n === 1 ? nom(situation.fini.gagnants[0]) : "", { c: a, f: b2 } = situation.score;
    const temps = n > 1 ? `Le temps est écoulé et ${n} joueurs ont tenu bon.` : seul === "Toi" ? "Tu es le dernier en jeu." : seul ? `${seul} est le dernier en jeu.` : "Plus personne n'est en jeu.";
    const phrases = {
      gel: camp === "c" ? "Tous les fugitifs ont été gelés." : "Il restait au moins un fugitif libre.", sardines: camp === "c" ? "La cachette n'a pas tenu." : situation.chercheurs === 1 ? "Un seul joueur n'a pas trouvé la cachette." : "Le temps est écoulé, la cachette a tenu.",
      drapeau: camp === "egal" ? `Personne ne l'emporte, ${a} partout.` : `L'équipe ${camp === "c" ? "orange" : "turquoise"} gagne ${Math.max(a, b2)} à ${Math.min(a, b2)}.`, bombe: temps, assassin: temps, meteores: temps,
      balises: camp === "f" ? "Toutes les balises ont été activées." : situation.enFuite ? `Le temps est écoulé, il manquait ${e.reglages.balises - Object.keys(situation.balises).length} balise${e.reglages.balises - Object.keys(situation.balises).length > 1 ? "s" : ""}.` : "Tous les fugitifs ont été attrapés.",
    };
    f.innerHTML = `${ic(!camp || camp === "egal" ? regle().icone : iconeCamp(camp), 130)}<h1></h1><p></p><button type="button" class="gros" id="voirfilm" hidden>Revoir la partie en film</button><ul class="rangs"></ul><div id="xp"></div>`;
    $("voirfilm").onclick = () => Film.ouvrir({ partie: e, situation, chasse: M.chasseA(e), nom, regle: regle(), moi: s.moi });
    f.firstChild.classList.add("grand");
    f.children[1].textContent = !camp ? "Partie arrêtée" : camp === "egal" ? "Égalité" : !j ? "Partie terminée" : bravo ? "Victoire !" : "Défaite";
    f.children[2].textContent = !camp ? "Cette partie ne compte pas dans les statistiques." : phrases[mode()] ?? (camp === "c" ? "Tous les fugitifs ont été attrapés." : situation.enFuite > 1 ? `Le temps est écoulé et ${situation.enFuite} fugitifs ont survécu.` : "Le temps est écoulé et un fugitif a survécu.");
    try { if (j && camp && !s.entrainement && typeof Passe !== "undefined") $("xp").append(Passe.bilan()); } catch (x) { console.error(x); }
    if (s.estHote) f.append(el("button", { type: "button", className: "gros fort", textContent: "Rejouer", onclick: () => { camps = {}; s.rejouer(); } }));
    else f.append(el("p", { className: "note", textContent: "L'hôte peut relancer une partie." }));
    f.append(el("button", { type: "button", className: "lien", textContent: "Quitter", onclick: sortir }));
  }
  $("voirfilm").hidden = !Object.values(situation.bilans).some(b => b.trajet?.length > 3);
  // Les vainqueurs d'abord, puis par temps de survie ou nombre de captures. Aucun score.
  const survie = k => mode() === "drapeau" ? k.captures : mode() === "sardines" ? -(k.rejoint ?? (k.depart === "f" ? 0 : Infinity)) : k.depart === "f" ? (k.sorti?.t ?? Infinity) : k.captures;
  const l = Object.values(situation.joueurs).sort((a, b) => M.gagne(e, situation, b.id) - M.gagne(e, situation, a.id) || (a.depart === b.depart ? (survie(b) > survie(a)) - (survie(b) < survie(a)) : a.depart === "f" ? -1 : 1));
  const honneurs = situation.fini?.camp ? M.titres(e, situation) : {};
  f.querySelector(".rangs").replaceChildren(...l.map(k => {
    const d = [], b = situation.bilans[k.id];
    const apres = quand => `après ${Math.max(1, Math.round((quand - M.chasseA(e)) / 60000))}\u00a0min`;
    if (k.sorti) d.push(`${{ abandon: "parti", zone: "perdu hors zone", bombe: "explosé", meteore: "touché par une météorite" }[k.sorti.cause] ?? (mode() === "assassin" ? "éliminé" : "pris")} ${apres(k.sorti.t)}`);
    else if (k.gele) d.push("gelé");
    else if (mode() === "sardines") d.push(k.rejoint ? `a trouvé ${apres(k.rejoint)}` : k.depart === "f" ? "première cachette" : "cherchait encore");
    else if (k.depart === "f" && !["drapeau", "balises"].includes(mode())) d.push("a survécu");
    const compter = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
    if (["cavale", "contagion", "solo", "gel", "balises"].includes(mode()) ? k.depart === "c" || k.captures : k.captures && mode() !== "sardines") d.push(compter(k.captures, { bombe: "passe", assassin: "élimination", drapeau: "adversaire touché" }[mode()] ?? "capture").replace("adversaire touchés", "adversaires touchés"));
    if (k.balises) d.push(compter(k.balises, "balise"));
    if (k.sauvetages) d.push(compter(k.sauvetages, "sauvetage"));
    if (b) d.push(metres(b.m));
    return el("li", { className: k.id === s.moi ? "toi" : "" }, avatar(joueur(k.id)), el("span", { className: "nom", textContent: nom(k.id) }, el("small", { textContent: [...(regle().solo ? [] : [CAMP(k.depart)]), ...d].join(", ") }), honneurs[k.id] ? el("em", { textContent: honneurs[k.id][0], title: honneurs[k.id][1] }) : ""),
      M.gagne(e, situation, k.id) ? html("span", ic("trophee", 36)) : html("span", ic(iconeCamp(k.depart), 32), "perdu"));
  }));
}
{ const c = new URLSearchParams(location.search).get("code"); if (c) $("code").value = c.slice(0, 6).toUpperCase(); if (c) ouvrirConnexion(); else accueillir(); if (c && Salon.enSuite && Compte.moi().pseudo) connecter(() => Salon.rejoindre(c, "fugitif", 16)); }
}
