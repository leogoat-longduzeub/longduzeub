// Le passe de combat : expérience, niveaux, récompenses. Gratuit, tout se débloque en jouant.
// À charger après compte.js, avec cosmetiques.css. Pour un jeu :
//   Compte.terminer("Undercover", true)   -> suffit à gagner de l'expérience
//   Passe.bonus(20)                       -> expérience en plus, facultatif (50 au maximum)
//   element.append(Passe.bilan())         -> expérience gagnée, à montrer en fin de partie
//   Passe.defis()                         -> les trois défis de la semaine, les mêmes pour tout le monde
//   Passe.DESSINS                         -> les dessins à choisir comme photo de profil, certains gagnés avec le niveau
//   Passe.skin("undercover", joueur)      -> null, ou { id, nom, image } ("undercover", "loup-garou", "fugitif")
// L'expérience se calcule à partir des statistiques : rien d'autre à enregistrer.
const Passe = (() => {
  const PAR_PARTIE = 60, PAR_VICTOIRE = 60, MAX = 30;
  const TYPES = { contour: "Contour", fond: "Fond de profil", titre: "Titre", undercover: "Carte Undercover", "loup-garou": "Carte Loup-garou", fugitif: "Pion du Fugitif", dessin: "Dessin de profil" };

  /* ---------- Récompenses, dans l'ordre des niveaux ---------- */
  const RECOMPENSES = [
    ["contour", "neon", "Néon vert"], ["titre", "sang-neuf", "Sang neuf"], ["undercover", "dossier", "Dossier secret"],
    ["fond", "etoiles", "Nuit étoilée"], ["fugitif", "fantome", "Fantôme"], ["loup-garou", "griffes", "Griffes"],
    ["contour", "perles", "Perles"], ["titre", "bluff", "As du bluff"], ["fugitif", "renard", "Renard"],
    ["contour", "pions", "Pions de couleur"],
    ["undercover", "empreinte", "Empreinte"], ["fond", "confettis", "Confettis"], ["loup-garou", "village", "Village endormi"],
    ["titre", "introuvable", "Introuvable"], ["contour", "radar", "Radar"], ["fugitif", "fusee", "Fusée"],
    ["undercover", "espion", "Agent double"], ["contour", "ronces", "Ronces"], ["fond", "foret", "Forêt de nuit"],
    ["contour", "oreilles", "Oreilles de loup"],
    ["loup-garou", "yeux", "Yeux jaunes"], ["titre", "bete", "Bête de jeu"], ["fugitif", "ovni", "Soucoupe"],
    ["contour", "lauriers", "Lauriers"], ["contour", "flammes", "Flammes"], ["undercover", "oeil", "Troisième œil"],
    ["fond", "vagues", "Vagues d'or"], ["loup-garou", "lune", "Pleine lune"], ["titre", "legende", "Légende du groupe"],
    ["contour", "couronne", "Couronne"],
  ].map(([type, id, nom], i) => ({ type, id, nom, niveau: i + 1 }));
  // Les dessins de profil : [fichier, nom, niveau]. Une fois choisi, le dessin devient la photo du joueur, donc on le voit dans les 15 jeux et sur la TV.
  const DESSINS = [
    ...[["fugitif", "Baskets"], ["petit-bac", "Petit bac"], ["dessin", "Dessin"], ["bon-ordre", "Bon ordre"], ["course", "Course"], ["tanks", "Tank"]].map(([f, n]) => [`commun/objets/${f}.png`, n, 1]),
    ["commun/objets/chasse-photo.png", "Photo", 2], ["commun/objets/undercover.png", "Chapeau", 3], ["undercover/personnages/mime.png", "Mime", 5], ["commun/objets/plus-proche.png", "Cible", 6], ["undercover/personnages/bouffon.png", "Bouffon", 8],
    ["commun/objets/qui-de-nous.png", "Qui de nous", 9], ["undercover/personnages/amoureux.png", "Amoureux", 11], ["commun/objets/rafale.png", "Rafale", 13], ["undercover/personnages/fantome.png", "Fantôme", 15], ["commun/objets/braquage.png", "Coffre", 17],
    ["undercover/personnages/juge.png", "Juge", 19], ["commun/objets/mission-secrete.png", "Mission", 21], ["undercover/personnages/vengeur.png", "Vengeur", 23], ["commun/objets/tueur.png", "Tueur", 25], ["undercover/personnages/blanc.png", "Mister White", 27], ["commun/objets/loup-garou.png", "Loup-garou", 29],
  ].map(([f, nom, niveau]) => ({ f, nom, niveau, type: "dessin" }));
  const DOSSIER = new URL(".", document.currentScript.src).href;
  const image = r => r.type === "titre" ? null : r.type === "dessin" ? new URL("../" + r.f, DOSSIER).href : `${DOSSIER}images/${r.id}.${r.type === "contour" || r.type === "fugitif" ? "png" : "jpg"}`;

  /* ---------- Expérience et choix ---------- */
  const nombre = n => Math.max(0, Math.floor(Number(n) || 0));
  const jeux = j => Object.entries(j?.stats ?? {}).filter(([n]) => !n.startsWith("_"));
  const porte = (type, j) => type in (j?.style ?? {}) ? j.style[type] : j?.style?.skins?.[type];
  const xp = (j = Compte.moi()) => jeux(j).reduce((t, [, s]) => t + nombre(s?.p) * PAR_PARTIE + nombre(s?.v) * PAR_VICTOIRE + Math.min(nombre(s?.x), nombre(s?.p) * 240), nombre(j?.passe?.bonus));
  const cout = n => 100 + 10 * (n - 1);
  function progres(total) {
    let niveau = 1;
    while (niveau < MAX && total >= cout(niveau)) total -= cout(niveau++);
    return { niveau, fait: niveau === MAX ? 1 : total, but: niveau === MAX ? 1 : cout(niveau), fini: niveau === MAX };
  }
  const niveau = j => progres(xp(j)).niveau;
  const manque = n => { let t = 0; for (let i = 1; i < n; i++) t += cout(i); return Math.max(0, t - xp()); };
  // Ne renvoie que des récompenses connues : les données des autres téléphones ne sont pas sûres.
  const trouver = (type, j = Compte.moi()) => RECOMPENSES.find(r => r.type === type && r.id === porte(type, j)) ?? null;
  function skin(type, j) { const r = trouver(type, j); return r && { id: r.id, nom: r.nom, image: image(r) }; }

  const essai = () => typeof Essai !== "undefined" && Essai.actif;
  const bonus = n => essai() ? Promise.resolve() : Compte.changerPasse({ bonus: nombre(Compte.moi().passe?.bonus) + Math.min(50, nombre(n)) });

  /* ---------- Défis de la semaine ---------- */
  const somme = (j, i) => Object.values(j).reduce((t, x) => t + nombre(x?.[i]), 0), SANS_TV = ["Undercover", "Loup-garou", "Mission secrète", "Qui de nous", "Braquage", "Chasse photo", "Petit bac express", "Le plus proche", "Fugitif", "La bombe", "Le menteur", "Longueur d'onde", "Dessin téléphoné"];
  const JOUER = [["Jouer à 3 jeux différents", j => Object.keys(j).length, 3], ["Jouer 6 parties", j => somme(j, 0), 6], ["Jouer à 4 jeux différents", j => Object.keys(j).length, 4], ["Jouer 8 parties", j => somme(j, 0), 8]];
  const GAGNER = [["Gagner 3 parties", j => somme(j, 1), 3], ["Gagner à 2 jeux différents", j => Object.values(j).filter(x => x?.[1]).length, 2], ["Gagner 4 parties", j => somme(j, 1), 4]];
  function defis(m = Compte.moi()) {
    const n = Compte.semaine(), v = m.stats._semaine, j = v?.n === n ? v.j ?? {} : {}, jeu = SANS_TV[n % SANS_TV.length];
    return [JOUER[n % JOUER.length], GAGNER[n % GAGNER.length], [`Gagner une partie de ${jeu}`, x => nombre(x[jeu]?.[1]), 1]].map(([nom, compte, but], i) => ({ nom, but, fait: Math.min(but, compte(j)), prix: i === 2 ? 100 : 80, cle: `${n}.${i}` }));
  }
  // Après chaque partie : les défis réussis rapportent leur expérience, une seule fois.
  let reussis = [];
  Compte.apresPartie(() => {
    const p = Compte.moi().passe ?? {}, n = Compte.semaine() + ".", deja = (p.defis ?? []).filter(c => c.startsWith(n)), neufs = defis().filter(d => d.fait >= d.but && !deja.includes(d.cle)); reussis = neufs;
    if (neufs.length) Compte.changerPasse({ defis: [...deja, ...neufs.map(d => d.cle)], bonus: nombre(p.bonus) + neufs.reduce((t, d) => t + d.prix, 0) });
  });
  function listeDefis() {
    const ul = el("ul", "passe-defis");
    for (const d of defis()) { const li = el("li", d.fait >= d.but ? "fait" : ""), t = el("div"); t.append(el("b", "", d.nom), el("small", "", d.fait >= d.but ? "Réussi" : `${d.fait} sur ${d.but}`)); li.append(t, el("span", "", `+${d.prix} XP`)); ul.append(li); }
    return ul;
  }

  const PROFIL = ["contour", "fond", "titre"];
  function porter(r, oui) {
    const id = oui ? r.id : "";
    Compte.changerStyle(PROFIL.includes(r.type) ? { [r.type]: id } : { skins: { ...Compte.moi().style?.skins, [r.type]: id } });
  }

  /* ---------- Affichage ---------- */
  const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
  const dessin = src => { const i = new Image(); i.alt = ""; i.src = src; return i; };

  function avatar(j, taille = 48) {
    const e = el("span", "passe-avatar"); e.style.setProperty("--t", taille + "px");
    e.append(Compte.avatar(j)); return e;
  }
  function barre(p) {
    const b = el("div", "passe-barre"), i = el("i");
    b.setAttribute("role", "progressbar"); b.setAttribute("aria-label", "Progression du niveau"); b.setAttribute("aria-valuemax", p.but); b.setAttribute("aria-valuenow", p.fait);
    i.style.width = 100 * p.fait / p.but + "%"; b.append(i); return b;
  }
  function apercu(r, grand) {
    const e = el("span", "passe-apercu " + r.type + (grand ? " grand" : ""));
    if (r.type === "titre") e.append(el("b", "", r.nom));
    else if (r.type === "contour") { const m = Compte.moi(); e.append(avatar({ pseudo: m.pseudo, photo: m.photo, style: { contour: r.id } }, grand ? 128 : 52)); }
    else e.append(dessin(image(r)));
    return e;
  }

  // Résumé pour l'onglet Profil.
  function resume() {
    const e = el("section", "passe-bilan"), p = progres(xp()), h = el("div", "passe-ligne"), a = el("a", "passe-fort", "Changer mon style");
    h.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", p.fini ? "Tout est débloqué" : `${p.fait} / ${p.but} XP`));
    a.href = "#passe"; e.append(h, barre(p), a); return e;
  }

  const VU = "longduzeub.passe.vu";
  function bilan() {
    if (essai()) return el("section", "passe-bilan", "Partie d'essai avec des bots : rien n'est compté.");
    let vu = 0; try { vu = nombre(localStorage.getItem(VU)); localStorage.setItem(VU, xp()); } catch {}
    const total = xp(), avant = progres(Math.min(vu, total)), p = progres(total), gain = Math.max(0, total - vu);
    const e = el("section", "passe-bilan"), haut = el("div", "passe-ligne"), b = barre(p);
    haut.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", gain ? `+${gain} XP` : p.fini ? "Passe terminé" : `${p.fait} / ${p.but} XP`));
    e.append(haut, b);
    const fin = b.firstChild.style.width;
    b.firstChild.style.width = p.niveau > avant.niveau ? "0%" : 100 * avant.fait / avant.but + "%";
    setTimeout(() => { b.firstChild.style.width = fin; }, 60);
    for (const d of reussis) e.append(el("p", "passe-defi", `Défi réussi : ${d.nom.toLowerCase()}, +${d.prix} XP`)); reussis = [];
    const gagnees = [...RECOMPENSES, ...DESSINS].filter(r => r.niveau > avant.niveau && r.niveau <= p.niveau).sort((a, b) => a.niveau - b.niveau);
    if (gagnees.length) setTimeout(() => { if (e.isConnected) ouverture(gagnees.at(-1), p.niveau); }, 2100);
    if (p.niveau > avant.niveau) Sons.jouer("niveau", { dans: 1.9 });
    if (gagnees.length) {
      e.append(el("p", "", gagnees.length > 1 ? "Récompenses débloquées" : "Récompense débloquée"));
      const l = el("div", "passe-gains");
      for (const r of gagnees.slice(-3)) { const c = el("div"); c.append(apercu(r), el("small", "", r.nom)); l.append(c); }
      e.append(l);
    }
    if (typeof Salon !== "undefined") Salon.apresBilan?.(e);
    return e;
  }

  // Un niveau de plus : la récompense s'ouvre en plein écran, une fois.
  function ouverture(r, n) {
    if (document.querySelector("dialog[open]")) return;
    const d = el("dialog", "passe-ouverture"), ok = el("button", "passe-fort", r.type === "dessin" ? "En faire ma photo" : "Porter"), non = el("button", "passe-fermer", "Plus tard"), a = apercu(r, true);
    for (const b of [ok, non]) b.type = "button";
    ok.onclick = () => { if (r.type === "dessin") prendre(r).catch(() => {}); else porter(r, true); Sons.jouer("piece"); d.close(); }; non.onclick = () => d.close(); d.onclose = () => d.remove();
    const c = el("div"); c.append(el("small", "", `Niveau ${n}`), a, el("h2", "", r.nom), el("p", "", TYPES[r.type]), ok, non); d.append(c); document.body.append(d); d.showModal(); Sons.jouer("bonus");
  }

  // Un dessin sur la couleur du joueur, transformé en photo de profil.
  async function prendre(r) {
    const i = new Image(), t = document.createElement("canvas"), c = t.getContext("2d"); i.src = image(r); await i.decode(); t.width = t.height = 256;
    c.fillStyle = Compte.couleur(Compte.moi()); c.fillRect(0, 0, 256, 256); const e = Math.min(206 / i.naturalWidth, 206 / i.naturalHeight), w = i.naturalWidth * e, h = i.naturalHeight * e; c.drawImage(i, (256 - w) / 2, (256 - h) / 2, w, h);
    Compte.changerStyle({ dessin: r.f }); await Compte.modifier({ photo: t.toDataURL("image/jpeg", .86) });
  }

  function fenetre(...contenu) {
    const d = el("dialog", "passe-fenetre"), f = el("button", "passe-fermer", "Fermer");
    f.type = "button"; f.onclick = () => d.close();
    d.append(...contenu, f); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => d.remove();
    document.body.append(d); d.showModal(); d.scrollTop = 0; return d;
  }

  const CADENAS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm2.5 0h5V7a2.5 2.5 0 0 0-5 0Z"/></svg>';

  function page(ou) {
    const moi = Compte.moi(), p = progres(xp()), fond = trouver("fond"), titre = trouver("titre");
    const haut = el("section", "passe-haut"), qui = el("div", "passe-qui"), noms = el("div");
    if (fond) haut.style.backgroundImage = `url("${image(fond)}")`;
    noms.append(el("b", "", moi.pseudo || "Joueur sans pseudo"), el("span", "", titre?.nom ?? "Aucun titre porté"));
    qui.append(avatar(moi, 68), noms);
    const lv = el("div", "passe-ligne");
    lv.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", p.fini ? "Tout est débloqué" : `${p.fait} / ${p.but} XP`));
    haut.append(qui, lv, barre(p));

    const jours = Compte.resteSemaine(), defi = el("section", "passe-semaine");
    defi.append(el("h2", "", "Défis de la semaine"), el("p", "passe-aide", `Encore ${jours} jour${jours > 1 ? "s" : ""}. Les mêmes pour tout le monde.`), listeDefis());
    const grille = el("ul", "passe-grille");
    for (const r of RECOMPENSES) {
      const ouvert = r.niveau <= p.niveau, porte = trouver(r.type)?.id === r.id;
      const li = el("li", r.niveau % 10 ? "" : "large"), b = el("button", (ouvert ? "" : "ferme") + (porte ? " porte" : ""));
      const n = el("span", "passe-niveau", r.niveau); if (!ouvert) n.insertAdjacentHTML("beforeend", CADENAS);
      const t = el("span", "passe-nom"); t.append(el("b", "", r.nom), el("small", "", porte ? "Porté" : TYPES[r.type]));
      b.type = "button"; b.setAttribute("aria-label", `Niveau ${r.niveau}, ${r.nom}, ${TYPES[r.type]}, ${porte ? "porté" : ouvert ? "débloqué" : "verrouillé"}`);
      b.append(n, apercu(r), t); b.onclick = () => detail(r); li.append(b); grille.append(li);
    }
    function detail(r) {
      const ouvert = r.niveau <= progres(xp()).niveau, porte = trouver(r.type)?.id === r.id, corps = [apercu(r, true), el("h2", "", r.nom), el("p", "", TYPES[r.type])];
      if (!ouvert) corps.push(el("p", "passe-manque", `Se débloque au niveau ${r.niveau}, dans ${manque(r.niveau)}\u00a0XP.`));
      else {
        const b = el("button", "passe-fort", porte ? "Retirer" : "Porter"); b.type = "button";
        b.onclick = () => {
          porter(r, !porte); if (!porte) Sons.jouer("piece");
          d.close(); page(ou);
        };
        corps.push(b);
      }
      const d = fenetre(...corps);
    }
    ou.replaceChildren(el("h1", "passe-titre", "Passe de combat"), haut,
      el("p", "passe-aide", `Chaque partie rapporte ${PAR_PARTIE} XP, une victoire ${PAR_VICTOIRE} de plus, et une longue partie encore davantage. Touche une récompense débloquée pour la porter.`), defi, grille);
  }

  return { defis, DESSINS, prendre, page, bilan, resume, avatar, skin, bonus, xp, niveau, jeux, trouver, image, fenetre, el, MAX };
})();
