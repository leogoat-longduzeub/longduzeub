# Tournoi

Dossier `tournoi/`. Un tableau à élimination fait avec les mini-jeux de la rafale (voir [[Jeux d'action]]). Voir aussi [[Architecture]] et [[Style studio]].

## Règles
- De 3 à 16 joueurs, chacun pour soi ou de 2 à 4 équipes (dès 4 joueurs). Le sort fait le tableau. Si le compte ne tombe pas juste, certains passent le premier tour.
- Dans un match, les deux camps jouent au même mini-jeu en même temps. En équipe, la meilleure place moyenne marque le point : une équipe plus nombreuse n'a pas d'avantage.
- Formats rapide, normal et long : 1, 2 ou 3 manches à gagner, 2, 3 ou 4 en finale. Avec deux équipes, il n'y a qu'une finale, deux manches plus longue.
- Trois égalités de suite : le sort décide. Deux manches sans aucune réponse : pause.
- Ceux qui ne jouent pas parient : 1 point par gagnant trouvé, 2 en finale. Le « Meilleur devin » est annoncé à la fin.
- Quitter fait perdre le prochain match par forfait.
- La TV n'est pas obligatoire : sans elle, les téléphones montrent la même image.

## Fichiers
- `moteur.js` : les règles seules, sans écran. `ecran.js` et `ecran.css` : l'image de la TV, en vieux JavaScript (ES5), qui réutilise `rafale/ecran.js`. `jeu.js` : le téléphone et l'arbitrage par l'hôte. `bots.js` : les robots.
- Un nouveau mini-jeu ajouté à la rafale arrive tout seul dans le tournoi. Après un changement dans `rafale/`, essayer aussi le tournoi.
- Titres de fin dans `commun/titres.js`, musique empruntée à la rafale et à la course dans `commun/sons.js`.

## Reste à voir
- Essayé sur téléphones et TV simulés seulement.
