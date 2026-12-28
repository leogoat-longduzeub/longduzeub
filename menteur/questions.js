// Les questions, rangées par thème. Une ligne : la question, puis « | », puis une idée de bluff (pour souffler au menteur, et réponse des bots).
const QUESTIONS = Object.fromEntries(Object.entries({
"La honte": `
Quelle est la pire chute que tu as faite en public ? | J'ai raté la dernière marche d'un escalator et j'ai entraîné un monsieur avec moi.
Quel message as-tu envoyé à la mauvaise personne ? | J'ai envoyé « il est insupportable » à la personne dont je parlais.
Quel est ton pire souvenir devant toute une classe ? | J'ai appelé la prof « maman », et elle a répondu « oui mon cœur ».
À quel moment as-tu ri alors qu'il ne fallait surtout pas ? | Pendant une minute de silence, parce que quelqu'un a éternué trois fois.
Quel vêtement as-tu porté à l'envers sans t'en rendre compte ? | Un pull, toute une journée, avec l'étiquette sous le menton.
Quelle est la pire photo de toi qui existe ? | Je dors la bouche ouverte dans un bus, et ma tante l'a fait encadrer.
Qui as-tu salué en croyant connaître la personne ? | J'ai fait la bise à un inconnu qui attendait juste son train.
Quel mot as-tu longtemps mal prononcé ? | Je disais « aréoport » jusqu'à ce qu'un pilote me corrige.
Qu'as-tu cassé chez quelqu'un sans le dire ? | Un vase, que j'ai recollé et remis face au mur.
Quelle porte as-tu ouverte alors qu'il ne fallait pas ? | Une cabine d'essayage. Il y avait mon ancien prof de sport dedans.
Quelle est la chose la plus gênante trouvée dans ta chambre ? | Une boîte avec toutes mes dents de lait, étiquetées par date.
Quel est ton pire moment dans un restaurant ? | J'ai renversé une carafe sur la table d'à côté, pendant une demande en mariage.`,
"Exploits et ratés": `
Qu'as-tu déjà gagné à un concours ou à un tirage au sort ? | Un an de pâtes. J'en mange encore.
Quel est le talent le plus inutile que tu as ? | Je peux réciter l'alphabet à l'envers en moins de cinq secondes.
Quel est le plat le plus raté que tu as cuisiné ? | Un gâteau au sel. J'ai confondu les deux paquets.
Quel sport as-tu abandonné le plus vite ? | L'escrime, au bout de vingt minutes, à cause du masque.
Quelle est la chose la plus lourde que tu as portée ? | Une machine à laver, sur trois étages, pour la mauvaise porte.
De quoi as-tu réussi à te sortir en racontant n'importe quoi ? | D'une amende, en parlant avec un faux accent.
Quel record penses-tu détenir dans ce groupe ? | Vingt-six heures sans dormir, pour finir une série.
Qu'as-tu réparé tout seul, contre toute attente ? | Un lave-vaisselle, avec une cuillère et un élastique.
Combien de temps as-tu tenu ton défi le plus dur ? | Neuf jours sans sucre, puis j'ai craqué dans une boulangerie.
Quel examen as-tu raté de façon spectaculaire ? | Le code, avec quatorze fautes, dont une sur le panneau stop.
Quelle est la plus longue distance que tu as faite à pied ? | Vingt-huit kilomètres, parce que j'avais raté le dernier bus.
Quel animal as-tu déjà attrapé à mains nues ? | Un canard, dans un parc, pour lui enlever un sac de la patte.`,
"Voyages": `
Quel est le pire endroit où tu as dormi ? | Dans une baignoire, avec une serviette comme couverture.
Quelle chose bizarre as-tu mangée en voyage ? | Un criquet grillé. Ça avait un goût de chips.
Où t'es-tu perdu le plus longtemps ? | Dans un parking souterrain, pendant une heure et demie.
Quel objet as-tu oublié dans un hôtel ou une location ? | Mon doudou, à quatorze ans. Ils l'ont renvoyé par la poste.
Quel transport as-tu raté de très peu ? | Un avion. Je voyais encore les gens monter dedans.
Quelle rencontre bizarre as-tu faite en vacances ? | Un homme qui promenait une chèvre en laisse sur la plage.
Quel est le trajet le plus long que tu as fait d'une traite ? | Dix-neuf heures de bus, à côté de quelqu'un qui chantait.
Quel souvenir ridicule as-tu rapporté d'un voyage ? | Une boule à neige d'une ville où il ne neige jamais.
Qu'as-tu fait croire à quelqu'un en voyage ? | Que j'étais champion national de ping-pong. J'ai dû jouer.
Quel est ton pire coup de soleil ? | Un seul pied, parce qu'il dépassait du parasol.
Où as-tu eu le plus peur loin de chez toi ? | Dans un téléphérique arrêté vingt minutes en plein vent.
Quelle langue as-tu essayé de parler, et pour dire quoi ? | L'espagnol. J'ai commandé « un homme » au lieu d'un jambon.`,
"École et travail": `
Quelle est ta punition la plus injuste ? | Une heure de colle pour un éternuement jugé « volontaire ».
Quelle excuse as-tu donnée pour un devoir ou un travail pas fait ? | Que mon voisin avait coupé Internet dans tout l'immeuble.
Quel surnom t'a-t-on donné à l'école ? | « Agrafe », et personne ne m'a jamais expliqué pourquoi.
Comment as-tu triché, ou essayé de tricher ? | J'avais écrit les réponses sur l'étiquette de ma bouteille d'eau.
Quel est le pire retard que tu as eu ? | Trois heures. Je m'étais trompé de jour et j'étais reparti.
Quelle bêtise n'a jamais été découverte ? | J'ai caché le poisson rouge de la classe pendant deux jours.
Quel prof ou chef t'a le plus marqué, et pourquoi ? | Un prof de maths qui faisait cours en chaussons.
Quel est le travail le plus bizarre qu'on t'a demandé ? | Compter des chaises. Il y en avait mille deux cents.
Quel métier voulais-tu faire à sept ans ? | Conducteur de chasse-neige, dans une ville sans neige.
Qu'as-tu volé ou « emprunté » à l'école ? | Le globe terrestre. Il est toujours chez mes parents.
Quel rôle as-tu joué dans un spectacle d'école ? | Un buisson. J'avais une seule réplique : « pchhh ».
Quelle note as-tu cachée à tes parents ? | Un 2 en musique, parce que je soufflais dans la flûte à l'envers.`,
"Enfance": `
Que croyais-tu dur comme fer quand tu étais petit ? | Que les feux rouges étaient tenus par quelqu'un dans une cave.
Quelle est la pire bêtise de ton enfance ? | J'ai coupé les cheveux du chien, puis ceux de ma cousine.
Quel était ton ami imaginaire, ou ta peluche la plus importante ? | Un ours nommé Gérard, qui avait sa place à table.
Qu'as-tu avalé alors que ça ne se mange pas ? | Un petit aimant. On m'a fait une radio, il avait un visage.
De quoi avais-tu une peur ridicule ? | Des statues. Je changeais de trottoir.
Quel est le cadeau le plus raté que tu as reçu ? | Un dictionnaire de latin, à huit ans.
Quelle collection as-tu faite ? | Des opercules de yaourt. J'en avais plus de quatre cents.
Pour quoi as-tu fait la plus grosse colère ? | Parce que ma biscotte était cassée en deux.
Quelle cicatrice as-tu, et d'où vient-elle ? | Au genou, d'une course contre un tracteur.
Où t'es-tu caché le plus longtemps ? | Dans un panier à linge, pendant que tout le quartier me cherchait.
Qu'as-tu enterré ou caché, et jamais retrouvé ? | Une boîte avec dix francs et une lettre à moi-même.
Quel dessin animé te faisait vraiment peur ? | Celui avec le petit train. Son sourire ne bougeait jamais.`,
"Famille": `
Quel est le secret le plus drôle de ta famille ? | La recette de ma grand-mère vient du dos d'un paquet.
Quel métier surprenant a fait quelqu'un de ta famille ? | Mon grand-oncle testait des toboggans.
Quel est le prénom que tu as failli porter ? | Anémone. Mon père s'est endormi avant de pouvoir insister.
Quelle est la dispute de famille la plus bête ? | Deux ans sans se parler à cause d'une partie de cartes.
Quelle tradition bizarre avez-vous à la maison ? | On met un couvert pour le chat à Noël.
Qu'est-ce que tes parents ne savent toujours pas ? | Que la voiture n'a pas été rayée par un inconnu.
Qui est la personne la plus célèbre de ta famille, même de loin ? | Un cousin qui a été figurant, de dos, dans une publicité.
Quel animal bizarre a vécu chez toi ? | Un escargot nommé Turbo. Il a vécu trois ans.
Quel est le pire repas de famille que tu as vécu ? | Le four a pris feu et on a mangé des céréales à douze.
Quel objet de famille te fait honte ? | Un tableau de nous tous, peint de mémoire par un voisin.
Quelle phrase ta famille répète-t-elle tout le temps ? | « Les lampes ne paient pas de loyer. »
Qu'as-tu fait accuser à un frère, une sœur ou un cousin ? | Le trou dans la porte. Il croit encore que c'est lui.`,
"Rencontres": `
Quelle personne connue as-tu croisée ? | Un présentateur météo, sous la pluie, sans parapluie.
Quelle est la conversation la plus étrange que tu as eue avec un inconnu ? | Une dame m'a demandé de choisir le prénom de son chat.
Comment as-tu rencontré ton meilleur ami ou ta meilleure amie ? | On s'est disputé la dernière part de pizza d'une fête.
Quel voisin t'a le plus marqué ? | Celui qui jouait de la trompette, mais seulement le mardi.
Pour qui t'a-t-on pris par erreur ? | Pour un vendeur. J'ai vendu une lampe avant de le dire.
Quel service bizarre as-tu rendu à quelqu'un ? | J'ai gardé la place d'un inconnu dans une file pendant une heure.
Quelle célébrité te ressemble, d'après les gens ? | Un joueur de curling. Personne ne le connaît, mais c'est troublant.
Qui as-tu fait semblant de ne pas voir ? | Mon dentiste, au supermarché, avec un paquet de bonbons.
Quel est le compliment le plus bizarre qu'on t'a fait ? | « Tu as une tête à avoir toujours un parapluie. »
À qui as-tu donné un faux nom ? | À un café. Depuis deux ans, là-bas, je m'appelle Octave.
Quelle est la personne la plus âgée que tu as connue ? | Une voisine de cent quatre ans qui trichait aux dominos.
Quel inconnu t'a sauvé la mise ? | Un livreur, qui m'a prêté ses chaussures avant un entretien.`,
"Manies et secrets": `
Quelle manie as-tu quand tu es seul ? | Je commente ce que je cuisine comme à la télé.
Quel mélange bizarre aimes-tu manger ? | Du fromage avec de la confiture de fraise et du poivre.
À quoi es-tu superstitieux, même un peu ? | Je ne pose jamais mes clés sur une table à manger.
Quel objet inutile refuses-tu de jeter ? | Une télécommande dont la télé n'existe plus depuis dix ans.
Quelle chanson as-tu honte d'aimer ? | Un générique de dessin animé. Je connais aussi la deuxième voix.
Quel est ton rituel le plus étrange avant de dormir ? | Je vérifie trois fois un réveil que je n'ai pas mis.
Quel mensonge as-tu tenu le plus longtemps ? | Que j'étais allergique aux poireaux. Onze ans.
Que fais-tu quand personne ne regarde ? | Je monte les escaliers à quatre pattes.
Quelle est ta dernière recherche un peu honteuse sur Internet ? | « Est-ce qu'une chaise peut périmer ? »
Quel film connais-tu presque par cœur ? | Un vieux film de chien qui joue au basket.
Quel est le rêve le plus bizarre dont tu te souviens ? | J'épousais un rond-point, et mes parents étaient très fiers.
Quelle chose toute simple ne sais-tu pas faire ? | Siffler. Je fais semblant depuis l'école.`,
"Amour": `
Quel est ton pire premier rendez-vous ? | J'ai parlé vingt minutes à la mauvaise personne.
Qu'as-tu fait de plus ridicule pour plaire à quelqu'un ? | J'ai prétendu adorer l'escalade. J'ai le vertige à un mètre.
Quel a été ton premier coup de cœur ? | La caissière de la piscine, parce qu'elle disait « bonne nage ».
Quel cadeau raté as-tu offert à quelqu'un qui te plaisait ? | Un porte-clés avec la mauvaise initiale.
Comment t'es-tu fait repousser de la pire façon ? | On m'a répondu « merci », puis « bon courage ».
Quel mot doux ou surnom ridicule as-tu donné ou reçu ? | « Ma petite tartine ». Devant tout le monde.
Quel est ton plus vieux souvenir de baiser ? | Au centre aéré. On a cogné nos dents, il y a eu une infirmière.
Qu'est-ce qui t'a fait fuir chez quelqu'un ? | La personne tapait dans ses mains pour appeler le serveur.
Quelle déclaration as-tu écrite sans jamais l'envoyer ? | Une lettre de quatre pages. Elle est dans un livre de cuisine.
Combien de temps a duré ton histoire la plus courte ? | Une récréation. On a rompu avant la sonnerie.`,
"Argent et objets": `
Quel est l'achat le plus bête que tu as fait ? | Une machine à barbe à papa. Elle a servi une fois.
Quelle est la plus grosse somme que tu as trouvée par terre ? | Un billet de cinquante, collé sous un banc.
Qu'as-tu perdu de plus précieux ? | Une montre de famille, dans un lac, en faisant coucou.
Quel est l'objet le plus vieux que tu possèdes ? | Une pièce romaine, achetée deux euros à un enfant.
Quel objet as-tu cassé juste après l'avoir acheté ? | Un téléphone. Il est tombé dans l'escalier du magasin.
Qu'as-tu vendu de plus surprenant ? | Un sac de coquillages. L'acheteur voulait les mêmes chaque mois.
Pour combien ferais-tu quelque chose que tu détestes, et l'as-tu déjà fait ? | Pour dix euros, j'ai gardé une perruque verte trois jours.
Quel est le pari le plus bête que tu as perdu ? | J'ai dû appeler tout le monde « capitaine » pendant une semaine.
Quel objet as-tu toujours dans ton sac ou dans tes poches ? | Un petit tournevis. Il a servi deux fois en six ans.
Quelle arnaque t'a eu ? | J'ai acheté un câble pour « accélérer le Wi-Fi ».
Quel objet emprunté n'as-tu jamais rendu ? | Un parapluie, au médecin. J'ai changé de médecin.
Quel cadeau as-tu redonné à quelqu'un d'autre ? | Une bougie. Elle m'est revenue deux ans plus tard.`,
"Soirées et amis": `
Quelle est la pire soirée de ta vie ? | On m'avait donné la mauvaise date. J'ai fêté les 60 ans d'un inconnu.
Quel est le plus gros fou rire dont tu te souviens ? | Un ami a poursuivi son chapeau pendant toute une rue.
Quelle excuse as-tu inventée pour partir plus tôt ? | Que mon poisson ne supportait pas la solitude.
Quel gage as-tu vraiment fait ? | Chanter l'hymne national à la fenêtre, en pyjama.
Quelle est la chose la plus folle faite avec quelqu'un d'ici ? | On a poussé une voiture en panne, et ce n'était pas la bonne.
Quelle blague est allée trop loin ? | On a fait croire à un ami qu'il avait gagné un âne.
Quel secret d'un ami as-tu laissé échapper ? | Une fête surprise, en demandant à la personne quoi apporter.
Quel est le message le plus tardif que tu regrettes ? | « Tu dors ? », à mon patron, à quatre heures du matin.
Quel déguisement as-tu porté de plus ridicule ? | Un radiateur. Je ne pouvais pas m'asseoir.
Où t'es-tu endormi alors qu'il ne fallait pas ? | Debout, contre un mur, pendant un concert.
Quel est ton plus grand moment de panique ? | J'ai cru avoir perdu mon téléphone, en téléphonant avec.
Qu'as-tu fait croire à tout un groupe ? | Que les pingouins avaient des genoux. En fait, c'est vrai.`,
}).map(([theme, lignes]) => [theme, lignes.trim().split("\n")]));
