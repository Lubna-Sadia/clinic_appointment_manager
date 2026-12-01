import { useState } from 'react';
import { api } from '../api.js';

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) {
        await api.register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: 'patient',
        });
      }
      const session = await api.login(form.email, form.password);
      onLogin(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <div className="sheet sheet-narrow">
        <div className="topbar">
          <div>
            <h1>Clinic Appointment Manager</h1>
            <p className="subtitle">{isRegister ? 'Create a patient account' : 'Sign in to continue'}</p>
          </div>
        </div>

        <form className="sheet-body" onSubmit={handleSubmit} style={{ minHeight: 0 }}>
          {isRegister && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                data-testid="auth-name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </>
          )}

          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            data-testid="auth-email"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            data-testid="auth-password"
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />

          {error && (
            <div className="alert alert-error" data-testid="auth-error">
              {error}
            </div>
          )}

          <button className="btn btn-block" data-testid="auth-submit" type="submit" disabled={busy}>
            {isRegister ? 'Register' : 'Log in'}
          </button>

          <p className="muted" style={{ marginTop: 14 }}>
            {isRegister ? 'Already have an account? ' : 'New patient? '}
            <button
              type="button"
              className="link-button"
              data-testid="auth-toggle"
              onClick={() => {
                setMode(isRegister ? 'login' : 'register');
                setError('');
              }}
            >
              {isRegister ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}