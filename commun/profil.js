// Les réglages en plus de l'onglet Profil : dessin, couleur, son d'arrivée, confort de lecture, pannes. Et l'écran « Nouveautés » du menu.
{
  const { el } = Passe, $ = id => document.getElementById(id), bouton = (texte, fn, classe = "btn") => { const b = el("button", classe, texte); b.type = "button"; b.onclick = fn; return b; };
  const NOMS_SONS = { cloche: "Cloche", klaxon: "Klaxon", buzz: "Buzzer", gong: "Gong", loup: "Loup", oiseau: "Oiseau", tonnerre: "Tonnerre", ressort: "Ressort", piece: "Pièce", applaudir: "Bravos" };
  function feuille(titre, ...dedans) { const d = el("dialog", "feuille"), c = el("div"); d.setAttribute("aria-label", titre); c.append(el("h2", "", titre), ...dedans, bouton("Fermer", () => d.close(), "btn lien")); d.append(c); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => d.remove(); document.body.append(d); d.showModal(); return d; }
  const redessiner = () => { $("photo").replaceChildren(Compte.avatar(Compte.moi())); $("sans").hidden = !Compte.moi().photo; dessiner(); };

  function choisirDessin() {
    const n = Passe.niveau(), ul = el("ul", "pr-dessins"), mot = el("p", "", "Ton dessin remplace ta photo, dans tous les jeux et sur la TV. D'autres se débloquent avec ton niveau.");
    for (const r of Passe.DESSINS) {
      const ok = r.niveau <= n, i = new Image(), b = bouton("", async () => { if (!ok) { mot.textContent = `${r.nom} se débloque au niveau ${r.niveau}. Tu es au niveau ${n}.`; return; } try { await Passe.prendre(r); } catch {} redessiner(); d.close(); }, ok ? "" : "ferme");
      i.src = r.f; i.alt = ""; i.loading = "lazy"; b.style.background = Compte.couleur(Compte.moi()); b.setAttribute("aria-label", ok ? r.nom : `${r.nom}, niveau ${r.niveau}`); b.append(i); if (!ok) b.append(el("small", "", "Niv. " + r.niveau)); const li = el("li"); li.append(b); ul.append(li);
    }
    const d = feuille("Choisir un dessin", mot, ul);
  }

  function dessiner() {
    const m = Compte.moi(), zone = $("moi-plus"), moi = Compte.couleur(m), couleurs = el("div", "pr-couleurs"), sons = el("div", "pr-sons");
    for (const c of Compte.COULEURS) { const b = bouton("", async () => { Compte.changerStyle({ couleur: c }); const r = m.photo && Passe.DESSINS.find(d => d.f === m.style.dessin); if (r) try { await Passe.prendre(r); } catch {} redessiner(); }, ""); b.style.background = c; b.setAttribute("aria-label", "Couleur " + (Compte.COULEURS.indexOf(c) + 1)); b.setAttribute("aria-pressed", c === moi); couleurs.append(b); }
    for (const s of ["", ...Object.keys(NOMS_SONS)]) { const b = bouton(s ? NOMS_SONS[s] : "Aucun", () => { Compte.changerStyle({ son: s }); if (s) Sons.jouer(s); dessiner(); }, ""); b.setAttribute("aria-pressed", (m.style.son ?? "") === s); sons.append(b); }
    const x = sons.scrollLeft; zone.replaceChildren(el("h2", "", "Ma couleur"), el("p", "", "Elle s'affiche derrière ton initiale ou ton dessin."), couleurs, el("h2", "", "Mon son"), el("p", "", "Il annonce ton arrivée dans une partie."), sons);
    sons.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }

  function confort() {
    const zone = $("confort"), c = Compte.confort(); zone.replaceChildren(el("h2", "", "Confort"));
    for (const [cle, nom, quoi] of [["gros", "Textes plus gros", ""], ["calme", "Moins d'animations", ""]]) { const b = bouton(nom, () => { Compte.changerConfort({ [cle]: !Compte.confort()[cle] }); confort(); }, "pr-choix"); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", !!c[cle]); b.append(el("i")); zone.append(b); }
  }

  // Le compte rendu ne contient que la page, l'heure et l'erreur : ni pseudo, ni code.
  function plante() {
    const l = Compte.pannes(), texte = ["Longduzeub, ça a planté", navigator.userAgent, ...l.map(x => `${new Date(x.t).toLocaleString("fr-FR")} | ${x.page} | ${x.e} | ${x.ou}`)].join("\n");
    const zone = el("textarea", "champ pr-panne"); zone.readOnly = true; zone.value = texte; const b = bouton("Copier", () => navigator.clipboard.writeText(texte).then(() => { b.textContent = "Copié"; }, () => { zone.select(); }), "btn fort");
    feuille("Ça a planté", el("p", "", l.length ? "Copie ce texte et envoie-le à la personne qui s'occupe de l'app. Il ne contient ni ton nom, ni tes codes." : "Aucune erreur notée sur ce téléphone. Décris ce qui s'est passé à la personne qui s'occupe de l'app."), l.length ? zone : "", l.length ? b : "");
  }

  $("dessins").onclick = choisirDessin; $("plante").onclick = plante; dessiner(); confort(); Onglets.profil(() => dessiner());

  /* ---------- Nouveautés : une fois après chaque mise à jour, sauf à la toute première ouverture ---------- */
  const VERSION = "2026-12-28", NOUVEAUTES = [["Une seule partie pour toute la soirée", "L'hôte change de jeu, tout le monde suit avec le même code, et les points s'additionnent."], ["Rejoindre en un scan", "Touche « Rejoindre » en haut du menu, puis scanne le carré d'un ami."], ["Des défis chaque semaine", "Ils rapportent de l'expérience. Regarde dans l'onglet Passe."], ["Ton dessin, ta couleur, ton son", "Choisis-les dans ton profil."]];
  const CLE = "longduzeub.nouveautes"; let vue = VERSION; try { vue = localStorage.getItem(CLE); localStorage.setItem(CLE, VERSION); } catch {}
  if (vue !== VERSION && Compte.total(Compte.moi()).p && !new URLSearchParams(location.search).get("code") && !document.body.classList.contains("en-cadre")) setTimeout(() => {
    if (document.querySelector("dialog[open]") || document.body.classList.contains("en-cadre")) return; const ul = el("ul", "pr-neuf"); for (const [t, x] of NOUVEAUTES) { const li = el("li"); li.append(el("b", "", t), el("span", "", x)); ul.append(li); } feuille("Quoi de neuf", ul);
  }, 900);
}
