// Les titres de fin : un pour chaque joueur, tirés de ce qui s'est vraiment passé. Chargé par salon.js au début d'une partie.
//   Titres.suivre(salon)            regarde passer les états publics du jeu et compte
//   Titres.montrer(element, salon)  à la fin : l'hôte choisit les titres, les écrit dans sa fiche, et tout le monde affiche les mêmes
// Pour un nouveau jeu avec `etat.gens` et `etat.points`, il n'y a rien à faire. Pour des titres à lui : une fonction dans REGARDS et ses lignes dans PROPRES.
const Titres = (() => {
  const { el } = Salon.outils, pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, copie = x => JSON.parse(JSON.stringify(x));
  // Ces jeux ont déjà leur récit, leur film ou leurs portraits de fin, ou se gagnent tous ensemble.
  const SANS = ["fugitif", "tueur", "mission-secrete", "loup-garou", "qui-de-nous", "braquage"];
  let suivi = null;

  /* ---------- Ce qu'on regarde dans chaque jeu : plus(id, quoi, combien), une(cle) n'est vraie qu'une fois par clé ---------- */
  const REGARDS = {
    menteur(e, { mettre }) {
      const n = {}, a = (id, q) => { (n[id] ??= {})[q] = (n[id][q] ?? 0) + 1; };
      for (const h of e.histoire ?? []) for (const [id, v] of Object.entries(h.votes ?? {})) { if (v === h.bluff) a(id, "vu"); else { a(id, "eu"); a(h.de, h.bluff ? "trompe" : "louche"); } }
      mettre(n);
    },
    "plus-proche"(e, { une, plus }) {
      const r = e.phase === "revele" && e.revele?.rep; if (!r || !une("q" + e.numero)) return; const l = Object.entries(r), loin = Math.max(...l.map(([, x]) => x.rang));
      for (const [id, x] of l) { if (x.pile) plus(id, "pile"); if (l.length > 2 && loin && x.rang === loin) plus(id, "loin"); if (x.sur && x.gain < 0) plus(id, "sur"); }
    },
    "bon-ordre"(e, { une, plus }) { if (e.phase === "resultat" && une("m" + e.numero) && e.plantage?.id) plus(e.plantage.id, "plante"); for (const [id, n] of Object.entries(e.parfaits ?? {})) if (une("p" + id + n)) plus(id, "parfait"); },
    "petit-bac"(e, { une, plus }) {
      if (e.premier && une("v" + e.manche)) plus(e.premier, "vite"); if (e.phase !== "verdict" || !une(`t${e.manche}-${e.theme}`)) return;
      for (const g of e.groupes ?? []) for (const id of g.auteurs ?? []) { if (g.coeurs) plus(id, "aime", g.coeurs); if (!g.ok) plus(id, "refuse"); }
    },
    dessin(e, { une, plus }) { if (e.rate && une(`r${e.tour}-${e.rate.n}`)) plus(e.rate.id, "rate"); if (e.phase === "resultat" && e.trouve && une("t" + e.tour)) { plus(e.trouve, "trouve"); plus(e.dessinateur, "dessine"); } },
    "dessin-telephone"(e, { une, plus }) {
      if (e.phase === "montre") (e.pages ?? []).forEach((p, k) => { if (p.vide && une(`v${e.manche}-${e.carnet}-${k}`)) plus(p.de, "blanc"); });
      if ((e.phase === "resultat" || e.phase === "fin") && une("m" + e.manche)) for (const [id, n] of Object.entries(e.gains ?? {})) if (n) plus(id, "drole", n);
    },
    "la-bombe"(e, { une, plus }) { if (e.passe && une("p" + e.n)) plus(e.passe.de, "passe"); if (e.phase === "boum" && une("b" + e.manche)) plus(e.porteur, "boum"); if (e.phase === "fin" && une("fin")) { const r = e.gens.filter(g => !(e.sortis ?? []).some(x => (x.id ?? x) === g.id)); if (r.length === 1) plus(r[0].id, "debout"); } },
    "longueur-onde"(e, { une, plus }) {
      if (e.phase !== "revele" || !une("t" + e.tour)) return; const c = e.resultat?.cible, l = Object.entries(e.aiguilles ?? {}).map(([id, v]) => [id, Math.abs(v - c)]), loin = Math.max(...l.map(x => x[1]));
      for (const [id, d] of l) { if (d <= 3.5) plus(id, "coeur"); if (d === loin && d > 30) plus(id, "perdu"); } if (l.length && l.reduce((s, x) => s + x[1], 0) / l.length <= 9) plus(e.guide, "guide");
    },
    undercover(e, { mettre }) {
      const n = {}; if ((e.scrutins ?? []).length < 2) return; for (const j of e.joueurs) n[j.id] = { voix: 0, calme: 1 };
      for (const s of e.scrutins) for (const x of Object.values(s.votes ?? {})) if (n[x]) { n[x].voix++; n[x].calme = 0; } mettre(n);
    },
    rafale(e, { une, plus }) {
      if (e.phase === "bilan" && e.bilan?.length && une("n" + e.no)) plus(e.bilan[0].id, "gagne"); if (e.phase !== "fin") return;
      const v = e.gens.find(g => !g.sorti)?.id; for (const [de, a] of Object.entries(e.paris ?? {})) if (a === v && une("pari" + de)) plus(de, "pari"); const p = e.gens.find(g => g.sorti === 1); if (p && une("sorti")) plus(p.id, "sorti");
    },
    tournoi(e, { une, plus }) {
      if (e.phase === "point" && e.bilan?.v && une("p" + e.n)) plus(e.bilan.l[0].id, "manche");
      if (e.phase === "vainqueur" && !e.m.ff && une("v" + e.n)) { const m = e.m, gens = c => e.gens.filter(g => g.camp === c); if (m.but > 1 && Math.min(m.sa, m.sb) === m.but - 1) for (const g of gens(m.v)) plus(g.id, "serre"); if (!m.t && !m.i && e.tours.length > 1) for (const g of gens(m.v === m.a ? m.b : m.a)) plus(g.id, "sorti"); }
      if (e.phase === "fin" && e.devins && une("fin")) for (const id of e.devins.ids) plus(id, "devin", e.devins.max);
    },
    tanks(e, { mettre }) { const m = e.memo; if (!m?.fin) return; mettre(Object.fromEntries(m.tanks.filter(t => !t.robot).map(t => [t.id, { detruit: t.detruits, paix: t.detruits ? 0 : 1 }]))); },
    "chasse-photo"(e, { une, plus }) { if (e.phase !== "resultat" || !e.resultats?.length || !une("d" + e.numero)) return; for (const r of e.resultats) for (const id of r.avec ?? [r.de]) { if (r.gagne) plus(id, "photo"); if (!r.voix) plus(id, "seul"); } }
  };
  // [ce qu'on a compté, le titre, l'explication, combien il en faut]. Seul celui qui en a le plus reçoit le titre.
  const PROPRES = {
    menteur: [["trompe", "Pinocchio en or", n => `A trompé ${pl(n, "personne")}`, 2], ["vu", "Détecteur de mensonges", n => `${pl(n, "histoire")} percée${n > 1 ? "s" : ""} à jour`, 2], ["louche", "Trop louche pour être vrai", n => `${pl(n, "vote")} contre ses histoires vraies`, 2], ["eu", "Croit tout ce qu'on lui dit", n => `S'est fait avoir ${n} fois`, 2]],
    "plus-proche": [["pile", "Le compas dans l'œil", n => n > 1 ? `Pile sur la réponse ${n} fois` : "Pile sur la réponse", 1], ["sur", "Sûr et certain, hélas", () => "« Je suis sûr »… et à côté", 1], ["loin", "Dans une autre galaxie", n => `${n} fois la réponse la plus loin`, 2]],
    "bon-ordre": [["parfait", "Cerveau bien rangé", n => `${n} ordre${n > 1 ? "s" : ""} sans faute`, 1], ["plante", "Tout à l'envers", n => `${pl(n, "plantage")} de compétition`, 1]],
    "petit-bac": [["vite", "Stylo de feu", n => n > 1 ? `Premier à finir ${n} fois` : "Premier à finir une manche", 1], ["aime", "Chouchou du groupe", n => `${n} cœur${n > 1 ? "s" : ""} pour ses réponses`, 1], ["refuse", "Avocat sans cause", n => `${pl(n, "réponse")} refusée${n > 1 ? "s" : ""}`, 2]],
    dessin: [["trouve", "Œil de lynx", n => `${pl(n, "dessin")} deviné${n > 1 ? "s" : ""}`, 1], ["dessine", "Petit Picasso", n => `${pl(n, "dessin")} compris par les autres`, 1], ["rate", "Buzz d'abord, réfléchit après", n => `${pl(n, "réponse")} à côté`, 2]],
    "dessin-telephone": [["drole", "Artiste du massacre", n => `${n} voix pour ses dessins`, 2], ["blanc", "Page blanche", n => `${pl(n, "page")} rendue${n > 1 ? "s" : ""} vide${n > 1 ? "s" : ""}`, 1]],
    "la-bombe": [["debout", "Nerfs d'acier", () => "Dernière personne debout", 1], ["boum", "Aimant à bombes", n => `A explosé ${n} fois`, 2], ["passe", "Main brûlante", n => `A refilé la bombe ${n} fois`, 3]],
    "longueur-onde": [["guide", "Antenne du groupe", n => n > 1 ? `Des indices compris ${n} fois` : "Un indice parfaitement compris", 1], ["coeur", "Télépathe", n => `${n} fois en plein cœur`, 1], ["perdu", "Sur une autre fréquence", n => `À l'autre bout du cadran ${n} fois`, 1]],
    undercover: [["voix", "Tête de coupable", n => `${n} voix reçues dans la partie`, 2], ["calme", "Sous les radars", () => "Pas une seule voix de toute la partie", 1]],
    rafale: [["gagne", "Réflexes en or", n => `Premier de ${pl(n, "manche")}`, 1], ["pari", "Bonne boule de cristal", () => "A misé sur le bon finaliste", 1], ["sorti", "Parti chercher à boire", () => "Dehors avant tout le monde", 1]],
    tournoi: [["devin", "Boule de cristal", n => `${pl(n, "point")} de paris`, 1], ["serre", "Nerfs d'acier", n => `${pl(n, "match")} gagné${n > 1 ? "s" : ""} à la dernière manche`, 1], ["manche", "Bête de compétition", n => `${pl(n, "manche")} en tête`, 2], ["sorti", "Parti chercher à boire", () => "Dehors dès le premier match", 1]],
    tanks: [["detruit", "Machine de guerre", n => `${n} tank${n > 1 ? "s" : ""} détruit${n > 1 ? "s" : ""}`, 1], ["paix", "Pacifiste en tank", () => "N'a détruit personne", 1]],
    "chasse-photo": [["photo", "Œil d'artiste", n => `${pl(n, "photo")} préférée${n > 1 ? "s" : ""}`, 1], ["seul", "Artiste incompris", n => `${pl(n, "photo")} sans aucune voix`, 1]]
  };
  // Quand il ne reste rien de vrai à dire de plus précis. Toujours gentils.
  const RESTE = [["Pilier de la soirée", "Sans qui on serait un de moins"], ["Force tranquille", "Là du début à la fin"], ["L'important, c'est de participer", "Et de revenir"], ["Champion de l'ambiance", "Le jury est formel"], ["Talent encore caché", "Bien caché"], ["Réserve de l'équipe", "Garde tout pour la prochaine"], ["Porte-bonheur des autres", "Service gratuit"], ["Légende en construction", "Les travaux avancent"]];

  /* ---------- Suivre ---------- */
  const memoire = "longduzeub.titres", garder = () => { try { sessionStorage.setItem(memoire, JSON.stringify(suivi.d)); } catch {} };
  function suivre(s) {
    suivi?.arret?.(); suivi = null; if (SANS.includes(s.jeu)) return;
    const jeu = s.jeu, cle = [s.code, jeu, s.partie].join("-"); let d = null; try { d = JSON.parse(sessionStorage.getItem(memoire)); } catch {}
    if (d?.cle !== cle) d = { cle, id: "", vus: [], n: {}, points: [], gens: [] };
    suivi = { s, jeu, d }; const vus = new Set(d.vus);
    const outils = { une: k => !vus.has(k) && !!vus.add(k) && !!d.vus.push(k), plus: (id, q, n = 1) => { (d.n[id] ??= {})[q] = (d.n[id][q] ?? 0) + n; }, mettre: n => { for (const [id, x] of Object.entries(d.n)) if (x.reac) (n[id] ??= {}).reac = x.reac; d.n = n; } };
    suivi.arret = s.ecouter("etat", () => {
      const e = s.etat?.partie ?? s.etat; if (!e || typeof e !== "object") return; const id = [e.id, e.numero, e.n].find(x => typeof x === "string") ?? "", gens = e.gens ?? e.joueurs ?? Object.keys(e.points ?? {}).map(id => ({ id }));
      if (id && id !== d.id) { Object.assign(d, { id, vus: [], n: {}, points: [], gens: [], gagnants: [] }); vus.clear(); }
      if (Array.isArray(gens)) d.gens = gens.map(g => g.id);
      if (Array.isArray(e.gagnants)) d.gagnants = e.gagnants;
      try { REGARDS[jeu]?.(e, outils); } catch (x) { console.warn("titres", x); }
      const p = e.points ?? (e.mode === "solo" ? e.scores : null); if (p && typeof p === "object" && !Array.isArray(p) && !e.equipe && d.gens.every(g => typeof p[g] === "number")) { const t = JSON.stringify(p); if (t !== JSON.stringify(d.points.at(-1)) && Object.values(p).some(Boolean)) d.points = [...d.points, copie(p)].slice(-60); }
      garder();
    });
  }

  function noter(id, q) { if (suivi) { const n = suivi.d.n[id] ??= {}; n[q] = (n[q] ?? 0) + 1; garder(); } }

  /* ---------- Choisir ---------- */
  function choisir({ s, jeu, d }) {
    const l = {}; d = { ...d, gens: d.gens.filter(g => s.joueurs.some(j => j.id === g)) }; const libres = () => d.gens.filter(g => !l[g]), donner = (id, titre, detail, vrai = 1) => { if (id && !l[id]) l[id] = [titre, detail, vrai]; };
    for (const [q, titre, detail, min] of [...(PROPRES[jeu] ?? []), ["reac", "Commentateur officiel", n => `${n} réactions envoyées`, 4]]) { // le premier seul, ou à égalité quelqu'un qui n'a encore rien
      const n = id => d.n[id]?.[q] ?? 0, max = Math.max(0, ...d.gens.map(n)); if (max < min) continue; const tete = d.gens.filter(g => n(g) === max); if (tete.length > 2 && tete.length > d.gens.length / 2) continue;
      const x = tete.filter(g => !l[g]); if (x.length) donner(x[Math.floor(Math.random() * x.length)], titre, detail(max));
    }
    const h = d.points; if (h.length >= 3) {
      const fin = h.at(-1), rang = (p, id) => 1 + d.gens.filter(g => p[g] > p[id]).length, ieme = n => n === 1 ? "1er" : n + "e", milieu = h[Math.floor((h.length - 1) / 2)];
      const gain = (i, id) => h[i][id] - (h[i - 1]?.[id] ?? 0), haut = Math.max(...d.gens.map(g => fin[g])), restants = libres();
      const essais = [
        g => { const a = rang(milieu, g), b = rang(fin, g); return a - b >= 2 && ["Roi de la remontée", `${ieme(a)} à la moitié, ${ieme(b)} à la fin`]; },
        g => { const a = rang(milieu, g), b = rang(fin, g); return b - a >= 2 && ["Parti trop vite", `${ieme(a)} à la moitié, ${ieme(b)} à la fin`]; },
        g => { const e = haut - fin[g]; return rang(fin, g) === 2 && e > 0 && e <= Math.max(1, haut * .08) && ["À un cheveu", `${pl(e, "point")} derrière la première place`]; },
        g => h.every((_, i) => gain(i, g) > 0) && ["Métronome", "Des points à chaque manche"],
        g => { const m = Math.max(...h.map((_, i) => gain(i, g))); return m > 0 && m >= fin[g] * .5 && h.length > 3 && ["Star d'un seul coup", `${pl(m, "point")} d'un coup, la moitié du total`]; },
        g => fin[g] === 0 && ["Grand cœur", "A laissé tous les points aux autres"]
      ];
      for (const f of essais) for (const g of restants) if (!l[g]) { const r = f(g); if (r && !Object.values(l).some(x => x[0] === r[0])) donner(g, ...r); }
    }
    if (d.gagnants?.length === 1) donner(d.gagnants[0], "Patron de la partie", "Rien à ajouter");
    const r = [...RESTE].sort(() => Math.random() - .5); for (const g of libres()) { const x = r.shift(); if (x) donner(g, ...x, 0); }
    return l;
  }

  /* ---------- Montrer ---------- */
  function montrer(e, s) {
    if (!suivi || suivi.s !== s) return; const zone = el("div", { class: "ti-zone" }), mien = suivi, n = [s.jeu, s.partie, mien.d.id].join("-"); let fait = false; e.append(zone);
    const voir = () => {
      const f = s.joueurs.map(j => j.data?.titres).find(t => t?.n === n && t.l && typeof t.l === "object"); if (!f || fait) return; fait = true;
      const l = s.joueurs.filter(j => Array.isArray(f.l[j.id])).map(j => ({ j, t: String(f.l[j.id][0]).slice(0, 60), d: String(f.l[j.id][1] ?? "").slice(0, 90), vrai: f.l[j.id][2] })); if (!l.length) return;
      l.sort((a, b) => (b.j.moi ? 1 : 0) - (a.j.moi ? 1 : 0)); zone.replaceChildren(el("p", {}, "Les titres"), el("ul", {}, ...l.map((x, i) => el("li", { class: x.j.moi ? "moi" : "", style: `animation-delay:${i * 90}ms` }, Compte.avatar(x.j), el("div", {}, el("b", {}, x.t), el("small", {}, `${x.j.moi ? "Toi" : x.j.pseudo}. ${x.d}`))))));
      const mon = l.find(x => x.j.moi && x.vrai); if (mon && !s.essai) try { const c = JSON.parse(localStorage.getItem("longduzeub.mestitres")) ?? {}, a = c[mon.t] ?? {}; if (a.c !== n + s.code) { c[mon.t] = { n: (a.n ?? 0) + 1, d: mon.d, j: s.jeu, t: Date.now(), c: n + s.code }; localStorage.setItem("longduzeub.mestitres", JSON.stringify(c)); } } catch {} // collection du Profil
      for (const x of l) if (x.vrai) Salon.moment?.(`${x.j.pseudo}, ${x.t}`);
    };
    const stop = s.ecouter("joueurs", () => { if (fait) return stop?.(); voir(); });
    // L'hôte laisse passer le dernier état avant de choisir.
    if (s.estHote) setTimeout(() => { if (s.fini || s.joueurs.some(j => j.data?.titres?.n === n)) return voir(); const l = choisir(mien); if (Object.keys(l).length) Promise.resolve(s.maFiche({ titres: { n, l } })).then(voir).catch(() => {}); }, 500); else voir();
  }

  document.head.append(el("style", {}, `
.ti-zone{display:grid;gap:8px;margin-top:4px}.ti-zone:empty{display:none}.ti-zone ul{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:4px}
.ti-zone li{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:18px;text-align:left;animation:ti-monte .5s both cubic-bezier(.22,1,.36,1)}.ti-zone .moi{background:#ffffff1a}.ti-zone .rond{flex:none;width:44px;height:44px;font-size:18px}
.ti-zone li b{display:block;font-weight:600;line-height:1.2}.ti-zone small{display:block;margin-top:2px;font-size:14px;line-height:1.3;opacity:.75;overflow-wrap:anywhere}
@keyframes ti-monte{from{opacity:0;transform:translateY(12px)}}.calme .ti-zone li{animation:none}@media(prefers-reduced-motion:reduce){.ti-zone li{animation:none}}`));
  return { suivre, noter, montrer };
})();
