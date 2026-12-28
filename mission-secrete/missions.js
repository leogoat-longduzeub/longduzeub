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
3|mtdv|Place « ça me rappelle mon stage chez les pompiers » et tiens l'histoire une minute.`.split("\n"),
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
  MISSIONS.table = table;
}
if (typeof module !== "undefined") module.exports = MISSIONS;
