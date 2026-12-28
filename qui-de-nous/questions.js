// Les questions, rangées par thème. Une ligne par question, sans le début « Qui de nous ».
const QUESTIONS = Object.fromEntries(Object.entries({
"Caractère": `
râle le plus pour rien
ne sait jamais dire non
a toujours raison, même quand il a tort
met le plus de temps à répondre à une question simple
ferait la pire tête en recevant un cadeau raté
fait semblant de comprendre alors qu'il a décroché
boude le plus longtemps
change d'avis toutes les cinq minutes
dit « j'arrive » alors qu'il est encore dans son lit
raconte toujours la même histoire
rigole le plus à ses propres blagues
exagère le plus quand il raconte un truc
est le plus mauvais perdant
s'excuse même quand ce n'est pas sa faute
se vexe le plus vite
coupe tout le temps la parole
stresse pour des choses qui n'arriveront jamais
est le plus têtu
garderait le mieux un secret
balancerait un secret en moins d'une heure
donne les meilleurs conseils sans jamais les suivre
fait le plus de promesses qu'il oublie
ment le mieux sans sourire
est incapable de cacher ce qu'il pense
parle le plus fort au téléphone
se croit discret alors que tout le monde l'entend
pleure devant les dessins animés
arrive toujours avec une excuse incroyable
est le plus curieux de la vie des autres
trouverait le moyen de se disputer avec un GPS
a le rire le plus reconnaissable
s'ennuie le plus vite
oublie les prénoms dix secondes après les avoir entendus
est le plus superstitieux
se plaint d'avoir froid en plein été
ferait un discours émouvant et finirait en larmes
fait le plus confiance à n'importe qui
réfléchit le moins avant de parler
a le plus changé depuis qu'on se connaît
est secrètement le plus gentil`,
"Survie": `
survivrait le moins longtemps sur une île déserte
mourrait en premier dans un film d'horreur
mangerait les provisions de tout le monde dès le premier soir
prendrait la tête du groupe pendant une invasion de zombies
se ferait mordre par un zombie et ne dirait rien
descendrait à la cave pour voir d'où vient le bruit
se perdrait en forêt à cent mètres du parking
essaierait de devenir ami avec un ours
abandonnerait les autres pour sauver sa peau
reviendrait en arrière pour sauver un inconnu
mangerait un insecte sans hésiter
fabriquerait un radeau qui coule en dix secondes
arriverait à faire du feu sans briquet
mettrait le feu à la tente
paniquerait le plus dans un ascenseur bloqué
s'endormirait pendant son tour de garde
s'évaderait de prison le plus facilement
deviendrait le chef de la prison en une semaine
tiendrait le moins longtemps sans téléphone
appellerait sa mère pendant l'apocalypse
gagnerait un combat contre une oie
perdrait un combat contre une oie
sauterait en parachute sans même vérifier le sac
crierait le plus fort devant une araignée
garderait son calme dans un avion qui tremble
suivrait un inconnu qui promet un trésor
tomberait dans un piège évident
négocierait avec des extraterrestres
se ferait enlever par des extraterrestres et serait rendu dès le lendemain
finirait roi de l'île déserte
mangerait une baie inconnue « pour goûter »
serait encore vivant après un an seul dans la nature
trahirait le groupe contre une pizza
construirait la meilleure cabane
emporterait les objets les plus inutiles pour survivre
parlerait à un ballon au bout de deux jours
se cacherait le mieux pendant une semaine
courrait le plus vite devant un taureau
se blesserait en ouvrant une boîte de conserve
survivrait à tout sans comprendre comment`,
"Soirée": `
s'endort en premier en soirée
part sans dire au revoir
met la pire musique dès qu'il touche à l'enceinte
danse le mieux quand personne ne regarde
danse le plus mal, mais avec le plus de confiance
propose toujours une dernière partie à trois heures du matin
finit dans la cuisine à parler de la vie
devient l'ami de tous les inconnus de la soirée
casse un verre à chaque fois
mange tout l'apéro avant l'arrivée des autres
annule cinq minutes avant
arrive avec deux heures de retard sans s'excuser
reste pour aider à ranger
disparaît au moment de ranger
prend le micro du karaoké et ne le rend plus
chante le plus faux
invite des gens sans prévenir
organiserait la meilleure soirée
oublierait qu'il organise la soirée
se ferait refuser à l'entrée d'une boîte
porterait le déguisement le plus ridicule
raconterait un secret sans s'en rendre compte
ferait durer un jeu de société pendant six heures
triche aux jeux de société
lit les règles et énerve tout le monde
perdrait ses clés, son téléphone et ses chaussures le même soir
ferait un discours que personne n'a demandé
finirait la soirée sur une photo compromettante
commande à manger et ne partage pas
prend trois cents photos et n'en envoie aucune
dit « je rentre tôt » et part en dernier
ramènerait un objet volé à la soirée sans savoir pourquoi
se ferait un nouveau meilleur ami dans la file des toilettes
gagnerait un concours de blagues nulles
ferait peur au voisin venu se plaindre
convaincrait le voisin de rester à la fête
arriverait un jour trop tôt
oublierait le cadeau d'anniversaire
survivrait à trois soirées de suite
mettrait une semaine à s'en remettre`,
"Argent": `
serait ruiné un mois après avoir gagné au loto
deviendra millionnaire
oublie toujours de rembourser
se souvient des deux euros qu'on lui doit depuis trois ans
achèterait un truc inutile parce qu'il est en promo
vendrait ses amis pour mille euros
négocierait le prix d'une baguette
paierait la tournée sans regarder l'addition
va aux toilettes quand l'addition arrive
donnerait tout son argent à un animal malheureux
se ferait avoir par une arnaque sur internet
lancerait une entreprise complètement absurde qui marche
cacherait qu'il a gagné au loto
mettrait tout son argent dans une idée géniale à trois heures du matin
garde les tickets de caisse
possède le plus d'abonnements qu'il n'utilise pas
porterait un vêtement avec l'étiquette pour le rendre après
achèterait un château sans chauffage
serait le pire patron
serait le meilleur patron
travaillerait encore même en étant milliardaire
arrêterait tout pour ouvrir un bar sur une plage
revend ses cadeaux de Noël
dépense le plus en nourriture
ferait un braquage parfait
ferait tout rater pendant un braquage
laisserait sa carte d'identité sur le lieu du crime
parlerait en premier pendant un interrogatoire
retrouve toujours de l'argent dans ses poches
rendrait un portefeuille plein sans rien prendre
donnerait son code de carte à un inconnu sympathique
collectionnerait des objets très chers et très moches
finirait à la rue à cause d'un pari idiot
gagnerait au poker sans connaître les règles
prend toujours le plat le plus cher quand on partage
ferait dix kilomètres pour économiser un euro
serait payé pour ne rien faire
achèterait une île et n'inviterait personne
dit « je fais attention » avec trois colis en route
ferait la meilleure publicité pour un produit nul`,
"Amour": `
tombe amoureux le plus vite
se marierait en premier
oublierait la date de son mariage
dirait « moi aussi » à quelqu'un qui n'a rien dit
envoie des messages beaucoup trop longs
met trois jours à répondre à son crush
donne des conseils d'amour alors qu'il est célibataire
se marierait à Las Vegas sur un coup de tête
pleurerait le plus au mariage d'un ami
ferait la demande en mariage la plus gênante
ferait la demande en mariage la plus réussie
appellerait quelqu'un par le mauvais prénom
regarderait le profil de son ex sans faire exprès d'aimer une photo
aimerait par erreur une photo vieille de cinq ans
retournerait avec son ex pour la quatrième fois
présenterait quelqu'un à sa famille au bout de trois jours
cacherait son couple à tout le groupe pendant un an
serait le plus jaloux
serait le plus romantique
a zéro talent pour draguer
drague sans s'en rendre compte
ne remarque jamais quand on le drague
partirait en plein rendez-vous par la fenêtre
emmènerait son rendez-vous manger un kebab
parlerait de lui pendant tout le rendez-vous
finirait seul avec douze chats
écrirait une chanson d'amour vraiment nulle
participerait à une émission de rencontres
gagnerait une émission de rencontres
se ferait larguer par message
larguerait quelqu'un avec un émoji
tomberait amoureux en vacances et déménagerait
ferait le meilleur parent
oublierait son enfant au supermarché
aurait le plus d'enfants
donnerait le prénom le plus bizarre à son enfant
serait le meilleur témoin de mariage
perdrait les alliances le jour du mariage
raconterait le pire dossier pendant le discours de mariage
serait encore ami avec tous ses ex`,
"Téléphone et internet": `
passe le plus de temps sur son téléphone
a l'écran de téléphone le plus cassé
est toujours à deux pour cent de batterie
laisse les messages en « vu »
envoie des messages vocaux de six minutes
écrit « mdr » sans même sourire
envoie un message au mauvais groupe
aurait le plus honte si on lisait son historique
a le plus de photos ratées dans son téléphone
met trente filtres sur une photo de pizza
deviendrait célèbre avec une vidéo gênante
deviendrait un vrai influenceur
ferait des vidéos regardées seulement par sa mère
se ferait bannir d'un réseau social
se dispute avec des inconnus dans les commentaires
garde dix mille mails non lus
a le même mot de passe partout
regarde la fin d'une série sans les autres
raconte la fin du film
s'endort devant toutes les séries
regarde des vidéos jusqu'à quatre heures du matin
croit toutes les fausses infos
cherche ses symptômes sur internet et se croit mourant
demande tout à une intelligence artificielle
crie le plus fort sur ses jeux vidéo
accuse la manette quand il perd
passerait une nuit entière à finir un jeu
cache son écran quand on passe derrière lui
envoie les meilleurs mèmes
envoie des mèmes que tout le monde a vus il y a deux ans
appelle au lieu d'envoyer un message
ne décroche jamais
filme un concert entier sans jamais le regarder
met « j'aime » à ses propres photos
aurait le pseudo le plus gênant
tiendrait un mois sans réseaux sociaux
s'enregistrerait en train de parler tout seul
finirait en mème malgré lui
chercherait son téléphone en l'ayant dans la main
met son réveil dix fois et ne se lève pas`,
"Vie de tous les jours": `
mange le plus vite
mange n'importe quoi, même périmé
brûlerait des pâtes
cuisine le mieux
met le plus de temps sous la douche
met le plus de temps à se préparer
porte trois jours de suite le même tee-shirt
a la chambre la plus en bazar
dort le plus
dort le moins et s'en vante
parle en dormant
ronfle le plus fort
prend toutes les frites des autres
dit « je n'ai pas faim » puis mange dans ton assiette
met de la sauce sur absolument tout
oublie son sac partout
se trompe toujours de sens dans la rue
perdrait un combat contre un meuble en kit
tomberait dans l'escalier devant tout le monde
marche dans une flaque même quand il fait beau
a la pire conduite
garerait sa voiture et ne la retrouverait jamais
chante le plus fort sous la douche
fait une liste de choses à faire et ne fait rien
commence un sport tous les ans en janvier
ferait un marathon sans s'entraîner
serait essoufflé en montant deux étages
ferait mourir un cactus
aurait un animal vraiment bizarre
parle aux animaux comme à des humains
laisse un fond de lait dans la bouteille
finit le paquet et le remet vide dans le placard
arriverait en pyjama à un rendez-vous important
se réveille de la pire humeur
fait le plus de bruit le matin
rangerait la maison pour éviter de travailler
serait le meilleur colocataire
serait le pire colocataire
perd toujours une chaussette
éternue le plus fort`,
"École et travail": `
rend tout au dernier moment
copiait sur le voisin
prêterait ses devoirs à toute la classe
s'est fait le plus souvent sortir de cours
était le chouchou du prof
ferait le pire prof
ferait le prof préféré de l'école
s'endormirait en pleine réunion
enverrait un message sur son patron à son patron
démissionnerait dès le premier jour
serait employé du mois sans rien faire
ferait croire qu'il travaille pendant toute une journée
inventerait la moitié de son CV
aurait un métier que personne ne comprend
finirait président de la République
serait le pire président de la République
ferait un excellent espion
serait démasqué en trois minutes comme espion
ferait le meilleur avocat
ferait peur aux patients en étant médecin
changera dix fois de métier
deviendra une star de cinéma
gagnerait une médaille olympique dans un sport inventé
écrirait un livre et ne le finirait jamais
arrive en retard en habitant juste à côté
prend la parole sans avoir préparé
fait tout le travail dans un groupe
ne fait rien dans un groupe mais présente le mieux
corrigerait une faute sur une pancarte
fait le plus de fautes d'orthographe
se tromperait de salle et resterait par politesse
rirait pendant un moment très sérieux
serait le meilleur en culture générale
donnerait une réponse fausse avec le plus d'assurance
gagnerait un jeu télévisé
serait éliminé à la première question d'un jeu télévisé
appellerait son prof « maman »
aurait un musée à son nom
serait dans les livres d'histoire pour une bêtise
inventerait un truc génial par accident`,
"Voyages": `
raterait son avion
oublierait son passeport
prépare sa valise dix minutes avant de partir
prend quatre valises pour un week-end
fait le programme heure par heure
se perdrait dans l'aéroport
tomberait malade le premier jour des vacances
prendrait un coup de soleil en Norvège
parlerait français plus fort en espérant être compris
apprendrait la langue du pays en deux semaines
commanderait un plat sans savoir ce que c'est
mangerait dans un fast-food à l'autre bout du monde
s'installerait à l'étranger sans prévenir
partirait en tour du monde demain matin
serait le pire compagnon de voyage
serait le meilleur compagnon de voyage
demande « c'est encore loin ? » toutes les dix minutes
s'endort dès que la voiture démarre
choisit la musique et ne laisse plus personne y toucher
aurait un problème à la douane
se ferait voler son sac par un singe
nourrirait un animal dangereux pour une photo
tomberait à l'eau pendant une visite en bateau
achèterait tous les souvenirs moches
dormirait à l'aéroport pour économiser un hôtel
réserverait un hôtel dans la mauvaise ville
ferait du camping une seule fois dans sa vie
n'oserait jamais monter dans le grand huit
referait le grand huit dix fois de suite
prendrait la mauvaise sortie et accuserait le GPS
deviendrait ami avec le chauffeur de taxi
refuserait de demander son chemin
passerait les vacances à dormir
regretterait la maison au bout de deux jours
irait vivre sur Mars
serait refusé par la Nasa après cinq minutes
adopterait un chien errant pendant le voyage
finirait dans une secte sans s'en rendre compte
rentrerait avec un accent
raconterait son voyage pendant six mois`,
"Absurde": `
serait un pigeon dans une autre vie
serait le chef des pigeons
ferait le meilleur méchant de film
aurait le super-pouvoir le plus inutile
utiliserait l'invisibilité pour faire des bêtises
serait un fantôme vraiment pas effrayant
hanterait les autres juste pour les embêter
se battrait avec un distributeur automatique
s'excuserait auprès d'une porte
perdrait une course contre une tortue
adopterait un crocodile
épouserait un personnage de dessin animé
ferait la grève de la faim pendant dix minutes
serait élu roi par erreur et garderait la couronne
aurait une statue ridicule sur une place
serait remplacé par un robot sans que personne ne le remarque
est peut-être déjà un robot
a sûrement un sosie très méchant
raconterait n'importe quoi à son double venu du futur
changerait le passé pour une histoire de nourriture
serait refusé au paradis pour un détail
négocierait avec le diable et gagnerait
serait le plus drôle en version bébé
ferait le meilleur personnage de jeu vidéo
serait le boss final
serait le boss le plus facile à battre
trouverait une lampe magique et gâcherait ses trois vœux
ferait un vœu qui rend tout le monde furieux
mangerait un gâteau trouvé par terre dans un château hanté
gagnerait un concours de regard contre un hibou
tomberait dans un trou en regardant le ciel
lancerait une nouvelle religion autour du fromage
serait arrêté pour un truc complètement ridicule
apprendrait à parler à une chèvre
ferait un vieux très grincheux
ferait un vieux super cool
arriverait à se coincer la tête dans une barrière
aurait besoin d'un mode d'emploi pour vivre
porterait plainte contre la pluie
ferait peur à un vampire`,
"Trash": `
vomirait dans le sac de quelqu'un d'autre
ferait pipi dans la piscine sans aucune honte
ne se lave pas les mains en sortant des toilettes
porterait le même caleçon trois jours de suite
lâche un pet et accuse le chien
lâche un pet dans l'ascenseur juste avant d'en sortir
boucherait les toilettes chez les parents de quelqu'un et partirait sans rien dire
se cure le nez en pensant que personne ne le voit
a déjà mangé ses crottes de nez passé dix ans
pue le plus des pieds
a la pire haleine au réveil
passerait une semaine entière sans se doucher
utiliserait la brosse à dents de quelqu'un d'autre sans le dire
sentirait ses chaussettes pour savoir si elles sont encore mettables
laisse des poils partout dans la douche
rote le plus fort à table
ferait pipi dans une bouteille pendant un trajet
ferait caca dans la nature sans hésiter une seconde
aurait un accident de ventre au pire moment
raconte ses passages aux toilettes en détail
garde des assiettes moisies dans sa chambre
mangerait un truc tombé par terre dans le métro
lécherait une barre du métro pour vingt euros
boirait l'eau d'une chaussure pour cinquante euros
se raserait la tête pour cent euros
se ferait tatouer le visage après un pari
se ferait tatouer le prénom de son ex
finirait la soirée la tête dans les toilettes
se réveillerait dans un jardin inconnu en slip
rentrerait de soirée avec une seule chaussure et aucun souvenir
appellerait son ex à quatre heures du matin
embrasserait quelqu'un et oublierait son prénom
embrasserait l'ex d'un ami
embrasserait quelqu'un de cette pièce pour cent euros
a embrassé la personne la plus louche
courrait tout nu dans la rue pour mille euros
irait sur une plage naturiste sans le moindre stress
finirait au poste de police en pyjama
finirait en garde à vue pour une raison ridicule
insulterait un policier sans s'en rendre compte
se battrait pour une place de parking
se prendrait une claque totalement méritée
insulte le plus au volant
aurait l'historique internet le plus honteux
enverrait une photo gênante au groupe de la famille
se ferait surprendre tout nu par le voisin
rirait à un enterrement
tomberait dans la tombe pendant un enterrement
renverserait les cendres de la grand-mère
serait enterré avec son téléphone
a le plus gros melon
est le plus gros crevard
a le plus de culot sans aucun talent
sent la défaite rien qu'en entrant dans une pièce
a le plus besoin d'une thérapie
ferait fuir son propre psy
craquerait en premier et claquerait la porte du groupe
serait le plus insupportable après trois jours enfermés ensemble
mériterait une amende pour ses goûts musicaux
s'habille comme s'il avait perdu un pari`,
"Coups bas": `
trahirait le groupe pour cinquante euros
planterait ses amis pour un rendez-vous
parle le plus dans le dos des autres
a déjà mal parlé de quelqu'un ici cette semaine
sourit aux gens qu'il déteste
a un groupe secret sans l'un de nous
ferait une capture d'écran de tes confidences
balancerait tout le monde à la police pour s'en sortir
laisserait un ami payer l'amende à sa place
volerait le crush d'un ami
sortirait avec le frère ou la sœur d'un ami
sortirait avec quelqu'un seulement pour son argent
tromperait quelqu'un et se ferait griller en deux heures
fouillerait le téléphone de l'autre
espionne son ex avec un faux compte
larguerait quelqu'un le jour de son anniversaire
larguerait quelqu'un juste avant Noël pour économiser un cadeau
ferait semblant d'être malade pour éviter un ami
ferait semblant de ne pas te voir dans la rue
oublierait un ami sur une aire d'autoroute
ment le plus sur son âge, son salaire ou ses exploits
a le plus gros secret que personne ici ne connaît
cache un truc au groupe en ce moment même
craquerait en premier au détecteur de mensonges
a menti pendant cette partie
voterait contre son meilleur ami sans réfléchir
revendrait le cadeau que tu viens de lui faire
dirait « il est super » devant un cadeau et le jetterait ensuite
mangerait ton repas dans le frigo et accuserait un autre
casserait ton téléphone et te laisserait le découvrir
rayerait une voiture et partirait en courant
volerait dans un hôtel tout ce qui n'est pas vissé
volerait le pourboire sur la table
ferait payer l'essence à ses amis au centime près
doit de l'argent à tout le monde
se servirait de sa grand-mère comme excuse
inventerait la mort d'un proche pour éviter le travail
sécherait un enterrement pour une soirée
draguerait à un enterrement
draguerait le témoin à son propre mariage
s'enfuirait le jour de son mariage
épouserait quelqu'un pour l'héritage
divorcerait au bout d'une semaine
coucherait son meilleur ami par terre et garderait tout le lit
lirait ton journal intime à voix haute
raconterait ton pire souvenir à tes beaux-parents
ruinerait une amitié pour une partie de cartes
pousserait quelqu'un pour monter dans le dernier canot de sauvetage
mangerait les autres en premier après un crash d'avion
serait mangé en premier après un crash d'avion
ferait le meilleur tueur en série de film
aurait un corps caché dans son jardin
aiderait à cacher un corps sans poser de question
demanderait d'abord combien ça paie
deviendrait dictateur en moins d'un mois
serait détesté dans une émission de téléréalité
ferait pleurer un enfant par accident
dirait à un enfant que le père Noël n'existe pas
souffle sur les bougies des autres
serait le premier exclu si on devait virer quelqu'un du groupe`,
"Osé 18+": `
a la vie sexuelle la plus mouvementée
a la vie sexuelle la plus calme en ce moment
en parle le plus et en fait le moins
a le plus grand nombre de conquêtes
ment sur son nombre de conquêtes
coucherait le premier soir sans se poser de question
attendrait trois mois avant de passer la nuit ensemble
aurait le plus de mal à tenir un mois d'abstinence
tiendrait un an d'abstinence sans s'en rendre compte
fait le plus de bruit au lit
s'endort juste après
s'endormirait pendant
rirait au pire moment au lit
appellerait quelqu'un par le mauvais prénom au lit
regarderait son téléphone pendant l'amour
demanderait une note après l'amour
se donnerait dix sur dix à lui-même
garde ses chaussettes au lit
mettrait la pire playlist pour une nuit torride
se bloquerait le dos dans une position trop ambitieuse
casserait le lit
se ferait surprendre par ses parents en pleine action
se ferait surprendre par son colocataire et continuerait la conversation
réveillerait tout l'immeuble
le ferait dans une voiture sur un parking
le ferait dans les toilettes d'un avion
le ferait dans une cabine d'essayage
le ferait sur une plage et le regretterait à cause du sable
le ferait chez ses beaux-parents
le ferait au bureau après la fermeture
a le fantasme le plus bizarre
cache un fantasme qui choquerait tout le groupe
avouerait son fantasme après deux verres
a l'historique de navigation le plus chaud
paierait un abonnement coquin et le nierait
ouvrirait un compte de photos coquines pour payer son loyer
gagnerait une fortune en vendant des photos de ses pieds
enverrait une photo coquine à la mauvaise personne
enverrait un message très chaud au groupe de la famille
garde encore les messages chauds de son ex
recoucherait avec son ex ce soir
a un tiroir secret dans sa chambre
oublierait un jouet coquin dans sa valise à la douane
offrirait un jouet coquin à Noël devant tout le monde
porterait la tenue la plus osée pour un rendez-vous
achèterait un costume sexy et n'arriverait pas à l'enlever
ferait le strip-tease le plus réussi
tomberait pendant son strip-tease
gagnerait au poker déshabilleur
perdrait exprès au poker déshabilleur
irait en club libertin par curiosité
finirait au bar du club libertin à parler de ses vacances
accepterait un plan à trois
gâcherait un plan à trois en parlant trop
a déjà fantasmé sur quelqu'un de cette pièce
embrasse le mieux
embrasse comme une machine à laver
laisse les suçons les plus voyants
arriverait au travail avec les vêtements de la veille
donnerait les meilleurs conseils au lit`,
}).map(([theme, texte]) => [theme, texte.trim().split("\n")]));
