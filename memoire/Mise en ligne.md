# Mise en ligne

## État
- En ligne avec GitHub Pages, qui lit la branche **`gh-pages`** (dossier racine). Dépôt public.
- L'appli est à l'utilisateur, il l'a confirmé le 2026-12-28 : ne plus poser la question de la licence.
- `reglages.js` est à `null` : pas encore de parties à plusieurs téléphones ni sur la TV. Prochaine étape : le projet Firebase, étapes dans `MISE-EN-LIGNE.md`.

## Mettre à jour l'appli
1. Travailler et tester sur une branche.
2. Avec l'accord de l'utilisateur : `git push origin HEAD:main HEAD:gh-pages`. Les deux branches restent identiques.
3. Publication en une minute environ. Suivi : `gh api repos/{owner}/{repo}/actions/runs`.

## Limites depuis le cloud
- Le site et les réglages Pages sont inaccessibles : tester en local avec Playwright, demander à l'utilisateur de vérifier en vrai.
- L'appli garde l'ancienne version un moment (`sw.js`) : recharger une ou deux fois.

Voir [[Architecture]] et [[Journal]].
