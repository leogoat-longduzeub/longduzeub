---
tags: [jeu, tv]
---
# Dessin téléphoné

Dossier `dessin-telephone/`, de 3 à 12 joueurs, TV facultative. Chacun a un carnet : une phrase, un dessin, une phrase, un dessin… Personne ne voit plus que la page d'avant.

## Règles choisies
- Un carnet finit toujours par une phrase, pour la comparer à celle du départ. 7 étapes au plus. À 4 ou 6 joueurs, chacun dessine d'abord sa propre phrase, sinon le compte ne tombe pas juste (`Moteur.etapes`).
- Personne ne passe deux fois sur le même carnet, sauf ce cas.
- Révélation page par page : le propriétaire du carnet, ou l'hôte, tourne les pages.
- Vote pour le dessin le plus drôle, pas le sien. 1 point par voix. De 1 à 3 manches.
- Temps : vite, normal ou libre. Une page qui manque est remplie par l'app, la chaîne continue.

## Comment c'est fait
- `trace.js` écrit un dessin en texte court (7 400 signes au plus), assez petit pour un message.
- Un canal secret par carnet, `c{manche}x{carnet}`, ouvert à tous à partir du vote.
- `bots.js` : huit scènes que les bots savent dessiner. `phrases.js` : 127 phrases proposées.
- Le dessin préféré de chaque manche va dans l'album de la soirée. Titres de fin : « Artiste du massacre » et « Page blanche ».
- La feuille vient de `../dessin/toile.js`, partagée avec Dessin en direct : y toucher change les deux jeux.

## À savoir
- Si l'hôte part, un autre téléphone prend la suite au bout d'une minute environ.
- Essayé avec des bots et de 3 à 4 téléphones et une TV simulés, pas sur de vrais appareils. Musique choisie sans l'écouter.

Voir [[Jeux de questions]], [[Style studio]], [[Journal]].
