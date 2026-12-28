// Le menu ouvre les jeux dans un cadre plein écran au lieu de changer de page. L'iPhone coupe le son à chaque nouvelle page ;
// ici la page du dessous reste ouverte et garde le son autorisé par le toucher de la case (voir « hote » dans sons.js).
// Dans le cadre tout marche comme d'habitude, retour au menu compris. L'adresse affichée suit celle du cadre : recharger ou partager la page mène au bon endroit.
const Cadre = (() => {
  let cadre = null, vol = null; const base = document.createElement("base"); base.href = new URL("./", location.href).href; // l'adresse va changer : les fichiers du menu restent trouvés
  const corps = document.body, pause = ms => new Promise(f => setTimeout(f, ms));
  // Encoches : un navigateur qui ne les annonce pas dans un cadre reçoit un cadre déjà rétréci.
  function encoches(d) {
    const cotes = ["top", "right", "bottom", "left"], lire = doc => { const s = doc.createElement("div"); s.style.cssText = "position:fixed;visibility:hidden;" + cotes.map(c => `padding-${c}:env(safe-area-inset-${c},0px)`).join(";"); doc.body.append(s); const v = getComputedStyle(s), r = cotes.map(c => parseFloat(v["padding-" + c] ?? v.getPropertyValue("padding-" + c)) || 0); s.remove(); return r; };
    const ici = lire(document), la = lire(d), [h, r, b, l] = ici.map((v, i) => Math.max(0, v - la[i]));
    Object.assign(cadre.style, { top: h + "px", left: l + "px", width: `calc(100% - ${l + r}px)`, height: `calc(100% - ${h + b}px)` });
    document.documentElement.style.background = getComputedStyle(d.body).backgroundColor;
  }
  function charge() {
    if (!cadre) return; let d; const f = cadre.contentWindow;
    try { d = cadre.contentDocument; if (!d?.body || f.location.href === "about:blank") return; } catch { return location.reload(); } // page d'erreur : on revient à une page normale
    history.replaceState({ cadre: true }, "", f.location.href); document.title = d.title; encoches(d); corps.classList.add("cadre-pret");
    d.addEventListener("focusout", () => setTimeout(() => scrollTo(0, 0), 60)); // le clavier de l'iPhone peut laisser la page décalée
  }
  // Le jeu apparaît dès que son accueil est affiché, sans éclair entre les deux.
  async function attendre() {
    const moi = cadre, limite = Date.now() + 2500;
    while (cadre === moi && Date.now() < limite) { try { const d = moi.contentDocument, i = d.querySelector(".ac-photo img"); if (d.querySelector(".ac:not(.ac-vide)") && (!i || i.complete)) break; } catch { break; } await pause(30); }
    if (cadre === moi) montrer();
  }
  // Le dessin de la case vole jusqu'au logo du jeu.
  async function voler(objet) {
    if (!objet) return attendre();
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return montrer();
    const a = objet.getBoundingClientRect(), c = vol = objet.cloneNode(true), limite = Date.now() + 2500; let but = null, logo = null;
    c.style.cssText = `position:fixed;z-index:61;margin:0;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;pointer-events:none;filter:none`; corps.append(c);
    while (cadre && !but && Date.now() < limite) { await pause(30); try { const l = cadre.contentDocument.querySelector(".ac-objet"), r = l?.getBoundingClientRect(); if (r?.width) { but = r; logo = l; } } catch { break; } }
    if (!cadre || vol !== c) return c.remove();
    if (but) {
      logo.style.clipPath = "inset(50%)"; // un seul dessin à la fois
      const x = but.left + cadre.offsetLeft + but.width / 2 - a.left - a.width / 2, y = but.top + cadre.offsetTop + but.height / 2 - a.top - a.height / 2, k = Math.min(logo.offsetWidth, logo.offsetHeight) / Math.min(a.width, a.height);
      setTimeout(montrer, 200); await c.animate([{ transform: "none" }, { transform: `translate(${x}px,${y}px) scale(${k})` }], { duration: 340, easing: "cubic-bezier(.3,1.25,.5,1)", fill: "forwards" }).finished.catch(() => {});
    } else montrer();
    if (logo) logo.style.clipPath = ""; c.remove(); if (vol === c) vol = null;
  }
  function montrer() { if (cadre) cadre.style.opacity = 1; }
  function ouvrir(url, objet) {
    if (cadre) return; const adresse = new URL(url, location.href).href; cadre = document.createElement("iframe");
    cadre.className = "cadre"; cadre.title = "Jeu"; cadre.onload = charge; cadre.src = adresse;
    cadre.allow = "autoplay; camera; microphone; geolocation; accelerometer; gyroscope; magnetometer; screen-wake-lock; fullscreen; clipboard-write; web-share";
    document.head.prepend(base); history.pushState({ cadre: true }, "", adresse); corps.append(cadre); corps.classList.add("en-cadre"); voler(objet);
  }
  function fermer() {
    cadre.remove(); vol?.remove(); base.remove(); cadre = vol = null; corps.classList.remove("en-cadre", "cadre-pret"); document.documentElement.style.background = ""; document.title = "Longduzeub";
    Sons.musique("menu"); Onglets.ouvrir();
  }
  addEventListener("popstate", e => { if (e.state?.cadre) { if (!cadre) location.reload(); } else if (cadre) fermer(); });
  if (history.state?.cadre) history.replaceState(null, "", location.href);
  return { ouvrir };
})();
