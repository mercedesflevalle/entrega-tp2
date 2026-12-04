import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

let services;
// Firebase se inicializa una sola vez con los datos de las variables de entorno.
function getServices() {
  if (!services) {
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
    if (Object.values(config).some(value => !value?.trim())) throw new Error('Falta completar la configuración de Firebase. Revisá las cuatro variables de .env y reiniciá Vite.');
    const app = initializeApp(config);
    services = { auth: getAuth(app), db: getFirestore(app) };
  }
  return services;
}

// Autenticación con correo y contraseña. Firebase recuerda la sesión en el navegador.
export function watchUser(callback) { return onAuthStateChanged(getServices().auth, callback); }
export function signIn(email, password) { return signInWithEmailAndPassword(getServices().auth, email, password); }
export async function signUp(name, email, password) {
  const { user } = await createUserWithEmailAndPassword(getServices().auth, email, password);
  if (name) await updateProfile(user, { displayName: name });
  return user;
}
export function resetPassword(email) { return sendPasswordResetEmail(getServices().auth, email); }
export function logOut() { return signOut(getServices().auth); }

// Las entregas de cada usuario viven en users/{uid}/tasks. Las reglas impiden leer las de otro.
export function createFirebaseRepository(user) {
  const tasks = collection(getServices().db, 'users', user.uid, 'tasks');
  return {
    subscribe(onData, onError) { return onSnapshot(tasks, snapshot => onData(snapshot.docs.map(item => ({ ...item.data(), id: item.id }))), onError); },
    async add(task) { await addDoc(tasks, { ...task, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); },
    async update(id, task) { await updateDoc(doc(tasks, id), { ...task, updatedAt: serverTimestamp() }); },
    async remove(id) { await deleteDoc(doc(tasks, id)); }
  };
}
