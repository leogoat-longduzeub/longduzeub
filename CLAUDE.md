# Longduzeub

Des jeux entre amis : les téléphones servent de manettes, une TV peut servir d'écran. HTML, CSS et JavaScript simples, sans étape de construction. Les parties à plusieurs passent par Firestore. Réponds en français, avec des mots simples.

## Mémoire

- **Avant de travailler** : lis `memoire/Accueil.md`, puis les notes liées qui concernent la demande.
- **Après un changement important ou une décision** : mets à jour la note concernée et ajoute une ligne datée dans `memoire/Journal.md`. Les notes sont au format Obsidian (`[[liens]]`).
- Le dépôt est public : jamais de nom, d'adresse, de clé ni de code de partie dans les notes.

## Carte du code

`graphify-out/` n'est pas dans le dépôt : elle se refait en 5 secondes, sans rien envoyer sur Internet.

```bash
uv tool install graphifyy
graphify extract . --code-only        # après un changement : graphify update .
graphify query "comment Undercover distribue les mots"
graphify callers NOM                  # ou def, callees, importers FICHIER
```

## Règles

- Travaille sur une branche. `main` est la version en ligne : n'y fusionne qu'avec un accord clair.
- `commun/` sert à tous les jeux : après y avoir touché, ouvre les 15 jeux.
- Pour voir l'app : `python3 -m http.server`, puis une page de 390 × 844.

## Copie séparée

- Ce dossier est une copie de https://yoloz-ai.github.io/longduzeub/. Elle ne doit jamais écrire dans la base Firebase de l'original.
- `reglages.js` est à `null` tant que la copie n'a pas son propre projet Firebase. Les parties à plusieurs téléphones ne marchent donc pas encore. Étapes : `MISE-EN-LIGNE.md`.
- Le projet d'origine n'a pas de licence. Avant toute mise en ligne, demander à l'utilisateur si l'appli est à lui ou si l'auteur est d'accord.
