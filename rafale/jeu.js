// Les écrans des « Mini-jeux en rafale » sur les téléphones, et le travail de l'hôte.
// Règles dans moteur.js, mini-jeux dans petits.js, image de la TV dans ecran.js.
{
const JEU = "Mini-jeux en rafale", MIN = 2, MAX = 12, CLE = "longduzeub.rafale";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), { el, Mouvement } = Petits;
let memo = { vies: 1, surprise: true, comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

const bouton = (texte, onclick, classe = "") => el("button", { type: "button", class: "btn " + classe, onclick }, texte);
const vignette = jeu => { const s = el("span", { class: "vignette" }); s.innerHTML = Dessins.icone(jeu); return s; };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
let bulle; function signaler(t) { bulle?.remove(); const b = bulle = el("p", { class: "bulle", role: "status" }, t); document.body.append(b); setTimeout(() => b.remove(), 3500); }
const rate = e => { console.warn(e); signaler(Salon.phrase?.(e) ?? "Pas de connexion. Réessaie."); };

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#b07a08", photo: "../commun/photos/rafale.jpg", film: { src: "../commun/scenes/rafale", bruits: [[.35, "tonnerre"]] }, nom: "Mini-jeux en rafale", phrase: "Des défis de quelques secondes. Le dernier est éliminé !", detail: `De ${MIN} à ${MAX} joueurs, avec une TV`,
    boutons: [{ icone: "chacun", texte: "Jouer sur la TV", detail: "Un téléphone chacun", action: () => { Mouvement.demander(); jouer(); }, fort: true }, { icone: "seul", texte: "S'entraîner", detail: "Seul, sans TV", action: entrainement }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image: "images/feu.png", texte: "La TV annonce un défi. Tout le monde joue en même temps." }, { image: "images/coeur.png", texte: "Le dernier de la manche perd une vie." }, { image: "images/fantome.png", texte: "Plus de vie ? Tu continues en fantôme, pour l'honneur." }, { image: "images/martele.png", texte: "À deux, c'est le duel : les autres parient sur le gagnant." }]), Accueil.regles(["La TV annonce un mini-jeu et chacun joue sur son téléphone, tous en même temps.",
    "Celui qui finit dernier perd une vie. À zéro, il est éliminé.",
    "À plus de huit, les deux derniers perdent chacun une vie.",
    "Attention à la manche surprise : une fois dans la partie, c'est le premier qui perd !",
    "Les éliminés continuent en fantômes. Avant le duel final, ils parient : ceux qui ont vu juste passent devant au classement."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Entraînement, seul et sans TV ---------- */
let arretPetit = null, miniTV = null;
function ranger() { arretPetit?.(); arretPetit = null; miniTV?.arreter(); miniTV = null; }
function fausseTV(heure) { const cadre = el("div", { class: "tele" }); requestAnimationFrame(() => miniTV?.taille()); miniTV = Ecran.creer(cadre, { heure, photo: id => fiche(id)?.photo ?? "" }); return cadre; }
function entrainement() {
  ranger(); montrer("S'entraîner", el("p", { class: "doux centre" }, "Choisis un mini-jeu. Rien n'est compté."),
    el("div", { class: "choix" }, Moteur.NOMS.map(j => { const b = el("button", { type: "button", async onclick() { if (Infos.JEUX[j].bouge && !await Mouvement.demander()) return signaler("Ce téléphone ne dit pas quand on le bouge."); essai(j); } }); b.innerHTML = `<span>${Dessins.icone(j)}</span>`; b.append(Infos.JEUX[j].nom); return b; })),
    bouton("Retour", accueil, "lien"));
}
function essai(jeu) {
  ranger(); const e = Moteur.creer([{ id: "moi", pseudo: Compte.moi().pseudo || "Toi" }], 1), t0 = performance.now(); e.sac = [jeu]; Moteur.manche(e, t0, true); e.t0 = t0 + 3000; e.fin = e.t0 + Moteur.JEUX[jeu].duree(e.d);
  const i = Infos.JEUX[jeu], nombre = el("div", { class: "gros-nombre" }, "3");
  montrer(i.nom, el("div", { class: "scene-milieu" }, vignette(jeu), el("p", { class: "texte" }, i.consigne), nombre));
  const compte = setInterval(() => { const r = Math.ceil((e.t0 - performance.now()) / 1000); if (r > 0) { nombre.textContent = r; return; } clearInterval(compte); arretPetit = null;
    const zone = el("div"), tele = i.tele && fausseTV(() => performance.now()); if (tele) miniTV.etat(e); montrer(i.nom, tele, zone);
    arretPetit = Petits.jouer(zone, { jeu, d: e.d, debut: e.t0, finir(r) { setTimeout(() => { if (!zone.isConnected) return; ranger(); montrer(i.nom, el("div", { class: "scene-milieu" }, vignette(jeu), el("p", { class: "place" }), el("h2", {}, Moteur.dire(jeu, r, e.d)), jeu === "troupeau" ? el("p", { class: "texte" }, `Il y avait ${e.d.combien} ${Infos.BETES[e.d.cible]}.`) : ""), bouton("Recommencer", () => essai(jeu), "fort"), bouton("Autres mini-jeux", entrainement, "lien")); }, 1300); } }); }, 60);
  arretPetit = () => clearInterval(compte);
}

/* ---------- Options de l'hôte ---------- */
function options(zone, salon) {
  Tele.lier(salon);
  zone.classList.add("options"); const nb = Math.max(MIN, salon.joueurs.length);
  zone.replaceChildren(el("h2", {}, "Durée"),
    Aides.formules(["Rapide", "Normale", "Longue"].map((nom, i) => ({ nom, detail: `${i + 1} vie${i ? "s" : ""}, ${Moteur.estimer(nb, i + 1).minutes} min`, valeurs: { vies: i + 1 } })), memo, v => { Object.assign(memo, v); garder(); options(zone, salon); }),
    el("h2", {}, "Manche surprise"), el("div", { class: "puces" }, [[true, "Oui"], [false, "Non"]].map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo.surprise === v), onclick() { memo.surprise = v; garder(); options(zone, salon); } }, t))),
    el("p", { class: "doux" }, "Une fois dans la partie, c'est le premier qui perd une vie. Personne ne sait quand."));
  if (!zone._suit) { zone._suit = true; salon.ecouter("joueurs", () => { if (zone.isConnected) options(zone, salon); }); }
}

/* ---------- Partie en ligne ---------- */
let s = null, L = null, entree = false, cle = "", resultats = {}, cleRes = "", mien = null, occupe = false, bilanFin = null, veille = null, tvIci = false;
const E = () => s && L.etat, fiche = id => s?.joueurs.find(j => j.id === id), moi = () => E()?.gens?.find(g => g.id === s.moi);
const ids = () => s.joueurs.map(j => j.id);
async function jouer() {
  if (entree) return; entree = true; let v; try { v = await Salon.ouvrir({ jeu: "rafale", titre: JEU, min: MIN, max: MAX, reglages: options, tv: true }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); vider();
  // Les mini-jeux où l'on bouge son téléphone ne sortent que si tous les téléphones le permettent. L'iPhone ne répond que pendant un appui.
  const bouger = () => { const p = s; if (!p || E()?.phase === "jeu" && !E().pause) return; Mouvement.demander().then(oui => { if (s === p) p.maFiche({ bouge: oui }).catch?.(() => {}); if (oui) removeEventListener("click", bouger); }); };
  addEventListener("click", bouger); if (Mouvement.promesse || !window.DeviceMotionEvent?.requestPermission) bouger();
  L.quand("message", recevoir); s.ecouter("attente", vider); s.ecouter("lancement", () => { vider(); suivre(); }); L.quand("etat", suivre);
  s.ecouter("hote", () => { cle = ""; suivre(); renvoyer(); });
  if (s.estHote && E()?.phase === "jeu") L.envoyer("tous", "renvoie"); // page de l'hôte rechargée : il a perdu les résultats de la manche
  s.ecouter("joueurs", () => { if (E()?.phase === "fin") suivre(); });
  s.ecouter("fin", r => { s = null; vider(); accueil(); ouvrir(el("h2", {}, r === "exclu" ? "Tu n'es plus dans la partie" : r === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, r === "perdu" ? "Touche « Jouer sur la TV » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function vider() { Aides.pause(); ranger(); cle = ""; resultats = {}; cleRes = ""; mien = null; bilanFin = null; tvIci = false; if (fenetre.open) fenetre.close(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);

/* ---- L'hôte arbitre : il garde les résultats de la manche dans sa mémoire et n'écrit l'état que deux fois par manche. */
function mesResultats() { const e = E(), k = e.id + e.n; if (cleRes !== k) { cleRes = k; resultats = {}; } return resultats; }
const renvoyer = () => { const e = E(); if (mien && e?.phase === "jeu" && mien.n === e.n && mien.id === e.id) L.envoyer("hote", "resultat", mien); };
const bouge = () => s.joueurs.every(j => j.data?.bouge || s.essai && !j.moi);
let paris = {}; // les paris des éliminés, gardés par l'hôte jusqu'au duel
function recevoir(a) { const e = E(); if (a.type === "pari" && e?.phase === "pari" && a.data?.id === e.id && e.duel.includes(a.data.sur) && !e.duel.includes(a.de)) { paris[a.de] = a.data.sur; return arbitrer(); } if (a.type === "renvoie") return renvoyer(); if (a.type !== "resultat" || !e || e.phase !== "jeu" || a.data?.n !== e.n || a.data.id !== e.id) return; mesResultats()[a.de] ??= a.data; arbitrer(); }
function ecrire(fn) { occupe = true; const e = structuredClone(E()); fn(e); return L.ecrire(e).finally(() => { occupe = false; }); }
function arbitrer() {
  if (!s?.estHote || occupe || s.phase !== "jeu") return; const e = E(), t = L.maintenant();
  if (!e?.phase) { if (s.joueurs.length && s.joueurs.some(j => j.moi)) { const x = Moteur.creer(s.joueurs, memo.vies, { surprise: memo.surprise }); occupe = true; L.ecrire(Moteur.manche(x, t, bouge())).finally(() => { occupe = false; }); } return; }
  if (e.pause) return;
  if (e.phase === "pari") { const la = ids(), n = e.gens.filter(g => g.vies <= 0 && la.includes(g.id)); if (e._pari !== e.id) { e._pari = e.id; if (t < e.t0 + 500) paris = {}; } if (t > e.fin || t > e.t0 + 3500 && n.every(g => paris[g.id])) ecrire(x => { delete x._pari; x.paris = { ...paris }; Moteur.manche(x, L.maintenant(), bouge()); }); return; }
  if (e.phase === "jeu") {
    const r = mesResultats(), la = ids(), attendus = e.gens.filter(g => g.vies > 0 && la.includes(g.id)), tous = attendus.every(g => r[g.id]);
    if (tous && !e._tous) { e._tous = t; } // les fantômes ont encore un instant pour finir
    if (tous && t > e._tous + 900 || t > e.fin + Moteur.GRACE) ecrire(x => { delete x._tous; Moteur.conclure(x, r, la, L.maintenant()); });
  } else if (e.phase === "bilan" && !e.pause && t > e.suite) suite();
}
const suite = () => ecrire(x => { x.pause = false; Moteur.finie(x) ? Moteur.terminer(x) : Moteur.versDuel(x) ? Moteur.pari(x, L.maintenant()) : Moteur.manche(x, L.maintenant(), bouge()); });
const pauser = () => ecrire(x => { if (x.phase !== "fin") x.pause = true; });
const reprendre = () => E().phase === "bilan" ? suite() : ecrire(x => { if (x.phase === "jeu") Moteur.lancer(x, L.maintenant()); else { x.pause = false; x.t0 = L.maintenant(); x.fin = x.t0 + Moteur.PARI; } });
setInterval(() => { if (s) { arbitrer(); if (E()?.phase === "jeu") suivre(); } }, 100);

/* ---- L'écran du joueur */
function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.phase) return;
  const t = L.maintenant() - e.t0, etape = e.phase === "jeu" ? t < -3000 ? "annonce" : t < 0 ? "rebours" + Math.ceil(-t / 1000) : "jeu" : e.phase, k = [e.id, e.n, etape, e.pause, s.estHote].join();
  miniTV?.etat(e); if (k === cle) return; cle = k; Aides.pause({ oui: !!e.pause && e.phase !== "fin", hote: s.estHote, reprendre }); if (e.pause && e.phase === "jeu") { ranger(); return montrer(Infos.JEUX[e.jeu].nom, el("div", { class: "scene-milieu" }, vignette(e.jeu))); }
  Sons.commun(etape === "annonce" ? "nouvelle" : etape === "jeu" ? "depart" : e.phase === "jeu" ? "compte" : e.phase === "bilan" ? "revele" : null);
  if (etape === "jeu") return enJeu(e); ranger(); document.querySelector(".fait")?.remove();
  if (etape === "annonce") montrer(e.duel ? "Duel" : `Manche ${e.no}`, el("div", { class: "scene-milieu" }, vignette(e.jeu), el("h2", {}, Infos.JEUX[e.jeu].nom), el("p", { class: "texte" }, Infos.JEUX[e.jeu].consigne)), pied(e));
  else if (e.phase === "jeu") montrer(Infos.JEUX[e.jeu].nom, el("div", { class: "scene-milieu" }, el("div", { class: "gros-nombre" }, String(Math.ceil(-t / 1000))), el("p", { class: "texte" }, Infos.JEUX[e.jeu].court)), pied(e));
  else if (e.phase === "pari") pari(e); else if (e.phase === "bilan") bilan(e); else if (e.phase === "fin") fin(e);
}
function vies(e, g = moi()) { const d = el("div", { class: "vies", role: "img", "aria-label": g ? `${g.vies} vie${g.vies > 1 ? "s" : ""} sur ${e.vies}` : "" }); if (g) for (let i = 0; i < e.vies; i++) d.append(Petits.image(Dessins.coeur(i < g.vies))); return d; }
const pied = e => el("div", { class: "pied" }, moi()?.vies > 0 ? vies(e) : el("p", { class: "doux" }, "Tu joues en fantôme, pour l'honneur."));
function enJeu(e) {
  ranger(); document.querySelector(".fait")?.remove(); const i = Infos.JEUX[e.jeu], zone = el("div");
  if (mien?.id === e.id && mien.n === e.n || !moi()) return montrer(i.nom, el("div", { class: "scene-milieu" }, vignette(e.jeu), el("p", { class: "texte" }, "C'est envoyé. Regarde la TV !")));
  const poser = () => { const t = i.tele && tvIci && fausseTV(() => s ? L.maintenant() : 0); if (t) miniTV.etat(e); return t; };
  montrer(i.nom, poser(), zone, i.tele && !tvIci && el("button", { type: "button", class: "btn lien", onclick(ev) { tvIci = true; const t = poser(); ev.currentTarget.remove(); scene.prepend(t); } }, "Pas de TV ? Voir l'image ici"));
  // Toujours tout l'avancement : un message perdu est rattrapé par le suivant.
  let dernier = 0, prochain = null, garde = {}; const envoyer = () => { prochain = null; dernier = performance.now(); if (s) L.vif("tv", "p", { n: e.n, ...garde }); };
  arretPetit = Petits.jouer(zone, { jeu: e.jeu, d: e.d, debut: performance.now() + e.t0 - L.maintenant(), teinte: Infos.TEINTES[moi().c],
    direct(o) { garde = { ...garde, ...o }; if (o.f || o.x != null) { clearTimeout(prochain); envoyer(); if (!L.lent) setTimeout(envoyer, 250); } else if (!L.lent) prochain ??= setTimeout(envoyer, Math.max(0, 200 - (performance.now() - dernier))); },
    finir(r) { Sons.jouer("envoye"); mien = { id: e.id, n: e.n, ...r }; if (navigator.vibrate) navigator.vibrate(30); L.envoyer("hote", "resultat", mien); document.body.append(el("p", { class: "fait", role: "status" }, "C'est envoyé !")); } });
}
function pari(e) {
  const duel = e.duel.map(id => e.gens.find(g => g.id === id));
  if (e.duel.includes(s.moi)) return montrer("Duel final", el("div", { class: "scene-milieu" }, el("h2", {}, `Toi contre ${duel.find(g => g.id !== s.moi).pseudo}`), el("p", { class: "texte" }, "Les autres parient. Prépare-toi !"), vies(e)));
  const boutons = duel.map(g => el("button", { type: "button", "aria-pressed": "false", onclick(ev) { boutons.forEach(b => b.setAttribute("aria-pressed", String(b === ev.currentTarget))); L.envoyer("hote", "pari", { id: e.id, sur: g.id }); L.envoyer("tv", "pari", { sur: g.id }); } }, Compte.avatar(fiche(g.id) ?? g), g.pseudo));
  montrer("Duel final", el("div", { class: "scene-milieu" }, el("h2", {}, "Qui va gagner le duel ?"), el("div", { class: "paris" }, boutons), el("p", { class: "doux" }, "Si tu as raison, tu passes devant les autres éliminés.")));
}
function bilan(e) {
  const i = e.bilan.findIndex(r => r.id === s.moi), r = e.bilan[i], g = moi();
  montrer(Infos.JEUX[e.jeu].nom, el("div", { class: "scene-milieu" }, r ? el("div", { class: "place" }, String(i + 1), el("small", {}, i ? "e" : "er")) : "", r && el("h2", {}, r.dit),
    e.jeu === "troupeau" && el("p", { class: "texte" }, `Il y avait ${e.d.combien} ${Infos.BETES[e.d.cible]}.`), e.jeu === "chrono" && el("p", { class: "texte" }, `Il fallait ${e.d.cible / 1000} secondes.`),
    e.inverse && el("p", { class: "texte" }, "Surprise : cette fois, c'est le premier qui perd !"), r?.sort ? el("p", { class: "alerte" }, "Tu sors de la course ! Tu continues en fantôme.") : r?.perd ? el("p", { class: "alerte" }, "Tu perds une vie !") : e.egal && el("p", { class: "texte" }, "Égalité, personne ne perd."), g?.vies > 0 && vies(e)),
    s.estHote && !e.pause && el("div", { class: "pied" }, bouton("Mettre en pause", pauser, "lien")));
  if (r?.perd) Sons.jouer("faux", { dans: .5 }); else if (r && !i) Sons.jouer("bon", { dans: .5 });
  if (navigator.vibrate && r?.perd) navigator.vibrate([80, 60, 160]);
}
function fin(e) {
  const g = moi(), gagne = e.podium[0] === s.moi; Sons.fin(e.id, g ? gagne : undefined);
  if (g && memo.comptee !== e.id) { memo.comptee = e.id; garder(); Compte.terminer(JEU, gagne, { place: e.podium.indexOf(s.moi) + 1 }); bilanFin = typeof Passe !== "undefined" ? Passe.bilan() : null; }
  montrer(gagne ? "Tu gagnes !" : `${e.gens.find(x => x.id === e.podium[0]).pseudo} gagne !`,
    el("ol", { class: "palmares" }, e.podium.map((id, i) => { const x = e.gens.find(y => y.id === id); return el("li", {}, el("b", {}, String(i + 1)), Compte.avatar(fiche(id) ?? x), el("b", {}, x.pseudo)); })), bilanFin,
    s.estHote ? bouton("Rejouer", ev => { ev.currentTarget.disabled = true; s.rejouer().catch(rate); }, "fort") : el("p", { class: "doux centre" }, `${fiche(s.hote)?.pseudo ?? "L'hôte"} peut relancer une partie.`));
}
document.getElementById("retour").onclick = ev => {
  if (!s) { if (!scene.querySelector(".ac")) { ev.preventDefault(); ranger(); accueil(); } return; } ev.preventDefault();
  const e = E(), enCours = s.estHote && e?.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, enCours && !e.pause && { texte: "Mettre en pause", detail: "La manche en cours sera refaite à la reprise.", action: pauser },
    enCours && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(rate) },
    { texte: "Quitter", detail: "Les autres continuent sans toi.", sur: true, action: () => { const p = s; s = null; vider(); accueil(); p.quitter(); } }]);
};
accueil();
if (/[?&]code=/.test(location.search) || Essai.actif) jouer(); // venu du carré à scanner de la TV
}
