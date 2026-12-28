// Les bots du « Braquage » (voir commun/essai.js). Ils jouent quand c'est leur tour ; le reste du temps, leurs informations
// s'affichent sous les tiennes, comme s'ils les disaient à voix haute, et tu peux leur demander d'appuyer.
const Equipe = (() => {
  const pieces = (e, id) => { const p = Essai.salle.prives[id]; return p?.id === e.id && p.etape === e.etape ? p.pieces : []; };
  const jouer = (e, id, v, plus) => Essai.salle.gens.find(g => g.moi === id)?.agir("jouer", { v, ...plus, etape: e.etape });
  const bots = () => Essai.salle.gens.filter(g => !g.estHote), sait = e => bots().map(g => pieces(e, g.moi));
  function dire(e, s, { el, petit }) {
    const touche = (texte, g, v, plus) => el("button", { type: "button", class: "touche", onclick(ev) { const b = ev.currentTarget; b.disabled = true; setTimeout(() => { b.disabled = false; }, 700); jouer(e, g.moi, v, plus); } }, texte);
    const blocs = bots().map(g => {
      const p = pieces(e, g.moi), de = k => p.filter(x => x.k === k), l = [];
      const lasers = de("laser"); if (lasers.length) l.push(el("p", {}, `${Moteur.U(e).lasers.danger[lasers.length > 1 ? 1 : 0]} en ${lasers.map(x => "ABCDEFG"[x.v[0]] + (x.v[1] + 1)).join(", ")}`));
      const ordres = [...de("dir").map(x => [x.d, x.d]), ...de("inter").map(x => [x.i + 1, x.i]), ...p.filter(x => x.q === e.commun.i && x.rep).map(x => [x.rep, x.rep, { i: e.commun.i }])];
      if (de("lettre").length) l.push(el("ul", { class: "table" }, de("lettre").map(x => el("li", {}, petit(Decor.secret(e.commun.style ?? "glyphes", x.s), "large"), el("b", {}, x.l)))));
      if (de("signe").length) l.push(el("ul", { class: "table" }, de("signe").map(x => el("li", {}, petit(Moteur.U(e).signes ? Decor.image(Moteur.U(e).signes[x.s][1], 0, 0, 100) : Decor.signe(x.s, 'fill="#ffe08a"')), el("b", {}, x.n)))));
      const textes = p.filter(x => x.texte); if (textes.length) l.push(el("ul", { class: "infos" }, textes.map(x => el("li", {}, x.texte))));
      if (ordres.length) l.push(el("div", { class: "touches", style: `--c:${e.type === "quiz" ? 1 : 3}` }, ordres.map(o => touche(o[0], g, o[1], o[2]))));
      return l.length && el("div", { class: "bot" }, el("h3", {}, g.fiche.pseudo + (ordres.length ? " attend ton signal" : " dit")), l);
    });
    return blocs.filter(Boolean);
  }

  if (typeof Essai !== "undefined") Essai.robots(b => {
    const E = () => b.s.etat, agir = (e, v) => { if (E().id === e.id && E().etape === e.etape && E().phase === "jeu") return b.s.agir("jouer", { v, etape: e.etape }); };
    // La bonne manœuvre pour l'étape, connue de l'arbitre.
    function solution(e) {
      const x = Essai.salle.canaux.arbitre?.data.secret; if (!x) return null;
      if (e.type === "ordre") return x.ordre[e.commun.coupes.length];
      if (e.type === "places") { const v = []; x.rep.forEach((k, i) => { v[k] = i; }); return v; }
      return x.rep;
    }
    const erreur = e => ({ ronde: () => b.hasard(12), badge: () => b.hasard(12), rangee: () => b.hasard(8), digicode: () => [...e.commun.usees].slice(0, 4).join("") })[e.type]?.();
    return e => {
      if (e.pause) return;
      if (e.phase === "route") return b.une([e.id, "voie"].join(), 2500, 7000, () => { if (E().phase === "route") b.s.agir("voie", { v: b.hasard(2), etape: E().etape }); });
      if (e.phase === "vote") return b.une([e.id, "vote"].join(), 4000, 12000, () => { const l = b.s.joueurs.filter(j => j.id !== b.moi); if (E().phase === "vote") b.s.agir("vote", { v: l[b.hasard(l.length)].id, etape: E().etape }); });
      if (e.phase !== "jeu") return; const cle = [e.id, e.etape].join(), hote = b.s.hote, seconds = b.s.joueurs.filter(j => j.id !== hote).map(j => j.id);
      if (e.main === b.moi) {
        const n = e.commun.coupes?.length ?? 0;
        if (n === 0 && Math.random() < .3 && erreur(e) != null) b.une(cle + "essai", 7000, 11000, () => agir(e, erreur(e)));
        b.une([cle, "main", n, e.fautes].join(), n ? 1500 : 13000, n ? 3000 : 20000, () => agir(E(), solution(E())));
      }
      // Un bot garde son pouvoir pour une étape tirée au sort ; le traître attend un peu avant de saboter.
      const moi = e.gens.find(j => j.id === b.moi);
      if (moi?.pouvoir && !moi.use && moi.pouvoir !== "main") b.une(cle + "don", 25000, 60000, () => { if (E().etape === e.etape && E().phase === "jeu" && Math.random() < .4) b.s.agir("pouvoir", { etape: e.etape }); });
      if (b.s.prive?.traitre && b.s.prive.sabotages) b.une(cle + "sabotage", 15000, 40000, () => { if (E().etape === e.etape && E().phase === "jeu" && Math.random() < .5) b.s.agir("sabotage", { etape: e.etape }); });
      if (e.type === "immobile" && e.commun.tenus[hote] && !e.commun.tenus[b.moi]) b.une([cle, "tient", e.fautes, Object.keys(e.commun.tenus).length].join(), 300, 1500, () => { if (!E().commun?.tenus?.[b.moi]) agir(E(), 1); });
      if (e.type === "cles" && e.commun.tours[hote] && !e.commun.tours[b.moi]) b.une([cle, "cle", e.commun.tours[hote]].join(), 60, 450, () => agir(e, 1));
      if (e.type === "pas" && e.commun.de === hote && seconds[e.commun.faits % seconds.length] === b.moi) {
        const avant = e.commun.ecarts.at(-1), attente = avant == null ? 900 : avant > 1.7 ? 400 : avant * 1000 + 1000;
        b.une([cle, "pas", e.fautes, e.commun.faits].join(), attente, attente + 60, () => agir(e, 1));
      }
    };
  });
  return { dire, sait };
})();
