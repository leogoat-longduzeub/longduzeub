// Petites aides communes aux jeux. À charger après base.css et studio.css, avant jeu.js. Les textes viennent toujours du jeu.
//   Aides.astuce("undercover.indice", "Donne un mot, pas une phrase.")
//        une phrase en bas de l'écran, une seule fois par téléphone et par clé. Rend vrai si elle s'affiche.
//   Aides.regles([{ image: "../commun/objets/undercover.png", texte: "Chacun reçoit un mot." }, …])
//        élément à placer dans la fenêtre « Comment jouer » : les étapes passent toutes seules, un toucher va à la suivante.
//   Aides.formules([{ nom: "Rapide", detail: "10 min", valeurs: { tours: 3 } }, …], reglages, valeurs => …)
//        élément : des réglages tout faits. Celui qui correspond aux réglages actuels est marqué ; à redessiner quand ils changent.
//   Aides.pause({ oui: etat.pause, hote: s.estHote, reprendre: () => …, detail })
//        voile « Pause » sur tout l'écran, à appeler à chaque nouvel état. Le jeu garde lui-même le temps restant.
//   Aides.boutonPause(action)   le bouton rond à mettre dans l'en-tête de l'hôte
//   Aides.partie([{ texte: "Les règles", action }, { texte: "Quitter", detail: "Les autres continuent sans toi.", action, sur: true }])
//        la feuille « La partie », ouverte par la flèche en haut à gauche pendant une partie : règles, pause, terminer, quitter. `sur` demande un second toucher.
const Aides = (() => {
  const el = (nom, classe, ...dedans) => { const e = document.createElement(nom); if (classe) e.className = classe; if (nom === "button") e.type = "button"; e.append(...dedans.filter(x => x != null)); return e; };
  const calme = matchMedia("(prefers-reduced-motion:reduce)");

  let bulle = null;
  function astuce(cle, texte) {
    const c = "longduzeub.astuce." + cle; try { if (localStorage.getItem(c)) return false; localStorage.setItem(c, "1"); } catch { return false; }
    bulle?.remove(); const b = bulle = el("button", "aide-bulle", texte); b.setAttribute("role", "status"); b.onclick = () => b.remove(); document.body.append(b);
    setTimeout(() => b.remove(), 4000 + texte.length * 60); return true;
  }

  function regles(etapes) {
    let n = 0, minuterie = 0; const image = el("img"), texte = el("p"), points = el("div", "aide-points", ...etapes.map(() => el("i"))), r = el("button", "aide-regles", el("span", "aide-image", image), texte, points);
    image.alt = ""; image.draggable = false; r.setAttribute("aria-label", "Étape suivante");
    const voir = k => {
      n = (k + etapes.length) % etapes.length; const e = etapes[n]; clearTimeout(minuterie);
      image.parentNode.hidden = !e.image; if (e.image) image.src = e.image; texte.textContent = e.texte; [...points.children].forEach((p, i) => p.classList.toggle("ici", i === n));
      if (!calme.matches) { for (const x of [image, texte]) x.animate?.([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }); minuterie = setTimeout(() => { if (r.isConnected) voir(n + 1); }, 1800 + e.texte.length * 45); }
    };
    r.onclick = () => voir(n + 1); voir(0); return r;
  }

  function formules(liste, reglages, choisir) {
    return el("div", "aide-formules", ...liste.map(f => { const b = el("button", "", el("b", "", f.nom), f.detail ? el("small", "", f.detail) : null);
      b.setAttribute("aria-pressed", Object.entries(f.valeurs).every(([k, v]) => JSON.stringify(reglages[k]) === JSON.stringify(v))); b.onclick = () => choisir({ ...f.valeurs }, f); return b; }));
  }

  let voile = null;
  function pause({ oui, hote = false, reprendre, detail } = {}) {
    if (!oui) { voile?.remove(); voile = null; return; }
    const v = el("div", "aide-pause", el("div", "", el("h2", "", "Pause"), el("p", "", detail ?? (hote ? "Tout le monde attend." : "L'hôte va reprendre la partie."))));
    if (hote) { const b = el("button", "btn fort", "Reprendre"); b.onclick = () => { b.disabled = true; reprendre?.(); }; v.firstChild.append(b); }
    v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "Pause"); voile?.remove(); voile = v; document.body.append(v);
  }
  function boutonPause(action) { const b = el("button", "aide-bouton-pause"); b.setAttribute("aria-label", "Mettre en pause"); b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.200" height="14" rx="1.600"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.600"/></svg>'; b.onclick = action; return b; }

  function partie(choix) {
    const d = el("dialog", "aide-partie"), fermer = () => { d.close(); }, dedans = el("div", "", el("h2", "", "La partie"));
    for (const c of choix.filter(Boolean)) {
      const nom = el("b", "", c.texte), b = el("button", "", nom, c.detail ? el("small", "", c.detail) : null); let pret = !c.sur;
      b.onclick = () => { if (!pret) { pret = true; nom.textContent = "Confirmer : " + c.texte.toLowerCase(); return; } fermer(); c.action(); }; dedans.append(b);
    }
    const f = el("button", "btn lien", "Continuer à jouer"); f.onclick = fermer; dedans.append(f); d.append(dedans);
    d.setAttribute("aria-label", "La partie"); d.onclick = e => { if (e.target === d) fermer(); }; d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); return fermer;
  }

  document.head.append(el("style", "", `
.aide-bulle{position:fixed;z-index:80;left:50%;bottom:calc(148px + var(--bas));translate:-50%;width:max-content;max-width:min(88vw,440px);padding:14px 20px;border:0;border-radius:24px;background:#fff;color:#111;font:500 16px/1.35 inherit;font-family:inherit;text-align:center;box-shadow:0 10px 40px #0008;cursor:pointer;animation:aide-monte .4s cubic-bezier(.22,1,.36,1)}
@keyframes aide-monte{from{opacity:0;transform:translateY(24px)}}
.aide-regles{display:grid;justify-items:center;align-content:start;gap:12px;width:100%;min-height:250px;padding:14px 12px;border:0;border-radius:24px;background:#ffffff12;color:#fff;font-family:inherit;cursor:pointer;overflow:hidden}
.aide-image{display:grid;place-items:center;height:140px}.aide-image img{max-width:200px;max-height:140px;object-fit:contain}.aide-regles p{margin:0;min-height:2.7em;max-width:22em;font-size:18px;line-height:1.35;text-align:center;color:#fff}
.aide-points{display:flex;gap:6px}.aide-points i{width:7px;height:7px;border-radius:4px;background:#fff4;transition:width .3s,background .3s}.aide-points i.ici{width:20px;background:#fff}
.aide-formules{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}
.aide-formules button{display:grid;align-content:center;gap:3px;min-height:62px;padding:8px 6px;border:0;border-radius:20px;background:var(--carte);color:#fff;font-family:inherit;text-align:center;cursor:pointer}.aide-formules b{font-size:17px;font-weight:600}.aide-formules small{color:var(--doux);font-size:14px;line-height:1.2}
.aide-formules [aria-pressed=true]{background:#fff;color:#111}.aide-formules [aria-pressed=true] small{color:#444}
.aide-pause{position:fixed;z-index:70;inset:0;display:grid;place-items:center;padding:24px;background:color-mix(in srgb,var(--nuit) 92%,transparent);color:#fff;text-align:center}.aide-pause>div{display:grid;gap:14px;width:min(100%,340px)}.aide-pause h2{margin:0;font-size:48px;line-height:1;font-weight:600;letter-spacing:-.03em}.aide-pause p{margin:0 0 10px;color:var(--doux);font-size:17px}
.aide-partie{width:100%;max-width:560px;max-height:none;margin:auto auto 0;padding:0;border:0;background:none;color:#fff;overflow:visible}.aide-partie::backdrop{background:#0009}
.aide-partie>div{display:grid;gap:8px;max-height:88dvh;overflow:auto;padding:24px 18px calc(12px + var(--bas));border-radius:32px 32px 0 0;background:var(--carte)}.aide-partie h2{margin:0 4px 8px;font-size:28px;line-height:1.1;font-weight:600;letter-spacing:-.03em}
.aide-partie div>button:not(.btn){display:grid;align-content:center;gap:3px;min-height:60px;padding:10px 18px;border:0;border-radius:22px;background:#ffffff14;color:#fff;font-family:inherit;text-align:left;cursor:pointer}.aide-partie b{font-size:18px;font-weight:600}.aide-partie small{color:var(--doux);font-size:15px;line-height:1.3}
.aide-bouton-pause{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:14px;background:none;color:#fff;cursor:pointer}
@media(prefers-reduced-motion:reduce){.aide-bulle{animation:none}}`));
  return { astuce, regles, formules, pause, boutonPause, partie };
})();
