# Mise en ligne

## État
- En ligne avec GitHub Pages, qui lit la branche **`gh-pages`** (dossier racine). Dépôt public.
- L'appli est à l'utilisateur, il l'a confirmé le 2026-12-28 : ne plus poser la question de la licence.
- `reglages.js` pointe vers le projet Firebase de la copie (connexion anonyme, Firestore, règles de `firestore.rules` publiées). Parties à plusieurs téléphones et TV actives depuis le 2026-12-28. Si `firestore.rules` change, l'utilisateur doit recoller le texte dans la console Firebase, onglet Règles, puis publier.

## Mettre à jour l'appli
1. Travailler et tester sur une branche.
2. Avec l'accord de l'utilisateur : `git push origin HEAD:main HEAD:gh-pages`. Les deux branches restent identiques.
3. Publication en une minute environ. Suivi : `gh api repos/{owner}/{repo}/actions/runs`.

## Limites depuis le cloud
- Le site et les réglages Pages sont inaccessibles : tester en local avec Playwright, demander à l'utilisateur de vérifier en vrai.
- L'appli garde l'ancienne version un moment (`sw.js`) : recharger une ou deux fois.

Voir [[Architecture]] et [[Journal]].

## Reprendre une nouvelle version de l'original
L'original (`yoloz-ai/longduzeub`) est public : on peut le lire, pas y écrire. Dernière reprise : son commit `3f08010`. Pour la suivante, appliquer sur la copie ce qui a changé entre ce commit et le nouveau, garder `reglages.js`, `CLAUDE.md` et les lignes `film:` des `jeu.js`, puis noter ici le nouveau commit.
