import { useEffect, useState } from 'react';
import { dataMode, loadFirebase } from '../data/repository.js';
import { friendlyError } from '../data/errors.js';
const DEMO_USER = { uid: 'demo-local', displayName: 'Demo local', email: 'Datos en este navegador' };
// Escucha quién está conectado. En modo demo no hay login: se entra directo.
export function useSession() {
  const [session, setSession] = useState({ status: dataMode === 'demo' ? 'signed-in' : 'loading', user: dataMode === 'demo' ? DEMO_USER : null, error: '' });
  useEffect(() => {
    if (dataMode === 'demo') return;
    let active = true;
    let unsubscribe;
    loadFirebase().then(firebase => {
      if (!active) return;
      unsubscribe = firebase.watchUser(user => {
        // Las sesiones anónimas de versiones anteriores se cierran: ahora se entra con una cuenta.
        if (user?.isAnonymous) { firebase.logOut(); return; }
        setSession({ status: user ? 'signed-in' : 'signed-out', user, error: '' });
      });
    }).catch(error => { if (active) setSession({ status: 'error', user: null, error: friendlyError(error) }); });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  return session;
}
