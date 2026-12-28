// Les missions. AJOUTER SEULEMENT À LA FIN de chaque liste : une partie en cours retient les numéros.
// Ligne : "points|lieux|texte|aide". Lieux : m maison, t à table, d dehors, v à distance (appel, vocal).
// {c} = le joueur visé, {d} = « de Léa » ou « d'Inès ». Sans {c} ni {d}, la mission marche avec n'importe qui.
const MISSIONS = {
  lieux: { m: "À la maison", t: "À table", d: "Dehors", v: "En vocal" },

  // Mots à faire dire. Faciles : 1 point avec n'importe qui, 2 avec un joueur imposé. Durs : 2 et 3.
  faciles: `vacances,pizza,chocolat,dentiste,parapluie,camping,piscine,fromage,ananas,girafe,vélo,Noël,neige,chaussette,prof,banane,cinéma,moustique,plage,aspirateur,frigo,canapé,pyjama,sandwich,Netflix,batterie,mot de passe,Japon,araignée,requin,crêpe,ketchup,avion,permis,lessive,anniversaire,parfum,coiffeur,brocoli,serviette,tatouage,fantôme,licorne,pirate,casquette,trottinette,embouteillage,hôpital,valise,cauchemar,douche,cornichon,mariage,bibliothèque,tracteur,karaoké,poubelle,grand-mère,dinosaure,oreiller,micro-ondes,sirène,pingouin,champignon,escalier,bonhomme de neige,lunettes,guitare,astronaute,mayonnaise,Belgique,raclette,vampire,robot,croissant,hamster,ascenseur,trampoline,volcan,barbecue`.split(","),
  durs: `chrysanthème,boomerang,péage,moutarde,hippopotame,catapulte,troubadour,flamant rose,tire-bouchon,kangourou,sarcophage,nénuphar,accordéon,trombone,péniche,mammouth,cactus,harmonica,igloo,pharaon,yaourt,submersible,moquette,castor,sémaphore,saxophone,brouette,tyrolienne,éponge,marmotte,bigorneau,gondole,parachute,samouraï,tondeuse,couscoussier,ventriloque,palourde,cravate,rhinocéros,agrafeuse,confetti,montgolfière,topinambour,perceuse,pantoufle,girouette,scaphandre,clavecin,autruche`.split(","),

  autres: `1|mtd|Fais-toi servir un verre d'eau par {c}.|Tu peux le demander, mais pas dire pourquoi.
1|mtdv|Fais rire {c} aux éclats.|Un sourire ne suffit pas.
1|mtdv|Fais bâiller quelqu'un en bâillant toi-même.
1|mtdv|Fais chanter quelqu'un, même deux secondes.
1|mtd|Échange ta place avec {c}.
1|mtdv|Obtiens un compliment {d}.|Sans le demander directement.
1|mtd|Tope dans la main de trois joueurs en moins de dix minutes.
1|mtdv|Fais dire « Quoi ? » ou « Hein ? » à {c} trois fois de suite.
1|mtdv|Fais répéter la même phrase trois fois à {c}.
1|mtd|Prends un selfie avec {c}.
1|mtdv|Fais raconter à {c} un souvenir d'enfance.
1|mtdv|Fais dire son plat préféré à {c}.|Sans poser la question directement.
1|mtdv|Fais dire l'heure à quelqu'un trois fois en une heure.
1|mtdv|Donne raison à {c} cinq fois de suite.
1|mtdv|Fais prononcer ton prénom à {c} trois fois.
1|mt|Fais fermer une porte à quelqu'un.|Tu peux demander, mais sans te justifier.
1|mtdv|Fais parler {c} d'un film pendant plus d'une minute.
1|mtdv|Applaudis {c} et fais-toi suivre par au moins une autre personne.
1|mtd|Fais-toi montrer une photo par {c}.
1|mtdv|Lance un sujet de conversation sur la météo qui tient une minute.
1|mt|Fais asseoir {c} à ta place.
1|td|Fais goûter à {c} quelque chose que tu manges ou bois.|Pas en cas d'allergie.
1|mtdv|Fais dire « C'est pas faux » ou « T'as raison » à quelqu'un.
1|mtdv|Glisse un proverbe dans une conversation normale.
1|mtd|Fais lever {c} de sa chaise pour une bêtise.
1|dv|Fais chercher quelque chose sur Internet à {c}.
1|mtdv|Fais compter quelqu'un jusqu'à dix à voix haute.
1|d|Fais marcher {c} exactement à ton rythme pendant trente secondes.
2|mtd|Fais enlever une chaussure à {c}.
2|mtd|Fais-toi prêter un objet par {c} et garde-le quinze minutes.
2|mtdv|Fais imiter un animal à {c}.
2|mtdv|Convaincs {c} d'une fausse information.|Rien de grave ni de blessant. Dis la vérité à la fin de la partie.
2|mtdv|Parle de toi à la troisième personne trois fois sans qu'on te le fasse remarquer.
2|mtdv|Finis trois phrases par « comme dirait ma grand-mère » sans qu'on te pose de question.
2|mtd|Copie tous les gestes {d} pendant une minute sans te faire remarquer.
2|mtd|Fais échanger leurs places à deux autres joueurs.
2|mtdv|Fais chanter à {c} une chanson de dessin animé.
2|mtd|Fais danser {c}, même quelques secondes.
2|mtdv|Lance un « Joyeux anniversaire » chanté par au moins trois personnes, alors que ce n'est l'anniversaire de personne.
2|mtd|Fais fermer les yeux à {c} pendant cinq secondes.
2|mt|Cache un objet {d}, puis aide à le retrouver.|Rien de fragile ni d'important, et reste à côté.
2|mt|Construis une tour de cinq objets devant tout le monde sans qu'on te demande pourquoi.
2|mtdv|Fais dire « Je t'aime » à {c}, à n'importe qui ou n'importe quoi.
2|mtdv|Fais prendre un accent étranger ou régional à {c}.
2|mtdv|Appelle {c} par un mauvais prénom trois fois sans qu'on te corrige plus d'une fois.
2|mtd|Porte un objet inutile à la main pendant vingt minutes sans qu'on te pose de question.
2|mtdv|Fais raconter une blague à {c}.
2|mtdv|Lance un débat absurde qui dure deux minutes, comme « le sandwich est-il un gâteau ? ».
2|mtdv|Fais dire un gros mensonge évident à {c}.
2|mtdv|Fais dire « Jamais de la vie » ou « Hors de question » à {c}.
2|mtd|Fais vérifier à {c} s'il y a quelque chose sur son visage.
2|mtd|Fais lever les deux bras en l'air à {c}.
2|mtd|Obtiens un check, un câlin et un pouce levé de trois joueurs différents.
2|mtdv|Réponds à trois questions par une autre question sans qu'on te le reproche.
2|mtdv|Fais deviner quelque chose à {c} pendant plus d'une minute.
2|mtdv|Fais dire un mot d'anglais, d'espagnol et d'une autre langue à {c}.
2|t|Fais trinquer toute la table deux fois pour des raisons différentes.
2|t|Fais passer le même objet par toutes les mains de la table.
2|t|Mange ou bois de la main que tu n'utilises jamais pendant dix minutes sans qu'on te le dise.
2|d|Fais regarder le ciel à trois joueurs en même temps.
2|d|Fais changer de trottoir ou de chemin au groupe avec une raison inventée.
2|d|Fais ramasser quelque chose par terre à {c}.
2|dm|Fais faire dix pas à reculons à {c}.
2|v|Fais montrer un objet de sa chambre à {c}.
2|v|Fais couper puis rallumer son micro à {c} deux fois.
2|v|Fais croire à {c} que ta connexion coupe pendant une minute.
3|mtdv|Parle en chuchotant jusqu'à ce que {c} chuchote aussi.
3|mtdv|Fais dire l'alphabet, ou au moins jusqu'à M, à {c}.
3|mtdv|Fais réciter une poésie ou une fable à {c}, au moins deux vers.
3|mtdv|Fais croire à {c} que vous avez déjà eu cette conversation.
3|mtd|Fais une statue pendant quinze secondes au milieu d'une discussion sans qu'on te demande ce que tu fais.
3|mtd|Fais mettre un vêtement à l'envers à {c}, ou échange un vêtement ou un accessoire avec.
3|mtd|Fais ramper, sauter à cloche-pied ou marcher en canard {c}.
3|mtdv|Fais dire à {c} que tu es la meilleure personne du groupe.
3|mtdv|Raconte une histoire entièrement inventée pendant deux minutes et fais-la croire à deux joueurs.|Rien de grave. Dis la vérité à la fin de la partie.
3|mtdv|Fais chanter tout le groupe en même temps.
3|mtdv|Place le nom de cinq capitales dans une même conversation sans qu'on le remarque.
3|mtdv|Parle en rimes pendant trois phrases de suite sans qu'on te le fasse remarquer.
3|mtd|Fais applaudir tout le groupe pour {c}.
3|mtd|Fais faire une pompe, un squat ou un étirement à {c}.
3|mtdv|Fais inventer un surnom à {c}, puis fais-le utiliser par un autre joueur.
3|mt|Déplace le même objet cinq fois dans la pièce sans que personne ne le remarque.
3|mt|Fais chercher à deux joueurs un objet qui n'existe pas.
3|mtdv|Fais faire à {c} la promesse de t'offrir quelque chose.
3|mtd|Fais prendre au groupe entier une photo avec une pose ridicule choisie par toi.
3|mtdv|Ne dis ni « oui » ni « non » pendant une demi-heure sans que personne le remarque.
3|mtdv|Fais dire à {c} le slogan ou la chanson d'une publicité.
3|t|Fais échanger leurs verres ou leurs assiettes à deux joueurs.|Pas en cas d'allergie.
3|d|Fais courir {c} sur au moins vingt mètres.
3|d|Fais saluer un passant par {c}.
3|v|Fais parler tout le vocal en chuchotant pendant dix secondes.
3|v|Fais imiter un autre joueur du vocal à {c}.
1|mtdv|Fais dire un prénom qui n'est celui de personne ici à {c}.
1|mtdv|Fais parler {c} de ses prochaines vacances.
2|mtdv|Place « comme un poisson dans l'eau » dans une conversation sans que personne ne réagisse.
2|mtdv|Place « il pleut des cordes » alors qu'il ne pleut pas, sans que personne ne te corrige.
2|mtdv|Place « à l'époque de Napoléon » dans une conversation sans que personne ne réagisse.
2|mtdv|Place « mon avocat m'a interdit d'en parler » et garde ton sérieux.
3|mtdv|Place « j'ai failli devenir jongleur » et fais-toi poser une question dessus par {c}.
3|mtdv|Place « ça me rappelle mon stage chez les pompiers » et tiens l'histoire une minute.
1|mtdv|Fais dire « exactement » à {c}.
1|mtdv|Fais parler {c} de son lit ou de son sommeil.
1|mtdv|Pose trois questions de suite à {c} sans qu'une affirmation se glisse entre elles.
1|mtdv|Fais dire un prénom qui commence par M à {c}.
1|mtd|Fais regarder sous la table ou sous une chaise à {c}.
1|mtd|Fais bouger {c} d'au moins trois pas.|Sans dire pourquoi.
1|mtd|Marche derrière {c} pendant dix secondes sans que personne ne réagisse.
1|mt|Fais lire une étiquette à {c}.
1|mtdv|Fais citer trois villes à {c} en moins d'une minute.
1|mtdv|Appelle {c} par un autre prénom et fais-toi corriger.
2|mtdv|Fais défendre par {c} une opinion ridicule pendant trente secondes.
2|mtdv|Fais dire « tu as raison » à {c}.
2|mtdv|Invente un mot et fais-le utiliser par {c}.
2|mtdv|Fais chercher à {c} une réponse sur son téléphone.
2|mtdv|Fais parler {c} avec un accent, même deux mots.
2|mtdv|Lance une fausse info et fais-la répéter par une autre personne.
2|mtd|Fais porter à {c} quelque chose qui t'appartient pendant deux minutes.
2|mtd|Fais faire le même geste que toi à {c}, trois fois.
2|mtd|Glisse un petit objet près {d} et fais-lui demander à qui il est.
2|mt|Fais goûter à {c} quelque chose qui vient de ton assiette ou de ton verre.|Demande d'abord ses allergies.
2|mtd|Fais prendre une photo de groupe par {c}.
2|mtdv|Fais avouer à {c} une série ou une chanson honteuse.
3|mtdv|Fais dire « c'est toi le chef » à {c}.
3|mtdv|Fais jouer {c} à un jeu que tu viens d'inventer, avec au moins deux règles.
3|mtdv|Fais promettre à {c} une chose précise pour demain.
3|mtdv|Convaincs {c} que vous avez déjà eu cette conversation.
3|mtd|Fais faire un petit salut ou une révérence à {c}.
3|mtd|Fais raconter à {c} une histoire debout, devant au moins trois personnes.
3|mtdv|Fais applaudir {c} par tout le groupe sans donner la vraie raison.
3|mtd|Fais échanger leurs places à deux autres personnes, dont {c}.`.split("\n"),

  // Histoires : trois étapes avec le même joueur visé, de plus en plus risquées (1, 2 puis 3 points). Ligne : "titre|étape 1|étape 2|étape 3".
  histoires: `Le faux complot|Demande à voix basse à {c} si tout va bien « après ce qui s'est passé ».|Fais dire à {c} « Quoi, qu'est-ce qui s'est passé ? » ou une phrase du même genre.|Fais chuchoter {c} avec toi à l'écart, au moins trente secondes, devant les autres.
Le grand service|Fais-toi passer un objet par {c}.|Fais-toi rendre un vrai service par {c}, qui doit se lever pour ça.|Fais dire à {c} « Et puis quoi encore ? », « Tu exagères » ou une phrase du même genre.
Le sosie|Assieds-toi ou tiens-toi exactement comme {c} pendant une minute.|Répète mot pour mot trois phrases {d}, à des moments différents.|Échange un vêtement ou un accessoire avec {c}.
L'admirateur secret|Fais un compliment sincère à {c}.|Fais faire un compliment à {c} par quelqu'un d'autre.|Fais applaudir {c} par au moins trois personnes.
Le mauvais élève|Pose à {c} une question dont tout le monde connaît la réponse.|Fais expliquer quelque chose à {c} pendant une minute entière.|Fais faire un calcul ou une dictée d'une phrase à {c}, comme à l'école.
La rumeur|Dis à quelqu'un que {c} a un talent caché, à inventer.|Fais poser une question à {c} sur ce talent par quelqu'un d'autre.|Obtiens une démonstration {d}, même ratée.
Le pari fou|Fais dire « Je parie que » ou « Je suis sûr » à {c}.|Lance un vrai petit défi à {c} et fais-le accepter.|Fais serrer la main à {c} devant un témoin pour conclure un pari ridicule.
La nostalgie|Fais parler {c} de son enfance.|Fais montrer une vieille photo à {c}.|Fais chanter à {c} une chanson de son enfance, même une seule phrase.
Le garde du corps|Reste à moins de deux mètres {d} pendant cinq minutes.|Goûte ou vérifie quelque chose pour {c} avant de le lui donner.|Annonce l'arrivée {d} à voix haute dans une pièce ou dans la conversation.
Le chef|Fais choisir quelque chose à {c} pour tout le groupe.|Fais donner un ordre à {c}, et obéis.|Fais faire un petit discours d'au moins trois phrases à {c}.
Le menteur|Raconte un petit mensonge à {c}, sans gravité.|Fais répéter ce mensonge par {c} à quelqu'un d'autre.|Fais jurer à {c} que c'est vrai.
Le voyage|Fais dire à {c} le nom d'un pays.|Fais dire à {c} un mot dans une langue étrangère.|Fais mimer à {c} un avion, un bateau ou un train.`.split("\n"),

  // Mission éclair : tout le monde la voit en même temps, le premier qui la réussit gagne. Ligne : "lieux|texte".
  eclairs: `mtdv|Fais chanter quelqu'un, au moins une phrase.
mtdv|Fais dire « d'accord » trois fois à la même personne.
mtdv|Fais raconter une blague à quelqu'un, jusqu'à la chute.
mtdv|Fais imiter un animal à quelqu'un.
mtdv|Fais dire un mot en espagnol à quelqu'un.
mtdv|Obtiens une vraie anecdote honteuse, avec un lieu et une date.
mtdv|Fais rire quelqu'un sans dire un seul mot.
mtdv|Fais deviner un film à quelqu'un sans donner le titre ni un nom.
mtdv|Trouve quelqu'un qui a le même plat préféré que toi.
mtdv|Fais dire « bravo » à quelqu'un.
mtdv|Fais compter quelqu'un à l'envers à partir de dix.
mtdv|Trouve quelqu'un né le même mois que toi, ou le mois d'après.
mtd|Fais mettre les deux mains sur la tête à quelqu'un.
mtd|Rassemble trois personnes sur le même selfie.
mtd|Échange un vêtement ou un accessoire avec quelqu'un.
mtd|Fais faire un tour complet sur place à quelqu'un.
mtd|Gagne un pierre-feuille-ciseaux en trois manches.
mtd|Fais danser quelqu'un pendant cinq secondes.
mtd|Fais-toi signer la main ou un papier par deux personnes.
mtd|Fais lever deux personnes en même temps.
mt|Fais trinquer quatre verres ensemble.
mt|Empile cinq objets et fais applaudir ta tour.
mt|Rapporte un objet bleu, un rouge et un jaune.
m|Trouve un objet plus vieux que toi et fais-le valider.
d|Rapporte trois feuilles ou trois cailloux de tailles différentes.
d|Fais courir quelqu'un sur dix mètres, loin des voitures.
v|Montre à la caméra l'objet le plus bizarre de ta pièce et obtiens un « wow ».
v|Fais changer de décor ou de place à quelqu'un.`.split("\n"),

  // Mission commune : tout le groupe doit la réussir, et un traître essaie de la faire rater. Ligne : "lieux|texte".
  communes: `mtd|Prenez une photo où tout le monde a les bras en l'air, sans que personne ne compte à voix haute.
mtd|Faites une ronde ou une chaîne où chacun touche l'épaule de son voisin, pendant dix secondes.
mtdv|Chantez ensemble une chanson entière, ou au moins un refrain, sans que personne ne s'arrête.
mtdv|Restez tous silencieux pendant une minute entière.
mtdv|Comptez jusqu'à vingt : un seul nombre par personne à la fois, sans ordre prévu. Si deux personnes parlent ensemble, on recommence.
mtdv|Racontez une histoire où chacun ajoute une phrase, trois tours complets, sans hésiter plus de cinq secondes.
mt|Construisez une tour avec un objet apporté par chacun. Elle doit tenir dix secondes.
mt|Faites passer un verre plein à tout le monde, avec une seule main chacun, sans rien renverser.
mt|Mettez tous quelque chose de ridicule sur la tête en même temps pendant une minute.
mt|Échangez toutes vos places sans qu'aucune chaise ne reste vide plus de cinq secondes.
mtd|Faites le tour du groupe avec un objet sans jamais utiliser les mains.
mtd|Tenez tous sur un pied pendant vingt secondes en même temps.
mtdv|Dites tous le même mot en même temps, sans en parler avant. Trois essais.
mtdv|Trouvez un point commun que tout le groupe partage et que personne ne connaissait.
mtd|Rangez-vous par date d'anniversaire sans prononcer un seul mot.
d|Marchez tous au même pas pendant une minute.
d|Trouvez en cinq minutes un objet de chaque couleur de l'arc-en-ciel.
t|Trinquez tous ensemble en vous regardant chacun dans les yeux. Si un regard manque, on recommence, trois essais au plus.
v|Coupez tous votre micro puis rallumez-le exactement en même temps.
v|Montrez tous à la caméra un objet de la même couleur, en moins d'une minute.`.split("\n"),
};
{
  const AIDE = "Ne dis pas le mot toi-même et ne demande pas de le répéter.", ouvert = "mtdv";
  const table = {};
  const mots = (cle, liste, pts) => liste.forEach((m, i) => {
    table[cle + i + "q"] = { genre: "mot", pts, lieux: ouvert, texte: `Fais dire « ${m} » à quelqu'un.`, aide: AIDE };
    table[cle + i + "c"] = { genre: "mot", pts: pts + 1, lieux: ouvert, texte: `Fais dire « ${m} » à {c}.`, aide: AIDE, cible: true };
  });
  mots("f", MISSIONS.faciles, 1); mots("d", MISSIONS.durs, 2);
  MISSIONS.autres.forEach((l, i) => { const [p, lieux, texte, aide = ""] = l.split("|"); table["a" + i] = { genre: "action", pts: +p, lieux, texte, aide, cible: /\{[cd]\}/.test(texte) }; });
  // Une étape d'histoire a 0 point ici : elle ne sort jamais seule, ses points viennent de sa place.
  MISSIONS.recits = MISSIONS.histoires.map((l, h) => { const [titre, ...etapes] = l.split("|"); etapes.forEach((texte, n) => { table[`h${h}.${n}`] = { genre: "histoire", pts: 0, lieux: "", texte, aide: "", cible: true }; }); return { titre, n: etapes.length }; });
  MISSIONS.ensemble = MISSIONS.communes.map(l => { const [lieux, texte] = l.split("|"); return { lieux, texte }; });
  MISSIONS.vite = MISSIONS.eclairs.map(l => { const [lieux, texte] = l.split("|"); return { lieux, texte }; });
  MISSIONS.table = table;
}
if (typeof module !== "undefined") module.exports = MISSIONS;
