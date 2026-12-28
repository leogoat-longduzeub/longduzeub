// L'accueil commun à tous les jeux. À charger dans <head> avec accueil.css.
//   Accueil.creer({ teinte: "#3f8ff2", phrase: "…", detail: "De 3 à 16 joueurs",
//     boutons: [{ icone: "chacun" | "seul" | "robot" | "reprendre", texte, detail, action, fort: true }],
//     liens: [{ texte: "Comment jouer", action }] })   -> élément à placer sous l'en-tête
//   Avec `photo` et `nom` (style studio, voir studio.css) : la photo remplit l'écran et les boutons sont dans un panneau.
//   `film: { src: "…/tanks", bruits: [[1.0, "tir"]] }` : une petite scène jouée une fois sur la photo, puis figée sur sa dernière image (.mp4 et .webm).
//   Accueil.regles(["Étape 1", "Étape 2"])             -> liste numérotée pour la fenêtre « Comment jouer »
// Le logo vient de logo.svg ; ses groupes class="g-…" s'animent (voir accueil.css).
const Accueil = (() => {
  // Android ouvre un menu quand on laisse le doigt sur un lien ou une image ; sur iPhone, base.css suffit.
  addEventListener("contextmenu", e => { if (matchMedia("(pointer:coarse)").matches && !e.target.closest?.("input,textarea,#lecode")) e.preventDefault(); });
  // L'objet arrive en volant depuis la case du menu quand le téléphone sait le faire.
  addEventListener("pagereveal", e => {
    if (!e.viewTransition) return;
    const c = document.documentElement.classList; c.add("arrive"); document.querySelector(".ac-objet")?.classList.add("deja");
    e.viewTransition.ready.catch(() => {}); // page changée avant la fin du mouvement
    e.viewTransition.finished.finally(() => setTimeout(() => c.remove("arrive"), 700)).catch(() => {});
  });
  const TEL = (x, y, l, h, o = 1) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="2.4" fill="#fff" fill-opacity="${o}"/>`;
  const ICONES = {
    chacun: TEL(1.5, 6, 6.5, 12.500, .55) + TEL(16, 6, 6.5, 12.500, .55) + TEL(7.8, 3, 8.4, 17.500) + '<rect x="9.300" y="5.300" width="5.400" height="11" rx="1" fill="#0000004d"/>',
    seul: TEL(6.500, 2, 11, 20) + '<rect x="8.300" y="4.500" width="7.400" height="13" rx="1.200" fill="#0000004d"/><circle cx="12" cy="19.700" r="1" fill="#0000004d"/>',
    robot: '<path d="M12 2.200v3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="2.600" r="1.700" fill="#fff"/><rect x="3.500" y="6" width="17" height="14" rx="4.500" fill="#fff"/><path d="M1.500 11.500v3.500M22.500 11.500v3.500" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="8.700" cy="12" r="1.800" fill="#1b1b30"/><circle cx="15.300" cy="12" r="1.800" fill="#1b1b30"/><path d="M9 16.300h6" stroke="#1b1b30" stroke-width="1.700" stroke-linecap="round"/>',
    reprendre: '<path d="M7 4.800c0-1.300 1.400-2.100 2.500-1.400l10.300 6.900c1 .7 1 2.100 0 2.800L9.500 20.500C8.400 21.300 7 20.500 7 19.200Z" fill="#fff"/>',
  };
  const SUITE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const faire = (nom, classe, ...enfants) => { const e = document.createElement(nom); if (classe) e.className = classe; if (nom === "button") e.type = "button"; e.append(...enfants); return e; };
  const calme = matchMedia("(prefers-reduced-motion:reduce)");

  // Le dessin est placé dans la page (et non en image) pour animer ses morceaux. Ses identifiants sont renommés pour ne gêner personne.
  let dessin;
  const lireDessin = () => dessin ??= fetch("logo.svg").then(r => { if (!r.ok) throw 0; return r.text(); }).then(t =>
    t.slice(t.indexOf("<svg")).replace(/\bid="([^"]+)"/g, 'id="ac-$1"').replace(/url\(#([^)]+)\)/g, "url(#ac-$1)").replace(/href="#([^"]+)"/g, 'href="#ac-$1"')).catch(() => { dessin = null; return ""; });

  function boutonsDe(boutons, suivant, icones) {
    return boutons.filter(Boolean).map(b => {
      const e = faire("button", "ac-btn" + (b.fort ? " fort" : ""), faire("span", "", faire("b", "", b.texte), faire("small", "", b.detail ?? "")));
      if (icones) { const i = faire("i"); i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[b.icone] ?? ICONES.chacun}</svg>`; e.prepend(i); }
      e.insertAdjacentHTML("beforeend", SUITE); e.onclick = () => b.action(); return suivant(e);
    });
  }
  const liensDe = liens => liens.filter(Boolean).map(l => { const e = faire("button", "", l.texte); e.onclick = () => l.action(); return e; });

  const vus = new Set();
  // La scène commence comme la photo et finit figée en pleine action. Au retour d'une partie, on montre directement la fin.
  // « net » : sur grand écran, la première et la dernière image existent à la même netteté que la photo du jeu (NOM-large-debut.jpg, NOM-large-fin.jpg) ; la dernière se pose sur le film quand il s'arrête.
  function jouerFilm(cadre, { src, bruits = [], net }) {
    let fin; if (net) { fin = faire("img", "fin"); fin.alt = ""; fin.draggable = false; fin.src = src + "-fin.jpg"; }
    if (fin && !calme.matches && vus.has(src)) { fin.classList.add("vu"); return cadre.append(fin); }
    if (calme.matches) return; const v = faire("video"); v.muted = true; v.setAttribute("muted", ""); v.playsInline = true; v.preload = "auto"; v.disablePictureInPicture = true; v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    for (const t of ["mp4", "webm"]) { const s = faire("source"); s.src = `${src}.${t}`; s.type = "video/" + t; v.append(s); }
    const deja = vus.has(src), reste = [...bruits];
    // L'iPhone ne charge rien avant play() : ne jamais attendre le chargement. En économie d'énergie il refuse de démarrer seul : la scène part au premier toucher.
    const lancer = () => { if (v.isConnected) v.play().catch(e => { if (e.name === "NotAllowedError") for (const g of ["touchend", "click"]) addEventListener(g, lancer, { once: true, capture: true }); }); };
    setTimeout(lancer, deja ? 0 : 720);
    v.addEventListener("playing", () => { vus.add(src); for (const g of ["touchend", "click"]) removeEventListener(g, lancer, true); if (deja) v.currentTime = Math.max(0, v.duration - .01); else v.classList.add("vu"); }, { once: true });
    if (deja) v.addEventListener("seeked", () => v.classList.add("vu"), { once: true });
    if (!deja) (function suivre() { if (!v.isConnected && v.currentTime) return; while (reste.length && v.currentTime >= reste[0][0]) Sons.jouer(reste.shift()[1], { volume: .7 }); if (reste.length) requestAnimationFrame(suivre); })();
    cadre.append(v); if (fin) { cadre.append(fin); v.addEventListener("ended", () => (fin.decode ? fin.decode() : Promise.resolve()).then(() => fin.classList.add("vu")).catch(() => {}), { once: true }); }
  }
  function studio({ teinte, photo, film, nom, phrase, detail, boutons = [], liens = [] }) {
    // Les scènes sont calculées dans le style de départ : avec un autre style 3D (Profil), la photo reste seule.
    try { const s = localStorage.getItem("longduzeub.style3d"); if (s && s !== "laque") film = null; } catch {}
    // Sur un écran large, une scène a sa propre image, qui remplit tout l'écran : aucun bord ne se voit.
    const large = film && matchMedia("(min-aspect-ratio:3/4)").matches; if (large) { film = { ...film, src: film.src + "-large" }; photo = film.src + (film.net ? "-debut.jpg" : ".jpg"); } else if (film) film = { ...film, net: false };
    const image = faire("img"); image.src = photo; image.alt = ""; image.draggable = false;
    const prise = faire("div", "ac-prise", faire("h2", "", nom), faire("p", "ac-phrase", phrase)); if (detail) prise.append(faire("p", "ac-detail", detail));
    const panneau = faire("div", "ac-panneau", prise, faire("div", "ac-boutons", ...boutonsDe(boutons, e => e)), faire("div", "ac-liens", ...liensDe(liens)));
    const racine = faire("div", "ac ac-studio", faire("div", "ac-photo entre" + (large ? " large" : ""), image), panneau); racine.style.setProperty("--ac", teinte); racine.style.setProperty("--photo", `url("${new URL(photo, location.href).href}")`);
    if (film) jouerFilm(racine.firstChild, film);
    // Tirer le panneau vers le bas ramène au menu.
    let y0 = null, t0 = 0, dy = 0;
    prise.addEventListener("pointerdown", e => { if (!e.isPrimary) return; y0 = e.clientY; t0 = e.timeStamp; dy = 0; prise.setPointerCapture(e.pointerId); });
    prise.addEventListener("pointermove", e => { if (y0 === null) return; const y = e.clientY - y0; if (!dy && Math.abs(y) < 8) return; dy = y > 0 ? y : y * .15; panneau.style.animation = "none"; panneau.classList.add("tire"); panneau.style.setProperty("--tire", dy + "px"); });
    const lacher = e => { if (y0 === null) return; y0 = null; panneau.classList.remove("tire"); const parti = e.type === "pointerup" && (dy > 110 || dy > 30 && dy / Math.max(1, e.timeStamp - t0) > .5);
      panneau.style.setProperty("--tire", parti ? "105%" : "0px"); if (parti) setTimeout(() => document.getElementById("retour")?.click(), calme.matches ? 0 : 160); };
    prise.addEventListener("pointerup", lacher); prise.addEventListener("pointercancel", lacher);
    return racine;
  }

  function creer(o) {
    Sons.salon(null); Sons.baisser(false); // retour à l'accueil : la partie est finie
    if (o.photo) return studio(o);
    const { teinte, phrase, detail, boutons = [], liens = [] } = o;
    const image = faire("img"); image.src = "logo.svg"; image.alt = ""; image.draggable = false;
    const objet = faire("button", "ac-objet", image); objet.setAttribute("aria-label", "Animer le dessin");
    if (document.documentElement.classList.contains("arrive")) objet.classList.add("deja");
    const logo = faire("div", "ac-logo", faire("div", "ac-halo"), faire("div", "ac-ombre"), objet), racine = faire("div", "ac", logo);
    if (teinte) racine.style.setProperty("--ac", teinte);
    let n = 0; const suivant = e => { e.style.setProperty("--n", n++); return e; };
    racine.append(suivant(faire("p", "ac-phrase", phrase)));
    if (detail) racine.append(suivant(faire("p", "ac-detail", detail)));
    const pile = faire("div", "ac-boutons"); racine.append(pile);
    pile.append(...boutonsDe(boutons, suivant, true));
    const pied = faire("div", "ac-liens"); racine.append(suivant(pied));
    pied.append(...liensDe(liens));

    let fin; const geste = () => { if (calme.matches) return; clearTimeout(fin); objet.classList.remove("ac-geste"); void objet.offsetWidth; objet.classList.add("ac-geste"); fin = setTimeout(() => objet.classList.remove("ac-geste"), 1600); };
    objet.onclick = () => { geste(); eclats(logo); Sons.jouer("ressort"); };
    lireDessin().then(t => {
      if (t) { const svg = document.createRange().createContextualFragment(t).firstElementChild; svg.setAttribute("aria-hidden", "true"); svg.setAttribute("viewBox", "-20 -20 140 140"); /* de la place autour : Safari coupe ce qui dépasse */ image.replaceWith(svg); }
      setTimeout(geste, 650);
      const h = setInterval(() => { if (!racine.isConnected) clearInterval(h); else if (!document.hidden && racine.offsetParent && !document.querySelector("dialog[open],.salon-voile")) geste(); }, 7000);
    });
    return racine;
  }
  function eclats(ou) {
    if (calme.matches || !ou.animate) return;
    for (let i = 0; i < 10; i++) {
      const e = faire("span", "ac-eclat"), a = (i + Math.random()) / 10 * 2 * Math.PI, d = 110 + Math.random() * 60, x = Math.cos(a) * d, y = Math.sin(a) * d * .8;
      ou.append(e); e.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${200 * (i % 2 ? 1 : -1)}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${x * 1.15}px,${y * 1.15 + 34}px) rotate(${320 * (i % 2 ? 1 : -1)}deg) scale(.2)`, opacity: 0 }], { duration: 750, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => e.remove();
    }
  }
  const regles = etapes => faire("ol", "ac-regles", ...etapes.map(t => faire("li", "", faire("span", "", t))));
  return { creer, regles };
})();
