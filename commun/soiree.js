// Ce qui entoure une soirée : le score, la suite de jeux, le tirage au sort et l'image à partager. Chargé par salon.js quand il faut (Salon.soiree()).
//   Soiree.bilan(element, salon)      ajoute le score de la soirée sous l'expérience, à la fin d'une partie
//   Soiree.preparer(salon, jeux)      l'hôte choisit les jeux à enchaîner
//   Soiree.tirage(salon)              « qui commence », « qui fait un gage »… ; tout le monde voit le résultat
//   Soiree.partager(salon)            l'image de fin, à envoyer au groupe
const Soiree = (() => {
  const { el, feuille, points, choisirJeu, RACINE } = Salon.outils, dossier = j => j.page.replace("/", ""), fiche = d => JEUX.find(j => j.page && dossier(j) === d);
  const lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch { return d; } }, garder = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, bouton = (texte, fn, classe = "") => el("button", { class: "btn " + classe, type: "button", onclick: fn }, texte);
  const rangs = s => { const l = s.joueurs.map(j => ({ j, p: points(j, s.code) })).filter(x => x.p).sort((a, b) => b.p - a.p); l.forEach((x, i) => x.r = i && l[i - 1].p === x.p ? l[i - 1].r : i + 1); return l; };

  /* ---------- Suite de jeux : gardée sur le téléphone de l'hôte ---------- */
  const SUITE = "longduzeub.suite", suite = s => { const v = lire(SUITE, null); return v?.c === s.code ? v.l.filter(fiche) : []; }, ranger = (s, l) => garder(SUITE, { c: s.code, l });
  async function suivant(s) { const l = suite(s), d = l.shift(); if (!d) return; await s.changerJeu(d); ranger(s, l); }
  function preparer(s, jeux) {
    const choix = [], mot = el("p", { role: "status" }), aller = bouton("Commencer", async () => { aller.disabled = true; ranger(s, choix.slice(1)); try { await s.changerJeu(choix[0]); } catch (e) { aller.disabled = false; mot.textContent = Salon.phrase(e); } }, "fort");
    const ul = el("ul", { class: "salon-jeux" }, ...jeux.filter(x => !x.non).map(({ j, d }) => { const n = el("i", { class: "so-num" }), b = el("button", { type: "button", "aria-pressed": "false", onclick: () => { const i = choix.indexOf(d); if (i < 0) choix.push(d); else choix.splice(i, 1); voir(); } },
      el("span", { style: `background:${j.teinte}` }, el("img", { src: RACINE + (j.photo || j.image), alt: "", loading: "lazy" })), el("div", {}, el("b", {}, j.nom), el("small", {}, j.tv ? "Avec une TV" : "Sans TV")), n); b.voir = () => { const i = choix.indexOf(d); n.textContent = i < 0 ? "" : i + 1; b.setAttribute("aria-pressed", i >= 0); }; return el("li", {}, b); }));
    const voir = () => { for (const li of ul.children) li.firstChild.voir(); aller.disabled = !choix.length; mot.textContent = choix.length ? `${pl(choix.length, "jeu").replace("jeus", "jeux")} à la suite.` : "Touche les jeux dans l'ordre où vous voulez y jouer."; }; voir();
    feuille("Enchaîner plusieurs jeux", mot, ul, el("div", { class: "so-aller" }, aller));
  }

  /* ---------- Fin de partie ---------- */
  function bilan(e, s) {
    const zone = el("div", { class: "so-bilan" }); e.append(zone);
    const voir = () => {
      const l = rangs(s), d = s.estHote ? suite(s)[0] : null; if (!l.length) return zone.replaceChildren();
      zone.replaceChildren(el("p", {}, "Score de la soirée"), el("ol", {}, ...l.slice(0, 5).map(x => el("li", { class: x.j.moi ? "moi" : "" }, el("i", {}, String(x.r)), Compte.avatar(x.j), el("b", {}, x.j.pseudo), el("span", {}, pl(x.p, "point"))))),
        d ? bouton("Jeu suivant : " + fiche(d).nom, ev => { ev.currentTarget.disabled = true; suivant(s).catch(() => voir()); }, "fort") : s.estHote ? bouton("Changer de jeu", () => choisirJeu(s)) : null, bouton("Partager le résultat", ev => partager(s, ev.currentTarget)));
      for (const x of [...zone.childNodes]) if (x.nodeType === 3) x.remove();
    };
    voir(); const stop = [s.ecouter("joueurs", () => { if (!e.isConnected && zone.vu) return stop.forEach(f => f?.()); zone.vu ||= e.isConnected; voir(); }), s.ecouter("hote", voir)];
  }

  /* ---------- Image à partager ---------- */
  const photo = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function image(s) {
    const L = 1080, H = 1350, t = document.createElement("canvas"), c = t.getContext("2d"), j = fiche(s.jeu), l = rangs(s).slice(0, 5); t.width = L; t.height = H;
    const m = s.joueurs.find(x => x.moi)?.style?._soir?.d, gagnants = s.joueurs.filter(x => { const d = x.style?._soir?.d; return d?.g && d.j === s.jeu && Math.abs(d.t - (m?.t ?? d.t)) < 90000; }).map(x => x.pseudo);
    try { await document.fonts.load('600 60px "Host Grotesk"'); } catch {}
    const ecrire = (texte, x, y, taille, { gras = 600, couleur = "#fff", max = L - 160, align = "left" } = {}) => { c.fillStyle = couleur; c.textAlign = align; do c.font = `${gras} ${taille}px "Host Grotesk",system-ui,sans-serif`; while (c.measureText(texte).width > max && (taille -= 2) > 20); c.fillText(texte, x, y); };
    c.fillStyle = j?.teinte ?? "#3a3a42"; c.fillRect(0, 0, L, H); const o = await photo(`${RACINE}commun/objets/${s.jeu}.png`); if (o) c.drawImage(o, L - 500, 40, 460, 460);
    const noir = c.createLinearGradient(0, 380, 0, H); noir.addColorStop(0, "#0000"); noir.addColorStop(1, "#000a"); c.fillStyle = noir; c.fillRect(0, 380, L, H - 380);
    ecrire(j?.nom ?? "", 80, 150, 76, { max: 500 }); ecrire(new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }), 80, 206, 38, { gras: 400 });
    ecrire(gagnants.length ? gagnants.length > 1 ? "Gagné par" : "Victoire de" : "Personne n'a gagné", 80, 430, 42, { gras: 400 }); if (gagnants.length) ecrire(gagnants.slice(0, 5).join(", ") + (gagnants.length > 5 ? "…" : ""), 80, 540, 110);
    ecrire("Score de la soirée", 80, 670, 40, { gras: 400 });
    for (const [i, x] of l.entries()) {
      const y = 710 + i * 112; c.fillStyle = i ? "#ffffff1f" : "#fff"; c.beginPath(); c.roundRect(60, y, L - 120, 98, 34); c.fill(); const k = i ? "#fff" : "#111"; ecrire(String(x.r), 112, y + 65, 46, { couleur: k, align: "center" });
      const a = 34, cx = 198, cy = y + 49; c.save(); c.beginPath(); c.arc(cx, cy, a, 0, 7); c.clip(); const p = /^data:image\/jpeg;base64,/.test(x.j.photo ?? "") ? await photo(x.j.photo) : null; if (p) c.drawImage(p, cx - a, cy - a, 2 * a, 2 * a); else { c.fillStyle = Compte.couleur(x.j); c.fillRect(cx - a, cy - a, 2 * a, 2 * a); ecrire([...x.j.pseudo][0].toUpperCase(), cx, cy + 14, 40, { align: "center" }); } c.restore();
      ecrire(x.j.pseudo, 256, y + 65, 46, { couleur: k, max: 460 }); ecrire(pl(x.p, "point"), L - 96, y + 65, 42, { couleur: k, align: "right" });
    }
    ecrire("Longduzeub", L / 2, H - 36, 32, { gras: 500, align: "center", couleur: "#fffc" });
    return new Promise(ok => t.toBlob(ok, "image/jpeg", .9));
  }
  async function partager(s, b) {
    const avant = b.textContent; b.disabled = true; b.textContent = "Un instant…"; const f = await image(s).catch(() => null); b.disabled = false; b.textContent = avant; if (!f) return;
    const fichier = new File([f], "longduzeub.jpg", { type: "image/jpeg" }), vue = el("img", { class: "so-image", alt: "Résultat de la partie", src: URL.createObjectURL(f) });
    // L'iPhone n'ouvre le partage que juste après un toucher : l'image s'affiche d'abord, le bouton la partage.
    const peut = navigator.canShare?.({ files: [fichier] });
    feuille("Le résultat", vue, peut ? bouton("Envoyer", () => navigator.share({ files: [fichier] }).catch(() => {}), "fort") : el("a", { class: "btn fort", href: vue.src, download: "longduzeub.jpg" }, "Enregistrer l'image"));
  }

  /* ---------- Tirage au sort ---------- */
  const GAGES = "longduzeub.gages", MODELES = ["Parle avec un accent jusqu'au prochain jeu", "Fais un compliment sincère à chaque personne", "Imite quelqu'un d'ici, les autres devinent qui", "Va chercher à boire pour tout le monde", "Raconte ta pire honte en vingt secondes", "Fais dix squats en chantant", "Finis toutes tes phrases par « et voilà » pendant cinq minutes", "Laisse la personne à ta gauche choisir ta prochaine photo de profil", "Danse pendant quinze secondes, sans musique", "Parle comme un présentateur du journal jusqu'au prochain jeu"];
  function tirage(s) {
    const tirer = async (q, avecGage) => { fermer(); const g = [...MODELES, ...lire(GAGES, [])], l = s.joueurs, id = l[Math.floor(Math.random() * l.length)].id; await s.maFiche({ tirage: { t: Date.now(), q, id, g: avecGage ? g[Math.floor(Math.random() * g.length)] : "" } }).catch(() => {}); };
    const saisie = el("input", { class: "champ", maxlength: 90, placeholder: "Ajouter votre gage", "aria-label": "Votre gage", enterkeyhint: "done" }), mot = el("p", { role: "status" }, "Tout le monde voit le résultat sur son téléphone.");
    const fermer = feuille("Tirer au sort", mot, bouton("Qui commence ?", () => tirer("Qui commence ?")), bouton("Qui paie ?", () => tirer("Qui paie ?")), bouton("Qui fait un gage ?", () => tirer("Qui fait un gage ?", true)),
      el("form", { class: "salon-rejoindre", onsubmit: ev => { ev.preventDefault(); const v = saisie.value.trim(); if (!v) return; garder(GAGES, [...lire(GAGES, []), v].slice(-60)); saisie.value = ""; mot.textContent = "Gage ajouté sur ce téléphone."; } }, saisie, el("button", { class: "btn" }, "Ajouter")));
  }
  function montrerTirage(s, v, par) {
    const l = s.joueurs, elu = l.find(j => j.id === v.id); if (!elu) return; const calme = matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.classList.contains("calme");
    const tete = el("div", { class: "so-elu" }), nom = el("b", {}), gage = el("p", {}), par_ = el("small", {}, `Tiré par ${par}`); feuille(String(v.q).slice(0, 40), tete, nom, gage, par_);
    const mettre = j => { tete.replaceChildren(Compte.avatar(j)); nom.textContent = j.pseudo; }; let k = calme || l.length < 2 ? 14 : 0;
    const tour = () => { if (!tete.isConnected) return; if (k >= 14) { mettre(elu); tete.classList.add("fini"); gage.textContent = String(v.g ?? "").slice(0, 120); Sons.commun("revele"); return; } mettre(l[k % l.length]); Sons.commun("tic"); k++; setTimeout(tour, 60 + k * k * 1.6); }; tour();
  }

  document.head.append(el("style", {}, `
.so-bilan{display:grid;gap:8px;margin-top:4px}.so-bilan:empty{display:none}.so-bilan ol{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:4px}
.so-bilan li{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 12px;border-radius:18px}.so-bilan .moi{background:#ffffff1a}.so-bilan i{width:1.2em;font-style:normal;font-weight:600;text-align:center}.so-bilan li b{flex:1;font-weight:600;overflow-wrap:anywhere}.so-bilan .rond{width:36px;height:36px;font-size:16px}
.so-bilan .btn:not(.fort){background:#ffffff1a}
.so-num{display:grid;place-items:center;flex:none;width:34px;height:34px;margin-left:auto;border-radius:50%;box-shadow:inset 0 0 0 2px #fff6;font-style:normal;font-weight:600}[aria-pressed=true]>.so-num{background:#fff;color:#111}
.so-aller{position:sticky;bottom:0;padding:16px 0 4px;background:linear-gradient(transparent,var(--carte) 14px)}
.so-image{display:block;justify-self:center;width:min(100%,46dvh);border-radius:22px}
.so-elu{display:grid;place-items:center;padding:26px 0 10px}.so-elu .rond{width:132px;height:132px;font-size:58px}.so-elu.fini .rond{animation:so-elu .5s cubic-bezier(.2,1.5,.4,1)}@keyframes so-elu{from{transform:scale(.7)}}
.so-elu+b{font-size:34px;line-height:1.1;font-weight:600;text-align:center;overflow-wrap:anywhere}.so-elu~p{color:#fff!important;font-size:18px}.so-elu~small{text-align:center;color:var(--doux)}
.salon-feuille .btn.fort{background:#fff}`));
  return { bilan, preparer, suivant, suite, tirage, montrerTirage, partager, image };
})();
