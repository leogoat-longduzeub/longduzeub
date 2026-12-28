---
tags: [jeu, tv]
---
# Jeux de questions

Petit bac express, Le bon ordre, Le plus proche gagne, Dessin en direct. Améliorés le 2026-12-28, voir [[Journal]].

## Communs aux quatre
- Pause : `e.pause` garde l'heure de l'arrêt, `Moteur.reprendre` décale les autres heures. Toujours lire l'heure avec `heure()`, jamais `L.maintenant()` directement.
- La flèche du haut ouvre la feuille « La partie » : règles, pause, terminer, quitter.
- Réglages tout faits (Rapide, Normal, Longue), cadre rouge les dix dernières secondes, conseils à la première partie.

## Petit bac express
- 250 thèmes, écran TV (`tv.html`, facultatif), manches spéciales (deux mots, trois mots, lettre interdite), défense d'une réponse barrée avant un second vote.

## Le bon ordre
- 84 listes et 25 listes sur les joueurs (la bonne réponse est l'avis moyen du groupe). 3 éléments au début, 7 à la fin.
- En équipe : chacun tient une carte, il faut 60 % de cartes bien placées.

## Le plus proche gagne
- 205 questions et 26 questions sur un joueur (il répond en secret et marque 2 points).
- « Je suis sûr » : points doublés, ou 2 de moins. Le total ne passe jamais sous zéro.
- Neuvième case d'une question : le nom de sa photo dans `bon-ordre/images/`. Vide : l'objet du thème. Crédits dans `bon-ordre/credits.html`.

## Dessin en direct
- Défis, un dessin sur deux, un point de plus : yeux fermés, un seul trait, l'autre main, une seule couleur, à deux. Textes dans `Toile.DEFIS`.
- À deux : `e.second` dessine la moitié droite, sur une seconde toile de la TV. À partir de 4 joueurs.
- Réponses à voix haute ou écrites (`e.ecrit`, toujours écrites avec des bots) : le bon mot est reconnu tout seul, sinon le dessinateur tranche.
- « Nos mots » restent sur le téléphone de l'hôte. À la fin, la TV refait chaque dessin et le téléphone garde l'image.

## À savoir
- Les nouvelles questions et listes viennent de la culture générale, sans vérification une par une.
- Essayé avec des bots et de 3 à 12 téléphones simulés, pas sur de vrais appareils.
