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

## L'album de la soirée
- `commun/album.js`, chargé par `Salon.album()`. Bouton dans la salle d'attente et à la fin d'une partie ; « Voir l'album » sous « Nos soirées » pour les anciennes.
- Une photo passe par l'hôte (action `album`), qui la pose dans un canal `album-<id>`. Aucun jeu ne voit ces actions ni ces canaux. Ils s'effacent au changement de jeu ; chaque téléphone garde sa copie (IndexedDB, les 20 dernières soirées). Pas de règle Firebase changée.
- Entrent tout seuls : gages tirés au sort, gagnantes de Chasse photo, dessins de Dessin en direct, séries de victoires. Un jeu ajoute un moment fort avec `Salon.moment?.("…")`, sur chaque téléphone.
- Un téléphone arrivé tard reçoit ce qui lui manque en ouvrant l'album. Retirer sa photo l'enlève partout, retirer celle d'un autre seulement chez soi.
- Envoi : des images de 1080 × 1350 (couverture, quatre photos par page, gages et moments), par le partage du téléphone.

## Passe et profil

- Trois défis par semaine, les mêmes pour tous, calculés d'après le numéro de la semaine (`Passe.defis`). Une partie de plus de dix minutes rapporte davantage.
- Les dessins de profil (`Passe.DESSINS`) deviennent la photo du joueur : on les voit donc dans les 15 jeux et sur la TV sans rien ajouter.
- `Compte.couleur(joueur)` donne la même couleur partout. Le profil règle aussi le son d'arrivée, les textes plus gros et les animations.
- « Ça a planté » copie les vingt dernières erreurs du téléphone, sans pseudo ni code.
- À chaque mise à jour visible, changer `VERSION` et `NOUVEAUTES` dans `commun/profil.js`.

Voir [[Architecture]].

## Ce que chacun apporte
- `Salon.ouvrir({ memoire })` : dans la salle d'attente, chaque téléphone partage les empreintes de ses 300 dernières questions jouées et ses idées écrites à la main (`vu` et `boite` dans sa fiche). Le jeu s'en sert avec `Salon.dejaVues`, `Salon.glisser` ou `Salon.boite`.
- L'hôte peut refuser les idées des autres. Au plus une question sur quatre vient d'eux.
- « Tout public » (`Salon.choixAmbiance`) cache Trash, Coups bas et Osé dans Qui de nous ?, Petit bac et La bombe. Le choix reste sur le téléphone de l'hôte. « Osé 18+ » demande toujours sa confirmation.

## Titres de fin et réactions
- `commun/titres.js` lit les états publics du jeu pendant la partie, l'hôte choisit un titre par joueur et l'écrit dans sa fiche (`titres`), tous les téléphones montrent les mêmes. Un jeu avec `gens` et `points` n'a rien à faire. Pour des titres à lui : `REGARDS` et `PROPRES`.
- Pas de titres dans Fugitif, Tueur, Mission secrète, Loup-garou, Qui de nous et Braquage : ils ont déjà leur récit de fin.
- `commun/reactions.js` : six objets 3D (`commun/objets/r-*.png`, dans les trois styles), une réaction toutes les 3 secondes, 40 par partie, pour rester gratuit. Jamais dans le Loup-garou (réagir la nuit dirait qui est réveillé) ni dans les jeux de réflexe, dehors ou en secret. Un nouveau jeu s'ajoute dans `AVEC`.

## Fin de soirée et envies
- **Remise des prix** (`Soiree.donnerPrix`) : dès deux jeux joués, l'hôte finit la soirée. Les prix viennent des vrais résultats, tous les téléphones les montrent au même rythme, puis le podium et les confettis.
- **Soirée surprise** : « Surprends-nous » dans « Enchaîner plusieurs jeux » choisit quatre jeux sans TV, d'envies différentes, en commençant par ceux que le groupe a demandés.
- `jeux.js` : `envie` (bluff, rire, action, tete, dehors) sert aux filtres du menu et à la soirée surprise ; `stats` si le nom du jeu dans les statistiques est différent.
- Deux joueurs d'un salon n'ont plus la même couleur (`Compte.distinguer`).
- Les titres gagnés sont gardés sur le téléphone et montrés dans le Profil.
