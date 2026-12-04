import { localDate } from './tasks.js';
function dateIn(days) { const date = new Date(); date.setDate(date.getDate() + days); return localDate(date); }
// Entregas de ejemplo: las usa el modo demo y el botón "Cargar ejemplos" de una cuenta vacía.
export function sampleTasks() {
  return [
    { title: 'TP 2 · Aplicación en React', subject: 'Desarrollo Frontend II', dueDate: dateIn(3), priority: 'alta', status: 'en-curso', notes: 'Revisar componentes, conectar Firebase y preparar la demostración.', steps: [{ text: 'Crear proyecto en Firebase', done: true }, { text: 'Subir a GitHub', done: true }, { text: 'Publicar en Vercel', done: false }, { text: 'Grabar el mini video', done: false }] },
    { title: 'Sistema de identidad visual', subject: 'Diseño Visual', dueDate: dateIn(5), priority: 'normal', status: 'pendiente', notes: 'Preparar las aplicaciones de marca y el manual.', steps: [] },
    { title: 'Prototipo de navegación', subject: 'Experiencia de Usuario', dueDate: dateIn(7), priority: 'alta', status: 'en-curso', notes: 'Probar el recorrido principal en una pantalla pequeña.', steps: [{ text: 'Wireframes', done: true }, { text: 'Prototipo en Figma', done: false }] },
    { title: 'Lectura y síntesis de la unidad 4', subject: 'Comunicación', dueDate: dateIn(12), priority: 'normal', status: 'pendiente', notes: '', steps: [] },
    { title: 'Moodboard de referencias', subject: 'Diseño Visual', dueDate: dateIn(-1), priority: 'alta', status: 'pendiente', notes: 'Se pasó la fecha: pedir prórroga.', steps: [] },
    { title: 'Análisis de una interfaz', subject: 'Experiencia de Usuario', dueDate: dateIn(-2), priority: 'normal', status: 'entregada', notes: 'Trabajo de ejemplo finalizado.', steps: [] }
  ];
}
