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

  // Les titres gagnés à la fin des parties (titres.js), du plus récent au plus ancien.
  function titres() {
    let c = {}; try { c = JSON.parse(localStorage.getItem("longduzeub.mestitres")) ?? {}; } catch {} const l = Object.entries(c).sort((a, b) => b[1].t - a[1].t), zone = $("mes-titres"); if (!l.length) return zone.replaceChildren();
    const ligne = ([t, x]) => { const li = el("li"), d = el("div", "", t), j = JEUX.find(j => j.page === x.j + "/"); d.append(el("small", "", `${x.d}${j ? ", " + j.nom : ""}`)); li.append(d); if (x.n > 1) li.append(el("b", "", "× " + x.n)); return li; }, ul = el("ul", "liste"); ul.append(...l.slice(0, 3).map(ligne));
    const tout = l.length > 3 ? bouton(`Voir mes ${l.length} titres`, () => { ul.replaceChildren(...l.map(ligne)); tout.remove(); }, "btn lien") : ""; zone.replaceChildren(el("h2", "", "Mes titres"), ul, tout);
  }

  function confort() {
    const zone = $("confort"), c = Compte.confort(); zone.replaceChildren(el("h2", "", "Confort"));
    for (const [cle, nom, quoi] of [["gros", "Textes plus gros", ""], ["calme", "Moins d'animations", ""]]) { const b = bouton(nom, () => { Compte.changerConfort({ [cle]: !Compte.confort()[cle] }); confort(); }, "pr-choix"); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", !!c[cle]); b.append(el("i")); zone.append(b); }
  }

  // Le style des images 3D. C'est sw.js qui sert les images du style choisi : aucun jeu n'a à s'en occuper.
  const STYLES = [["laque", "Laque et or"], ["verre", "Verre coloré"], ["matiere", "Marbre et bois"]], CLE_STYLE = "longduzeub.style3d";
  const demander = m => new Promise((oui, non) => { const sw = navigator.serviceWorker?.controller; if (!sw) return non(); const c = new MessageChannel(); c.port1.onmessage = e => oui(e.data); sw.postMessage(m, [c.port2]); setTimeout(non, 4000); });
  async function styles() {
    const zone = $("style3d"); let porte; try { porte = await demander("style"); } catch { return; }
    let voulu = null; try { voulu = localStorage.getItem(CLE_STYLE); } catch {}
    if (voulu && voulu !== porte && STYLES.some(s => s[0] === voulu)) { await demander({ style: voulu }).catch(() => {}); porte = voulu; }
    const grille = el("div", "pr-styles"), mot = el("p"); mot.setAttribute("role", "status");
    for (const [id, nom] of STYLES) {
      const i = new Image(), b = bouton("", async () => {
        if (b.getAttribute("aria-pressed") === "true") return; mot.textContent = "Un instant…";
        try { localStorage.setItem(CLE_STYLE, id); } catch {} // d'abord le choix : si la réponse tarde, la page suivante le reprend
        try { await demander({ style: id }); } catch { mot.textContent = "Le style n'a pas pu changer. Réessaie."; return; } location.reload();
      }, "");
      i.src = `styles/${id}.jpg`; i.alt = ""; i.width = 240; i.height = 300; b.append(i, el("span", "", nom)); b.setAttribute("aria-pressed", id === porte); grille.append(b);
    }
    zone.replaceChildren(el("h2", "", "Style des images"), el("p", "", "Il change les objets et les personnages de tous les jeux, sur ce téléphone."), grille, mot);
  }
  if ("serviceWorker" in navigator) { styles(); navigator.serviceWorker.addEventListener("controllerchange", styles); }

  // Le compte rendu ne contient que la page, l'heure et l'erreur : ni pseudo, ni code.
  function plante() {
    const l = Compte.pannes(), texte = ["Longduzeub, ça a planté", navigator.userAgent, ...l.map(x => `${new Date(x.t).toLocaleString("fr-FR")} | ${x.page} | ${x.e} | ${x.ou}`)].join("\n");
    const zone = el("textarea", "champ pr-panne"); zone.readOnly = true; zone.value = texte; const b = bouton("Copier", () => navigator.clipboard.writeText(texte).then(() => { b.textContent = "Copié"; }, () => { zone.select(); }), "btn fort");
    feuille("Ça a planté", el("p", "", l.length ? "Copie ce texte et envoie-le à la personne qui s'occupe de l'app. Il ne contient ni ton nom, ni tes codes." : "Aucune erreur notée sur ce téléphone. Décris ce qui s'est passé à la personne qui s'occupe de l'app."), l.length ? zone : "", l.length ? b : "");
  }

  $("dessins").onclick = choisirDessin; $("plante").onclick = plante; dessiner(); confort(); Onglets.profil(() => { dessiner(); titres(); });

  /* ---------- Nouveautés : une fois après chaque mise à jour, sauf à la toute première ouverture ---------- */
  const VERSION = "2026-12-28-11", NOUVEAUTES = [["La remise des prix", "Après deux jeux, l'hôte peut finir la soirée : des prix, un podium et des confettis sur tous les téléphones."], ["Soirée surprise", "Changer de jeu, Enchaîner, Surprends-nous : l'app choisit quatre jeux pour vous."], ["Vos envies", "Dans tous les jeux, filtre par envie : bluff, fou rire, action, méninges ou dehors."], ["Quitter et régler la TV", "Sur la TV, touche Retour ou Échap : volume, plein écran, quitter. Ou depuis ton téléphone, dans le menu du son."], ["Le tournoi", "Un tableau, des duels, des paris et une finale sur la TV. De 3 à 16, chacun pour soi ou par équipes."], ["Dessin téléphoné", "Une phrase, un dessin, et le message se perd en route."]];
  const CLE = "longduzeub.nouveautes"; let vue = VERSION; try { vue = localStorage.getItem(CLE); localStorage.setItem(CLE, VERSION); } catch {}
  if (vue !== VERSION && Compte.total(Compte.moi()).p && !new URLSearchParams(location.search).get("code") && !document.body.classList.contains("en-cadre")) setTimeout(() => {
    if (document.querySelector("dialog[open]") || document.body.classList.contains("en-cadre")) return; const ul = el("ul", "pr-neuf"); for (const [t, x] of NOUVEAUTES) { const li = el("li"); li.append(el("b", "", t), el("span", "", x)); ul.append(li); } feuille("Quoi de neuf", ul);
  }, 900);
}
