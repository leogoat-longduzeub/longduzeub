// Ce qui entoure une soirée : le score, la suite de jeux, le tirage au sort et l'image à partager. Chargé par salon.js quand il faut (Salon.soiree()).
//   Soiree.bilan(element, salon)      ajoute le score de la soirée sous l'expérience, à la fin d'une partie
//   Soiree.preparer(salon, jeux)      l'hôte choisit les jeux à enchaîner
//   Soiree.tirage(salon)              « qui commence », « qui fait un gage »… ; tout le monde voit le résultat
//   Soiree.donnerPrix(salon)          l'hôte termine la soirée : tous les téléphones montrent les prix, puis le podium (guetterPrix les attend)
//   Soiree.partager(salon)            l'image de fin, à envoyer au groupe
const Soiree = (() => {
  const { el, feuille, points, choisirJeu, RACINE, soirees } = Salon.outils, dossier = j => j.page.replace("/", ""), fiche = d => JEUX.find(j => j.page && dossier(j) === d);
  const lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch { return d; } }, garder = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, bouton = (texte, fn, classe = "") => el("button", { class: "btn " + classe, type: "button", onclick: fn }, texte);
  const rangs = s => { const l = s.joueurs.map(j => ({ j, p: points(j, s.code) })).filter(x => x.p).sort((a, b) => b.p - a.p); l.forEach((x, i) => x.r = i && l[i - 1].p === x.p ? l[i - 1].r : i + 1); return l; };

  /* ---------- Suite de jeux : gardée sur le téléphone de l'hôte ---------- */
  const SUITE = "longduzeub.suite", suite = s => { const v = lire(SUITE, null); return v?.c === s.code ? v.l.filter(fiche) : []; }, ranger = (s, l) => garder(SUITE, { c: s.code, l });
  async function suivant(s) { const l = suite(s), d = l.shift(); if (!d) return; await s.changerJeu(d); ranger(s, l); }
  const sousTitre = j => [(j.envie ?? "").split(" ").map(k => ENVIES[k]).filter(Boolean).join(", "), j.tv ? "avec une TV" : ""].filter(Boolean).join(", ");
  function preparer(s, jeux) {
    const choix = [], mot = el("p", { role: "status" }), aller = bouton("Commencer", async () => { aller.disabled = true; ranger(s, choix.slice(1)); try { await s.changerJeu(choix[0]); } catch (e) { aller.disabled = false; mot.textContent = Salon.phrase(e); } }, "fort");
    const ul = el("ul", { class: "salon-jeux" }, ...jeux.filter(x => !x.non).map(({ j, d }) => { const n = el("i", { class: "so-num" }), b = el("button", { type: "button", "aria-pressed": "false", onclick: () => { const i = choix.indexOf(d); if (i < 0) choix.push(d); else choix.splice(i, 1); voir(); } },
      el("span", { style: `background:${j.teinte}` }, el("img", { src: RACINE + (j.photo || j.image), alt: "", loading: "lazy" })), el("div", {}, el("b", {}, j.nom), el("small", {}, sousTitre(j))), n); b.voir = () => { const i = choix.indexOf(d); n.textContent = i < 0 ? "" : i + 1; b.setAttribute("aria-pressed", i >= 0); }; return el("li", {}, b); }));
    const voir = () => { for (const li of ul.children) li.firstChild.voir(); aller.disabled = !choix.length; mot.textContent = choix.length ? choix.map(d => fiche(d).nom).join(", puis ") + "." : "Touche les jeux dans l'ordre où vous voulez y jouer."; }; voir();
    // Une soirée toute faite : quatre jeux que le groupe peut lancer sans TV, d'envies différentes, d'abord ceux qu'on vous demande et ceux qu'on n'a pas encore vus. Se modifie ensuite.
    const surprise = bouton("Surprends-nous", () => {
      const libres = jeux.filter(x => !x.non && !x.j.tv && !/dehors/.test(x.j.envie) && x.d !== "mission-secrete").map(x => ({ ...x, n: Math.random() + (x.v ? 2 : 0) + (x.neuf ? .5 : 0) - (x.vu ? 3 : 0) })).sort((a, b) => b.n - a.n); choix.length = 0; let avant = "";
      while (choix.length < 4 && libres.length) { let i = libres.findIndex(x => x.j.envie.split(" ")[0] !== avant); if (i < 0) i = 0; const [x] = libres.splice(i, 1); choix.push(x.d); avant = x.j.envie.split(" ")[0]; }
      voir(); ul.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "center" }); Sons.jouer("niveau");
    });
    feuille("Enchaîner plusieurs jeux", mot, surprise, ul, el("div", { class: "so-aller" }, aller));
  }

  /* ---------- Fin de partie ---------- */
  function bilan(e, s) {
    const zone = el("div", { class: "so-bilan" }); e.append(zone);
    const album = el("div"); Salon.album().then(A => album.append(A.bouton(s))).catch(() => {});
    const voir = () => {
      const l = rangs(s), d = s.estHote ? suite(s)[0] : null; if (!l.length) return zone.replaceChildren();
      zone.replaceChildren(el("p", {}, "Score de la soirée"), el("ol", {}, ...l.slice(0, 5).map(x => el("li", { class: x.j.moi ? "moi" : "" }, el("i", {}, String(x.r)), Compte.avatar(x.j), el("b", {}, x.j.pseudo), el("span", {}, pl(x.p, "point"))))),
        s.essai ? null : d ? bouton("Jeu suivant : " + fiche(d).nom, ev => { ev.currentTarget.disabled = true; suivant(s).catch(() => voir()); }, "fort") : s.estHote ? bouton("Changer de jeu", () => choisirJeu(s)) : null, !s.essai && s.estHote && (soirees().at(-1)?.jeux.length ?? 0) > 1 && soirees().at(-1).c === s.code ? bouton("Finir la soirée, remise des prix", () => donnerPrix(s)) : null, bouton("Partager le résultat", ev => partager(s, ev.currentTarget)), album);
      for (const x of [...zone.childNodes]) if (x.nodeType === 3) x.remove();
    };
    guetterPrix(s); voir(); const stop = [s.ecouter("joueurs", () => { if (!e.isConnected && zone.vu) return stop.forEach(f => f?.()); zone.vu ||= e.isConnected; guetterPrix(s); voir(); }), s.ecouter("hote", voir)];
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
    const tete = el("div", { class: "so-elu" }), nom = el("b", {}), gage = el("p", {}), par_ = el("small", {}, `Tiré par ${par}`), preuve = el("div"); feuille(String(v.q).slice(0, 40), tete, nom, gage, par_, preuve);
    // Le gage entre dans l'album, et n'importe qui peut y ajouter la photo.
    const g = String(v.g ?? "").slice(0, 120); if (!s.essai && (g || v.q === "Qui paie ?")) Salon.album().then(A => { A.noter(s, { id: "g" + Number(v.t).toString(36), type: "gage", texte: g || "paie la tournée, le sort a parlé", par: elu.pseudo }); if (g) preuve.append(bouton("Photo du gage", () => A.ajouterPhotos(s, `${elu.pseudo} : ${g}`.slice(0, 90)))); }).catch(() => {});
    const mettre = j => { tete.replaceChildren(Compte.avatar(j)); nom.textContent = j.pseudo; }; let k = calme || l.length < 2 ? 14 : 0;
    const tour = () => { if (!tete.isConnected) return; if (k >= 14) { mettre(elu); tete.classList.add("fini"); gage.textContent = String(v.g ?? "").slice(0, 120); Sons.commun("revele"); return; } mettre(l[k % l.length]); Sons.commun("tic"); k++; setTimeout(tour, 60 + k * k * 1.6); }; tour();
  }

  /* ---------- Remise des prix ---------- */
  // L'hôte calcule les prix et les met dans sa fiche ; chaque téléphone les montre au même rythme, puis le podium de la soirée.
  let prixVus = 0;
  function donnerPrix(s) {
    const r = rangs(s), x = soirees().at(-1), jeux = x?.c === s.code ? x.jeux : [], l = [], pris = new Set(); if (!r.length) return;
    const donner = (id, titre, detail) => { if (id && !pris.has(id) && l.length < 3) { pris.add(id); l.push([id, titre, detail]); } }, qui = p => s.joueurs.find(j => j.pseudo === p)?.id, soir = j => j.style?._soir ?? {};
    let serie = { n: 0 }; for (const p of new Set(jeux.flatMap(j => j.g))) { let n = 0; for (const j of jeux) { n = j.g.includes(p) ? n + 1 : 0; if (n > serie.n) serie = { n, p }; } } if (serie.n > 1) donner(qui(serie.p), "En feu", `${serie.n} victoires à la suite`);
    const varie = [...new Set(jeux.flatMap(j => j.g))].map(p => ({ p, n: new Set(jeux.filter(j => j.g.includes(p)).map(j => j.nom)).size })).sort((a, b) => b.n - a.n)[0]; if (varie?.n > 1) donner(qui(varie.p), "Touche-à-tout", `Gagne à ${varie.n} jeux différents`);
    const poisse = r.filter(y => !soir(y.j).v && soir(y.j).p > 1).sort((a, b) => soir(b.j).p - soir(a.j).p)[0]; if (poisse) donner(poisse.j.id, "Moral d'acier", `${soir(poisse.j).p} parties, zéro victoire, toujours là`);
    const dernier = jeux.at(-1)?.g; if (dernier?.length === 1) donner(qui(dernier[0]), "Le mot de la fin", `Remporte la dernière partie, ${jeux.at(-1).nom}`);
    const minutes = x ? Math.max(1, Math.round((Date.now() - x.t) / 60000)) : 0;
    s.maFiche({ prix: { t: Math.round(s.maintenant()), l, n: jeux.length, m: minutes } }).then(() => guetterPrix(s)).catch(() => {});
  }
  function guetterPrix(s) {
    const v = s.joueurs.map(j => j.data?.prix).filter(p => p && Number(p.t) > Math.max(prixVus, s.maintenant() - 60000) && Array.isArray(p.l)).sort((a, b) => b.t - a.t)[0]; if (!v) return;
    prixVus = Number(v.t); ceremonie(s, v);
  }
  function ceremonie(s, v) {
    const calme = matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.classList.contains("calme"), scene = el("div", { class: "so-scene" }), d = el("dialog", { class: "so-prix", "aria-label": "Remise des prix" }, scene);
    const de = id => s.joueurs.find(j => j.id === id), r = rangs(s), tete = r.slice(0, 3); d.addEventListener("close", () => { clearTimeout(suite_); d.remove(); }); let suite_ = 0;
    const duree = Number(v.m) || 0, temps = duree >= 60 ? `${Math.floor(duree / 60)} h ${String(duree % 60).padStart(2, "0")}` : `${duree} minutes`;
    const etapes = [() => [el("h2", {}, "La remise des prix"), el("p", {}, `${pl(Number(v.n) || 0, "partie")}, ${temps} ensemble`)],
      ...v.l.slice(0, 3).filter(x => de(x[0])).map(x => () => [el("p", {}, String(x[1]).slice(0, 40)), Compte.avatar(de(x[0])), el("h2", {}, de(x[0]).pseudo), el("p", {}, String(x[2]).slice(0, 90))])];
    const podium = () => {
      const place = x => el("div", { class: "so-place p" + (tete.indexOf(x) + 1) }, Compte.avatar(x.j), el("b", {}, x.j.pseudo), el("span", {}, el("i", {}, String(x.r)), pl(x.p, "point")));
      scene.className = "so-scene fin"; scene.replaceChildren(el("h2", {}, tete.length > 1 && tete[1].r === 1 ? "Égalité au sommet" : `La soirée est à ${tete[0].j.pseudo}`), el("div", { class: "so-podium" }, ...[tete[1], tete[0], tete[2]].filter(Boolean).map(place)),
        el("div", { class: "so-boutons" }, bouton("Partager le résultat", ev => partager(s, ev.currentTarget), "fort"), bouton("Fermer", () => d.close())));
      if (!calme) confettis(d); setTimeout(() => Sons.commun("victoire"), calme ? 0 : 1500);
    };
    document.body.append(d); d.showModal(); let i = 0;
    (function tour() { if (!d.open) return; if (i === etapes.length) return podium(); scene.className = "so-scene"; void scene.offsetWidth; scene.classList.add("va"); scene.replaceChildren(...etapes[i]()); Sons.commun(i ? "revele" : "suspense"); i++; suite_ = setTimeout(tour, i === 1 ? 2600 : 3600); })();
    scene.onclick = e => { if (e.target.closest("button") || i > etapes.length - 1 && scene.classList.contains("fin")) return; clearTimeout(suite_); if (i >= etapes.length) podium(); };
  }
  function confettis(d) {
    const c = el("canvas", { class: "so-conf", "aria-hidden": "true" }), g = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight, t0 = performance.now() + 1500; let avant = t0; d.append(c);
    const l = Array.from({ length: 110 }, (_, i) => ({ x: W * Math.random(), y: -20 - Math.random() * H * .5, v: 160 + Math.random() * 200, a: Math.random() * 6, w: 2 + Math.random() * 6, t: 6 + Math.random() * 7, c: ["#fff", "#f2c14e", "#e4572e", "#4e9bf2", "#4fb477"][i % 5] }));
    (function pas(n) { const dt = Math.max(0, Math.min(.05, (n - avant) / 1000)); avant = n; g.clearRect(0, 0, W, H); if (n > t0) for (const p of l) { p.y += p.v * dt; p.x += Math.sin(p.a) * 30 * dt; p.a += p.w * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a * .4); g.scale(1, Math.cos(p.a)); g.fillStyle = p.c; g.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66); g.restore(); } if (n < t0 + 6500 && c.isConnected) requestAnimationFrame(pas); else c.remove(); })(performance.now());
  }

  document.head.append(el("style", {}, `
.so-prix{width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:0;border:0;background:#0b0b0d;color:#fff;overflow:hidden;outline:0}.so-prix::backdrop{background:#0b0b0d}
.so-prix::before,.so-prix::after{content:"";position:absolute;left:50%;top:-12%;width:90vmax;height:130%;margin-left:-45vmax;background:linear-gradient(#fff3,#fff0 78%);clip-path:polygon(49% 0,51% 0,66% 100%,34% 100%);transform-origin:50% 0;animation:so-faisceau 5s ease-in-out infinite alternate}.so-prix::after{animation-direction:alternate-reverse}
@keyframes so-faisceau{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
.so-scene{position:relative;z-index:1;display:grid;align-content:center;justify-items:center;gap:14px;height:100%;padding:calc(24px + env(safe-area-inset-top,0px)) 24px calc(24px + env(safe-area-inset-bottom,0px));text-align:center}
.so-scene h2{margin:0;font-size:clamp(36px,11vw,60px);line-height:1;font-weight:600;letter-spacing:-.035em;overflow-wrap:anywhere;text-wrap:balance}.so-scene p{margin:0;font-size:20px;line-height:1.35;color:#fffd;text-wrap:balance}.so-scene>.rond{width:168px;height:168px;font-size:72px;margin:6px 0}
.so-scene.va>*{animation:so-monte .7s both cubic-bezier(.16,1,.3,1)}.so-scene.va>:nth-child(2){animation-delay:.18s}.so-scene.va>:nth-child(3){animation-delay:.5s}.so-scene.va>:nth-child(4){animation-delay:.75s}.so-scene.va>.rond{animation-name:so-tombe}
@keyframes so-monte{from{opacity:0;transform:translateY(28px)}}@keyframes so-tombe{0%{opacity:0;transform:scale(2.2)}60%{opacity:1;transform:scale(.95)}}
.so-podium{display:flex;align-items:flex-end;justify-content:center;gap:8px;width:100%;max-width:460px;margin:22px 0 10px}.so-place{flex:1 1 0;min-width:0;display:grid;justify-items:center;gap:8px;animation:so-monte .7s both cubic-bezier(.16,1,.3,1)}.so-place .rond{width:72px;height:72px;font-size:30px}.so-place.p1 .rond{width:96px;height:96px;font-size:42px}
.so-place b{max-width:100%;font-size:17px;font-weight:600;line-height:1.15;overflow:hidden;text-overflow:ellipsis}.so-place>span:last-child{display:grid;align-content:start;gap:4px;width:100%;padding-top:14px;border-radius:18px 18px 0 0;background:#26262f;font-size:15px;transform-origin:50% 100%;animation:so-pousse .7s both cubic-bezier(.2,1.1,.35,1)}.so-place i{font-style:normal;font-size:38px;line-height:1;font-weight:700}
.so-place.p1>span:last-child{height:168px;background:#fff;color:#111}.so-place.p2>span:last-child{height:122px}.so-place.p3>span:last-child{height:92px}.so-place.p3,.so-place.p3>span:last-child{animation-delay:.1s}.so-place.p2,.so-place.p2>span:last-child{animation-delay:.7s}.so-place.p1,.so-place.p1>span:last-child{animation-delay:1.4s}@keyframes so-pousse{from{transform:scaleY(0)}}
.so-boutons{display:grid;gap:10px;width:100%;max-width:460px}.so-boutons .btn:not(.fort){background:#26262f}.so-boutons .fort{background:#fff;color:#111}.so-conf{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.calme .so-prix *,.calme .so-prix::before,.calme .so-prix::after{animation:none!important}@media(prefers-reduced-motion:reduce){.so-prix *,.so-prix::before,.so-prix::after{animation:none!important}}
.so-bilan{display:grid;gap:8px;margin-top:4px}.so-bilan:empty{display:none}.so-bilan ol{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:4px}
.so-bilan li{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 12px;border-radius:18px}.so-bilan .moi{background:#ffffff1a}.so-bilan i{width:1.2em;font-style:normal;font-weight:600;text-align:center}.so-bilan li b{flex:1;font-weight:600;overflow-wrap:anywhere}.so-bilan .rond{width:36px;height:36px;font-size:16px}
.so-bilan .btn:not(.fort){background:#ffffff1a}
.so-num{display:grid;place-items:center;flex:none;width:34px;height:34px;margin-left:auto;border-radius:50%;box-shadow:inset 0 0 0 2px #fff6;font-style:normal;font-weight:600}[aria-pressed=true]>.so-num{background:#fff;color:#111}
.so-aller{position:sticky;bottom:0;padding:16px 0 4px;background:linear-gradient(transparent,var(--carte) 14px)}
.so-image{display:block;justify-self:center;width:min(100%,46dvh);border-radius:22px}
.so-elu{display:grid;place-items:center;padding:26px 0 10px}.so-elu .rond{width:132px;height:132px;font-size:58px}.so-elu.fini .rond{animation:so-elu .5s cubic-bezier(.2,1.5,.4,1)}@keyframes so-elu{from{transform:scale(.7)}}
.so-elu+b{font-size:34px;line-height:1.1;font-weight:600;text-align:center;overflow-wrap:anywhere}.so-elu~p{color:#fff!important;font-size:18px}.so-elu~small{text-align:center;color:var(--doux)}
.salon-feuille .btn.fort{background:#fff}`));
  return { bilan, preparer, donnerPrix, guetterPrix, suivant, suite, tirage, montrerTirage, partager, image };
})();
