// Les mini-jeux, côté téléphone. Chacun mesure le temps ici même : le réseau ne désavantage personne.
//   const arret = Petits.jouer(zone, { jeu, d, debut, direct({p,x,f}), finir({score,x}) })
// debut = instant du départ dans l'échelle de performance.now(). finir n'est appelé qu'une fois.
const Petits = (() => {
  function el(nom, attrs = {}, ...enfants) { const e = document.createElement(nom); for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v); e.append(...enfants.flat().filter(x => x != null && x !== false)); return e; }
  const image = (contenu, classe) => { const s = el("span", { class: classe }); s.innerHTML = Dessins.svg(contenu); return s; };
  // Le doigt compte dès qu'il touche, pas quand il se lève. Le clavier marche aussi (ordinateur).
  function toucher(e, fn) { e.addEventListener("pointerdown", ev => { ev.preventDefault(); fn(ev.timeStamp || performance.now(), ev); }); e.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && !ev.repeat) { ev.preventDefault(); fn(ev.timeStamp || performance.now(), ev); } }); return e; }
  const rate = e => { e.classList.remove("faux"); void e.offsetWidth; e.classList.add("faux"); };
  const COULEURS = ["Rouge", "Bleu", "Vert", "Jaune"];
  const quatre = fn => el("div", { class: "quatre" }, COULEURS.map((nom, i) => toucher(el("button", { type: "button", class: "pad", "data-i": i, "aria-label": nom }, image(Dessins.forme(i))), (t, ev) => fn(i, t, ev.currentTarget))));

  /* Le téléphone qu'on bouge. L'iPhone demande l'accord pendant un appui, une seule fois. */
  const Mouvement = {
    etat: "", elan: 0, penche: null,
    demander() {
      if (this.promesse) return this.promesse; const M = window.DeviceMotionEvent, O = window.DeviceOrientationEvent; if (!M || !O) return Promise.resolve(false);
      const accord = M.requestPermission ? Promise.all([M.requestPermission(), O.requestPermission?.()]).then(l => l[0] === "granted") : Promise.resolve(true);
      return this.promesse = accord.then(oui => { if (!oui) return false; addEventListener("devicemotion", e => this.secousse(e)); addEventListener("deviceorientation", e => { if (e.beta != null) this.penche = { x: e.gamma, y: e.beta }; });
        return new Promise(ok => { let n = 0; const h = setInterval(() => { if (this.penche && this.vu || ++n > 20) { clearInterval(h); ok(!!this.penche && !!this.vu); } }, 60); }); }).catch(() => { this.promesse = null; return false; });
    },
    secousse(e) { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; this.vu = true; this.surSecousse?.(Math.abs(Math.hypot(a.x, a.y, a.z) - 9.8)); }
  };
  // Une suite de réponses rapides : combien de justes, et une seconde de plus par erreur.
  function serie(c, total) { let k = 0, puni = 0; c.auPlusTard = () => ({ score: (total - k) * 1e5 + puni, x: k }); return { get k() { return k; }, faute() { puni += 1000; }, juste(t) { k++; c.direct({ p: k / total }); if (k === total) c.finir({ score: Math.round(t - c.debut) + puni, x: k }); return k < total; } }; }

  const JEUX = {
    taupe(z, c) {
      const l = c.d.cases, r = serie(c, l.length), mot = el("p", { class: "ordre" }), tete = image(Dessins.bete(0), "cochon"), grille = el("div", { class: "nombres" }, l.length && Array.from({ length: 16 }, (_, i) => toucher(el("button", { type: "button", "aria-label": `Case ${i + 1}` }), (t, ev) => { if (c.fini) return; if (i !== l[r.k]) return rate(ev.currentTarget); if (r.juste(t)) poser(); })));
      const poser = () => { mot.textContent = `Encore ${l.length - r.k}`; grille.children[l[r.k]].append(tete); }; poser(); z.append(mot, grille); return () => {};
    },
    calcul(z, c) {
      const l = c.d.sommes, r = serie(c, l.length), mot = el("p", { class: "ordre" }), somme = el("div", { class: "encre" }), choix = el("div", { class: "reponses" });
      const poser = () => { const s = l[r.k]; mot.textContent = `${r.k + 1} sur ${l.length}`; somme.textContent = s.t; choix.replaceChildren(...s.choix.map(n => toucher(el("button", { type: "button" }, String(n)), (t, ev) => { if (c.fini) return; if (n !== s.bon) { r.faute(); ev.currentTarget.disabled = true; mot.textContent = "Raté, +1 seconde"; return rate(somme); } if (r.juste(t)) poser(); }))); };
      poser(); z.append(mot, somme, choix); return () => {};
    },
    fleches(z, c) {
      const l = c.d.fleches, r = serie(c, l.length), mot = el("p", { class: "ordre" }), zone = el("div", { class: "glisse", tabindex: "0", role: "application", "aria-label": "Glisse ton doigt" }); let depart = null;
      const poser = () => { const f = l[r.k]; mot.textContent = f.x ? "Barrée : à l'opposé !" : "Dans le sens de la flèche"; zone.innerHTML = Dessins.svg(Dessins.fleche(f.s, f.x)); };
      const geste = (s, t) => { if (c.fini) return; const f = l[r.k]; if (s !== (f.x ? (f.s + 2) % 4 : f.s)) { r.faute(); mot.textContent = "Raté, +1 seconde"; return rate(zone); } if (r.juste(t)) poser(); };
      zone.onpointerdown = ev => { ev.preventDefault(); depart = [ev.clientX, ev.clientY]; try { zone.setPointerCapture(ev.pointerId); } catch {} };
      zone.onpointermove = ev => { if (!depart) return; const x = ev.clientX - depart[0], y = ev.clientY - depart[1]; if (Math.hypot(x, y) < 38) return; depart = null; geste(Math.abs(x) > Math.abs(y) ? x > 0 ? 0 : 2 : y > 0 ? 1 : 3, ev.timeStamp); };
      zone.onpointerup = zone.onpointercancel = () => { depart = null; };
      const touche = ev => { if (!z.isConnected) return removeEventListener("keydown", touche); const s = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].indexOf(ev.key); if (s >= 0 && !ev.repeat) { ev.preventDefault(); geste(s, ev.timeStamp); } }; addEventListener("keydown", touche);
      poser(); z.append(mot, zone); return () => {};
    },
    cible(z, c) {
      const l = c.d.tours, mot = el("p", { class: "ordre" }), trait = el("i"), piste = el("div", { class: "va-et-vient" }, el("b"), trait); let k = 0, total = 0, depuis = c.debut, arret = 0;
      const ou = t => { const q = (t % l[k]) / l[k]; return (1 - Math.cos(q * 2 * Math.PI)) / 2; };
      const dire = () => { mot.textContent = `Essai ${k + 1} sur ${l.length}`; };
      const stop = toucher(el("button", { type: "button", class: "plaque champignon" }, el("span", {}, "Stop")), t => { if (c.fini || arret || t < depuis) return; const x = ou(t - depuis), e = Math.round(Math.abs(x - .5) * 200) / 10; total += e; trait.style.left = x * 100 + "%"; mot.textContent = e < .4 ? "Pile au milieu !" : `${String(e).replace(".", ",")} cm d'écart`; k++; c.direct({ p: k / l.length }); if (k === l.length) c.finir({ score: Math.round(total * 10) / 10, x: k }); else arret = performance.now() + 900; });
      dire(); z.append(mot, piste, stop); c.auPlusTard = () => ({ score: (l.length - k) * 1e5 + total, x: k });
      return () => { if (c.fini) return; const h = performance.now(); if (arret) { if (h < arret) return; arret = 0; depuis = h; dire(); } trait.style.left = ou(Math.max(0, h - depuis)) * 100 + "%"; };
    },
    secouer(z, c) {
      let n = 0, dit = 0, haut = false, dernier = 0; const nombre = el("b", {}, "0"), rond = el("div", { class: "plaque champignon" }, nombre, el("span", {}, "Secoue !"));
      Mouvement.surSecousse = f => { const h = performance.now(); if (c.fini || h < c.debut) return; if (!haut && f > 9 && h - dernier > 85) { haut = true; dernier = h; n++; nombre.textContent = n; rond.classList.toggle("bas2", n % 2); } else if (haut && f < 5) haut = false; };
      z.append(rond); return t => { if (n !== dit) { dit = n; c.direct({ p: n }); } if (t >= c.d.temps) { Mouvement.surSecousse = null; c.finir({ score: -n, x: n }); } };
    },
    equilibre(z, c) {
      const bille = el("i"), plateau = el("div", { class: "plateau" }, el("b"), bille), mot = el("p", { class: "ordre" }, "Garde la bille au milieu"); let zero = null, x = 0, y = 0, vx = 0, vy = 0, avant = 0, somme = 0, nb = 0, dit = 0; z.append(mot, plateau);
      return t => {
        if (c.fini || t < 0) return; const dt = Math.min(.05, avant ? (t - avant) / 1000 : 0), p = Mouvement.penche ?? { x: 0, y: 0 }; avant = t; zero ??= { ...p };
        // Un petit vent, le même pour tous, tourne et forcit jusqu'à la fin.
        const a = c.d.vent[Math.min(c.d.vent.length - 1, Math.floor(t / 2000))] * Math.PI / 180, f = .25 + t / c.d.temps * .6, borne = v => Math.max(-1, Math.min(1, v / 22));
        vx += (borne(p.x - zero.x) * 3.4 + Math.cos(a) * f) * dt; vy += (borne(p.y - zero.y) * 3.4 + Math.sin(a) * f) * dt; vx *= 1 - .5 * dt; vy *= 1 - .5 * dt; x += vx * dt; y += vy * dt; const d = Math.hypot(x, y); somme += d; nb++;
        bille.style.transform = `translate(${x * 50 / .16}%,${y * 50 / .16}%)`; if (t - dit > 250) { dit = t; c.direct({ p: Math.min(1, t / c.d.temps) }); }
        if (d > 1) { bille.classList.add("tombe"); mot.textContent = "Tombée !"; c.finir({ score: 1e5 - Math.round(t), x: Math.round(t) }); } else if (t >= c.d.temps) c.finir({ score: Math.round(somme / nb * 1000), x: c.d.temps });
      };
    },
    feu(z, c) {
      const plaque = toucher(el("button", { type: "button", class: "plaque" }, "Attends…"), t => { const r = t - c.debut - c.d.vert; if (!vu || r < 60) { plaque.className = "plaque rate"; plaque.textContent = "Trop tôt !"; c.finir({ score: Moteur.RATE, x: 0 }); } else { plaque.textContent = Moteur.secondes(t - vu, 3); c.finir({ score: Math.round(t - vu), x: 0 }); } });
      let vu = 0; z.append(plaque);
      return t => { if (c.fini) return; if (t >= c.d.vert) { if (!vu) { vu = performance.now(); plaque.className = "plaque vert"; plaque.textContent = "Maintenant !"; } return; } const l = c.d.leurres.find(l => t >= l.t && t < l.t + 700); plaque.className = "plaque " + (l?.c ?? ""); plaque.textContent = l ? "Pas encore…" : "Attends…"; };
    },
    martele(z, c) {
      let n = 0, dit = 0; const nombre = el("b", {}, "0"), gros = toucher(el("button", { type: "button", class: "plaque champignon" }, nombre, el("span", {}, "Tape !")), () => { if (c.fini) return; n++; nombre.textContent = n; gros.classList.toggle("bas2", n % 2); });
      z.append(gros); return t => { if (n !== dit) { dit = n; c.direct({ p: n }); } if (t >= c.d.temps) c.finir({ score: -n, x: n }); };
    },
    suite(z, c) {
      let k = 0; const vue = Infos.vue("suite", c.d), mot = el("p", { class: "ordre" }, "Regarde la TV et retiens la suite"), points = el("div", { class: "points" }, c.d.suite.map(() => el("i")));
      const pads = quatre((i, t, b) => { if (c.fini || t - c.debut < vue) return; const juste = i === c.d.suite[k]; b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); if (juste) { points.children[k].className = "ok"; k++; } else { points.children[k].className = "non"; rate(z); }
        if (!juste || k === c.d.suite.length) c.finir({ score: (c.d.suite.length - k) * 1e5 + Math.round(t - c.debut - vue), x: k }); });
      pads.classList.add("dort"); z.append(mot, points, pads);
      return t => { if (t >= vue && pads.classList.contains("dort")) { pads.classList.remove("dort"); mot.textContent = "À toi ! Refais la suite"; } };
    },
    troupeau(z, c) {
      let n = ""; const vue = c.d.voir, mot = el("p", { class: "ordre" }), ecran = el("output", { class: "ecran" }, "?"), bon = image(Dessins.bete(c.d.cible), "betail");
      const maj = () => { ecran.textContent = n || "?"; ok.disabled = !n; };
      const ok = toucher(el("button", { type: "button", class: "btn fort", disabled: true }, "Valider"), t => { if (!n || c.fini) return; c.finir({ score: Math.abs(+n - c.d.combien) * 1e5 + Math.round(t - c.debut - vue), x: +n }); });
      const clavier = el("div", { class: "clavier dort" }, [1, 2, 3, 4, 5, 6, 7, 8, 9, "Effacer", 0].map(k => toucher(el("button", { type: "button", class: "touche" + (k === "Effacer" ? " petite" : "") }, String(k)), () => { if (c.fini) return; n = k === "Effacer" ? n.slice(0, -1) : n.length < 2 ? String(+(n + k)) : n; maj(); })), ok);
      mot.textContent = `Compte les ${Infos.BETES[c.d.cible]} sur la TV`; z.append(bon, mot, ecran, clavier);
      return t => { if (t >= vue && clavier.classList.contains("dort")) { clavier.classList.remove("dort"); mot.textContent = `Combien de ${Infos.BETES[c.d.cible]} ?`; } };
    },
    chrono(z, c) {
      const temps = el("b", {}, "0,0"), stop = toucher(el("button", { type: "button", class: "plaque champignon" }, temps, el("span", {}, "Stop")), t => { if (c.fini || t - c.debut < c.d.visible) return; const x = Math.round(t - c.debut); temps.textContent = Moteur.secondes(x); c.finir({ score: Math.abs(x - c.d.cible), x }); });
      z.append(el("p", { class: "ordre" }, `Arrête-toi à ${c.d.cible / 1000} secondes`), stop);
      return t => { if (!c.fini) { const v = t < c.d.visible ? (Math.max(0, t) / 1000).toFixed(1).replace(".", ",") : "?"; if (temps.textContent !== v) temps.textContent = v; } };
    },
    couleurs(z, c) {
      let k = 0, puni = 0; const mot = el("div", { class: "encre" }), compte = el("p", { class: "ordre" });
      // Pour qui distingue mal les couleurs : la forme de la couleur s'affiche à côté du mot.
      let formes = false; try { formes = localStorage.getItem("longduzeub.rafale.formes") === "1"; } catch {}
      const aide = el("button", { type: "button", class: "btn lien", "aria-pressed": String(formes), onclick() { formes = !formes; try { localStorage.setItem("longduzeub.rafale.formes", formes ? "1" : ""); } catch {} aide.textContent = formes ? "Cacher les formes" : "Je distingue mal les couleurs"; if (!c.fini) montrer(); } }, formes ? "Cacher les formes" : "Je distingue mal les couleurs");
      const montrer = () => { const m = c.d.mots[k]; mot.replaceChildren(Dessins.MOTS[m.mot], ...(formes ? [image(Dessins.forme(m.encre, "n"), "indice")] : [])); mot.style.color = Dessins.ENCRES[m.encre]; compte.textContent = `Touche la couleur de l'encre, ${k + 1} sur ${c.d.mots.length}`; };
      const pads = quatre((i, t, b) => { if (c.fini) return; if (i !== c.d.mots[k].encre) { puni += 1000; rate(mot); compte.textContent = "Raté, +1 seconde"; return; } b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); k++; c.direct({ p: k / c.d.mots.length }); if (k === c.d.mots.length) c.finir({ score: Math.round(t - c.debut) + puni, x: k }); else montrer(); });
      montrer(); z.append(compte, mot, pads, aide); c.auPlusTard = () => ({ score: (c.d.mots.length - k) * 1e5 + puni, x: k }); return () => {};
    },
    intrus(z, c) {
      let k = -1, bons = 0, somme = 0, touche = false; const mot = el("p", { class: "ordre" }), grille = el("div", { class: "cases" });
      for (let i = 0; i < 16; i++) { if (i % 4 === 0) grille.append(el("em", {}, String(i / 4 + 1))); grille.append(toucher(el("button", { type: "button", "aria-label": `Ligne ${(i >> 2) + 1}, case ${i % 4 + 1}` }), (t, ev) => { if (touche || c.fini || k < 0) return; touche = true; const juste = c.d.grilles[k].ou === i; ev.currentTarget.className = juste ? "ok" : "non"; if (juste) { bons++; somme += t - c.debut - k * c.d.pas; mot.textContent = "Trouvé !"; } else { rate(grille); mot.textContent = "Raté !"; } if (k === c.d.grilles.length - 1) fin(); })); }
      const fin = () => c.finir({ score: (c.d.grilles.length - bons) * 1e5 + Math.round(somme), x: bons });
      z.append(mot, grille); c.auPlusTard = () => ({ score: (c.d.grilles.length - bons) * 1e5 + Math.round(somme), x: bons });
      return t => { const n = Math.min(c.d.grilles.length - 1, Math.max(0, Math.floor(t / c.d.pas))); if (n !== k && !c.fini) { k = n; touche = false; mot.textContent = `Grille ${k + 1} sur ${c.d.grilles.length} : où est l'intrus ?`; grille.querySelectorAll("button").forEach(b => b.className = ""); } };
    },
    ordre(z, c) {
      let k = 1; const mot = el("p", { class: "ordre" }, "Touche le 1");
      const grille = el("div", { class: "nombres" }, c.d.cases.map((n, i) => toucher(el("button", { type: "button", "data-n": n }, String(n)), (t, ev) => { if (c.fini || n < k) return; if (n !== k) return rate(ev.currentTarget); ev.currentTarget.className = "ok"; k++; c.direct({ p: (k - 1) / 16 }); if (k > 16) c.finir({ score: Math.round(t - c.debut), x: 16 }); else mot.textContent = `Touche le ${k}`; })));
      z.append(mot, grille); c.auPlusTard = () => ({ score: (17 - k) * 1e5, x: k - 1 }); return () => {};
    },
    vide(z, c) {
      const auto = image(Dessins.voiture(c.teinte ?? "#ff5d6c"), "auto"), route = el("div", { class: "route" }, auto), mot = el("p", { class: "ordre" }, "Freine juste avant le ravin");
      const frein = toucher(el("button", { type: "button", class: "plaque champignon" }, el("span", {}, "Freiner")), t => { if (c.fini) return; const x = Infos.ou(c.d, t - c.debut); if (x > 1 || t < c.debut) return; placer(x); const m = Math.round((1 - x) * 1000) / 10; mot.textContent = `À ${String(m).replace(".", ",")} m du vide`; c.direct({ x: Math.round(x * 1000) / 1000 }); c.finir({ score: m, x: 0 }); });
      const placer = x => { auto.style.transform = `translateX(${x * (route.clientWidth - auto.clientWidth)}px)`; }; z.append(mot, route, frein);
      return t => { if (c.fini) return; const x = Infos.ou(c.d, t); if (x <= 1) return placer(x); mot.textContent = "Dans le ravin !"; auto.classList.add("tombe"); c.finir({ score: Moteur.RATE, x: 0 }); };
    },
  };

  function jouer(zone, o) {
    const c = { ...o, fini: false }, fin = Moteur.JEUX[o.jeu].duree(o.d); let vif = true;
    c.direct = o.direct ?? (() => {});
    c.finir = r => { if (c.fini) return; c.fini = true; zone.classList.add("fini"); c.direct({ f: 1 }); o.finir(r); };
    zone.className = "petit"; zone.replaceChildren(); const suivre = JEUX[o.jeu](zone, c);
    // Le temps qui reste, sauf quand il trahirait la réponse. Rouge et clignotant les trois dernières secondes.
    const barre = ["feu", "chrono", "vide"].includes(o.jeu) ? null : el("div", { class: "reste" }, el("i")); if (barre) zone.append(barre);
    const boucle = () => { if (!vif || !zone.isConnected) return; const t = performance.now() - o.debut; suivre(t); if (barre) { barre.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, 1 - t / fin))})`; barre.classList.toggle("vite", fin - t < 3000 && !c.fini); } if (!c.fini && t >= fin) c.finir(c.auPlusTard?.() ?? { score: Moteur.ABSENT, x: 0 }); requestAnimationFrame(boucle); };
    boucle(); return () => { vif = false; Mouvement.surSecousse = null; };
  }
  return { jouer, el, image, Mouvement };
})();
