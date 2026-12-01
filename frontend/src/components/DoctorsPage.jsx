import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatMoney, formatTime } from '../format.js';

export default function DoctorsPage({ token, user }) {
  const [doctors, setDoctors] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canBook = user.role === 'patient';

  useEffect(() => {
    api.listDoctors().then(setDoctors).catch((err) => setError(err.message));
  }, []);

  async function toggleSlots(doctorId) {
    setMessage('');
    setError('');
    if (openId === doctorId) {
      setOpenId(null);
      return;
    }
    try {
      setSlots(await api.listSlots(doctorId));
      setOpenId(doctorId);
    } catch (err) {
      setError(err.message);
    }
  }

  async function book(slot) {
    setMessage('');
    setError('');
    try {
      await api.book(token, slot.id);
      setMessage(`Appointment booked for ${formatTime(slot.startTime)}. You can find it under "My appointments".`);
      setSlots(await api.listSlots(slot.doctorId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>Our doctors</h2>

      {message && <div className="alert alert-ok" data-testid="booking-message">{message}</div>}
      {error && <div className="alert alert-error" data-testid="page-error">{error}</div>}

      {doctors.length === 0 && !error && <p className="muted">No doctors have been added yet.</p>}

      <div className="grid">
        {doctors.map((doctor) => (
          <div className="card" key={doctor.id} data-testid="doctor-card">
            <h3>{doctor.name}</h3>
            <p className="muted">{doctor.specialization}</p>
            <p>Consultation fee: <strong>{formatMoney(doctor.fee)}</strong></p>
            <button
              className="btn btn-secondary btn-small"
              data-testid="view-slots"
              onClick={() => toggleSlots(doctor.id)}
            >
              {openId === doctor.id ? 'Hide available times' : 'View available times'}
            </button>

            {openId === doctor.id && (
              <div className="slots">
                {slots.length === 0 && <span className="muted">No free times right now.</span>}
                {slots.map((slot) => (
                  <div className="slot" key={slot.id} data-testid="slot">
                    <span>{formatTime(slot.startTime)}</span>
                    {canBook && (
                      <button
                        className="btn btn-small"
                        data-testid="book-slot"
                        onClick={() => book(slot)}
                      >
                        Book
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}