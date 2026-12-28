// Les règles du jeu, sans affichage. Seul le téléphone de l'arbitre s'en sert.
// G est du JSON simple : on peut le garder et reprendre la partie.
//   Moteur.nouvelle({joueurs:[{id}], roles, options}, maintenant) -> G
//   Moteur.action(G, id, data, maintenant), Moteur.tic(G, maintenant), Moteur.passer(G, maintenant) -> true si G a changé
//   Moteur.publique(G) : visible par tous. Moteur.privee(G, id) : visible par ce joueur. Moteur.meute(G), Moteur.cimetiere(G)
const Moteur = (() => {
  const R = typeof ROLES !== "undefined" ? ROLES : require("./roles.js").ROLES;
  const DUREES = typeof NARRATION !== "undefined" ? NARRATION.durees : {};
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const variante = (nom, n) => nom + (1 + Math.floor(Math.random() * n));

  // Secondes laissées pour agir ("libre" = sans limite).
  const TEMPS = { cartes: 60, cupidon: 45, amoureux: 25, garde: 30, voyante: 30, vision: 12, loups: 60, colere: 40, sauvage: 35, chien: 30, trappeur: 30, louvoyant: 30, renard: 30, detective: 35, grand: 30, hurleur: 30, pretre: 30, assassin: 30, pyromane: 30, dictateur: 30, noir: 25, blanc: 30, sorciere: 45, corbeau: 25, flute: 35, charmes: 20, chasseur: 35, succession: 30, capitaine: 45, vote: 45, parole: 20 };
  const RYTHME = { rapide: .6, normal: 1, tranquille: 1.7 };
  // Étapes où chacun peut voir qui doit agir et qui a répondu.
  const OUVERTES = ["cartes", "amoureux", "charmes", "capitaine", "debat", "parole", "vote", "chasseur", "succession"];
  const MEUTE = ["loup", "noir", "blanc", "grand", "louvoyant", "louveteau", "hurleur"], TUEURS = ["blanc", "assassin", "pyromane"];
  // Rôles appelés la nuit, un par un. "vision" suit ceux qui apprennent quelque chose.
  const APPELS = ["garde", "trappeur", "voyante", "vision", "louvoyant", "vision", "renard", "vision", "detective", "vision", "loups", "colere", "noir", "grand", "blanc", "hurleur", "sorciere", "pretre", "assassin", "pyromane", "dictateur", "corbeau", "flute"];
  const SEULS = [...new Set(APPELS)].filter(x => !["vision", "loups", "colere"].includes(x));
  const DE_JOUR = ["cartes", "aube", "capitaine", "elu", "corbeau_jour", "peur", "coup", "evenement", "parole", "debat", "vote", "verdict", "chasseur", "tir", "succession", "fin"];

  // Les mots que les morts peuvent souffler au village : assez vagues pour qu'on se dispute dessus.
  const SIGNES = ["Miroir", "Fleur", "Couteau", "Rire", "Silence", "Gauche", "Droite", "Lune", "Soleil", "Mensonge", "Ami", "Faim", "Chaussure", "Fenêtre", "Rouge", "Bleu", "Voisin", "Secret", "Main", "Regard", "Feu", "Eau", "Porte", "Chanson", "Hier", "Trop calme", "Trop bavard", "Lunettes", "Cheveux", "Dernier", "Premier", "Peur", "Pain", "Cloche", "Ombre", "Promesse", "Chat", "Pluie", "Deux", "Personne"];
  const BRUITS = ["porte", "tonnerre", "gong"], EVENEMENTS = ["brouillard", "fete", "orage", "silence"];

  function nouvelle({ joueurs, roles, options }, t) {
    const tirage = melanger(roles), G = {
      n: 0, tour: 0, etape: null, file: [], ordre: joueurs.map(j => j.id), joueurs: {},
      amoureux: null, infectes: [], charmes: [], potions: { vie: 1, mort: 1 }, noir: 1, garde: null, ancien: 1, pouvoirs: 1, idiot: 0,
      renard: 1, piege: 1, eau: 1, coup: 1, juge: 1, peur: null, essence: [], modele: null, contrat: null, pourquoi: {},
      capitaine: null, nuit: {}, corbeau: null, infos: {}, journal: [], vainqueur: null, pause: 0,
      calme: 0, serie: 0, moitie: 0, evenement: null, recit: [], paris: {}, fantomes: {}, bruits: [], bruit: null, mots: {},
      options: { rythme: "normal", debat: 180, capitaine: true, reveler: true, collectif: false, parole: 0, evenements: false, ...options },
    };
    joueurs.forEach((j, i) => { G.joueurs[j.id] = { id: j.id, role: tirage[i], vivant: true }; G.infos[j.id] = []; });
    const m = G.ordre.find(id => G.joueurs[id].role === "mercenaire");
    if (m) G.contrat = hasard(G.ordre.filter(id => id !== m));
    G.file = ["cartes", "crepuscule"];
    suivante(G, t);
    return G;
  }

  // Petites questions
  const vivants = G => G.ordre.filter(id => G.joueurs[id].vivant);
  const role = (G, id) => G.joueurs[id].role;
  // Ce qui s'est passé, pour raconter la partie à la fin : q = quoi, a = joueurs concernés, x = un détail.
  const noter = (G, q, a = [], x) => { (G.recit ??= []).push({ t: G.tour, j: DE_JOUR.includes(G.etape?.nom) ? 1 : 0, q, a: [a].flat().filter(Boolean), ...(x === undefined ? {} : { x }) }); };
  const estLoup = (G, id) => MEUTE.includes(role(G, id)) || G.infectes.includes(id);
  const camp = (G, id) => G.infectes.includes(id) ? "loups" : role(G, id) === "ange" && G.tour > 1 || role(G, id) === "mercenaire" && !contratOuvert(G) ? "village" : R[role(G, id)].camp;
  const contratOuvert = G => !!G.contrat && (G.tour <= 2 || G.mercenaire);
  const avec = (G, r) => vivants(G).filter(id => role(G, id) === r);
  const existe = (G, r) => G.ordre.some(id => role(G, id) === r);
  const coupleMixte = G => !!G.amoureux && camp(G, G.amoureux[0]) !== camp(G, G.amoureux[1]);
  // Les deux voisins vivants d'un joueur, dans l'ordre de la liste (même s'il vient de mourir).
  function voisins(G, id) {
    const o = G.ordre, i = o.indexOf(id), trouver = pas => { for (let k = 1; k < o.length; k++) { const x = o[(i + pas * k + o.length * k) % o.length]; if (G.joueurs[x].vivant && x !== id) return x; } return null; };
    return [...new Set([trouver(-1), trouver(1)])].filter(Boolean);
  }
  const meuteVivante = G => vivants(G).filter(id => estLoup(G, id));

  function acteurs(G, nom) {
    switch (nom) {
      case "cartes": case "amoureux": case "charmes": case "capitaine": return vivants(G);
      case "debat": return vivants(G);
      case "vote": return vivants(G).filter(id => !(G.idiot && role(G, id) === "idiot") && G.nuit.peur !== id);
      case "loups": return vivants(G).some(id => !estLoup(G, id)) ? meuteVivante(G) : [];
      case "colere": return G.nuit.colere && vivants(G).some(id => !estLoup(G, id) && id !== G.nuit.victime) ? meuteVivante(G) : [];
      case "grand": return !G.ordre.some(id => !G.joueurs[id].vivant && estLoup(G, id)) && vivants(G).some(id => !estLoup(G, id) && id !== G.nuit.victime) ? avec(G, "grand") : [];
      case "louvoyant": case "hurleur": return avec(G, nom);
      case "assassin": case "pyromane": return avec(G, nom).filter(id => !G.infectes.includes(id));
      case "renard": return G.pouvoirs && G.renard ? avec(G, nom) : [];
      case "trappeur": return G.pouvoirs && G.piege ? avec(G, nom) : [];
      case "pretre": return G.pouvoirs && G.eau ? avec(G, nom) : [];
      case "dictateur": return G.pouvoirs && G.coup ? avec(G, nom) : [];
      case "detective": return G.pouvoirs && vivants(G).length > 2 ? avec(G, nom) : [];
      case "sauvage": case "chien": return G.pouvoirs ? avec(G, nom) : [];
      case "noir": return G.noir && G.nuit.victime ? avec(G, "noir") : [];
      case "blanc": return meuteVivante(G).length > 1 ? avec(G, "blanc") : [];
      case "sorciere": return G.pouvoirs && (G.potions.vie || G.potions.mort) ? avec(G, "sorciere") : [];
      case "voyante": case "garde": case "corbeau": case "cupidon": return G.pouvoirs ? avec(G, nom) : [];
      case "vision": return G.nuit.vision ? [G.nuit.vision] : [];
      case "flute": return avec(G, "flute");
      case "chasseur": case "succession": case "parole": return [G.aAgir];
      default: return [];
    }
  }
  // Le rôle doit-il être appelé ? S'il est mort et que les rôles restent cachés, on l'appelle quand même.
  function appele(G, nom) {
    if (nom === "cupidon") return existe(G, "cupidon");
    if (nom === "amoureux") return !!G.amoureux;
    if (nom === "charmes") return G.charmes.length > 0 && !!G.nuit.charme;
    if (nom === "vision") return !!G.nuit.vision;
    if (nom === "colere") return acteurs(G, nom).length > 0;
    if (nom === "sauvage" || nom === "chien") return existe(G, nom);
    if (nom === "blanc" && G.tour % 2) return false;
    if (SEULS.includes(nom)) {
      if (acteurs(G, nom).length) return true;
      if (!existe(G, nom) || !G.pouvoirs && R[nom].camp === "village") return false;
      // Pouvoir déjà utilisé : on ne l'appelle plus, sauf si les rôles des morts sont cachés.
      if ({ noir: !G.noir, renard: !G.renard, trappeur: !G.piege, pretre: !G.eau, dictateur: !G.coup, grand: true, sorciere: !G.potions.vie && !G.potions.mort }[nom] && G.options.reveler) return false;
      return !G.options.reveler || avec(G, nom).length > 0;
    }
    return true;
  }

  function ouvrir(G, nom, t, narr = [], data = {}, attente = 0) {
    const o = G.options, qui = acteurs(G, nom);
    const parole = [...(G.avant ?? []), ...narr]; G.avant = [];
    const debut = t + parole.reduce((s, k) => s + (DUREES[k] ?? 0) + .35, 0) * 1000;
    let fin = null;
    if (!qui.length) fin = debut + (attente || (nom in TEMPS ? 5 + Math.random() * 6 : 2.5)) * 1000;
    else if (nom === "debat") fin = o.debat ? debut + o.debat * ({ fete: 1.5, orage: .5 }[G.evenement] ?? 1) * 1000 : null;
    else if (nom === "parole") fin = debut + (o.parole || TEMPS.parole) * 1000;
    else if (o.rythme !== "libre" && !(o.collectif && ["cartes", "amoureux", "vote", "capitaine"].includes(nom))) fin = debut + TEMPS[nom] * (RYTHME[o.rythme] ?? 1) * 1000;
    G.n++;
    G.etape = { n: G.n, nom, acteurs: qui, choix: {}, valides: [], narr: parole, debut, ouvert: debut, fin, data };
    return true;
  }

  function suivante(G, t) {
    for (;;) {
      const nom = G.file.shift();
      if (!nom) throw new Error("file vide");
      if (nom === "crepuscule") { crepuscule(G); continue; }
      if (nom === "bilan") { const v = vainqueur(G); if (v) return terminer(G, v, t); continue; }
      if (nom.startsWith("chasseur:") || nom.startsWith("succession:")) {
        const [e, id] = nom.split(":"); G.aAgir = id;
        if (e === "succession" && !vivants(G).length) continue;
        if (e === "chasseur" && !vivants(G).length) continue;
        return ouvrir(G, e, t, [e]);
      }
      // Temps de parole : un tour de table avant le débat, sauf un jour de silence.
      if (nom === "parole") {
        const v = vivants(G), k = Math.floor(Math.random() * v.length); if (!G.options.parole || G.evenement === "silence") continue;
        G.file.unshift(...[...v.slice(k), ...v.slice(0, k)].map(id => "parole:" + id)); G.tourDeTable = 1; continue;
      }
      if (nom.startsWith("parole:")) { const id = nom.slice(7); if (!G.joueurs[id]?.vivant) continue; G.aAgir = id; const un = G.tourDeTable; G.tourDeTable = 0; return ouvrir(G, "parole", t, un ? ["parole"] : [], { id }); }
      if (!appele(G, nom)) continue;
      return demarrer(G, nom, t);
    }
  }

  function crepuscule(G) {
    G.tour++;
    G.nuit = { peurAvant: G.nuit.peur }; G.corbeau = null; G.evenement = null; G.paris = {};
    G.mots = Object.fromEntries(G.ordre.filter(id => !G.joueurs[id].vivant).map(id => [id, melanger(SIGNES).slice(0, 3)]));
    if (G.colere) { G.nuit.colere = 1; G.colere = 0; }
    const f = ["nuit"];
    if (G.tour === 1) { f.push("cupidon", "amoureux"); if (G.options.collectif && existe(G, "cupidon")) f.push("nuit"); }
    if (G.tour === 1) f.push("sauvage", "chien");
    f.push(...APPELS, "charmes", "aube", "bilan");
    if (G.tour === 1 && G.options.capitaine) f.push("capitaine", "elu");
    f.push("coup", "peur", "corbeau_jour", "evenement", "parole", "debat", "vote", "verdict", "bilan", "crepuscule");
    G.file = f;
  }

  function demarrer(G, nom, t) {
    const col = G.options.collectif;
    switch (nom) {
      case "cartes": return ouvrir(G, nom, t, [variante("intro", 2), col ? "passe" : "cartes"]);
      case "nuit": return ouvrir(G, nom, t, [G.tour === 1 ? hasard(["nuit1", "nuit2"]) : variante("nuit", 8)]);
      case "amoureux": return ouvrir(G, nom, t, [col ? "amoureux_tour" : "amoureux"]);
      case "loups": return ouvrir(G, nom, t, [G.tour === 1 ? "loups1" : variante("loups", 3)]);
      case "vision": return ouvrir(G, nom, t, [], { de: role(G, G.nuit.vision) });
      case "aube": return aube(G, t);
      case "elu": return ouvrir(G, nom, t, ["capitaine_elu"], { id: G.capitaine }, 3);
      case "corbeau_jour": if (!G.corbeau || !G.joueurs[G.corbeau].vivant) return suivante(G, t);
        return ouvrir(G, nom, t, ["corbeau_jour"], { id: G.corbeau }, 3);
      case "peur": if (!G.nuit.peur || !G.joueurs[G.nuit.peur].vivant) return suivante(G, t);
        return ouvrir(G, nom, t, ["peur"], { id: G.nuit.peur }, 3);
      case "coup": return coup(G, t);
      case "evenement": {
        const o = G.options, l = EVENEMENTS.filter(x => x !== G.dernier && (x !== "brouillard" || !col) && (x !== "silence" || o.lieu !== "distance") && (!["fete", "orage"].includes(x) || o.debat));
        if (!o.evenements || !l.length || Math.random() < .45) return suivante(G, t);
        G.evenement = G.dernier = hasard(l); noter(G, "evenement", [], G.evenement); return ouvrir(G, nom, t, [G.evenement], { quoi: G.evenement }, 3.5);
      }
      case "debat": {
        const reste = vivants(G).length, avant = [];
        if (reste === 3 && G.ordre.length > 4) avant.push("trois"); else if (!G.moitie && G.ordre.length > 6 && reste <= G.ordre.length / 2) { G.moitie = 1; avant.push("moitie"); }
        return ouvrir(G, nom, t, [...avant, variante("debat", 4)]);
      }
      case "vote": { const bis = G.voteBis; G.voteBis = 0; return ouvrir(G, nom, t, [bis ? "juge" : variante("vote", 2)], { bis: !!bis }); }
      case "verdict": return verdict(G, t);
      default: return ouvrir(G, nom, t, [nom]);
    }
  }

  function tuer(G, id, cause, liste) {
    const j = G.joueurs[id];
    if (!j.vivant) return;
    j.vivant = false; j.cause = cause; j.tour = G.tour;
    if (role(G, id) === "louveteau") G.colere = 1;
    if (id === G.modele) { const s = avec(G, "sauvage")[0]; if (s && !G.infectes.includes(s)) convertir(G, s, "modele"); }
    if (id === G.contrat && avec(G, "mercenaire").length && contratOuvert(G)) { if (["vote", "coup"].includes(cause)) G.mercenaire = 1; else { G.contrat = null; G.infos[avec(G, "mercenaire")[0]].push({ type: "contrat" }); } }
    if (cause === "loups" && role(G, id) === "chevalier" && G.pouvoirs) { const i = G.ordre.indexOf(id); G.rouille = [...G.ordre.slice(i + 1), ...G.ordre.slice(0, i)].find(x => G.joueurs[x].vivant && estLoup(G, x)) ?? null; }
    if (role(G, id) === "ange" && G.tour === 1 && !["chagrin", "depart"].includes(cause)) G.angeMort = id;
    liste.push({ id, cause });
    G.journal.push({ tour: G.tour, id, cause }); noter(G, "mort", id, cause);
    if (cause !== "depart" && role(G, id) === "chasseur" && G.pouvoirs) G.suites.push("chasseur:" + id);
    if (G.capitaine === id) G.suites.push("succession:" + id);
    if (G.amoureux?.includes(id)) tuer(G, G.amoureux.find(x => x !== id), "chagrin", liste);
  }
  function convertir(G, id, cause) { noter(G, "converti", id, cause); G.infectes.push(id); G.pourquoi[id] = cause; G.infos[id].push({ type: "infecte", tour: G.tour }); }
  const avecSuites = (G, f) => { G.suites = []; const l = []; f(l); G.file.unshift(...G.suites); delete G.suites; return l; };

  function aube(G, t) {
    const N = G.nuit;
    const morts = avecSuites(G, l => {
      if (G.rouille && G.joueurs[G.rouille].vivant) tuer(G, G.rouille, "rouille", l);
      G.rouille = null;
      // Jusqu'à trois attaques des loups : la meute, sa colère, le grand méchant loup.
      for (const [quoi, w] of [["victime", N.victime], ["colere", N.victime2], ["grand", N.victime3]]) {
        let v = w;
        if (!v || !G.joueurs[v].vivant) continue;
        if (N.protege === v) { noter(G, "protege", v); continue; }
        if (N.piege === v && G.piege) { G.piege = 0; const p = hasard(meuteVivante(G)); if (p) tuer(G, p, "piege", l); continue; }
        if (quoi === "victime" && N.infecte) { convertir(G, v, "noir"); G.noir = 0; continue; }
        if (quoi === "victime" && N.sauve) { noter(G, "sauve", v); continue; }
        if (role(G, v) === "ancien" && G.ancien) { G.ancien = 0; noter(G, "resiste", v); continue; }
        tuer(G, v, "loups", l);
      }
      if (N.trahi) tuer(G, N.trahi, "blanc", l);
      if (N.poison) tuer(G, N.poison, "poison", l);
      if (N.eau) { const p = avec(G, "pretre")[0]; if (estLoup(G, N.eau)) tuer(G, N.eau, "eau", l); else if (p) tuer(G, p, "eau_rate", l); }
      if (N.assassine) tuer(G, N.assassine, "assassin", l);
      if (N.feu) { for (const id of G.essence) tuer(G, id, "feu", l); G.essence = []; }
    });
    G.garde = N.protege ?? null;
    const n = morts.filter(m => m.cause !== "chagrin").length;
    G.calme = n ? 0 : (G.calme ?? 0) + 1;
    const narr = [variante("jour", 6), n > 2 ? "hecatombe" : n > 1 ? "morts" : n ? variante("mort", 5) : G.calme > 1 ? "serie_calme" : variante("aucun", 3)];
    if (n > 2) narr.push("morts");
    if (!n) noter(G, "calme");
    if (morts.length > n) narr.push("chagrin");
    const ours = G.pouvoirs && avec(G, "ours")[0];
    if (ours) narr.push(voisins(G, ours).some(id => estLoup(G, id)) ? "ours_grogne" : "ours_calme");
    const grogne = ours ? narr.at(-1) === "ours_grogne" : null, signes = Object.values(N.signes ?? {}), signe = signes.length ? hasard(signes) : null;
    if (signe) { narr.push("signe"); noter(G, "signe", [], signe); }
    return ouvrir(G, "aube", t, narr, { morts, ours: grogne, signe }, (morts.length ? 6 : 3) + (signe ? 4 : 0));
  }

  function compter(G, choix, avecCorbeau) {
    const c = {};
    for (const [de, a] of Object.entries(choix)) if (a) c[a] = (c[a] ?? 0) + (de === G.capitaine ? 2 : 1);
    if (avecCorbeau && G.corbeau && G.joueurs[G.corbeau].vivant) c[G.corbeau] = (c[G.corbeau] ?? 0) + 2;
    const max = Math.max(0, ...Object.values(c));
    return { voix: c, tete: max ? Object.keys(c).filter(k => c[k] === max) : [] };
  }

  // Le dictateur condamne quelqu'un sans débat ni vote.
  function coup(G, t) {
    const c = G.nuit.coup, d = avec(G, "dictateur")[0];
    if (!c || !d || !G.joueurs[c].vivant || !G.pouvoirs) return suivante(G, t);
    G.coup = 0; G.file = G.file.slice(G.file.indexOf("bilan"));
    const juste = estLoup(G, c), morts = avecSuites(G, l => { tuer(G, c, "coup", l); if (!juste) tuer(G, d, "coup_rate", l); });
    return ouvrir(G, "coup", t, [juste ? "coup_reussi" : "coup_rate", ...(morts.some(m => m.cause === "chagrin") ? ["chagrin"] : [])], { morts }, 7);
  }

  function verdict(G, t) {
    // Le juge a demandé un deuxième vote : il se place après les suites de celui-ci.
    if (G.second) { G.second = 0; G.voteBis = 1; G.file.splice(G.file.indexOf("bilan") + 1, 0, "vote", "verdict", "bilan"); }
    const { choix } = G.scrutin, { voix, tete } = compter(G, choix, !G.options.collectif);
    // Dans le brouillard, on compte les voix sans dire qui a voté contre qui.
    const brume = G.evenement === "brouillard", data = { voix, choix: brume ? {} : choix, blancs: Object.values(choix).filter(x => !x).length, brume, morts: [] };
    const parier = id => { for (const [f, x] of Object.entries(G.paris ?? {})) if (id && x === id) G.fantomes[f] = (G.fantomes[f] ?? 0) + 1; G.paris = {}; };
    const bouc = tete.length > 1 && G.pouvoirs && avec(G, "bouc")[0];
    if (bouc) { data.id = bouc; parier(bouc); data.morts = avecSuites(G, l => tuer(G, bouc, "bouc", l)); return ouvrir(G, "verdict", t, ["bouc", ...(data.morts.length > 1 ? ["chagrin"] : [])], data, 7); }
    if (tete.length !== 1) { parier(null); noter(G, "egalite"); return ouvrir(G, "verdict", t, [hasard(["egalite", "egalite2"])], data, 6); }
    const id = data.id = tete[0];
    if (role(G, id) === "idiot" && !G.idiot && G.pouvoirs) { G.idiot = 1; data.gracie = true; parier(null); noter(G, "gracie", id); return ouvrir(G, "verdict", t, ["idiot"], data, 6); }
    if (role(G, id) === "ancien") G.pouvoirs = 0;
    const pour = Object.entries(choix).filter(([de]) => de !== id).map(([, x]) => x), unanime = !G.options.collectif && pour.length > 3 && pour.every(x => x === id), loup = estLoup(G, id);
    parier(id); noter(G, "vote", id, voix[id]); G.serie = loup ? Math.max(0, G.serie ?? 0) + 1 : Math.min(0, G.serie ?? 0) - 1;
    data.morts = avecSuites(G, l => tuer(G, id, "vote", l));
    const narr = [unanime ? "unanime" : variante("condamne", 3)];
    if (G.options.reveler) narr.push(role(G, id) === "ancien" ? "ancien" : estLoup(G, id) ? "etait_loup" : ["assassin", "pyromane"].includes(role(G, id)) ? "etait_seul" : "etait_innocent");
    if (G.options.reveler && Math.abs(G.serie) > 1 && role(G, id) !== "ancien") narr.push(loup ? "serie_loups" : "serie_innocents");
    if (data.morts.length > 1) narr.push("chagrin");
    return ouvrir(G, "verdict", t, narr, data, 7);
  }

  function vainqueur(G) {
    const v = vivants(G);
    if (G.angeMort) return "ange";
    if (G.mercenaire) return "mercenaire";
    if (!v.length) return "personne";
    if (v.length === 2 && coupleMixte(G) && G.amoureux.every(id => v.includes(id))) return "amoureux";
    const f = avec(G, "flute")[0];
    if (f && !G.infectes.includes(f) && v.every(id => id === f || G.charmes.includes(id))) return "flute";
    const loups = v.filter(id => estLoup(G, id)), tueurs = v.filter(id => TUEURS.includes(role(G, id)) && !(role(G, id) !== "blanc" && G.infectes.includes(id)));
    if (tueurs.length) {
      const autre = v.find(id => id !== tueurs[0]);
      return tueurs.length === 1 && (v.length === 1 || v.length === 2 && !estLoup(G, autre)) ? role(G, tueurs[0]) : null;
    }
    if (!loups.length) return "village";
    if (loups.length === v.length) return "loups";
    if (coupleMixte(G) && G.joueurs[G.amoureux[0]].vivant) return null;
    return loups.length >= v.length - loups.length ? "loups" : null;
  }
  function gagnants(G, v) {
    if (v === "personne") return [];
    if (v === "amoureux") return [...G.amoureux];
    if (v === "ange") return [G.angeMort];
    if (["blanc", "flute", "assassin", "pyromane", "mercenaire"].includes(v)) return G.ordre.filter(id => role(G, id) === v);
    return G.ordre.filter(id => camp(G, id) === v && !(coupleMixte(G) && G.amoureux.includes(id)));
  }
  function terminer(G, v, t) {
    G.vainqueur = v; noter(G, "fin", [], v); G.gagnants = gagnants(G, v); G.file = [];
    ouvrir(G, "fin", t, ["gagne_" + v], {});
    G.etape.fin = null;
    return true;
  }

  // Cibles permises à l'étape en cours.
  function cibles(G, id) {
    const v = vivants(G), e = G.etape.nom;
    switch (e) {
      case "cupidon": case "capitaine": return v;
      case "garde": return v.filter(x => x !== G.garde);
      case "loups": return v.filter(x => !estLoup(G, x));
      case "colere": case "grand": return v.filter(x => !estLoup(G, x) && x !== G.nuit.victime);
      case "hurleur": return v.filter(x => x !== id && x !== G.nuit.peurAvant);
      case "pyromane": return v.filter(x => x !== id && !G.essence.includes(x));
      case "trappeur": return v;
      case "blanc": return v.filter(x => x !== id && estLoup(G, x));
      case "flute": return v.filter(x => x !== id && !G.charmes.includes(x));
      case "vote": return G.options.collectif ? v : v.filter(x => x !== id);
      case "sauvage": case "louvoyant": case "renard": case "detective": case "pretre": case "assassin": case "dictateur": case "sorciere": case "voyante": case "corbeau": case "chasseur": case "succession": return v.filter(x => x !== id);
      default: return [];
    }
  }

  const peutJuger = (G, id) => role(G, id) === "juge" && G.joueurs[id].vivant && !!G.juge && !!G.pouvoirs && !G.etape.data.bis && !G.options.collectif;
  // Les morts : miser sur le prochain condamné (le jour), souffler un mot et faire un bruit (la nuit).
  const DEBATTRE = ["aube", "capitaine", "elu", "corbeau_jour", "peur", "evenement", "parole", "debat", "vote"];
  const estMort = (G, id) => !!G.joueurs[id] && !G.joueurs[id].vivant && !G.options.collectif && G.etape.nom !== "fin" && !(["chasseur", "succession"].includes(G.etape.nom) && G.aAgir === id);
  function outreTombe(G, id) {
    if (!estMort(G, id)) return null; const nuit = !DE_JOUR.includes(G.etape.nom), dit = G.nuit.signes?.[id];
    return { points: G.fantomes?.[id] ?? 0, ...(DEBATTRE.includes(G.etape.nom) ? { cibles: vivants(G), pari: G.paris?.[id] ?? null } : {}), ...(nuit && G.mots?.[id] ? { mots: G.mots[id], signe: dit ?? null } : {}), ...(nuit && !G.bruits?.includes(id) ? { bruit: true } : {}) };
  }
  function fantome(G, id, d) {
    const o = outreTombe(G, id); if (!o) return false;
    if (d.pari && o.cibles?.includes(d.pari) && o.pari !== d.pari) { G.paris[id] = d.pari; return true; }
    if (d.signe && o.mots?.includes(d.signe) && !o.signe) { (G.nuit.signes ??= {})[id] = d.signe; return true; }
    if (d.bruit && o.bruit && BRUITS.includes(d.bruit)) { G.bruits.push(id); G.bruit = { n: G.bruits.length, nom: d.bruit }; return true; }
    return false;
  }
  function action(G, de, d, t) {
    const E = G.etape, e = E.nom;
    if (!G.pause && d?.fantome) return fantome(G, de, d.fantome);
    if (G.pause || !d || d.n !== E.n) return false;
    if (e === "loups" && d.espion && role(G, de) === "fille" && G.joueurs[de].vivant && G.pouvoirs && !G.options.collectif && !G.nuit.espion) {
      const loup = hasard(E.acteurs.filter(x => x !== de)), autres = vivants(G).filter(x => x !== de && !estLoup(G, x));
      if (!loup || !autres.length) return false;
      G.nuit.espion = 1;
      G.infos[de].push({ type: "espion", tour: G.tour, ids: melanger([loup, hasard(autres)]) });
      if (Math.random() < .25) { G.nuit.repere = de; }
      return true;
    }
    if (e === "vote" && d.juge && peutJuger(G, de)) { G.juge = 0; G.second = 1; G.infos[de].push({ type: "juge", tour: G.tour }); return true; }
    if (!E.acteurs.includes(de) || E.valides.includes(de)) return false;
    const ok = cibles(G, de), bon = id => typeof id === "string" && ok.includes(id);
    let r = null;
    switch (e) {
      case "cartes": case "amoureux": case "charmes": case "vision": case "debat": case "parole": r = 1; break;
      case "cupidon": case "detective": r = Array.isArray(d.ids) && d.ids.length === 2 && d.ids[0] !== d.ids[1] && d.ids.every(bon) ? d.ids : null; if (!r) return false; break;
      case "flute": r = [...new Set(d.ids ?? [])].filter(bon).slice(0, 2); if (!r.length && ok.length) return false; break;
      case "garde": case "voyante": case "loups": case "capitaine": case "succession": case "sauvage": case "trappeur": case "louvoyant": case "renard": case "colere": case "grand": if (!bon(d.id)) return false; r = d.id; break;
      case "chasseur": case "corbeau": case "blanc": case "vote": case "pretre": case "dictateur": case "assassin": case "hurleur": if (d.id && !bon(d.id)) return false; r = d.id || null; break;
      case "noir": case "chien": r = !!d.oui; break;
      case "pyromane": r = d.feu && G.essence.some(id => G.joueurs[id].vivant) ? { feu: 1 } : { id: bon(d.id) ? d.id : null }; break;
      case "sorciere": r = { vie: !!d.vie && !!G.potions.vie && !!G.nuit.victime, mort: G.potions.mort && bon(d.mort) ? d.mort : null }; break;
      default: return false;
    }
    E.choix[de] = r;
    if (["loups", "colere"].includes(e) && d.essai && !G.options.collectif) return true;
    E.valides.push(de);
    // Débat : on passe au vote quand plus de la moitié le demande.
    const assez = G.options.collectif || (e === "debat" ? E.valides.length > E.acteurs.length / 2 : E.valides.length === E.acteurs.length);
    if (assez) conclure(G, t);
    return true;
  }

  function conclure(G, t) {
    const E = G.etape, e = E.nom, un = E.choix[E.acteurs[0]], N = G.nuit;
    let fin = e + "_fin";
    switch (e) {
      case "cupidon":
        if (E.acteurs.length) {
          G.amoureux = un ?? melanger(vivants(G)).slice(0, 2); noter(G, "cupidon", G.amoureux);
          G.amoureux.forEach((id, i) => G.infos[id].push({ type: "amoureux", ids: [G.amoureux[1 - i]] }));
        }
        break;
      case "garde": N.protege = un ?? null; break;
      case "voyante": case "louvoyant": case "renard": case "detective":
        N.vision = null;
        if (un) {
          const qui = E.acteurs[0], trio = e === "renard" ? [...new Set([un, ...voisins(G, un)])] : null;
          const info = e === "renard" ? { type: "flair", tour: G.tour, ids: trio, loup: trio.some(x => x !== qui && estLoup(G, x)) } : e === "detective" ? { type: "camps", tour: G.tour, ids: un, meme: camp(G, un[0]) === camp(G, un[1]) && (camp(G, un[0]) !== "seul") } : { type: "vision", tour: G.tour, ids: [un], role: G.infectes.includes(un) ? "loup" : role(G, un) };
          if (e === "renard" && !info.loup) G.renard = 0;
          G.infos[qui].push(info); N.vision = qui; fin = null; noter(G, e, [qui, un].flat(), info.role ?? (e === "renard" ? info.loup : info.meme));
        }
        break;
      case "vision": fin = E.data.de + "_fin"; N.vision = null; break;
      case "sauvage": if (E.acteurs.length) { const id = E.acteurs[0]; G.modele = un ?? hasard(vivants(G).filter(x => x !== id)); G.infos[id].push({ type: "modele", ids: [G.modele] }); } break;
      case "chien": if (E.acteurs.length && un) convertir(G, E.acteurs[0], "chien"); break;
      case "trappeur": N.piege = un ?? null; break;
      case "grand": N.victime3 = un ?? null; break;
      case "hurleur": N.peur = un ?? null; if (un) noter(G, "peur", un); break;
      case "pretre": if (un) { N.eau = un; G.eau = 0; } break;
      case "assassin": N.assassine = un ?? null; break;
      case "pyromane": if (un?.feu) N.feu = 1; else if (un?.id) { G.essence.push(un.id); noter(G, "essence", un.id); } break;
      case "dictateur": N.coup = un ?? null; break;
      case "loups": case "colere": {
        const c = {}; for (const id of Object.values(E.choix)) c[id] = (c[id] ?? 0) + 1;
        const m = Math.max(0, ...Object.values(c));
        N[e === "loups" ? "victime" : "victime2"] = m ? hasard(Object.keys(c).filter(k => c[k] === m)) : null;
        if (m) noter(G, "loups", N[e === "loups" ? "victime" : "victime2"]); break;
      }
      case "noir": N.infecte = !!un; break;
      case "blanc": N.trahi = un ?? null; break;
      case "sorciere": if (un?.vie) { N.sauve = 1; G.potions.vie = 0; } if (un?.mort) { N.poison = un.mort; G.potions.mort = 0; } break;
      case "corbeau": G.corbeau = un ?? null; if (un) noter(G, "corbeau", un); break;
      case "flute": if (un?.length) { G.charmes.push(...un); N.charme = 1; noter(G, "flute", un); } break;
      case "capitaine": { const { tete } = compter(G, E.choix); G.capitaine = hasard(tete.length ? tete : vivants(G)); noter(G, "capitaine", G.capitaine); break; }
      case "vote": G.scrutin = { choix: E.choix }; break;
      case "succession": G.capitaine = un ?? hasard(vivants(G)); noter(G, "capitaine", G.capitaine); G.file.unshift("elu"); break;
      case "chasseur":
        if (un) {
          const morts = avecSuites(G, l => tuer(G, un, "chasseur", l));
          G.avant = [];
          return ouvrir(G, "tir", t, ["tir", ...(morts.length > 1 ? ["chagrin"] : [])], { morts }, 5);
        }
        break;
    }
    if ((APPELS.includes(e) || ["cupidon", "sauvage", "chien"].includes(e)) && fin) G.avant = [fin];
    return suivante(G, t);
  }

  function tic(G, t) {
    const E = G.etape;
    if (G.pause || !E || E.fin === null || t < E.fin || E.nom === "fin") return false;
    conclure(G, t); return true;
  }
  function passer(G, t) { if (G.etape.nom === "fin") return false; G.pause = 0; conclure(G, t); return true; }
  function pauser(G, t) {
    const E = G.etape;
    if (E.nom === "fin") return false;
    if (G.pause) { const d = t - G.pause; if (E.fin !== null) E.fin += d; if (E.ouvert > G.pause) E.ouvert += d; G.pause = 0; } else G.pause = t;
    G.n++; return true;
  }
  // Un joueur quitte la partie pour de bon.
  function partir(G, id, t) {
    if (!G.joueurs[id]?.vivant || G.etape.nom === "fin") return false;
    const E = G.etape;
    G.suites = []; tuer(G, id, "depart", []);
    G.file.unshift(...G.suites.filter(s => s.startsWith("succession"))); delete G.suites;
    const v = vainqueur(G);
    if (v) return terminer(G, v, t);
    const encore = x => G.joueurs[x].vivant || x === G.aAgir && x !== id && ["chasseur", "succession"].includes(E.nom);
    E.acteurs = E.acteurs.filter(encore); E.valides = E.valides.filter(encore);
    for (const k of Object.keys(E.choix)) if (!encore(k)) delete E.choix[k];
    if (E.acteurs.length && (APPELS.includes(E.nom) || ["cupidon", "sauvage"].includes(E.nom)) && !["vision", "noir", "sorciere", "pyromane"].includes(E.nom) && cibles(G, E.acteurs[0]).length < (["cupidon", "detective"].includes(E.nom) ? 2 : 1)) { conclure(G, t); return true; }
    if (E.fin === null || E.acteurs.length) { if (E.valides.length >= E.acteurs.length && !["aube", "verdict", "nuit", "tir", "elu", "corbeau_jour", "peur", "coup", "evenement"].includes(E.nom)) conclure(G, t); }
    return true;
  }

  function publique(G) {
    const E = G.etape, fin = E.nom === "fin", montre = OUVERTES.includes(E.nom);
    return {
      n: G.n, tour: G.tour, jour: DE_JOUR.includes(E.nom), pause: !!G.pause, options: G.options,
      etape: { n: E.n, nom: E.nom, narr: E.narr, debut: E.debut, ouvert: E.ouvert, fin: E.fin, data: E.data, acteurs: montre ? E.acteurs : null, faits: montre ? E.valides : null },
      joueurs: G.ordre.map(id => {
        const j = G.joueurs[id], vu = fin || !j.vivant && G.options.reveler || G.idiot && j.role === "idiot";
        return { id, vivant: j.vivant, cause: j.cause ?? null, tour: j.tour ?? null, role: vu ? j.role : null, infecte: fin && G.infectes.includes(id), pourquoi: fin ? G.pourquoi[id] ?? null : null };
      }),
      capitaine: G.capitaine, peur: ["vote", "debat"].includes(E.nom) ? G.nuit.peur ?? null : null, corbeau: E.nom === "vote" || E.nom === "debat" ? G.corbeau : null, idiot: !!G.idiot, pouvoirs: !!G.pouvoirs,
      composition: G.ordre.map(id => G.joueurs[id].role).sort(), journal: G.journal,
      evenement: G.evenement ?? null, bruit: G.bruit ?? null, ...(fin ? { recit: G.recit ?? [], fantomes: G.fantomes ?? {} } : {}),
      vainqueur: G.vainqueur, gagnants: G.gagnants ?? null, amoureux: fin ? G.amoureux : null,
    };
  }

  function demande(G, id) {
    const E = G.etape, e = E.nom;
    if (e === "loups" && role(G, id) === "fille" && G.joueurs[id].vivant && G.pouvoirs && !G.options.collectif && !G.infectes.includes(id) && E.acteurs.length && vivants(G).some(x => x !== id && !estLoup(G, x)))
      return G.nuit.espion ? { type: "espionne", n: E.n } : { type: "espion", n: E.n };
    if (!E.acteurs.includes(id)) return null;
    const juge = e === "vote" && peutJuger(G, id);
    if (E.valides.includes(id)) return { type: "fait", n: E.n };
    const c = cibles(G, id), base = { etape: e, n: E.n };
    switch (e) {
      case "cartes": case "amoureux": case "charmes": case "debat": case "parole": return { type: "ok", ...base };
      case "vision": return { type: "vision", ...base, info: G.infos[id].findLast(i => ["vision", "flair", "camps"].includes(i.type)) };
      case "chien": return { type: "chien", ...base };
      case "pyromane": return { type: "pyromane", ...base, cibles: c, essence: G.essence.filter(x => G.joueurs[x].vivant) };
      case "detective": return { type: "cible", ...base, cibles: c, min: 2, max: 2 };
      case "cupidon": return { type: "cible", ...base, cibles: c, min: 2, max: 2 };
      case "flute": return { type: "cible", ...base, cibles: c, min: Math.min(1, c.length), max: 2 };
      case "chasseur": case "corbeau": case "blanc": case "vote": case "pretre": case "dictateur": case "assassin": case "hurleur": return { type: "cible", ...base, cibles: c, min: 0, max: 1, juge };
      case "noir": return { type: "noir", ...base, victime: G.nuit.victime };
      case "sorciere": return { type: "sorciere", ...base, victime: G.potions.vie ? G.nuit.infecte ? null : G.nuit.victime : null, vie: !!G.potions.vie, mort: !!G.potions.mort, cibles: c };
      default: return { type: "cible", ...base, cibles: c, min: 1, max: 1 };
    }
  }
  function privee(G, id) {
    const p = { role: role(G, id), infos: G.infos[id], infecte: G.infectes.includes(id), charme: G.charmes.includes(id), demande: demande(G, id), mort: outreTombe(G, id) };
    if (G.amoureux?.includes(id)) p.amoureux = G.amoureux.find(x => x !== id);
    if (p.infecte) p.pourquoi = G.pourquoi[id];
    if (["soeur", "frere"].includes(p.role)) p.fratrie = G.ordre.filter(x => x !== id && role(G, x) === p.role);
    if (p.role === "mercenaire") p.contrat = contratOuvert(G) ? G.contrat : null;
    if (role(G, id) === "flute") p.charmes = G.charmes;
    if (role(G, id) === "cupidon" && G.amoureux) p.couple = G.amoureux;
    if (role(G, id) === "sorciere") p.potions = G.potions;
    return p;
  }
  function meute(G) {
    const m = G.ordre.filter(id => estLoup(G, id)), E = G.etape;
    return { membres: m, choix: ["loups", "colere"].includes(E.nom) ? E.choix : {}, valides: ["loups", "colere"].includes(E.nom) ? E.valides : [], repere: E.nom === "loups" ? G.nuit.repere ?? null : null };
  }
  const cimetiere = G => ({ membres: G.ordre.filter(id => !G.joueurs[id].vivant), roles: Object.fromEntries(G.ordre.map(id => [id, G.infectes.includes(id) ? "loup" : role(G, id)])) });

  return { nouvelle, action, tic, passer, pauser, partir, publique, privee, meute, cimetiere, cibles, demande, vivants, estLoup, camp, BRUITS };
})();
if (typeof module !== "undefined") module.exports = Moteur;
