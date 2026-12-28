# Mettre la copie en ligne

À faire seulement si l'appli est à toi ou si son auteur est d'accord : le projet d'origine n'a pas de licence.

## 1. La base Firebase (à faire toi-même)

1. Sur https://console.firebase.google.com, crée un projet.
2. Dans Authentication, active la connexion **Anonyme**.
3. Crée une base **Firestore**, en mode production.
4. Dans l'onglet Règles de Firestore, colle tout le contenu de `firestore.rules`, puis publie.
5. Dans les paramètres du projet, ajoute une application **Web**. Firebase affiche un bloc `firebaseConfig`.

## 2. Relier la copie (Claude Code peut le faire)

Dans `reglages.js`, remplace `null` par tes valeurs :

```js
const FIREBASE = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  appId: "...",
};
```

## 3. L'adresse (GitHub Pages)

1. Crée un dépôt GitHub et envoie-y le contenu de ce dossier.
2. Dans Settings > Pages, choisis la branche `main` et le dossier racine.
3. Ouvre l'adresse sur deux téléphones et teste une partie.
