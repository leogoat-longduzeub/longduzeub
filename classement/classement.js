// L'onglet Classement : podium, tableau et médailles du groupe. À charger après passe.js et l'objet Onglets du menu.
//   Classement.page(element)  -> remplit l'élément, à rappeler à chaque ouverture
const Classement = (() => {
  const { el } = Passe;
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
  const metaux = { or: ["#fff1c9", "#dfb566", "#8a5a16", "#4e300a"], argent: ["#ffffff", "#c9ccd4", "#70747f", "#3a3d45"], bronze: ["#f6d3b8", "#bf7a4a", "#6b3517", "#3b1c0a"], eteint: ["#3f3f47", "#34343c", "#2a2a31", "#6a6a74"] };
  let numero = 0;
  function medaille(metal, dessin) {
    const [a, b, c, d] = metaux[metal], id = "med" + ++numero, off = metal === "eteint";
    return `<svg viewBox="0 0 64 76" aria-hidden="true"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<path d="M14 0H30L38 28H24Z" fill="${off ? "#2c2c33" : "#5b1024"}"/><path d="M50 0H34L26 28H40Z" fill="${off ? "#33333b" : "#7d1c3a"}"/>
<circle cx="32" cy="48" r="26" fill="url(#${id})"/><circle cx="32" cy="48" r="20.5" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="2"/>
<g transform="translate(32 48)" fill="${d}">${dessin}</g>${off ? "" : '<path d="M12 40Q16 28 28 25" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>'}</svg>`;
  }
  const chiffre = n => `<text y="9" text-anchor="middle" font-family="Host Grotesk,sans-serif" font-weight="700" font-size="26">${n}</text>`;
  const D = {
    de: '<path fill-rule="evenodd" d="M-8-11H8A3 3 0 0 1 11-8V8A3 3 0 0 1 8 11H-8A3 3 0 0 1-11 8V-8A3 3 0 0 1-8-11ZM-5.5-8A2.5 2.5 0 1 0-5.5-3 2.5 2.5 0 1 0-5.5-8ZM5.5 3A2.5 2.5 0 1 0 5.5 8 2.5 2.5 0 1 0 5.5 3ZM0-2.5A2.5 2.5 0 1 0 0 2.5 2.5 2.5 0 1 0 0-2.5Z"/>',
    etoile: '<path d="M0-13 3.8-4.6 13-3.7 6 2.5 8.1 11.5 0 6.7-8.1 11.5-6 2.5-13-3.7-3.8-4.6Z"/>',
    coupe: '<path d="M-8-12H8V-9H13C13-2 10 2 6 3 5 5 3 6 2 6.5V9H7V12H-7V9H-2V6.5C-3 6-5 5-6 3-10 2-13-2-13-9H-8ZM-8-6H-10C-9.5-3-8.5-1.5-7.5-1ZM8-6V-1C8.5-1.5 9.5-3 10-6Z"/>',
    trois: '<circle cy="-7" r="5.5"/><path d="M-12 11-6 1 0 11ZM2 2H11V11H2Z"/>',
    masque: '<path fill-rule="evenodd" d="M-13-6Q0-11 13-6 13 7 6 7 2 7 0 2-2 7-6 7-13 7-13-6ZM-9-2Q-5-5-2-1-6 2-9-2ZM9-2Q5-5 2-1 6 2 9-2Z"/>',
    loup: '<path fill-rule="evenodd" d="M-11-12-4-6H4L11-12 11 1 0 12-11 1ZM-7-1-2 2-3 3-7 1ZM7-1 2 2 3 3 7 1Z"/>',
    pas: '<path d="M2-13 9-9 4-3 9 1 7 4-1-1-4 5-12 7-12 3-7 2-3-6-8-5-8-9 0-10ZM1 3 5 6 3 13H-1L1 7-3 5Z"/>',
    flamme: '<path d="M0-13C2-6 10-3 9 5 8 10 4 12 0 12-5 12-9 9-9 4-9-1-5-2-5-7-2-6-1-4-1-2 1-5 1-9 0-13Z"/>',
    couronne: '<path d="M-12 8-13-7-6-2 0-11 6-2 13-7 12 8Z"/>',
    horloge: '<path fill-rule="evenodd" d="M0-12A12 12 0 1 0 0 12 12 12 0 1 0 0-12ZM-1.5-8H1.5V-1L6 3 4 5-1.5 1Z"/>',
  };
  const de = (j, nom, champ) => Number(j.stats?.[nom]?.[champ]) || 0;
  const MEDAILLES = [
    ["Premier lancer", "Jouer une partie", "bronze", D.de, (j, t) => t.p, 1],
    ["Première victoire", "Gagner une partie", "bronze", D.etoile, (j, t) => t.v, 1],
    ["Touche-à-tout", "Jouer à 3 jeux différents", "bronze", D.trois, j => Passe.jeux(j).filter(([, s]) => s?.p > 0).length, 3],
    ["Pilier du groupe", "Jouer 25 parties", "argent", D.horloge, (j, t) => t.p, 25],
    ["Dix sur dix", "Gagner 10 parties", "argent", D.coupe, (j, t) => t.v, 10],
    ["Maître espion", "Gagner 10 parties d'Undercover", "argent", D.masque, j => de(j, "Undercover", "v"), 10],
    ["Chef de meute", "Gagner 10 parties de Loup-garou", "argent", D.loup, j => de(j, "Loup-garou", "v"), 10],
    ["Insaisissable", "Gagner 10 parties de Fugitif", "argent", D.pas, j => de(j, "Fugitif", "v"), 10],
    ["Main chaude", "Gagner 6 parties sur 10, après 10 parties", "or", D.flamme, (j, t) => t.p >= 10 && t.v / t.p >= .6 ? 1 : 0, 1],
    ["Cent parties", "Jouer 100 parties", "or", D.de, (j, t) => t.p, 100],
    ["Cinquante victoires", "Gagner 50 parties", "or", D.coupe, (j, t) => t.v, 50],
    ["Passe terminé", "Atteindre le niveau 30", "or", D.couronne, j => Passe.niveau(j), 30],
  ].map(([nom, but, metal, dessin, compte, cible]) => ({ nom, but, metal, dessin, compte, cible }));
  // Une médaille pour chacun des autres jeux, avec son objet au milieu : [nom, jeu dans les statistiques, dossier].
  MEDAILLES.splice(8, 0, ...[["Agent de l'ombre", "Mission secrète", "mission-secrete"], ["Fin psychologue", "Qui de nous", "qui-de-nous"], ["Perceur de coffres", "Braquage", "braquage"], ["Œil de lynx", "Chasse photo", "chasse-photo"], ["Dernier debout", "Tueur", "tueur"], ["Plume rapide", "Petit bac express", "petit-bac"],
    ["Démineur", "La bombe", "la-bombe"], ["Pinocchio", "Le menteur", "menteur"], ["Bête à concours", "Tournoi", "tournoi"], ["Message brouillé", "Dessin téléphoné", "dessin-telephone"], ["Télépathe", "Longueur d'onde", "longueur-onde"], ["Tout bien rangé", "Le bon ordre", "bon-ordre"], ["Réflexes d'acier", "Mini-jeux en rafale", "rafale"], ["Dans le mille", "Le plus proche", "plus-proche"], ["Commandant", "Bataille de tanks", "tanks"], ["Pied au plancher", "Course de fous", "course"], ["Coup de crayon", "Dessin en direct", "dessin"],
  ].map(([nom, jeu, objet]) => ({ nom, but: `Gagner ${jeu === "Tueur" ? 2 : 5} fois : ${jeu}`, metal: "argent", dessin: "", objet: `commun/objets/${objet}.png`, compte: j => de(j, jeu, "v"), cible: jeu === "Tueur" ? 2 : 5 })));

  function vitrine(j) {
    const t = Compte.total(j), ul = el("ul", "cl-medailles");
    let gagnees = 0;
    for (const m of MEDAILLES) {
      const n = Math.min(m.cible, m.compte(j, t)), ok = n >= m.cible, li = el("li", ok ? "" : "ferme"); if (ok) gagnees++;
      const rond = medaille(ok ? m.metal : "eteint", m.dessin); li.innerHTML = m.objet ? `<span class="objet">${rond}<img src="${m.objet}" alt="" loading="lazy"></span>` : rond;
      li.append(el("b", "", m.nom), el("small", "", ok ? "Gagnée" : m.cible > 1 ? `${m.but} (${n}/${m.cible})` : m.but));
      ul.append(li);
    }
    return { ul, gagnees };
  }

  function fiche(j) {
    const t = Compte.total(j), haut = el("div", "cl-fiche"), titre = Passe.trouver("titre", j), fond = Passe.trouver("fond", j);
    if (fond) haut.style.backgroundImage = `url("${Passe.image(fond)}")`;
    haut.append(Passe.avatar(j, 92), el("h2", "", j.pseudo), el("p", "", (titre ? titre.nom + ", " : "") + `niveau ${Passe.niveau(j)}`));
    const c = el("p", "", t.p ? `${pl(t.v, "victoire")} en ${pl(t.p, "partie")}, ${t.taux} % de réussite` : "Pas encore de partie");
    const v = vitrine(j), f = face(j);
    Passe.fenetre(haut, c, ...(f ? [el("h3", "", "Contre toi"), f] : []), el("h3", "", `Médailles : ${v.gagnees} sur ${MEDAILLES.length}`), v.ul);
  }

  // Les face-à-face avec ce joueur, vus de ce téléphone. Un joueur qui a changé de téléphone garde ses anciens numéros.
  function face(j) {
    if (j.toi) return null; const f = Compte.moi().stats._face ?? {}, l = {};
    for (const id of [j.id, ...Object.keys(j.stats?._anciens ?? {})]) for (const [jeu, [v, d]] of Object.entries(f[id]?.j ?? {})) { const x = l[jeu] ??= [0, 0]; x[0] += v; x[1] += d; }
    const t = Object.entries(l).filter(([, [v, d]]) => v + d > 0).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0, 4); if (!t.length) return null;
    const ul = el("ul", "cl-face"); for (const [jeu, [v, d]] of t) ul.append(el("li", "", v === d ? `${jeu} : égalité, ${v} partout` : `${jeu} : ${v > d ? "tu gagnes" : j.pseudo + " gagne"} ${Math.max(v, d)} fois sur ${v + d}`)); return ul;
  }

  // Les soirées de ce téléphone, notées par commun/salon.js.
  function soirees() {
    let l = []; try { l = JSON.parse(localStorage.getItem("longduzeub.soirees")) ?? []; } catch {} if (!l.length) return null;
    const s = el("section", "cl-soirees"), ul = el("ul"); s.append(el("h2", "", "Nos soirées"), ul);
    for (const x of l.slice(-10).reverse()) {
      const li = el("li"), pts = {}; for (const g of x.jeux) for (const n of g.g) pts[n] = (pts[n] ?? 0) + 1; const haut = Math.max(0, ...Object.values(pts)), rois = Object.keys(pts).filter(n => pts[n] === haut);
      li.append(el("b", "", new Date(x.t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/^./, c => c.toUpperCase())), el("small", "", x.gens.join(", ")));
      for (const g of x.jeux) li.append(el("small", "", `${g.nom} : ${g.g.length ? g.g.join(", ") : "personne n'a gagné"}`)); if (haut > 1) li.append(el("small", "", `Meilleur de la soirée : ${rois.join(", ")}`)); li.dataset.code = x.c; ul.append(li);
    }
    // « Voir l'album » sous les soirées qui en ont un sur ce téléphone.
    Album.codes().then(c => { for (const li of ul.children) if (c.has(li.dataset.code)) { const b = el("button", "btn", "Voir l'album"); b.type = "button"; b.onclick = () => Album.ouvrir(li.dataset.code); li.append(b); } }).catch(() => {});
    return s;
  }

  let filtre = "", tour = 0, duMois = false;
  async function page(ou) {
    const moi = ++tour, corps = el("div");
    ou.replaceChildren(el("h1", "passe-titre", "Classement"), corps);
    corps.append(el("p", "passe-aide", "Chargement du groupe…"));
    let joueurs, panne = false;
    try { joueurs = await Compte.joueurs(); }
    catch { panne = true; const m = Compte.moi(); joueurs = m.pseudo ? [{ ...m, toi: true }] : []; }
    if (moi === tour) dessiner(corps, joueurs, panne);
  }

  function dessiner(corps, joueurs, panne) {
    const m0 = Compte.mois(), mensuel = (j, n) => { const v = j.stats?._mois; return v?.n === m0 ? (n ? [v.j?.[n]] : Object.values(v.j ?? {})).reduce((t, x) => ({ p: t.p + (Number(x?.[0]) || 0), v: t.v + (Number(x?.[1]) || 0) }), { p: 0, v: 0 }) : { p: 0, v: 0 }; };
    const noms = [...new Set(joueurs.flatMap(j => Passe.jeux(j).filter(([, s]) => s?.p > 0).map(([n]) => n)))].sort((a, b) => a.localeCompare(b, "fr"));
    if (filtre && !noms.includes(filtre)) filtre = "";
    const score = j => duMois ? mensuel(j, filtre) : filtre ? { v: de(j, filtre, "v"), p: de(j, filtre, "p") } : Compte.total(j);
    const l = joueurs.map(j => ({ j, ...score(j) })).filter(x => !filtre && !duMois || x.p).sort((a, b) => b.v - a.v || a.p - b.p || a.j.pseudo.localeCompare(b.j.pseudo, "fr"));
    l.forEach((x, i) => { const a = l[i - 1]; x.rang = a && a.v === x.v && a.p === x.p ? a.rang : i + 1; });
    corps.replaceChildren();
    if (panne) corps.append(el("p", "passe-aide", "Impossible de charger tes amis. Vérifie ta connexion, puis rouvre cet onglet."));
    const quand = el("div", "cl-filtres"); quand.setAttribute("role", "group"); quand.setAttribute("aria-label", "Période");
    for (const [t, v] of [["Depuis toujours", false], ["Ce mois-ci", true]]) { const b = el("button", "", t); b.type = "button"; b.setAttribute("aria-pressed", v === duMois); b.onclick = () => { duMois = v; dessiner(corps, joueurs, panne); }; quand.append(b); }
    if (noms.length) corps.append(quand);
    if (!l.length && duMois) { corps.append(el("p", "passe-aide", "Aucune partie ce mois-ci. La première victoire prend la tête du classement.")); return; }
    if (!l.length) {
      corps.append(el("p", "passe-aide", "Personne au classement pour l'instant. Choisis ton pseudo pour y entrer."), lien("Choisir mon pseudo"), exemple());
      return;
    }
    if (noms.length) {
      const f = el("div", "cl-filtres"); f.setAttribute("role", "group"); f.setAttribute("aria-label", "Jeu classé");
      for (const n of ["", ...noms]) {
        const b = el("button", "", n || "Tous les jeux"); b.type = "button"; b.setAttribute("aria-pressed", n === filtre);
        b.onclick = () => { filtre = n; dessiner(corps, joueurs, panne); }; f.append(b);
      }
      corps.append(f);
    }
    if (!noms.length) corps.append(exemple());
    // Podium : seulement ceux qui ont gagné au moins une partie.
    const tete = l.filter(x => x.v > 0).slice(0, 3);
    if (tete.length) {
      const pod = el("ol", "cl-podium");
      tete.forEach((x, i) => {
        const li = el("li", "p" + (i + 1)), b = el("button"), s = el("span", "cl-marche");
        s.innerHTML = medaille(["or", "argent", "bronze"][x.rang - 1] ?? "bronze", chiffre(x.rang));
        b.type = "button"; b.onclick = () => fiche(x.j);
        b.append(Passe.avatar(x.j, i ? 62 : 82), el("b", "", x.j.pseudo), el("small", "", pl(x.v, "victoire")), s); li.append(b); pod.append(li);
      });
      corps.append(pod);
    }
    const t = el("table", "cl-tableau"), h = el("thead"), c = el("tbody"), hr = el("tr");
    t.setAttribute("role", "table"); h.setAttribute("role", "rowgroup"); c.setAttribute("role", "rowgroup"); hr.setAttribute("role", "row");
    for (const n of ["Rang", "Joueur", "Victoires", "Parties"]) { const e = el("th", "", n); e.setAttribute("role", "columnheader"); hr.append(e); }
    h.append(hr); t.append(h, c);
    for (const x of l) {
      const tr = el("tr", x.j.toi ? "toi" : ""), fond = Passe.trouver("fond", x.j), titre = Passe.trouver("titre", x.j);
      tr.setAttribute("role", "row");
      if (fond) tr.style.backgroundImage = `linear-gradient(#0003,#0003),url("${Passe.image(fond)}")`;
      const q = el("td"), b = el("button"), n = el("span");
      b.type = "button"; b.onclick = () => fiche(x.j);
      n.append(el("b", "", x.j.pseudo + (x.j.toi ? " (toi)" : "")), el("small", "", `Niv. ${Passe.niveau(x.j)}` + (titre ? `, ${titre.nom}` : "")));
      b.append(Passe.avatar(x.j, 40), n); q.append(b);
      tr.append(el("td", "", x.rang), q, el("td", "", x.v), el("td", "", x.p));
      for (const e of tr.children) e.setAttribute("role", "cell");
      c.append(tr);
    }
    corps.append(t);
    if (joueurs.length < 2 && !panne) corps.append(el("p", "passe-aide", "Il n'y a que toi au classement. Crée le groupe ou entre son code pour affronter tes amis."), lien("Aller au groupe"));
    const m = joueurs.find(j => j.toi);
    if (m) { const v = vitrine(m); corps.append(el("h2", "", `Mes médailles : ${v.gagnees} sur ${MEDAILLES.length}`), v.ul); }
    const nuits = soirees(); if (nuits) corps.append(nuits);
  }
  // Avant la première partie : à quoi ressemblera le podium.
  function exemple() {
    const s = el("section", "cl-exemple"), pod = el("ol", "cl-podium"); s.append(el("p", "passe-aide", "Voilà à quoi ressemblera votre podium après la première partie. Ce sont des joueurs inventés."), pod);
    [["Zoé", 7], ["Max", 5], ["Léo", 3]].forEach(([pseudo, v], i) => { const li = el("li", "p" + (i + 1)), b = el("div", "cl-place"), m = el("span", "cl-marche"); m.innerHTML = medaille(["or", "argent", "bronze"][i], chiffre(i + 1)); b.append(Passe.avatar({ pseudo }, i ? 62 : 82), el("b", "", pseudo), el("small", "", pl(v, "victoire")), m); li.append(b); pod.append(li); });
    return s;
  }
  const lien = t => { const a = el("a", "passe-fort", t); a.href = "#profil"; return a; };
  return { page };
})();

// Les onglets du menu et le bloc du Profil.
if (typeof Onglets !== "undefined") {
  const icone = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  Onglets.ajouter({ id: "classement", nom: "Classement", icone: icone('<rect x="2" y="12" width="6" height="9" rx="1.5"/><rect x="9" y="4" width="6" height="17" rx="1.5"/><rect x="16" y="9" width="6" height="12" rx="1.5"/>'), afficher: Classement.page });
  Onglets.ajouter({ id: "passe", nom: "Passe", icone: icone('<path d="M12 2 15 8.500 22 9.400 16.900 14.200 18.200 21.200 12 17.800 5.800 21.200 7.100 14.200 2 9.400 9 8.500Z"/>'), afficher: Passe.page });
  Onglets.profil?.(ou => ou.replaceChildren(Passe.resume()));
}
