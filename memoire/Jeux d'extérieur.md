---
tags: [jeux]
---
# Jeux d'extérieur

Ce qui a été ajouté à Fugitif, Tueur, Mission secrète et Chasse photo. Voir aussi [[Architecture]] et [[Soirée]].

## Fugitif
- « J'ai un problème » : la partie s'arrête pour tout le monde, la position est montrée aux autres. L'horloge du jeu ne compte pas les pauses : utiliser `maintenant()`, jamais l'heure du téléphone.
- Zones interdites dessinées au doigt, terrains gardés sur le téléphone, réglage de nuit, téléphone en poche.
- `film.js` : le film des trajets à la fin. Chacun peut ne pas y montrer le sien.
- Mode Balises (`balises` dans `moteur.js`) : les fugitifs restent 20 s à moins de 20 m de chaque balise, toutes activées avant la fin et ils gagnent ; la zone ne rétrécit pas (`fixe`).
- Signaux à son camp (`SIGNAUX`) : un message posé sur la carte pendant 90 s, invisible pour les adversaires.
- L'hôte du moment peut retirer un joueur absent (liste des joueurs) et arrêter la partie, même s'il a changé en route.
- `unefois` : cercles, caisses, balises et météorites sont calculés une fois par partie. Ne jamais modifier ces listes.

## Tueur
- Trêve, heures et lieux protégés, prime, finale. `article.js` écrit la gazette de fin.
- Jury des fantômes : après un « non », le tueur peut faire appel, et les éliminés votent. Paris des fantômes sur le vainqueur.
- « Nos façons » écrites par chacun, réunies au départ. La validation forcée attend la fin des heures protégées et des trêves.

## Mission secrète
- Histoires, duos, mission commune avec un traître, missions maison envoyées avec sa fiche.
- Missions éclair : la même pour tout le monde, 10 minutes, 3 points au premier confirmé. Elles tombent toutes seules (option), ou depuis le menu de l'hôte.
- Titres de fin écrits dans `moteur.js`, classement automatique dix minutes après la fin, missions déjà vues tirées en dernier.

## Chasse photo
- Équipes, votes par catégorie, album à enregistrer, écran TV (`tv.html`). La TV demande les photos une par une.
- Légende de 50 lettres au plus, envoyée avec la photo : un morceau de photo ne doit pas dépasser 9 740 caractères.
- Remake (option) : le dernier défi refait la photo la plus aimée.
- TV en émission : cartons, verdict marche par marche, scores qui montent, podium. `Moteur.suspense` donne la durée du suspense ; les mêmes temps sont écrits dans `tv.js`, et les téléphones attendent la fin.

## À savoir
- Les animations sont dans le `style.css` de chaque jeu et se coupent avec `prefers-reduced-motion`.
- Aucun son ne doit trahir un secret.
- Si l'état ou les actions changent, adapter `bots.js` (`entrainement.js` pour Fugitif).
- Essayé sur téléphones et TV simulés, pas encore sur de vrais iPhone.
