// Accès au stockage partagé (Firestore). Fichier source : assemblé avec Firebase dans partage.js :
//   npx esbuild source/partage.js --bundle --minify --format=esm --outfile=partage.js   (firebase 13.5.1)
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot, query, where, orderBy, writeBatch, serverTimestamp, Timestamp } from "firebase/firestore";
export async function ouvrir(reglages) {
  const { emulateur, ...config } = reglages;
  const app = initializeApp(config), auth = getAuth(app), db = getFirestore(app);
  if (emulateur) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8080); }
  await auth.authStateReady();
  const id = (auth.currentUser ?? (await signInAnonymously(auth)).user).uid;
  const joueurs = code => collection(db, "groupes", code, "joueurs");
  return {
    id,
    lire: async code => (await getDocs(joueurs(code))).docs.map(d => ({ ...d.data(), id: d.id })),
    ecrire: (code, j) => setDoc(doc(joueurs(code), id), j),
    effacer: code => deleteDoc(doc(joueurs(code), id)),
    // Pour commun/salon.js
    db, f: { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot, query, where, orderBy, writeBatch, serverTimestamp, Timestamp },
  };
}
