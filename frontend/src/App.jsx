import { useState } from 'react';
import AuthPage from './components/AuthPage.jsx';
import DoctorsPage from './components/DoctorsPage.jsx';
import AppointmentsPage from './components/AppointmentsPage.jsx';
import NotificationsPage from './components/NotificationsPage.jsx';
import AdminPage from './components/AdminPage.jsx';

const SESSION_KEY = 'clinic_session';

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [page, setPage] = useState('doctors');

  function handleLogin(newSession) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
    setPage(newSession.user.role === 'admin' ? 'admin' : 'doctors');
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  if (!session) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const { user, token } = session;
  const isAdmin = user.role === 'admin';
  const isPatient = user.role === 'patient';

  const tabs = [
    { id: 'doctors', label: 'Doctors' },
    ...(isPatient
      ? [
          { id: 'appointments', label: 'My appointments' },
          { id: 'notifications', label: 'Notifications' },
        ]
      : []),
    ...(isAdmin ? [{ id: 'admin', label: 'Manage clinic' }] : []),
  ];

  return (
    <div className="app">
      <div className="sheet">
        <header className="topbar">
          <div>
            <h1>Clinic Appointment Manager</h1>
            <p className="subtitle">Appointments, billing and notifications</p>
          </div>
          <div className="userbox">
            <span data-testid="user-name">{user.name}</span>
            <span className="badge" data-testid="user-role">{user.role}</span>
            <button
              className="btn btn-secondary btn-small"
              data-testid="logout"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </header>

        <nav className="nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              data-testid={`tab-${tab.id}`}
              className={page === tab.id ? 'active' : ''}
              onClick={() => setPage(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="sheet-body">
          {page === 'doctors' && <DoctorsPage token={token} user={user} />}
          {page === 'appointments' && isPatient && <AppointmentsPage token={token} />}
          {page === 'notifications' && isPatient && <NotificationsPage token={token} />}
          {page === 'admin' && isAdmin && <AdminPage token={token} />}
        </main>
      </div>
    </div>
  );
}