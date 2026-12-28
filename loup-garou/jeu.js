// Écrans du loup-garou. Le jeu lui-même est dans moteur.js, l'arbitrage dans arbitre.js.
(() => {
  const app = document.getElementById("app"), couche = document.getElementById("feuilles"), JEU = "Loup-garou", MIN = 4, HUMAINS = 2, MAX = 18, ESSAI = new URLSearchParams(location.search).get("essai") === "1";
  const el = (nom, a = {}, ...enfants) => { const e = document.createElement(nom); for (const [k, v] of Object.entries(a ?? {})) k === "html" ? e.innerHTML = v : k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v); e.append(...enfants.flat().filter(x => x != null && x !== false)); return e; };
  const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
  const memo = { lire(k, d) { try { return JSON.parse(localStorage.getItem("longduzeub.loup." + k)) ?? d; } catch { return d; } }, ecrire(k, v) { try { localStorage.setItem("longduzeub.loup." + k, JSON.stringify(v)); } catch {} } };
  const FLECHE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>';
  const MENU = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></svg>';
  const ICONES = {
    capitaine: '<svg viewBox="0 0 24 24" aria-label="Capitaine"><path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5Z" fill="#ffd35c"/><path d="M5 19h14v2H5Z" fill="#e59a12"/></svg>',
    coeur: '<svg viewBox="0 0 24 24" aria-label="Amoureux"><path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3-2 7-10 13Z" fill="#ff4d76"/></svg>',
    corbeau: '<svg viewBox="0 0 24 24" aria-label="Désigné par le corbeau"><path d="M2 11l6-3c1-4 6-5 9-2s3 6 5 13l-5-3c-5 2-9-1-9-5Z" fill="#0f1020" stroke="#fff" stroke-width="1.200"/><circle cx="11" cy="8.500" r="1.200" fill="#ff4a3d"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-label="Envoûté"><path d="M9 18V5l11-2v12" fill="none" stroke="#ffe27a" stroke-width="2.200"/><ellipse cx="6.500" cy="18" rx="3" ry="2.400" fill="#ffe27a"/><ellipse cx="17.500" cy="15" rx="3" ry="2.400" fill="#ffe27a"/></svg>',
    muet: '<svg viewBox="0 0 24 24" aria-label="Ne vote pas"><circle cx="12" cy="12" r="10" fill="#e8404f"/><path d="M6 12h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
    crane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a9 9 0 0 0-5 16.500V21h10v-2.500A9 9 0 0 0 12 2Z" fill="#fff"/><circle cx="8.500" cy="11" r="2.400" fill="#1b1b30"/><circle cx="15.500" cy="11" r="2.400" fill="#1b1b30"/><path d="M12 14l-1.500 2.500h3Z" fill="#1b1b30"/></svg>',
    oeil: '<svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M8 18Q32 44 56 18M64 18Q88 44 112 18M14 30l-5 9M32 37v11M50 30l5 9M70 30l-5 9M88 37v11M106 30l5 9"/></svg>',
  };

  // ---------- Cartes
  const dosDe = j => { let s = null; try { s = typeof Passe !== "undefined" ? Passe.skin("loup-garou", j) : null; } catch {} return s?.image ? el("div", { class: "face dos" }, el("img", { src: s.image, alt: "" })) : el("div", { class: "face dos", html: Dessins.dos() }); };
  function carte(role, { visible = true, joueur, camp } = {}) {
    const R = ROLES[role];
    return el("div", { class: "carte3d" + (visible ? " visible" : "") }, el("div", { class: "tourne" }, dosDe(joueur),
      el("div", { class: "face avant camp-" + (camp ?? R.camp) }, el("div", { class: "image", html: Dessins.role(role) }), el("div", { class: "nom" }, el("b", {}, R.nom), el("small", {}, CAMPS[camp ?? R.camp])))));
  }
  const vignette = role => el("span", { class: "vignette", html: Dessins.role(role) });

  function feuille(titre, contenu, { fermer = true } = {}) {
    const f = el("div", { class: "feuille", role: "dialog", "aria-modal": "true", "aria-label": titre }), sortir = () => f.remove();
    f.onclick = e => { if (e.target === f && fermer) sortir(); };
    f.append(el("div", { class: "panneau" }, el("header", {}, el("h2", {}, titre), fermer && el("button", { type: "button", class: "croix", "aria-label": "Fermer", onclick: sortir, html: '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>' })), ...[contenu].flat()));
    couche.append(f); f.sortir = sortir; return f;
  }

  const FAMILLES = { village: "Le village", loups: "Les loups", seul: "Les solitaires" };
  const parCamp = (roles, ligne) => Object.keys(FAMILLES).flatMap(c => { const l = roles.filter(k => ROLES[k].camp === c); return l.length ? [el("li", { class: "famille" }, FAMILLES[c]), ...l.map(ligne)] : []; });

  // ---------- Encyclopédie
  function lesCartes(roles = Object.keys(ROLES)) {
    const compte = {}; roles.forEach(r => compte[r] = (compte[r] ?? 0) + 1);
    const partie = roles.length !== Object.keys(ROLES).length || roles.some((r, i) => compte[r] > 1);
    feuille(partie ? "Les rôles de la partie" : "Les cartes", el("ul", { class: "catalogue" }, parCamp(Object.keys(ROLES).filter(r => compte[r]), r => el("li", {}, vignette(r), el("div", {}, el("b", {}, ROLES[r].nom + (compte[r] > 1 ? ` ×${compte[r]}` : "")), el("small", { class: "camp-" + ROLES[r].camp }, CAMPS[ROLES[r].camp]), el("p", {}, ROLES[r].texte, !partie && DES[r] ? ` Dès ${DES[r]} joueurs.` : ""))))));
  }
  function regles() {
    feuille("Comment jouer", el("div", { class: "texte" },
      Aides.regles([{ image: "../commun/objets/loup-garou.png", texte: "Chacun reçoit une carte secrète. Des loups se cachent parmi les villageois." }, { image: "cartes/loup.jpg", texte: "La nuit, tout le monde ferme les yeux. Les loups choisissent une victime." }, { image: "cartes/voyante.jpg", texte: "Certains villageois ont un pouvoir : la voyante découvre une carte chaque nuit." }, { image: "cartes/villageois.jpg", texte: "Le jour, on débat, puis on vote pour condamner un suspect." }]),
      el("p", {}, "Des loups-garous se cachent dans le village. La nuit, ils dévorent quelqu'un. Le jour, tout le monde débat et vote pour condamner un suspect."),
      el("p", {}, "Le village gagne quand tous les loups sont morts. Les loups gagnent quand ils sont aussi nombreux que les autres."),
      el("h3", {}, "Un téléphone chacun"), el("p", {}, `Ton téléphone est ta carte. Dans la même pièce, seul le téléphone de l'hôte parle : posez-le au milieu. Avec une TV, ouvrez ${Salon.adresseTV} dessus et entrez le code de la partie : elle montre le village et la narratrice y parle. À distance, chaque téléphone raconte l'histoire et vous pouvez vous écrire ; un appel de groupe à côté, c'est encore mieux.`),
      el("h3", {}, "Un seul téléphone"), el("p", {}, "Chacun regarde sa carte à tour de rôle, puis le téléphone reste au milieu. La nuit, le joueur appelé ouvre les yeux et touche l'écran sans bruit."),
      el("h3", {}, "Détails"), el("p", {}, "La voix du capitaine compte double. En cas d'égalité, personne n'est condamné. Si les loups ne sont pas d'accord, la victime est tirée au sort parmi les plus visées."),
      el("h3", {}, "Une fois mort"), el("p", {}, "Tu vois tous les rôles : ne dis rien. Tu peux miser sur le prochain condamné, souffler un mot au village une fois par nuit, et faire un bruit effrayant une fois dans la partie."),
      el("p", { class: "credits" }, "Voix de la narratrice : voix de synthèse faite avec Qwen3-TTS. Figurines 3D originales.")));
  }

  // ---------- Réglages
  const BASE = { auto: true, roles: [], lieu: "piece", rythme: "normal", debat: 180, capitaine: true, reveler: true, parole: 0, evenements: false, bots: 0 };
  const lireReglages = () => ({ ...BASE, ...memo.lire("reglages", {}) });
  function rolesPour(r, n, col) {
    if (r.auto) return (r.auto === "decouverte" ? decouverte : composer)(n, col);
    return ajuster(r.roles, n, col);
  }
  function segment(nom, valeurs, actuel, change) {
    const d = el("div", { class: "segment", role: "radiogroup", "aria-label": nom });
    valeurs.forEach(([v, t]) => d.append(el("button", { type: "button", role: "radio", "aria-checked": String(v === actuel), onclick: e => { d.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(b === e.currentTarget))); change(v); } }, t)));
    return el("div", { class: "option" }, el("span", {}, nom), d);
  }
  // Ce que le jeu retire d'une liste faite à la main quand le nombre de joueurs a changé.
  function ecartes(r, n, col) {
    const trop = [...new Set(r.roles)].filter(x => ROLES[x] && !possible(x, n)).map(x => ROLES[x].nom);
    if (trop.length) return `Pas assez de joueurs pour : ${trop.join(", ")}. Le jeu ${trop.length > 1 ? "les" : "le"} remplace.`;
    return r.roles.filter(x => ROLES[x] && estDeLaMeute(x)).length > loupsMax(n) ? `Trop de loups pour ${pl(n, "joueur")} : le jeu en garde ${loupsMax(n)}.` : "";
  }
  // Durée estimée : environ un jour pour deux joueurs et demi.
  const duree = (n, v) => { const jours = Math.max(2, Math.ceil(n / 2.6)), nuit = { rapide: 45, normal: 75, tranquille: 110 }[v.rythme]; return `Environ ${Math.round((60 + jours * (nuit + v.debat * .8 + 50)) / 60)} min`; };
  const formules = n => [["Rapide", { rythme: "rapide", debat: 60 }], ["Normale", { rythme: "normal", debat: n > 8 ? 120 : 180 }], ["Longue", { rythme: "tranquille", debat: n > 8 ? 180 : 300 }]].map(([nom, valeurs]) => ({ nom, detail: duree(n, valeurs), valeurs }));
  // Bloc de réglages. nombre() donne le nombre de joueurs, col = un seul téléphone.
  function blocReglages(nombre, { col, enLigne }) { // enLigne() : le nombre de vrais joueurs, en ligne seulement
    const r = lireReglages(), garder = () => memo.ecrire("reglages", r), rythme = el("div", {}), plus = el("details", { class: "plus" }), force = el("p", { class: "note equilibre", role: "status" }), genre = el("div", { class: "segment", role: "radiogroup", "aria-label": "Les rôles" }), robotsLigne = el("div", { class: "ligne-roles" }), resume = el("div", { class: "resume" }), note = el("p", { class: "note" });
    const dessiner = () => {
      const n = nombre(), l = rolesPour(r, Math.max(n, MIN), col), c = {}; l.forEach(x => c[x] = (c[x] ?? 0) + 1);
      resume.replaceChildren(...Object.entries(c).map(([k, v]) => el("div", { class: "mini" }, vignette(k), v > 1 && el("i", {}, "×" + v), el("small", {}, ROLES[k].nom))));
      const b = equilibre(l); force.replaceChildren(el("b", {}, b.texte), b.conseil && !r.auto ? " " + b.conseil : ""); force.dataset.camp = b.avantage;
      rythme.replaceChildren(Aides.formules(formules(Math.max(n, MIN)), r, v => { Object.assign(r, v); garder(); dessiner(); }));
      genre.replaceChildren(...[["decouverte", "Découverte"], [true, "Conseillés"], [false, "Au choix"]].map(([v, t]) => el("button", { type: "button", role: "radio", "aria-checked": String(r.auto === v), onclick: () => { if (v === false) return choisirRoles(r, nombre, col, () => { garder(); dessiner(); }); r.auto = v; garder(); dessiner(); } }, t)));
      if (enLigne) robotsLigne.replaceChildren(el("div", {}, el("b", {}, "Bots pour compléter"), el("small", { class: "note" }, enLigne() < MIN ? `Il faut être ${MIN} : ils prennent les places vides.` : "Ils jouent et votent, sans parler.")), el("div", { class: "compteur" }, el("button", { type: "button", "aria-label": "Moins de bots", disabled: nbBots(r, enLigne()) <= Math.max(0, MIN - enLigne()), onclick: () => { r.bots = nbBots(r, enLigne()) - 1; garder(); dessiner(); } }, "−"), el("b", {}, String(nbBots(r, enLigne()))), el("button", { type: "button", "aria-label": "Plus de bots", disabled: n >= MAX, onclick: () => { r.bots = nbBots(r, enLigne()) + 1; garder(); dessiner(); } }, "+")));
      const ouvert = plus.open; plus.replaceChildren(el("summary", {}, "Options"), ...choix()); plus.open = ouvert;
      note.textContent = r.auto === "decouverte" ? "Cinq rôles simples, pour une première partie" : r.auto ? `Conseillé pour ${Math.max(n, MIN)} joueurs` : ecartes(r, Math.max(n, MIN), col) || (r.roles.length === n ? "Rôles choisis par toi" : `Tu as choisi ${pl(r.roles.length, "rôle")} pour ${pl(n, "joueur")} : le jeu ajuste avec des villageois.`);
    };
    const choix = () => [
      segment("Temps pour jouer", [["rapide", "Court"], ["normal", "Normal"], ["tranquille", "Long"], ["libre", "Libre"]], r.rythme, v => { r.rythme = v; garder(); dessiner(); }),
      segment("Débat", [[60, "1 min"], [120, "2 min"], [180, "3 min"], [300, "5 min"], [0, "Libre"]], r.debat, v => { r.debat = v; garder(); dessiner(); }),
      segment("Capitaine", [[true, "Oui"], [false, "Non"]], r.capitaine, v => { r.capitaine = v; garder(); }),
      segment("Rôle des morts", [[true, "Montré"], [false, "Caché"]], r.reveler, v => { r.reveler = v; garder(); }),
      segment("Temps de parole de chacun, avant le débat", [[0, "Non"], [20, "20 s"], [30, "30 s"]], r.parole, v => { r.parole = v; garder(); }),
      segment("Évènements surprises : brouillard, fête, orage, silence", [[false, "Non"], [true, "Oui"]], r.evenements, v => { r.evenements = v; garder(); })];
    const e = el("section", { class: "reglages" },
      enLigne && segment("Vous êtes", [["piece", "Dans la même pièce"], ["distance", "À distance"]], r.lieu, v => { r.lieu = v; garder(); }),
      el("h2", {}, "Le rythme"), rythme, enLigne && robotsLigne,
      el("div", { class: "ligne-roles" }, el("h2", {}, "Les rôles"), el("button", { type: "button", class: "petit", onclick: () => { r.roles = surprise(Math.max(nombre(), MIN), col); r.auto = false; garder(); dessiner(); } }, "Surprise")), genre,
      note, resume, force, plus);
    e.dessiner = dessiner; dessiner(); return e;
  }
  function choisirRoles(r, nombre, col, fini) {
    if (r.auto) { r.roles = rolesPour(r, Math.max(nombre(), MIN), col); r.auto = false; }
    const total = el("p", { class: "note" }), force = el("p", { class: "note equilibre", role: "status" }), liste = el("ul", { class: "catalogue compteurs" });
    const dessiner = () => {
      const N = Math.max(nombre(), MIN), meute = r.roles.filter(x => ROLES[x] && estDeLaMeute(x)).length;
      total.textContent = `${pl(r.roles.length, "rôle")} pour ${pl(nombre(), "joueur")}`;
      const b = equilibre(rolesPour({ ...r, auto: false }, N, col)), alerte = ecartes(r, N, col); force.replaceChildren(el("b", {}, alerte || b.texte), !alerte && b.conseil ? " " + b.conseil : ""); force.dataset.camp = alerte ? "loups" : b.avantage;
      liste.replaceChildren(...parCamp(Object.keys(ROLES).filter(k => !(col && SANS_TELEPHONE.includes(k))), k => {
        const n = r.roles.filter(x => x === k).length, lot = ROLES[k].lot, ok = possible(k, N), plein = estDeLaMeute(k) && meute >= loupsMax(N);
        const change = d => { if (lot) r.roles = d > 0 ? [...r.roles, ...Array(lot).fill(k)] : r.roles.filter(x => x !== k); else if (d > 0) r.roles.push(k); else r.roles.splice(r.roles.lastIndexOf(k), 1); r.auto = false; dessiner(); fini(); };
        return el("li", { class: ok ? n ? "" : "absent" : "impossible" }, vignette(k), el("div", {}, el("b", {}, ROLES[k].nom), el("p", {}, ok ? ROLES[k].court : `Dès ${DES[k]} joueurs`)),
          (ok || n > 0) && el("div", { class: "compteur" }, el("button", { type: "button", "aria-label": "Enlever " + ROLES[k].nom, disabled: !n, onclick: () => change(-1) }, "−"), el("b", {}, String(n)), el("button", { type: "button", "aria-label": "Ajouter " + ROLES[k].nom, disabled: !ok || plein || (ROLES[k].unique || lot) && n > 0, onclick: () => change(1) }, "+")));
      }));
    };
    dessiner();
    const f = feuille("Choisir les rôles", [total, force, liste, bouton("Remettre les rôles conseillés", () => { r.auto = true; fini(); f.sortir(); }, "lien")]);
    fini();
  }
  const nbBots = (r, h) => Math.min(MAX - h, Math.max(r.bots ?? 0, MIN - h, 0));
  const partieAvec = (n, col, plus) => { const { auto, roles, bots, ...options } = lireReglages(); return { roles: rolesPour({ auto, roles }, n, col), options: { ...options, ...plus } }; };

  // ---------- Accueil
  const entete = (titre, retour, droite = Sons.bouton()) => el("header", { class: "haut" }, typeof retour === "string" ? el("a", { href: retour, "aria-label": "Retour au menu", html: FLECHE }) : el("button", { type: "button", "aria-label": "Retour", onclick: () => { retour(); }, html: FLECHE }), el("h1", {}, titre), droite);
  function moment(m) { document.body.dataset.moment = m; }
  function ecran(...e) { app.className = "page"; app.replaceChildren(...e); scrollTo(0, 0); }
  function accueil() {
    moment("nuit"); arreter(); Sons.musique("loup-nuit");
    ecran(entete(JEU, "../"), Accueil.creer({ teinte: "#1c2647", photo: "../commun/photos/loup-garou.jpg", film: { src: "../commun/scenes/loup-garou", net: true, bruits: [[.75, "loup"]] }, nom: "Loup-garou", phrase: "Le village s'endort. Les loups, non.", detail: `De ${HUMAINS} à ${MAX} joueurs`,
      boutons: [{ icone: "chacun", texte: "Un téléphone chacun", detail: "Ensemble ou à distance", action: enLigne, fort: true }, { icone: "seul", texte: "Un seul téléphone", detail: "Posé au milieu de la table", action: unSeul }, { icone: "robot", texte: "Essayer avec des bots", detail: "Seul, rien n'est compté", action: robots }],
      liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les cartes", action: () => lesCartes() }, { texte: "Crédits", action: () => { location.href = "credits.html"; } }] }));
  }

  async function enLigne() {
    let bloc = null;
    const s = await Salon.ouvrir({ jeu: "loup-garou", titre: JEU, min: HUMAINS, max: MAX, tv: true, reglages(zone, s) { const h = () => s.joueurs.length; bloc = blocReglages(() => h() + nbBots(lireReglages(), h()), { enLigne: h }); zone.replaceChildren(aideTV(s), bloc); s.ecouter("joueurs", () => bloc.dessiner()); } });
    if (!s) return accueil();
    s.ecouter("lancement", () => jouer(s)); s.ecouter("attente", () => arreter());
    jouer(s);
  }
  // Dit à l'hôte comment mettre la partie sur une TV, puis qu'elle est reliée.
  function aideTV(s) {
    const e = el("p", { class: "note aide-tv", role: "status" });
    Tele.lier(s).quand("tv", ({ lien }) => e.replaceChildren(...(lien === "absente" ? ["Avec une TV : ouvre ", el("b", {}, Salon.adresseTV), " sur la TV et entre le code ", el("b", {}, s.code), ". La narratrice parlera sur la TV."] : [el("b", {}, "La TV est reliée.")])));
    return e;
  }
  function unSeul() {
    let noms = memo.lire("noms", []); if (!noms.length) noms = [Compte.moi().pseudo || "", "", "", ""];
    while (noms.length < MIN) noms.push("");
    const liste = el("ol", { class: "noms" }), mot = el("p", { class: "note", role: "status" });
    const garder = () => { memo.ecrire("noms", noms); bloc.dessiner(); };
    const bloc = blocReglages(() => noms.length, { col: true });
    const dessiner = () => {
      liste.replaceChildren(...noms.map((n, i) => el("li", {}, el("input", { class: "champ", value: n, maxlength: 16, placeholder: "Joueur " + (i + 1), "aria-label": "Nom du joueur " + (i + 1), autocomplete: "off", enterkeyhint: "next", oninput: e => { noms[i] = e.target.value; memo.ecrire("noms", noms); } }),
        noms.length > MIN && el("button", { type: "button", class: "croix", "aria-label": "Enlever ce joueur", onclick: () => { noms.splice(i, 1); garder(); dessiner(); }, html: '<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>' }))));
      ajout.disabled = noms.length >= MAX;
    };
    const ajout = bouton("Ajouter un joueur", () => { noms.push(""); garder(); dessiner(); liste.lastChild.querySelector("input").focus(); });
    dessiner();
    ecran(entete("Un seul téléphone", accueil), el("h2", { class: "sous" }, "Les joueurs"), liste, ajout, bloc, mot, el("div", { class: "pied" }, bouton("Distribuer les cartes", () => {
      const l = noms.map((n, i) => n.trim() || "Joueur " + (i + 1));
      if (new Set(l.map(x => x.toLowerCase())).size < l.length) { mot.textContent = "Deux joueurs ont le même nom."; return; }
      jouer(new Local(l.map((pseudo, i) => ({ id: "j" + i, pseudo, photo: "" })), false), partieAvec(l.length, true, { collectif: true, lieu: "piece" }));
    }, "fort")));
  }
  function robots() {
    let n = memo.lire("robots", 7);
    const bloc = blocReglages(() => n + 1, {}), nb = el("b", {}, String(n));
    const change = d => { n = Math.min(17, Math.max(3, n + d)); nb.textContent = n; memo.ecrire("robots", n); bloc.dessiner(); };
    ecran(entete("Avec des bots", ESSAI ? () => top.location.replace("./") : accueil), el("div", { class: "ligne-roles" }, el("h2", {}, "Bots"), el("div", { class: "compteur" }, el("button", { type: "button", "aria-label": "Moins de bots", onclick: () => change(-1) }, "−"), nb, el("button", { type: "button", "aria-label": "Plus de bots", onclick: () => change(1) }, "+"))), el("p", { class: "note" }, "Ces parties ne comptent pas dans tes statistiques."), ESSAI ? "" : bouton("Avec une TV simulée", () => { location.href = "../commun/essai.html?jeu=loup-garou"; }), bloc,
      el("div", { class: "pied" }, bouton("Commencer", () => {
        const l = [...Robot.NOMS].sort(() => Math.random() - .5).slice(0, n).map((pseudo, i) => ({ id: "r" + i, pseudo, photo: "" }));
        jouer(new Local([{ id: "moi", ...Compte.moi(), pseudo: Compte.moi().pseudo || "Toi" }, ...l], true), partieAvec(n + 1, false, { lieu: "piece" }));
      }, "fort")));
  }

  // ---------- Partie
  let partie = null, veille = null;
  async function eveil() { try { if (partie && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
  document.addEventListener("visibilitychange", eveil);
  document.addEventListener("visibilitychange", () => { if (document.hidden) document.querySelectorAll(".carte-secrete .carte3d[aria-pressed=true]").forEach(c => c.click()); });
  function arreter() {
    if (!partie) return; const p = partie; partie = null;
    p.arrets.forEach(f => f()); clearInterval(p.h); p.arbitre?.arreter(); Narrateur.taire(); veille?.release?.().catch(() => {}); veille = null; couche.replaceChildren();
  }
  function jouer(s, config) {
    arreter();
    const p = partie = { s, arrets: [], recus: [], choix: [], ligne: -1, col: false };
    app.className = "page jeu";
    p.haut = el("header", { class: "tour" }); p.recit = el("p", { class: "recit", "aria-live": "polite" }); p.zone = el("section", { class: "zone" }); p.fil = el("section", { class: "fil", hidden: true }); p.bas = el("footer", { class: "bas" });
    app.replaceChildren(p.haut, p.recit, p.zone, p.fil, p.bas); p.zone.append(el("p", { class: "attente" }, "Le village se prépare…"));
    eveil(); Narrateur.preparer(); relierTV(p);
    const arbitrer = () => {
      if (!s.estHote) { p.arbitre?.arreter(); p.arbitre = null; return; }
      if (p.arbitre && !p.arbitre.fini) return;
      const G = s.canaux?.arbitre;
      if (s.etat?.etape && !s.local) { if (G?.etape) { p.arbitre = new Arbitre(s, G); p.recus.splice(0).forEach(m => p.arbitre.recevoir(m)); } return; } // reprise : on attend l'état complet
      p.arbitre = Arbitre.nouvelle(s, config ?? (() => { const h = s.joueurs.length, bots = nbBots(lireReglages(), h); return { ...partieAvec(h + bots, false), bots }; })());
    };
    const voir = () => { if (partie === p) afficher(p); };
    p.arrets.push(s.ecouter("etat", voir), s.ecouter("prive", voir), s.ecouter("canaux", () => { arbitrer(); voir(); }), s.ecouter("hote", arbitrer),
      s.ecouter("joueurs", () => { if (s.joueurs.some(j => j.id === s.moi)) p.arbitre?.presents(s.joueurs.map(j => j.id)); voir(); }),
      s.ecouter("fin", r => { if (partie !== p) return; arreter(); ecran(entete(JEU, accueil), el("p", { class: "attente" }, r === "exclu" ? "L'hôte t'a retiré de la partie." : r === "perdu" ? "La connexion est perdue. Reviens par « Un téléphone chacun » pour reprendre." : "La partie est fermée."), bouton("Retour", accueil, "fort")); }));
    arbitrer();
    p.h = setInterval(() => battre(p), 150);
  }

  const TITRES = { cartes: "Les cartes", nuit: "La nuit tombe", cupidon: "Cupidon vise deux cœurs", amoureux: "Les amoureux", garde: "Le garde fait sa ronde", voyante: "La voyante regarde", vision: "Un secret se dévoile", sauvage: "L'enfant sauvage", chien: "Le chien-loup hésite", trappeur: "Le trappeur pose son piège", louvoyant: "Le loup devin flaire", renard: "Le renard renifle", detective: "Le détective enquête", colere: "La colère des loups", grand: "Le grand méchant loup", hurleur: "Un hurlement", pretre: "Le prêtre prie", assassin: "L'assassin rôde", pyromane: "Une odeur d'essence", dictateur: "Le dictateur", peur: "Trop peur pour voter", coup: "Coup d'État", loups: "Les loups chassent", noir: "Le loup noir hésite", blanc: "Le loup blanc rôde", sorciere: "La sorcière", corbeau: "Le corbeau s'envole", flute: "Une flûte résonne", charmes: "Les envoûtés", aube: "Le jour se lève", capitaine: "Élection du capitaine", elu: "Le nouveau capitaine", corbeau_jour: "Le signe du corbeau", debat: "Débat", parole: "Temps de parole", evenement: "Un évènement", vote: "Vote", verdict: "Verdict", chasseur: "Le dernier tir", tir: "Coup de feu", succession: "Le successeur", fin: "Fin de la partie" };
  const ACTIVE = { chasseur: "chasseur", garde: "garde", voyante: "voyante", sauvage: "sauvage", chien: "chien", trappeur: "trappeur", louvoyant: "louvoyant", renard: "renard", detective: "detective", colere: "louveteau", grand: "grand", hurleur: "hurleur", pretre: "pretre", assassin: "assassin", pyromane: "pyromane", dictateur: "dictateur", loups: "loup", noir: "noir", blanc: "blanc", sorciere: "sorciere", corbeau: "corbeau", flute: "flute", cupidon: "cupidon" };
  const CAUSES = { loups: "Victime des loups", poison: "Empoisonné par la sorcière", rouille: "Blessé par l'épée rouillée", piege: "Pris dans un piège", eau: "Brûlé par l'eau bénite", eau_rate: "S'est trompé de cible", assassin: "Tué par l'assassin", feu: "Mort dans l'incendie", coup: "Condamné par le dictateur", coup_rate: "Renversé par le village", bouc: "Payé pour les autres", chagrin: "Mort de chagrin", vote: "Condamné par le village", chasseur: "Abattu par le chasseur", blanc: "Tué par le loup blanc", depart: "A quitté la partie" };

  const nomDe = (p, id) => p.s.etat.noms?.[id] ?? p.s.joueurs.find(j => j.id === id)?.pseudo ?? "?";
  const joueur = (p, id) => p.s.joueurs.find(j => j.id === id) ?? { id, pseudo: nomDe(p, id), photo: "" };
  const avatar = (p, id) => { const j = joueur(p, id), a = Compte.avatar(j); if (!j.photo) { let h = 0; for (const c of j.pseudo) h = (h * 31 + c.charCodeAt(0)) % 360; a.style.background = `hsl(${h} 45% 42%)`; } return a; };
  const m0 = p => p.s.etat.joueurs.find(x => x.id === p.s.moi);
  const moiDans = p => { const j = p.s.etat.joueurs.find(x => x.id === p.s.moi); return j && p.masque?.includes(j.id) ? { ...j, vivant: true } : j; };
  // Dans la même pièce, une TV dont la voix marche raconte à la place du téléphone de l'hôte. Elle le confirme régulièrement : si elle s'éteint, l'hôte reprend.
  const surTV = p => p.s.etat.options.lieu === "piece" && Date.now() < (p.voixTV ?? 0);
  const parle = p => p.s.etat.options.lieu === "distance" || p.s.estHote && !surTV(p);
  function relierTV(p) {
    const s = p.s, recu = m => {
      if (m.type === "voixTV") { p.voixTV = m.de === "tv" && m.data?.ok ? Date.now() + m.data.duree : 0; if (surTV(p)) Narrateur.taire(); }
      else if (p.arbitre && !p.arbitre.fini) p.arbitre.recevoir(m);
      else if (s.estHote) p.recus.push(m); // l'arbitre arrive : rien ne se perd
    };
    if (s.local) { s.recevoirTV = recu; return; }
    const L = s.tele = Tele.lier(s), dire = () => { if (s.estHote) L.envoyer("tv", "couper", Narrateur.coupe()); }; let avant = L.lienTV;
    p.arrets.push(L.quand("message", recu), L.quand("tv", ({ lien, neuve }) => { if (neuve || lien !== avant && lien !== "direct") p.voixTV = 0; if (neuve || lien !== avant) dire(); avant = lien; }), Narrateur.surCoupure(dire));
  }

  // La nuit autour d'une table, un bruit de doigt trahirait un rôle : seuls les évènements publics s'entendent, sur le téléphone de l'hôte.
  function ambiance(p, E, e) {
    const jour = e === "fin" ? E.vainqueur !== "loups" : E.jour && e !== "cartes", table = E.options.lieu === "piece" && !p.s.robots;
    Sons.partout(E.options.lieu === "distance"); Sons.silence(table && !jour && e !== "fin"); Sons.musique(jour ? "loup-jour" : "loup-nuit");
    if (e === "fin") return Sons.fin(E.id, p.col || !E.joueurs.some(j => j.id === p.s.moi) ? undefined : (E.gagnants ?? []).includes(p.s.moi));
    if (parle(p)) Sons.jouer({ cartes: "cartes", nuit: "loup", aube: "oiseau", capitaine: "cloche", vote: "cloche" }[e], { force: true, volume: .7 });
  }
  // Toutes les 150 ms : minuteur, sous-titres et voix, d'après l'heure commune.
  function battre(p) {
    const E = p.s.etat, e = E?.etape; if (!e) return;
    const t = p.s.maintenant();
    if (E.pause) { if (p.muet !== e.n) { p.muet = e.n; Narrateur.taire(); } return; }
    p.muet = null;
    let d = e.debut, i = -1; const durees = e.narr.map(k => (NARRATION.durees[k] + .35) * 1000); d -= durees.reduce((a, b) => a + b, 0);
    for (let k = 0, x = d; k < durees.length; x += durees[k++]) if (t >= x) i = k;
    if (p.lu !== e.n) { p.lu = e.n; p.ligne = -1; p.bientot = false; p.ouvert = false; }
    if (i > p.ligne) {
      p.ligne = i; const k = e.narr[i], fini = t > e.debut + 1500;
      p.recit.textContent = NARRATION.textes[k].replace(/ ([?!:;])/g, "\u00a0$1"); p.recit.classList.remove("entre"); void p.recit.offsetWidth; p.recit.classList.add("entre");
      if (parle(p) && !fini) Narrateur.dire(k);
    }
    if (!p.ouvert && t >= e.ouvert) { p.ouvert = true; if (parle(p) && e.data?.morts?.length && t < e.ouvert + 1500) Sons.jouer("gong", { force: true }); afficher(p, true); }
    if (!p.s.estHote && e.fin && e.nom !== "fin" && p.retard !== e.n && t > Math.max(e.fin, e.ouvert) + 8000) { p.retard = e.n; p.recit.textContent = "Le téléphone de l'hôte ne répond plus. Garde cet écran allumé : un autre téléphone prend le relais dans une minute."; }
    const reste = e.fin && t >= e.ouvert ? Math.max(0, Math.ceil((e.fin - t) / 1000)) : null, montre = reste !== null && (e.acteurs || p.demande) && !["fin"].includes(e.nom);
    if (p.minuteur) { p.minuteur.hidden = !montre; if (montre) { const x = reste > 59 ? `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, "0")}` : String(reste); if (p.minuteur.textContent !== x) { p.minuteur.textContent = x; p.minuteur.classList.toggle("presse", reste <= 10); } } }
    if (montre && reste === 0 && p.eclair !== e.n) { p.eclair = e.n; if (["debat", "parole", "vote"].includes(e.nom)) { document.body.classList.add("temps-ecoule"); setTimeout(() => document.body.classList.remove("temps-ecoule"), 1600); } }
    if (e.nom === "debat" && reste === 15 && !p.bientot && e.fin - e.ouvert > 40000) { p.bientot = true; if (parle(p)) Narrateur.dire("bientot"); }
  }
  function lumiere(p) {
    const E = p.s.etat, e = E.etape.nom; ambiance(p, E, e);
    moment(e === "fin" ? (["village", "amoureux", "ange"].includes(E.vainqueur) ? "jour" : "sang") : ["loups", "noir", "blanc", "colere", "grand", "hurleur", "assassin"].includes(e) ? "sang" : E.jour && e !== "cartes" ? "jour" : "nuit");
  }

  // ---------- Affichage
  function afficher(p, force) {
    const s = p.s, E = s.etat, e = E?.etape; if (!e) return;
    p.col = !!E.options.collectif;
    const acteur = p.col ? p.arbitre?.G.etape.acteurs[0] : s.moi, prive = p.col ? s.prives?.[acteur] : s.prive;
    const ouvert = s.maintenant() >= e.ouvert - 50, canal = canalOuvert(p);
    p.demande = prive?.demande?.n === e.n ? prive.demande : null;
    if (p.nEtape !== e.n) { p.nEtape = e.n; p.choix = []; p.potions = { vie: false }; p.passage = 0; if (!p.col) couche.replaceChildren(); lumiere(p); }
    // Tant que le narrateur n'a pas fini, on ne montre pas qui vient de mourir.
    p.masque = !ouvert && ["aube", "tir", "verdict", "coup"].includes(e.nom) ? (e.data.morts ?? []).map(x => x.id) : [];
    // Le bruit d'un fantôme sort de la TV si elle parle, sinon du téléphone de l'hôte (de tous, à distance).
    const br = E.id + "." + (E.bruit?.n ?? 0); if (p.bruit !== undefined && p.bruit !== br && E.bruit) { if (parle(p)) Sons.jouer(E.bruit.nom, { force: true }); if (e.nom === "fin" || !m0(p)?.vivant || E.options.lieu === "distance") alerter("Un fantôme rôde dans le village…"); } p.bruit = br;
    const m = moiDans(p); dessinerHaut(p); dessinerBas(p, m, prive);
    const cle = JSON.stringify([e.n, ouvert, E.pause, p.demande, e.faits, e.data, s.canaux.loups?.choix, s.canaux.loups?.repere, E.joueurs, E.noms, s.estHote, p.col && p.passage, prive?.mort]);
    if (cle !== p.cle || force === "choix") { p.cle = cle; const y = scrollY; p.zone.replaceChildren(...[contenu(p, { E, e, m, prive, ouvert }), m && !m.vivant && !p.col && !E.pause && e.nom !== "fin" && outreTombe(p, E, prive)].flat().filter(Boolean)); p.zone.className = "zone z-" + e.nom; scrollTo(0, y); }
    dessinerFil(p, canal);
    if (e.nom === "fin") cloturer(p);
  }
  function dessinerHaut(p) {
    const E = p.s.etat, e = E.etape, cle = [E.tour, E.jour, E.pause, e.nom].join(); if (p.cleHaut === cle) return; p.cleHaut = cle;
    p.minuteur = el("span", { class: "minuteur", hidden: true });
    p.haut.replaceChildren(el("button", { type: "button", "aria-label": "Options de la partie", onclick: () => options(p), html: MENU }), el("div", {}, el("small", {}, E.pause ? "Partie en pause" : E.tour ? (E.jour && e.nom !== "cartes" ? "Jour " : "Nuit ") + E.tour : "Loup-garou"), el("h1", {}, TITRES[e.nom])), p.minuteur);
  }
  function dessinerBas(p, m, prive) {
    if (p.col || !prive || !m) { p.bas.replaceChildren(); return; }
    const cle = JSON.stringify([prive.role, prive.infecte, prive.contrat, prive.amoureux, prive.charme, m.vivant, prive.infos.length, p.s.etat.etape.nom === "fin"]); if (p.cleBas === cle) return; p.cleBas = cle;
    if (p.s.etat.etape.nom === "fin") { p.bas.replaceChildren(); return; }
    p.bas.replaceChildren(el("button", { type: "button", class: "ma-carte", onclick: () => maCarte(p) }, el("span", { class: "vignette", html: Dessins.dos() }), el("span", {}, el("b", {}, m.vivant ? "Ma carte" : "Tu es mort"), el("small", {}, m.vivant ? "Touche pour la revoir en secret" : "Mise, souffle un mot, mais ne dis rien"))));
  }
  // Carte à toucher pour la retourner, puis à toucher encore pour la cacher.
  function carteSecrete(p, id, prive, vue) {
    const c = carte(prive.infecte ? "loup" : prive.role, { visible: false, joueur: joueur(p, id) }), R = ROLES[prive.infecte ? "loup" : prive.role], aide = el("p", { class: "aide" });
    const details = el("div", { class: "secret" }, el("p", {}, prive.infecte ? `${{ noir: "Le loup noir t'a transformé", chien: "Tu as rejoint la meute", modele: "Ton modèle est mort" }[prive.pourquoi]} : tu joues maintenant avec les loups. (Ta carte : ${ROLES[prive.role].nom}.)` : R.texte),
      prive.amoureux && el("p", { class: "info" }, el("i", { html: ICONES.coeur }), `Tu es amoureux de ${nomDe(p, prive.amoureux)}.`), prive.couple && !prive.amoureux && el("p", { class: "info" }, el("i", { html: ICONES.coeur }), `Le couple : ${prive.couple.map(x => nomDe(p, x)).join(" et ")}.`), prive.charme && el("p", { class: "info" }, el("i", { html: ICONES.note }), "Tu es envoûté par le joueur de flûte."),
      prive.fratrie?.length > 0 && el("p", { class: "info" }, (prive.role === "soeur" ? "Ta sœur : " : "Tes frères : ") + prive.fratrie.map(x => nomDe(p, x)).join(" et ") + "."),
      prive.role === "mercenaire" && el("p", { class: "info" }, prive.contrat ? `Ta cible : ${nomDe(p, prive.contrat)}.` : "Ton contrat est terminé : tu joues avec le village."),
      !p.col && meuteAutour(p, id, prive),
      prive.infos.filter(i => i.type === "vision").map(i => el("p", { class: "info" }, `Nuit ${i.tour} : ${nomDe(p, i.ids[0])} est ${ROLES[i.role].nom}.`)), prive.infos.filter(i => ["flair", "camps", "modele"].includes(i.type)).map(i => el("p", { class: "info" }, phrase(p, i))), prive.infos.filter(i => i.type === "espion").map(i => el("p", { class: "info" }, `Nuit ${i.tour} : ${nomDe(p, i.ids[0])} ou ${nomDe(p, i.ids[1])} est un loup.`)));
    // Si l'écran se redessine pendant la lecture (un autre joueur a fini), la carte reste comme elle était.
    const cle = p.s.etat.etape.n + "|" + id, montrer = v => { p.retournee = v ? cle : null; c.classList.toggle("visible", v); details.classList.toggle("visible", v); aide.textContent = v ? "Touche encore pour la cacher" : "Touche la carte pour la voir"; c.setAttribute("aria-pressed", String(v)); if (v) vue?.(); };
    c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", "Ma carte, à toucher pour la voir ou la cacher"); c.dataset.muet = "";
    c.onclick = () => { montrer(p.retournee !== cle); Sons.jouer("carte"); }; c.oncontextmenu = ev => ev.preventDefault();
    c.onkeydown = ev => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); c.onclick(); } };
    montrer(p.retournee === cle);
    return el("div", { class: "carte-secrete" }, c, aide, details);
  }
  const phrase = (p, i) => { const n = i.ids.map(x => nomDe(p, x)), debut = i.tour ? `Nuit ${i.tour} : ` : ""; return i.type === "modele" ? `Ton modèle : ${n[0]}.` : i.type === "flair" ? debut + (i.loup ? `il y a un loup parmi ${n.slice(0, -1).join(", ")} et ${n.at(-1)}.` : `aucun loup parmi ${n.slice(0, -1).join(", ")} et ${n.at(-1)}.`) : debut + `${n[0]} et ${n[1]} ${i.meme ? "sont dans le même camp" : "ne sont pas dans le même camp"}.`; };
  const meuteAutour = (p, id, prive) => { const l = p.s.canaux.loups?.membres; return l && l.includes(id) && l.length > 1 ? el("p", { class: "info" }, `Ta meute : ${l.filter(x => x !== id).map(x => nomDe(p, x)).join(", ")}.`) : null; };
  function maCarte(p) { p.retournee = null; feuille("Ma carte", carteSecrete(p, p.s.moi, p.s.prive)); }

  const agir = (p, data) => { const n = p.s.etat.etape.n, de = p.col ? p.arbitre.G.etape.acteurs[0] : undefined; return p.s.agir("jeu", { n, ...data }, de).catch(() => alerter("Pas envoyé. Vérifie ta connexion, puis réessaie.")); };
  function alerter(t) { const a = el("div", { class: "alerte", role: "alert" }, t); couche.append(a); setTimeout(() => a.remove(), 4000); }

  // Grille de joueurs à choisir.
  function grille(p, ids, { max = 0, marque, sur } = {}) {
    return el("div", { class: "grille" + (max ? "" : " fixe") }, ids.map(id => {
      const x = p.s.etat.joueurs.find(j => j.id === id), j = { vivant: x.vivant || p.masque.includes(id) }, b = el(max ? "button" : "div", { class: "tete" + (j.vivant ? "" : " mort"), ...(max ? { type: "button", "aria-pressed": String(p.choix.includes(id)), onclick: () => {
        if (p.choix.includes(id)) p.choix = p.choix.filter(x => x !== id); else p.choix = max === 1 ? [id] : [...p.choix, id].slice(-max);
        sur?.(); afficher(p, "choix"); } } : {}) },
        el("span", { class: "portrait" }, avatar(p, id), p.s.etat.capitaine === id && el("i", { class: "badge", html: ICONES.capitaine }), p.s.etat.corbeau === id && el("i", { class: "badge gauche", html: ICONES.corbeau }), p.s.etat.peur === id && el("i", { class: "badge peur", html: ICONES.muet }), !j.vivant && el("i", { class: "croix-mort", html: ICONES.crane })), el("span", { class: "pseudo" }, nomDe(p, id)), marque?.(id));
      return b;
    }));
  }
  const vivants = E => E.joueurs.filter(j => j.vivant).map(j => j.id), tous = E => E.joueurs.map(j => j.id);

  const QUESTIONS = { cupidon: "Choisis deux amoureux", garde: "Qui veux-tu protéger ?", voyante: "Quelle carte veux-tu voir ?", loups: "Qui allez-vous dévorer ?", colere: "Une deuxième victime ?", sauvage: "Qui sera ton modèle ?", trappeur: "Où poses-tu ton piège ?", louvoyant: "Quelle carte veux-tu voir ?", renard: "Qui veux-tu flairer ?", detective: "Choisis deux suspects", grand: "Qui dévores-tu en plus ?", hurleur: "Qui veux-tu effrayer ?", pretre: "Sur qui jeter l'eau bénite ?", assassin: "Qui veux-tu tuer ?", dictateur: "Qui condamner demain sans vote ?", blanc: "Quel loup veux-tu trahir ?", corbeau: "Qui veux-tu maudire ?", flute: "Envoûte jusqu'à deux joueurs", chasseur: "Sur qui tires-tu ?", succession: "Qui sera le nouveau capitaine ?", capitaine: "Qui veux-tu comme capitaine ?", vote: "Qui veux-tu condamner ?" };
  const QUESTIONS_COL = { capitaine: "Qui avez-vous élu ?", vote: "Montrez du doigt. Qui est condamné ?" };
  const VALIDER = { cupidon: "Tirer la flèche", garde: "Protéger", voyante: "Voir sa carte", loups: "Dévorer", colere: "Dévorer", sauvage: "Prendre pour modèle", trappeur: "Poser le piège", louvoyant: "Voir sa carte", renard: "Flairer", detective: "Comparer", grand: "Dévorer", hurleur: "Hurler", pretre: "Jeter la fiole", assassin: "Tuer", dictateur: "Condamner", blanc: "Trahir", corbeau: "Maudire", flute: "Envoûter", chasseur: "Tirer", succession: "Désigner", capitaine: "Voter", vote: "Condamner" };
  const SANS = { corbeau: "Personne", blanc: "Personne", hurleur: "Personne", pretre: "Pas cette nuit", assassin: "Personne", dictateur: "Pas demain", chasseur: "Ne pas tirer", vote: "Voter blanc" };

  // Ce que fait un mort : miser, souffler un mot, faire peur, et tout voir.
  function outreTombe(p, E, prive) {
    const o = prive?.mort; if (!o) return null; const jouer = d => p.s.agir("jeu", { fantome: d }).catch(() => alerter("Pas envoyé. Vérifie ta connexion, puis réessaie."));
    const roles = p.s.canaux.morts?.roles, puces = (l, actif, action) => el("div", { class: "puces" }, l.map(([v, t]) => el("button", { type: "button", "aria-pressed": String(v === actif), disabled: action === null, onclick: () => action(v) }, t)));
    return el("section", { class: "outre" },
      o.cibles && [el("h2", {}, "Qui sera condamné ?"), el("p", { class: "note" }, `Mise avant la fin du vote.${o.points ? ` Paris gagnés : ${o.points}.` : ""}`), puces(o.cibles.map(id => [id, nomDe(p, id)]), o.pari, id => jouer({ pari: id }))],
      o.mots && [el("h2", {}, "Laisse un signe"), el("p", { class: "note" }, o.signe ? "Un seul signe apparaîtra à l'aube, tiré au sort parmi ceux des morts." : "Le village verra peut-être ce mot à l'aube, sans savoir de qui il vient."), puces(o.mots.map(x => [x, x]), o.signe, o.signe ? null : x => jouer({ signe: x }))],
      o.bruit && [el("h2", {}, "Fais peur aux vivants"), el("p", { class: "note" }, "Un seul bruit par partie."), puces([["porte", "Une porte"], ["tonnerre", "Le tonnerre"], ["gong", "Un gong"]], null, b => jouer({ bruit: b }))],
      roles && [el("h2", {}, "Tu vois tout"), el("p", { class: "note" }, "Ne dis rien, même avec les yeux."), el("ul", { class: "scrutin tout" }, E.joueurs.map(j => el("li", { class: j.vivant ? "" : "sorti" }, avatar(p, j.id), el("div", {}, el("b", {}, nomDe(p, j.id)), el("small", {}, ROLES[roles[j.id]].nom)), vignette(roles[j.id]))))]);
  }
  const SURPRISES = { brouillard: ["Brouillard", "On ne saura pas qui a voté contre qui"], fete: ["Jour de fête", "Plus de temps pour débattre"], orage: ["Orage", "Le débat sera très court"], silence: ["Jour de silence", "Pas un mot jusqu'au vote"] };
  // Le récit de la partie, nuit par nuit, à la fin.
  function recit(p, E) {
    const n = l => l.map(id => nomDe(p, id)).join(" et ");
    const MORTS = { loups: "est dévoré par les loups", poison: "est empoisonné par la sorcière", rouille: "meurt de l'épée rouillée", piege: "tombe dans le piège", eau: "est brûlé par l'eau bénite", eau_rate: "se trompe de cible et meurt", assassin: "est tué par l'assassin", feu: "meurt dans l'incendie", coup: "est condamné par le dictateur", coup_rate: "est renversé par le village", bouc: "paie pour l'égalité", chagrin: "meurt de chagrin", chasseur: "est abattu par le chasseur", blanc: "est trahi par le loup blanc", depart: "quitte la partie" };
    const nomRole = x => ROLES[x]?.nom ?? "", phrase = l => { const a = l.a, qui = n(a); switch (l.q) {
      case "cupidon": return `Cupidon unit ${qui}.`; case "loups": return `Les loups visent ${qui}.`; case "protege": return `Le garde sauve ${qui}.`; case "sauve": return `La sorcière sauve ${qui}.`; case "resiste": return `${qui}, l'ancien, survit à l'attaque.`;
      case "voyante": case "louvoyant": return `${nomDe(p, a[0])} (${nomRole(l.q)}) découvre que ${nomDe(p, a[1])} est ${nomRole(l.x)}.`; case "renard": return `${nomDe(p, a[0])} (Renard) flaire autour de ${nomDe(p, a[1])} : ${l.x ? "un loup est là" : "aucun loup"}.`; case "detective": return `${nomDe(p, a[0])} (Détective) compare ${n(a.slice(1))} : ${l.x ? "même camp" : "camps différents"}.`;
      case "converti": return `${qui} ${{ noir: "est transformé par le loup noir", chien: "choisit la meute", modele: "perd son modèle et devient loup" }[l.x] ?? "devient loup"}.`; case "peur": return `Le loup hurleur effraie ${qui}.`; case "essence": return `Le pyromane asperge ${qui}.`; case "corbeau": return `Le corbeau maudit ${qui}.`; case "flute": return `Le joueur de flûte envoûte ${qui}.`;
      case "calme": return "Personne ne meurt."; case "signe": return `Les morts soufflent « ${l.x} ».`; case "capitaine": return `${qui} devient capitaine.`; case "evenement": return SURPRISES[l.x][0] + "."; case "vote": return `Le village condamne ${qui}, ${nomRole(E.joueurs.find(j => j.id === a[0])?.role)}, avec ${l.x} voix.`; case "egalite": return "Le vote ne condamne personne."; case "gracie": return `${qui}, l'idiot, est gracié.`; case "mort": return l.x === "vote" ? "" : `${qui} ${MORTS[l.x] ?? "meurt"}.`; } return ""; };
    const jours = []; for (const l of E.recit ?? []) { const t = phrase(l), k = l.t + "." + l.j; if (!t) continue; if (jours.at(-1)?.k !== k) jours.push({ k, titre: (l.j ? "Jour " : "Nuit ") + l.t, l: [] }); jours.at(-1).l.push(t); }
    const f = Object.entries(E.fantomes ?? {}).sort((a, b) => b[1] - a[1]);
    return [f.length > 0 && el("p", { class: "note centre" }, `Meilleur flair de fantôme : ${nomDe(p, f[0][0])}, ${pl(f[0][1], "pari")} gagné${f[0][1] > 1 ? "s" : ""}.`), jours.length > 0 && el("details", { class: "plus recit-partie" }, el("summary", {}, "Le récit de la partie"), jours.map(j => el("section", {}, el("h3", {}, j.titre), el("ul", {}, j.l.map(t => el("li", {}, t))))))];
  }

  function dormir(p, E, e) {
    const m = moiDans(p), piece = E.options.lieu === "piece";
    if (piece && !p.col && (!m || m.vivant)) return el("div", { class: "dodo" }, el("div", { class: "oeil", html: ICONES.oeil }), el("p", {}, "Ferme les yeux"));
    const r = e.nom === "vision" ? e.data.de : ACTIVE[e.nom];
    return el("div", { class: "spectacle" }, r && (existe(E, r) || r === "loup") ? el("div", { class: "medaillon", html: Dessins.role(r) }) : el("div", { class: "oeil", html: ICONES.oeil }), el("p", {}, p.col ? (e.acteurs === null && r ? "" : "Tout le monde dort") : m?.vivant ? "Le village dort" : "Tu regardes depuis l'au-delà"));
  }
  const existe = (E, r) => E.composition.includes(r);

  const chasse = e => e.nom === "loups" || e.nom === "colere";
  function contenu(p, { E, e, m, prive, ouvert }) {
    const d = p.demande, s = p.s;
    if (E.pause) return el("div", { class: "spectacle" }, el("p", {}, "Partie en pause"), s.estHote && bouton("Reprendre", () => p.arbitre.commande("pause"), "fort"));
    // Ce que l'on montre à tout le monde
    switch (e.nom) {
      case "aube": return ouvert ? [deces(p, e.data.morts, "Personne n'est mort cette nuit."), typeof e.data.ours === "boolean" && el("p", { class: "info signe" + (e.data.ours ? " alerte-info" : "") }, e.data.ours ? "L'ours grogne : un loup est à côté de son maître." : "L'ours est calme ce matin."), e.data.signe && el("p", { class: "souffle" }, el("small", {}, "Les morts soufflent"), el("b", {}, `« ${e.data.signe} »`))] : grille(p, vivantsAvant(E, e));
      case "coup": return ouvert ? deces(p, e.data.morts) : grille(p, vivantsAvant(E, e));
      case "evenement": return ouvert ? el("div", { class: "vedette" }, el("b", {}, SURPRISES[e.data.quoi][0]), el("p", {}, SURPRISES[e.data.quoi][1])) : grille(p, vivants(E));
      case "parole": { const id = e.data.id, a = p.col || id === s.moi; return el("div", { class: "vedette parole" }, avatar(p, id), el("b", {}, a && !p.col ? "À toi de parler" : nomDe(p, id)), el("p", {}, a && !p.col ? "Tout le monde t'écoute." : "A la parole. Les autres écoutent."), ouvert && d?.type === "ok" ? bouton("J'ai fini", () => agir(p, {}), "fort") : s.estHote && ouvert && !a && bouton("Passer au suivant", () => p.arbitre.commande("passer"), "lien")); }
      case "peur": return ouvert ? el("div", { class: "vedette" }, avatar(p, e.data.id), el("b", {}, nomDe(p, e.data.id)), el("p", {}, "Ne vote pas aujourd'hui")) : null;
      case "tir": return ouvert ? deces(p, e.data.morts) : null;
      case "elu": return ouvert ? el("div", { class: "vedette" }, avatar(p, e.data.id), el("i", { class: "couronne", html: ICONES.capitaine }), el("b", {}, nomDe(p, e.data.id))) : null;
      case "corbeau_jour": return ouvert ? el("div", { class: "vedette" }, avatar(p, e.data.id), el("b", {}, nomDe(p, e.data.id)), el("p", {}, "Deux voix contre")) : null;
      case "verdict": return verdict(p, E, e, ouvert);
      case "fin": return fin(p, E);
    }
    if (p.col && ["cartes", "amoureux"].includes(e.nom)) return ouvert ? passage(p, E, e) : el("div", { class: "eventail" }, [0, 1, 2].map(() => el("span", { html: Dessins.dos() })));
    if (!ouvert) return E.jour ? grille(p, vivants(E)) : dormir(p, E, e);
    if (!d) return E.jour ? [e.acteurs && el("p", { class: "attente" }, e.nom === "chasseur" ? `${nomDe(p, e.acteurs[0])} choisit sa cible…` : e.nom === "succession" ? `${nomDe(p, e.acteurs[0])} choisit son successeur…` : E.peur === s.moi ? "Tu trembles encore : tu ne votes pas aujourd'hui." : "Tu ne participes plus, mais tu peux regarder."), grille(p, vivants(E), { marque: marqueFait(e) })] : dormir(p, E, e);
    if (d.type === "fait") {
      if (chasse(e)) return [el("p", { class: "attente" }, "La meute se met d'accord…"), meute(p)];
      return e.acteurs ? [el("p", { class: "attente" }, `${e.faits.length} sur ${e.acteurs.length} ont répondu`), grille(p, e.acteurs, { marque: marqueFait(e) })] : dormir(p, E, e);
    }
    if (d.type === "espion") return el("div", { class: "spectacle" }, el("div", { class: "medaillon", html: Dessins.role("fille") }), el("p", {}, "Les loups choisissent leur victime. Tu veux entrouvrir la porte ?"), bouton("Espionner", () => { agir(p, { espion: true }); }, "fort"), el("p", { class: "note" }, "Une chance sur quatre d'être repérée"));
    if (d.type === "espionne") { const i = prive.infos.findLast(x => x.type === "espion"); return [el("p", { class: "question" }, "L'un des deux est un loup"), i && grille(p, i.ids), el("p", { class: "note" }, "Referme vite les yeux.")]; }
    if (d.type === "vision" && d.info.type !== "vision") { const i = d.info, bon = i.type === "flair" ? !i.loup : i.meme; return el("div", { class: "vision" }, grille(p, i.ids), el("p", { class: "question" }, i.type === "flair" ? i.loup ? "Il y a un loup parmi eux" : "Aucun loup ici. Tu perds ton flair." : i.meme ? "Ils sont dans le même camp" : "Ils ne sont pas dans le même camp"), i.type === "flair" && i.loup ? el("div", { class: "medaillon", html: Dessins.role("loup") }) : el("div", { class: "grand-signe " + (bon ? "bon" : "mauvais"), html: bon ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 13 5 5L20 6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>' }), bouton("J'ai vu", () => agir(p, {}), "fort")); }
    if (d.type === "chien") return el("div", { class: "vision" }, el("div", { class: "medaillon", html: Dessins.role("chien") }), el("p", { class: "question" }, "Quel camp choisis-tu ?"), el("p", { class: "note" }, "C'est pour toute la partie."), el("div", { class: "deux" }, bouton("Le village", () => agir(p, { oui: false })), bouton("Les loups", () => agir(p, { oui: true }), "fort")));
    if (d.type === "pyromane") return [el("p", { class: "question" }, "Qui veux-tu asperger ?"), d.essence.length > 0 && el("p", { class: "note centre" }, `Déjà aspergés : ${d.essence.map(x => nomDe(p, x)).join(", ")}`), grille(p, d.cibles, { max: 1 }), el("div", { class: "valider" }, bouton(d.essence.length ? "Mettre le feu" : "Ne rien faire", () => agir(p, d.essence.length ? { feu: true } : { id: null })), bouton("Asperger", () => agir(p, { id: p.choix[0] }), "fort", { disabled: !p.choix.length }))];
    if (d.type === "vision") return el("div", { class: "vision" }, el("p", { class: "question" }, nomDe(p, d.info.ids[0])), carteRetournee(d.info.role, joueur(p, d.info.ids[0])), bouton("J'ai vu", () => agir(p, {}), "fort"));
    if (d.type === "noir") return el("div", { class: "vision" }, el("p", { class: "question" }, "Transformer la victime ?"), avatar(p, d.victime), el("b", {}, nomDe(p, d.victime)), el("p", { class: "note" }, "Une seule fois dans la partie. La victime rejoint les loups au lieu de mourir."), el("div", { class: "deux" }, bouton("Dévorer", () => agir(p, { oui: false })), bouton("Transformer", () => agir(p, { oui: true }), "fort")));
    if (d.type === "sorciere") return sorciere(p, d);
    if (d.type === "ok") {
      if (e.nom === "debat") return [grille(p, tous(E), { marque: j => p.col ? null : marqueFait(e)(j) }), bouton(p.col ? "Passer au vote" : `Je suis prêt à voter (${e.faits.length}/${Math.floor(e.acteurs.length / 2) + 1})`, () => { agir(p, {}); }, "fort")];
      if (e.nom === "cartes") { const b = bouton("J'ai vu ma carte", () => { agir(p, {}); }, "fort", { disabled: !p.vue }); return [carteSecrete(p, s.moi, prive, () => { p.vue = true; b.disabled = false; }), b]; }
      const touche = e.nom === "amoureux" ? prive.amoureux : prive.charme;
      return el("div", { class: "vision" }, el("div", { class: "grand-signe", html: touche ? ICONES[e.nom === "amoureux" ? "coeur" : "note"] : ICONES.oeil }), el("p", { class: "question" }, e.nom === "amoureux" ? touche ? `Tu es amoureux de ${nomDe(p, touche)}` : "Cupidon ne t'a pas visé" : touche ? "Tu es envoûté" : "Tu n'es pas envoûté"), touche && e.nom === "amoureux" && avatar(p, touche), el("p", { class: "note" }, "Garde-le pour toi."), bouton("J'ai vu", () => agir(p, {}), "fort"));
    }
    // Choisir un ou deux joueurs
    const col = p.col && QUESTIONS_COL[e.nom], assez = p.choix.length >= Math.max(1, d.min);
    return [el("p", { class: "question" }, col || QUESTIONS[e.nom]),
      e.nom === "loups" && s.canaux.loups?.repere && !p.col && el("p", { class: "info alerte-info" }, `Tu as vu ${nomDe(p, s.canaux.loups.repere)} vous espionner !`),
      grille(p, d.cibles, { max: d.max, marque: chasse(e) && !p.col ? id => pointeurs(p, id) : null, sur: chasse(e) && !p.col ? () => { if (p.choix[0]) agir(p, { id: p.choix[0], essai: true }); } : null }),
      d.juge && bouton("Exiger un deuxième vote après celui-ci", () => agir(p, { juge: true }), "lien juge"),
      e.nom === "vote" && !d.juge && prive.infos.some(i => i.type === "juge" && i.tour === E.tour) && !e.data.bis && el("p", { class: "note centre" }, "Le deuxième vote est demandé, en secret."),
      el("div", { class: "valider" }, SANS[e.nom] && bouton(p.col && e.nom === "vote" ? "Personne" : SANS[e.nom], () => { agir(p, { id: null }); }), bouton(p.col && e.nom === "capitaine" ? "Élire" : VALIDER[e.nom], () => { agir(p, d.max === 2 ? { ids: p.choix } : { id: p.choix[0] }); }, "fort", { disabled: !assez }))];
  }
  const vivantsAvant = (E, e) => E.joueurs.filter(j => j.vivant || e.data.morts.some(m => m.id === j.id)).map(j => j.id);
  const marqueFait = e => id => e.faits?.includes(id) ? el("i", { class: "fait", html: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-label="A répondu"><path d="m5 13 5 5 9-11"/></svg>' }) : null;
  const pointeurs = (p, id) => { const l = Object.entries(p.s.canaux.loups?.choix ?? {}).filter(([de, a]) => a === id && de !== p.s.moi); return l.length ? el("span", { class: "pointeurs" }, l.map(([de]) => avatar(p, de))) : null; };
  const meute = p => { const c = p.s.canaux.loups?.choix ?? {}, ids = [...new Set(Object.values(c))]; return grille(p, ids, { marque: id => el("span", { class: "pointeurs" }, Object.keys(c).filter(k => c[k] === id).map(k => avatar(p, k))) }); };
  function carteRetournee(role, j, camp) { const c = carte(role, { visible: false, joueur: j, camp }); setTimeout(() => c.classList.add("visible"), 350); return c; }

  function sorciere(p, d) {
    const P = p.potions, enPoison = P.poison;
    return el("div", { class: "vision" },
      d.vie ? d.victime ? [el("p", { class: "question" }, `${nomDe(p, d.victime)} va mourir`), avatar(p, d.victime)] : el("p", { class: "question" }, "Les loups n'ont tué personne") : el("p", { class: "question" }, "Il te reste la potion de mort"),
      el("div", { class: "potions" },
        el("button", { type: "button", class: "potion" + (P.vie ? " choisie" : ""), disabled: !d.vie || !d.victime, "aria-pressed": String(P.vie), onclick: () => { P.vie = !P.vie; afficher(p, "choix"); } }, el("span", { html: Dessins.potion(true, !d.vie) }), el("b", {}, d.vie ? "Sauver" : "Vide")),
        el("button", { type: "button", class: "potion" + (enPoison ? " choisie" : ""), disabled: !d.mort, "aria-pressed": String(!!enPoison), onclick: () => { P.poison = !P.poison; p.choix = []; afficher(p, "choix"); } }, el("span", { html: Dessins.potion(false, !d.mort) }), el("b", {}, d.mort ? "Empoisonner" : "Vide"))),
      enPoison && [el("p", { class: "note" }, "Qui veux-tu empoisonner ?"), grille(p, d.cibles, { max: 1 })],
      bouton(P.vie || p.choix[0] ? "Verser" : "Ne rien faire", () => { agir(p, { vie: P.vie, mort: p.choix[0] ?? null }); }, "fort", { disabled: enPoison && !p.choix[0] }));
  }

  // Un seul téléphone : chacun regarde sa carte à son tour.
  function passage(p, E, e) {
    const ids = vivants(E), i = Math.floor(p.passage / 2), id = ids[i];
    if (!id) { if (p.passeFini !== e.n) { p.passeFini = e.n; agir(p, {}); } return el("p", { class: "attente" }, "Posez le téléphone au milieu."); }
    const suite = () => { p.passage++; afficher(p, "choix"); };
    if (p.passage % 2 === 0) return el("div", { class: "vision" }, el("p", { class: "note" }, `${i + 1} sur ${ids.length}`), avatar(p, id), el("p", { class: "question" }, `Passe le téléphone à ${nomDe(p, id)}`), bouton(`Je suis ${nomDe(p, id)}`, suite, "fort"));
    const b = bouton(i + 1 < ids.length ? "Cacher et passer au suivant" : "Cacher ma carte", suite, "fort", { disabled: true });
    return [el("p", { class: "question" }, nomDe(p, id)), carteSecrete(p, id, p.s.prives[id], () => b.disabled = false), b];
  }

  function deces(p, morts, sinon) {
    if (!morts.length) return el("div", { class: "spectacle" }, el("p", { class: "question" }, sinon));
    const E = p.s.etat;
    return el("div", { class: "deces" }, morts.map(m => { const j = E.joueurs.find(x => x.id === m.id); return el("div", { class: "defunt" }, j.role ? carteRetournee(j.role, joueur(p, m.id)) : el("span", { class: "tombe" }, avatar(p, m.id)), el("b", {}, nomDe(p, m.id)), el("small", {}, m.cause === "chagrin" || E.options.reveler || m.cause === "vote" ? CAUSES[m.cause] : "")); }));
  }
  function verdict(p, E, e, ouvert) {
    const V = e.data.voix, l = Object.entries(V).sort((a, b) => b[1] - a[1]), blancs = e.data.blancs ?? Object.values(e.data.choix).filter(x => !x).length;
    const table = !p.col && el("ul", { class: "scrutin" }, l.map(([id, n]) => el("li", {}, avatar(p, id), el("div", {}, el("b", {}, nomDe(p, id)), el("small", {}, Object.keys(e.data.choix).filter(k => e.data.choix[k] === id).map(k => nomDe(p, k)).join(", ") || (e.data.brume ? "Dans le brouillard" : "Le corbeau"))), el("strong", {}, String(n)))), blancs > 0 && el("li", { class: "blanc" }, el("div", {}, el("small", {}, pl(blancs, "vote") + " blanc" + (blancs > 1 ? "s" : "")))));
    if (!ouvert) return table;
    if (e.data.gracie) return [el("div", { class: "deces" }, el("div", { class: "defunt" }, carteRetournee("idiot", joueur(p, e.data.id)), el("b", {}, nomDe(p, e.data.id)), el("small", {}, "Gracié, mais ne vote plus"))), table];
    return [e.data.morts.length ? deces(p, e.data.morts) : el("p", { class: "question" }, "Personne n'est condamné"), table];
  }

  const VICTOIRES = { village: ["Le village gagne", "villageois"], loups: ["Les loups gagnent", "loup"], amoureux: ["Les amoureux gagnent", "cupidon"], blanc: ["Le loup blanc gagne", "blanc"], assassin: ["L'assassin gagne", "assassin"], pyromane: ["Le pyromane gagne", "pyromane"], mercenaire: ["Le mercenaire gagne", "mercenaire"], flute: ["Le joueur de flûte gagne", "flute"], ange: ["L'ange gagne", "ange"], personne: ["Personne ne gagne", null] };
  function fin(p, E) {
    const [titre, r] = VICTOIRES[E.vainqueur], g = E.gagnants ?? [], moi = !p.col && E.joueurs.some(j => j.id === p.s.moi);
    return [el("div", { class: "victoire" }, r && el("div", { class: "medaillon", html: Dessins.role(r) }), el("h2", {}, titre), moi && el("p", { class: "resultat " + (g.includes(p.s.moi) ? "gagne" : "perdu") }, g.includes(p.s.moi) ? "Tu as gagné !" : "Tu as perdu cette fois")),
      p.bilan ??= el("div", {}),
      el("ul", { class: "scrutin revele" }, [...E.joueurs].sort((a, b) => g.includes(b.id) - g.includes(a.id)).map(j => el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(p, j.id), el("div", {}, el("b", {}, nomDe(p, j.id)), el("small", {}, ROLES[j.role].nom + (j.infecte ? ", devenu loup" : "") + (E.amoureux?.includes(j.id) ? ", amoureux" : "") + (j.vivant ? "" : `. ${CAUSES[j.cause]}`))), vignette(j.infecte ? "loup" : j.role)))),
      p.recitFin ??= el("div", { class: "recits" }, recit(p, E).filter(Boolean)),
      p.s.local ? bouton("Rejouer", () => { const c = p.s.robots ? partieAvec(p.s.joueurs.length, false, { lieu: "piece" }) : partieAvec(p.s.joueurs.length, true, { collectif: true, lieu: "piece" }); const s = new Local(p.s.joueurs, p.s.robots); p.s.quitter(); jouer(s, c); }, "fort") : p.s.estHote ? bouton("Rejouer ensemble", ev => { ev.currentTarget.disabled = true; p.arbitre.arreter(); p.s.rejouer().catch(() => alerter("Impossible pour l'instant. Vérifie ta connexion.")); }, "fort") : el("p", { class: "note" }, "L'hôte peut relancer une partie."),
      bouton("Quitter", () => quitter(p), "lien")];
  }
  // Compte la partie une seule fois, même si on rouvre l'app. Les robots et le téléphone partagé ne comptent pas.
  function cloturer(p) {
    const E = p.s.etat; if (p.clos || p.s.local || !E.joueurs.some(j => j.id === p.s.moi)) return; p.clos = true;
    if (memo.lire("comptee") !== E.id) { memo.ecrire("comptee", E.id); Compte.terminer(JEU, E.gagnants.includes(p.s.moi), { role: E.joueurs.find(j => j.id === p.s.moi).role }).catch?.(() => {}); }
    try { if (typeof Passe !== "undefined") p.bilan.replaceChildren(Passe.bilan()); } catch (x) { console.warn(x); }
  }

  // ---------- Discussion écrite (à distance)
  const canalOuvert = p => p.col || p.s.local || !moiDans(p) ? null : Arbitre.fil(p.s.etat, p.s.prive, p.s.moi);
  function dessinerFil(p, nom) {
    p.fil.hidden = !nom; if (!nom) return;
    if (p.nomFil !== nom) {
      p.nomFil = nom; p.cleFil = null; p.messages = el("div", { class: "messages", "aria-live": "polite" });
      const champ = el("input", { class: "champ", maxlength: 160, placeholder: { village: "Écrire au village", loups: "Écrire à la meute", morts: "Écrire aux autres morts" }[nom], "aria-label": "Message", autocomplete: "off", enterkeyhint: "send" });
      p.fil.replaceChildren(p.messages, el("form", { onsubmit: ev => { ev.preventDefault(); const texte = champ.value.trim(); if (!texte) return; champ.value = ""; p.s.agir("dire", { texte }).catch(() => { champ.value = texte; alerter("Message non envoyé."); }); } }, champ, el("button", { class: "btn fort", "aria-label": "Envoyer", html: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3.500 22 12 3 20.500 6 13l9-1-9-1Z"/></svg>' })));
    }
    const l = p.s.canaux[nom]?.fil ?? [], cle = JSON.stringify(l); if (cle === p.cleFil) return; p.cleFil = cle;
    p.messages.replaceChildren(...l.map(x => el("p", { class: x.de === p.s.moi ? "moi" : "" }, x.de !== p.s.moi && el("b", {}, nomDe(p, x.de)), x.texte))); p.messages.scrollTop = 1e6;
  }

  // ---------- Options pendant la partie
  function options(p) {
    const E = p.s.etat; if (!E?.etape) return;
    const f = feuille("La partie", []), z = f.querySelector(".panneau"), sur = (texte, sure, action) => { let ok = false; return bouton(texte, ev => { if (!ok) { ok = true; ev.currentTarget.textContent = sure; return; } f.sortir(); action(); }); };
    const voix = bouton("", () => { Narrateur.couper(!Narrateur.coupe()); nommer(); }), nommer = () => { voix.textContent = Narrateur.coupe() ? "Remettre la voix de la narratrice" : "Couper la voix de la narratrice"; }; nommer();
    z.append(el("div", { class: "pile" }, voix, bouton("Les rôles de la partie", () => { f.sortir(); lesCartes(E.composition); }),
      !p.s.local && bouton("Mettre sur une TV", () => { f.sortir(); feuille("Mettre sur une TV", [aideTV(p.s), el("p", { class: "note" }, "La TV montre seulement ce que tout le monde a le droit de voir.")]); }),
      p.arbitre && E.etape.nom !== "fin" && [bouton(E.pause ? "Reprendre" : "Mettre en pause", () => { f.sortir(); p.arbitre.commande("pause"); }), sur("Passer cette étape", "Confirmer : passer sans attendre", () => { Narrateur.taire(); p.arbitre.commande("passer"); }),
        !p.s.robots && bouton("Retirer un joueur", () => { f.sortir(); const g = feuille("Retirer un joueur", [el("p", { class: "note" }, "Il meurt tout de suite, sans utiliser son pouvoir."), el("div", { class: "pile" }, vivants(p.s.etat).map(id => sur(nomDe(p, id), `Confirmer : retirer ${nomDe(p, id)}`, () => { g.sortir(); p.arbitre.commande("partir", id); })))]); })],
      sur("Quitter la partie", "Confirmer : quitter", () => quitter(p))));
  }
  function quitter(p) { p.s.quitter(); arreter(); ESSAI ? robots() : accueil(); }

  // Partie avec des bots et une TV simulée : commun/essai.html montre tv.html au-dessus de cette page, sans réseau.
  if (ESSAI) window.essaiTV = o => {
    const dire = (nom, ...v) => { try { o[nom]?.(...v); } catch (x) { console.error(x); } }; let vu = null, gens = null;
    const T = { code: "ESSAI", gens: [], lent: false, lien: "direct", phase: "attente", etat: {}, maintenant: () => Date.now(), envoyer: (d, type, data) => partie?.s.recevoirTV?.({ de: "tv", type, data }), vif() {}, fermer() {} };
    setInterval(() => {
      const s = partie?.s, e = s?.etat?.etape ? s.etat : null; if (s && gens !== s.joueurs) { gens = s.joueurs; T.gens = gens.map(j => ({ id: j.id, pseudo: j.pseudo, photo: j.photo })); dire("gens", T.gens); }
      if (e !== vu) { vu = e; T.phase = e ? "jeu" : "attente"; T.etat = e ?? {}; dire("etat", T.etat, T.phase); }
    }, 60);
    return T;
  };
  if (ESSAI) robots();
  else accueil();
  if (new URLSearchParams(location.search).get("code")) enLigne();
})();
