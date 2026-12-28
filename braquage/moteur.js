// Les règles du « Braquage », sans affichage.
// etat : public, c'est aussi tout ce que voit l'écran TV (aucune réponse dedans).
// arbitre : secret de l'hôte (réponses et répartition des informations), gardé dans un canal sans membre.
// Chaque étape fabrique une énigme au hasard, vérifie qu'elle a une seule réponse, puis partage les informations entre les joueurs.
const Moteur = (() => {
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const pris = l => l[hasard(l.length)];
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }
  const suite = n => Array.from({ length: n }, (_, i) => i);
  const maj = t => t[0].toUpperCase() + t.slice(1);
  function permutations(l, k = l.length) { return k ? l.flatMap((x, i) => permutations([...l.slice(0, i), ...l.slice(i + 1)], k - 1).map(r => [x, ...r])) : [[]]; }
  function essayer(fn) { for (let i = 0; i < 400; i++) { const r = fn(); if (r) return r; } throw new Error("énigme impossible"); }

  // Choisit des indices vrais qui, tous ensemble, ne laissent qu'une réponse, puis en ajoute pour que chacun en ait un.
  function choisir(candidats, tous, n) {
    let reste = candidats, pris = [];
    const pool = melanger(tous);
    for (const c of pool) { const r = reste.filter(c.ok); if (r.length < reste.length) { pris.push(c); reste = r; } if (reste.length === 1) break; }
    if (reste.length !== 1) return null;
    for (const c of [...pris]) { const sans = pris.filter(x => x !== c); if (candidats.filter(x => sans.every(i => i.ok(x))).length === 1) pris = sans; }
    for (const c of pool) { if (pris.length >= Math.max(n, 3)) break; if (!pris.includes(c)) pris.push(c); }
    const base = pris.length; for (let i = 0; pris.length < n; i++) pris.push(pris[i % base]);
    return pris.map(c => ({ k: "texte", texte: c.texte }));
  }

  /* ---------- Les étapes, dans l'ordre de l'histoire ---------- */
  const U = e => UNIVERS[e.univers] ?? UNIVERS.classique, infos = (e, type = e.type) => U(e).etapes[type];
  const de = nom => ("de " + nom).replace(/^de le /, "du ").replace(/^de les /, "des ");
  const phrase = t => maj(t).replace(/,\.$/, ".").replace(/,,/g, ",");
  const RANG = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième"];
  const SIGNES = { etoile: "l'étoile", lune: "la lune", soleil: "le soleil", couronne: "la couronne", cle: "la clé", eclair: "l'éclair", goutte: "la goutte", trefle: "le trèfle" };
  const heure = i => `2\u00a0h\u00a0${String(i * 5).padStart(2, "0")}`;
  const enumerer = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
  // Les éléments chimiques qui servent à écrire des mots (numéro, symbole).
  const ELEMENTS = { H: 1, He: 2, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Al: 13, Si: 14, P: 15, S: 16, K: 19, Ca: 20, Sc: 21, V: 23, Cr: 24, Fe: 26, Co: 27, Ni: 28, Cu: 29, Zn: 30, As: 33, Se: 34, Br: 35, Ag: 47, I: 53, Ba: 56, La: 57, Ce: 58, Re: 75, Pt: 78, Au: 79, Pb: 82, U: 92 };
  function epeler(mot) { if (!mot) return []; for (const n of [2, 1]) { const t = mot[0] + mot.slice(1, n).toLowerCase(); if (mot.length >= n && ELEMENTS[t]) { const r = epeler(mot.slice(n)); if (r) return [t, ...r]; } } return null; }
  const OBJETS = { fiole: ["la bonne fiole", "une fiole", 1], oeuf: ["le bon œuf", "un œuf", 0], cristal: ["le bon cristal", "un cristal", 0] }, TONS = { rouge: ["rouge", "rouge"], bleu: ["bleu", "bleue"], vert: ["vert", "verte"], jaune: ["jaune", "jaune"], violet: ["violet", "violette"] };
  const DIRS = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }, COLS = 7, LIGS = 5;
  const COULEURS = ["rouge", "bleu", "vert", "jaune", "violet", "blanc"];
  const plusCourte = (allumees, inters) => { // plus petit groupe d'interrupteurs qui allume tout
    let mieux = null; const but = allumees.reduce((m, v, i) => v ? m : m | 1 << i, 0), masques = inters.map(l => l.reduce((m, i) => m | 1 << i, 0));
    for (let g = 0; g < 1 << inters.length; g++) { let x = 0, t = []; masques.forEach((m, i) => { if (g >> i & 1) { x ^= m; t.push(i); } }); if (x === but && (!mieux || t.length < mieux.length)) mieux = t; }
    return mieux;
  };

  const ETAPES = {
    ronde: {
       
      but: () => "Trouvez la seule heure libre : ni quelqu'un sur vos fiches, ni alerte rouge à l'écran.",
      creer(n, niveau, u) {
        const libre = hasard(12), autres = melanger(suite(12).filter(i => i !== libre)), cameras = autres.slice(0, 3), reste = new Set(autres.slice(3));
        const noms = melanger(u.ronde.qui), pieces = [];
        const modeles = [[0, 1], [0, 1, 2], [0, 2, 4], [0, 3, 6], [0, 3], [0, 2]];
        while (reste.size || pieces.length < Math.max(n, 3 + niveau)) {
          const vise = reste.size ? pris([...reste]) : hasard(12), m = pris(modeles), d = vise - pris(m), l = m.map(x => x + d);
          if (l.some(i => i < 0 || i > 11 || i === libre)) continue;
          if (pieces.length >= 10) return this.creer(n, niveau, u);
          l.forEach(i => reste.delete(i));
          pieces.push({ k: "texte", texte: `${noms[pieces.length]} ${u.ronde.fait} à ${enumerer(l.map(heure))}.` });
        }
        return { commun: { cameras: cameras.sort((a, b) => a - b) }, secret: { rep: libre }, pieces };
      },
      jouer: (c, s, p, d) => d.v === s.rep ? { ok: true } : { faute: `À ${heure(Number(d.v) || 0)}, quelqu'un vous aurait vus !` },
      aide: (c, s) => ["Barrez d'abord les heures en rouge à l'écran. Ensuite, chacun lit les heures de sa fiche : il ne doit rester qu'une heure.", `L'heure se trouve entre ${heure(Math.max(0, s.rep - 1))} et ${heure(Math.min(11, s.rep + 1))}.`],
    },
    digicode: {
       
      but: () => "Le code a 4 chiffres différents. Les 5 touches usées sont à l'écran, et l'une d'elles est un piège.",
      creer: n => essayer(() => {
        const usees = melanger([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), code = usees.slice(0, 4), cands = permutations(usees, 4), tous = [];
        const dit = (texte, ok) => { if (ok(code)) tous.push({ texte, ok }); }, L = ["premier", "deuxième", "troisième", "dernier"];
        dit(`Il n'y a pas de ${usees[4]} dans le code.`, c => !c.includes(usees[4]));
        for (const i of suite(4)) {
          dit(`Le ${L[i]} chiffre est pair.`, c => c[i] % 2 === 0); dit(`Le ${L[i]} chiffre est impair.`, c => c[i] % 2 === 1);
          for (const u of usees) dit(`Le ${L[i]} chiffre n'est pas un ${u}.`, c => c[i] !== u);
          for (const j of suite(4)) if (i !== j) {
            dit(`Le ${L[i]} chiffre est plus grand que le ${L[j]}.`, c => c[i] > c[j]);
            dit(`Le ${L[i]} chiffre est le double du ${L[j]}.`, c => c[i] === 2 * c[j]);
            if (i < j) { const t = code[i] + code[j], e = Math.abs(code[i] - code[j]); dit(`Le ${L[i]} et le ${L[j]} chiffre font ${t} à eux deux.`, c => c[i] + c[j] === t); dit(`Il y a ${e} d'écart entre le ${L[i]} et le ${L[j]} chiffre.`, c => Math.abs(c[i] - c[j]) === e); }
          }
        }
        const pieces = choisir(cands, tous, n);
        return pieces && { commun: { usees: [...usees].sort() }, secret: { rep: code.join("") }, pieces };
      }),
      jouer: (c, s, p, d) => String(d.v) === s.rep ? { ok: true } : { faute: "Mauvais code !" },
      aide: (c, s) => ["Écrivez les 5 chiffres usés, puis lisez vos indices un par un. Commencez par ceux qui parlent d'une somme ou d'un double.", `Le premier chiffre est ${s.rep[0]} et le dernier est ${s.rep[3]}.`],
    },
    badge: {
       
      but: () => "Une seule photo est la bonne. Retrouvez son numéro à l'écran grâce à vos témoignages.",
      creer: n => essayer(() => {
        const CH = ["brun", "blond", "roux", "gris"], CR = ["rouge", "bleue", "verte", "jaune"], vus = new Set(), gens = [];
        while (gens.length < 12) { const g = { cheveux: pris(CH), cravate: pris(CR), lunettes: hasard(2), moustache: hasard(2), chapeau: hasard(2), boucles: hasard(2), peau: hasard(4) }, t = JSON.stringify({ ...g, peau: 0 }); if (!vus.has(t)) { vus.add(t); gens.push(g); } }
        const rep = hasard(12), lui = gens[rep], tous = [], dit = (texte, ok) => { if (ok(lui)) tous.push({ texte, ok }); };
        for (const c of CH) { dit(`Ses cheveux ne sont pas ${{ brun: "bruns", blond: "blonds", roux: "roux", gris: "gris" }[c]}.`, g => g.cheveux !== c); }
        for (const c of CR) { dit(`Sa cravate n'est pas ${c}.`, g => g.cravate !== c); }
        for (const [k, oui, non] of [["lunettes", "Cette personne porte des lunettes.", "Cette personne n'a pas de lunettes."], ["moustache", "Il y a une moustache sur la photo.", "Pas de moustache sur la photo."], ["chapeau", "Cette personne porte un chapeau.", "Cette personne ne porte pas de chapeau."], ["boucles", "On voit des boucles d'oreilles.", "Aucune boucle d'oreille."]]) { dit(oui, g => g[k]); dit(non, g => !g[k]); }
        const pieces = choisir(gens, tous, n); return pieces && { commun: { gens }, secret: { rep }, pieces };
      }),
      jouer: (c, s, p, d) => d.v === s.rep ? { ok: true } : { faute: `Le numéro ${Number(d.v) + 1} n'est pas le bon !` },
      aide: (c, s) => ["Chacun lit un témoignage, et vous éliminez les photos qui ne collent pas.", `C'est le numéro ${[s.rep, (s.rep + 5) % 12].sort((a, b) => a - b).map(i => i + 1).join(" ou le ")}.`],
    },
    terminal: {
       
      but: () => "Le mot de passe est écrit en signes secrets à l'écran. Chacun connaît quelques lettres.",
      creer(n, niveau, u) {
        const style = u.terminal.style;
        if (style === "elements") {
          const mot = pris(u.terminal.mots.split(" ")), l = epeler(mot), table = new Set([...l, ...melanger(Object.keys(ELEMENTS).filter(x => !l.includes(x))).slice(0, Math.max(4, n - new Set(l).size))]);
          return { commun: { style, lg: mot.length, signes: l.map(x => ELEMENTS[x]) }, secret: { rep: mot }, pieces: melanger([...table]).map(l => ({ k: "lettre", l, s: ELEMENTS[l] })) };
        }
        const mot = pris(u.terminal.mots.split(" ")), lettres = [...new Set(mot)], total = Math.min(20, Math.max(n, lettres.length + 3 + 2 * niveau)), leurres = melanger([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter(l => !lettres.includes(l))).slice(0, total - lettres.length);
        const signes = melanger(suite(20)), table = Object.fromEntries([...lettres, ...leurres].map((l, i) => [l, signes[i]]));
        return { commun: { style, lg: mot.length, signes: [...mot].map(l => table[l]) }, secret: { rep: mot }, pieces: melanger(Object.entries(table)).map(([l, s]) => ({ k: "lettre", l, s })) };
      },
      jouer: (c, s, p, d) => String(d.v).toUpperCase() === s.rep ? { ok: true } : { faute: "Mot de passe refusé !" },
      aide: (c, s) => ["Prenez les signes de gauche à droite. Décrivez-les à voix haute : celui qui a le même donne sa lettre.", `Le mot commence par ${s.rep.slice(0, 3)}.`],
    },
    ordre: {
       
      but: u => u.ordre ? "Prenez les objets un par un, dans le bon ordre. À la première erreur, tout recommence." : "Coupez tous les fils dans le bon ordre. Au premier faux pas, tout se rebranche.",
      creer: (n, niveau, u) => essayer(() => {
        const o = u.ordre, nb = niveau ? 6 : 5, couleurs = melanger(o ? suite(o.objets.length) : COULEURS).slice(0, nb), signes = o ? [] : melanger(Object.keys(SIGNES)).slice(0, nb), ordre = melanger(suite(nb)), rang = i => o => o.indexOf(i), tous = [];
        const noms = i => o ? [o.objets[couleurs[i]][0], o.objets[couleurs[i]][0], ...(i === 0 ? ["l'objet tout à gauche"] : i === nb - 1 ? ["l'objet tout à droite"] : [])] : [`le fil ${couleurs[i]}`, `le fil sous ${SIGNES[signes[i]]}`, ...(i === 0 ? ["le fil tout à gauche"] : i === nb - 1 ? ["le fil tout à droite"] : [])], sujet = (i, un, des) => { const t = pris(noms(i)); return `${t} ${/^les /.test(t) ? des : un}`; }, dit = (texte, ok) => { if (ok(ordre)) tous.push({ texte: maj(texte), ok }); };
        for (const i of suite(nb)) {
          const r = rang(i); dit(`${o ? sujet(i, "ne passe", "ne passent") + " ni en premier ni en dernier" : pris(noms(i)) + " n'est ni le premier ni le dernier à couper"}.`, o => r(o) > 0 && r(o) < nb - 1);
          for (const j of suite(nb)) if (i !== j) { const q = rang(j); dit(`${o ? o.verbe : "coupe"} ${pris(noms(i))} avant ${pris(noms(j))}.`, o => r(o) < q(o)); dit(`${sujet(i, "vient", "viennent")} juste après ${pris(noms(j))}.`, o => r(o) === q(o) + 1); }
        }
        const k = hasard(nb); dit(`${o ? sujet(ordre[k], "passe", "passent") : pris(noms(ordre[k])) + " se coupe"} en ${RANG[k]}.`, o => o[k] === ordre[k]);
        const pieces = choisir(permutations(suite(nb)), tous, n);
        return pieces && { commun: { couleurs, signes, coupes: [] }, secret: { ordre }, pieces };
      }),
      jouer(c, s, p, d, { u }) {
        if (!(d.v in c.couleurs) || c.coupes.includes(d.v)) return null;
        if (s.ordre[c.coupes.length] !== d.v) { c.coupes = []; return { faute: u.ordre ? `Pas ${u.ordre.objets[c.couleurs[d.v]][0]} ! ${u.ordre.tout}.` : `Pas le fil ${c.couleurs[d.v]} ! Tout s'est rebranché.` }; }
        c.coupes = [...c.coupes, d.v]; return c.coupes.length === s.ordre.length ? { ok: true } : {};
      },
      aide(c, s, u) { const nom = i => u.ordre ? u.ordre.objets[c.couleurs[i]][0] : "le fil " + c.couleurs[i]; return ["Notez l'ordre sur un papier, puis déplacez les noms à chaque indice « avant » ou « juste après ».", `D'abord ${nom(s.ordre[0])}, puis ${nom(s.ordre[1])}.`]; },
    },
    courant: {
      but: () => "Allumez toutes les lampes. Chaque interrupteur en change plusieurs d'un coup, à vous de trouver lesquelles.",
      creer: (n, niveau) => essayer(() => {
        const nb = 5 + (niveau > 0), k = Math.max(n, 5 + (niveau > 1)), inters = suite(k).map(() => melanger(suite(nb)).slice(0, 2 + hasard(2)).sort());
        if (new Set(inters.map(String)).size < k && k < 8) return null;
        const lampes = suite(nb).map(() => 1); for (const i of melanger(suite(k)).slice(0, 3 + (niveau > 1))) inters[i].forEach(l => lampes[l] ^= 1);
        const sol = plusCourte(lampes, inters); if (sol.length < 3) return null;
        return { commun: { lampes, dernier: null }, secret: { inters }, pieces: suite(k).map(i => ({ k: "inter", i })) };
      }),
      jouer(c, s, p, d) { const l = s.inters[d.v]; if (!l || !p.some(x => x.k === "inter" && x.i === d.v)) return null; l.forEach(i => c.lampes[i] ^= 1); c.dernier = d.v + 1; return c.lampes.every(Boolean) ? { ok: true } : {}; },
      aide: (c, s) => { const l = plusCourte(c.lampes, s.inters); return ["Essayez les interrupteurs un par un et retenez quelles lampes changent. Appuyer deux fois sur le même annule son effet.", `D'où vous en êtes, il faut ${l.length > 1 ? "les interrupteurs" : "l'interrupteur"} ${enumerer(l.map(i => i + 1))}, une fois chacun.`]; },
    },
    lasers: {
      but: u => `Menez le pion jusqu'à la sortie. Chacun voit seulement ses ${u.lasers.danger[1]} et ne peut pousser que dans ses directions.`,
      creer: (n, niveau) => essayer(() => {
        const depart = [0, hasard(LIGS)], sortie = [COLS - 1, hasard(LIGS)], chemin = [depart]; let [x, y] = depart;
        while (x !== sortie[0] || y !== sortie[1]) { const l = Object.values(DIRS).map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < LIGS && !chemin.some(c => c[0] === a && c[1] === b)); if (!l.length) return null; [x, y] = pris(l); chemin.push([x, y]); }
        if (chemin.length < 10 || chemin.length > 15) return null;
        const lasers = melanger(suite(COLS * LIGS).map(i => [i % COLS, Math.floor(i / COLS)]).filter(([a, b]) => !chemin.some(c => c[0] === a && c[1] === b))).slice(0, Math.max(n, 11 + 3 * niveau));
        const dirs = melanger(Object.keys(DIRS)); for (let i = 0; dirs.length < n; i++) dirs.push(dirs[i]);
        return { commun: { cols: COLS, ligs: LIGS, pion: depart, depart, sortie, vus: [] }, secret: { lasers }, pieces: [...dirs.map(d => ({ k: "dir", d })), ...lasers.map(v => ({ k: "laser", v }))] };
      }),
      jouer(c, s, p, d, { u }) {
        const v = DIRS[d.v]; if (!v || !p.some(x => x.k === "dir" && x.d === d.v)) return null;
        const x = c.pion[0] + v[0], y = c.pion[1] + v[1]; if (x < 0 || y < 0 || x >= c.cols || y >= c.ligs) return null;
        if (s.lasers.some(l => l[0] === x && l[1] === y)) { if (!c.vus.some(l => l[0] === x && l[1] === y)) c.vus.push([x, y]); c.pion = c.depart; return { faute: `${maj(u.lasers.danger[0])} en ${"ABCDEFG"[x]}${y + 1} ! Retour au départ.` }; }
        c.pion = [x, y]; return x === c.sortie[0] && y === c.sortie[1] ? { ok: true } : {};
      },
      aide(c, s, u) {
        const cle = p => p.join(), avant = new Map([[cle(c.pion), null]]), file = [c.pion]; // plus court chemin sans laser
        while (file.length) { const p = file.shift(); for (const [d, v] of Object.entries(DIRS)) { const q = [p[0] + v[0], p[1] + v[1]]; if (q[0] < 0 || q[1] < 0 || q[0] >= c.cols || q[1] >= c.ligs || avant.has(cle(q)) || s.lasers.some(l => cle(l) === cle(q))) continue; avant.set(cle(q), [p, d]); file.push(q); } }
        const pas = []; for (let p = c.sortie; avant.get(cle(p)); p = avant.get(cle(p))[0]) pas.unshift(avant.get(cle(p))[1]);
        return ["Avant chaque pas, dites la case visée, par exemple « C3 ». Si personne n'a " + (/^[aeiouhéâ]/.test(u.lasers.danger[0]) ? "d'" : "de ") + u.lasers.danger[0] + " dessus, allez-y.", `D'où est le pion : ${pas.slice(0, 5).join(", ")}${pas.length > 5 ? "…" : "."}`];
      },
    },
    // Trois questions de suite. Les réponses sont partagées entre les téléphones : celui qui tient la bonne la donne.
    quiz: {
      but: () => "Lisez vos réponses à voix haute. Celui qui tient la bonne appuie dessus. Il y a 3 questions.",
      creer(n, niveau, u) {
        const qs = melanger(u.quiz).slice(0, 3), pieces = [];
        qs.forEach(([, bonne, ...autres], q) => { const l = [bonne, ...melanger(autres)]; for (let i = 0; l.length < n; i++) l.push(l[1 + i % autres.length]); l.forEach(t => pieces.push({ k: "rep" + q, q, rep: t })); });
        return { commun: { i: 0, question: qs[0][0] }, secret: { qs: qs.map(q => [q[0], q[1]]) }, pieces };
      },
      jouer(c, s, p, d) {
        if (d.i !== c.i || !p.some(x => x.q === c.i && x.rep === d.v)) return null;
        if (d.v !== s.qs[c.i][1]) return { faute: `« ${d.v} » ? Non !` };
        if (c.i === 2) return { ok: true }; c.i++; c.question = s.qs[c.i][0]; return {};
      },
      aide: (c, s) => ["Lisez d'abord toutes les réponses, sans appuyer. Éliminez les plus bizarres ensemble.", `La bonne réponse commence par « ${s.qs[c.i][1].slice(0, Math.max(1, Math.min(7, s.qs[c.i][1].length >> 1)))}… ».`],
    },
    rangee: {
      but: u => `Trouvez ${OBJETS[u.rangee][0]} parmi les huit. Regardez bien les couleurs, les tailles et les voisins.`,
      creer: (n, niveau, u) => essayer(() => {
        const [bon, un, f] = OBJETS[u.rangee], CO = melanger(Object.keys(TONS)).slice(0, 4), l = suite(8).map(() => ({ c: pris(CO), g: hasard(2), r: hasard(2) })), rep = hasard(8), tous = [], dit = (t, ok) => { if (ok(rep)) tous.push({ texte: maj(t) + ".", ok }); }, e = f ? "e" : "";
        for (const c of CO) {
          const t = TONS[c][f];
          dit(`${bon} n'est pas ${t}`, i => l[i].c !== c);
          dit(`${bon} a, juste à gauche ${f ? "d'elle" : "de lui"}, ${un} ${t}`, i => i > 0 && l[i - 1].c === c);
          dit(`${bon} a, juste à droite ${f ? "d'elle" : "de lui"}, ${un} ${t}`, i => i < 7 && l[i + 1].c === c);
          dit(`${bon} ne touche aucun${e} ${un.split(" ")[1]} ${t}`, i => l[i - 1]?.c !== c && l[i + 1]?.c !== c);
        }
        dit(`${bon} est parmi les grand${e}s`, i => l[i].g); dit(`${bon} est parmi les petit${e}s`, i => !l[i].g);
        dit(`${bon} a une étiquette blanche`, i => l[i].r); dit(`${bon} n'a pas d'étiquette`, i => !l[i].r);
        dit(`${bon} n'est pas à un bout de la rangée`, i => i > 0 && i < 7); dit(`${bon} est dans la moitié gauche`, i => i < 4); dit(`${bon} est dans la moitié droite`, i => i > 3);
        const pieces = choisir(suite(8), tous, n); return pieces && { commun: { forme: u.rangee, l }, secret: { rep }, pieces };
      }),
      jouer: (c, s, p, d) => d.v === s.rep ? { ok: true } : { faute: `Pas le numéro ${Number(d.v) + 1} !` },
      aide: (c, s) => ["Chacun lit un indice, et vous éliminez les numéros qui ne vont pas.", `C'est le ${[s.rep, (s.rep + 3) % 8].sort().map(i => i + 1).join(" ou le ")}.`],
    },
    places: {
      but: () => "Mettez chacun à la bonne place. Les places sont à l'écran, les indices sur vos téléphones.",
      creer: (n, niveau, u) => essayer(() => {
        const P = u.places, nb = niveau ? 5 : 4, items = melanger(suite(P.items.length)).slice(0, nb), lieux = melanger(suite(P.lieux.length)).slice(0, nb), rep = melanger(suite(nb)), tous = []; // rep[i] = place de l'objet i
        const it = i => P.items[items[i]][0], li = k => P.lieux[lieux[k]][0], dit = (t, ok) => { if (ok(rep)) tous.push({ texte: phrase(t + "."), ok }); };
        for (const i of suite(nb)) {
          dit(`${it(i)} est à un bout de la rangée`, r => r[i] === 0 || r[i] === nb - 1); dit(`${it(i)} n'est pas à un bout de la rangée`, r => r[i] > 0 && r[i] < nb - 1);
          for (const k of suite(nb)) { dit(`${it(i)} n'est pas ${P.prep} ${li(k)}`, r => r[i] !== k); dit(`${it(i)} est juste à côté ${de(li(k))}`, r => Math.abs(r[i] - k) === 1); }
          for (const j of suite(nb)) if (i !== j) { dit(`${it(i)} est quelque part à gauche ${de(it(j))}`, r => r[i] < r[j]); if (i < j) dit(`${it(i)} et ${it(j)} sont voisins`, r => Math.abs(r[i] - r[j]) === 1); }
        }
        const pieces = choisir(permutations(suite(nb)), tous, n); return pieces && { commun: { items, lieux }, secret: { rep }, pieces };
      }),
      jouer(c, s, p, d) {
        if (!Array.isArray(d.v) || d.v.length !== c.items.length) return null; // d.v[place] = objet
        const bons = d.v.filter((i, k) => s.rep[i] === k).length; return bons === c.items.length ? { ok: true } : { faute: `Raté : ${bons || "aucune"} bonne${bons > 1 ? "s" : ""} place${bons > 1 ? "s" : ""}.` };
      },
      aide(c, s, u) { const i = hasard(c.items.length); return ["Dessinez les places sur un papier et barrez les impossibles à chaque indice.", phrase(`${u.places.items[c.items[i]][0]} est à la place ${s.rep[i] + 1}.`)]; },
    },
    // Des pas à tour de rôle, jamais deux fois avec le même temps d'attente.
    pas: {
      but: () => "Avancez un pas chacun votre tour, en changeant à chaque fois le temps d'attente. Jamais deux pas de suite par la même personne.",
      creer: (n, niveau) => ({ commun: { faits: 0, but: 8 + niveau * 2, ecarts: [], de: null }, secret: { t: 0, min: [.4, .5, .6][niveau] }, pieces: [] }),
      jouer(c, s, p, d, { de, t, presents }) {
        const raz = texte => { c.faits = 0; c.ecarts = []; c.de = null; return { faute: texte }; }, e = (t - s.t) / 1000, avant = c.ecarts.at(-1);
        if (c.de === de && presents.length > 1) return raz("Deux pas de la même personne !");
        if (c.faits && avant != null && Math.abs(e - avant) < s.min) return raz("Trop régulier, le ver a entendu !");
        if (c.faits) c.ecarts = [...c.ecarts, Math.round(e * 10) / 10]; c.faits++; c.de = de; s.t = t; return c.faits >= c.but ? { ok: true } : {};
      },
      aide: (c, s) => ["Alternez un pas très rapide et un pas très lent.", `Il faut au moins ${String(s.min).replace(".", ",")} s de différence entre deux attentes.`],
    },
    cles: {
      but: () => "Appuyez tous exactement en même temps. Comptez à voix haute !",
      creer: (n, niveau) => ({ commun: { tours: {}, ecart: null }, secret: { max: [2, 1.5, 1][niveau] }, pieces: [] }),
      jouer(c, s, p, d, { de, t, presents }) {
        const tours = { ...c.tours, [de]: t }, complet = presents.every(id => tours[id]), e = (Math.max(...Object.values(tours)) - Math.min(...Object.values(tours))) / 1000;
        if (complet && e <= s.max) { c.tours = tours; return { ok: true }; }
        if (complet) c.ecart = Math.round(e * 10) / 10;
        // Les appuis trop vieux ne comptent plus, les récents restent valables pour le nouvel essai.
        c.tours = Object.fromEntries(Object.entries(tours).filter(([, v]) => t - v <= s.max * 1000)); return {};
      },
      aide: (c, s) => ["Une seule personne compte « trois, deux, un, maintenant ! » et tout le monde appuie sur « maintenant ».", `Vous avez ${String(s.max).replace(".", ",")} s d'écart maximum entre le premier et le dernier.`],
    },
    // Tout le monde garde un doigt sur l'écran sans bouger. L'hôte compte (voir tic).
    immobile: {
      but: () => "Posez tous un doigt sur l'écran, puis ne bougez plus du tout jusqu'à la fin du compte.",
      creer: (n, niveau) => ({ commun: { tenus: {}, depuis: null, dure: 8 + niveau * 2 }, secret: {}, pieces: [] }),
      jouer(c, s, p, d, { de, t, presents }) {
        if (!!c.tenus[de] === !!d.v) return null;
        if (d.v) { c.tenus = { ...c.tenus, [de]: 1 }; if (presents.every(id => c.tenus[id])) c.depuis = t; return {}; }
        const compte = c.depuis != null; c.depuis = null; c.tenus = compte ? {} : Object.fromEntries(Object.entries(c.tenus).filter(([id]) => id !== de));
        return compte ? { faute: "Quelqu'un a bougé !" } : {};
      },
      aide: c => ["Posez vos téléphones sur la table ou sur vos genoux, puis mettez le doigt dessus.", `Il faut tenir ${c.dure} secondes. Une seule personne compte à voix basse.`],
    },
    coffre: {
       
      but: () => "Les 4 médaillons donnent la combinaison, de gauche à droite : un sens et un numéro pour chacun.",
      creer(n, niveau, u) {
        const signes = melanger(Object.keys(u.signes ?? SIGNES)), nums = melanger(suite(14).map(i => i + 1)), table = Object.fromEntries(signes.map((s, i) => [s, nums[i]])), orDroite = hasard(2);
        let meds; do meds = signes.slice(0, 4).map(s => ({ s, or: hasard(2), rouge: hasard(2) })); while (meds.every(m => m.or === meds[0].or) || !meds.some(m => m.rouge));
        const plus = niveau ? 2 + hasard(4) : 0;
        const pieces = [...signes.map(s => ({ k: "signe", s, n: table[s] })), { k: "regle", texte: `Un médaillon doré se tourne vers la ${orDroite ? "droite" : "gauche"}.` }, { k: "regle", texte: `Un médaillon argenté se tourne vers la ${orDroite ? "gauche" : "droite"}.` },
          { k: "regle", texte: plus ? `Si le médaillon a un cercle rouge, ajoute ${plus} à son numéro.` : "Le cercle rouge ne change rien, c'est un piège." }];
        return { commun: { meds }, secret: { rep: meds.map(m => [m.or === orDroite ? "D" : "G", table[m.s] + (m.rouge ? plus : 0)]) }, pieces };
      },
      jouer(c, s, p, d) {
        if (!Array.isArray(d.v) || d.v.length !== 4) return null;
        const bons = s.rep.filter((r, i) => r[0] === d.v[i]?.[0] && r[1] === d.v[i]?.[1]).length;
        return bons === 4 ? { ok: true } : { faute: bons ? `Raté : ${bons} médaillon${bons > 1 ? "s" : ""} sur 4 ${bons > 1 ? "sont bons" : "est bon"}.` : "Raté : aucun médaillon n'est bon." };
      },
      aide: (c, s) => ["Pour chaque médaillon : trouvez le numéro de son dessin, puis le sens selon doré ou argenté, puis regardez le cercle rouge.", `Les deux premiers : ${s.rep.slice(0, 2).map(([a, b]) => `${a === "D" ? "droite" : "gauche"} ${b}`).join(", puis ")}.`],
    },
  };

  /* ---------- Partie ---------- */
  const LONGUEURS = [{ nom: "Rapide", n: 4, min: 12 }, { nom: "Normal", n: 6, min: 18 }, { nom: "Grand casse", n: 9, min: 27 }];
  const NIVEAUX = [{ nom: "Tranquille", temps: 1.3, faute: 10 }, { nom: "Corsé", temps: 1, faute: 20 }, { nom: "Infernal", temps: .75, faute: 30 }];
  const AIDE = 45, PASSER = 120, SABOTAGE = 20, VOTE = 60, ROUTE = 30, RACCOURCI = 45;
  // Un pouvoir par joueur, à utiliser une seule fois dans la partie.
  const POUVOIRS = {
    temps: { nom: "Gagner du temps", detail: "Le chrono remonte de 30 secondes.", dit: "gagne 30 secondes" },
    indice: { nom: "Souffler la réponse", detail: "Un coup de main qui ne coûte rien.", dit: "donne un coup de main gratuit" },
    gants: { nom: "Couvrir l'équipe", detail: "La prochaine erreur ne coûte rien.", dit: "couvre la prochaine erreur" },
    oreille: { nom: "Écouter aux portes", detail: "Tu reçois aussi les informations d'un autre joueur.", dit: "écoute aux portes" },
    main: { nom: "Prendre la main", detail: "C'est toi qui agis à la place du joueur désigné.", dit: "prend la main" },
  };
  // Le matériel de la campagne, acheté avec le butin et usé en un casse.
  const MATERIEL = {
    papiers: { nom: "Faux papiers", detail: "Une minute de plus au chrono.", prix: 900000 },
    gants: { nom: "Gants de velours", detail: "La première erreur ne coûte rien.", prix: 500000 },
    radio: { nom: "Radio de la police", detail: "Le premier coup de main est gratuit.", prix: 600000 },
    plans: { nom: "Plans du bâtiment", detail: "Une étape de moins.", prix: 1400000 },
  };
  const duree = (l, n) => Math.round(LONGUEURS[l].min * NIVEAUX[n].temps) * 60;

  function creer(gens, { longueur = 1, niveau = 1, tv = false, univers = "classique", pouvoirs = true, traitre = false, route = true, campagne = null, materiel = [] } = {}) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36), u = UNIVERS[univers] ?? UNIVERS.classique, tous = Object.keys(u.etapes), n = LONGUEURS[longueur].n - materiel.includes("plans"), milieu = melanger(tous.slice(0, -1)).slice(0, n - 1), roles = melanger(u.roles), lieu = pris(u.cibles), dons = melanger(Object.keys(POUVOIRS));
    return {
      etat: { id, univers, phase: "plan", tv: !!tv, longueur, niveau, lieu: lieu[0], butin: lieu[1], duree: duree(longueur, niveau) + (materiel.includes("papiers") ? 60 : 0), route: !!route, campagne, materiel, couvert: materiel.includes("gants") ? 1 : 0, gratuit: materiel.includes("radio") ? 1 : 0, avecTraitre: !!traitre && gens.length >= 4, etapes: tous.filter(t => milieu.includes(t) || t === tous.at(-1)), etape: -1, gens: gens.map((j, i) => ({ id: j.id, pseudo: j.pseudo, role: roles[i % roles.length], ...(pouvoirs ? { pouvoir: dons[i % dons.length] } : {}) })), temps: [], fautes: 0, aides: 0 },
      arbitre: { id, ordre: melanger(gens.map(j => j.id)), pieces: [], secret: null, vues: [], traitre: traitre && gens.length >= 4 ? pris(gens).id : null, sabotages: 2, votes: {} },
    };
  }
  function depart(e, a, presents, t) { if (e.phase !== "plan") return false; e.phase = "jeu"; e.fin = t + e.duree * 1000; e.debut = t; ouvrir(e, a, 0, presents, t); }
  function ouvrir(e, a, i, presents, t) {
    const type = e.etapes[i], x = ETAPES[type].creer(presents.length, e.niveau, U(e)), ordre = a.ordre.filter(id => presents.includes(id));
    // Chaque sorte d'information est distribuée à part, pour que tout le monde ait de quoi parler.
    const parSorte = Object.groupBy ? Object.groupBy(x.pieces, p => p.k) : x.pieces.reduce((o, p) => ((o[p.k] ??= []).push(p), o), {});
    a.pieces = []; let k = hasard(ordre.length);
    for (const l of Object.values(parSorte)) for (const p of melanger(l)) a.pieces.push({ pour: ordre[k++ % ordre.length], p });
    a.secret = x.secret; e.phase = "jeu"; e.risque = !!e.risques?.includes(i); e.etape = i; e.type = type; e.commun = x.commun; e.aide = []; e.ouverte = t;
    e.main = infos(e)[2] ? ordre[i % ordre.length] : null;
  }
  const miennes = (a, id) => a.pieces.filter(x => x.pour === id).map(x => x.p);
  const prives = (e, a, presents) => Object.fromEntries(presents.map(id => [id, { id: e.id, etape: e.etape, pieces: miennes(a, id), ...(a.traitre === id ? { traitre: true, sabotages: a.sabotages } : {}) }]));
  const enCours = e => ["jeu", "route", "vote"].includes(e.phase) && !e.pause;
  function finir(e, gagne, t) {
    e.phase = "fin"; e.gagne = gagne; e.reste = gagne ? Math.max(0, Math.round((e.fin - t) / 1000)) : 0; e.main = null; e.commun = null;
    e.etoiles = gagne ? 1 + (e.reste >= e.duree / 4) + (e.fautes <= 1 && !e.aides) : 0;
    e.somme = gagne ? (e.etapes.length * 100000 + e.reste * 1000) * (e.niveau + 1) : 0;
  }
  function avancer(e, a, presents, t, passe) {
    e.temps = [...e.temps, passe ? null : Math.round((t - e.ouverte) / 1000)];
    e.bravo = { n: (e.bravo?.n ?? 0) + 1, texte: passe ? "Étape passée" : infos(e)[3] };
    apres(e, a, presents, t);
  }
  // Après une étape : le choix du chemin au milieu, le vote contre le traître avant la finale, sinon l'étape suivante.
  function apres(e, a, presents, t) {
    const i = e.etape + 1; if (i >= e.etapes.length) return finir(e, true, t); e.main = null;
    if (a.traitre && !e.verdict && i === e.etapes.length - 1 && presents.length > 2) { e.phase = "vote"; e.voteFin = t + VOTE * 1000; e.votants = []; a.votes = {}; return; }
    const autres = Object.keys(U(e).etapes).slice(0, -1).filter(x => !e.etapes.includes(x));
    if (e.route && !e.chemin && i === Math.floor(e.etapes.length / 2) && i < e.etapes.length - 1 && autres.length) { e.phase = "route"; e.routeFin = t + ROUTE * 1000; e.chemin = { types: melanger([e.etapes[i], pris(autres)]), voix: {} }; return; }
    ouvrir(e, a, i, presents, t);
  }
  function prendreRoute(e, a, presents, t) {
    const n = [0, 1].map(k => presents.filter(id => e.chemin.voix[id] === k).length), k = n[0] > n[1] ? 0 : n[1] > n[0] ? 1 : e.chemin.voix[a.ordre.find(id => e.chemin.voix[id] != null)] ?? 1, i = e.etape + 1; // égalité : la voix du premier dans l'ordre
    e.etapes[i] = e.chemin.types[k]; e.chemin.pris = k; if (k === 0) { e.risques = [i]; e.fin += RACCOURCI * 1000; bonus(e, `Raccourci : ${RACCOURCI} secondes gagnées`); }
    ouvrir(e, a, i, presents, t);
  }
  function compterVotes(e, a, presents, t) {
    const n = {}; for (const id of presents) if (a.votes[id]) n[a.votes[id]] = (n[a.votes[id]] ?? 0) + 1;
    const l = Object.entries(n).sort((x, y) => y[1] - x[1]), vise = l.length && l[0][1] !== l[1]?.[1] ? l[0][0] : null, ok = vise === a.traitre;
    e.fin += t - (e.voteFin - VOTE * 1000); e.verdict = { ok, vise, traitre: a.traitre }; // le chrono n'a pas tourné pendant le vote
    if (ok) { e.fin += 60000; bonus(e, "Traître démasqué : une minute gagnée"); a.sabotages = 0; } else flash(e, "Le traître vous a échappé", 60);
    if (!temps(e, t)) ouvrir(e, a, e.etape + 1, presents, t);
  }
  // Ce que l'horloge de l'hôte déclenche seule. Renvoie false si rien ne change.
  function tic(e, a, presents, t) {
    if (!enCours(e)) return false; if (temps(e, t)) return true;
    if (e.phase === "route" && (t >= e.routeFin || presents.every(id => e.chemin.voix[id] != null))) return prendreRoute(e, a, presents, t), true;
    if (e.phase === "vote" && (t >= e.voteFin || presents.every(id => a.votes[id]))) return compterVotes(e, a, presents, t), true;
    if (e.phase === "jeu" && e.type === "immobile" && e.commun.depuis != null && t - e.commun.depuis >= e.commun.dure * 1000) return avancer(e, a, presents, t), true;
    return false;
  }
  function pause(e, a, oui, t) {
    if (oui) { if (!enCours(e)) return false; e.pause = t; if (e.type === "immobile" && e.phase === "jeu") { e.commun.tenus = {}; e.commun.depuis = null; } return true; }
    if (!e.pause) return false; const d = t - e.pause; e.pause = 0; e.fin += d; e.ouverte += d; if (e.voteFin) e.voteFin += d; if (e.routeFin) e.routeFin += d; if (a.secret?.t) a.secret.t += d; return true;
  }
  const bonus = (e, texte) => { e.bonus = { n: (e.bonus?.n ?? 0) + 1, texte }; };
  function pouvoir(e, a, de, presents) {
    const j = e.gens.find(x => x.id === de), q = j?.pouvoir; if (!q || j.use || e.phase !== "jeu") return false;
    if (q === "temps") e.fin += 30000;
    else if (q === "gants") e.couvert++;
    else if (q === "indice") { if (e.aide.length >= 2) return false; conseil(e, a); }
    else if (q === "main") { if (!e.main || e.main === de) return false; e.main = de; }
    else { const autres = presents.filter(id => id !== de && miennes(a, id).length); if (!autres.length) return false; const riche = autres.reduce((m, id) => miennes(a, id).length > miennes(a, m).length ? id : m); a.pieces.push(...miennes(a, riche).filter(p => !miennes(a, de).some(x => JSON.stringify(x) === JSON.stringify(p))).map(p => ({ pour: de, p }))); }
    j.use = true; bonus(e, `${j.pseudo} ${POUVOIRS[q].dit}`); return true;
  }
  const conseil = (e, a) => { e.aide = [...e.aide, ETAPES[e.type].aide(e.commun, a.secret, U(e))[e.aide.length]]; };
  const flash = (e, texte, cout) => { e.fin -= cout * 1000; e.flash = { n: (e.flash?.n ?? 0) + 1, texte, cout }; };
  function temps(e, t) { if (e.pause || !["jeu", "route"].includes(e.phase) || t < e.fin) return false; finir(e, false, t); return true; }

  // Traite l'action d'un joueur. Renvoie false si rien ne change.
  function agir(e, a, { id, de, type, data, t }, presents, maintenant) {
    if (!enCours(e) || data?.etape !== e.etape || !presents.includes(de)) return false;
    if (id) { if (a.vues.includes(id)) return false; a.vues = [...a.vues, id].slice(-40); }
    if (temps(e, maintenant)) return true;
    if (type === "voie") { if (e.phase !== "route" || ![0, 1].includes(data.v) || e.chemin.voix[de] === data.v) return false; e.chemin.voix = { ...e.chemin.voix, [de]: data.v }; tic(e, a, presents, maintenant); return true; }
    if (type === "vote") { if (e.phase !== "vote" || a.votes[de] || data.v === de || !presents.includes(data.v)) return false; a.votes = { ...a.votes, [de]: data.v }; e.votants = Object.keys(a.votes); tic(e, a, presents, maintenant); return true; }
    if (e.phase !== "jeu") return false;
    if (type === "pouvoir") return pouvoir(e, a, de, presents);
    if (type === "sabotage") { if (de !== a.traitre || a.sabotages < 1 || e.verdict) return false; a.sabotages--; e.sabotages = (e.sabotages ?? 0) + 1; flash(e, "Sabotage !", SABOTAGE); temps(e, maintenant); return true; }
    if (type === "aide") {
      if (data.n !== e.aide.length || e.aide.length >= 2) return false;
      conseil(e, a); if (e.gratuit) { e.gratuit = 0; bonus(e, "Coup de main gratuit"); } else { e.aides++; flash(e, "Un coup de main", AIDE); }
    } else if (type === "passer") { if (e.aide.length < 2) return false; e.aides++; flash(e, "Étape passée", PASSER); if (!temps(e, maintenant)) avancer(e, a, presents, maintenant, true); return true; }
    else if (type === "jouer") {
      if (e.main && e.main !== de) return false;
      const r = ETAPES[e.type].jouer(e.commun, a.secret, miennes(a, de), data, { de, t: t ?? maintenant, presents, u: U(e) });
      if (!r) return false;
      if (r.ok) { avancer(e, a, presents, maintenant); return true; }
      if (r.faute) { e.fautes++; if (e.couvert) { e.couvert--; flash(e, r.faute, 0); } else flash(e, r.faute, NIVEAUX[e.niveau].faute * (e.risque ? 2 : 1)); }
    } else return false;
    temps(e, maintenant); return true;
  }
  // Quelqu'un est parti : ses informations et son rôle passent aux autres.
  function partis(e, a, presents) {
    if (!["jeu", "route", "vote"].includes(e.phase) || !presents.length) return false;
    let change = false;
    for (const j of e.gens) if (!j.parti && !presents.includes(j.id)) j.parti = change = true;
    for (const x of a.pieces) if (!presents.includes(x.pour)) { x.pour = presents.reduce((m, id) => miennes(a, id).length < miennes(a, m).length ? id : m); change = true; }
    if (change && e.phase === "jeu" && e.type === "immobile") { e.commun.tenus = {}; e.commun.depuis = null; }
    if (e.main && !presents.includes(e.main)) { e.main = pris(presents); change = true; }
    return change;
  }
  return { U, infos, ETAPES, LONGUEURS, NIVEAUX, AIDE, PASSER, SABOTAGE, RACCOURCI, POUVOIRS, MATERIEL, tic, pause, SIGNES, heure, duree, creer, depart, agir, temps, partis, prives, miennes, hasard };
})();
