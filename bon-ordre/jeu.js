// Les écrans du téléphone pour « Le bon ordre ». Les règles sont dans moteur.js, les listes dans listes.js, l'écran TV dans ecran.js.
{
const JEU = "Le bon ordre", MIN = 2, MAX = 10, CLE = "longduzeub.bonordre", LETTRES = "ABCDE", RETARD = 2500;
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), page = document.querySelector("main.page");

/* ---------- Mémoire du téléphone ---------- */
const THEMES = Object.keys(LISTES);
let memo = { themes: THEMES, total: 8, duree: 45, vues: [], comptee: "", copie: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => LISTES[t]); if (!memo.themes.length) memo.themes = [...THEMES];
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, rang = i => i ? `${i + 1}e` : "1er";
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
// La photo d'un élément. Si elle manque, la case reste simplement sans photo.
const photo = nom => el("img", { class: "photo", src: `images/${Moteur.image(nom)}.jpg`, alt: "", draggable: "false", onerror: ev => ev.target.remove() });
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; page.classList.remove("presse"); scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }
const attendre = texte => el("div", { class: "vide" }, el("img", { src: "../commun/objets/bon-ordre.png", alt: "" }), el("p", {}, texte));

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#b7603a", photo: "../commun/photos/bon-ordre.jpg", film: { src: "../commun/scenes/bon-ordre", bruits: [[.14, "elan"], [.86, "brique"], [1.02, "brique"], [1.18, "brique"], [1.36, "elan"], [1.84, "brique"], [2.04, "brique"], [2.24, "brique"], [2.4, "piece"]] }, nom: "Le bon ordre", phrase: "Tout le monde classe, la TV montre qui s'est planté.", detail: `De ${MIN} à ${MAX} joueurs, avec une TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })], liens: [{ texte: "Comment jouer", action: regles }, { texte: "Crédits des photos", action: () => { location.href = "credits.html"; } }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["La TV montre cinq choses à classer, par exemple du plus léger au plus lourd.",
    "Fais glisser les cinq sur ton téléphone, puis valide avant la fin du temps.",
    "La TV dévoile le bon ordre ligne par ligne, avec les réponses de chacun.",
    `Tu marques 1 point par élément à sa place, et ${Moteur.BONUS} de plus pour un sans-faute. La dernière manche compte double.`]),
    bouton("Compris", () => fenetre.close(), "fort"));
}
function options(zone, salon) {
  if (salon) { // appelé chez tout le monde à l'entrée dans la salle d'attente : la liaison avec la TV se prépare tout de suite
    const tele = el("p", { class: "tele" }), choix = el("div"); zone.replaceChildren(tele, choix); zone.classList.add("options");
    Tele.lier(salon).quand("tv", ({ lien }) => tele.replaceChildren(...(lien === "absente" ? ["Sur la TV, ouvre ", el("b", {}, Salon.adresseTV), " et entre le code ", el("b", {}, salon.code), "."] : [el("b", {}, "La TV est prête.")])));
    zone = choix;
  }
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte), redessiner = () => { garder(); options(zone); };
  const choix = (cle, valeurs, nom) => el("div", { class: "puces egales" }, valeurs.map(n => puce(nom(n), memo[cle] === n, () => { memo[cle] = n; redessiner(); })));
  zone.classList.add("options");
  zone.replaceChildren(el("h2", {}, "Nombre de manches"), choix("total", [5, 8, 12], String), el("h2", {}, "Temps pour classer"), choix("duree", [30, 45, 60], n => `${n} s`),
    el("h2", {}, "Thèmes"), el("div", { class: "puces" }, THEMES.map(t => puce(t, memo.themes.includes(t), () => {
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t]; if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))));
}

/* ---------- Partie ---------- */
let s = null, L = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, zoneBas = null, pile = null;
const E = () => L?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "bon-ordre", titre: JEU, min: MIN, max: MAX, reglages: options, tv: true }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); preparer(); L.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  L.quand("etat", suivre); s.ecouter("canaux", battre);
  s.ecouter("hote", () => { arbitre = null; suivre(); pied(); });
  s.ecouter("joueurs", () => { suivre(); pied(); battre(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux centre" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; if (fenetre.open) fenetre.close(); montrer(JEU, attendre("La partie commence…")); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { eveil(); battre(); });
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux centre" }, "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = etat => L.ecrire(etat, { canaux: { arbitre: { membres: [], data: arbitre } } });
function demarrer() {
  const toutes = memo.themes.flatMap(theme => LISTES[theme].map(l => ({ ...l, theme }))), listes = Moteur.tirer(toutes, memo.vues, memo.total), jouees = listes.map(l => l.sujet + l.q);
  memo.vues = [...memo.vues.filter(q => !jouees.includes(q)), ...jouees]; garder();
  const p = Moteur.creer({ gens: s.joueurs, listes, total: memo.total, duree: memo.duree, maintenant: L.maintenant() + 1500 });
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150); // un nouvel hôte peut attendre un instant les données secrètes
  const a = secret(); if (!a) return; const e = structuredClone(E()); if (agir(e, a) !== false) return publier(e);
}
const presents = () => s.joueurs.map(j => j.id);
const recevoir = ({ de, type, data }) => type === "copie" && changer((e, a) => { if (!Moteur.rendre(e, a, de, data ?? {})) return false; if (Moteur.complet(e, presents())) Moteur.reveler(e, a, L.maintenant()); });
const continuer = () => { const n = E().numero; return changer((e, a) => e.phase === "resultat" && e.numero === n ? Moteur.suivante(e, a, L.maintenant() + 1000) : false); };

/* ---- Le temps qui passe : quatre fois par seconde, sans rien écrire en ligne */
let occupe = false;
function battre() {
  const e = E(); if (!s || s.phase !== "jeu" || !e?.phase) return;
  if (e.phase === "classer") {
    const reste = e.fin - L.maintenant(), barre = scene.querySelector(".temps i");
    if (barre) { barre.style.transform = `scaleX(${Math.max(0, Math.min(1, reste / 1000 / e.duree))})`; page.classList.toggle("presse", reste < 10000 && !rendue(e)); Sons.decompte(cle, Math.ceil(reste / 1000)); }
    if (reste <= 0 && !rendue(e)) rendre();
    else if (copie(e).rendue && !e.faits.includes(s.moi) && Date.now() - remise > 4000) remettre(copie(e)); // l'hôte ne l'a pas encore reçue
    if (s.estHote && !occupe && (reste < -RETARD || s.joueurs.some(j => j.moi) && Moteur.complet(e, presents()))) { occupe = true; changer((x, a) => x.phase === "classer" && x.numero === e.numero ? Moteur.reveler(x, a, L.maintenant()) : false).finally(() => occupe = false); }
  } else if (e.phase === "resultat" && cle.endsWith("suspense") && devoile(e)) suivre();
}
setInterval(battre, 250);
const devoile = e => L.maintenant() - e.revele >= Moteur.finReveal;

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E();
  if (e?.attente) return;
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = [e.id, e.numero, e.phase, e.phase === "resultat" && !devoile(e) ? "suspense" : ""].join();
  if (c === cle) return pied();
  cle = c; if (fenetre.open) fenetre.close(); Sons.commun(e.phase === "classer" ? "envoye" : e.phase === "fin" ? null : devoile(e) ? "revele" : "suspense"); zoneBas = el("div", { class: "bas" });
  if (e.phase === "classer") classer(e); else if (e.phase === "fin") fin(e); else if (devoile(e)) resultat(e);
  else montrer(entete(e), attendre(L.lienTV === "absente" ? "Le bon ordre arrive…" : "Regarde la TV !"));
  pied(); battre();
}
const entete = e => `Manche ${e.numero} sur ${e.total}${e.double ? ", points doublés" : ""}`;

// Ma copie : l'ordre des éléments de haut en bas. Elle reste sur le téléphone jusqu'à la validation.
function copie(e) { if (memo.copie?.id !== e.id || memo.copie.numero !== e.numero) memo.copie = { id: e.id, numero: e.numero, ordre: [0, 1, 2, 3, 4], rendue: false }; return memo.copie; }
const rendue = e => copie(e).rendue || e.faits.includes(s.moi);
function rendre() {
  const e = E(), c = copie(e); if (e.phase !== "classer" || rendue(e) || !e.gens.some(j => j.id === s.moi)) return;
  lacher?.(); Sons.jouer("envoye"); c.rendue = true; garder(); pied();
  remettre(c);
}
let remise = 0;
function remettre(c) { remise = Date.now(); L.envoyer("hote", "copie", { id: c.id, numero: c.numero, ordre: c.ordre }); }
let lacher = null;
function classer(e) {
  const c = copie(e); pile = el("ol", { class: "pile", "aria-label": e.q });
  const tuiles = e.noms.map((nom, i) => el("li", { class: "tuile e" + i, tabindex: 0 }, photo(nom), el("b", {}, LETTRES[i]), el("span", {}, nom), el("i")));
  const poser = () => c.ordre.forEach((x, i) => { const t = tuiles[x]; if (!t.classList.contains("prise")) t.style.setProperty("--y", `calc((100% + 8px) * ${i})`); t.setAttribute("aria-label", `${e.noms[x]}, ${rang(i)}`); });
  const deplacer = (x, vers) => { const de = c.ordre.indexOf(x); if (vers === de || vers < 0 || vers > 4) return; c.ordre.splice(vers, 0, c.ordre.splice(de, 1)[0]); Sons.jouer("carte", { volume: .6 }); poser(); };
  tuiles.forEach((t, x) => {
    t.onkeydown = ev => { const d = { ArrowUp: -1, ArrowDown: 1 }[ev.key]; if (d && !rendue(e)) { ev.preventDefault(); deplacer(x, c.ordre.indexOf(x) + d); garder(); } };
    t.onpointerdown = ev => {
      if (rendue(e) || lacher || ev.button) return; ev.preventDefault();
      const pas = pile.clientHeight / 5, depart = c.ordre.indexOf(x) * pas, y0 = ev.clientY; try { t.setPointerCapture(ev.pointerId); } catch {}
      t.classList.add("prise"); t.style.setProperty("--y", depart + "px");
      const bouger = v => { if (v.pointerId !== ev.pointerId) return; const y = Math.max(-pas * .3, Math.min(pas * 4.3, depart + v.clientY - y0)); t.style.setProperty("--y", y + "px"); deplacer(x, Math.max(0, Math.min(4, Math.round(y / pas)))); };
      lacher = v => { if (v && v.pointerId !== ev.pointerId) return; lacher = null; t.onpointermove = t.onpointerup = t.onpointercancel = null; t.classList.remove("prise"); poser(); garder(); };
      t.onpointermove = bouger; t.onpointerup = t.onpointercancel = lacher;
    };
  });
  poser(); pile.append(...tuiles);
  montrer(entete(e), el("p", { class: "sujet" }, e.sujet), el("h2", {}, e.q), el("div", { class: "temps" }, el("i")), el("p", { class: "bout" }, e.de), pile, el("p", { class: "bout" }, e.a), zoneBas);
}
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return; const hote = fiche(s.hote).pseudo;
  if (e.phase === "classer") {
    const fait = rendue(e), manque = s.joueurs.filter(j => !e.faits.includes(j.id) && !(j.moi && fait) && e.gens.some(g => g.id === j.id)); pile.classList.toggle("rendu", fait);
    zoneBas.replaceChildren(fait ? el("p", { role: "status" }, !manque.length ? "Tout le monde a validé !" : manque.length > 3 ? `Validé ! Il manque ${manque.length} joueurs.` : `Validé ! On attend ${liste(manque.map(j => j.pseudo))}.`) : bouton("Valider", rendre, "fort"));
  } else if (e.phase === "resultat") zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Manche suivante" : "Voir le podium", ev => { ev.currentTarget.disabled = true; continuer(); }, "fort") : el("p", {}, `${hote} lance la suite.`));
  else zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; L.ecrire({ attente: true }).then(() => s.rejouer()).catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${hote} peut relancer une partie.`));
}
function resultat(e) {
  for (const nom of e.ensuite ?? []) new Image().src = `images/${nom}.jpg`;
  const c = e.copies[s.moi], n = Moteur.justes(c, e.ordre), g = e.gains[s.moi] ?? 0; if (c) Sons.jouer(n ? "piece" : "faux", { dans: .4, volume: .7 });
  montrer(entete(e), el("p", { class: "gain long" + (n === Moteur.N ? " parfait" : "") }, `+${g}`, el("small", {}, !c ? "Ta réponse n'est pas arrivée à temps." : n === Moteur.N ? "Sans faute !" : n ? `${n} sur ${Moteur.N} à la bonne place` : "Tout est à côté !")),
    el("ol", { class: "liste juste" }, e.ordre.map((x, i) => { const mis = c?.indexOf(x); return el("li", {}, el("span", { class: "vignette e" + x }, photo(e.noms[x]), el("b", {}, LETTRES[x])), el("div", {}, el("b", {}, e.noms[x]), el("small", {}, e.valeurs[x])), c && el("em", { class: mis === i ? "oui" : "" }, mis === i ? "Bien vu" : `Tu l'as mis ${rang(mis)}`)); })), zoneBas);
}
function fin(e) {
  Sons.fin(e.id, e.gagnants.includes(s.moi));
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi], parfaits: e.parfaits[s.moi] ?? 0 }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const g = e.gagnants, noms = g.map(id => id === s.moi ? "Toi" : fiche(id).pseudo), ordre = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]);
  montrer("Classement", g.length > 0 && el("div", { class: "vide long", style: "margin:8px auto 14px!important" }, avatar(g.includes(s.moi) ? s.moi : g[0], "geant")),
    el("h2", { class: "long", style: "margin-bottom:16px" }, !g.length ? "Tout le monde s'est planté" : g.length > 1 ? `${liste(noms)}, à égalité` : g[0] === s.moi ? "Tu gagnes la partie !" : `${noms[0]} gagne la partie`),
    el("ol", { class: "liste final" }, ordre.map(j => el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("b", {}, fiche(j.id).pseudo), el("strong", {}, pl(e.points[j.id], "point"))))), bilan, zoneBas);
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
