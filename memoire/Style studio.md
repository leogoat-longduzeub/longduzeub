# Style studio

Sobre et haut de gamme : un objet 3D en grand, une couleur profonde par jeu, peu de texte, un seul bouton fort. Choisi après le refus de trois maquettes dessinées à plat (voir [[Préférences]]).

## Règles
- Bouton principal **blanc**, texte noir. Un seul par écran.
- Couleurs pleines, **jamais de dégradé rose-orange**.
- Police Host Grotesk (`commun/host-grotesk.woff2`), titres serrés, graisse 600.
- Chaque page règle `--teinte`, `--nuit`, `--carte`, `--actif`, `--doux` et `--clair` (petits titres). Si `--teinte` est trop proche de `--carte`, régler aussi `--degrade`.
- Une animation répond toujours à un geste, et s'éteint si le téléphone demande moins de mouvement.
- À la souris, l'icône d'un jeu grossit (1,07) et son objet 3D fait un tour sur lui-même ; la carte ne tourne pas. Voir [[Objets 3D]]. Avec le son `effleure`, un « ouh » en fondu, le même pour tous. Rien au doigt.

## Où
- Tout est dans `commun/studio.css`, à charger après `base.css` et `cosmetiques.css`.
- Accueil d'un jeu : `Accueil.creer({ photo, nom, teinte, … })`. Sans `photo`, l'ancien accueil s'affiche.

- Écran TV : vieux navigateurs, donc couleurs écrites en dur, sans variable CSS, `grid`, `gap` ni webp.

## Les trois styles 3D
Choisis par la personne qui a demandé l'app, qui trouvait les premiers objets pas assez haut de gamme.
- **Laque et or**, le style de départ : pièces laquées, têtes dorées sans visage, « à peine moins sombre » que le premier essai.
- **Verre coloré** et **Marbre et bois** (dossier `styles/matiere`), au choix dans Profil, « Style des images ».
- C'est `sw.js` qui sert les images du style choisi : les jeux demandent toujours le chemin habituel (`commun/photos/…`). Rien à prévoir dans un jeu, sauf ajouter son dossier à `EN_STYLE` dans `sw.js` s'il est nouveau.
- Seul le style choisi est téléchargé et gardé hors ligne. Une image absente d'un style est remplacée par celle de la laque.
- Une vraie TV sans `sw.js` montre toujours la laque.

## Avancement
- [x] Menu, profil, classement, passe, les jeux, l'écran TV, les personnages : en ligne sur la copie, premier style studio
- [x] Derniers dessins à plat refaits en 3D : Fugitif, Rafale, Le plus proche, Tanks, Course, récompenses du passe (branche `laque-et-or`)
- [x] Mise en ligne des trois styles (28 décembre)
- Les objets du Braquage restent de vraies photos : c'est voulu.

## Mouvements des écrans TV
- `tele/scene.js` et `tele/scene.css` : générique, présentation des joueurs, bandeau de manche, rideau, classement qui bouge, podium, confettis. Mode d'emploi en tête de `scene.js`. Seulement le mouvement : les couleurs restent celles du jeu.
- `tele/menu.js` : volume et quitter, sur chaque TV. À mettre en dernier dans `tv.html`.
