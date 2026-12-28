# Journal

## 2026-12-28
- Reprise de la nouvelle version de l'original (5 jeux de plus, trois styles 3D, album, titres). Scènes d'accueil, sons et base Firebase de la copie gardés. Les scènes sont à recalculer dans le style laque et or, voir [[Scènes d'accueil]].
- Jeu en ligne activé avec le projet Firebase de la copie. Testé : une TV et deux téléphones jouent à Tanks, QR codes compris.
- Scène du Bon ordre en ligne : les 15 jeux ont leur scène. Suite : base Firebase à créer par l'utilisateur (parties à plusieurs téléphones et TV), haute résolution sur son PC.
- Scène de Course de fous en ligne : deux coups de volant, pneus qui crissent, puis le choc. Image finale nette sur ordinateur.
- Fugitif refait en ligne : épingle droite au centre du trou, gyrophares rouge et bleu, sirène. Clignotement gardé sous trois éclats par seconde.
- Scène de Fugitif en ligne : l'épingle se cache, puis la lumière la surprend.
- Scène de Petit bac en ligne : les cubes roulent et écrivent LONG DU ZEUB. Sur ordinateur, sa première et sa dernière image sont nettes.
- [[Scènes d'accueil]] : Undercover, Loup-garou, Braquage, Chasse photo, Mission secrète, Tueur, Rafale et Le plus proche gagne jouent leur scène au clic.
- Scène de Qui de nous : l'or passe du faux coupable au vrai.
- Scène de Dessin : le crayon trace deux cercles fermés, un point vers le bas dans chacun.
- Scènes corrigées pour le téléphone : elles attendaient un chargement que l'iPhone ne fait pas seul.
- Le propriétaire de la copie confirme que l'appli est à lui : la question de la licence ne bloque plus la mise en ligne. Restent GitHub Pages et le projet Firebase (voir `MISE-EN-LIGNE.md`).
- GitHub Pages activé avec la branche `gh-pages`, copie de `main`. Pour mettre à jour la version en ligne, il faut envoyer `main` sur `gh-pages`. Firebase reste à faire.
- Menu : à la souris, l'icône d'un jeu grossit avec un son doux. Rien ne change au doigt. Le navigateur bloque le son jusqu'au premier clic. En ligne.
- Le son des icônes a déplu : remplacé par `effleure.mp3` (refait par `source/sons/effleure.py`), choisi à l'oreille par l'utilisateur.
- À la souris, l'objet 3D fait un tour sur lui-même (la carte entière qui tourne a été refusée).
- Son des icônes remplacé par `fontaine.mp3` (`source/sons/fontaine.py`), mélodie originale : celles de Nintendo ne sont pas reprises, l'appli est publique.
- Harpe retirée à la demande de l'utilisateur, retour à `effleure.mp3`.
- Rotation des objets passée à 60 images par seconde.
- Essai d'une scène d'accueil animée pour les Tanks (tir, vapeur, ralenti, arrêt en pleine action). Voir [[Objets 3D]].
- Notes rangées, nouvelle note [[Mise en ligne]].
- [[Soirée]] : remise des prix, soirée surprise, filtres par envie, titres gardés dans le Profil, couleurs distinctes. Essayé à trois téléphones simulés.
- L'habillage des interfaces en laque, verre et marbre a été refusé, ne pas y revenir. Les transitions plaisent.
- [[Jeux d'extérieur]], deuxième tour : mode Balises et signaux dans Fugitif, jury et paris des fantômes dans Tueur, missions éclair dans Mission secrète, légendes, remake et TV en émission dans Chasse photo, animations dans les quatre. Essayés avec des bots et à 3 ou 4 téléphones simulés, pas sur de vrais iPhone.
- Menu commun à toutes les TV (`tele/menu.js`) : volume, plein écran, quitter, à la télécommande, à la souris ou depuis le menu du son d'un téléphone. Musique de départ presque deux fois moins forte. Essayé sur TV simulée.
- Nouveau jeu [[Tournoi]] : tableau à élimination ou équipes avec les mini-jeux de la rafale, paris des autres, finale sur la TV. Essayé sur téléphones et TV simulés seulement.
- Réactions pendant huit jeux (`commun/reactions.js`) et titres de fin (`commun/titres.js`), voir [[Soirée]]. Essayés à trois téléphones simulés.
- Album de la soirée voir [[Soirée]] : photos, dessins, gages, phrases et moments forts, envoyés au groupe en images. Essayé à trois téléphones simulés, pas sur un vrai iPhone.
- Nouveau jeu [[Longueur d'onde]] (« Sur la même longueur d'onde », branche `claude/longueur-onde`), avec musique, objet dans les trois styles et médaille. Essayé avec des bots et jusqu'à 5 téléphones simulés.
- Trois styles 3D au choix dans le Profil : laque et or (au départ), verre coloré, marbre et bois. Tous les dessins à plat restants sont refaits en 3D. En ligne. Voir [[Style studio]] et [[Objets 3D]].
- [[Jeux de questions]] : écran TV et défense pour Petit bac, mode équipe pour Le bon ordre, mise et photos pour Le plus proche, défis et dessin à deux pour Dessin. Essayés sur téléphones et TV simulés seulement.
- En ligne sur la copie : style studio partout, les 15 jeux améliorés, La bombe et Le menteur ajoutés, musique du menu au choix (Lo-fi ou Hip-hop) dans Profil.
- [[Jeux d'action]] : grosses améliorations de Braquage, Rafale, Tanks et Course. Essayées avec des bots, pas encore sur de vrais téléphones ni une vraie TV.
- [[Jeux d'extérieur]] : pauses, équipes, film des trajets, gazette, missions maison et écran TV de Chasse photo.
- Nouveau jeu « Le menteur » (dossier `menteur/`, branche `claude/le-menteur`) : une question, une histoire vraie ou inventée, un vote. 130 questions, chacune avec une idée de bluff qui sert aussi de réponse aux bots. À ajouter dans `jeux.js` et `commun/sons.js`.

## 2026-12-27
- L'app a une copie sur un second compte GitHub, à une nouvelle adresse. L'ancienne reste en ligne, sans changement.
- [[Soirée]] : un seul salon d'un jeu à l'autre, bouton Rejoindre avec scan, code de secours du compte, volumes, filtres du menu.
- Skills `agent-browser` et `webapp-testing` ajoutées au dépôt.
- [[Style studio]] appliqué au menu et à Undercover, puis fusionné dans `main`.
- Mémoire créée : ces notes, et Graphify pour la carte du code.
- [[Style studio]] appliqué aux 14 autres jeux et aux écrans TV. En ligne depuis le 28 décembre.
- Personnages du Loup-garou (35) et d'Undercover (9) refaits en figurines 3D, village du Loup-garou aussi. Les anciens dessins SVG sont dans l'historique git. Règles des jeux inchangées. Voir [[Objets 3D]].

## 2026-12-28
- Undercover : bots pour compléter, mode photos (33 paires), paris et bruits des éliminés, pause, thèmes de soirée, écran TV. Qui de nous ? : défends-toi puis second vote, pari sur ses propres voix, portraits de fin, écran TV. Loup-garou : bots pour compléter (dès 2 joueurs), rôle des morts, évènements, temps de parole, récit de fin, équilibre annoncé, partie Découverte, 26 nouvelles phrases. Testé sur téléphones et TV simulés seulement.
- Nouveau jeu [[La bombe]], dans le menu.
- Nouveau jeu [[Dessin téléphoné]] (dossier `dessin-telephone/`), ajouté au menu, avec sa musique et ses images dans les trois styles.
- Loup-garou : vraie tête de loup sculptée dans les trois styles (menu, cartes des loups, renard, chien, passe), forme de TlVl8 en CC BY 4.0, lien « Crédits » sur l'accueil du jeu. Voir [[Objets 3D]].
- Loup-garou : la TV ne reste plus figée quand le téléphone de l'hôte s'éteint, rôles grisés selon le nombre de joueurs, un bot remplace un joueur parti. Voir [[Jeux de bluff]].
