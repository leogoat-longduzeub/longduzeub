// Les écrans du tournoi sur les téléphones, et le travail de l'hôte.
// Règles dans moteur.js, image de la TV dans ecran.js, mini-jeux dans ../rafale/ (petits.js, moteur.js).
{
const JEU = "Tournoi", CLE = "longduzeub.tournoi", OBJET = "../commun/objets/tournoi.png";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre"), { el, Mouvement } = Petits, T = Tournoi;
let memo = { equipes: 0, format: "normal", choix: {}, comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

const bouton = (texte, onclick, classe = "") => el("button", { type: "button", class: "btn " + classe, onclick }, texte);
const vignette = jeu => { const s = el("span", { class: "vignette" }); s.innerHTML = Dessins.icone(jeu); return s; };
const milieu = (...x) => el("div", { class: "scene-milieu" }, x), doux = t => el("p", { class: "doux" }, t), pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
let bulle; function signaler(t) { bulle?.remove(); const b = bulle = el("p", { class: "bulle", role: "status" }, t); document.body.append(b); setTimeout(() => b.remove(), 3500); }
const rate = e => { console.warn(e); signaler(Salon.phrase?.(e) ?? "Pas de connexion. Réessaie."); };

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#2138a8", photo: "../commun/photos/tournoi.jpg", nom: "Tournoi", phrase: "Des duels, un tableau, une finale. Une seule coupe.", detail: `De ${T.MIN} à ${T.MAX} joueurs, la finale sur la TV si vous en avez une`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: () => { Mouvement.demander(); jouer(); }, fort: true }, Essai.bouton({ tv: true })], liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([{ image: OBJET, texte: "Le sort place tout le monde dans le tableau." }, { image: "../rafale/images/feu.png", texte: "Chaque match se joue sur des mini-jeux de quelques secondes." }, { image: "../rafale/images/coeur.png", texte: "Tu ne joues pas ? Parie sur le gagnant du match." }, { image: OBJET, texte: "Les deux derniers se retrouvent en finale." }]),
    Accueil.regles(["Chacun pour soi ou par équipes : le tirage au sort décide qui affronte qui.", "Dans un match, les deux camps jouent au même mini-jeu en même temps. Le meilleur marque le point.", "En équipe, tout le monde joue. L'équipe qui a la meilleure place moyenne marque le point.",
      "À égalité, on rejoue. Au bout de trois égalités de suite, le sort décide.", "Le perdant est éliminé, mais il peut parier : 1 point par gagnant trouvé, 2 pour la finale.", "Si vous n'êtes pas 4, 8 ou 16, quelques chanceux sautent le premier tour."]),
    bouton("Compris", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte ---------- */
function options(zone, salon) {
  Tele.lier(salon); const n = salon.joueurs.length, max = T.maxEquipes(n), ids = salon.joueurs.map(j => j.id); if (!salon.estHote) return suivreSalle(zone, salon);
  zone.classList.add("options"); const refaire = v => { Object.assign(memo, v); garder(); options(zone, salon); }, possible = n >= 4, eq = possible ? Math.min(memo.equipes, max) : 0;
  const puce = (t, oui, fn, non) => el("button", { type: "button", class: "puce", "aria-pressed": String(oui), disabled: non, onclick: fn }, t);
  const repartition = eq ? T.repartir(ids, eq, memo.choix) : null; if (repartition && ids.some(id => memo.choix[id] !== repartition[id])) { memo.choix = repartition; garder(); }
  zone.replaceChildren(el("h2", {}, "Façon de jouer"), el("div", { class: "puces" }, puce("Chacun pour soi", !eq, () => refaire({ equipes: 0 })), puce("Par équipes", !!eq, () => refaire({ equipes: eq || 2 }), !possible)),
    ...[!possible && doux("Il faut être 4 pour jouer par équipes."),
    eq && el("div", { class: "puces" }, [2, 3, 4].map(k => puce(`${k} équipes`, eq === k, () => refaire({ equipes: k }), k > max))),
    eq && el("div", { class: "equipes" }, Array.from({ length: eq }, (_, k) => el("div", { style: `--c:${Infos.TEINTES[k]}` }, el("b", {}, T.EQUIPES[k]), salon.joueurs.filter(j => repartition[j.id] === k).map(j => el("button", { type: "button", "aria-label": `${j.pseudo}, changer d'équipe`, onclick: () => refaire({ choix: { ...repartition, [j.id]: (k + 1) % eq } }) }, j.pseudo))))),
    eq && el("div", { class: "melange" }, doux("Touche un nom pour le changer d'équipe."), bouton("Mélanger", () => { const l = Moteur.melange(ids); refaire({ choix: Object.fromEntries(l.map((id, i) => [id, i % eq])) }); })),
    el("h2", {}, "Durée"), Aides.formules([["rapide", "Rapide"], ["normal", "Normale"], ["long", "Longue"]].map(([format, nom]) => ({ nom, detail: `${T.estimer(Math.max(n, T.MIN), eq, format).minutes} min`, valeurs: { format } })), memo, refaire),
    doux(memo.format === "rapide" ? "Une manche par match. La finale est plus longue." : `Le premier à ${T.FORMATS[memo.format].but} manches passe au tour suivant. La finale est plus longue.`)].filter(Boolean));
  suivreSalle(zone, salon);
}
function suivreSalle(zone, salon) { if (zone._suit) return; zone._suit = true; const f = () => { if (zone.isConnected) options(zone, salon); }; salon.ecouter("joueurs", f); salon.ecouter("hote", f); }

/* ---------- Partie en ligne ---------- */
let s = null, L = null, entree = false, cle = "", mien = null, occupe = false, bilanFin = null, veille = null, arretPetit = null, miniTV = null;
let resultats = {}, cleRes = "", paris = {}, prets = new Set(), cleParis = ""; // la mémoire de l'hôte
let monPari = {}; // ce que j'ai choisi sur l'affiche en cours
const E = () => s && L.etat, fiche = id => s?.joueurs.find(j => j.id === id), ids = () => s.joueurs.map(j => j.id), moi = () => E()?.gens?.find(g => g.id === s.moi), sansTV = () => L.lienTV === "absente";
async function jouer() {
  if (entree) return; entree = true; let v; try { v = await Salon.ouvrir({ jeu: "tournoi", titre: JEU, min: T.MIN, max: T.MAX, reglages: options, tv: true }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); vider();
  // Les mini-jeux où l'on bouge son téléphone ne sortent que si tous les téléphones du match le permettent. L'iPhone ne répond que pendant un appui.
  const bouger = () => { const p = s; if (!p || E()?.phase === "jeu" && T.dansMatch(E(), s.moi)) return; Mouvement.demander().then(oui => { if (s === p) p.maFiche({ bouge: oui }).catch?.(() => {}); if (oui) removeEventListener("click", bouger); }); };
  addEventListener("click", bouger); if (Mouvement.promesse || !window.DeviceMotionEvent?.requestPermission) bouger();
  L.quand("message", recevoir); s.ecouter("attente", vider); s.ecouter("lancement", () => { vider(); suivre(); }); L.quand("etat", suivre); L.quand("tv", () => { if (E()?.phase === "jeu" && !T.dansMatch(E(), s.moi)) { cle = ""; suivre(); } });
  s.ecouter("hote", () => { cle = ""; suivre(); renvoyer(); });
  if (s.estHote) L.envoyer("tous", "renvoie"); // page de l'hôte rechargée : il a perdu ce qu'il gardait en mémoire
  s.ecouter("joueurs", () => { if (E()?.phase === "fin") suivre(); });
  s.ecouter("fin", r => { s = null; vider(); accueil(); ouvrir(el("h2", {}, r === "exclu" ? "Tu n'es plus dans la partie" : r === "perdu" ? "Connexion perdue" : "La partie est fermée"), doux(r === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function ranger() { arretPetit?.(); arretPetit = null; miniTV?.arreter(); miniTV = null; document.querySelector(".fait")?.remove(); }
function vider() { Aides.pause(); ranger(); cle = ""; resultats = {}; cleRes = cleParis = ""; paris = {}; prets = new Set(); mien = null; monPari = {}; bilanFin = null; if (fenetre.open) fenetre.close(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);

/* ---- L'hôte arbitre : il garde résultats, paris et « prêt » dans sa mémoire, et n'écrit l'état qu'aux changements d'écran. */
const mesResultats = () => { const e = E(), k = e.id + e.n; if (cleRes !== k) { cleRes = k; resultats = {}; } return resultats; };
const mesParis = () => { const e = E(), k = e.id + e.n; if (cleParis !== k) { cleParis = k; paris = {}; prets = new Set(); } };
const renvoyer = () => { const e = E(); if (mien && e?.phase === "jeu" && mien.n === e.n && mien.id === e.id) L.envoyer("hote", "resultat", mien); if (e?.phase === "affiche" && monPari.n === e.n) L.envoyer("hote", monPari.type, monPari); };
const bouge = () => { const e = E(), p = e.phase === "affiche" || e.phase === "point" || e.phase === "jeu" ? T.joueursDuMatch(e) : []; return p.length > 0 && p.every(g => { const j = fiche(g.id); return !j || j.data?.bouge || s.essai && !j.moi; }); };
function recevoir(a) {
  const e = E(); if (a.type === "renvoie") return renvoyer(); if (!e?.camps) return; if (miniTV && a.type === "p") return miniTV.direct(a.de, a.data); if (!s.estHote) return;
  if (a.type === "resultat" && e.phase === "jeu" && a.data?.n === e.n && a.data.id === e.id && T.dansMatch(e, a.de)) { mesResultats()[a.de] ??= a.data; return arbitrer(); }
  if (e.phase !== "affiche" || a.data?.n !== e.n) return; mesParis(); const joue = T.dansMatch(e, a.de);
  if (a.type === "pret" && joue) prets.add(a.de); else if (a.type === "pari" && !joue && ["a", "b"].includes(a.data.sur)) paris[a.de] = a.data.sur;
}
function ecrire(fn) { occupe = true; const e = structuredClone(E()); for (const k of ["_tous"]) delete e[k]; fn(e, L.maintenant(), ids()); return L.ecrire(e).finally(() => { occupe = false; }); }
function arbitrer() {
  if (!s?.estHote || occupe || s.phase !== "jeu" || !s.joueurs.some(j => j.moi)) return; const e = E(), t = L.maintenant();
  if (!e?.phase) { const eq = s.joueurs.length >= 4 ? Math.min(memo.equipes, T.maxEquipes(s.joueurs.length)) : 0; occupe = true; L.ecrire(T.creer(s.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo })), { equipes: eq, choix: memo.choix, format: memo.format }, t)).finally(() => { occupe = false; }); return; }
  if (e.pause || e.phase === "fin") return; const la = ids();
  if (["affiche", "jeu"].includes(e.phase) && [e.m.a, e.m.b].some(c => !T.membres(e, c).some(g => la.includes(g.id)))) return void ecrire((x, t, la) => T.forfait(x, t, la));
  if (e.phase === "affiche") {
    mesParis(); const passe = t - e.t0, pretes = T.joueursDuMatch(e).filter(g => la.includes(g.id)).every(g => prets.has(g.id)), votes = e.gens.filter(g => la.includes(g.id) && !T.dansMatch(e, g.id)).every(g => paris[g.id]);
    if (t > e.fin || pretes && passe > T.AFFICHE && (votes || passe > 14000)) { const b = bouge(), p = { ...paris }; ecrire((x, t) => { x.paris = p; T.manche(x, t, b); }); }
  } else if (e.phase === "jeu") {
    const r = mesResultats(), tous = T.joueursDuMatch(e).filter(g => la.includes(g.id)).every(g => r[g.id]); if (tous) e._tous ??= t;
    if (tous && t > e._tous + 700 || t > e.fin + Moteur.GRACE) ecrire((x, t, la) => T.conclure(x, r, la, t));
  } else if (t > e.fin) suite();
}
const suite = () => { const b = bouge(); return ecrire((x, t, la) => T.continuer(x, t, la, b)); };
const pauser = () => ecrire(x => { if (x.phase !== "fin") x.pause = true; });
const reprendre = () => { const e = E(); return e.phase === "jeu" ? ecrire((x, t) => T.lancer(x, t)) : e.phase === "affiche" ? ecrire((x, t) => { x.fin += t - x.t0; x.t0 = t; delete x.pause; }) : suite(); };
setInterval(() => { if (s) { arbitrer(); if (E()?.phase === "jeu") suivre(); } }, 100);

/* ---- L'écran du joueur */
const nomCamp = (e, c) => e.camps[c].nom, dansPhrase = (e, c) => e.equipes ? nomCamp(e, c).replace(/^L/, "l") : nomCamp(e, c), // « contre les Rouges »
   teinte = (e, c) => Infos.TEINTES[T.teinte(e, c)], monCamp = () => moi()?.camp;
const visages = (e, c) => el("div", { class: "visages" }, T.membres(e, c).slice(0, 8).map(g => Compte.avatar(fiche(g.id) ?? g)));
const nomMatch = e => { const r = T.rang(e); return T.nomTour(e) + (r.sur > 1 ? ` ${r.n} sur ${r.sur}` : ""); };
function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.camps) return;
  const t = L.maintenant() - e.t0, joue = T.dansMatch(e, s.moi), etape = e.phase === "jeu" ? t < -3000 ? "annonce" : t < 0 ? "rebours" + Math.ceil(-t / 1000) : "jeu" : e.phase, k = [e.id, e.n, e.phase === "jeu" && !joue ? "vu" + (sansTV() ? "ici" : "") : etape, e.pause, s.estHote].join();
  miniTV?.etat(e); if (k === cle) return; cle = k; Aides.pause({ oui: !!e.pause && e.phase !== "fin", hote: s.estHote, reprendre });
  Sons.musique(T.estFinale(e) && e.phase !== "fin" ? "course" : "rafale"); son(e, etape, joue);
  if (e.pause && e.phase === "jeu") { ranger(); return montrer(Infos.JEUX[e.jeu].nom, milieu(vignette(e.jeu))); }
  if (e.phase === "jeu") return joue ? enMatch(e, etape, t) : spectateur(e);
  ranger(); ({ tirage, affiche, point, vainqueur, fin })[e.phase]?.(e);
}
function son(e, etape) { if (etape === "fin") return; Sons.commun({ tirage: "suspense", affiche: T.estFinale(e) ? "gong" : "cloche", annonce: "nouvelle", jeu: "depart", point: "revele", vainqueur: "applaudir" }[etape] ?? "compte"); }

/* Le tableau : une liste par tour, facile à lire sur un petit écran. */
function tableau(e) {
  const ligne = (m, c, k) => el("div", { class: "camp" + (m.v == null || c == null ? "" : m.v === c ? " gagne" : " perd") + (c === monCamp() && c != null ? " moi" : "") }, el("i", { style: `background:${c == null ? "#ffffff30" : Infos.TEINTES[e.camps[c].c]}` }), el("b", {}, c == null ? "À venir" : nomCamp(e, c)), el("u", {}, m.v == null || c == null ? "" : m.ff ? m.v === c ? "Forfait" : "" : String(k ? m.sb : m.sa)));
  return el("div", { class: "tableau" }, e.tours.map((l, t) => [el("h3", {}, t === e.tours.length - 1 ? "Finale" : T.nomTour(e, t).replace(" ", "s ").replace(/^Demi-finale$/, "Demi-finales")), ...l.map((m, i) => m.seul ? null : el("div", { class: "match" + (e.phase !== "fin" && e.phase !== "tirage" && e.m?.t === t && e.m.i === i ? " ici" : "") }, ligne(m, m.a, 0), ligne(m, m.b, 1))),
    ...(l.some(m => m.seul) ? [doux(l.filter(m => m.seul).map(m => nomCamp(e, m.a)).join(", ") + " : directement au tour suivant.")] : [])]).flat());
}
// Mon prochain match, dit simplement.
const sansCoupe = t => el("span", { style: "white-space:nowrap" }, t); // « demi-finale » reste sur une ligne
function prochain(e) {
  const c = monCamp(); if (c == null) return "Tu regardes ce tournoi. Tu pourras parier.";
  for (let t = 0; t < e.tours.length; t++) for (const m of e.tours[t]) if (m.v == null && (m.a === c || m.b === c)) { const x = m.a === c ? m.b : m.a, n = T.nomTour(e, t).toLowerCase(); return x == null ? ["Prochain match : ", sansCoupe(n), ". Ton adversaire n'est pas encore connu."] : ["Prochain match : ", sansCoupe(n), `, contre ${dansPhrase(e, x)}.`]; }
  return "Tu es hors course. Tu peux encore parier.";
}
function tirage(e) { montrer("Le tirage au sort", el("p", { class: "texte centre" }, prochain(e)), tableau(e)); }

function duel(e, milieu) { return el("div", { class: "duel" }, ["a", "b"].map((k, i) => el("div", { class: "cote" + (e.m[k] === monCamp() ? " moi" : ""), style: `--c:${teinte(e, e.m[k])}` }, visages(e, e.m[k]), el("b", {}, nomCamp(e, e.m[k])), milieu ? el("strong", {}, String(i ? e.m.sb : e.m.sa)) : null))); }
function affiche(e) {
  const n = e.n, but = e.m.but, regle = but === 1 ? "Une seule manche." : `Le premier à ${but} manches gagnées.`, entete = T.estFinale(e) ? "La finale" : nomMatch(e);
  if (T.dansMatch(e, s.moi)) {
    const autre = e.m.a === monCamp() ? e.m.b : e.m.a, pret = bouton("Je suis prêt", () => { Mouvement.demander(); monPari = { type: "pret", n }; L.envoyer("hote", "pret", { n }); L.envoyer("tv", "pret", { n }); Sons.jouer("envoye"); marquer(); }, "fort"), mot = doux(regle);
    const marquer = () => { if (monPari.n !== n) return; pret.disabled = true; pret.textContent = "Prêt"; mot.textContent = "Le match commence dès que tout le monde est prêt."; }; marquer();
    if (navigator.vibrate && monPari.n !== n) navigator.vibrate([120, 80, 120]);
    return montrer(entete, milieu(T.estFinale(e) && el("img", { class: "coupe", src: OBJET, alt: "" }), el("h2", {}, `À toi de jouer, contre ${dansPhrase(e, autre)} !`), duel(e)), el("div", { class: "pied" }, mot, pret));
  }
  const boutons = ["a", "b"].map(k => el("button", { type: "button", "aria-pressed": String(monPari.n === n && monPari.sur === k), style: `--c:${teinte(e, e.m[k])}`, onclick() { monPari = { type: "pari", n, sur: k }; boutons.forEach((b, i) => b.setAttribute("aria-pressed", String("ab"[i] === k))); L.envoyer("hote", "pari", { n, sur: k }); L.envoyer("tv", "pari", { n, sur: k }); Sons.jouer("pop"); } }, visages(e, e.m[k]), el("span", {}, nomCamp(e, e.m[k]))));
  montrer(entete, milieu(T.estFinale(e) && el("img", { class: "coupe", src: OBJET, alt: "" }), el("h2", {}, "Qui va gagner ?"), el("div", { class: "paris" }, boutons), doux(T.estFinale(e) ? "2 points si tu as raison." : "1 point si tu as raison.")), monScore(e));
}
const monScore = e => { const n = e.pronos[s.moi] ?? 0; return el("div", { class: "pied" }, doux(n ? `Tes paris : ${pl(n, "point")}` : prochain(e))); };

/* Une manche : ceux du match jouent, les autres regardent la TV, ou la même image sur leur téléphone s'il n'y a pas de TV. */
function enMatch(e, etape, t) {
  const i = Infos.JEUX[e.jeu], pied = el("div", { class: "pied" }, e.m.but > 1 && doux(`${nomCamp(e, e.m.a)} ${e.m.sa} à ${e.m.sb} ${nomCamp(e, e.m.b)}`));
  ranger(); if (etape === "annonce") return montrer(e.m.but > 1 ? `Manche ${e.m.no}` : nomMatch(e), milieu(vignette(e.jeu), el("h2", {}, i.nom), el("p", { class: "texte" }, i.consigne)), pied);
  if (etape !== "jeu") return montrer(i.nom, milieu(el("div", { class: "gros-nombre" }, String(Math.ceil(-t / 1000))), el("p", { class: "texte" }, i.court)), pied);
  if (mien?.id === e.id && mien.n === e.n) return montrer(i.nom, milieu(vignette(e.jeu), el("p", { class: "texte" }, "C'est envoyé !")));
  const zone = el("div"), image = () => { const d = petiteTV(e); return d; }, voir = i.tele && sansTV();
  montrer(i.nom, voir && image(), zone, i.tele && !voir && el("button", { type: "button", class: "btn lien", onclick(ev) { ev.currentTarget.remove(); scene.prepend(image()); } }, "Pas de TV ? Voir l'image ici"));
  // Toujours tout l'avancement : un message perdu est rattrapé par le suivant.
  let dernier = 0, prochain = null, garde = {}; const envoyer = () => { prochain = null; dernier = performance.now(); if (s) L.vif(sansTV() ? "tous" : "tv", "p", { n: e.n, ...garde }); };
  arretPetit = Petits.jouer(zone, { jeu: e.jeu, d: e.d, debut: performance.now() + e.t0 - L.maintenant(), teinte: teinte(e, monCamp()),
    direct(o) { garde = { ...garde, ...o }; if (o.f || o.x != null) { clearTimeout(prochain); envoyer(); if (!L.lent) setTimeout(envoyer, 250); } else if (!L.lent) prochain ??= setTimeout(envoyer, Math.max(0, 200 - (performance.now() - dernier))); },
    finir(r) { Sons.jouer("envoye"); mien = { id: e.id, n: e.n, ...r }; if (navigator.vibrate) navigator.vibrate(30); L.envoyer("hote", "resultat", mien); document.body.append(el("p", { class: "fait", role: "status" }, "C'est envoyé !")); } });
}
function petiteTV(e) { miniTV?.arreter(); const cadre = el("div", { class: "tele" }); miniTV = Tableau.creer(cadre, { heure: () => s ? L.maintenant() : 0, photo: id => fiche(id)?.photo ?? "" }); miniTV.etat(e); requestAnimationFrame(() => miniTV?.taille()); return cadre; }
function spectateur(e) {
  ranger(); const p = monPari.sur && e.paris?.[s.moi], ici = sansTV();
  montrer(T.estFinale(e) ? "La finale" : nomMatch(e), ici && petiteTV(e), milieu(duel(e, e.m.but > 1), p ? el("p", { class: "texte" }, `Tu as parié sur ${dansPhrase(e, e.m[p])}.`) : "", !ici && doux("Regarde la TV !")), monScore(e));
}
function point(e) {
  const b = e.bilan, joue = T.dansMatch(e, s.moi), r = b.l.find(r => r.id === s.moi), moiK = e.m.a === monCamp() ? "a" : "b";
  const mot = !b.v ? "Égalité, on rejoue !" : b.sort ? `Toujours à égalité : le sort choisit ${dansPhrase(e, e.m[b.v])}.` : joue ? b.v === moiK ? e.equipes ? "Le point est pour vous !" : "Le point est pour toi !" : `Le point est pour ${dansPhrase(e, e.m[b.v])}.` : `Point pour ${dansPhrase(e, e.m[b.v])} !`;
  const aussi = e.jeu === "troupeau" ? `Il y avait ${e.d.combien} ${Infos.BETES[e.d.cible]}.` : e.jeu === "chrono" ? `Il fallait ${e.d.cible / 1000} secondes.` : "";
  montrer(Infos.JEUX[e.jeu].nom, milieu(el("h2", {}, mot), duel(e, true), el("ol", { class: "palmares" }, b.l.map(x => el("li", { class: x.id === s.moi ? "moi" : "" }, el("b", {}, String(Math.floor(x.place))), Compte.avatar(fiche(x.id) ?? e.gens.find(g => g.id === x.id)), el("b", {}, e.gens.find(g => g.id === x.id).pseudo), el("span", {}, x.dit)))), aussi && doux(aussi)),
    s.estHote && !e.pause && el("div", { class: "pied" }, bouton("Mettre en pause", pauser, "lien")));
  if (joue && r && b.v) Sons.jouer(b.v === moiK ? "bon" : "faux", { dans: .5 });
}
function vainqueur(e) {
  const c = e.m[e.m.v], F = T.estFinale(e), joue = T.dansMatch(e, s.moi), oui = c === monCamp(), pari = e.paris?.[s.moi], suite = T.suivant(e), en = suite === "finale" ? "en finale" : "en " + suite;
  if (F) return montrer("La finale", milieu(el("img", { class: "coupe grande", src: OBJET, alt: "" }), el("h2", {}, oui ? e.equipes ? "La coupe est à vous !" : "La coupe est à toi !" : "Et la coupe revient à…")));
  montrer(nomMatch(e), el("h2", { class: "centre" }, joue ? oui ? e.equipes ? `Vous passez ${en} !` : `Tu passes ${en} !` : e.equipes ? "Votre équipe est éliminée." : "C'est fini pour toi." : `${nomCamp(e, c)} ${e.equipes ? "passent" : "passe"} ${en}.`),
    e.m.ff ? el("p", { class: "doux centre" }, "L'autre camp a quitté la partie.") : pari ? el("p", { class: "texte centre" }, pari === e.m.v ? "Bien vu, 1 point de pari !" : "Pari perdu.") : joue && !oui ? el("p", { class: "doux centre" }, "Tu peux maintenant parier sur les autres matchs.") : null, tableau(e));
}
function fin(e) {
  const g = moi(), c = e.podium[0].c, gagne = g?.camp === c, place = e.podium.find(p => p.c === g?.camp)?.place; Sons.fin(e.id, g ? gagne : undefined);
  if (g && memo.comptee !== e.id) { memo.comptee = e.id; garder(); Compte.terminer(JEU, gagne, { place }); if (!s.essai) Salon.moment?.(`${nomCamp(e, c)} ${e.equipes ? "remportent" : "remporte"} le tournoi`); bilanFin = typeof Passe !== "undefined" ? Passe.bilan() : null; }
  const d = e.devins, noms = d?.ids.map(id => e.gens.find(g => g.id === id)?.pseudo).filter(Boolean) ?? [];
  montrer(gagne ? e.equipes ? "Vous gagnez !" : "Tu gagnes !" : `${nomCamp(e, c)} ${e.equipes ? "gagnent" : "gagne"} !`, el("img", { class: "coupe", src: OBJET, alt: "" }),
    el("ol", { class: "palmares" }, e.podium.map(p => el("li", { class: p.c === g?.camp ? "moi" : "" }, el("b", {}, String(p.place)), visages(e, p.c), el("b", {}, nomCamp(e, p.c))))),
    noms.length ? el("p", { class: "texte centre" }, `${noms.length > 1 ? "Meilleurs devins" : "Meilleur devin"} : ${noms.join(", ")}, ${pl(d.max, "point")}.`) : null, bilanFin,
    s.estHote ? bouton("Refaire un tournoi", ev => { ev.currentTarget.disabled = true; s.rejouer().catch(rate); }, "fort") : el("p", { class: "doux centre" }, `${fiche(s.hote)?.pseudo ?? "L'hôte"} peut relancer un tournoi.`), bouton("Voir le tableau", () => ouvrir(el("h2", {}, "Le tableau"), tableau(e), bouton("Fermer", () => fenetre.close(), "fort"))));
}
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault(); const e = E(), enCours = s.estHote && e?.phase && e.phase !== "fin";
  Aides.partie([e?.camps && { texte: "Le tableau", action: () => ouvrir(el("h2", {}, "Le tableau"), tableau(E()), bouton("Fermer", () => fenetre.close(), "fort")) }, { texte: "Les règles", action: regles }, enCours && !e.pause && { texte: "Mettre en pause", detail: "La manche en cours sera refaite à la reprise.", action: pauser },
    enCours && { texte: "Arrêter le tournoi", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(rate) },
    { texte: "Quitter", detail: "Ton prochain match sera perdu par forfait.", sur: true, action: () => { const p = s; s = null; vider(); accueil(); p.quitter(); } }]);
};
accueil();
if (/[?&]code=/.test(location.search) || Essai.actif) jouer(); // venu du carré à scanner de la TV
}
