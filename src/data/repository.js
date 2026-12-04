export const dataMode = import.meta.env.VITE_DATA_MODE || 'demo';
// Cuenta de prueba para que alguien externo pueda entrar con datos ya cargados.
export const DEMO_ACCOUNT = {
  email: import.meta.env.VITE_DEMO_EMAIL || 'demo@entrega.app',
  password: import.meta.env.VITE_DEMO_PASSWORD || 'entrega2026'
};
let firebaseModule;
// Firebase se carga una sola vez y solo en modo firebase.
export function loadFirebase() {
  if (dataMode !== 'firebase') return Promise.reject(new Error('VITE_DATA_MODE debe ser firebase para usar cuentas.'));
  if (!firebaseModule) {
    firebaseModule = import('./firebase.js');
    firebaseModule.catch(() => { firebaseModule = undefined; });
  }
  return firebaseModule;
}
export async function createRepository(user) {
  if (dataMode === 'demo') return (await import('./demo.js')).createDemoRepository();
  if (dataMode === 'firebase') return (await loadFirebase()).createFirebaseRepository(user);
  throw new Error('VITE_DATA_MODE debe ser demo o firebase.');
}
