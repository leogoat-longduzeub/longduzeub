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

- Travaille sur une branche. La version en ligne est `gh-pages`, toujours identique à `main` : n'y envoie rien sans un accord clair. Voir `memoire/Mise en ligne.md`.
- `commun/` sert à tous les jeux : après y avoir touché, ouvre les 20 jeux.
- Pour voir l'app : `python3 -m http.server`, puis une page de 390 × 844.

## Copie séparée

- Ce dossier est une copie de https://yoloz-ai.github.io/longduzeub/. Elle ne doit jamais écrire dans la base Firebase de l'original.
- `reglages.js` contient le projet Firebase propre à la copie : les parties à plusieurs téléphones et la TV marchent. Ne jamais y mettre celui de l'original.
- L'utilisateur a confirmé que l'appli est à lui : la mise en ligne est permise.
- Reprendre une nouvelle version de l'original : voir `memoire/Mise en ligne.md`. Garder `reglages.js` et les scènes d'accueil de la copie.
