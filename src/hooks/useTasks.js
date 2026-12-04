import { useEffect, useState } from 'react';
import { createRepository } from '../data/repository.js';
import { friendlyError } from '../data/errors.js';
export { friendlyError };
// Se suscribe a las entregas del usuario conectado y se vuelve a suscribir si cambia el usuario.
export function useTasks(user) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [repository, setRepository] = useState(null);
  useEffect(() => {
    let active = true;
    let unsubscribe;
    setLoading(true); setError(''); setRepository(null); setTasks([]);
    createRepository(user).then(repo => {
      if (!active) return;
      setRepository(repo);
      unsubscribe = repo.subscribe(items => { if (active) { setTasks(items); setLoading(false); setError(''); } }, err => { if (active) { setError(friendlyError(err)); setLoading(false); setRepository(null); } });
    }).catch(err => { if (active) { setError(friendlyError(err)); setLoading(false); } });
    return () => { active = false; unsubscribe?.(); };
  }, [user.uid, retry]);
  return { tasks, loading, error, repository, retry: () => setRetry(value => value + 1) };
}
