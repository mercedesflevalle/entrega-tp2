import { useState } from 'react';
import { ArrowRight, CalendarHeart, Check, Eye, EyeOff, ListChecks, Sparkles } from 'lucide-react';
import { DEMO_ACCOUNT, loadFirebase } from '../data/repository.js';
import { friendlyError } from '../data/errors.js';

// Pantalla de ingreso: iniciar sesión, crear cuenta, recuperar contraseña o entrar con la cuenta demo.
export default function AuthScreen({ configError }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(configError ? { text: configError, error: true } : null);
  const field = name => ({ value: values[name], onChange: event => setValues({ ...values, [name]: event.target.value }) });

  async function run(action) {
    setBusy(true); setMessage(null);
    try { await action(await loadFirebase()); }
    catch (error) { setMessage({ text: friendlyError(error), error: true }); }
    finally { setBusy(false); }
  }
  function submit(event) {
    event.preventDefault();
    const email = values.email.trim();
    if (mode === 'register' && values.password.length < 6) { setMessage({ text: 'La contraseña tiene que tener al menos 6 caracteres.', error: true }); return; }
    run(firebase => mode === 'login' ? firebase.signIn(email, values.password) : firebase.signUp(values.name.trim(), email, values.password));
  }
  function forgot() {
    const email = values.email.trim();
    if (!email) { setMessage({ text: 'Escribí tu correo arriba y volvé a tocar "Me olvidé la contraseña".', error: true }); return; }
    run(async firebase => { await firebase.resetPassword(email); setMessage({ text: `Te mandamos un correo a ${email} para elegir una contraseña nueva.` }); });
  }
  function demo() {
    run(async firebase => {
      try { await firebase.signIn(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password); }
      catch (error) {
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') throw new Error('La cuenta demo todavía no está creada en Firebase.');
        throw error;
      }
    });
  }
  const switchMode = next => { setMode(next); setMessage(null); };

  return <div className="auth-shell">
    <section className="auth-intro">
      <span className="brand auth-brand"><span className="brand-symbol"><Check size={23} strokeWidth={3} /></span>entrega<span className="brand-dot">.</span></span>
      <div className="auth-pitch">
        <p className="eyebrow">ORGANIZADOR DE CURSADA</p>
        <h1>Tu cursada, en orden.</h1>
        <p>Todas tus entregas por materia y por fecha, con sus pasos adentro, para llegar con más calma.</p>
        <ul>
          <li><ListChecks size={18} />Dividí cada TP en pasos y mirá cuánto avanzaste.</li>
          <li><CalendarHeart size={18} />Avisos de feriados y botón para pasarlo a Google Calendar.</li>
          <li><Sparkles size={18} />Tus datos quedan en tu cuenta, en cualquier dispositivo.</li>
        </ul>
      </div>
      <small>Desarrollo Frontend II · UADE</small>
    </section>

    <section className="auth-panel">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Elegí cómo entrar">
          <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Ingresar</button>
          <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Crear cuenta</button>
        </div>
        <h2>{mode === 'login' ? 'Hola de nuevo' : 'Creá tu cuenta'}</h2>
        <p className="auth-sub">{mode === 'login' ? 'Entrá para ver tus entregas.' : 'Es gratis y lleva un minuto.'}</p>
        <form onSubmit={submit}>
          <fieldset disabled={busy || !!configError}>
            {mode === 'register' && <label>Nombre<input {...field('name')} autoComplete="name" maxLength={60} placeholder="Cómo querés que te llamemos" /></label>}
            <label>Correo<input {...field('email')} type="email" required autoComplete="email" placeholder="nombre@correo.com" /></label>
            <label>Contraseña
              <span className="password-field">
                <input {...field('password')} type={showPassword ? 'text' : 'password'} required minLength={mode === 'register' ? 6 : undefined} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : 'Tu contraseña'} />
                <button type="button" className="icon-button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
            </label>
          </fieldset>
          {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'form-error' : 'form-ok'}>{message.text}</p>}
          <button className="button primary auth-submit" disabled={busy || !!configError}>{busy ? 'Un momento…' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}{!busy && <ArrowRight size={17} />}</button>
          {mode === 'login' && <button type="button" className="link-button" onClick={forgot} disabled={busy || !!configError}>Me olvidé la contraseña</button>}
        </form>
        <div className="auth-divider"><span>o</span></div>
        <button className="button secondary auth-demo" onClick={demo} disabled={busy || !!configError}>Probar con la cuenta demo</button>
        <p className="demo-credentials">Usuario <b>{DEMO_ACCOUNT.email}</b> · Contraseña <b>{DEMO_ACCOUNT.password}</b></p>
      </div>
    </section>
  </div>;
}
