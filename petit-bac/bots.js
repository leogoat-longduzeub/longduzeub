// Les bots de « Petit bac express » (voir commun/essai.js) : un mot de la bonne lettre, plus une bêtise.
{
const MOTS = {
  A: "abricot accordéon andouille aspirateur autruche avocat", B: "banane belle-mère biscotte brocoli bulldozer bouc", C: "cactus camembert chaussette concombre crocodile casserole", D: "dentier dindon dinosaure doudou dragon dromadaire",
  E: "écureuil éléphant endive éponge escargot extincteur", F: "fantôme fourchette frigo fromage furoncle facteur", G: "girafe gorille grille-pain gant de toilette gyrophare glaçon", H: "hamster haricot hélicoptère hérisson hippopotame homard",
  I: "iguane imprimante infirmier inspecteur igloo", J: "jambon jardinier jongleur jumelles jokari", K: "kangourou karaoké kayak kebab koala", L: "lama lampadaire langouste licorne lavabo limace",
  M: "mammouth marmotte moustache mayonnaise mouton merguez", N: "nain de jardin navet nougat nouille nombril", O: "oignon omelette orteil otarie ouistiti olive", P: "pantoufle perruche pingouin poireau poubelle paillasson",
  Q: "quiche quenelle quille quinoa", R: "raclette radis raton laveur râteau requin robinet", S: "sanglier saucisse serpillière slip sorcière saxophone", T: "tabouret tartiflette tondeuse tortue tracteur trompette",
  U: "ukulélé uniforme usine urne", V: "vache ventouse vélo vampire volcan verrue", W: "wagon wallaby wasabi western", Y: "yaourt yéti yoga yo-yo", Z: "zèbre zombie zéro zigzag",
};
// « gant de toilette » compte pour un seul mot.
const PHRASES = ["gant de toilette", "nain de jardin", "raton laveur"];
const liste = l => { let t = MOTS[l] ?? l; for (const p of PHRASES) t = t.replace(p, p.replace(/ /g, "_")); return t.split(" ").map(m => m.replace(/_/g, " ")); };
const SUITES = ["", "", "", " en colère", " de mamie", " en plastique", " du dimanche", " qui pue", " à roulettes", " en slip", " de l'espace", " en promo", " à moustache", " sans fil", " trop cuit", " de compétition"];
const maj = t => t[0].toUpperCase() + t.slice(1);

Essai.robots(b => {
  const remplir = e => { const mots = liste(e.lettre).map(m => [Math.random(), m]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return e.themes.map((_, i) => Math.random() < .12 || !mots[i % mots.length] ? "" : maj(mots[i % mots.length] + b.pris(SUITES)).slice(0, Moteur.LONG)); };
  return e => {
    if (e.phase === "ecrire") {
      const cle = [e.id, e.manche], envoyer = () => b.s.agir("reponses", { manche: e.manche, textes: remplir(e), fini: true }), lire = Math.max(0, e.debut - b.s.maintenant());
      if (e.premier) b.une([...cle, "vite"].join(), 1500, 6000, envoyer);
      b.une([...cle, "ecrit"].join(), lire + e.duree * 450, lire + e.duree * 850, envoyer);
    }
    if (e.phase === "vote" && !e.faits.includes(b.moi)) b.une([e.id, e.manche, e.theme, "vote"].join(), 1500, 5000, () => {
      const permis = e.groupes.map((g, i) => i).filter(i => !e.groupes[i].hors), non = permis.filter(() => Math.random() < .12), reste = permis.filter(i => !non.includes(i));
      return b.s.agir("vote", { manche: e.manche, theme: e.theme, non, coeur: reste.length ? b.pris(reste) : null });
    });
  };
});
}
