// Les écrans de Tueur. Les règles sont dans moteur.js, les façons d'éliminer dans facons.js.
{
const JEU = "Tueur", MIN = 3, MAX = 30;
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const scene = $("#scene"), fenetre = $("#fenetre");
const DUREES = [[0, "Jusqu'au dernier"], [4, "4 h"], [24, "24 h"], [48, "48 h"]];

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.tueur", memo = { duree: 0, lieux: ["m", "t", "d"], comptee: "" };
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
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(`<h2>Comment on joue</h2>
<ol class="etapes"><li>L'app te donne en secret une cible et une façon de l'éliminer, par exemple lui faire tenir une cuillère.</li>
<li>Vivez normalement et piège ta cible dans la vraie vie, sans qu'elle se doute de rien.</li>
<li>C'est réussi ? Annonce-le-lui, puis touche « Je l'ai eue ». Ta cible confirme sur son téléphone.</li>
<li>Elle est éliminée, et tu hérites de sa cible avec une nouvelle façon de faire.</li></ol>
<h2>Qui gagne</h2><p class="doux">Le dernier en vie. Si la partie s'arrête avant, c'est le survivant qui a fait le plus de victimes.</p>
<h2>Éliminé ?</h2><p class="doux">Tu deviens un fantôme : tu vois qui chasse qui. Garde-le pour toi !</p>
<h2>À respecter</h2><p class="doux">Pas de force et rien de dangereux. On n'élimine personne au volant, au lit ou aux toilettes. Un objet posé de force dans la main ne compte pas.</p>
<h2>Bon à savoir</h2><p class="doux">Tu peux changer de façon ${Moteur.CHANGEMENTS} fois par partie. L'app ne peut pas sonner quand elle est fermée. La partie reste enregistrée tant que l'un de vous ouvre le jeu au moins une fois par 24 heures et le laisse affiché une minute.</p>
<div class="bas">${btn("fermer", "Compris", "fort")}</div>`);
}

/* ---------- Salle d'attente ---------- */
let zone = null;
function reglages(el) {
  zone = el; el.classList.add("options-salon");
  el.innerHTML = `<h2>Durée</h2><div class="puces">${DUREES.map(([v, t]) => `<button type="button" data-a="duree" data-v="${v}" aria-pressed="${memo.duree === v}">${t}</button>`).join("")}</div>
<h2>Où êtes-vous ?</h2><div class="puces">${Object.entries(FACONS.lieux).map(([v, t]) => `<button type="button" data-a="lieu" data-v="${v}" aria-pressed="${memo.lieux.includes(v)}">${t}</button>`).join("")}</div>`;
}
const patienter = t => montrer(`<div class="attente"><img src="../commun/objets/tueur.png" alt=""><p>${t}</p></div>`);

async function enligne() {
  const s = await Salon.ouvrir({ jeu: "tueur", titre: JEU, min: MIN, max: MAX, reglages, longue: true });
  zone = null;
  if (!s) return accueil();
  salon = s; oublier(); patienter("Les cibles sont tirées au sort…");
  s.surAction(arbitrer);
  arrets = [
    s.ecouter("hote", () => { G = null; prendreMain(); if (etat) dessiner(); }),
    s.ecouter("etat", v => { if (!v?.id) return; etat = v; prendreMain(); dessiner(); }),
    s.ecouter("canaux", c => { prendreMain(); const p = c?.["j-" + s.moi]; if (p && JSON.stringify(p) !== JSON.stringify(secret)) { if (p.contrat?.k !== secret?.contrat?.k || (p.touche && !secret?.touche)) ouvert = false; secret = p; envoi = 0; dessiner(); } }),
    s.ecouter("joueurs", () => { departs(); photos(scene); }),
    s.ecouter("attente", () => { oublier(); fermer(); patienter("Les cibles sont tirées au sort…"); }),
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
  if (!s.etat?.id) { G = Moteur.creer(s.joueurs, memo, s.maintenant()); ecrit = {}; return publier(); }
  const a = s.canaux?.arbitre; if (a?.id === s.etat.id) { G = a; ecrit = {}; departs(); }
}
function publier() {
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
  if (z) z.textContent = etat.fin ? duree(etat.fin - t) : duree(t - etat.debut);
  const f = $("#forcer"); if (f && secret?.coup) f.hidden = t - secret.coup.t < Moteur.ATTENTE;
  // Petit délai : les actions parties juste avant la fin arrivent d'abord.
  if (etat.fin && t >= etat.fin + 5000 && G && salon.estHote && Moteur.finir(G, G.fin)) publier();
}
function duree(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, deux = n => String(n).padStart(2, "0");
  return d ? `${d} j ${h} h` : h ? `${h} h ${deux(m)}` : `${m}:${deux(s % 60)}`;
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
function contrat() {
  const c = secret.contrat, off = envoi ? "disabled" : "";
  if (!ouvert) return `<button type="button" class="dos" data-a="tourner"><img src="../commun/objets/tueur.png" alt=""><b>Ta cible</b><small>Touche pour voir, à l'abri des regards</small></button>`;
  return `<div class="bloc ${vientDOuvrir ? "neuve" : ""}"><button type="button" class="contrat" data-a="tourner" aria-label="Cacher ma cible">${av(c.cible)}<span class="cible">${pseudo(c.cible)}</span><span class="facon">${e(c.texte)}</span>${c.aide ? `<span class="aide">${e(c.aide)}</span>` : ""}<small>Touche pour cacher</small></button>
<div class="duo">${btn("touche", "Je l'ai eue", "fort", c.k, off)}${btn("changer", `Changer (${c.change})`, "", c.k, off || !c.change ? "disabled" : "")}</div></div>`;
}
const film = l => `<ul class="film">${l.map(x => x.type === "parti" ? `<li>${av(x.a)}<p><b>${pseudo(x.a)}</b> a quitté la partie<small>${moment(x.t)}</small></p></li>`
  : `<li>${av(x.a)}<p><b>${pseudo(x.a)}</b> a éliminé <b>${pseudo(x.b)}</b><small>${e(x.texte)}</small><small>${moment(x.t)}</small></p></li>`).join("")}</ul>`;
const gens = () => [...etat.joueurs].sort((a, b) => !!a.mort - !!b.mort || b.tues - a.tues || (b.mort ?? 0) - (a.mort ?? 0));
const liste = () => `<ul class="gens">${gens().map(j => `<li class="${j.mort ? "mort" : ""}">${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.parti ? "A quitté la partie" : j.mort ? "Éliminé" : "En vie"}</small></div><strong>${j.tues ? pl(j.tues, "victime") : ""}</strong></li>`).join("")}</ul>`;

// La partie dure toute la soirée : pas de musique pendant, et un bruit seulement pour ce que tout le monde apprend.
let entendu = null;
function sonner() {
  Sons.musique(etat.phase === "jeu" ? null : "tueur"); const n = etat.id + etat.journal.length;
  if (entendu?.startsWith(etat.id) && entendu !== n && etat.journal.length) Sons.commun((() => "gong")(etat.journal.at(-1))); entendu = n;
}
function dessiner() {
  if (!etat || !salon) return;
  if (etat.phase === "fin") return final();
  sonner();
  if (!secret || secret.partie !== etat.id) return patienter("Ta cible arrive…");
  const vivants = etat.joueurs.filter(j => !j.mort).length, moi = joueur(salon.moi);
  montrer(`<div class="bandeau"><div><small>En vie</small><b>${vivants}/${etat.joueurs.length}</b></div><div><small>${etat.fin ? "Reste" : "Durée"}</small><b id="temps"></b></div><div><small>Mes victimes</small><b>${moi?.tues ?? 0}</b></div></div>
${touche()}
${secret.refus && !secret.coup ? `<section class="alerte-carte"><h2>${pseudo(secret.refus)} dit que non</h2><p class="doux">Mettez-vous d'accord, puis réessaie si besoin.</p></section>` : ""}
${secret.coup ? attente() : secret.contrat ? contrat() : ""}
${envoi ? `<p class="doux centre" role="status">Envoi en cours, une minute au plus…</p>` : ""}
${secret.fantome ? `<section class="alerte-carte"><h2>Tu es un fantôme</h2><p class="doux">Voici qui chasse qui. Garde-le pour toi !</p></section>
<ul class="chaine">${secret.chaine.map(c => `<li><span class="paire">${av(c.de)}${av(c.vers)}</span><p><b>${pseudo(c.de)}</b> chasse <b>${pseudo(c.vers)}</b><br><small>${e(c.texte)}</small></p></li>`).join("")}</ul>` : ""}
<h2>Les joueurs</h2>${liste()}
${etat.journal.length ? `<h2>Ce qui s'est passé</h2>${film([...etat.journal].reverse())}` : ""}
${salon.estHote ? btn("stop", "Terminer la partie", "lien") : ""}<div></div>`);
  battre();
}

/* ---------- Fin ---------- */
function final() {
  if (bilanDe !== etat.id) {
    bilanDe = etat.id; bilan = null; Sons.musique("tueur"); Sons.fin(etat.id, joueur(salon.moi) ? etat.gagnants.includes(salon.moi) : undefined);
    if (memo.comptee !== etat.id && joueur(salon.moi)) {
      memo.comptee = etat.id; garder();
      try { Compte.terminer(JEU, etat.gagnants.includes(salon.moi), { victimes: joueur(salon.moi).tues, duree: "long.tueur" }); bilan = Passe.bilan(); } catch (x) { console.warn(x); }
    }
    fermer(); scrollTo(0, 0);
  }
  const g = etat.gagnants, noms = g.map(pseudo), seul = etat.joueurs.filter(j => !j.mort).length === 1;
  const titre = !g.length ? "Personne ne gagne" : noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)} gagnent` : `${noms[0]} gagne`;
  montrer(`<div class="vainqueurs">${g.map(i => av(i, "geant")).join("") || '<img src="../commun/objets/tueur.png" alt="">'}</div><h2 class="gagne">${titre}</h2>
<p class="doux centre">${!g.length ? "Aucun survivant n'a fait de victime." : seul ? "Dernier en vie." : "Le plus de victimes parmi les survivants."}</p><div id="bilan"></div>
<h2>Les joueurs</h2>${liste()}
${etat.journal.length ? `<h2>Le film de la partie</h2>${film(etat.journal)}` : ""}
<div class="bas">${salon.estHote ? btn("rejouer", "Rejouer", "fort") : "<p>L'hôte peut relancer une partie.</p>"}</div>`, "Résultat");
  if (bilan) $("#bilan").append(bilan);
}

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const BOUTONS = {
  enligne, regles, fermer,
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
  stop() { ouvrir(`<h2>Terminer la partie ?</h2><p class="doux">Elle s'arrête pour tout le monde. Le survivant qui a fait le plus de victimes gagne.</p><div class="bas">${btn("stop-oui", "Terminer", "fort")}${btn("fermer", "Continuer à jouer", "lien")}</div>`); },
  "stop-oui"() { fermer(); envoyer("arreter"); },
  rejouer(v, b) { b.disabled = true; salon.rejouer().catch(() => { b.disabled = false; signaler("Pas de connexion. Réessaie dans un instant."); }); },
  menu() { location.href = "../"; },
  quitter() { const s = salon; partir(); s?.quitter(); },
};
document.addEventListener("click", ev => { const b = ev.target.closest?.("[data-a]"); if (b && !b.disabled) BOUTONS[b.dataset.a]?.(b.dataset.v, b); });
$("#retour").addEventListener("click", ev => {
  if (!salon) return; ev.preventDefault();
  ouvrir(`<h2>Revenir au menu ?</h2><p class="doux">La partie continue. Reviens ici et touche « Jouer », puis « Reprendre la partie ».</p><div class="bas">${btn("menu", "Revenir au menu", "fort")}${btn("quitter", "Abandonner la partie", "")}${btn("fermer", "Rester", "lien")}</div>`);
});
// La cible ne reste pas à l'écran quand on range ou prête son téléphone.
document.addEventListener("visibilitychange", () => { if (document.hidden && ouvert) { ouvert = false; dessiner(); } });
accueil(); if (new URLSearchParams(location.search).get("code") || Essai.actif) enligne();
}
