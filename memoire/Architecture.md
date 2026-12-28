# Architecture

- `jeux.js` : la liste des jeux du menu (nom, page, photo, teinte, phrase, joueurs).
- `index.html` : le menu (un jeu par écran, grille « Tous les jeux ») et le profil. `classement/` ajoute deux onglets.
- `commun/cadre.js` : le menu ouvre un jeu dans un cadre plein écran, pour garder le son sur iPhone. Le retour recharge le menu **dans** ce cadre, c'est voulu ; `sessionStorage.menu` retrouve le bon jeu.
- `commun/accueil.js` : l'accueil des jeux. `commun/salon.js` : les parties à plusieurs. `commun/essai.js` : les bots.
- `sw.js` : garde l'app hors ligne. Il lit les fichiers cités dans le HTML et le CSS ; une image citée seulement en JavaScript doit être ajoutée à la liste `IMAGES` de `jeux.js`, que `index.html` lui envoie.
- Personnages : `loup-garou/dessins.js` et `undercover/dessins.js` affichent les images 3D de `cartes/` et `personnages/`. `loup-garou/cartes/generer.js` ne refait plus que `roles.js`. L'objet de chaque jeu, sans fond, est dans `commun/objets/`.

Pour chercher dans le code : Graphify, voir `CLAUDE.md`. Style : [[Style studio]].
