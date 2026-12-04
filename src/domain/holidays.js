// Unifica las respuestas de las dos APIs de feriados en { date, name }.
// ArgentinaDatos devuelve { fecha, tipo, nombre } y Nager.Date devuelve { date, localName }.
export function normalizeHolidays(data) {
  if (!Array.isArray(data)) return [];
  return data
    .map(item => ({ date: item?.fecha ?? item?.date, name: item?.nombre ?? item?.localName ?? item?.name }))
    .filter(item => /^\d{4}-\d{2}-\d{2}$/.test(item.date ?? '') && item.name)
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function holidayOn(holidays, date) {
  return holidays.find(holiday => holiday.date === date);
}
export function nextHoliday(holidays, today) {
  return holidays.find(holiday => holiday.date >= today);
}
