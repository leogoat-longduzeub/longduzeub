// L'album de la soirée : photos, dessins, gages, phrases et moments forts, rangés par soirée (le code du salon) et envoyés au groupe en quelques images.
// Chargé quand il faut par salon.js (Salon.album()) et par l'onglet Classement.
//   Album.noter(salon, { id, type, texte, par })       ce que tous les téléphones savent déjà : « gage », « moment »
//   Album.ajouter(salon, { id, type, texte, image })   ce que ce téléphone est seul à avoir : « photo », « dessin », « phrase ». Tous les autres le reçoivent.
//   Album.bouton(salon) / Album.ouvrir(code, salon)    le bouton de la salle d'attente et l'album lui-même (sans salon : une ancienne soirée)
// Tout reste sur les téléphones (IndexedDB). Une photo passe par l'hôte, qui la pose dans un canal « album-<id> » lu par les seuls joueurs du salon ;
// ce canal s'efface avec les autres au changement de jeu. Aucune règle Firebase à changer, rien dans le dépôt.
const Album = (() => {
  const RACINE = new URL("../", document.currentScript.src).href, SOIREES = "longduzeub.soirees", TEINTE = "#5a3325";
  const TYPES = ["photo", "dessin", "phrase", "gage", "moment"], MORCEAU = 9000, GARDEES = 20, PAR_JOUEUR = 40;
  const ID = /^[a-z0-9-]{3,48}$/, texteDe = (t, max = 140) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const el = (nom, attrs = {}, ...enfants) => { const e = document.createElement(nom); for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v); e.append(...enfants.flat().filter(x => x != null && x !== false)); return e; };
  const bouton = (texte, onclick, classe = "") => el("button", { class: "btn " + classe, type: "button", onclick }, texte);
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch { return d; } };
  const hasard = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join("");
  const empreinte = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const majuscule = t => t && t[0].toUpperCase() + t.slice(1);

  /* ---------- Ce que garde le téléphone. k : « code/id ». « code/_ » garde les joueurs et leurs points. ---------- */
  let base = null;
  const ouvrirBase = () => base ??= new Promise((ok, non) => {
    const r = indexedDB.open("longduzeub-album", 1); r.onupgradeneeded = () => r.result.createObjectStore("a", { keyPath: "k" }).createIndex("c", "c");
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); base = null; }; ok(r.result); }; r.onerror = () => { base = null; non(r.error); };
  });
  const faire = async (mode, fn) => { const t = (await ouvrirBase()).transaction("a", mode), r = fn(t.objectStore("a")); return new Promise((ok, non) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => non(t.error); }); };
  const prendre = (c, id) => faire("readonly", b => b.get(`${c}/${id}`)), ranger = x => faire("readwrite", b => b.put(x));
  const tout = async c => (await faire("readonly", b => b.index("c").getAll(c))).filter(x => x.type !== "gens");
  const visibles = async c => (await tout(c)).filter(x => TYPES.includes(x.type)).sort((a, b) => a.t - b.t);
  const suivis = new Set(), prevenir = c => { for (const f of [...suivis]) f(c); };
  // Une fiche déjà là, ou retirée, n'est jamais remise.
  async function garder(c, x) { const v = await prendre(c, x.id); if (v) return false; await ranger({ ...x, k: `${c}/${x.id}`, c }); prevenir(c); return true; }
  async function menage() {
    const l = (await faire("readonly", b => b.getAllKeys())).filter(k => k.endsWith("/_")); if (l.length <= GARDEES) return;
    const gens = await Promise.all(l.map(k => faire("readonly", b => b.get(k)))); gens.sort((a, b) => b.t - a.t);
    for (const g of gens.slice(GARDEES)) for (const k of await faire("readonly", b => b.index("c").getAllKeys(g.c))) await faire("readwrite", b => b.delete(k));
  }

  /* ---------- Le voyage des photos : morceaux vers l'hôte, puis un canal pour tout le salon ---------- */
  const outilImages = () => typeof Images !== "undefined" ? Promise.resolve() : outilImages.p ??= new Promise((ok, non) => document.head.append(el("script", { src: RACINE + "chasse-photo/images.js", onload: ok, onerror() { outilImages.p = null; non(new Error("Pas de connexion. Réessaie dans un instant.")); } })));
  const actif = s => !!s && !s.essai && !s.longue && !s.fini;
  const nomJeu = d => typeof JEUX === "undefined" ? "" : JEUX.find(j => j.page === d + "/")?.nom ?? "";
  const morceaux = new Map(), essais = new Map(); let demande = 0;
  const poser = (s, id, data) => s.f.setDoc(s.sous("canaux", "album-" + id), { membres: s.joueurs.map(j => j.id).slice(0, 60), data: JSON.stringify(data) });
  const enTexte = async x => { if (!x.image) return ""; await outilImages(); return Images.coder(new Uint8Array(x.image)); };
  const voyage = async x => ({ de: x.de, par: x.par, type: x.type, texte: x.texte, jeu: x.jeu, t: x.t, d: await enTexte(x) });
  async function envoyer(s, x) {
    const n = essais.get(x.id) ?? 0; if (!actif(s) || n >= 6) return; essais.set(x.id, n + 1);
    if (s.estHote) return poser(s, x.id, await voyage(x));
    const { d, de, par, ...tete } = await voyage(x), nb = Math.max(1, Math.ceil(d.length / MORCEAU));
    await Promise.all(Array.from({ length: nb }, (_, i) => s.agir("album", { id: x.id, i, n: nb, d: d.slice(i * MORCEAU, (i + 1) * MORCEAU), ...(i ? {} : tete) })));
  }
  // Côté hôte. Vrai si l'action était pour l'album : le jeu ne la voit pas.
  async function action(s, { de, data }) {
    if (!data || !s.estHote) return;
    if (Array.isArray(data.liste)) { // un téléphone arrivé tard ou resté verrouillé demande ce qui lui manque
      const a = new Set(data.liste), l = (await visibles(s.code)).filter(x => !a.has(x.id)).slice(-25); for (const x of l) await poser(s, x.id, await voyage(x)); return;
    }
    if (!ID.test(data.id)) return; const deja = await prendre(s.code, data.id);
    if (data.retirer) { if (deja && (deja.de === de || de === s.moi)) await poser(s, data.id, { retirer: 1, de }); return; }
    const { id, i, n, d } = data; if (typeof d !== "string" || d.length > MORCEAU || !(n >= 1 && n <= 6) || !(i >= 0 && i < n)) return;
    if (deja && deja.de !== de || !deja && (await tout(s.code)).filter(x => x.de === de).length >= PAR_JOUEUR) return;
    const k = de + "/" + id, l = morceaux.get(k) ?? []; l[i] = data; morceaux.set(k, l); if (Object.keys(l).length < n) return; morceaux.delete(k);
    const tete = l[0]; if (!["photo", "dessin", "phrase"].includes(tete.type)) return;
    await poser(s, id, { de, par: s.joueurs.find(j => j.id === de)?.pseudo ?? "", type: tete.type, texte: texteDe(tete.texte), jeu: texteDe(tete.jeu, 40), t: Number(tete.t) || Date.now(), d: l.map(x => x.d).join("") });
  }
  // Un canal de l'album arrive sur ce téléphone.
  async function recu(s, id, x) {
    if (!actif(s) || !x || !ID.test(id)) return;
    if (x.retirer) { await ranger({ k: `${s.code}/${id}`, c: s.code, id, type: "retire", t: 0 }); return prevenir(s.code); }
    if (!TYPES.includes(x.type)) return; const deja = await prendre(s.code, id);
    if (deja) { if (deja.attend) await ranger({ ...deja, attend: false }); return; }
    let image = null; if (x.d) { await outilImages(); image = await Images.decoder(x.d).arrayBuffer(); if (new Uint8Array(image)[0] !== 0xff) return; } else if (x.type === "photo" || x.type === "dessin") return;
    await garder(s.code, { id, type: x.type, texte: texteDe(x.texte), jeu: texteDe(x.jeu, 40), par: texteDe(x.par, 60), de: texteDe(x.de, 128), t: Number(x.t) || Date.now(), image });
  }
  // Ce qui n'est pas encore revenu de l'hôte repart, même après un changement de page.
  async function relancer(s) { if (!actif(s) || document.hidden) return; for (const x of await tout(s.code)) if (x.attend) await envoyer(s, x).catch(() => {}); }
  async function noterGens(s) {
    const v = await prendre(s.code, "_"), l = new Map((v?.gens ?? []).map(j => [j.id, j]));
    for (const j of s.joueurs) l.set(j.id, { id: j.id, pseudo: j.pseudo, photo: j.photo, style: { couleur: j.style?.couleur }, p: Salon.outils.points(j, s.code) || l.get(j.id)?.p || 0 });
    const gens = [...l.values()], neuf = JSON.stringify(gens); if (JSON.stringify(v?.gens) !== neuf) await ranger({ k: s.code + "/_", c: s.code, type: "gens", t: v?.t ?? Date.now(), gens });
  }
  function suivre(s) {
    if (!actif(s)) return; let file = Promise.resolve(); const gens = () => { file = file.then(() => actif(s) && s.joueurs.length ? noterGens(s) : null).catch(() => {}); };
    s.ecouter("joueurs", gens); menage().catch(() => {}); setTimeout(() => relancer(s).catch(() => {}), 4000);
    const h = setInterval(() => { if (!actif(s)) return clearInterval(h); relancer(s).catch(() => {}); }, 25000);
  }

  /* ---------- Ajouter ---------- */
  async function noter(s, { id, type = "moment", texte, par = "" }) {
    texte = texteDe(texte); if (!actif(s) || !texte) return; const jeu = nomJeu(s.jeu);
    await garder(s.code, { id: id ?? "m" + empreinte(s.jeu + s.partie + texte), type, texte, par, jeu: type === "gage" ? "" : jeu, de: "", t: Date.now(), image: null }).catch(() => {});
  }
  // image : un Blob JPEG déjà réduit. partage : false quand chaque téléphone a déjà la même image (les gagnantes de Chasse photo).
  async function ajouter(s, { id = hasard(), type = "photo", texte = "", par, de, image = null, partage = true }) {
    if (!actif(s)) return false; const x = { id, type, texte: texteDe(texte), par: par ?? Compte.moi().pseudo, de: de ?? s.moi, jeu: nomJeu(s.jeu), t: Math.round(s.maintenant()), image: image && await image.arrayBuffer(), attend: partage };
    if (!await garder(s.code, x)) return false; if (partage) envoyer(s, x).catch(() => {}); return true;
  }
  async function retirer(s, c, x) {
    await ranger({ k: `${c}/${x.id}`, c, id: x.id, type: "retire", t: 0 }); prevenir(c);
    if (actif(s) && x.de && x.de === s.moi) (s.estHote ? poser(s, x.id, { retirer: 1, de: s.moi }) : s.agir("album", { id: x.id, retirer: 1 })).catch(() => {});
  }
  const choisir = suite => { const i = el("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange() { const l = [...i.files].slice(0, 6); i.remove(); if (l.length) suite(l); } }); document.body.append(i); i.click(); };
  // Une photo se regarde avant de partir : elle ira sur tous les téléphones du salon.
  function ajouterPhotos(s, legende = "") {
    choisir(async fichiers => {
      const mot = el("p", { role: "status" }, "Un instant…"), vues = el("div", { class: "al-choix" }), urls = [], saisie = el("input", { class: "champ", maxlength: 90, placeholder: "Une légende, si tu veux", "aria-label": "Légende", enterkeyhint: "done" }); saisie.value = legende;
      const aller = bouton(fichiers.length > 1 ? "Ajouter ces photos" : "Ajouter à l'album", async () => {
        aller.disabled = true; try { for (const b of l) await ajouter(s, { image: b, texte: saisie.value }); Sons.jouer("photo"); fermer(); } catch (x) { console.warn(x); aller.disabled = false; mot.textContent = "Ce téléphone n'a plus de place pour garder la photo."; }
      }, "fort"); aller.disabled = true; const l = [];
      const fermer = feuille(legende ? "La photo du gage" : fichiers.length > 1 ? "Ajouter des photos" : "Ajouter une photo", [vues, mot, saisie, aller], () => urls.forEach(u => URL.revokeObjectURL(u)));
      try { await outilImages(); } catch (x) { mot.textContent = x.message; return; }
      for (const f of fichiers) try { const { blob } = await Images.reduire(f), u = URL.createObjectURL(blob); l.push(blob); urls.push(u); vues.append(el("img", { src: u, alt: "" })); } catch {}
      mot.textContent = l.length ? `Tous les téléphones de la partie ${l.length > 1 ? "les" : "la"} recevront.` : "Cette photo ne s'ouvre pas. Essaie avec une autre."; aller.disabled = !l.length;
    });
  }
  function ajouterPhrase(s) {
    const saisie = el("textarea", { class: "champ al-phrase", maxlength: 140, rows: 3, placeholder: "La phrase de la soirée, un fou rire, un exploit…", "aria-label": "Ta phrase" });
    const fermer = feuille("Noter un moment", [el("p", {}, "Elle rejoint l'album de tout le monde, avec ton pseudo."), saisie, bouton("Ajouter à l'album", async ev => { if (!texteDe(saisie.value)) return saisie.focus(); ev.currentTarget.disabled = true; await ajouter(s, { type: "phrase", texte: saisie.value }).catch(() => {}); fermer(); }, "fort")]); saisie.focus();
  }

  /* ---------- Ce que la soirée raconte ---------- */
  function resume(c) {
    const x = lire(SOIREES, []).find(x => x.c === c), jeux = x?.jeux ?? [], faits = []; let serie = {}, record = {};
    for (const j of jeux) { for (const n of Object.keys(serie)) if (!j.g.includes(n)) serie[n] = 0; for (const n of j.g) { serie[n] = (serie[n] ?? 0) + 1; record[n] = Math.max(record[n] ?? 0, serie[n]); } }
    const haut = Math.max(0, ...Object.values(record)); if (haut > 2) for (const n of Object.keys(record).filter(n => record[n] === haut).slice(0, 2)) faits.push(`${n} a gagné ${haut} parties d'affilée`);
    const pts = {}; for (const j of jeux) for (const n of j.g) pts[n] = (pts[n] ?? 0) + 1; const mieux = Math.max(0, ...Object.values(pts)), rois = Object.keys(pts).filter(n => pts[n] === mieux);
    if (mieux > 1 && rois.length === 1 && jeux.length > 2 && mieux !== haut) faits.push(`${rois[0]} gagne ${mieux} parties sur ${jeux.length}`);
    if (jeux.length > 2) { const m = Math.round((jeux.at(-1).t - x.t) / 6e4); if (m >= 45) faits.push(`${jeux.length} parties en ${Math.floor(m / 60) ? Math.floor(m / 60) + " h" : ""}${m % 60 ? ` ${m % 60}${m < 60 ? " min" : ""}` : ""}`.replace("  ", " ")); }
    return { t: x?.t, jeux, faits, gens: x?.gens ?? [] };
  }
  const jourDe = t => { const d = new Date(t); if (d.getHours() < 7) d.setDate(d.getDate() - 1); return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); }; // une soirée finit souvent après minuit
  const VIDE = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3.500"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m4 17 5-4 3.500 2.500L16 11l5 5"/></svg>';
  const compter = l => pl(l.length, l.some(x => x.type === "dessin") ? "image" : "photo");
  const auteur = x => x.par ? `par ${x.par}` : "";
  const legende = x => ({ gage: `${x.par} : ${x.texte}`, phrase: `« ${x.texte} »` })[x.type] ?? majuscule(x.texte);

  /* ---------- Écrans ---------- */
  function feuille(titre, dedans, apres) {
    const d = el("dialog", { class: "al-feuille", "aria-label": titre }), fermer = () => d.close();
    d.append(el("div", {}, el("h2", {}, titre), ...dedans, bouton("Fermer", fermer, "lien"))); d.onclick = e => { if (e.target === d) fermer(); }; d.addEventListener("close", () => { d.remove(); apres?.(); }); document.body.append(d); d.showModal(); return fermer;
  }
  function boutonAlbum(s) {
    const nb = el("small", {}), b = el("button", { type: "button", class: "al-porte", onclick: () => ouvrir(s.code, s) }, el("span", { class: "al-pile", "aria-hidden": "true" }), el("span", {}, el("b", {}, "Album de la soirée"), nb)); let url = [];
    const voir = async c => {
      if (c && c !== s.code) return; if (b.vu && !b.isConnected) { suivis.delete(voir); url.forEach(u => URL.revokeObjectURL(u)); return; } b.vu ||= b.isConnected;
      const l = await visibles(s.code).catch(() => []), p = l.filter(x => x.image), autres = l.length - p.length; url.forEach(u => URL.revokeObjectURL(u)); url = p.slice(-2).map(x => URL.createObjectURL(new Blob([x.image], { type: "image/jpeg" })));
      nb.textContent = l.length ? [p.length && compter(p), autres && pl(autres, "souvenir")].filter(Boolean).join(", ") : "Vos photos, gages et moments forts"; if (url.length) b.firstChild.replaceChildren(...url.map(u => el("img", { src: u, alt: "" }))); else b.firstChild.innerHTML = VIDE;
    };
    suivis.add(voir); voir(); return b;
  }
  function ouvrir(c, s = null) {
    if (document.querySelector(".al-page")) return; Sons.prevoir("photo"); Sons.jouer("papier", { volume: .7 }); if (!actif(s) || s.code !== c) s = null;
    const d = el("dialog", { class: "al-page", "aria-label": "Album de la soirée" }), corps = el("div", { class: "al-corps" }), bas = el("div", { class: "al-bas" }), urls = new Map(), date = el("span", {});
    const fleche = el("button", { type: "button", "aria-label": "Retour", onclick: () => d.close() }); fleche.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>';
    const url = x => { if (!urls.has(x.id)) urls.set(x.id, URL.createObjectURL(new Blob([x.image], { type: "image/jpeg" }))); return urls.get(x.id); };
    const envoi = bouton("Envoyer au groupe", () => preparer(c), "fort"); let tour = 0;
    const voir = async quoi => {
      if (quoi && quoi !== c) return; const moi = ++tour, l = await visibles(c).catch(() => null), r = resume(c); if (moi !== tour || !d.isConnected) return;
      if (!l) return corps.replaceChildren(el("p", { class: "al-vide" }, "Ce téléphone refuse de garder des photos. En navigation privée, l'album ne marche pas."));
      const photos = l.filter(x => x.image), mots = l.filter(x => !x.image), y = corps.scrollTop; date.textContent = jourDe(r.t ?? l[0]?.t ?? Date.now()); envoi.disabled = !l.length && !r.jeux.length;
      const ligne = (x, titre, detail) => el("li", {}, el("div", {}, el("b", {}, titre), detail && el("small", {}, detail)), x && el("button", { type: "button", class: "al-x", "aria-label": "Retirer : " + titre, onclick: () => confirmer(x) }, "×"));
      const bloc = (nom, lignes) => lignes.length > 0 && el("section", {}, el("h2", {}, nom), el("ul", { class: "al-liste" }, lignes));
      corps.replaceChildren(...[
        photos.length ? el("div", { class: "al-mur" }, photos.map(x => el("button", { type: "button", class: x.type, "aria-label": `${legende(x) || "Photo"} ${auteur(x)}`, onclick: () => grande(x) }, el("img", { src: url(x), alt: "", loading: "lazy" }), x.texte && el("span", {}, legende(x)))))
          : el("p", { class: "al-vide" }, s ? "Prenez des photos entre deux parties : elles arrivent sur tous les téléphones. Les gages, les photos gagnantes et les dessins s'ajoutent tout seuls." : "Pas de photo pour cette soirée."),
        bloc("Les gages", mots.filter(x => x.type === "gage").map(x => ligne(x, x.par, majuscule(x.texte)))),
        bloc("Les moments forts", [...mots.filter(x => x.type !== "gage").map(x => ligne(x, legende(x), x.type === "phrase" ? auteur(x) : x.jeu)), ...r.faits.map(t => ligne(null, t))]),
        bloc("Les parties", r.jeux.map(j => ligne(null, j.nom, j.g.length ? `Gagné par ${j.g.join(", ")}` : "Personne n'a gagné")))].filter(Boolean)); corps.scrollTop = y;
    };
    const confirmer = (x, apres) => { const mien = s && x.de === s.moi, fermer = feuille(mien ? "Retirer pour tout le monde ?" : "Retirer de ton album ?", [el("p", {}, mien ? "Elle disparaît de tous les téléphones de la partie." : "Les autres gardent la leur."), bouton("Retirer", async () => { fermer(); apres?.(); await retirer(s, c, x).catch(() => {}); }, "fort")]); };
    const grande = x => { const fermer = feuille(legende(x) || "Photo", [el("img", { class: "al-grande", src: url(x), alt: legende(x) || "Photo" }), el("p", {}, [majuscule(auteur(x)), x.jeu].filter(Boolean).join(", ")), bouton("Envoyer cette photo", () => partager([new File([x.image], "longduzeub-photo.jpg", { type: "image/jpeg" })])), bouton("Retirer", () => confirmer(x, fermer))]); };
    if (s) bas.append(el("div", { class: "al-deux" }, bouton("Photo", () => ajouterPhotos(s)), bouton("Phrase", () => ajouterPhrase(s)))); bas.append(envoi);
    d.append(el("header", {}, fleche, el("div", {}, el("h1", {}, "Album de la soirée"), date)), corps, bas); d.addEventListener("close", () => { suivis.delete(voir); d.remove(); urls.forEach(u => URL.revokeObjectURL(u)); });
    document.body.append(d); d.showModal(); suivis.add(voir); voir();
    if (s && !s.estHote && Date.now() - demande > 45000) { demande = Date.now(); tout(c).then(l => s.agir("album", { liste: l.map(x => x.id).slice(-300) })).catch(() => {}); }
  }

  /* ---------- Les images à envoyer ---------- */
  const L = 1080, H = 1350, M = 56;
  const charger = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function page() { const t = document.createElement("canvas"); t.width = L; t.height = H; const g = t.getContext("2d"); g.fillStyle = TEINTE; g.fillRect(0, 0, L, H); return g; }
  function ecrire(g, texte, x, y, taille, { gras = 600, couleur = "#fff", max = L - 2 * M, align = "left" } = {}) { g.fillStyle = couleur; g.textAlign = align; do g.font = `${gras} ${taille}px "Host Grotesk",system-ui,sans-serif`; while (g.measureText(texte).width > max && (taille -= 2) > 20); g.fillText(texte, x, y, max); }
  // Coupe un texte en lignes ; la dernière finit par « … » s'il est trop long.
  function lignes(g, texte, taille, max, nb, gras = 600) {
    g.font = `${gras} ${taille}px "Host Grotesk",system-ui,sans-serif`; const l = [""]; for (const m of texte.split(" ")) { const t = l.at(-1) ? l.at(-1) + " " + m : m; if (g.measureText(t).width <= max || !l.at(-1)) l[l.length - 1] = t; else l.push(m); }
    if (l.length > nb) { l.length = nb; let t = l[nb - 1]; while (t && g.measureText(t + "…").width > max) t = t.slice(0, -1); l[nb - 1] = t.trimEnd() + "…"; } return l;
  }
  const remplir = (g, i, x, y, l, h) => { const k = Math.max(l / i.width, h / i.height), a = l / k, b = h / k; g.drawImage(i, (i.width - a) / 2, (i.height - b) * .4, a, b, x, y, l, h); };
  function ombre(g, x, y, l, h, fort = .72) { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, "#0000"); d.addColorStop(1, `rgb(0 0 0/${fort})`); g.fillStyle = d; g.fillRect(x, y, l, h); }
  const signer = g => ecrire(g, "Longduzeub", L / 2, H - 34, 30, { gras: 500, align: "center", couleur: "#fffc" });

  async function couverture(r, gens, photos) {
    const g = page(), fond = photos.filter(x => x.type === "photo").at(-1), i = fond && await charger(fond.url), l = gens.filter(j => j.p).sort((a, b) => b.p - a.p).slice(0, 5); l.forEach((j, k) => j.r = k && l[k - 1].p === j.p ? l[k - 1].r : k + 1);
    if (i) { remplir(g, i, 0, 0, L, H); ombre(g, 0, 0, L, H, .55); }
    else { const d = [...new Set(r.jeux.map(j => j.nom))].map(n => JEUX.find(j => j.nom === n)).filter(Boolean).slice(-3); for (const [k, j] of d.entries()) { const o = await charger(`${RACINE}commun/objets/${j.page.replace("/", "")}.png`), t = d.length > 1 ? 440 : 560; if (o) g.drawImage(o, (L - t) / 2 + (k - (d.length - 1) / 2) * 300, 70 + (k % 2) * 60, t, t); } }
    const bas = H - 90 - l.length * 104, haut = bas - 230; ombre(g, 0, haut - 260, L, H - haut + 260, .86);
    ecrire(g, "La soirée du", M, haut + 40, 48, { gras: 400 }); ecrire(g, jourDe(r.t ?? Date.now()), M, haut + 142, 112);
    ecrire(g, [r.jeux.length && pl(r.jeux.length, "partie"), photos.length && compter(photos), pl(gens.length, "joueur")].filter(Boolean).join(", "), M, haut + 200, 38, { gras: 400 });
    for (const [k, j] of l.entries()) {
      const y = bas + k * 104, n = k ? "#fff" : "#111"; g.fillStyle = k ? "#ffffff2b" : "#fff"; g.beginPath(); g.roundRect(M - 14, y, L - 2 * M + 28, 92, 32); g.fill(); ecrire(g, String(j.r), M + 36, y + 61, 44, { couleur: n, align: "center" });
      const cx = M + 118, cy = y + 46, a = 33; g.save(); g.beginPath(); g.arc(cx, cy, a, 0, 7); g.clip(); const p = /^data:image\/jpeg;base64,/.test(j.photo ?? "") ? await charger(j.photo) : null; if (p) g.drawImage(p, cx - a, cy - a, 2 * a, 2 * a); else { g.fillStyle = Compte.couleur(j); g.fillRect(cx - a, cy - a, 2 * a, 2 * a); ecrire(g, [...j.pseudo][0].toUpperCase(), cx, cy + 14, 38, { align: "center" }); } g.restore();
      ecrire(g, j.pseudo, M + 178, y + 61, 44, { couleur: n, max: 480 }); ecrire(g, pl(j.p, "point"), L - M - 16, y + 61, 40, { couleur: n, align: "right" });
    }
    signer(g); return g;
  }
  // Une à quatre photos par page, en rangées. On garde la disposition qui coupe le moins les photos.
  const RANGS = { 1: [[1]], 2: [[2], [1, 1]], 3: [[1, 2], [2, 1], [3], [1, 1, 1]], 4: [[2, 2], [1, 3], [3, 1], [1, 2, 1]] };
  async function pagePhotos(l) {
    const g = page(), im = (await Promise.all(l.map(async x => ({ x, i: await charger(x.url) })))).filter(o => o.i), E = 14, B = 28, LL = L - 2 * B, HH = H - B - 90; if (!im.length) return null; let mieux = null;
    for (const f of RANGS[im.length]) { let n = 0; const rangs = f.map(k => im.slice(n, n += k)), h = rangs.map(r => (LL - E * (r.length - 1)) / r.reduce((s, o) => s + o.i.width / o.i.height, 0)), k = (HH - E * (f.length - 1)) / h.reduce((a, b) => a + b); const e = Math.max(k, 1 / k); if (!mieux || e < mieux.e) mieux = { e, rangs, h: h.map(v => v * k) }; }
    let y = B; for (const [n, r] of mieux.rangs.entries()) {
      const h = mieux.h[n], s = r.reduce((s, o) => s + o.i.width / o.i.height, 0); let x = B;
      for (const { x: p, i } of r) {
        const w = (LL - E * (r.length - 1)) * (i.width / i.height) / s, t = legende(p), q = auteur(p), ls = t ? lignes(g, t, 32, w - 48, w < 420 ? 3 : 2) : []; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 28); g.clip(); g.fillStyle = "#fff"; g.fillRect(x, y, w, h); remplir(g, i, x, y, w, h);
        const z = ls.length * 38 + (q ? 36 : 0) + 24; ombre(g, x, y + h - z - 90, w, z + 90, .82); ls.forEach((v, a) => ecrire(g, v, x + 24, y + h - z + 28 + a * 38, 32, { max: w - 48 })); if (q) ecrire(g, majuscule(q), x + 24, y + h - 24, 27, { gras: 400, couleur: "#ffffffe0", max: w - 48 }); g.restore(); x += w + E;
      }
      y += h + E;
    }
    signer(g); return g;
  }
  // Gages, phrases et moments : autant de pages qu'il faut.
  function pagesTexte(blocs) {
    const pages = []; let g = null, y = 0; const neuve = () => { if (g) signer(g); g = page(); pages.push(g); y = 90; };
    for (const [titre, l] of blocs) {
      if (!l.length) continue; if (!g || y > H - 420) neuve(); y += 60; ecrire(g, titre, M, y, 68); y += 40;
      for (const [a, b] of l) {
        const la = lignes(g, a, 42, L - 2 * M - 64, 4), lb = b ? lignes(g, b, 34, L - 2 * M - 64, 3, 400) : [], h = la.length * 50 + lb.length * 42 + 46; if (y + h > H - 90) { neuve(); ecrire(g, titre, M, y + 60, 68); y += 100; }
        g.fillStyle = "#ffffff1f"; g.beginPath(); g.roundRect(M - 14, y, L - 2 * M + 28, h, 32); g.fill(); la.forEach((t, i) => ecrire(g, t, M + 18, y + 60 + i * 50, 42)); lb.forEach((t, i) => ecrire(g, t, M + 18, y + 58 + la.length * 50 + i * 42, 34, { gras: 400, couleur: "#ffffffd9" })); y += h + 14;
      }
      y += 30;
    }
    if (g) signer(g); return pages;
  }
  async function images(c) {
    if (typeof JEUX === "undefined") await new Promise((ok, non) => document.head.append(el("script", { src: RACINE + "jeux.js", onload: ok, onerror: () => non(new Error()) })));
    try { await Promise.all([400, 500, 600].map(n => document.fonts.load(`${n} 60px "Host Grotesk"`))); } catch {}
    const l = await visibles(c), r = resume(c), gens = (await prendre(c, "_"))?.gens ?? r.gens.map(pseudo => ({ pseudo, p: 0 })), photos = l.filter(x => x.image).map(x => ({ ...x, url: URL.createObjectURL(new Blob([x.image], { type: "image/jpeg" })) }));
    r.t ??= l[0]?.t; const toiles = [await couverture(r, gens, photos)], nb = Math.ceil(photos.length / 4); let n = 0; for (let k = 0; k < nb; k++) { const m = Math.ceil((photos.length - n) / (nb - k)); toiles.push(await pagePhotos(photos.slice(n, n += m))); }
    toiles.push(...pagesTexte([["Les gages", l.filter(x => x.type === "gage").map(x => [x.par, majuscule(x.texte)])], ["Les moments forts", [...l.filter(x => !x.image && x.type !== "gage").map(x => [legende(x), x.type === "phrase" ? majuscule(auteur(x)) : x.jeu]), ...r.faits.map(t => [t])]]]));
    const f = []; for (const g of toiles.filter(Boolean)) { const b = await new Promise(ok => g.canvas.toBlob(ok, "image/jpeg", .88)); g.canvas.width = 0; if (b) f.push(new File([b], `album-longduzeub-${String(f.length + 1).padStart(2, "0")}.jpg`, { type: "image/jpeg" })); }
    photos.forEach(p => URL.revokeObjectURL(p.url)); return f;
  }
  async function partager(files) {
    if (navigator.canShare?.({ files })) { try { await navigator.share({ files }); } catch (x) { if (x.name !== "AbortError") console.warn(x); } return; }
    for (const f of files) { const u = URL.createObjectURL(f), a = el("a", { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); await new Promise(ok => setTimeout(ok, 250)); }
  }
  // L'iPhone n'ouvre le partage que juste après un toucher : les pages s'affichent d'abord, le bouton les envoie.
  async function preparer(c) {
    const bande = el("div", { class: "al-bande" }), mot = el("p", { role: "status" }, "Je prépare les pages…"), urls = []; let f = null; const peut = !!navigator.share, aller = bouton(peut ? "Envoyer" : "Enregistrer", () => f && partager(f), "fort"); aller.disabled = true;
    feuille("L'album est prêt à partir", [bande, mot, aller], () => urls.forEach(u => URL.revokeObjectURL(u)));
    try { f = await images(c); for (const x of f) { const u = URL.createObjectURL(x); urls.push(u); bande.append(el("img", { src: u, alt: `Page ${urls.length}` })); } mot.textContent = `${pl(f.length, "image")}. ${peut ? "Choisis ta conversation de groupe." : "Elles s'enregistrent sur cet appareil."}`; aller.disabled = false; }
    catch (x) { console.warn(x); mot.textContent = "L'album n'a pas pu être préparé. Réessaie."; }
  }

  document.head.append(el("style", {}, `
.al-porte{display:flex;align-items:center;gap:14px;width:100%;min-height:68px;margin-top:12px;padding:10px 16px;border:0;border-radius:22px;background:#ffffff14;color:#fff;font:inherit;text-align:left;cursor:pointer}.al-porte:active{background:#ffffff24}.al-porte b{display:block;font-weight:600;font-size:17px}.al-porte small{color:var(--doux);font-size:15px}
.al-pile{position:relative;display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:14px;background:${TEINTE}}.al-pile img{position:absolute;inset:0;width:100%;height:100%;border-radius:14px;object-fit:cover}.al-pile img:first-child:not(:last-child){transform:rotate(-9deg) scale(.96)}.al-pile img:nth-child(2){transform:rotate(5deg)}
.al-page{width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0f0f12;color:#fff}.al-page[open]{display:flex;flex-direction:column}
.al-page header{display:flex;align-items:center;gap:6px;width:100%;max-width:560px;margin:0 auto;padding:calc(10px + var(--haut)) 16px 12px}.al-page header button{display:grid;place-items:center;width:44px;height:44px;margin-left:-10px;padding:0;border:0;background:none;color:#fff;cursor:pointer}.al-page h1{margin:0;font-size:22px;line-height:1.15;font-weight:600;letter-spacing:-.02em}.al-page header span{color:var(--doux);font-size:15px}
.al-corps{flex:1;overflow:auto;width:100%;max-width:560px;margin:0 auto;padding:4px 16px 24px;-webkit-overflow-scrolling:touch}.al-corps h2{margin:28px 4px 10px;font-size:20px;font-weight:600;letter-spacing:-.01em}.al-vide{margin:12vh 12px;color:var(--doux);font-size:17px;line-height:1.4;text-align:center;text-wrap:pretty}
.al-mur{display:grid;grid-template-columns:1fr 1fr;gap:8px}.al-mur button{position:relative;aspect-ratio:4/5;padding:0;border:0;border-radius:20px;overflow:hidden;background:#1f1f25;color:#fff;font:inherit;cursor:pointer}.al-mur .dessin{background:#fff}.al-mur img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.al-mur .dessin img{object-fit:contain}.al-mur span{position:absolute;inset:auto 0 0;padding:34px 12px 12px;background:linear-gradient(transparent,rgb(0 0 0/.78));font-size:15px;line-height:1.25;font-weight:600;text-align:left;overflow-wrap:anywhere}
.al-liste{list-style:none;margin:0;padding:0;display:grid;gap:8px}.al-liste li{display:flex;align-items:center;gap:8px;padding:14px 16px;border-radius:20px;background:#1f1f25}.al-liste div{flex:1;min-width:0;overflow-wrap:anywhere}.al-liste b{display:block;font-weight:600;font-size:17px;line-height:1.3}.al-liste small{display:block;color:var(--doux);font-size:15px;line-height:1.35}.al-x{flex:none;width:44px;height:44px;margin:-6px -10px -6px 0;padding:0;border:0;background:none;color:var(--doux);font-size:24px;cursor:pointer}
.al-bas{display:grid;gap:8px;width:100%;max-width:560px;margin:0 auto;padding:12px 16px calc(12px + var(--bas))}.al-deux{display:grid;grid-template-columns:1fr 1fr;gap:8px}.al-page .btn:not(.fort,.lien),.al-feuille .btn:not(.fort,.lien){background:#ffffff1a}.al-page .btn.fort,.al-feuille .btn.fort{background:#fff;color:#111}.al-page .btn,.al-feuille .btn{border-radius:26px}
.al-feuille{width:100%;max-width:560px;max-height:none;margin:auto auto 0;padding:0;border:0;background:none;color:#fff;overflow:visible}.al-feuille::backdrop{background:#000a}.al-feuille>div{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;max-height:92dvh;overflow:auto;padding:24px 18px calc(12px + var(--bas));border-radius:32px 32px 0 0;background:#1b1b20}.al-feuille h2{margin:0 4px;font-size:24px;line-height:1.15;font-weight:600;letter-spacing:-.02em;overflow-wrap:anywhere}.al-feuille p{margin:0 4px;color:var(--doux);line-height:1.35}.al-feuille p:empty{display:none}.al-feuille .champ{background:#2c2c34}.al-phrase{height:auto;padding:14px 16px;resize:none;line-height:1.35}
.al-choix{display:flex;gap:8px;overflow-x:auto}.al-choix img{height:min(44dvh,340px);max-width:100%;border-radius:20px;object-fit:contain}.al-choix img:only-child{margin:0 auto}.al-grande{justify-self:center;max-width:100%;max-height:56dvh;border-radius:20px;background:#fff}
.al-bande{display:flex;gap:10px;margin:0 -18px;padding:0 18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;min-height:min(52dvh,420px)}.al-bande::-webkit-scrollbar{display:none}.al-bande img{flex:none;height:min(52dvh,420px);aspect-ratio:4/5;border-radius:18px;scroll-snap-align:center}`));
  // Les soirées qui ont un album, pour l'onglet Classement.
  const codes = async () => new Set((await faire("readonly", b => b.getAllKeys())).filter(k => !k.endsWith("/_")).map(k => k.split("/")[0]));
  return { suivre, recu, action, noter, ajouter, ajouterPhotos, bouton: boutonAlbum, ouvrir, images, codes, visibles };
})();
