import { sampleTasks } from '../domain/samples.js';
const KEY = 'entrega-demo-v4';
function initialTasks() {
  return sampleTasks().map((task, index) => ({ ...task, id: `demo-${index + 1}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }));
}
// Solo es una demostración local. No sustituye la persistencia de Firestore exigida por el TP.
export function createDemoRepository() {
  let tasks;
  const listeners = new Set();
  const read = () => {
    if (tasks) return tasks;
    const raw = localStorage.getItem(KEY);
    tasks = raw ? JSON.parse(raw) : initialTasks();
    if (!Array.isArray(tasks)) throw new Error('Los datos de demo no son válidos. Borrá la clave entrega-demo-v1 del almacenamiento del sitio.');
    return tasks;
  };
  const save = next => {
    localStorage.setItem(KEY, JSON.stringify(next));
    tasks = next;
    listeners.forEach(listener => listener([...tasks]));
  };
  return {
    subscribe(onData, onError) {
      const sync = event => { if (event.key === KEY) { try { tasks = undefined; onData([...read()]); } catch (error) { onError(error); } } };
      try { onData([...read()]); listeners.add(onData); window.addEventListener('storage', sync); } catch (error) { onError(error); }
      return () => { listeners.delete(onData); window.removeEventListener('storage', sync); };
    },
    async add(task) { save([...read(), { ...task, id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]); },
    async update(id, task) { save(read().map(item => item.id === id ? { ...item, ...task, updatedAt: new Date().toISOString() } : item)); },
    async remove(id) { save(read().filter(item => item.id !== id)); }
  };
}
