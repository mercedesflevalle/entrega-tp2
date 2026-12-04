import { useEffect, useState } from 'react';
import { normalizeHolidays } from '../domain/holidays.js';
// Dos APIs públicas, sin clave. Si la primera falla, se prueba la segunda.
const SOURCES = [
  year => `https://api.argentinadatos.com/v1/feriados/${year}`,
  year => `https://date.nager.at/api/v3/PublicHolidays/${year}/AR`
];
const cacheKey = year => `entrega-feriados-${year}`;
function readCache(year) {
  try { const cached = JSON.parse(localStorage.getItem(cacheKey(year))); return Array.isArray(cached) && cached.length ? cached : null; } catch { return null; }
}
function writeCache(year, holidays) {
  try { localStorage.setItem(cacheKey(year), JSON.stringify(holidays)); } catch { /* sin almacenamiento: se vuelve a pedir la próxima vez */ }
}
async function fetchYear(year) {
  const cached = readCache(year);
  if (cached) return cached;
  for (const source of SOURCES) {
    try {
      const response = await fetch(source(year));
      if (!response.ok) throw new Error(`Respuesta ${response.status}`);
      const holidays = normalizeHolidays(await response.json());
      if (holidays.length) { writeCache(year, holidays); return holidays; }
    } catch { /* se prueba con la siguiente API */ }
  }
  throw new Error(`No hay feriados para ${year}`);
}
// Trae los feriados del año actual y del siguiente, con estado de carga y de error.
export function useHolidays() {
  const [state, setState] = useState({ holidays: [], loading: true, error: '' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const year = new Date().getFullYear();
    setState(current => ({ ...current, loading: true, error: '' }));
    Promise.allSettled([fetchYear(year), fetchYear(year + 1)]).then(results => {
      if (!active) return;
      const holidays = results.filter(result => result.status === 'fulfilled').flatMap(result => result.value);
      setState({ holidays, loading: false, error: holidays.length ? '' : 'No pudimos cargar los feriados.' });
    });
    return () => { active = false; };
  }, [retry]);
  return { ...state, retry: () => setRetry(value => value + 1) };
}
