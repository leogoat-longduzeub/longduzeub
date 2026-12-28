# Soirée

Un seul salon sert toute la soirée : l'hôte change de jeu, les téléphones et la TV suivent avec le même code.

- `Partie.changerJeu` (`commun/salon.js`) écrit le nom du jeu dans le salon. Chaque téléphone le voit et ouvre `../jeu/?code=…&suite=1`, qui entre sans rien demander.
- Le nom donné à `Salon.ouvrir` doit donc être celui du dossier. Tueur reste à part (`soiree: false` dans `jeux.js`), car sa partie dure des jours.
- Un jeu doit s'ouvrir tout seul avec `?code=` dans l'adresse.
- Le lien d'invitation passe par le menu (`?code=`), qui cherche le jeu en cours : `commun/rejoindre.js`.
- Un retardataire attend et entre à la partie suivante (`Salon.guetter`).
- Compte : le code de secours est une copie du compte rangée comme un groupe d'une seule personne. Le code du groupe marche aussi, en choisissant qui on est.
- iPhone en silencieux : `navigator.audioSession` dans `commun/sons.js`, sauf dans les jeux où un bruit trahirait quelqu'un. À essayer sur un vrai iPhone.

- Score de la soirée : 3 points la victoire, 1 la partie. Chaque téléphone écrit le sien dans sa fiche (`style._soir`), sans changer les règles Firebase. En comparant les fiches, `comparer` (`commun/salon.js`) note aussi les face-à-face et l'historique « Nos soirées ».
- `Passe.bilan()` suffit à un jeu : le score, « Jeu suivant » et l'image à partager s'ajoutent tout seuls (`commun/soiree.js`).
- Salle d'attente : « Je suis prêt », téléphone verrouillé, tirage au sort avec gages, suite de jeux préparée par l'hôte.

## Passe et profil

- Trois défis par semaine, les mêmes pour tous, calculés d'après le numéro de la semaine (`Passe.defis`). Une partie de plus de dix minutes rapporte davantage.
- Les dessins de profil (`Passe.DESSINS`) deviennent la photo du joueur : on les voit donc dans les 15 jeux et sur la TV sans rien ajouter.
- `Compte.couleur(joueur)` donne la même couleur partout. Le profil règle aussi le son d'arrivée, les textes plus gros et les animations.
- « Ça a planté » copie les vingt dernières erreurs du téléphone, sans pseudo ni code.
- À chaque mise à jour visible, changer `VERSION` et `NOUVEAUTES` dans `commun/profil.js`.

Voir [[Architecture]].
