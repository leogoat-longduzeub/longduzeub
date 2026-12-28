// Une partie d'entraînement : un faux salon, sans réseau, avec des joueurs simulés.
// Il a les mêmes fonctions que le vrai salon (../commun/salon.js), donc le jeu ne voit pas la différence.
function salonEntrainement() {
  const ecoutes = {}, moi = "moi", M = Moteur;
  const NOMS = ["Robo", "Zigzag", "Turbo", "Pixel"];
  const s = {
    code: "ESSAI", moi, hote: moi, estHote: true, entrainement: true, camp: "f", phase: "attente", etat: null, positions: {},
    joueurs: [{ id: moi, pseudo: Compte.moi().pseudo || "Toi", photo: Compte.moi().photo, style: Compte.moi().style, data: {} },
      ...NOMS.map((n, i) => ({ id: "robot" + i, pseudo: n, photo: "", data: {} }))],
    ecouter(evt, fn) { (ecoutes[evt] ??= new Set()).add(fn); if (s[evt] !== undefined) fn(s[evt]); return () => ecoutes[evt].delete(fn); },
    maintenant: () => Date.now(),
    maFiche: d => fiche(moi, d),
    position(d) { if (d) s.positions[moi] = d; else delete s.positions[moi]; dire("positions"); },
    ecrire(e) { s.etat = e; dire("etat"); },
    rejouer() { s.etat = null; s.positions = {}; robots = {}; s.joueurs.forEach(j => j.data = {}); dire("joueurs"); dire("etat"); },
    quitter() { clearInterval(minuteur); }, suivrePositions() {}, fermer() { clearInterval(minuteur); },
  };
  const dire = evt => ecoutes[evt]?.forEach(fn => fn(s[evt]));
  const de = id => s.joueurs.find(j => j.id === id);
  function fiche(id, d) { Object.assign(de(id).data, d); dire("joueurs"); }
  const emettre = (id, type, donnees) => fiche(id, { j: [...(de(id).data.j ?? []), { id: id + Date.now() + type, type, t: Date.now(), donnees }] });

  // Les robots marchent, fuient, cherchent et touchent, selon le mode.
  let robots = {}, envoye = {}, chutes = null, traces = {};
  s.equipesEssai = mode => {
    const m = M.MODES[mode], moiC = s.camp === "c", l = {};
    if (m.solo) for (const j of s.joueurs) l[j.id] = "f";
    else if (m.moitie) Object.assign(l, { moi: s.camp, robot0: s.camp, robot1: moiC ? "f" : "c", robot2: moiC ? "f" : "c" });
    else if (m.un) { for (const j of s.joueurs) l[j.id] = "c"; l[moiC ? "robot1" : "moi"] = "f"; if (mode === "solo" && !moiC) { delete l.robot2; delete l.robot3; } }
    else Object.assign(l, { robot1: "f", robot2: "f" }, moiC ? { moi: "c", robot3: "f" } : { moi: "f", robot0: "c" });
    robots = {}; envoye = {}; chutes = null; traces = {};
    return l;
  };
  s.robots = () => robots; s.traces = () => traces;
  // Où ce robot a-t-il envie d'aller ?
  function choisir(e, sit, j, r, z, t, bases) {
    const autre = j.camp === "c" ? "f" : "c", vers = p => M.dansCercle(p, 6, Math.random), ou = id => id === moi ? s.positions[moi] : robots[id]?.pos;
    if (bases) {
      if (sit.phase === "cache" || j.renvoye || sit.porte[autre] === j.id) return vers(bases[j.camp]);
      const voleur = sit.porte[j.camp]; if (voleur && ou(voleur)) return vers(ou(voleur));
      return Math.random() < .6 && !sit.porte[autre] ? vers(bases[autre]) : M.dansCercle(bases[j.camp], 60, Math.random);
    }
    const chute = chutes.find(m => t > m.annonce && t < m.t && M.distance(m, r.pos) < m.r + 6);
    if (chute && Math.random() < .8) { const d = Math.max(1, M.distance(chute, r.pos)), k = (chute.r + 15) / d; return { lat: chute.lat + (r.pos.lat - chute.lat) * k, lng: chute.lng + (r.pos.lng - chute.lng) * k }; }
    if (e.reglages.mode === "balises" && sit.phase === "chasse") {
      const l = M.balises(e).filter(b => !sit.balises[b.id]).sort((a, b) => M.distance(a, r.pos) - M.distance(b, r.pos));
      if (j.camp === "f" && l.length && Math.random() < .75) return M.dansCercle(l[Math.random() < .7 ? 0 : Math.floor(Math.random() * l.length)], 5, Math.random);
      if (j.camp === "c" && l.length && Math.random() < .4) return M.dansCercle(l[Math.floor(Math.random() * l.length)], 25, Math.random);
    }
    const vues = M.cibles(e, sit, j.id, t).map(id => s.positions[id]).filter(Boolean);
    if (sit.phase === "chasse" && vues.length && Math.random() < .7) return M.dansCercle(vues[Math.floor(Math.random() * vues.length)], 30, Math.random);
    const c = z.suivante ?? z; return M.dansCercle(c, c.r * .8, Math.random);
  }
  function avancer() {
    const e = s.etat; if (!e?.debut) return;
    const brut = s.joueurs.flatMap(j => (j.data.j ?? []).map(v => ({ ...v, de: j.id }))), arrets = M.pauses(brut), heure = M.horloge(arrets);
    if (arrets.at(-1)?.b === Infinity) return;
    const t = heure(Date.now()), journal = brut.map(v => ({ ...v, t: heure(v.t) }));
    const sit = M.situation(e, journal, t), z = M.zone(e, t), mode = e.reglages.mode, chasse = sit.phase === "chasse";
    if (sit.phase === "fin" || t < e.debut) return;
    chutes ??= M.meteores(e);
    const n = M.envoi(e, t), ici = s.ici?.(), bases = mode === "drapeau" ? M.bases(e) : null;
    for (const j of Object.values(sit.joueurs)) {
      if (j.id === moi || !j.actif) continue;
      const r = robots[j.id] ??= { pos: M.dansCercle(bases?.[j.camp] ?? e.reglages.zone, bases ? 15 : e.reglages.zone.r * .5, Math.random), but: null, pv: 100 };
      if (j.camp === "c" && !chasse && !bases) continue;
      // Près d'une balise, un robot fugitif attend qu'elle soit activée.
      if (mode === "balises" && chasse && j.camp === "f") {
        const b = M.balises(e).find(b => !sit.balises[b.id] && M.distance(b, r.pos) < 12);
        if (b) { r.but = r.pos; if (r.balise?.id !== b.id) r.balise = { id: b.id, t }; else if (t - r.balise.t > M.TEMPS_BALISE) { emettre(j.id, "balise", { id: b.id }); r.balise = null; r.but = null; } } else r.balise = null;
      }
      const danger = chutes.some(m => t > m.annonce && t < m.t && r.but && M.distance(m, r.but) < m.r);
      if (!r.but || !r.balise && M.distance(r.pos, r.but) < 6 || danger || (!bases && M.distance(r.but, z) > z.r * .92) || (bases && (j.renvoye || sit.porte[j.camp === "c" ? "f" : "c"] === j.id) && M.distance(r.but, bases[j.camp]) > 10)) r.but = choisir(e, sit, j, r, z, t, bases);
      const d = M.distance(r.pos, r.but), v = j.gele || mode === "sardines" && j.camp === "f" && chasse ? 0 : j.camp === "c" || bases ? 2.6 : 1.9, f = Math.min(1, v / Math.max(d, .01));
      r.pos = { lat: r.pos.lat + (r.but.lat - r.pos.lat) * f, lng: r.pos.lng + (r.but.lng - r.pos.lng) * f };
      if (e.reglages.interdits?.length && M.interdit(e.reglages, r.but)) r.but = M.lieu(e.reglages, z, z.r * .8, Math.random);
      const l = traces[j.id] ??= []; if (!l.length || M.distance({ lat: l.at(-1)[1], lng: l.at(-1)[2] }, r.pos) > 6) l.push([(t - e.debut) / 1000, r.pos.lat, r.pos.lng]);
      const envoi = q => { s.positions[j.id] = { ...r.pos, p: 8, t, q }; dire("positions"); };
      const m = envoye[j.id] ??= { n: 0, vus: new Set(), t: 0 };
      if (!chasse) continue;
      if (j.camp === s.camp && M.AVEC_SIGNAUX.includes(mode) && t - (r.signal ?? t - 30000) > 60000 && Math.random() < .03) { r.signal = t; emettre(j.id, "signal", { m: Math.floor(Math.random() * 3), lat: +r.pos.lat.toFixed(5), lng: +r.pos.lng.toFixed(5) }); }
      for (const c of chutes) if (t >= c.t && t - c.t < 5000 && !m.vus.has(c.id)) { m.vus.add(c.id); if (M.distance(c, r.pos) < c.r && (r.pv -= 50) <= 0) { emettre(j.id, "rendu", { cause: "meteore" }); break; } }
      if (bases) {
        const autre = j.camp === "c" ? "f" : "c", pres = b => M.distance(r.pos, b) < 25;
        if (j.renvoye) { if (pres(bases[j.camp])) emettre(j.id, "retour", {}); }
        else if (sit.porte[autre] === j.id) { if (pres(bases[j.camp])) emettre(j.id, "marque", {}); }
        else if (!sit.porte[autre] && pres(bases[autre])) emettre(j.id, "prise", {});
      }
      if (M.enContinu(e, sit, j.id)) { if (t - m.t > 4000) { m.t = t; m.n = n; envoi("direct"); } }
      else if (n !== m.n) { m.n = n; if (mode !== "meteores" && (j.camp === "f" || e.reglages.voir)) envoi("ping"); }
      const chezMoi = !bases || M.distance(r.pos, bases[j.camp]) < M.distance(r.pos, bases[j.camp === "c" ? "f" : "c"]);
      if (chezMoi && t - M.chasseA(e) > 20000 && !(sit.bombe && t - sit.bombe.depuis < 6000)) for (const id of M.cibles(e, sit, j.id, t)) {
        const p = id === moi ? ici : robots[id]?.pos;
        if (p && M.distance(r.pos, p) < 9) { emettre(j.id, "capture", { cible: id, code: M.codeDe(e, id, sit.joueurs[id].fois) }); r.but = null; break; }
      }
      if (j.camp === "c" || M.MODES[mode].solo || bases) continue;
      for (const x of sit.effets) {
        if (m.vus.has(x.id) || x.camp === "f") continue;
        if (x.p === "scan" || (x.p === "drone" && M.distance(x, r.pos) < M.POUVOIRS.drone.rayon)) { m.vus.add(x.id); envoi(x.p); }
      }
      for (const x of sit.pieges) if (!m.vus.has(x.id) && M.distance(x, r.pos) < M.POUVOIRS.piege.rayon) { m.vus.add(x.id); envoi("piege"); emettre(j.id, "declenche", { id: x.id }); }
    }
  }
  const minuteur = setInterval(avancer, 1000);
  return s;
}
