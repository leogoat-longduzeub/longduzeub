// Les écrans de « Petit bac express ». Les règles sont dans moteur.js, les thèmes dans themes.js.
{
const JEU = "Petit bac express", MIN = 2, MAX = 12, MAISON = "Nos thèmes", CLE = "longduzeub.petitbac";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
let memo = { themes: Object.keys(THEMES), manches: 3, parManche: 4, duree: 60, dures: false, speciales: true, defense: true, maison: [], vus: [], comptee: "", feuille: null, vote: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => THEMES[t] || t === MAISON && memo.maison.length);
if (!memo.themes.length) memo.themes = Object.keys(THEMES);
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const svg = (chemin, plein) => { const e = el("span", { class: "ic" }); e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${plein ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${chemin}</svg>`; return e; };
const COEUR = '<path d="M12 20.500C5 15.500 2.500 12 2.500 8.500a5 5 0 0 1 9.500-2 5 5 0 0 1 9.500 2c0 3.500-2.500 7-9.500 12Z"/>', CROIX = '<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>';
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const dormir = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#1d5b47", photo: "../commun/photos/petit-bac.jpg", film: { src: "../commun/scenes/petit-bac", net: true, bruits: [[.26, "brique"], [.56, "brique"], [.82, "brique"], [1.10, "brique"], [1.44, "brique"], [1.72, "brique"]] }, nom: "Petit bac express", phrase: "Une lettre, des thèmes débiles, et le groupe juge.", detail: `De ${MIN} à ${MAX} joueurs, avec ou sans TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: MAISON, action: () => maison() }] }));
}
function regles() {
  const image = "../commun/objets/petit-bac.png";
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image, texte: "Une lettre est tirée. Trouve pour chaque thème une réponse qui commence par elle." },
    { image, texte: "Dès que quelqu'un a tout rempli, il reste 10 secondes aux autres." },
    { image, texte: "Les réponses s'affichent sans nom. Barre celles que tu refuses, donne un cœur à ta préférée." },
    { image, texte: "Une réponse va tomber ? Son auteur la défend à voix haute, puis on revote." },
    { image, texte: "2 points par réponse acceptée, 1 si quelqu'un a eu la même, et 1 de plus pour la plus aimée." }]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Nos thèmes ---------- */
function maison(apres = () => {}) {
  const champ = el("input", { class: "champ", id: "nouveau", maxlength: 80, autocomplete: "off", placeholder: "Une phrase de Léo en soirée", enterkeyhint: "done" });
  const mot = el("p", { class: "doux", role: "status" }), ul = el("ul", { class: "liste maison" });
  const dessiner = () => {
    mot.textContent = memo.maison.length ? "" : "Vos amis, vos profs, vos blagues. Ils restent sur ce téléphone.";
    ul.replaceChildren(...memo.maison.map((t, i) => el("li", {}, el("span", {}, t), el("button", { type: "button", "aria-label": "Effacer : " + t, onclick() { memo.maison.splice(i, 1); if (!memo.maison.length) { memo.themes = memo.themes.filter(x => x !== MAISON); if (!memo.themes.length) memo.themes = Object.keys(THEMES); } garder(); dessiner(); apres(); } }, "×"))));
  };
  const ajouter = e => {
    e.preventDefault(); let t = champ.value.trim().replace(/\s+/g, " ");
    if (!t) return champ.focus(); t = t[0].toUpperCase() + t.slice(1);
    if (memo.maison.includes(t)) { mot.textContent = "Ce thème est déjà dans la liste."; return; }
    memo.maison.unshift(t); if (!memo.themes.includes(MAISON)) memo.themes = [...memo.themes, MAISON];
    champ.value = ""; garder(); dessiner(); champ.focus(); apres();
  };
  dessiner();
  ouvrir(el("h2", {}, MAISON), el("form", { onsubmit: ajouter }, el("label", { for: "nouveau" }, "Trouve…"), champ, el("button", { class: "btn fort" }, "Ajouter")), mot, ul, bouton("Fermer", () => fenetre.close()));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const permis = t => t !== "Trash" || !Salon.toutPublic(); // la soirée « Tout public »
const actifs = () => { const l = memo.themes.filter(permis); return l.length ? l : Object.keys(THEMES).filter(permis); };
const reserve = () => [...new Set(actifs().flatMap(t => t === MAISON ? memo.maison : THEMES[t] ?? []))];
const minutes = v => Math.round(v.manches * (10 + v.duree * .8 + v.parManche * 32) / 60), DUREES = { Rapide: { manches: 3, parManche: 3, duree: 45 }, Normal: { manches: 3, parManche: 4, duree: 60 }, Longue: { manches: 5, parManche: 5, duree: 60 } };
function options(zone, salon) {
  if (salon) { // appelé chez tout le monde à l'entrée dans la salle d'attente : la liaison avec la TV se prépare tout de suite
    const tele = el("p", { class: "tele" }), choix = el("div"); zone.replaceChildren(tele, choix); zone.classList.add("options");
    Tele.lier(salon).quand("tv", ({ lien }) => tele.replaceChildren(...(lien === "absente" ? ["Une TV ? Ouvre ", el("b", {}, Salon.adresseTV), " et entre le code ", el("b", {}, salon.code), ". Sinon, tout se joue sur les téléphones."] : [el("b", {}, "La TV est prête.")])));
    zone = choix;
  }
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  const choix = (cle, l, unite = "") => el("div", { class: "puces egales" }, l.map(n => puce(n + unite, memo[cle] === n, () => { memo[cle] = n; redessiner(); })));
  zone.classList.add("options");
  const bascule = (cle, nom, detail) => el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo[cle]), onclick() { memo[cle] = !memo[cle]; redessiner(); } }, el("span", {}, el("b", {}, nom), el("small", {}, detail)), el("i"));
  zone.replaceChildren(
    Aides.formules(Object.entries(DUREES).map(([nom, valeurs]) => ({ nom, detail: `${minutes(valeurs)} min environ`, valeurs })), memo, v => { Object.assign(memo, v); redessiner(); }),
    el("p", { class: "doux" }, "À plus de 8 joueurs, il y a un thème de moins par manche."),
    el("h2", {}, "Nombre de manches"), choix("manches", [3, 5, 8]),
    el("h2", {}, "Thèmes par manche"), choix("parManche", [3, 4, 5]),
    el("h2", {}, "Temps par manche"), choix("duree", [45, 60, 90], " s"),
    ...Salon.choixAmbiance(redessiner), el("h2", {}, "Genres de thèmes"),
    el("div", { class: "puces" }, [...Object.keys(THEMES), MAISON].filter(permis).map(t => puce(t === MAISON ? `${t} (${memo.maison.length})` : t, actifs().includes(t), () => {
      if (t === MAISON && !memo.maison.length) return maison(redessiner);
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.some(permis)) memo.themes = l; else signaler("Garde au moins un genre."); redessiner();
    }))),
    bouton("Écrire nos thèmes", () => maison(redessiner), "lien"),
    bascule("speciales", "Manches spéciales", "Une manche sur deux : deux lettres au choix, trois mots, ou une lettre interdite."),
    bascule("defense", "Droit de se défendre", "Avant de tomber, une réponse est défendue à voix haute. À partir de 3 joueurs."),
    bascule("dures", "Lettres difficiles", "Ajoute I, K, Q, U, W, Y et Z."));
}

/* ---------- Partie ---------- */
let s = null, L = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false, zoneBas = null, horloge = 0;
const E = () => L?.etat, heure = () => E()?.pause || L.maintenant(), // en pause, le temps est arrêté partout
   fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const presents = () => s.joueurs.map(j => j.id);

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "petit-bac", titre: JEU, min: MIN, max: MAX, reglages: options, tv: true, memoire: () => ({ vues: memo.vus, maison: memo.maison }) }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); arbitre = null; preparer(); L.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  L.quand("etat", suivre);
  s.ecouter("hote", () => { arbitre = null; suivre(); pied(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase === "vote") pied(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  clearInterval(horloge); horloge = setInterval(tic, 200);
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; clearInterval(horloge); Aides.pause(); veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; zoneBas = null; if (fenetre.open) fenetre.close(); montrer(JEU, el("div", { class: "vide" }, el("img", { src: "../commun/objets/petit-bac.png", alt: "", width: 110, height: 110 }), el("p", {}, "L'hôte tire une lettre…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => {
  eveil();
  // Téléphone mis en veille en pleine manche : ce qui est déjà écrit part tout de suite.
  if (document.hidden && s && E()?.phase === "ecrire" && heure() > E().debut && !feuille(E()).envoyee && feuille(E()).textes.some(Boolean)) envoyerFeuille(E(), false);
});
const quitter = () => { const p = s; s = null; p.quitter(); quitterEcran(); };
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); const e = E(), joue = s.phase === "jeu" && e?.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, s.estHote && joue && !e.pause && pausable(e) && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: arreter },
    s.estHote && joue && { texte: "Terminer la partie", detail: "On passe tout de suite au classement.", action: () => changer(x => { delete x.pause; Moteur.finir(x); }), sur: true },
    { texte: "Quitter", detail: "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie.", action: quitter, sur: true }]);
};
const pausable = e => e.phase !== "ecrire" || L.maintenant() > e.debut; // pas pendant le tirage de la lettre
const arreter = () => changer(e => e.pause || e.phase === "fin" || !pausable(e) ? false : void (e.pause = L.maintenant()));

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = etat => { const canaux = { arbitre: { membres: [], data: arbitre } }; return (etat ? L.ecrire(etat, { canaux }) : s.ecrireTout({ canaux })).catch(rate); };
function demarrer() {
  const parManche = s.joueurs.length > 8 ? Math.max(3, memo.parManche - 1) : memo.parManche;
  const tous = reserve(), p = Moteur.creer({ gens: s.joueurs, themes: Salon.glisser(s, Moteur.tirer(tous, [...Salon.dejaVues(s, tous), ...memo.vus], memo.manches * parManche), memo.manches * parManche), manches: memo.manches, parManche, duree: memo.duree, dures: memo.dures, speciales: memo.speciales, defense: memo.defense, maintenant: L.maintenant() });
  const joues = p.arbitre.themes.slice(0, p.etat.manches * p.etat.parManche);
  memo.vus = [...memo.vus.filter(t => !joues.includes(t)), ...joues].slice(-400); garder();
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : false ne change rien, "secret" n'envoie que les secrets.
// Un nouvel hôte peut attendre un instant avant de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await dormir(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()), r = agir(e, a);
  if (r !== false) return publier(r === "secret" ? null : e);
}
function recevoir({ de, type, data }) {
  if (type === "reponses") return changer((e, a) => {
    const r = Moteur.repondre(e, a, de, data ?? {}, heure()); if (r === false) return false;
    if (Moteur.pret(e, a, presents(), heure())) { Moteur.depouiller(e, a, heure()); return true; } return r;
  });
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data ?? {})) return false; if (Moteur.complet(e, presents())) Moteur.clore(e, a, heure()); });
  if (type === "defense") return changer((e, a) => { if (!Moteur.juger(e, a, de, data ?? {})) return false; if (Moteur.entendu(e, presents(), heure())) Moteur.conclure(e, a, heure()); });
}
// Fin du temps, ou départ d'un joueur que tout le monde attendait.
let occupe = false;
function surveiller(e) {
  const a = secret(); if (!a || e.pause || occupe || !s.joueurs.some(j => j.moi)) return;
  const changer1 = f => { occupe = true; changer(f).finally(() => occupe = false); };
  if (Moteur.pret(e, a, presents(), heure())) changer1((x, a) => Moteur.pret(x, a, presents(), heure()) ? Moteur.depouiller(x, a, heure()) : false);
  else if (Moteur.complet(e, presents())) changer1((x, a) => Moteur.complet(x, presents()) ? Moteur.clore(x, a, heure()) : false);
  else if (Moteur.entendu(e, presents(), heure())) changer1((x, a) => Moteur.entendu(x, presents(), heure()) ? Moteur.conclure(x, a, heure()) : false);
}
const continuer = e => ev => { ev.currentTarget.disabled = true; changer((x, a) => x.phase === e.phase && x.manche === e.manche && x.theme === e.theme ? Moteur.suite(x, a, heure()) : false); };

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (e?.attente) return;
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = [e.id, e.manche, e.phase, e.theme].join(), direct = [[e.id, e.manche, "vote", e.theme].join(), [e.id, e.manche, "defense", e.theme].join()].includes(cle);
  Aides.pause({ oui: e.pause, hote: s.estHote, reprendre: () => changer(x => Moteur.reprendre(x, L.maintenant())) });
  if (c === cle) { if (e.phase === "vote" || e.phase === "defense") pied(); else if (e.phase === "ecrire") { chrono(); pied(); } return; }
  cle = c; if (fenetre.open) fenetre.close(); Sons.commun({ vote: "papier", verdict: "revele", defense: "cloche", manche: "nouvelle" }[e.phase]);
  if (e.phase === "ecrire") heure() < e.debut - 300 ? tambour(e, c) : ecrire(e);
  else if (e.phase === "vote") voter(e); else if (e.phase === "defense") defense(e); else if (e.phase === "verdict") verdict(e, direct); else if (e.phase === "manche") manche(e); else fin(e);
}
const entete = e => `Manche ${e.manche} sur ${e.manches}`;
const carre = e => el("b", { class: "lettre" + (e.special?.type === "deux" ? " double" : "") }, e.special?.type === "deux" ? e.lettre + e.special.lettre : e.lettre);
const regle = e => e.special && el("p", { class: "speciale" }, Moteur.consigne(e.special));
const attente = texte => el("p", { role: "status" }, texte);

// La lettre tourne, ralentit, puis s'arrête.
async function tambour(e, c) {
  const l = el("b", { class: "lettre geante" }, e.lettre), mot = el("p", { class: "doux" }, "La lettre est…");
  zoneBas = null; montrer(entete(e), el("div", { class: "vide" }, mot, l, regle(e), el("ul", { class: "apercu" }, e.themes.map(t => el("li", {}, t)))));
  const fin = e.debut - 1500, lettres = Moteur.FACILES;
  if (!calme.matches) while (s && cle === c && heure() < fin) { l.textContent = lettres[Moteur.hasard(lettres.length)]; Sons.commun("suspense", { volume: .6 }); await dormir(60 + 140 * Math.max(0, 1 - (fin - heure()) / 2000)); }
  if (cle !== c) return;
  l.textContent = carre(e).textContent; l.classList.toggle("double", e.special?.type === "deux"); l.classList.add("fixe"); Sons.commun("revele"); mot.textContent = "La lettre est";
  await dormir(Math.max(0, e.debut - heure())); if (s && cle === c) { Sons.commun("depart"); ecrire(E()); }
}

/* Ma feuille reste sur mon téléphone tant que la manche n'est pas finie. */
function feuille(e) {
  if (memo.feuille?.id !== e.id || memo.feuille.manche !== e.manche) memo.feuille = { id: e.id, manche: e.manche, textes: e.themes.map(() => ""), envoyee: false };
  return memo.feuille;
}
const remplie = e => feuille(e).textes.every(t => t.trim() && Moteur.bonne(t, e));
function ecrire(e) {
  const f = feuille(e), champs = e.themes.map((t, i) => {
    const alerte = el("small", { id: "alerte" + i, role: "status" }), champ = el("input", { class: "champ", id: "r" + i, maxlength: Moteur.LONG, autocomplete: "off", autocorrect: "off", spellcheck: "false", placeholder: carre(e).textContent.split("").join(" ou ") + "…", "aria-describedby": "alerte" + i, enterkeyhint: i < e.themes.length - 1 ? "next" : "done", disabled: f.envoyee });
    champ.value = f.textes[i];
    const verifier = tout => { const v = champ.value.trim(), souci = v && Moteur.souci(v, e), ok = !souci; if (ok || tout) alerte.textContent = souci || ""; champ.classList.toggle("faux", !ok && !!alerte.textContent); champ.classList.toggle("bon", !!v && ok); };
    champ.oninput = () => { f.textes[i] = champ.value; garder(); verifier(champ.value.trim().length > 2 && e.special?.type !== "trois"); pied(); };
    champ.onblur = () => verifier(true);
    champ.onkeydown = ev => { if (ev.key !== "Enter") return; ev.preventDefault(); const vide = champs.map(b => b.querySelector("input")).find((x, k) => k > i && !x.value.trim()); vide ? vide.focus() : champ.blur(); };
    verifier(true);
    return el("div", { class: "theme" }, el("label", { for: "r" + i }, t), champ, alerte);
  });
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), el("div", { class: "barre" }, carre(e), el("div", { class: "milieu" }, el("div", { class: "piste" }, el("i")), el("p", { class: "presse", hidden: true, role: "status" })), el("span", { class: "temps", role: "timer" })), regle(e), ...champs, zoneBas);
  chrono(); pied(); Aides.astuce("petitbac.ecrire", "Les petits mots ne comptent pas : « une girafe » marche pour la lettre G.");
}
function chrono() {
  const e = E(), t = scene.querySelector(".temps"); if (!t || e.phase !== "ecrire") return;
  const reste = Math.max(0, e.fin - heure()), n = Math.ceil(reste / 1000), texte = String(n);
  if (t.textContent !== texte) { t.textContent = texte; t.closest(".barre").classList.toggle("vite", n <= 10); Sons.decompte(cle, n); }
  scene.querySelector(".piste i").style.transform = `scaleX(${Math.min(1, reste / (e.duree * 1000))})`;
  alarme(e.premier && n > 0 && n <= 10 && !e.pause ? "coeur" : n <= 10 ? "fin" : "");
  const p = scene.querySelector(".presse");
  if (e.premier && p.hidden) { p.hidden = false; Sons.commun("cloche"); p.textContent = e.premier === s.moi ? "Tu as fini en premier !" : `${fiche(e.premier).pseudo} a fini, plus que 10 secondes !`; }
}
// Le bord de l'écran rougit à la fin du temps. Après la cloche, il bat comme un cœur.
function alarme(nom) { if (document.body.dataset.alarme !== nom) document.body.dataset.alarme = nom; }
let remise = 0;
function envoyerFeuille(e, fini) {
  const f = feuille(e); if (f.envoyee) return;
  if (fini) { Sons.jouer("envoye"); f.envoyee = true; garder(); document.activeElement?.blur?.(); for (const c of scene.querySelectorAll(".theme input")) c.disabled = true; pied(); }
  remise = Date.now(); L.envoyer("hote", "reponses", { manche: e.manche, textes: f.textes, fini });
}
function tic() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.phase) return;
  if (e.phase === "ecrire" && heure() >= e.debut) {
    if (!document.hidden) chrono();
    const f = feuille(e); if (heure() >= e.fin && !f.envoyee) envoyerFeuille(e, true);
    else if (f.envoyee && !e.rendus.includes(s.moi) && Date.now() - remise > 4000) { remise = Date.now(); L.envoyer("hote", "reponses", { manche: e.manche, textes: f.textes, fini: true }); } // l'hôte ne l'a pas encore reçue
  }
  if (e.phase !== "ecrire") alarme("");
  if (e.phase === "defense") parler(e);
  if (e.phase === "vote" && memo.vote?.cle === cleVote(e) && !e.faits.includes(s.moi) && Date.now() - remise > 4000) { remise = Date.now(); L.envoyer("hote", "vote", memo.vote.data); }
  if (s.estHote) surveiller(e);
}
// Sur iPhone, le clavier fait glisser la page : la lettre et le temps suivent la partie visible.
const vue = (Sons.hote() ?? window).visualViewport, suivreVue = () => document.documentElement.style.setProperty("--vue", Math.max(0, vue.offsetTop) + "px");
vue?.addEventListener("scroll", suivreVue); vue?.addEventListener("resize", suivreVue);

/* ---- Le vote */
let avis = null;
const mienne = (e, g) => { const t = Moteur.propre(feuille(e).textes[e.theme]); return !!t && Moteur.empreinte(t) === Moteur.empreinte(g.texte); };
const cleVote = e => [e.id, e.manche, e.theme].join(), aVote = e => e.faits.includes(s.moi) || memo.vote?.cle === cleVote(e);
const sujet = e => el("div", { class: "sujet" }, carre(e), el("div", {}, el("small", {}, `Thème ${e.theme + 1} sur ${e.themes.length}`), el("h2", {}, e.themes[e.theme])));
function voter(e) {
  avis = { non: new Set(), coeur: null };
  const lignes = e.groupes.map((g, i) => {
    const moi = mienne(e, g);
    return el("li", { "data-i": i, class: g.hors ? "refusee" : "" }, el("div", {}, el("b", {}, g.texte), (moi || g.hors || g.n > 1) && el("small", {}, g.hors ? g.hors : [moi && "Ta réponse", g.n > 1 && `écrite ${g.n} fois`].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()))),
      !g.hors && !moi && [
        el("button", { type: "button", class: "avis non", "aria-pressed": "false", "aria-label": "Refuser : " + g.texte, onclick() { avis.non.has(i) ? avis.non.delete(i) : avis.non.add(i); if (avis.coeur === i) avis.coeur = null; marquer(); } }, svg(CROIX)),
        el("button", { type: "button", class: "avis oui", "aria-pressed": "false", "aria-label": "Ma préférée : " + g.texte, onclick() { avis.coeur = avis.coeur === i ? null : i; avis.non.delete(i); marquer(); } }, svg(COEUR, true))]);
  });
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), sujet(e), el("ul", { class: "liste reponses" }, lignes), el("p", { class: "centre doux" }, "Barre ce que tu refuses, donne un cœur à ta préférée."), zoneBas);
  pied();
}
function marquer() {
  for (const li of scene.querySelectorAll(".reponses li")) {
    const i = +li.dataset.i, n = li.querySelector(".non"), o = li.querySelector(".oui"); if (!n) continue;
    li.classList.toggle("refusee", avis.non.has(i)); li.classList.toggle("aimee", avis.coeur === i);
    n.setAttribute("aria-pressed", String(avis.non.has(i))); o.setAttribute("aria-pressed", String(avis.coeur === i));
  }
}
function envoyerVote() {
  const e = E(); if (aVote(e)) return;
  memo.vote = { cle: cleVote(e), data: { manche: e.manche, theme: e.theme, non: [...avis.non], coeur: avis.coeur } }; garder(); pied(); Sons.jouer("envoye");
  remise = Date.now(); L.envoyer("hote", "vote", memo.vote.data);
}

/* ---- La défense : l'auteur parle, puis les autres revotent */
let jugement = "";
function defense(e) {
  const d = e.defense, moi = d.auteurs.includes(s.moi);
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), sujet(e), el("div", { class: "vide plaidoirie" }, el("span", { class: "auteurs" }, d.auteurs.slice(0, 3).map(id => avatar(id, "geant"))), el("h2", { class: "citation" }, d.texte),
    el("p", { class: "doux" }, moi ? "Ta réponse va tomber. Défends-la à voix haute !" : `${liste(d.auteurs.map(nom))} ${d.auteurs.length > 1 ? "défendent leur" : "défend sa"} réponse. Écoute avant de juger.`), el("b", { class: "gros reste", role: "timer" })), zoneBas);
  pied(); parler(e);
}
function parler(e) {
  const t = scene.querySelector(".reste"); if (!t) return; const n = String(Math.max(0, Math.ceil((e.defense.fin - heure()) / 1000))); if (t.textContent !== n) t.textContent = n;
  if (heure() >= e.defense.ouvre && !zoneBas.dataset.ouvert) { zoneBas.dataset.ouvert = "1"; pied(); }
}
function trancher(garde) { const e = E(); jugement = cleVote(e); pied(); Sons.jouer("envoye"); L.envoyer("hote", "defense", { manche: e.manche, theme: e.theme, garde }); setTimeout(() => { if (s && E()?.phase === "defense" && jugement === cleVote(E()) && !E().faits.includes(s.moi)) { jugement = ""; pied(); } }, 4000); }

/* ---- Le bas de l'écran, selon la phase */
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return; let l = [];
  if (e.phase === "ecrire") l = [feuille(e).envoyee ? attente("C'est envoyé ! On attend les autres.") : bouton(remplie(e) ? "J'ai fini !" : "Remplis tout pour finir", () => envoyerFeuille(E(), true), "fort", { disabled: !remplie(e) })];
  if (e.phase === "vote") {
    const vote = aVote(e), attendus = s.joueurs.filter(j => !e.faits.includes(j.id) && !(j.moi && vote) && e.gens.some(g => g.id === j.id));
    for (const b of scene.querySelectorAll(".avis")) b.disabled = vote;
    l = [vote ? attente(!attendus.length ? "Tout le monde a voté !" : attendus.length > 3 ? `A voté ! Il manque ${attendus.length} votes.` : `A voté ! On attend ${liste(attendus.map(j => j.pseudo))}.`) : bouton("Valider mon vote", envoyerVote, "fort"),
      s.estHote && vote && attendus.length > 0 && e.faits.length > 0 && bouton("Continuer sans attendre", () => changer((x, a) => x.phase === "vote" && x.manche === e.manche && x.theme === e.theme ? Moteur.clore(x, a, heure()) : false), "lien")];
  }
  if (e.phase === "defense") {
    const juge = !e.defense.auteurs.includes(s.moi) && e.gens.some(g => g.id === s.moi), fait = e.faits.includes(s.moi) || jugement === cleVote(e), ouvert = heure() >= e.defense.ouvre;
    l = [!juge ? attente("Les autres décident.") : fait ? attente("C'est jugé ! On attend les autres.") : el("div", { class: "deux" }, bouton("Refuser", () => trancher(false), "", { disabled: !ouvert }), bouton("Garder", () => trancher(true), "fort", { disabled: !ouvert })),
      s.estHote && bouton("Passer la défense", () => changer((x, a) => x.phase === "defense" && x.manche === e.manche && x.theme === e.theme ? Moteur.conclure(x, a, heure()) : false), "lien")];
  }
  if (e.phase === "verdict") l = [s.estHote ? bouton(e.theme + 1 < e.themes.length ? "Thème suivant" : e.manche < e.manches ? "Voir les scores" : "Voir le classement", continuer(e), "fort") : attente(`${fiche(s.hote).pseudo} lance la suite.`)];
  if (e.phase === "manche") l = [s.estHote ? bouton("Manche suivante", continuer(e), "fort") : attente(`${fiche(s.hote).pseudo} lance la suite.`)];
  if (e.phase === "fin") l = [s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; L.ecrire({ attente: true }).then(() => s.rejouer()).catch(x => { b.disabled = false; rate(x); }); }, "fort") : attente(`${fiche(s.hote).pseudo} peut relancer une partie.`)];
  zoneBas.replaceChildren(...l.filter(Boolean));
}

function verdict(e, anime) {
  // Avec la TV, chaque ligne attend que la TV la montre : la moins bonne d'abord, la meilleure à la fin.
  const tele = L.lienTV !== "absente", n = e.groupes.length, tard = i => tele ? 700 + (n - 1 - i) * 1100 - Math.max(0, heure() - e.revele) : i * 70;
  const raison = g => g.hors ? g.hors : !g.ok ? `Refusée par ${g.non} ${g.non > 1 ? "joueurs" : "joueur"}` : [g.sauvee && "Bien défendue", g.auteurs.length > 1 && "Même réponse", g.coeurs > 0 && pl(g.coeurs, "cœur")].filter(Boolean).join(", ");
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), sujet(e),
    e.groupes.length ? el("ul", { class: "liste reponses verdict" + (anime || tele ? " anime" : "") }, e.groupes.map((g, i) => el("li", { class: g.ok ? g.prix ? "aimee" : "" : "refusee", style: `--n:${tard(i)}ms` },
      el("span", { class: "auteurs" }, g.auteurs.slice(0, 3).map(id => avatar(id, "petit"))),
      el("div", {}, el("b", {}, g.texte), el("small", {}, liste(g.auteurs.map(nom))), raison(g) && el("small", {}, raison(g))),
      el("strong", {}, g.points ? "+" + g.points : "0"))))
      : el("div", { class: "vide" }, el("img", { src: "../commun/objets/petit-bac.png", alt: "", width: 110, height: 110 }), el("b", { class: "gros" }, "Personne n'a trouvé")),
    zoneBas);
  pied();
}
const rang = e => [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]);
function manche(e) {
  zoneBas = el("div", { class: "bas" });
  montrer("Scores", el("h2", { class: "centre" }, `Après ${pl(e.manche, "manche")}`), el("ol", { class: "liste scores" }, rang(e).map(j => el("li", { class: j.id === s.moi ? "moi" : "" }, avatar(j.id), el("div", {}, el("b", {}, nom(j.id)), el("small", {}, `+${e.gains[j.id]} dans cette manche`)), el("strong", {}, pl(e.points[j.id], "point"))))), zoneBas);
  pied();
}
function fin(e) {
  Sons.fin(e.id, e.gagnants.includes(s.moi));
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const g = e.gagnants, phrase = !g.length ? "Personne n'a marqué, bravo à tous" : g.length > 1 ? `${liste(g.map(nom))}, à égalité` : g[0] === s.moi ? "Tu gagnes la partie !" : `${nom(g[0])} gagne la partie !`;
  zoneBas = el("div", { class: "bas" });
  montrer("Classement",
    g.length > 0 && el("div", { class: "elus" + (g.length > 1 ? " plusieurs" : "") }, g.slice(0, 4).map(id => avatar(id, "geant"))),
    el("h2", { class: "centre" }, phrase),
    el("ol", { class: "liste scores" }, rang(e).map(j => el("li", { class: g.includes(j.id) ? "moi" : "" }, avatar(j.id), el("div", {}, el("b", {}, nom(j.id))), el("strong", {}, pl(e.points[j.id], "point"))))),
    e.palmares.length > 0 && el("section", { class: "palmares" }, el("h2", {}, "Les réponses préférées"), e.palmares.slice(0, 3).map(p => el("div", {}, el("small", {}, p.theme), el("b", {}, p.texte), el("small", {}, `${liste(p.auteurs.map(nom))}, ${pl(p.coeurs, "cœur")}`)))),
    bilan, zoneBas);
  pied();
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
