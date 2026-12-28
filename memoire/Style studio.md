# Style studio

Sobre et haut de gamme : un objet 3D en grand, une couleur profonde par jeu, peu de texte, un seul bouton fort. Choisi après le refus de trois maquettes dessinées à plat (voir [[Préférences]]).

## Règles
- Bouton principal **blanc**, texte noir. Un seul par écran.
- Couleurs pleines, **jamais de dégradé rose-orange**.
- Police Host Grotesk (`commun/host-grotesk.woff2`), titres serrés, graisse 600.
- Chaque page règle `--teinte`, `--nuit`, `--carte`, `--actif`, `--doux` et `--clair` (petits titres). Si `--teinte` est trop proche de `--carte`, régler aussi `--degrade`.
- Une animation répond toujours à un geste, et s'éteint si le téléphone demande moins de mouvement.
- À la souris, l'icône d'un jeu grossit (1,07) et son objet 3D fait un tour sur lui-même ; la carte ne tourne pas. Voir [[Objets 3D]]. Avec le son `fontaine` : huit notes de harpe égales, féeriques ; passer à une autre icône efface la suite en cours. Rien au doigt.

## Où
- Tout est dans `commun/studio.css`, à charger après `base.css` et `cosmetiques.css`.
- Accueil d'un jeu : `Accueil.creer({ photo, nom, teinte, … })`. Sans `photo`, l'ancien accueil s'affiche.

- Écran TV : vieux navigateurs, donc couleurs écrites en dur, sans variable CSS, `grid`, `gap` ni webp.

## Avancement
- [x] Menu, profil, classement, passe
- [x] Undercover
- [x] Les 14 autres jeux, sur le téléphone (branche `style-studio-jeux`, pas encore en ligne)
- [x] L'écran TV (même branche)
- [x] Les personnages des rôles, en figurines 3D (même branche)
- [ ] Petits dessins encore dans l'ancien style : énigmes du Braquage, bonus et décors des Tanks et de la Course, animaux de Rafale, icônes du Fugitif
