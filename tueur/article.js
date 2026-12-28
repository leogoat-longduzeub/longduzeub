// Le journal du crime : la partie racontée comme un article, avec le nom de chaque arme.
// Le texte dépend seulement de la partie : tout le monde lit le même. Aucun accord avec un joueur, car on ne connaît pas son genre.
const Article = (() => {
  // L'arme vient de la façon d'éliminer. La première ligne qui correspond gagne.
  const ARMES = `mains fermées|une main fermée
chanter|une chanson
siffler|un sifflement
danser|une danse
imiter un animal|un cri d'animal
imiter|une imitation
blague|une blague
rêve|un rêve raconté trop vite
honte|un souvenir honteux
répéter|une phrase répétée trois fois
chuchoter|un chuchotement
crier|un cri
applaudir|des applaudissements
sauter|un saut
sur place|un tour complet
deux bras|deux bras en l'air
fermer les yeux|trois secondes les yeux fermés
langue|une langue tirée
clin d'œil|un clin d'œil
sur le nez|un doigt sur le nez
plafond|un coup d'œil au plafond
propres chaussures|une paire de chaussures
cheveux|une mèche de cheveux
sentir|une odeur suspecte
à ta place|une chaise volée
ramasser|un objet au sol
par terre|le sol, tout simplement
de sa chaise|une chaise vide
enlever une chaussure|une chaussure
veste|une veste
chapeau|un couvre-chef
bijou|un accessoire de mode
câlin|un câlin
check|un check
serre la main|une poignée de main
bras de fer|un bras de fer
pierre-feuille|un pierre-feuille-ciseaux
pouce de fer|un pouce de fer
petit doigt|une promesse du petit doigt
selfie|un selfie
en photo|une photo
photo|une photo compromettante
fond d'écran|un fond d'écran
message|un message
appeler par|un coup de téléphone
internet|une recherche sur Internet
refrain|un refrain
vidéo|une vidéo
à la main|un stylo
dessiner|un dessin
signer|une signature
étiquette|une étiquette
panneau|un panneau
lire|une lecture à voix haute
calcul|un calcul mental
poids|une devinette
conseil|un conseil
compliment|un compliment
excuses|des excuses
argent|une pièce de monnaie
règle de jeu|une règle de jeu
parier|un pari
mensonge|un mensonge avoué
as caché|une cachette
compter|un compte à voix haute
épeler|un mot épelé
recoiffer|un coup de peigne
gratter|un dos qui gratte
poussière|une poussière
vos mains|une main tendue
porte fermée|une porte fermée
la porte|une porte
reculons|dix pas en arrière
pointe des pieds|la pointe des pieds
sur un pied|un pied en l'air
grimace|une grimace
bâiller|un bâillement
dix secondes|un regard
du doigt|un doigt pointé
mauvais prénom|un mauvais prénom
boire|un verre
goûter|une bouchée
trinquer|deux verres
le sel|une salière
même repas|trois plats passés
les doigts|dix doigts gras
bouteille|une bouteille
son verre|un échange de verres
serviette|une serviette
lécher|une cuillère
empiler|une pile d'objets
frigo|un frigo
fenêtre|une fenêtre
lumière|un interrupteur
laver|une éponge
déchet|un déchet
coussin|un coussin
miroir|un miroir
chaussettes|des chaussettes dépareillées
allonger|une sieste forcée
pompe|une pompe
autre pièce|une fausse piste
balle|une balle
courir|quelques foulées
arbre|un arbre
oiseau|un oiseau
inconnu|un parfait inconnu
caillou|un caillou
banc|un banc
animal|un animal innocent
lignes|une ligne au sol
prénom de son ex|un prénom qu'il ne fallait pas dire
son âge|un âge
l'heure|l'heure
numéro|un numéro de téléphone
prof|un ancien prof
anglais|un mot d'anglais
espagnol|un mot d'espagnol
gros mot|un gros mot
trois fois|trois fois « oui »`.split("\n").map(l => l.split("|"));
  function arme(texte) {
    const t = texte.toLowerCase(), dit = /^Fais dire (« [^»]+ »)/.exec(texte), tenu = /^Fais tenir (.+) à \{c\}/.exec(texte);
    if (dit) return `les mots ${dit[1]}`;
    if (tenu) return tenu[1].replace(/^(ton|ta|tes) /, (_, m) => ({ ton: "son", ta: "sa", tes: "ses" })[m] + " ").replace(/ ou (ton|ta|tes) /, " ou son ");
    return ARMES.find(([cle]) => t.includes(cle))?.[1] ?? "une ruse";
  }
  const heure = t => new Date(t).toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
  const nombre = n => ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"][n] ?? String(n);

  // etat : l'état public d'une partie finie. Rend { titre, chapeau, paragraphes, arme } en texte simple.
  function ecrire(etat, liste) {
    const nom = id => etat.joueurs.find(j => j.id === id)?.pseudo ?? "Quelqu'un", morts = etat.journal.filter(l => l.type === "elimine"), v = etat.joueurs.filter(j => !j.mort), g = etat.gagnants.map(nom);
    let n = 0; for (const c of etat.id) n = (n * 31 + c.charCodeAt(0)) >>> 0;
    const choisir = (l, i = 0) => l[(n + i) % l.length], long = etat.termine - etat.debut > 20 * 3600e3, armes = morts.map(l => arme(liste[l.arme]?.texte ?? l.texte ?? ""));
    const quand = t => long ? `${new Date(t).toLocaleDateString("fr", { weekday: "long" })} à ${heure(t)}` : `à ${heure(t)}`, Maj = t => t[0].toUpperCase() + t.slice(1);
    const titre = !morts.length ? "Une nuit étrangement calme" : choisir([`${Maj(nombre(morts.length))} victime${morts.length > 1 ? "s" : ""}, et personne n'a rien vu`, `Le groupe décimé : ${nombre(morts.length)} mort${morts.length > 1 ? "s" : ""}`, `L'affaire ${nom(morts[0].b)} secoue le groupe`]);
    const chapeau = !morts.length ? `${etat.joueurs.length} suspects, aucune victime. La police classe l'affaire.` : `Tout commence ${quand(etat.debut)}. ${etat.joueurs.length} amis, autant de cibles, et au moins ${armes.length > 1 ? "une arme improbable" : "une arme"} : ${armes[n % armes.length]}.`;
    const SCENES = [
      (a, b, x) => `${a} frappe avec ${x}. ${b} n'a rien vu venir.`,
      (a, b, x) => `${b} quitte la partie sans un cri. L'arme du crime : ${x}. Tout accuse ${a}.`,
      (a, b, x) => `Nouveau drame : ${a} s'approche de ${b}, l'air de rien. Il aura suffi d'une arme, ${x}.`,
      (a, b, x) => `Les témoins sont formels. Entre ${a} et ${b}, il y avait ${x}. Une seule personne est repartie.`,
      (a, b, x) => `« Je ne me doutais de rien », aurait soufflé ${b}. Sur les lieux, on retrouve ${x} et les empreintes de ${a}.`,
    ];
    let k = 0; const paragraphes = etat.journal.map(l => {
      if (l.type === "elimine") { const i = k++; return `${Maj(quand(l.t))}. ${SCENES[(n + i) % SCENES.length](nom(l.a), nom(l.b), armes[i])}${l.prime ? ` La prime compte double pour ${nom(l.a)}.` : ""}${l.jury ? ` ${nom(l.b)} a tout nié, mais les fantômes ont tranché.` : ""}`; }
      if (l.type === "prime") return `${Maj(quand(l.t))}. Trop de discrétion finit par se voir : une prime est placée sur ${nom(l.a)}.`;
      if (l.type === "finale") return `${Maj(quand(l.t))}. Il ne reste que trois personnes en vie. Chacune sait que les deux autres mentent.`;
      return `${Maj(quand(l.t))}. ${nom(l.a)} prend la fuite et ne donne plus signe de vie.`;
    });
    const tueurs = [...etat.joueurs].sort((a, b) => b.tues - a.tues);
    paragraphes.push(g.length === 1 ? `L'enquête s'arrête sur un nom : ${g[0]}. ${v.length === 1 ? "Personne d'autre n'est là pour contester." : "Les autres survivants préfèrent se taire."}` : g.length ? `L'enquête hésite entre ${g.slice(0, -1).join(", ")} et ${g.at(-1)}.` : "Faute de preuves, tout le monde rentre chez soi.");
    if (tueurs[0]?.tues > 1 && !g.includes(tueurs[0].pseudo)) paragraphes.push(`Reste ${tueurs[0].pseudo}, ${tueurs[0].tues} victimes au compteur, et aucune victoire.`);
    const voyants = (etat.paris ?? []).filter(p => p.juste).map(p => nom(p.de));
    if (voyants.length) paragraphes.push(`Depuis l'au-delà, ${voyants.length > 1 ? `${voyants.slice(0, -1).join(", ")} et ${voyants.at(-1)} avaient` : `${voyants[0]} avait`} tout deviné.`);
    return { titre, chapeau, paragraphes };
  }
  return { ecrire, arme };
})();
if (typeof module !== "undefined") module.exports = Article;
