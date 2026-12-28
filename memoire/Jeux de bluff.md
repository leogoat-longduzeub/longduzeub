# Jeux de bluff

Loup-garou, Undercover, Qui de nous ? et Le menteur. Retour à l'[[Accueil]].

## Loup-garou

- **Rôles et nombre de joueurs** : `DES` dans `loup-garou/roles.js` dit à partir de combien de joueurs chaque rôle va. « Au choix » grise les autres (« Dès 8 joueurs »), « Surprise » les évite. Un loup au plus jusqu'à 5 joueurs, ensuite un de plus que conseillé.
- **Un joueur s'en va** : un bot prend sa carte (« (bot) » après son nom). L'app fermée puis rouverte la lui rend ; « Quitter » est définitif jusqu'à la partie suivante.
- **L'hôte ne répond plus** : l'arbitre est sur son téléphone, donc la partie s'arrête s'il s'éteint. Un autre téléphone allumé prend le relais après une minute environ. La TV affiche alors quel téléphone rallumer, et revient à son accueil après 5 minutes (`surveiller` dans `loup-garou/tv.js`).
