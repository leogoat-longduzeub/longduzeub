# Scènes d'accueil

Demande du 2026-12-28 : au clic sur un jeu, son objet joue une petite scène de jouet, puis **arrêt sur image en pleine action**. Technique : [[Objets 3D]].

| Jeu | Scène demandée | État |
|---|---|---|
| Tanks | cible qui bouge, tir, tremblement, trappe dorée et vapeur, obus et fumée, ralenti | fait |
| Undercover | les lunettes baissent, ombre d'un personnage malicieux, on ne voit que les yeux, clin d'œil | fait |
| Chasse photo | l'appareil prend une photo : clic, flash | fait |
| Braquage | le coffre s'entrouvre sur des pièces d'or | fait |
| Loup-garou | ouvre la gueule, grandes dents pointues caricaturales, yeux acérés avec une fente, prêt à mordre | fait |
| Mission secrète | la lettre s'ouvre, contenu illisible dans une lumière | fait |
| Tueur | la dague tombe du ciel et se plante dans le sol | fait |
| Rafale | l'éclair frétille, mini-éclairs bleus | fait |
| Le plus proche gagne | la cible recule, 3 fléchettes : une loin, une plus près, une au centre sur l'or, avec un « ting » | fait |
| Qui de nous | le pion en or a l'air coupable, les autres se penchent pour l'observer ; l'or passe en cachette sur un de ceux qui cherchaient ; les deux autres sursautent ; ralenti comme le tank | fait |
| Dessin | le crayon dessine deux gros cercles fermés avec un simple point décentré vers le bas dans chacun, sans sourire | fait |
| Petit bac | la vue recule ; les cubes roulent sur le côté, face par face ; A et B servent, C s'en va ; d'autres arrivent et écrivent LONG DU ZEUB, comme le nom de l'appli | en ligne |
| Course | coup de volant à gauche, à droite, pneus qui crissent, puis gros choc : le volant part en arrière (vers le joueur) | en ligne |
| Fugitif | la planque : une lumière cherche, l'épingle se cache dans le sol, ressort regarder, et la lumière revient sur elle ; gyrophares rouge et bleu en haut, sirène | en ligne |
| Bon ordre | les anneaux sautent, retombent dans le désordre, puis se rangent du plus grand au plus petit | en ligne |

**Sur iPhone** (signalé le 2026-12-28 : « elle marche pas sur téléphone ») : une vidéo n'est pas chargée avant `play()`, donc ne jamais attendre `loadeddata` pour la lancer. En économie d'énergie, elle part au premier toucher. Avec « Réduire les animations », seule la photo s'affiche. Correction testée en imitant l'iPhone, pas encore confirmée sur un vrai.

**Sons** : `pneus.mp3` et `choc.mp3` sont faits par `source/sons/accident.py`. Un bruit de scène doit être dans la liste `BRUITS` de `commun/sons.js`, au début : sinon il se charge trop tard et reste muet la première fois.

**Netteté** (demandé le 2026-12-28 : flou, surtout sur ordinateur) : la première et la dernière image de chaque scène sont refaites pour l'ordinateur à la qualité de la photo du jeu, pas en 4K. Le téléphone reste comme il est : l'utilisateur le trouve bien. `source/objets-3d/nettes.sh` puis `nettes.py`, et `net: true` dans `film` du jeu. Le mouvement reste en plus petite qualité.

**Fugitif** (choisi le 2026-12-28) : la planque. Une lumière cherche, l'épingle s'enfonce dans le sol, ressort pour regarder, et la lumière revient d'un coup sur elle. **Le bon ordre** : les anneaux sautent, retombent dans le désordre, puis se rangent du plus grand au plus petit ; arrêt quand la boule se pose.

**Haute résolution : plus tard, sur le PC de l'utilisateur** (décidé le 2026-12-28 ; il a une RTX 3070 Ti). À faire là-bas : les images nettes (`nettes.sh`) et, si possible, tout le mouvement en net. Si le PC ne suffit pas, le faire dans le cloud. En attendant, les scènes sortent en qualité normale.

**Nouveau style laque et or** (2026-12-28) : les photos des jeux ont changé de matière et de lumière. `scenes.py` et `tank_tire.py` passent maintenant par `styles.py` et donnent ce style. Essayé en petit : 14 scènes sur 15 tombent juste. Le loup est à refaire, sa tête a une autre forme et la gueule de la scène est faite pour l'ancienne. Tous les films sont à recalculer, avec un nouveau nom (`NOM-laque`). Avec les styles verre ou marbre, pas de scène : la photo seule.
