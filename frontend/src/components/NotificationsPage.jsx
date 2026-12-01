import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function NotificationsPage({ token }) {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api
      .myNotifications(token)
      .then((list) => {
        setNotifications(list);
        setLoaded(true);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <section>
      <h2>Notifications</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {loaded && notifications.length === 0 && (
        <p className="muted">No notifications yet.</p>
      )}
      {notifications.map((n) => (
        <div className="card" key={n.id} data-testid="notification">
          <div className="row-between">
            <span className="badge">{n.channel}</span>
            <span className={`badge ${n.status === 'sent' ? 'badge-ok' : 'badge-bad'}`}>
              {n.status}
            </span>
          </div>
          <p style={{ marginTop: 8 }}>{n.message}</p>
          <p className="muted">{n.createdAt}</p>
        </div>
      ))}
    </section>
  );
}