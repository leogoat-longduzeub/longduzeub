// Les neuf mini-jeux, côté téléphone. Chacun mesure le temps ici même : le réseau ne désavantage personne.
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

  const JEUX = {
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
      const montrer = () => { const m = c.d.mots[k]; mot.textContent = Dessins.MOTS[m.mot]; mot.style.color = Dessins.ENCRES[m.encre]; compte.textContent = `Touche la couleur de l'encre, ${k + 1} sur ${c.d.mots.length}`; };
      const pads = quatre((i, t, b) => { if (c.fini) return; if (i !== c.d.mots[k].encre) { puni += 1000; rate(mot); compte.textContent = "Raté, +1 seconde"; return; } b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); k++; c.direct({ p: k / c.d.mots.length }); if (k === c.d.mots.length) c.finir({ score: Math.round(t - c.debut) + puni, x: k }); else montrer(); });
      montrer(); z.append(compte, mot, pads); c.auPlusTard = () => ({ score: (c.d.mots.length - k) * 1e5 + puni, x: k }); return () => {};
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
    const boucle = () => { if (!vif || !zone.isConnected) return; const t = performance.now() - o.debut; suivre(t); if (!c.fini && t >= fin) c.finir(c.auPlusTard?.() ?? { score: Moteur.ABSENT, x: 0 }); requestAnimationFrame(boucle); };
    boucle(); return () => { vif = false; };
  }
  return { jouer, el, image };
})();
