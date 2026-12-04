// Traduce los códigos de error de Firebase a mensajes que se entienden.
const MESSAGES = {
  'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
  'auth/wrong-password': 'El correo o la contraseña no son correctos.',
  'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
  'auth/invalid-email': 'Ese correo no tiene un formato válido.',
  'auth/missing-password': 'Escribí tu contraseña.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Probá ingresar.',
  'auth/too-many-requests': 'Hubo demasiados intentos. Esperá unos minutos y volvé a probar.',
  'auth/operation-not-allowed': 'Falta habilitar el acceso con correo y contraseña en Firebase Authentication.',
  'auth/network-request-failed': 'No pudimos conectar. Revisá tu conexión e intentá de nuevo.',
  'permission-denied': 'No tenés permiso para guardar. Revisá la sesión y las reglas de Firestore.',
  unavailable: 'No pudimos conectar. Revisá tu conexión e intentá de nuevo.'
};
export function friendlyError(error) {
  if (MESSAGES[error?.code]) return MESSAGES[error.code];
  if (error?.code) return `No se pudo completar la operación (${error.code}). Volvé a intentar.`;
  return error?.message || 'Ocurrió un error. Volvé a intentar.';
}
