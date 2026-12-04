import test from 'node:test';
import assert from 'node:assert/strict';
import { daysUntil, isOverdue, localDate, selectTasks, stepProgress, validateTask } from '../src/domain/tasks.js';
const task = { title: '  Parcial  ', subject: ' Matemática ', dueDate: '2026-11-13', priority: 'alta', status: 'pendiente', notes: '  Repasar  ' };
test('normaliza los campos y excluye información ajena al modelo', () => {
  assert.deepEqual(validateTask({ ...task, id: 'x' }), { ...task, title: 'Parcial', subject: 'Matemática', notes: 'Repasar', steps: [] });
});
test('rechaza fechas inexistentes, campos vacíos y estados o prioridades inválidos', () => {
  for (const patch of [{ title: '  ' }, { subject: '' }, { dueDate: '2026-02-30' }, { dueDate: '' }, { status: 'otro' }, { priority: 'urgente' }, { notes: 'x'.repeat(1001) }]) assert.throws(() => validateTask({ ...task, ...patch }));
});
test('calcula los días sin depender del horario de verano', () => {
  assert.equal(daysUntil('2026-11-13', '2026-11-03'), 10);
  assert.equal(daysUntil('2026-11-02', '2026-11-03'), -1);
});
test('buscar ignora tildes y mayúsculas y filtra las entregadas', () => {
  const tasks = [{ ...task, id: 'a' }, { ...task, id: 'b', status: 'entregada' }];
  assert.deepEqual(selectTasks(tasks, { search: 'matematica' }).map(item => item.id), ['a']);
  assert.deepEqual(selectTasks(tasks, { view: 'entregadas' }).map(item => item.id), ['b']);
});
test('prioridad alta primero y no modifica el array original', () => {
  const tasks = [{ ...task, id: 'normal', priority: 'normal' }, { ...task, id: 'alta' }];
  assert.equal(selectTasks(tasks, { sort: 'prioridad' })[0].id, 'alta');
  assert.equal(tasks[0].id, 'normal');
});
test('próximos siete días excluye vencidas y finalizadas', () => {
  const today = localDate();
  assert.deepEqual(selectTasks([{ ...task, dueDate: today, id: 'hoy' }, { ...task, dueDate: '2000-01-01', id: 'vieja' }, { ...task, dueDate: today, id: 'lista', status: 'entregada' }], { view: 'semana' }).map(item => item.id), ['hoy']);
});
test('los pasos se normalizan, se descartan vacíos y tienen límite', () => {
  const result = validateTask({ ...task, steps: [{ text: ' Bocetos ', done: true }, { text: '   ' }, { text: 'Prototipo', done: 'si' }] });
  assert.deepEqual(result.steps, [{ text: 'Bocetos', done: true }, { text: 'Prototipo', done: false }]);
  assert.deepEqual(stepProgress(result), { done: 1, total: 2 });
  assert.throws(() => validateTask({ ...task, steps: Array.from({ length: 16 }, (_, i) => ({ text: `Paso ${i}` })) }));
});
test('vista vencidas: solo activas con fecha pasada', () => {
  const tasks = [{ ...task, id: 'vieja', dueDate: '2000-01-01' }, { ...task, id: 'vieja-lista', dueDate: '2000-01-01', status: 'entregada' }, { ...task, id: 'hoy', dueDate: localDate() }];
  assert.deepEqual(selectTasks(tasks, { view: 'vencidas' }).map(item => item.id), ['vieja']);
  assert.equal(isOverdue(tasks[1]), false);
});
import { buildIcs } from '../src/domain/calendar.js';
import { subjectColor } from '../src/domain/subjects.js';
test('el color de la materia es estable y no depende de tildes ni mayúsculas', () => {
  assert.deepEqual(subjectColor('Matemática'), subjectColor('  matematica '));
});
test('el calendario genera un evento de día completo por entrega', () => {
  const ics = buildIcs([{ ...task, id: 'a', dueDate: '2026-11-30', notes: 'Línea 1, línea 2' }], new Date('2026-11-10T10:00:00Z'));
  assert.match(ics, /DTSTART;VALUE=DATE:20261130\r\nDTEND;VALUE=DATE:20261201/);
  assert.match(ics, /SUMMARY:Entrega: .*Parcial/);
  assert.match(ics, /DESCRIPTION:Línea 1\\, línea 2/);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 1);
});
import { holidayOn, nextHoliday, normalizeHolidays } from '../src/domain/holidays.js';
import { googleCalendarUrl } from '../src/domain/calendar.js';
test('feriados: acepta el formato de las dos APIs y descarta datos rotos', () => {
  const holidays = normalizeHolidays([{ fecha: '2026-12-25', tipo: 'inamovible', nombre: 'Navidad' }, { date: '2026-12-08', localName: 'Inmaculada Concepción' }, { fecha: 'mal' }, null].filter(Boolean));
  assert.deepEqual(holidays, [{ date: '2026-12-08', name: 'Inmaculada Concepción' }, { date: '2026-12-25', name: 'Navidad' }]);
  assert.equal(holidayOn(holidays, '2026-12-25').name, 'Navidad');
  assert.equal(holidayOn(holidays, '2026-12-24'), undefined);
  assert.equal(nextHoliday(holidays, '2026-12-09').name, 'Navidad');
  assert.deepEqual(normalizeHolidays({ error: 'x' }), []);
});
test('Google Calendar: arma un evento de día completo con el título de la entrega', () => {
  const url = new URL(googleCalendarUrl({ ...task, title: 'TP 2', subject: 'Front', dueDate: '2026-12-31', notes: '' }));
  assert.equal(url.hostname, 'calendar.google.com');
  assert.equal(url.searchParams.get('dates'), '20261231/20270101');
  assert.equal(url.searchParams.get('text'), 'Entrega: TP 2 (Front)');
});
