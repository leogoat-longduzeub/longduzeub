// Le chemin entre ce jeu et la liaison commune (tele/). Le dessin part en paquets numérotés : { p: partie, d: numéro du dessin, n, o: ordres }.
// Le paquet « r » recommence le dessin à zéro. Si la TV voit un trou, elle demande « redonne » et tout repart.
const Liaison = (() => {
  let L = null, n = 0, lien = "", arrets = [], bloc = null;
  const A = Salon.adresseTV;
  // Dans la salle d'attente : où en est la TV ?
  function salle(s) {
    L = Tele.lier(s); bloc ??= document.createElement("p"); bloc.className = "etat-tv";
    const dire = () => { const ok = L.lienTV !== "absente"; bloc.classList.toggle("ok", ok); bloc.textContent = ok ? "La TV est reliée." : `Sur la TV, ouvre ${A} et entre le code ${s.code}.`; };
    L.quand("tv", dire); return bloc;
  }
  // o : { message(m), etat(), dessin(), anciens() }. dessin et anciens : renvoyer le dessin en cours, et les miens d'avant.
  function ouvrir(s, o) {
    fermer(); L = Tele.lier(s); lien = L.lienTV;
    arrets = [L.quand("message", m => m.de === "tv" ? m.type === "redonne" ? o.dessin() : m.type === "galerie" ? o.galerie(m.data) : m.type === "anciens" && o.anciens() : o.message(m)), L.quand("etat", o.etat),
      L.quand("tv", t => { if ((t.neuve || t.lien !== lien) && t.lien !== "absente") o.dessin(); lien = t.lien; })];
  }
  function fermer() { arrets.forEach(f => f()); arrets = []; }
  const paquet = (p, d, o, plus) => L.envoyer("tv", "trait", { p, d, n: ++n, o, ...plus });
  function tout(p, d, traits) {
    let lot = [], taille = 0, r = 1; const partir = () => { paquet(p, d, lot, { v: 1, ...(r && { r }) }); r = 0; lot = []; taille = 0; };
    for (const t of traits) for (let i = 0; i < t.p.length; i += 200) {
      const m = t.p.slice(i, i + 200), l = i ? [[1, ...m]] : [[0, t.c, t.e, m[0], m[1]], [1, ...m.slice(2)]]; lot.push(...l); taille += m.length * 5; if (taille > 4500) partir();
    }
    if (r || lot.length) partir();
  }
  // Demande à la TV tous les dessins de la partie. Faux si elle est trop loin : chacun n'a alors que les siens.
  const galerie = () => L.lent || L.lienTV === "absente" ? false : (L.envoyer("tv", "galerie", {}), true);
  return { salle, galerie, ouvrir, fermer, tout, ordres: (p, d, l) => paquet(p, d, l), ancien: (p, d, t) => L.lent || L.envoyer("tv", "ancien", { p, d, t }),
    rythme: () => L.lent ? 1500 : 40, etat: () => L?.etat, heure: () => L.maintenant(), dire: (type, data) => L.envoyer("hote", type, data), ecrire: (e, plus) => L.ecrire(e, plus),
    attenteBuzz: s => s.joueurs.some(j => L.lienDe(j.id) !== "direct") ? 450 : 120, sansTV: () => L.lienTV === "absente" };
})();
