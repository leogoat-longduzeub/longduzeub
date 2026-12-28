// Les réactions pendant la partie : un bouton en haut, six objets, et celui qu'on touche s'envole sur tous les téléphones. Chargé par salon.js.
//   Reactions.ouvrir(salon)
// Une réaction = une écriture de sa fiche : une toutes les 3 secondes, 40 par partie, pour rester dans la part gratuite de Firebase.
// Les jeux où tout se joue au réflexe, dehors ou en secret n'en ont pas : dans le loup-garou, réagir la nuit dirait qui est réveillé.
const Reactions = (() => {
  const { el, RACINE } = Salon.outils, AVEC = ["undercover", "qui-de-nous", "petit-bac", "bon-ordre", "plus-proche", "dessin", "dessin-telephone", "chasse-photo", "menteur", "longueur-onde"], PAUSE = 3000, MAX = 40;
  const OBJETS = { rire: "Je suis mort de rire", choc: "Je suis choqué", bravo: "Bravo", coeur: "J'adore", tomate: "Tomate", crane: "Je suis mort" }, image = q => el("img", { src: `${RACINE}commun/objets/r-${q}.png`, alt: "", draggable: "false" });
  // Sur la même longueur d'onde : pas pendant l'indice ni la visée, la réaction du guide trahirait la zone.
  const QUAND = { "longueur-onde": e => !["indice", "vise"].includes(e?.phase) };
  let arret = null;

  function voler(q, qui) {
    const ciel = document.querySelector(".re-ciel") ?? document.body.appendChild(el("div", { class: "re-ciel", "aria-hidden": "true" })); if (document.hidden || ciel.children.length > 11) return;
    const x = el("div", { style: `left:${8 + Math.random() * 68}%;--d:${Math.round(Math.random() * 60 - 30)}px;--r:${Math.round(Math.random() * 30 - 15)}deg` }, image(q), el("b", {}, qui)); ciel.append(x); setTimeout(() => x.remove(), 2700);
  }
  function ouvrir(s) {
    arret?.(); arret = null; if (!AVEC.includes(s.jeu) || s.local) return; const entete = document.querySelector("header.haut"); if (!entete) return;
    Sons.prevoir(Object.keys(OBJETS).map(q => "r-" + q).join(" ")); let libre = 0, envois = 0, plateau = null, minuteur; const vus = new Map();
    const fermer = () => { plateau?.remove(); plateau = null; b.setAttribute("aria-expanded", "false"); clearTimeout(minuteur); document.removeEventListener("pointerdown", dehors, true); };
    const dehors = ev => { if (!plateau?.contains(ev.target) && !b.contains(ev.target)) fermer(); };
    const envoyer = q => {
      const t = Date.now(); if (t < libre || envois >= MAX || s.fini) return; libre = t + PAUSE; envois++; fermer(); b.classList.add("attend"); setTimeout(() => b.classList.remove("attend"), PAUSE);
      vus.set(s.moi, t); voler(q, "Toi"); Sons.commun("r-" + q, { volume: .7 }); noter(s.moi); Promise.resolve(s.maFiche({ reac: { q, t } })).catch(() => {});
    };
    const b = el("button", { class: "re-bouton", type: "button", "aria-label": "Réagir", "aria-expanded": "false", onclick: () => {
      if (plateau) return fermer(); if (envois >= MAX) return b.classList.add("attend");
      plateau = el("div", { class: "re-plateau", role: "group", "aria-label": "Envoyer une réaction" }, ...Object.entries(OBJETS).map(([q, nom]) => el("button", { type: "button", "aria-label": nom, onclick: () => envoyer(q) }, image(q))));
      const r = entete.getBoundingClientRect(); plateau.style.top = Math.max(8, r.bottom + 6) + "px"; document.body.append(plateau); b.setAttribute("aria-expanded", "true"); minuteur = setTimeout(fermer, 6000); document.addEventListener("pointerdown", dehors, true);
    } }, image("rire"));
    entete.classList.add("re-haut"); entete.append(b);
    const noter = id => { if (typeof Titres !== "undefined") Titres.noter(id, "reac"); };
    let premier = true; const stop = s.ecouter("joueurs", () => {
      for (const j of s.joueurs) { const r = j.data?.reac; if (!r || vus.get(j.id) === r.t) continue; vus.set(j.id, r.t); if (premier || j.moi || !Object.hasOwn(OBJETS, r.q)) continue; voler(r.q, j.pseudo); Sons.commun("r-" + r.q, { volume: .45 }); noter(j.id); }
      premier = false;
    });
    const permis = QUAND[s.jeu], stopEtat = permis && s.ecouter("etat", () => { const oui = permis(s.etat); if (!oui) fermer(); b.style.visibility = oui ? "" : "hidden"; });
    arret = () => { stop?.(); stopEtat?.(); fermer(); b.remove(); entete.classList.remove("re-haut"); };
  }
  const fermer = () => { arret?.(); arret = null; };

  document.head.append(el("style", {}, `
header.haut.re-haut{grid-template-columns:44px minmax(0,1fr) 44px 44px}header.haut.re-haut>.re-bouton{grid-column:3;grid-row:1}header.haut.re-haut>.son{grid-column:4;grid-row:1}
.re-bouton img{width:30px;height:30px;object-fit:contain;transition:opacity .2s}.re-bouton.attend img{opacity:.35}
.re-plateau{position:fixed;z-index:60;left:50%;transform:translateX(-50%);display:grid;grid-template-columns:repeat(6,1fr);width:min(100% - 24px,420px);padding:8px;border-radius:26px;background:var(--carte);box-shadow:0 14px 40px #0008;animation:re-ouvre .22s cubic-bezier(.22,1,.36,1)}
.re-plateau button{display:grid;place-items:center;min-height:56px;padding:4px;border:0;border-radius:18px;background:none;cursor:pointer}.re-plateau button:active{background:#ffffff1a}.re-plateau img{width:100%;max-width:48px;aspect-ratio:1;object-fit:contain}
.re-ciel{position:fixed;inset:0;z-index:61;overflow:hidden;pointer-events:none}.re-ciel>div{position:absolute;bottom:12%;display:grid;justify-items:center;gap:2px;animation:re-vole 2.6s both cubic-bezier(.25,.6,.4,1)}
.re-ciel img{width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 8px 12px #0007)}.re-ciel b{max-width:120px;padding:2px 10px;border-radius:12px;background:#111c;color:#fff;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes re-ouvre{from{opacity:0;transform:translateX(-50%) translateY(-8px) scale(.96)}}
@keyframes re-vole{0%{opacity:0;transform:translateY(40px) scale(.4)}14%{opacity:1;transform:translateY(-4dvh) scale(1.12) rotate(var(--r))}24%{transform:translateY(-8dvh) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(var(--d),-52dvh) scale(.9) rotate(calc(var(--r) * -1))}}
@keyframes re-fondu{0%,100%{opacity:0}15%,80%{opacity:1}}.calme .re-ciel>div{animation-name:re-fondu}@media(prefers-reduced-motion:reduce){.re-ciel>div{animation-name:re-fondu}.re-plateau{animation:none}}`));
  return { ouvrir, fermer };
})();
