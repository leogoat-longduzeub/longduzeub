// Les écrans de Mission secrète. Les règles sont dans moteur.js, les missions dans missions.js.
{
const JEU = "Mission secrète", MIN = 3, MAX = 16;
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${Math.abs(n) > 1 ? "s" : ""}`;
const scene = $("#scene"), fenetre = $("#fenetre");
const DUREES = [[60, "1 h"], [120, "2 h"], [180, "3 h"], [0, "Sans limite"]];

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.mission-secrete", memo = { duree: 120, lieux: ["m", "t"], comptee: "" };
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
    liens: [{ texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(`<h2>Comment on joue</h2>
<ol class="etapes"><li>Tu reçois trois missions secrètes, à 1, 2 et 3 points. Garde-les pour toi.</li>
<li>Vivez votre soirée normalement et glisse tes missions l'air de rien.</li>
<li>Mission réussie ? Touche « C'est fait ». Le joueur concerné confirme sur son téléphone, et tu reçois une nouvelle mission.</li>
<li>Quelqu'un est louche ? Accuse-le à voix haute et dans l'app.</li></ol>
<h2>Accuser</h2><p class="doux">Si tu as démasqué une de ses missions en cours, elle est perdue et tu prends ses points. Si tu te trompes, tu perds 1 point. Tu as droit à ${Moteur.ACCUSATIONS} erreurs.</p>
<h2>Être honnête</h2><p class="doux">Toutes les missions sont montrées à la fin, donc un mensonge se verra.</p>
<h2>Bon à savoir</h2><p class="doux">L'app ne peut pas sonner quand elle est fermée. Préviens à voix haute, et ouvre-la de temps en temps. Tu peux changer ${Moteur.CHANGEMENTS} missions par partie.</p>
<div class="bas">${btn("fermer", "Compris", "fort")}</div>`);
}

/* ---------- Salle d'attente ---------- */
let zone = null;
function reglages(el) {
  zone = el; el.classList.add("options-salon");
  el.innerHTML = `<h2>Durée</h2><div class="puces">${DUREES.map(([v, t]) => `<button type="button" data-a="duree" data-v="${v}" aria-pressed="${memo.duree === v}">${t}</button>`).join("")}</div>
<h2>Où êtes-vous ?</h2><div class="puces">${Object.entries(MISSIONS.lieux).map(([v, t]) => `<button type="button" data-a="lieu" data-v="${v}" aria-pressed="${memo.lieux.includes(v)}">${t}</button>`).join("")}</div>`;
}
const patienter = t => montrer(`<div class="attente"><img src="../commun/objets/mission-secrete.png" alt=""><p>${t}</p></div>`);

async function enligne() {
  const s = await Salon.ouvrir({ jeu: "mission-secrete", titre: JEU, min: MIN, max: MAX, reglages });
  zone = null;
  if (!s) return accueil();
  salon = s; oublier(); patienter("Les enveloppes se préparent…");
  s.surAction(arbitrer);
  arrets = [
    s.ecouter("hote", () => { G = null; prendreMain(); if (etat) dessiner(); }),
    s.ecouter("etat", v => { if (!v?.id) return; etat = v; prendreMain(); dessiner(); }),
    s.ecouter("canaux", c => { prendreMain(); const p = c?.["j-" + s.moi]; if (p) { secret = p; envoyees.clear(); dessiner(); } }),
    s.ecouter("joueurs", () => { departs(); photos(scene); }),
    s.ecouter("attente", () => { oublier(); fermer(); patienter("Les enveloppes se préparent…"); }),
    s.ecouter("lancement", prendreMain),
    s.ecouter("fin", raison => { partir(); ouvrir(`<h2>${raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"}</h2><p class="doux">${raison === "perdu" ? "Touche « Jouer » pour reprendre la partie." : "Tu peux créer une autre partie quand tu veux."}</p><div class="bas">${btn("fermer", "D'accord", "fort")}</div>`); }),
  ];
  clearInterval(tic); tic = setInterval(battre, 1000);
}
function oublier() { G = null; ecrit = {}; etat = null; secret = null; ouverte = 0; envoyees.clear(); }
function partir() { for (const f of arrets) f?.(); arrets = []; clearInterval(tic); salon = null; oublier(); fermer(); accueil(); }

/* ---------- L'arbitre : seulement sur le téléphone de l'hôte ---------- */
let G = null, ecrit = {};
// Le téléphone de l'hôte dort souvent dans une poche : un autre reprend alors l'état complet dans le canal « arbitre ».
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
  if (a.type === "arreter" || a.type === "conclure") { if (a.de !== salon.hote) return; if (a.type === "arreter" ? Moteur.arreter(G) : Moteur.conclure(G, salon.maintenant())) publier(); return; }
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
  if (!salon || !etat || etat.phase !== "jeu") return;
  const z = $("#temps"), t = salon.maintenant();
  if (z) z.textContent = etat.fin ? duree(etat.fin - t) : duree(t - etat.debut);
  if (etat.fin && t >= etat.fin && G && salon.estHote && Moteur.arreter(G)) publier();
}
function duree(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m}:${String(s % 60).padStart(2, "0")}`; }

function mission(m) {
  const attend = envoyees.has(m.k), bloque = secret.accuse.length > 0;
  if (ouverte !== m.k) return `<li><button type="button" class="pli" data-a="deplier" data-v="${m.k}" ${attend ? "disabled" : ""}><img src="../commun/objets/mission-secrete.png" alt=""><span><b>Mission à ${pl(m.pts, "point")}</b><small>${attend ? "Envoi en cours, une minute au plus" : "Touche pour lire en secret"}</small></span></button></li>`;
  return `<li class="lue ${vientDOuvrir ? "neuve" : ""}"><button type="button" class="papier" data-a="deplier" data-v="${m.k}" aria-label="Refermer la mission"><small>${pl(m.pts, "point")}</small><b>${e(m.texte)}</b>${m.aide ? `<span>${e(m.aide)}</span>` : ""}<i>Touche pour refermer</i></button>
<div class="duo">${btn("faite", "C'est fait", "fort", m.k, bloque ? "disabled" : "")}${etat.phase === "jeu" ? btn("changer", `Changer (${secret.change})`, "", m.k, bloque || !secret.change ? "disabled" : "") : ""}</div>
${bloque ? `<p class="doux centre">Réponds d'abord à l'accusation.</p>` : ""}</li>`;
}
function alertes() {
  return secret.accuse.map(a => envoyees.has(a.k) ? "" : `<section class="alerte-carte rouge"><div class="tete">${av(a.de)}<h2>${pseudo(a.de)} t'accuse</h2></div>${a.texte ? `<p>« ${e(a.texte)} »</p>` : ""}${btn("juger", "Répondre", "", a.k)}</section>`).join("")
    + secret.aConfirmer.map(f => envoyees.has(f.k) ? "" : `<section class="alerte-carte"><div class="tete">${av(f.de)}<h2>${pseudo(f.de)} avait une mission</h2></div><p>${e(f.texte)}</p><p class="doux">Est-ce que c'est vraiment arrivé ?</p><div class="duo">${btn("oui", "Oui, bien joué", "fort", f.k)}${btn("non", "Non", "", f.k)}</div></section>`).join("");
}
const SUIVI = { mission: { attente: p => `En attente de ${p}`, oui: p => `Confirmée par ${p}`, non: p => `Refusée par ${p}` }, accusation: { attente: p => `${p} doit répondre`, juste: p => `Mission de ${p} démasquée`, faux: () => "Raté", nulle: () => "Annulée" } };
function suivi() {
  const l = secret.envois.slice(0, 6); if (!l.length) return "";
  const pts = x => x.etat === "oui" || x.etat === "juste" ? `+${x.pts}` : x.etat === "faux" ? "−1" : "";
  return `<details class="suivi"><summary>Mes envois</summary><ul>${l.map(x => `<li><div><b>${x.type === "mission" ? e(x.texte) : `Accusation contre ${pseudo(x.qui)}`}</b><small>${SUIVI[x.type][x.etat](pseudo(x.qui))}</small></div><em>${pts(x)}</em></li>`).join("")}</ul></details>`;
}
const JOURNAL = {
  reussie: l => `<b>${pseudo(l.a)}</b> a réussi une mission`, grillee: l => `<b>${pseudo(l.a)}</b> a démasqué <b>${pseudo(l.b)}</b>`,
  rate: l => `<b>${pseudo(l.a)}</b> a accusé <b>${pseudo(l.b)}</b> à tort`, parti: l => `<b>${pseudo(l.a)}</b> a quitté la partie`,
};
const signe = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "";
const points = n => String(n).replace("-", "−");
// La partie dure toute la soirée : pas de musique pendant, et un bruit seulement pour ce que tout le monde apprend.
let entendu = null;
function sonner() {
  Sons.musique(etat.phase === "jeu" ? null : "mission-secrete"); const n = etat.id + etat.journal.length;
  if (entendu?.startsWith(etat.id) && entendu !== n && etat.journal.length) Sons.commun((l => l.type === "reussie" ? "bon" : "nouvelle")(etat.journal.at(-1))); entendu = n;
}
function dessiner() {
  if (!etat || !salon) return;
  if (etat.phase === "fin") return final();
  sonner();
  if (!secret || secret.partie !== etat.id) return patienter("Ta mission arrive…");
  const jeu = etat.phase === "jeu", ordre = [...etat.joueurs].filter(j => !j.parti).sort((a, b) => b.pts - a.pts), moi = joueur(salon.moi);
  const deplie = $(".suivi")?.open;
  montrer(`${jeu ? `<div class="bandeau"><div><small>${etat.fin ? "Temps restant" : "Temps passé"}</small><b id="temps"></b></div><div><small>Mes points</small><b>${points(moi?.pts ?? 0)}</b></div></div>`
    : `<div class="alerte-carte"><h2>C'est fini !</h2><p>Touche « C'est fait » pour ce que tu as réussi avant la fin, et réponds aux autres.</p>${etat.attend.length ? `<p class="doux">On attend encore :</p><div class="rangee">${etat.attend.map(i => av(i)).join("")}</div>` : ""}</div>`}
${alertes()}
${secret.main.length ? `<h2>Tes missions</h2><ul class="missions">${secret.main.map(mission).join("")}</ul>` : ""}
${suivi()}
${jeu ? `<h2>Les joueurs</h2><ol class="scores">${ordre.map(j => `<li>${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.reussies ? `${pl(j.reussies, "mission")} réussie${j.reussies > 1 ? "s" : ""}` : "Rien pour l'instant"}</small></div><strong>${points(j.pts)}</strong></li>`).join("")}</ol>
${etat.journal.length ? `<h2>Ce qui s'est passé</h2><ul class="journal">${[...etat.journal].reverse().slice(0, 8).map(l => `<li><span>${JOURNAL[l.type](l)}</span><em>${signe(l.pts)}</em></li>`).join("")}</ul>` : ""}
${salon.estHote ? btn("stop", "Terminer la partie", "lien") : ""}
<div class="bas">${btn("accuser", `Accuser quelqu'un (${secret.accus})`, "fort", "", secret.accus ? "" : "disabled")}</div>`
    : `<div class="bas">${salon.estHote ? btn("classement", "Voir le classement", "fort") + (etat.attend.length ? "<small>Sans réponse, les missions sont acceptées.</small>" : "") : "<p>L'hôte va montrer le classement.</p>"}</div>`}`, jeu ? JEU : "Dernières réponses");
  if (deplie && $(".suivi")) $(".suivi").open = true;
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
<ul class="aveux">${secret.main.map(m => `<li><button type="button" data-a="avouer" data-v="${a.k}.${m.k}"><b>${e(m.texte)}</b><small>${pl(m.pts, "point")}</small></button></li>`).join("")}</ul>
<div class="bas">${btn("nier", "Non, c'est raté", "fort", a.k)}</div>`);
}
function faite(k) {
  const m = secret.main.find(x => x.k === +k); if (!m) return;
  choix = m.cible ?? "";
  ouvrir(m.cible ? `<h2>Mission réussie ?</h2><p>${e(m.texte)}</p><p class="doux">${pseudo(m.cible)} verra cette mission et devra confirmer.</p><div class="bas">${btn("faite-oui", "Oui, c'est fait", "fort", k)}${btn("fermer", "Pas encore", "lien")}</div>`
    : `<h2>Qui peut confirmer ?</h2><p>${e(m.texte)}</p><p class="doux">Choisis le joueur concerné, ou quelqu'un qui a tout vu.</p>${tuiles(autres())}<div class="bas">${btn("faite-oui", "Envoyer", "fort", k, "disabled")}${btn("fermer", "Pas encore", "lien")}</div>`);
}

/* ---------- Classement ---------- */
const SORTS = { reussie: "Réussie", refusee: "Refusée", grillee: "Démasquée", main: "Pas faite" };
function final() {
  if (bilanDe !== etat.id) {
    bilanDe = etat.id; bilan = null; Sons.musique("mission-secrete"); Sons.fin(etat.id, joueur(salon.moi) ? etat.gagnants.includes(salon.moi) : undefined);
    if (memo.comptee !== etat.id && joueur(salon.moi)) {
      memo.comptee = etat.id; garder();
      try { Compte.terminer(JEU, etat.gagnants.includes(salon.moi), { points: joueur(salon.moi).pts }); bilan = Passe.bilan(); } catch (x) { console.warn(x); }
    }
    fermer(); scrollTo(0, 0);
  }
  const g = etat.gagnants, ordre = [...etat.joueurs].sort((a, b) => a.parti - b.parti || b.pts - a.pts);
  const noms = g.map(pseudo), titre = !g.length ? "Personne ne gagne" : noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)} gagnent` : `${noms[0]} gagne`;
  const ouvertes = new Set([...scene.querySelectorAll("details[open]")].map(d => d.dataset.j));
  montrer(`<div class="vainqueurs">${g.map(i => av(i, "geant")).join("") || '<img src="../commun/objets/mission-secrete.png" alt="">'}</div><h2 class="gagne">${titre}</h2><div id="bilan"></div>
<h2>Toutes les missions</h2><p class="doux">Touche un joueur pour voir ce qu'il cachait.</p>
${ordre.map(j => `<details class="dossier" data-j="${e(j.id)}" ${ouvertes.has(j.id) ? "open" : ""}><summary>${av(j.id)}<div><b>${nom(j.id)}</b><small>${j.parti ? "A quitté la partie" : `${pl(j.reussies, "mission")} réussie${j.reussies > 1 ? "s" : ""}`}</small></div><strong>${points(j.pts)}</strong></summary>
<ul>${(etat.bilan[j.id] ?? []).map(m => `<li class="${m.sort}"><b>${e(m.texte)}</b><small>${SORTS[m.sort]}${m.sort === "reussie" ? `, +${m.pts}` : m.qui ? ` par ${pseudo(m.qui)}` : ""}</small></li>`).join("")}</ul></details>`).join("")}
${etat.accus.length ? `<h2>Accusations ratées</h2><ul class="journal">${etat.accus.map(a => `<li><span><b>${pseudo(a.de)}</b> contre <b>${pseudo(a.vers)}</b>${a.texte ? `<br>« ${e(a.texte)} »` : ""}</span><em>−1</em></li>`).join("")}</ul>` : ""}
<div class="bas">${salon.estHote ? btn("rejouer", "Rejouer", "fort") : "<p>L'hôte peut relancer une partie.</p>"}</div>`, "Classement");
  if (bilan) $("#bilan").append(bilan);
}

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const BOUTONS = {
  enligne, regles, fermer, accuser, juger, faite,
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
  stop() { ouvrir(`<h2>Terminer la partie ?</h2><p class="doux">Plus personne ne recevra de mission. Il restera le temps de valider les dernières.</p><div class="bas">${btn("stop-oui", "Terminer", "fort")}${btn("fermer", "Continuer à jouer", "lien")}</div>`); },
  "stop-oui"() { fermer(); agir("arreter"); }, classement() { agir("conclure"); },
  rejouer(v, b) { b.disabled = true; salon.rejouer().catch(() => { b.disabled = false; signaler("Pas de connexion. Réessaie dans un instant."); }); },
  menu() { location.href = "../"; },
  quitter() { const s = salon; partir(); s?.quitter(); },
};
document.addEventListener("click", ev => { const b = ev.target.closest?.("[data-a]"); if (b && !b.disabled) BOUTONS[b.dataset.a]?.(b.dataset.v, b); });
$("#retour").addEventListener("click", ev => {
  if (!salon) return; ev.preventDefault();
  ouvrir(`<h2>Revenir au menu ?</h2><p class="doux">La partie continue sans toi à l'écran. Reviens ici et touche « Jouer », puis « Reprendre la partie ».</p><div class="bas">${btn("menu", "Revenir au menu", "fort")}${btn("quitter", "Quitter la partie pour de bon", "")}${btn("fermer", "Rester", "lien")}</div>`);
});
// Une mission ouverte ne reste pas à l'écran quand on range ou prête son téléphone.
document.addEventListener("visibilitychange", () => { if (document.hidden && ouverte) { ouverte = 0; dessiner(); } });
accueil(); if (new URLSearchParams(location.search).get("code") || Essai.actif) enligne();
}
