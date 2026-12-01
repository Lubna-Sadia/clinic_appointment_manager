import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatMoney, formatTime } from '../format.js';

function AppointmentCard({ appointment, token, onChanged }) {
  const [pricingType, setPricingType] = useState('standard');
  const [cardToken, setCardToken] = useState('tok_ok');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const cancelled = appointment.status === 'cancelled';

  async function pay() {
    setMessage('');
    setError('');
    try {
      const payment = await api.pay(token, {
        appointmentId: appointment.id,
        pricingType,
        cardToken,
      });
      setMessage(`Payment of ${formatMoney(payment.amount)} received (${payment.pricingType} fee).`);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function cancel() {
    setMessage('');
    setError('');
    try {
      await api.cancel(token, appointment.id);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" data-testid="appointment-card">
      <div className="row-between">
        <div>
          <h3>{appointment.doctorName}</h3>
          <p className="muted">{appointment.specialization}</p>
        </div>
        <div className="row">
          <span
            className={`badge ${cancelled ? 'badge-bad' : 'badge-ok'}`}
            data-testid="appointment-status"
          >
            {appointment.status}
          </span>
          {!cancelled && (
            <span
              className={`badge ${appointment.isPaid ? 'badge-ok' : 'badge-warn'}`}
              data-testid="appointment-paid"
            >
              {appointment.isPaid ? 'paid' : 'unpaid'}
            </span>
          )}
        </div>
      </div>

      <p>{formatTime(appointment.startTime)}</p>

      {message && <div className="alert alert-ok" data-testid="payment-message">{message}</div>}
      {error && <div className="alert alert-error" data-testid="appointment-error">{error}</div>}

      {!cancelled && !appointment.isPaid && (
        <div className="pay-box">
          <div className="row">
            <div>
              <label htmlFor={`pricing-${appointment.id}`}>Fee type</label>
              <select
                id={`pricing-${appointment.id}`}
                data-testid="pricing-type"
                className="inline-input"
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="senior">Senior (20% off)</option>
                <option value="insurance">Insurance (patient pays 30%)</option>
              </select>
            </div>
            <div>
              <label htmlFor={`card-${appointment.id}`}>Card token (demo)</label>
              <input
                id={`card-${appointment.id}`}
                data-testid="card-token"
                className="inline-input"
                value={cardToken}
                onChange={(e) => setCardToken(e.target.value)}
              />
            </div>
          </div>
          <p className="muted" style={{ marginTop: 6 }}>
            Demo cards: <code>tok_ok</code> succeeds, <code>tok_declined</code> is declined.
          </p>
          <div className="row">
            <button className="btn btn-small" data-testid="pay-button" onClick={pay}>
              Pay now
            </button>
            <button className="btn btn-danger btn-small" data-testid="cancel-button" onClick={cancel}>
              Cancel appointment
            </button>
          </div>
        </div>
      )}

      {!cancelled && appointment.isPaid && (
        <div className="pay-box">
          <button className="btn btn-danger btn-small" data-testid="cancel-button" onClick={cancel}>
            Cancel appointment
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppointmentsPage({ token }) {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(() => {
    api
      .myAppointments(token)
      .then((list) => {
        setAppointments(list);
        setLoaded(true);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section>
      <h2>My appointments</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {loaded && appointments.length === 0 && (
        <p className="muted" data-testid="no-appointments">
          You have no appointments yet. Pick a doctor under "Doctors" to book one.
        </p>
      )}
      {[...appointments].reverse().map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          token={token}
          onChanged={load}
        />
      ))}
    </section>
  );
}