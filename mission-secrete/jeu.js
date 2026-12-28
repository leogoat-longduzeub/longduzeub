// Les écrans de Mission secrète. Les règles sont dans moteur.js, les missions dans missions.js.
{
const JEU = "Mission secrète", MIN = 3, MAX = 16;
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${Math.abs(n) > 1 ? "s" : ""}`;
const scene = $("#scene"), fenetre = $("#fenetre");
const DUREES = [[60, "1 h"], [120, "2 h"], [180, "3 h"], [0, "Sans limite"]];
const FORMULES = [
  { nom: "Rapide", detail: "1 h, trois missions", valeurs: { duree: 60, histoires: false, complices: false, commune: false, eclair: true } },
  { nom: "Normale", detail: "2 h, avec tout", valeurs: { duree: 120, histoires: true, complices: true, commune: true, eclair: true } },
  { nom: "Longue", detail: "3 h, avec tout", valeurs: { duree: 180, histoires: true, complices: true, commune: true, eclair: true } },
];
const OPTIONS = [["eclair", "Missions éclair", "De temps en temps, un défi pour tous. La première personne à le réussir gagne 3 points."], ["histoires", "Histoires", "Une mission en trois étapes, de plus en plus osées."], ["complices", "Complices", "À deux : l'un sait quoi faire, l'autre sait à qui."], ["commune", "Mission commune", "Tout le groupe la fait, un traître la sabote. Dès 4 joueurs."]];

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.mission-secrete", memo = { duree: 120, lieux: ["m", "t"], histoires: true, complices: true, commune: true, eclair: true, maison: [], vues: [], comptee: "" };
try { Object.assign(memo, JSON.parse(localStorage.getItem(CLE))); } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

let salon = null, etat = null, secret = null, arrets = [], tic = 0;
let ouverte = 0, vientDOuvrir = false, envoyees = new Set(), choix = "", bilan = null, bilanDe = "";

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
  scene.append(Accueil.creer({ teinte: "#7c1c1c", photo: "../commun/photos/mission-secrete.jpg", film: { src: "../commun/scenes/mission-secrete", bruits: [[.6, "papier"], [.95, "revele"]] }, nom: "Mission secrète", phrase: "Trois missions secrètes, toute la soirée. Ne te fais pas griller.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun", action: enligne, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Nos missions", action: maison }] }));
}
function regles() {
  const o = n => `../undercover/personnages/${n}.png`;
  ouvrir(`<h2>Comment on joue</h2><div id="demo"></div>
<h2>Accuser</h2><p class="doux">Si tu as démasqué une de ses missions en cours, elle est perdue et tu prends ses points. Si tu te trompes, tu perds 1 point. Tu as droit à ${Moteur.ACCUSATIONS} erreurs.</p>
<h2>Les histoires</h2><p class="doux">Trois étapes avec la même personne, pour 1, 2 puis 3 points. L'étape suivante arrive quand la précédente est confirmée.</p>
<h2>Les complices</h2><p class="doux">Vous êtes deux sur la même mission. L'un sait quoi faire, l'autre sait à qui : parlez-vous sans vous faire remarquer. 3 points chacun.</p>
<h2>La mission commune</h2><p class="doux">Tout le groupe a 15 minutes pour la réussir, puis vote. Réussie, elle rapporte 2 points à chacun, sauf au traître. Trouver le traître rapporte 1 point. S'il la fait rater sans être démasqué, il en gagne 3.</p>
<h2>Les missions éclair</h2><p class="doux">Tout le monde reçoit le même défi en même temps, pour 10 minutes. La première personne qui le réussit, avec un témoin, gagne 3 points.</p>
<h2>Être honnête</h2><p class="doux">Toutes les missions sont montrées à la fin, donc un mensonge se verra.</p>
<h2>Bon à savoir</h2><p class="doux">L'app ne peut pas sonner quand elle est fermée. Préviens à voix haute, et ouvre-la de temps en temps. Tu peux changer ${Moteur.CHANGEMENTS} missions par partie.</p>
<div class="bas">${btn("fermer", "Compris", "fort")}</div>`);
  $("#demo").replaceWith(Aides.regles([
    { image: "../commun/objets/mission-secrete.png", texte: "Tu reçois des missions secrètes. Garde-les pour toi." },
    { image: o("undercover"), texte: "Vis ta soirée et glisse tes missions l'air de rien." },
    { image: o("civil"), texte: "Réussie ? Touche « C'est fait ». Le joueur concerné confirme sur son téléphone." },
    { image: o("juge"), texte: "Quelqu'un est louche ? Accuse-le à voix haute et dans l'app." }]));
}

/* ---------- Les missions écrites par le groupe ---------- */
let brouillon = { texte: "", sur: "", pts: 2 };
function maison() {
  ouvrir(`<h2>Nos missions</h2><p class="doux">Écris des missions avec vos blagues à vous. Elles se mélangent aux autres dans les parties que tu joues.</p>
${memo.maison.length ? `<ul class="aveux maison">${memo.maison.map((m, i) => `<li><div><b>${e(m.texte)}</b><small>${pl(m.pts, "point")}${m.sur ? `, sur ${e(m.sur)}` : ""}</small></div><button type="button" data-a="maison-oter" data-v="${i}" aria-label="Supprimer cette mission"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`).join("")}</ul>` : ""}
${memo.maison.length < 25 ? `<h2><label for="m-texte">La mission</label></h2><input id="m-texte" class="champ" maxlength="120" autocomplete="off" placeholder="Fais raconter ses dernières vacances à quelqu'un" value="${e(brouillon.texte)}">
<h2><label for="m-sur">Sur qui ?</label></h2><input id="m-sur" class="champ" maxlength="20" autocomplete="off" placeholder="Son pseudo, ou rien" value="${e(brouillon.sur)}">
<p class="doux">Avec un pseudo, elle ne sort que si cette personne joue.</p>
<div class="puces">${[1, 2, 3].map(n => `<button type="button" data-a="maison-pts" data-v="${n}" aria-pressed="${brouillon.pts === n}">${pl(n, "point")}</button>`).join("")}</div>` : `<p class="doux">Tu as 25 missions, c'est le maximum.</p>`}
<div class="bas">${memo.maison.length < 25 ? btn("maison-plus", "Ajouter", "fort") : ""}${btn("fermer", "Terminé", "lien")}</div>`);
}
// Chacun apporte ses missions dans sa fiche ; l'hôte les réunit au lancement.
function apporter(s = attendu) { if (s && JSON.stringify(s.joueurs?.find(j => j.moi)?.data?.maison ?? []) !== JSON.stringify(memo.maison)) s.maFiche({ maison: memo.maison }).catch(x => console.warn(x)); }
const reunies = s => [...memo.maison, ...s.joueurs.filter(j => !j.moi && Array.isArray(j.data?.maison)).flatMap(j => j.data.maison)];

/* ---------- Salle d'attente ---------- */
let zone = null, attendu = null;
function reglages(el, s = attendu) {
  if (s !== attendu) { attendu = s; apporter(s); }
  zone = el; el.classList.add("options-salon"); const n = reunies(s).length;
  const bascule = ([v, t, d]) => `<button type="button" class="bascule" role="switch" aria-checked="${memo[v]}" data-a="option" data-v="${v}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  el.innerHTML = `<h2>Partie</h2><div class="formules"></div>
<h2>Durée</h2><div class="puces">${DUREES.map(([v, t]) => `<button type="button" data-a="duree" data-v="${v}" aria-pressed="${memo.duree === v}">${t}</button>`).join("")}</div>
<h2>Où êtes-vous ?</h2><div class="puces">${Object.entries(MISSIONS.lieux).map(([v, t]) => `<button type="button" data-a="lieu" data-v="${v}" aria-pressed="${memo.lieux.includes(v)}">${t}</button>`).join("")}</div>
${OPTIONS.map(bascule).join("")}
<button type="button" class="bascule" data-a="maison"><span><b>Nos missions</b><small>${n ? `${pl(n, "mission")} du groupe dans cette partie` : "Ajoute vos blagues à vous."}</small></span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  $(".formules", el).replaceWith(Aides.formules(FORMULES, memo, v => { Object.assign(memo, v); garder(); reglages(el); }));
}
const revoir = () => { if (zone?.isConnected) reglages(zone); };
const patienter = t => montrer(`<div class="attente"><img src="../commun/objets/mission-secrete.png" alt=""><p>${t}</p></div>`);

async function enligne() {
  const s = await Salon.ouvrir({ jeu: "mission-secrete", titre: JEU, min: MIN, max: MAX, reglages });
  zone = attendu = null;
  if (!s) return accueil();
  salon = s; oublier(); patienter("Les enveloppes se préparent…");
  s.surAction(arbitrer);
  arrets = [
    s.ecouter("hote", () => { G = null; prendreMain(); if (etat) dessiner(); }),
    s.ecouter("etat", v => { if (!v?.id) return; etat = v; prendreMain(); dessiner(); }),
    s.ecouter("canaux", c => { prendreMain(); const p = c?.["j-" + s.moi]; if (p) { secret = p; envoyees.clear(); dessiner(); } }),
    s.ecouter("joueurs", () => { departs(); photos(scene); }),
    s.ecouter("attente", () => { oublier(); fermer(); Aides.pause(); attendu = null; patienter("Les enveloppes se préparent…"); }),
    s.ecouter("lancement", prendreMain),
    s.ecouter("fin", raison => { partir(); ouvrir(`<h2>${raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"}</h2><p class="doux">${raison === "perdu" ? "Touche « Jouer » pour reprendre la partie." : "Tu peux créer une autre partie quand tu veux."}</p><div class="bas">${btn("fermer", "D'accord", "fort")}</div>`); }),
  ];
  clearInterval(tic); tic = setInterval(battre, 1000);
}
function oublier() { G = null; ecrit = {}; etat = null; secret = null; ouverte = 0; envoyees.clear(); }
function partir() { for (const f of arrets) f?.(); arrets = []; clearInterval(tic); salon = null; oublier(); fermer(); Aides.pause(); accueil(); }

/* ---------- L'arbitre : seulement sur le téléphone de l'hôte ---------- */
let G = null, ecrit = {};
// Le téléphone de l'hôte dort souvent dans une poche : un autre reprend alors l'état complet dans le canal « arbitre ».
function prendreMain() {
  const s = salon; if (!s || !s.estHote || G || s.phase !== "jeu") return;
  if (!s.etat?.id) { G = Moteur.creer(s.joueurs, { ...memo, maison: reunies(s) }, s.maintenant()); ecrit = {}; return publier(); }
  const a = s.canaux?.arbitre; if (a?.id === s.etat.id) { G = a; ecrit = {}; departs(); }
}
// Les missions sorties sur ce téléphone passent après les autres à la prochaine partie.
function retenir() { const l = G.sorties.filter(k => k[0] !== "p"); memo.vues = [...memo.vues.filter(k => !l.includes(k)), ...l].slice(-250); garder(); }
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
  const deHote = { arreter: t => Moteur.arreter(G, t), eclair: t => Moteur.lancerEclair(G, t), conclure: t => Moteur.conclure(G, t), pauser: t => Moteur.pauser(G, t), reprendre: t => Moteur.reprendre(G, t), commune: t => Moteur.lancerCommune(G, t), "commune-vote": t => Moteur.voterCommune(G, t) }[a.type];
  if (deHote && !(a.type === "eclair" && a.data?.k)) { if (a.de === salon.hote && deHote(salon.maintenant())) publier(); return; }
  // Après une relève, une action déjà traitée peut revenir : son numéro est gardé avec l'état.
  if (a.id && G.vues?.includes(a.id)) return;
  if (a.id) G.vues = [...(G.vues ?? []).slice(-59), a.id];
  if (Moteur.jouer(G, a.de, a.type, a.data, a.t ?? salon.maintenant())) publier();
}
function departs() {
  const s = salon; if (!G || !s?.estHote || !s.joueurs.some(j => j.moi)) return;
  let change = false;
  for (const j of G.joueurs) if (!j.parti && !s.joueurs.some(x => x.id === j.id)) change = Moteur.depart(G, j.id, s.maintenant()) || change;
  if (change) publier();
}
function agir(type, data) { return salon.agir(type, data).catch(x => { console.warn(x); envoyees.clear(); dessiner(); signaler("Pas de connexion. Réessaie dans un instant."); }); }
function envoyer(k, type, data) {
  envoyees.add(k); dessiner(); agir(type, data);
  setTimeout(() => { if (envoyees.delete(k)) dessiner(); }, 90000);
}

/* ---------- La partie ---------- */
function battre() {
  if (!salon || !etat || etat.phase === "fin") return;
  if (etat.phase !== "jeu") { const v = $("#temps-verdict"); if (v && etat.limite) v.textContent = duree(etat.limite - salon.maintenant()); if (G && salon.estHote && Moteur.veiller(G, salon.maintenant())) publier(); return; }
  if (etat.pause) return;
  const z = $("#temps"), t = salon.maintenant(), c = $("#temps-commun"), x = $("#temps-eclair"); if (x && etat.eclair) x.textContent = duree(etat.eclair.fin - t);
  if (c && etat.commune?.fin) c.textContent = duree(etat.commune.fin - t);
  if (G && salon.estHote && Moteur.veiller(G, t)) publier();
  if (z) z.textContent = etat.fin ? duree(etat.fin - t) : duree(t - etat.debut);
  if (etat.fin && t >= etat.fin && G && salon.estHote && Moteur.arreter(G, t)) publier();
}
function duree(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m}:${String(s % 60).padStart(2, "0")}`; }

function mission(m) {
  const attend = envoyees.has(m.k), bloque = secret.accuse.length > 0;
  if (ouverte !== m.k) return `<li><button type="button" class="pli" data-a="deplier" data-v="${m.k}" ${attend ? "disabled" : ""}><img src="../commun/objets/mission-secrete.png" alt=""><span><b>${m.recit ? `Histoire, étape ${m.recit.n} sur ${m.recit.sur}` : `Mission à ${pl(m.pts, "point")}`}</b><small>${attend ? "Envoi en cours, une minute au plus" : "Touche pour lire en secret"}</small></span></button></li>`;
  return `<li class="lue ${vientDOuvrir ? "neuve" : ""}"><button type="button" class="papier" data-a="deplier" data-v="${m.k}" aria-label="Refermer la mission"><small>${m.recit ? `${e(m.recit.titre)}, étape ${m.recit.n} sur ${m.recit.sur}. ` : ""}${pl(m.pts, "point")}</small><b>${e(m.texte)}</b>${m.aide ? `<span>${e(m.aide)}</span>` : ""}<i>Touche pour refermer</i></button>
<div class="duo">${btn("faite", "C'est fait", "fort", m.k, bloque ? "disabled" : "")}${etat.phase === "jeu" ? btn("changer", `Changer (${secret.change})`, "", m.k, bloque || !secret.change ? "disabled" : "") : ""}</div>
${bloque ? `<p class="doux centre">Réponds d'abord à l'accusation.</p>` : ""}</li>`;
}
// Une mission à deux : chacun n'a que sa moitié.
function complices() {
  const d = secret.duo; if (!d) return ""; const attend = envoyees.has(d.k);
  return `<h2>Ton complice</h2>` + (ouverte !== d.k ? `<button type="button" class="pli" data-a="deplier" data-v="${d.k}" ${attend ? "disabled" : ""}><img src="../commun/objets/mission-secrete.png" alt=""><span><b>Mission à deux, ${pl(d.pts, "point")}</b><small>${attend ? "Envoi en cours, une minute au plus" : "Touche pour lire en secret"}</small></span></button>`
    : `<div class="lue ${vientDOuvrir ? "neuve" : ""}"><button type="button" class="papier" data-a="deplier" data-v="${d.k}" aria-label="Refermer la mission"><small>Avec ${pseudo(d.complice)}, ${pl(d.pts, "point")} chacun</small><b>${d.quoi ? e(d.quoi) : `La cible est ${pseudo(d.qui)}.`}</b><span>${d.quoi ? `Seul ton complice, ${pseudo(d.complice)}, sait qui est la cible.` : `Seul ton complice, ${pseudo(d.complice)}, sait quoi faire.`} Parlez-vous sans vous faire remarquer.</span><i>Touche pour refermer</i></button>${btn("duo", "C'est fait", "fort", d.k, secret.accuse.length ? "disabled" : "")}</div>`);
}
// La mission éclair : la même pour tout le monde, au premier qui la réussit.
function eclair() {
  const x = etat.eclair; if (x?.etat !== "cours" || etat.phase !== "jeu" || !joueur(salon.moi) || joueur(salon.moi).parti) return "";
  return `<section class="alerte-carte eclair"><div class="tete"><h2>Mission éclair, 3 points</h2><b id="temps-eclair"></b></div><p class="grand">${e(x.texte)}</p>${secret.eclair || envoyees.has("eclair") ? `<p class="doux">Envoyé. Ton témoin doit confirmer, vite !</p>` : btn("vite", "Je l'ai fait", "fort")}</section>`;
}
/* La mission commune : le rôle reste caché derrière un toucher, pour tout le monde pareil. */
let role = false, avis = { k: 0, ok: null, qui: "" };
function commune() {
  const c = etat.commune; if (!c || !joueur(salon.moi) || joueur(salon.moi).parti) return "";
  if (c.etat === "cours") return `<section class="alerte-carte commune"><div class="tete"><h2>Mission commune</h2><b id="temps-commun"></b></div><p class="grand">${e(c.texte)}</p>
${btn("role", role ? secret.traitre ? "Tu es le traître : fais-la rater sans te faire voir" : "Tu es avec le groupe : aide à réussir" : "Voir mon rôle en secret")}${salon.estHote ? btn("commune-vote", "C'est fini, on vote", "fort") : `<p class="doux">Quand c'est fini, l'hôte lance le vote.</p>`}</section>`;
  if (c.etat === "vote") {
    if (secret.monVote || envoyees.has("vote")) return `<section class="alerte-carte"><h2>Ton vote est parti</h2><p class="doux">${c.votants.length} sur ${etat.joueurs.filter(j => !j.parti).length} ont voté.</p></section>`;
    if (avis.k !== c.k) avis = { k: c.k, ok: null, qui: "" };
    return `<section class="alerte-carte commune"><h2>Mission commune réussie ?</h2><p>${e(c.texte)}</p><div class="duo">${[[1, "Oui"], [0, "Non"]].map(([v, t]) => `<button type="button" class="btn ${avis.ok === !!v ? "fort" : ""}" data-a="avis" data-v="${v}" aria-pressed="${avis.ok === !!v}">${t}</button>`).join("")}</div>
<h2>Qui est le traître ?</h2><div class="tuiles">${autres().map(j => `<button type="button" data-a="soupcon" data-v="${e(j.id)}" aria-pressed="${avis.qui === j.id}">${av(j.id)}<b>${e(j.pseudo)}</b></button>`).join("")}</div>${btn("voter", "Voter", "fort", "", avis.ok === null || !avis.qui ? "disabled" : "")}</section>`;
  }
  if (!c.traitre || memo.vueCommune === etat.id + c.k) return "";
  const g = c.gains[salon.moi] ?? 0;
  return `<section class="alerte-carte"><div class="tete">${av(c.traitre)}<h2>${c.traitre === salon.moi ? "Tu étais le traître" : `${pseudo(c.traitre)} était le traître`}</h2></div><p>La mission commune est ${c.ok ? "réussie" : "ratée"}. ${c.demasque ? "Le traître est démasqué." : "Le traître n'a pas été démasqué."}</p><p class="doux">${g ? `Tu gagnes ${pl(g, "point")}.` : "Tu ne gagnes rien cette fois."}</p>${btn("commune-vue", "D'accord")}</section>`;
}
function alertes() {
  return secret.accuse.map(a => envoyees.has(a.k) ? "" : `<section class="alerte-carte rouge"><div class="tete">${av(a.de)}<h2>${pseudo(a.de)} t'accuse</h2></div>${a.texte ? `<p>« ${e(a.texte)} »</p>` : ""}${btn("juger", "Répondre", "", a.k)}</section>`).join("")
    + secret.aConfirmer.map(f => envoyees.has(f.k) ? "" : `<section class="alerte-carte"><div class="tete">${av(f.de)}<h2>${f.avec ? `${pseudo(f.de)} et ${pseudo(f.avec)} avaient une mission` : `${pseudo(f.de)} avait une mission`}</h2></div><p>${e(f.texte)}</p><p class="doux">Est-ce que c'est vraiment arrivé ?</p><div class="duo">${btn("oui", "Oui, bien joué", "fort", f.k)}${btn("non", "Non", "", f.k)}</div></section>`).join("");
}
const SUIVI = { mission: { attente: p => `En attente de ${p}`, oui: p => `Confirmée par ${p}`, non: p => `Refusée par ${p}` }, accusation: { attente: p => `${p} doit répondre`, juste: p => `Mission de ${p} démasquée`, faux: () => "Raté", nulle: () => "Annulée" } };
SUIVI.mission.nulle = () => "Trop tard, un autre joueur a été plus rapide";
function suivi() {
  const l = secret.envois.slice(0, 6); if (!l.length) return "";
  const pts = x => x.etat === "oui" || x.etat === "juste" ? `+${x.pts}` : x.etat === "faux" ? "−1" : "";
  return `<details class="suivi"><summary>Mes envois</summary><ul>${l.map(x => `<li><div><b>${x.type === "mission" ? e(x.texte) : `Accusation contre ${pseudo(x.qui)}`}</b><small>${SUIVI[x.type][x.etat](pseudo(x.qui))}</small></div><em>${pts(x)}</em></li>`).join("")}</ul></details>`;
}
const JOURNAL = {
  reussie: l => `<b>${pseudo(l.a)}</b> a réussi une mission`, grillee: l => `<b>${pseudo(l.a)}</b> a démasqué <b>${pseudo(l.b)}</b>`,
  rate: l => `<b>${pseudo(l.a)}</b> a accusé <b>${pseudo(l.b)}</b> à tort`, parti: l => `<b>${pseudo(l.a)}</b> a quitté la partie`,
  duo: l => `<b>${pseudo(l.a)}</b> et <b>${pseudo(l.b)}</b> ont réussi une mission à deux`, commune: () => "Une mission commune a commencé",
  eclair: () => "Une mission éclair est tombée", vite: l => `<b>${pseudo(l.a)}</b> a gagné la mission éclair`,
  ensemble: () => "Le groupe a réussi la mission commune", sabotage: l => `La mission commune a raté, <b>${pseudo(l.a)}</b> était le traître`,
};
// Les grandes nouvelles s'affichent en grand : on les voit même sans le son.
const ANNONCES = {
  grillee: l => [`${joueur(l.a)?.pseudo ?? "?"} a démasqué ${joueur(l.b)?.pseudo ?? "?"}`, "La mission est perdue.", l.b], commune: () => ["Mission commune", "Tout le groupe joue, et il y a un traître."],
  eclair: () => ["Mission éclair", etat.eclair?.texte ?? ""], vite: l => [`${joueur(l.a)?.pseudo ?? "?"} gagne la mission éclair`, "3 points de plus.", l.a],
  ensemble: l => ["Mission commune réussie", `${joueur(l.a)?.pseudo ?? "?"} était le traître.`, l.a], sabotage: l => ["Mission commune ratée", `${joueur(l.a)?.pseudo ?? "?"} était le traître.`, l.a],
};
function annoncer(t, genre = "") {
  if (!t || document.hidden) return; document.querySelector(".annonce")?.remove();
  const d = document.createElement("div"); d.className = "annonce " + genre; d.setAttribute("role", "status"); d.innerHTML = `<div>${t[2] ? av(t[2], "geant") : '<img src="../commun/objets/mission-secrete.png" alt="">'}<b>${e(t[0])}</b><p>${e(t[1])}</p></div>`;
  photos(d); d.onclick = () => d.remove(); document.body.append(d); setTimeout(() => d.remove(), 4400);
}
const signe = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "";
const points = n => String(n).replace("-", "−");
// La partie dure toute la soirée : pas de musique pendant, et un bruit seulement pour ce que tout le monde apprend.
let entendu = null;
function sonner() {
  // Le journal public ne garde que les 12 dernières lignes : on compare la dernière, pas le nombre.
  const l = etat.journal.at(-1), n = etat.id + (l ? [l.t, l.type, l.a, l.b].join() : ""); Sons.musique(etat.phase === "jeu" ? null : "mission-secrete");
  if (entendu?.startsWith(etat.id) && entendu !== n && l) { Sons.commun(["reussie", "duo", "ensemble", "vite"].includes(l.type) ? "bon" : "nouvelle"); annoncer(ANNONCES[l.type]?.(l), l.type === "eclair" ? "foudre" : ["reussie", "duo", "ensemble", "vite"].includes(l.type) ? "tampon" : ""); } entendu = n;
}
function dessiner() {
  if (!etat || !salon) return;
  Aides.pause({ oui: etat.phase === "jeu" && etat.pause, hote: salon.estHote, reprendre: () => agir("reprendre") });
  if (etat.phase === "fin") return final();
  sonner();
  if (!secret || secret.partie !== etat.id) return patienter("Ta mission arrive…");
  const jeu = etat.phase === "jeu", ordre = [...etat.joueurs].filter(j => !j.parti).sort((a, b) => b.pts - a.pts), moi = joueur(salon.moi);
  const deplie = $(".suivi")?.open;
  montrer(`${jeu ? `<div class="bandeau"><div><small>${etat.fin ? "Temps restant" : "Temps passé"}</small><b id="temps"></b></div><div><small>Mes points</small><b>${points(moi?.pts ?? 0)}</b></div></div>`
    : `<div class="alerte-carte"><h2>C'est fini !</h2><p>Touche « C'est fait » pour ce que tu as réussi avant la fin, et réponds aux autres.</p>${etat.limite ? `<p class="doux">Le classement arrive tout seul dans <b id="temps-verdict"></b>.</p>` : ""}${etat.attend.length ? `<p class="doux">On attend encore :</p><div class="rangee">${etat.attend.map(i => av(i)).join("")}</div>` : ""}</div>`}
${alertes()}
${eclair()}
${commune()}
${secret.main.length ? `<h2>Tes missions</h2><ul class="missions">${secret.main.map(mission).join("")}</ul>` : ""}
${complices()}
${suivi()}
${jeu ? `<h2>Les joueurs</h2><ol class="scores">${ordre.map(j => `<li>${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.reussies ? `${pl(j.reussies, "mission")} réussie${j.reussies > 1 ? "s" : ""}` : "Rien pour l'instant"}</small></div><strong>${points(j.pts)}</strong></li>`).join("")}</ol>
${etat.journal.length ? `<h2>Ce qui s'est passé</h2><ul class="journal">${[...etat.journal].reverse().slice(0, 8).map(l => `<li><span>${JOURNAL[l.type](l)}</span><em>${signe(l.pts)}</em></li>`).join("")}</ul>` : ""}
<div class="bas">${btn("accuser", `Accuser quelqu'un (${secret.accus})`, "fort", "", secret.accus ? "" : "disabled")}</div>`
    : `<div class="bas">${salon.estHote ? btn("classement", "Voir le classement", "fort") + (etat.attend.length ? "<small>Sans réponse, les missions sont acceptées.</small>" : "") : "<p>L'hôte va montrer le classement.</p>"}</div>`}`, jeu ? JEU : "Dernières réponses");
  if (deplie && $(".suivi")) $(".suivi").open = true;
  if (jeu && !document.hidden && !etat.pause) ouverte ? Aides.astuce("mission.fait", "Mission réussie ? Touche « C'est fait » : le joueur concerné doit confirmer.") : Aides.astuce("mission.lire", "Touche une enveloppe pour lire ta mission, à l'abri des regards.");
  battre();
}

/* ---------- Accuser, répondre, valider ---------- */
const tuiles = l => `<div class="tuiles">${l.map(j => `<button type="button" data-a="choisir" data-v="${e(j.id)}" aria-pressed="false">${av(j.id)}<b>${e(j.pseudo)}</b></button>`).join("")}</div>`;
const autres = () => etat.joueurs.filter(j => j.id !== salon.moi && !j.parti);
function accuser() {
  choix = "";
  ouvrir(`<h2>Qui accuses-tu ?</h2>${tuiles(autres())}
<h2><label for="soupcon">Quelle est sa mission ?</label></h2><input id="soupcon" class="champ" maxlength="100" autocomplete="off" placeholder="Me faire dire « pingouin »">
<p class="doux">Dis-le aussi à voix haute. Si tu te trompes, tu perds 1 point.</p>
<div class="bas">${btn("accuser-oui", "Accuser", "fort", "", "disabled")}${btn("fermer", "Annuler", "lien")}</div>`);
}
function juger(k) {
  const a = secret.accuse.find(x => x.k === +k); if (!a) return;
  ouvrir(`<h2>${pseudo(a.de)} a trouvé ?</h2>${a.texte ? `<p>« ${e(a.texte)} »</p>` : ""}<p class="doux">Si c'est une de tes missions, touche-la : tu la perds et ${pseudo(a.de)} prend les points.</p>
<ul class="aveux">${[...secret.main, ...(secret.duo ? [{ ...secret.duo, texte: `Avec ${joueur(secret.duo.complice)?.pseudo ?? "?"} : ${secret.duo.quoi ?? `la cible est ${joueur(secret.duo.qui)?.pseudo ?? "?"}`}` }] : [])].map(m => `<li><button type="button" data-a="avouer" data-v="${a.k}.${m.k}"><b>${e(m.texte)}</b><small>${pl(m.pts, "point")}</small></button></li>`).join("")}</ul>
<div class="bas">${btn("nier", "Non, c'est raté", "fort", a.k)}</div>`);
}
function faite(k) {
  const m = secret.main.find(x => x.k === +k); if (!m) return;
  choix = m.cible ?? "";
  ouvrir(m.cible ? `<h2>Mission réussie ?</h2><p>${e(m.texte)}</p><p class="doux">${pseudo(m.cible)} verra cette mission et devra confirmer.</p><div class="bas">${btn("faite-oui", "Oui, c'est fait", "fort", k)}${btn("fermer", "Pas encore", "lien")}</div>`
    : `<h2>Qui peut confirmer ?</h2><p>${e(m.texte)}</p><p class="doux">Choisis le joueur concerné, ou quelqu'un qui a tout vu.</p>${tuiles(autres())}<div class="bas">${btn("faite-oui", "Envoyer", "fort", k, "disabled")}${btn("fermer", "Pas encore", "lien")}</div>`);
}

function temoinEclair() {
  choix = ""; ouvrir(`<h2>Qui peut confirmer ?</h2><p>${e(etat.eclair.texte)}</p>${tuiles(autres())}<div class="bas">${btn("vite-oui", "Envoyer", "fort", etat.eclair.k, "disabled")}${btn("fermer", "Pas encore", "lien")}</div>`);
}

/* ---------- Classement ---------- */
const SORTS = { tard: "Trop tard", reussie: "Réussie", refusee: "Refusée", grillee: "Démasquée", main: "Pas faite" };
function final() {
  if (bilanDe !== etat.id) {
    bilanDe = etat.id; bilan = null; Sons.musique("mission-secrete"); Sons.fin(etat.id, joueur(salon.moi) ? etat.gagnants.includes(salon.moi) : undefined);
    if (memo.comptee !== etat.id && joueur(salon.moi)) {
      memo.comptee = etat.id; garder();
      try { Compte.terminer(JEU, etat.gagnants.includes(salon.moi), { points: joueur(salon.moi).pts }); bilan = Passe.bilan(); } catch (x) { console.warn(x); }
    }
    fermer(); scrollTo(0, 0); scene.classList.add("premiere"); setTimeout(() => scene.classList.remove("premiere"), 2600);
  }
  const g = etat.gagnants, ordre = [...etat.joueurs].sort((a, b) => a.parti - b.parti || b.pts - a.pts);
  const noms = g.map(pseudo), titre = !g.length ? "Personne ne gagne" : noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)} gagnent` : `${noms[0]} gagne`;
  const ouvertes = new Set([...scene.querySelectorAll("details[open]")].map(d => d.dataset.j));
  montrer(`<div class="vainqueurs">${g.map(i => av(i, "geant")).join("") || '<img src="../commun/objets/mission-secrete.png" alt="">'}</div><h2 class="gagne">${titre}</h2><div id="bilan"></div>
${etat.titres ? `<h2>Les titres</h2><ul class="titres">${ordre.filter(j => etat.titres[j.id]).map((j, i) => `<li style="--i:${i}">${av(j.id)}<div><b>${e(etat.titres[j.id][0])}</b><small>${nom(j.id)}. ${e(etat.titres[j.id][1])}</small></div></li>`).join("")}</ul>` : ""}
<h2>Toutes les missions</h2><p class="doux">Touche un joueur pour voir ce qu'il cachait.</p>
${ordre.map(j => `<details class="dossier" data-j="${e(j.id)}" ${ouvertes.has(j.id) ? "open" : ""}><summary>${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.parti ? "A quitté la partie" : `${pl(j.reussies, "mission")} réussie${j.reussies > 1 ? "s" : ""}`}</small></div><strong>${points(j.pts)}</strong></summary>
<ul>${(etat.bilan[j.id] ?? []).map(m => `<li class="${m.sort}"><b>${e(m.texte)}</b><small>${SORTS[m.sort]}${m.sort === "reussie" ? `, +${m.pts}` : m.qui ? ` par ${pseudo(m.qui)}` : ""}</small></li>`).join("")}</ul></details>`).join("")}
${etat.accus.length ? `<h2>Accusations ratées</h2><ul class="journal">${etat.accus.map(a => `<li><span><b>${pseudo(a.de)}</b> contre <b>${pseudo(a.vers)}</b>${a.texte ? `<br>« ${e(a.texte)} »` : ""}</span><em>−1</em></li>`).join("")}</ul>` : ""}
<div class="bas">${salon.estHote ? btn("rejouer", "Rejouer", "fort") : "<p>L'hôte peut relancer une partie.</p>"}</div>`, "Classement");
  if (bilan) $("#bilan").append(bilan);
}

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const lireBrouillon = () => { if ($("#m-texte")) { brouillon.texte = $("#m-texte").value.trim(); brouillon.sur = $("#m-sur").value.trim(); } };
const BOUTONS = {
  enligne, regles, fermer, accuser, juger, faite, vite: temoinEclair,
  "vite-oui"(v) { const t = choix; fermer(); envoyer("eclair", "eclair", { k: +v, joueur: t }); signaler(`Dis vite à ${joueur(t)?.pseudo ?? ""} de confirmer !`); },
  duree(v) { memo.duree = +v; garder(); reglages(zone); },
  lieu(v) { const l = alterner(memo.lieux, v); if (l.length) memo.lieux = l; garder(); reglages(zone); },
  deplier(v) { ouverte = ouverte === +v ? 0 : +v; vientDOuvrir = true; Sons.jouer("papier"); dessiner(); vientDOuvrir = false; },
  choisir(v, b) { choix = v; for (const x of fenetre.querySelectorAll(".tuiles button")) x.setAttribute("aria-pressed", x === b); $(".bas .fort", fenetre).disabled = false; },
  "faite-oui"(v) { const temoin = choix; fermer(); ouverte = 0; envoyer(+v, "faite", { k: +v, joueur: temoin }); signaler(`Envoyé. ${joueur(temoin)?.pseudo ?? ""} doit confirmer sur son téléphone.`); },
  changer(v) { ouverte = 0; envoyer(+v, "changer", { k: +v }); },
  oui(v) { envoyer(+v, "confirmer", { k: +v, oui: true }); }, non(v) { envoyer(+v, "confirmer", { k: +v, oui: false }); },
  "accuser-oui"() { const texte = $("#soupcon").value, vers = choix; fermer(); agir("accuser", { joueur: vers, texte }); signaler(`Accusation envoyée. Dis à ${joueur(vers)?.pseudo ?? ""} d'ouvrir l'app.`); },
  avouer(v) { const [k, m] = v.split(".").map(Number); fermer(); envoyer(k, "repondre", { k, mission: m }); },
  nier(v) { fermer(); envoyer(+v, "repondre", { k: +v, mission: null }); },
  maison, option(v) { memo[v] = !memo[v]; garder(); reglages(zone); },
  "maison-pts"(v) { lireBrouillon(); brouillon.pts = +v; const h = fenetre.scrollTop; maison(); fenetre.scrollTop = h; },
  "maison-plus"() { lireBrouillon(); if (!brouillon.texte) return $("#m-texte").focus(); memo.maison = [...memo.maison, brouillon]; brouillon = { texte: "", sur: "", pts: brouillon.pts }; garder(); apporter(); revoir(); maison(); },
  "maison-oter"(v) { lireBrouillon(); memo.maison = memo.maison.filter((_, i) => i !== +v); garder(); apporter(); revoir(); maison(); },
  role() { role = !role; dessiner(); if (role) setTimeout(() => { if (role) { role = false; if (salon) dessiner(); } }, 5000); },
  "commune-vote"() { agir("commune-vote"); }, "commune-vue"() { memo.vueCommune = etat.id + etat.commune.k; garder(); dessiner(); },
  avis(v) { avis.ok = v === "1"; dessiner(); }, soupcon(v) { avis.qui = v; dessiner(); },
  voter() { envoyer("vote", "voter", { k: etat.commune.k, ok: avis.ok, joueur: avis.qui }); },
  duo(v) { ouvrir(`<h2>Mission à deux réussie ?</h2><p class="doux">La cible verra la mission et devra confirmer. Un seul de vous deux envoie.</p><div class="bas">${btn("duo-oui", "Oui, c'est fait", "fort", v)}${btn("fermer", "Pas encore", "lien")}</div>`); },
  "duo-oui"(v) { fermer(); ouverte = 0; envoyer(+v, "duo", { k: +v }); },
  "stop-oui"() { fermer(); agir("arreter"); }, classement() { agir("conclure"); },
  rejouer(v, b) { b.disabled = true; salon.rejouer().catch(() => { b.disabled = false; signaler("Pas de connexion. Réessaie dans un instant."); }); },
  menu() { location.href = "../"; },
  quitter() { const s = salon; partir(); s?.quitter(); },
};
document.addEventListener("click", ev => { const b = ev.target.closest?.("[data-a]"); if (b && !b.disabled) BOUTONS[b.dataset.a]?.(b.dataset.v, b); });
$("#retour").addEventListener("click", ev => {
  if (!salon) return; ev.preventDefault(); fermer();
  const enJeu = etat?.phase === "jeu", hote = salon.estHote && enJeu, libre = !etat?.commune || etat.commune.etat === "fini";
  Aides.partie([{ texte: "Les règles", action: regles },
    hote && { texte: "Mettre en pause", detail: "Le chrono s'arrête pour tout le monde.", action: () => agir("pauser") },
    hote && libre && etat.joueurs.filter(j => !j.parti).length > 3 && { texte: "Lancer une mission commune", detail: "Un défi pour tout le groupe, avec un traître.", action: () => agir("commune") },
    hote && libre && etat.eclair?.etat !== "cours" && { texte: "Lancer une mission éclair", detail: "Un défi pour tous, au plus rapide.", action: () => agir("eclair") },
    { texte: "Revenir au menu", detail: enJeu ? "La partie continue. Tu la reprends avec «\u00a0Jouer\u00a0»." : "", action: BOUTONS.menu },
    hote && { texte: "Terminer la partie", detail: "Plus de nouvelle mission. Il reste le temps de valider les dernières.", action: BOUTONS["stop-oui"], sur: true },
    { texte: enJeu ? "Abandonner la partie" : "Quitter le salon", detail: enJeu ? "Tes missions sont perdues." : "", action: BOUTONS.quitter, sur: enJeu }]);
});
// Une mission ouverte ne reste pas à l'écran quand on range ou prête son téléphone.
document.addEventListener("visibilitychange", () => { if (document.hidden && salon && (ouverte || role)) { ouverte = 0; role = false; dessiner(); } });
accueil(); if (new URLSearchParams(location.search).get("code") || Essai.actif) enligne();
}
