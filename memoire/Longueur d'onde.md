---
tags: [jeu]
---
# Sur la même longueur d'onde

Dossier `longueur-onde/`, un téléphone chacun, 2 à 16 joueurs. Nom pour les statistiques : « Longueur d'onde ».

- Un cadran va d'un extrême à l'autre (« Froid », « Chaud »). Le guide seul voit la zone à viser et donne un indice, écrit ou à voix haute. Les autres tournent leur aiguille.
- 4 points dans l'or, puis 3, puis 2. Le guide peut refuser deux cadrans par tour.
- **Deux équipes** (dès 4) : l'aiguille de l'équipe est la moyenne de toutes. L'autre équipe parie « à gauche » ou « à droite » pour 1 point, à la majorité, sauf contre un 4. On peut changer d'équipe avant de commencer.
- **Chacun pour soi** (dès 3) : aiguilles cachées jusqu'à la fin, le guide gagne la moyenne des autres, tout le monde guide autant de fois.
- **Tous ensemble** (dès 2, et d'office s'il manque des joueurs) : il faut 2 points par tour en moyenne.
- 104 cadrans en cinq genres (`themes.js`). Les trois exemples de chaque ligne ne servent qu'aux bots.
- La cible et les aiguilles cachées restent chez l'hôte (canal `arbitre`) ; la cible part au guide seul (`prive`).
- Si un départ laisse un joueur seul dans son équipe, quelqu'un de l'autre camp le rejoint quand c'est possible.

Voir [[Style studio]], [[Soirée]].
