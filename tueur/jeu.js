// Les écrans de Tueur. Les règles sont dans moteur.js, les façons d'éliminer dans facons.js.
{
const JEU = "Tueur", MIN = 3, MAX = 30;
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const scene = $("#scene"), fenetre = $("#fenetre");
const DUREES = [[0, "Jusqu'au dernier"], [1, "1 h"], [4, "4 h"], [24, "24 h"], [48, "48 h"]];
const FORMULES = [
  { nom: "Rapide", detail: "1 h", valeurs: { duree: 1, plages: [], prime: true, finale: true } },
  { nom: "Soirée", detail: "4 h", valeurs: { duree: 4, plages: [], prime: true, finale: true } },
  { nom: "Week‑end", detail: "48 h, sans les repas ni la nuit", valeurs: { duree: 48, plages: ["repas", "nuit"], prime: true, finale: true } },
];

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.tueur", memo = { duree: 4, lieux: ["m", "t", "d"], plages: [], refuges: [], prime: true, finale: true, maison: [], vues: [], comptee: "" };
try { Object.assign(memo, JSON.parse(localStorage.getItem(CLE))); } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

let salon = null, etat = null, secret = null, arrets = [], tic = 0;
let ouvert = false, vientDOuvrir = false, envoi = 0, bilan = null, bilanDe = "";

/* ---------- Affichage ---------- */
const COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"];
const joueur = id => etat?.joueurs?.find(j => j.id === id);
const nom = id => id === salon?.moi ? "Toi" : e(joueur(id)?.pseudo ?? "?");
const pseudo = id => e(joueur(id)?.pseudo ?? "?");
const av = (id, c = "") => `<span class="av ${c}" data-av="${e(id)}"></span>`;
function photos(racine) {
  for (const s of racine.querySelectorAll("[data-av]")) {
    const id = s.dataset.av, a = Compte.avatar(salon?.joueurs.find(j => j.id === id) ?? { pseudo: joueur(id)?.pseudo ?? "?" });
    const i = (etat?.joueurs ?? []).findIndex(j => j.id === id);
    if (!a.querySelector("img") && i >= 0) a.style.background = COULEURS[i % COULEURS.length];
    s.replaceChildren(a);
  }
}
function montrer(html, titre = JEU) { scene.innerHTML = html; $("#titre").textContent = titre; $("#retour").setAttribute("aria-label", salon ? "Quitter ou revenir au menu" : "Retour au menu"); photos(scene); }
function ouvrir(html) { fenetre.innerHTML = `<div class="dedans">${html}</div>`; photos(fenetre); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
const fermer = () => { if (fenetre.open) fenetre.close(); };
fenetre.addEventListener("click", ev => { if (ev.target === fenetre) fermer(); });
fenetre.addEventListener("close", () => { fenetre.innerHTML = ""; });
const btn = (a, t, c = "", v = "", plus = "") => `<button type="button" class="btn ${c}" data-a="${a}" data-v="${e(v)}" ${plus}>${t}</button>`;
let bulle;
function signaler(t) { bulle?.remove(); const b = bulle = document.createElement("p"); b.className = "bulle"; b.setAttribute("role", "status"); b.textContent = t; (fenetre.open ? fenetre : document.body).append(b); setTimeout(() => b.remove(), 5000); }

function accueil() {
  montrer("");
  scene.append(Accueil.creer({ teinte: "#26262b", photo: "../commun/photos/tueur.jpg", film: { src: "../commun/scenes/tueur", bruits: [[.98, "lame"], [1.02, "impact"]] }, nom: "Tueur", phrase: "Tu as une cible. Quelqu'un d'autre t'a pour cible.", detail: `De ${MIN} à ${MAX} joueurs, une soirée ou un week‑end`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: enligne, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos façons", action: maison }] }));
}
function regles() {
  const o = n => `../undercover/personnages/${n}.png`;
  ouvrir(`<h2>Comment on joue</h2><div id="demo"></div>
<h2>Qui gagne</h2><p class="doux">Le dernier en vie. Si la partie s'arrête avant, c'est le survivant qui a fait le plus de victimes.</p>
<h2>Éliminé ?</h2><p class="doux">Tu deviens un fantôme : tu vois qui chasse qui, tu paries sur le gagnant et tu juges les désaccords. Garde tout pour toi !</p>
<h2>Pas d'accord ?</h2><p class="doux">Ta cible dit non alors que c'est arrivé ? Tu peux demander une fois aux fantômes de trancher. Ils ont 10 minutes pour voter, et leur décision est définitive.</p>
<h2>À respecter</h2><p class="doux">Pas de force et rien de dangereux. On n'élimine personne au volant, au lit ou aux toilettes. Un objet posé de force dans la main ne compte pas.</p>
<h2>Trêve et heures protégées</h2><p class="doux">Pendant un repas, la nuit ou une trêve de l'hôte, personne ne peut mourir. Les lieux protégés choisis au départ marchent sur l'honneur.</p>
<h2>Prime et finale</h2><p class="doux">Trop de discrétion ? Une prime tombe sur toi, et te tuer compte pour deux victimes. Quand il ne reste que trois joueurs, la fin approche : 30 minutes, ou 4 heures dans une longue partie.</p>
<h2>Bon à savoir</h2><p class="doux">Tu peux changer de façon ${Moteur.CHANGEMENTS} fois par partie. L'app ne peut pas sonner quand elle est fermée. La partie reste enregistrée tant que l'un de vous ouvre le jeu au moins une fois par 24 heures et le laisse affiché une minute.</p>
<div class="bas">${btn("fermer", "Compris", "fort")}</div>`);
  $("#demo").replaceWith(Aides.regles([
    { image: "../commun/objets/tueur.png", texte: "Tu reçois en secret une cible et une façon de l'éliminer." },
    { image: o("undercover"), texte: "Piège ta cible dans la vraie vie, par exemple en lui faisant tenir une cuillère." },
    { image: o("juge"), texte: "Réussi ? Touche « Je l'ai eue ». Ta cible confirme sur son téléphone." },
    { image: o("vengeur"), texte: "Tu hérites de sa cible, avec une nouvelle façon de faire. Le dernier en vie gagne." }]));
}

/* ---------- Les façons écrites par le groupe ---------- */
let brouillon = "";
const CROIX = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
function maison() {
  ouvrir(`<h2>Nos façons</h2><p class="doux">Écris des façons d'éliminer quelqu'un, avec vos blagues à vous. Il faut que la cible fasse le geste elle-même, sans danger.</p>
${memo.maison.length ? `<ul class="maison">${memo.maison.map((t, i) => `<li><b>${e(t)}</b><button type="button" data-a="maison-oter" data-v="${i}" aria-label="Supprimer cette façon">${CROIX}</button></li>`).join("")}</ul>` : ""}
${memo.maison.length < 25 ? `<h2><label for="m-texte">La façon</label></h2><input id="m-texte" class="champ" maxlength="120" autocomplete="off" placeholder="Fais imiter le voisin à ta cible" value="${e(brouillon)}"><p class="doux">Écris « ta cible » : son pseudo prendra la place.</p>` : `<p class="doux">Tu as 25 façons, c'est le maximum.</p>`}
<div class="bas">${memo.maison.length < 25 ? btn("maison-plus", "Ajouter", "fort") : ""}${btn("fermer", "Terminé", "lien")}</div>`);
}
// Chacun apporte ses façons dans sa fiche ; l'hôte les réunit au lancement.
function apporter(s = attendu) { if (s && JSON.stringify(s.joueurs?.find(j => j.moi)?.data?.maison ?? []) !== JSON.stringify(memo.maison)) s.maFiche({ maison: memo.maison }).catch(x => console.warn(x)); }
const reunies = s => [...memo.maison, ...(s?.joueurs ?? []).filter(j => !j.moi && Array.isArray(j.data?.maison)).flatMap(j => j.data.maison)].filter(x => typeof x === "string");

/* ---------- Salle d'attente ---------- */
let zone = null, attendu = null, compteMaison = -1;
function reglages(el, s = attendu) {
  if (s && s !== attendu) { attendu = s; apporter(s); s.ecouter("joueurs", () => { if (attendu === s && zone?.isConnected && reunies(s).length !== compteMaison) reglages(zone); }); }
  const n = compteMaison = reunies(s).length;
  zone = el; el.classList.add("options-salon");
  const puces = (a, l, actif) => `<div class="puces">${l.map(([v, t]) => `<button type="button" data-a="${a}" data-v="${v}" aria-pressed="${actif(v)}">${t}</button>`).join("")}</div>`;
  const bascule = (v, t, d) => `<button type="button" class="bascule" role="switch" aria-checked="${memo[v]}" data-a="option" data-v="${v}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  el.innerHTML = `<h2>Partie</h2><div class="formules"></div>
<h2>Durée</h2>${puces("duree", DUREES, v => memo.duree === v)}
<h2>Où êtes-vous ?</h2>${puces("lieu", Object.entries(FACONS.lieux), v => memo.lieux.includes(v))}
<h2>Heures sans meurtre</h2>${puces("plage", Object.entries(Moteur.PLAGES).map(([v, p]) => [v, p.nom]), v => memo.plages.includes(v))}
${memo.plages.length ? `<p class="doux">${memo.plages.map(v => Moteur.PLAGES[v].detail).join(". ")}.</p>` : ""}
<h2>Lieux protégés</h2>${puces("refuge", Moteur.REFUGES.map((n, i) => [i, n]), v => memo.refuges.includes(v))}
<p class="doux">Les toilettes, le lit et la voiture le sont toujours.</p>
${bascule("prime", "Prime sur les discrets", "Un joueur qui ne tente rien vaut deux victimes.")}${bascule("finale", "Finale accélérée", "À trois joueurs, le temps devient court.")}
<button type="button" class="bascule" data-a="maison"><span><b>Nos façons</b><small>${n ? `${n > 1 ? `${n} façons` : "1 façon"} du groupe dans cette partie` : "Ajoute vos blagues à vous."}</small></span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  $(".formules", el).replaceWith(Aides.formules(FORMULES, memo, v => { Object.assign(memo, v); garder(); reglages(el); }));
}
const patienter = t => montrer(`<div class="attente"><img src="../commun/objets/tueur.png" alt=""><p>${t}</p></div>`);

async function enligne() {
  const s = await Salon.ouvrir({ jeu: "tueur", titre: JEU, min: MIN, max: MAX, reglages, longue: true });
  zone = attendu = null;
  if (!s) return accueil();
  salon = s; oublier(); patienter("Les cibles sont tirées au sort…");
  s.surAction(arbitrer);
  arrets = [
    s.ecouter("hote", () => { G = null; prendreMain(); if (etat) dessiner(); }),
    s.ecouter("etat", v => { if (!v?.id) return; etat = v; prendreMain(); dessiner(); }),
    s.ecouter("canaux", c => { prendreMain(); const p = c?.["j-" + s.moi]; if (p && JSON.stringify(p) !== JSON.stringify(secret)) { if (p.contrat?.k !== secret?.contrat?.k || (p.touche && !secret?.touche)) ouvert = false; secret = p; envoi = 0; dessiner(); } }),
    s.ecouter("joueurs", () => { departs(); photos(scene); }),
    s.ecouter("attente", () => { oublier(); fermer(); attendu = null; patienter("Les cibles sont tirées au sort…"); }),
    s.ecouter("lancement", prendreMain),
    s.ecouter("fin", raison => { partir(); ouvrir(`<h2>${raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"}</h2><p class="doux">${raison === "perdu" ? "Touche « Jouer » pour reprendre la partie." : "Tu peux créer une autre partie quand tu veux."}</p><div class="bas">${btn("fermer", "D'accord", "fort")}</div>`); }),
  ];
  clearInterval(tic); tic = setInterval(battre, 1000);
}
function oublier() { G = null; ecrit = {}; etat = null; secret = null; ouvert = false; envoi = 0; }
function partir() { for (const f of arrets) f?.(); arrets = []; clearInterval(tic); salon = null; oublier(); fermer(); accueil(); }

/* ---------- L'arbitre : seulement sur le téléphone de l'hôte ---------- */
let G = null, ecrit = {};
// Le téléphone de l'hôte dort la plupart du temps : un autre reprend alors l'état complet dans le canal « arbitre ».
function prendreMain() {
  const s = salon; if (!s || !s.estHote || G || s.phase !== "jeu") return;
  if (!s.etat?.id) { G = Moteur.creer(s.joueurs, { ...memo, maison: reunies(s) }, s.maintenant()); ecrit = {}; return publier(); }
  const a = s.canaux?.arbitre; if (a?.id === s.etat.id) { G = a; ecrit = {}; departs(); }
}
// Les façons sorties sur ce téléphone passent après les autres à la prochaine partie.
function retenir() { const l = G.sorties.filter(n => typeof n === "number"); memo.vues = [...memo.vues.filter(n => !l.includes(n)), ...l].slice(-120); garder(); }
function publier() {
  if (G.phase === "fin") retenir();
  const canaux = { arbitre: { membres: [], data: G } };
  for (const j of G.joueurs) { const data = Moteur.privee(G, j.id), t = JSON.stringify(data); if (ecrit[j.id] !== t) { ecrit[j.id] = t; canaux["j-" + j.id] = { membres: [j.id], data }; } }
  return salon.ecrireTout({ etat: Moteur.publique(G), canaux }).catch(x => { console.warn(x); G = null; prendreMain(); });
}
const pause = ms => new Promise(ok => setTimeout(ok, ms));
async function arbitrer(a) {
  for (let k = 0; k < 60 && salon && !G; k++) { prendreMain(); if (!G) await pause(200); }
  if (!G || !salon?.estHote) return;
  const t = a.t ?? salon.maintenant();
  if (a.type === "arreter") { if (a.de === salon.hote && Moteur.finir(G, t)) publier(); return; }
  if (a.type === "treve" || a.type === "reprendre") { if (a.de === salon.hote && (a.type === "treve" ? Moteur.poserTreve(G, Math.max(0, Math.min(1440, +a.data?.min || 0)), t) : Moteur.leverTreve(G, t))) publier(); return; }
  // Après une relève, une action déjà traitée peut revenir : son numéro est gardé avec l'état.
  if (a.id && G.vues?.includes(a.id)) return;
  if (a.id) G.vues = [...(G.vues ?? []).slice(-59), a.id];
  // Une action envoyée avant la fin du temps compte, même si l'arbitre la reçoit après.
  if (G.fin && t >= G.fin) { if (Moteur.finir(G, G.fin)) publier(); return; }
  if (Moteur.jouer(G, a.de, a.type, a.data, t)) publier();
}
function departs() {
  const s = salon; if (!G || !s?.estHote || !s.joueurs.some(j => j.moi)) return;
  let change = false;
  for (const j of G.joueurs) if (!j.parti && !s.joueurs.some(x => x.id === j.id)) change = Moteur.depart(G, j.id, s.maintenant()) || change;
  if (change) publier();
}
function envoyer(type, data) {
  const n = envoi = Date.now(); dessiner();
  const rate = t => { if (envoi === n) { envoi = 0; dessiner(); if (t) signaler(t); } };
  salon.agir(type, data).catch(x => { console.warn(x); rate("Pas de connexion. Réessaie dans un instant."); });
  setTimeout(() => rate(""), 90000);
}

/* ---------- La partie ---------- */
function battre() {
  if (!salon || !etat || etat.phase !== "jeu") return;
  const z = $("#temps"), t = salon.maintenant();
  // Pendant une trêve, le chrono est arrêté.
  if (z) z.textContent = etat.treve && !etat.treve.fin ? "Trêve" : etat.fin ? duree(etat.fin - (etat.treve ? Math.max(t, etat.treve.fin) : t)) : duree(t - etat.debut);
  const f = $("#forcer"); if (f && secret?.coup) f.hidden = !!abri(t) || t < (secret.coup.limite ?? secret.coup.t + etat.attente);
  if (cleAbri(t) !== abriVu) return dessiner();
  if (G && salon.estHote && Moteur.veiller(G, t)) publier();
  // Petit délai : les actions parties juste avant la fin arrivent d'abord.
  if (etat.fin && t >= etat.fin + 5000 && G && salon.estHote && Moteur.finir(G, G.fin)) publier();
}
function duree(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, deux = n => String(n).padStart(2, "0");
  return d ? `${d} j ${h} h` : h ? `${h} h ${deux(m)}` : `${m}:${deux(s % 60)}`;
}
// La protection en cours, calculée par chaque téléphone à partir de l'état public.
let abriVu = "";
const abri = (t = salon.maintenant()) => Moteur.protege(etat, t), cleAbri = t => { const p = abri(t); return p ? p.nom + p.fin : ""; };
const horaire = t => new Date(t).toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" });
function treve() {
  const p = abri(); if (!p) return "";
  return `<section class="alerte-carte"><h2>${p.nom === "Trêve" ? "C'est la trêve" : `${p.nom}, personne ne meurt`}</h2><p class="doux">${p.fin ? `Les meurtres reprennent à ${horaire(p.fin)}.` : "L'hôte dira quand les meurtres reprennent."}</p>${etat.treve && salon.estHote ? btn("reprendre", "Reprendre la partie", "fort") : ""}</section>`;
}
const moment = t => { const d = new Date(t), h = d.toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" }); return d.toDateString() === new Date().toDateString() ? `à ${h}` : `${d.toLocaleDateString("fr", { weekday: "long" })} à ${h}`; };

function touche() {
  const t = secret.touche; if (!t) return "";
  return `<section class="alerte-carte rouge"><h2>Quelqu'un dit t'avoir éliminé</h2><p class="doux">Sa mission :</p><b>${e(t.texte)}</b><p>Est-ce que c'est vraiment arrivé ?</p>
<div class="duo">${btn("avoue", "Oui, je suis mort", "oui", t.k, envoi ? "disabled" : "")}${btn("nie", "Non", "", t.k, envoi ? "disabled" : "")}</div></section>`;
}
function attente() {
  const c = secret.coup, p = pseudo(c.vers);
  return `<section class="alerte-carte"><div class="tete">${av(c.vers)}<h2>${p} doit confirmer</h2></div><p class="doux">Dis à ${p} d'ouvrir l'app et de toucher « Oui, je suis mort ».</p>
<div id="forcer" hidden>${btn("forcer", "Pas de réponse : valider quand même", "fort", c.k, envoi ? "disabled" : "")}</div>${btn("annuler", "Je me suis trompé, annuler", "lien", c.k, envoi ? "disabled" : "")}</section>`;
}
const proces = () => `<section class="alerte-carte"><h2>Les fantômes délibèrent</h2><p class="doux">${secret.proces.voix} sur ${pl(secret.proces.jures, "fantôme")} ${secret.proces.voix > 1 ? "ont" : "a"} voté. Sans majorité, ${pseudo(secret.proces.vers)} reste en vie.</p></section>`;
const refus = () => `<section class="alerte-carte"><h2>${secret.perdu ? "Les fantômes ne t'ont pas cru" : `${pseudo(secret.refus)} dit que non`}</h2><p class="doux">${secret.perdu ? `${pseudo(secret.refus)} reste en vie. Il faudra recommencer.` : "Mettez-vous d'accord, puis réessaie si besoin."}</p>${secret.appel ? btn("appel", "Demander aux fantômes", "", secret.appel, envoi ? "disabled" : "") : ""}</section>`;
/* Côté fantôme : juger les désaccords et parier sur le gagnant. */
const jury = () => (secret.jury ?? []).map(c => c.vote != null ? `<section class="alerte-carte"><h2>Ton vote est parti</h2><p class="doux">On attend les autres fantômes.</p></section>`
  : `<section class="alerte-carte"><div class="tete"><span class="paire">${av(c.de)}${av(c.vers)}</span><h2>${pseudo(c.de)} dit avoir éliminé ${pseudo(c.vers)}</h2></div><b>${e(c.texte)}</b><p class="doux">${pseudo(c.vers)} dit que non. Qui dit vrai ?</p><div class="duo">${btn("juger", "C'est arrivé", "", c.k + ".1", envoi ? "disabled" : "")}${btn("juger", "Pas arrivé", "", c.k + ".0", envoi ? "disabled" : "")}</div></section>`).join("");
function pari() {
  if (secret.pari) return `<p class="doux centre">Tu as parié sur <b>${pseudo(secret.pari)}</b>${joueur(secret.pari)?.mort ? ", éliminé depuis" : ""}.</p>`;
  const l = etat.joueurs.filter(j => !j.mort); if (l.length < 3) return "";
  return `<h2>Qui va gagner ?</h2><p class="doux">Un seul pari. On verra à la fin qui avait raison.</p><div class="tuiles">${l.map(j => `<button type="button" data-a="parier" data-v="${e(j.id)}" ${envoi ? "disabled" : ""}>${av(j.id)}<b>${e(j.pseudo)}</b></button>`).join("")}</div>`;
}
function contrat() {
  const c = secret.contrat, off = envoi ? "disabled" : "";
  if (!ouvert) return `<button type="button" class="dos" data-a="tourner"><img src="../commun/objets/tueur.png" alt=""><b>Ta cible</b><small>Touche pour voir, à l'abri des regards</small></button>`;
  return `<div class="bloc ${vientDOuvrir ? "neuve" : ""}"><button type="button" class="contrat" data-a="tourner" aria-label="Cacher ma cible">${av(c.cible)}<span class="cible">${pseudo(c.cible)}</span>${etat.prime === c.cible ? `<span class="aide">Sa tête est mise à prix : deux victimes d'un coup.</span>` : ""}<span class="facon">${e(c.texte)}</span>${c.aide ? `<span class="aide">${e(c.aide)}</span>` : ""}<small>Touche pour cacher</small></button>
<div class="duo">${btn("touche", "Je l'ai eue", "fort", c.k, off || abri() ? "disabled" : "")}${btn("changer", `Changer (${c.change})`, "", c.k, off || !c.change ? "disabled" : "")}</div></div>`;
}
const film = l => `<ul class="film">${l.map(x => x.type === "finale" ? `<li><img src="../commun/objets/tueur.png" alt=""><p><b>Finale à trois</b><small>${moment(x.t)}</small></p></li>` : x.type === "prime" ? `<li>${av(x.a)}<p>Une prime sur <b>${pseudo(x.a)}</b><small>${moment(x.t)}</small></p></li>` : x.type === "parti" ? `<li>${av(x.a)}<p><b>${pseudo(x.a)}</b> a quitté la partie<small>${moment(x.t)}</small></p></li>`
  : `<li>${av(x.a)}<p><b>${pseudo(x.a)}</b> a éliminé <b>${pseudo(x.b)}</b><small>${e(x.texte)}${x.prime ? ", avec la prime" : ""}${x.jury ? ", jugé par les fantômes" : ""}</small><small>${moment(x.t)}</small></p></li>`).join("")}</ul>`;
const gens = () => [...etat.joueurs].sort((a, b) => !!a.mort - !!b.mort || b.tues - a.tues || (b.mort ?? 0) - (a.mort ?? 0));
const liste = () => `<ul class="gens">${gens().map(j => `<li class="${j.mort ? "mort" : ""}">${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.parti ? "A quitté la partie" : j.mort ? "Éliminé" : j.id === etat.prime ? "Prime : vaut deux victimes" : "En vie"}</small></div><strong>${j.tues ? pl(j.tues, "victime") : ""}</strong></li>`).join("")}</ul>`;

// La partie dure toute la soirée : pas de musique pendant, et un bruit seulement pour ce que tout le monde apprend.
// La même nouvelle s'affiche en grand : on la voit même sans le son.
function annoncer(t, id, genre = "") {
  if (!t || document.hidden) return; document.querySelector(".annonce")?.remove();
  const d = document.createElement("div"); d.className = "annonce " + genre; d.setAttribute("role", "status"); d.innerHTML = `<div>${id ? av(id, "geant") : ""}<b>${e(t[0])}</b><p>${e(t[1])}</p></div>`;
  photos(d); d.onclick = () => d.remove(); document.body.append(d); setTimeout(() => d.remove(), 4400);
}
let entendu = null;
function sonner() {
  Sons.musique(etat.phase === "jeu" ? null : "tueur"); const n = etat.id + etat.journal.length;
  if (entendu?.startsWith(etat.id) && entendu !== n && etat.journal.length) {
    const l = etat.journal.at(-1); Sons.commun(l.type === "prime" ? "nouvelle" : "gong");
    annoncer(l.type === "finale" ? ["Finale à trois", "Le temps devient court."] : l.type === "prime" ? [l.a === salon.moi ? "Ta tête est mise à prix" : `Une prime sur ${joueur(l.a)?.pseudo ?? "?"}`, "Deux victimes d'un coup pour qui l'élimine."] : l.type === "parti" ? null : [`${joueur(l.b)?.pseudo ?? "?"}, c'est fini`, l.texte], l.b ?? l.a, l.b != null ? "mort" : l.type === "prime" ? "prime" : "");
  }
  entendu = n;
}
function dessiner() {
  if (!etat || !salon) return;
  if (etat.phase === "fin") return final();
  sonner();
  if (!secret || secret.partie !== etat.id) return patienter("Ta cible arrive…");
  abriVu = cleAbri();
  const vivants = etat.joueurs.filter(j => !j.mort).length, moi = joueur(salon.moi);
  montrer(`<div class="bandeau"><div><small>En vie</small><b>${vivants}/${etat.joueurs.length}</b></div><div><small>${etat.fin ? "Reste" : "Durée"}</small><b id="temps"></b></div><div><small>Mes victimes</small><b>${moi?.tues ?? 0}</b></div></div>
${touche()}
${treve()}
${etat.finale && !abri() ? `<section class="alerte-carte"><h2>Finale à trois</h2><p class="doux">À la fin du temps, le survivant avec le plus de victimes gagne.</p></section>` : ""}
${secret.refus && !secret.coup ? refus() : ""}
${secret.coup ? attente() : secret.proces ? proces() : secret.contrat ? contrat() : ""}
${jury()}
${envoi ? `<p class="doux centre" role="status">Envoi en cours, une minute au plus…</p>` : ""}
${secret.fantome ? `<section class="alerte-carte"><h2>Tu es un fantôme</h2><p class="doux">Voici qui chasse qui. Garde-le pour toi !</p></section>
<ul class="chaine">${secret.chaine.map(c => `<li><span class="paire">${av(c.de)}${av(c.vers)}</span><p><b>${pseudo(c.de)}</b> chasse <b>${pseudo(c.vers)}</b><br><small>${e(c.texte)}</small></p></li>`).join("")}</ul>
${pari()}` : ""}
<h2>Les joueurs</h2>${liste()}
${etat.journal.length ? `<h2>Ce qui s'est passé</h2>${film([...etat.journal].reverse())}` : ""}
<h2>Lieux protégés</h2><p class="doux">${["Les toilettes", "le lit", "la voiture", ...etat.refuges.map(i => Moteur.REFUGES[i]?.toLowerCase()).filter(Boolean)].join(", ")}.</p><div></div>`);
  if (!document.hidden && !secret.fantome) (secret.touche ? 0 : ouvert ? Aides.astuce("tueur.fait", "Quand c'est réussi, dis-le à ta cible puis touche « Je l'ai eue ».") : Aides.astuce("tueur.cible", "Touche la carte pour voir ta cible, à l'abri des regards."));
  battre();
}

/* ---------- Fin ---------- */
function article() {
  const a = Article.ecrire(etat, FACONS.liste);
  return `<article class="gazette"><small>Édition spéciale, ${new Date(etat.termine).toLocaleDateString("fr", { day: "numeric", month: "long", year: "numeric" })}</small><h3>${e(a.titre)}</h3><p class="chapeau">${e(a.chapeau)}</p>${a.paragraphes.map(p => `<p>${e(p)}</p>`).join("")}</article>${btn("partager", "Partager l'article")}`;
}
function final() {
  if (bilanDe !== etat.id) {
    bilanDe = etat.id; bilan = null; Sons.musique("tueur"); Sons.fin(etat.id, joueur(salon.moi) ? etat.gagnants.includes(salon.moi) : undefined);
    if (memo.comptee !== etat.id && joueur(salon.moi)) {
      memo.comptee = etat.id; garder();
      try { Compte.terminer(JEU, etat.gagnants.includes(salon.moi), { victimes: joueur(salon.moi).tues, duree: "long.tueur" }); bilan = Passe.bilan(); } catch (x) { console.warn(x); }
    }
    fermer(); scrollTo(0, 0); scene.classList.add("premiere"); setTimeout(() => scene.classList.remove("premiere"), 1800);
  }
  const g = etat.gagnants, noms = g.map(pseudo), seul = etat.joueurs.filter(j => !j.mort).length === 1;
  const titre = !g.length ? "Personne ne gagne" : noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)} gagnent` : `${noms[0]} gagne`;
  montrer(`<div class="vainqueurs">${g.map(i => av(i, "geant")).join("") || '<img src="../commun/objets/tueur.png" alt="">'}</div><h2 class="gagne">${titre}</h2>
<p class="doux centre">${!g.length ? "Aucun survivant n'a fait de victime." : seul ? "Dernier en vie." : "Le plus de victimes parmi les survivants."}</p><div id="bilan"></div>
<h2>Les joueurs</h2>${liste()}
${etat.paris?.length ? `<h2>Les paris des fantômes</h2><ul class="gens">${etat.paris.map(p => `<li>${av(p.de)}<div><b>${nom(p.de)}</b><small>Avait misé sur ${p.sur === salon.moi ? "toi" : pseudo(p.sur)}</small></div><strong>${p.juste ? "Gagné" : "Raté"}</strong></li>`).join("")}</ul>` : ""}
<h2>Le journal du crime</h2>${article()}
${etat.journal.length ? `<h2>Le film de la partie</h2>${film(etat.journal)}` : ""}
<div class="bas">${salon.estHote ? btn("rejouer", "Rejouer", "fort") : "<p>L'hôte peut relancer une partie.</p>"}</div>`, "Résultat");
  if (bilan) $("#bilan").append(bilan);
  // Le journal arrive en tournant, comme dans les vieux films, la première fois qu'on descend jusqu'à lui.
  const une = $(".gazette"); if (une && gazetteDe !== etat.id && "IntersectionObserver" in window) {
    une.classList.add("cachee"); const o = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); gazetteDe = etat?.id; une.classList.replace("cachee", "arrive"); }, { threshold: .15 }); o.observe(une);
  }
}
let gazetteDe = null;

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const BOUTONS = {
  enligne, regles, fermer, maison,
  "maison-plus"() { const t = $("#m-texte").value.trim().replace(/\s+/g, " "); if (!t) return $("#m-texte").focus(); if (!memo.maison.includes(t)) memo.maison = [...memo.maison, t]; brouillon = ""; garder(); apporter(); if (zone?.isConnected) reglages(zone); maison(); },
  "maison-oter"(v) { brouillon = $("#m-texte")?.value ?? ""; memo.maison = memo.maison.filter((_, i) => i !== +v); garder(); apporter(); if (zone?.isConnected) reglages(zone); maison(); },
  appel(v) { envoyer("appel", { k: +v }); }, juger(v) { const [k, oui] = v.split("."); envoyer("juger", { k: +k, oui: oui === "1" }); },
  parier(v) { ouvrir(`<h2>Parier sur ${pseudo(v)} ?</h2><p class="doux">Tu ne pourras plus changer.</p><div class="bas">${btn("parier-oui", "Je parie", "fort", v)}${btn("fermer", "Annuler", "lien")}</div>`); },
  "parier-oui"(v) { fermer(); envoyer("parier", { joueur: v }); },
  duree(v) { memo.duree = +v; garder(); reglages(zone); },
  lieu(v) { const l = alterner(memo.lieux, v); if (l.length) memo.lieux = l; garder(); reglages(zone); },
  tourner() { Sons.jouer("carte"); ouvert = !ouvert; vientDOuvrir = ouvert; dessiner(); vientDOuvrir = false; },
  touche(v) { const c = secret.contrat; ouvrir(`<h2>Tu as eu ${pseudo(c.cible)} ?</h2><p>${e(c.texte)}</p><p class="doux">${pseudo(c.cible)} verra cette mission et devra confirmer sur son téléphone.</p><div class="bas">${btn("touche-oui", "Oui, c'est fait", "fort", v)}${btn("fermer", "Pas encore", "lien")}</div>`); },
  "touche-oui"(v) { fermer(); ouvert = false; envoyer("toucher", { k: +v }); },
  changer(v) { ouvrir(`<h2>Changer de façon ?</h2><p class="doux">Tu gardes la même cible. Il te reste ${pl(secret.contrat.change, "changement")} pour toute la partie.</p><div class="bas">${btn("changer-oui", "Changer", "fort", v)}${btn("fermer", "Garder celle-ci", "lien")}</div>`); },
  "changer-oui"(v) { fermer(); envoyer("changer", { k: +v }); },
  avoue(v) { ouvrir(`<h2>Tu es vraiment éliminé ?</h2><p class="doux">On ne peut pas revenir en arrière.</p><div class="bas">${btn("avoue-oui", "Oui, je suis mort", "fort", v)}${btn("fermer", "Annuler", "lien")}</div>`); },
  "avoue-oui"(v) { fermer(); envoyer("repondre", { k: +v, oui: true }); },
  nie(v) { envoyer("repondre", { k: +v, oui: false }); },
  annuler(v) { envoyer("annuler", { k: +v }); }, forcer(v) { envoyer("forcer", { k: +v }); },
  option(v) { memo[v] = !memo[v]; garder(); reglages(zone); },
  plage(v) { memo.plages = alterner(memo.plages, v); garder(); reglages(zone); }, refuge(v) { memo.refuges = alterner(memo.refuges, +v); garder(); reglages(zone); },
  treve() { ouvrir(`<h2>Mettre en trêve</h2><p class="doux">Personne ne peut mourir et le chrono s'arrête chez tout le monde.</p>${[[30, "30 minutes"], [60, "1 heure"], [120, "2 heures"], [0, "Jusqu'à ce que je reprenne"]].map(([v, t]) => btn("treve-oui", t, "", v)).join("")}<div class="bas">${btn("fermer", "Annuler", "lien")}</div>`); },
  "treve-oui"(v) { fermer(); envoyer("treve", { min: +v }); }, reprendre() { envoyer("reprendre"); },
  async partager() {
    const a = Article.ecrire(etat, FACONS.liste), text = [a.titre.toUpperCase(), a.chapeau, ...a.paragraphes].join("\n\n");
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); signaler("Article copié."); } } catch (x) { if (x.name !== "AbortError") signaler("L'article n'a pas pu être partagé."); }
  },
  "stop-oui"() { fermer(); envoyer("arreter"); },
  rejouer(v, b) { b.disabled = true; salon.rejouer().catch(() => { b.disabled = false; signaler("Pas de connexion. Réessaie dans un instant."); }); },
  menu() { location.href = "../"; },
  quitter() { const s = salon; partir(); s?.quitter(); },
};
document.addEventListener("click", ev => { const b = ev.target.closest?.("[data-a]"); if (b && !b.disabled) BOUTONS[b.dataset.a]?.(b.dataset.v, b); });
$("#retour").addEventListener("click", ev => {
  if (!salon) return; ev.preventDefault(); fermer();
  const enJeu = etat?.phase === "jeu", hote = salon.estHote && enJeu;
  Aides.partie([{ texte: "Les règles", action: regles },
    hote && (etat.treve ? { texte: "Reprendre la partie", action: BOUTONS.reprendre } : { texte: "Mettre en trêve", detail: "Personne ne meurt, le chrono s'arrête.", action: BOUTONS.treve }),
    { texte: "Revenir au menu", detail: enJeu ? "La partie continue. Tu la reprends avec «\u00a0Jouer\u00a0»." : "", action: BOUTONS.menu },
    hote && { texte: "Terminer la partie", detail: "Elle s'arrête pour tout le monde.", action: BOUTONS["stop-oui"], sur: true },
    { texte: enJeu ? "Abandonner la partie" : "Quitter le salon", detail: enJeu ? "Tu ne pourras pas revenir. Ton chasseur prend une autre cible." : "", action: BOUTONS.quitter, sur: enJeu }]);
});
// La cible ne reste pas à l'écran quand on range ou prête son téléphone.
document.addEventListener("visibilitychange", () => { if (document.hidden && ouvert) { ouvert = false; dessiner(); } });
accueil(); if (new URLSearchParams(location.search).get("code") || Essai.actif) enligne();
}
