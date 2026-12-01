import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatMoney } from '../format.js';

export default function AdminPage({ token }) {
  const [doctors, setDoctors] = useState([]);
  const [doctorForm, setDoctorForm] = useState({ name: '', specialization: '', fee: '' });
  const [slotForm, setSlotForm] = useState({ doctorId: '', startTime: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDoctors = useCallback(() => {
    api.listDoctors().then(setDoctors).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  async function addDoctor(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.addDoctor(token, {
        name: doctorForm.name,
        specialization: doctorForm.specialization,
        fee: Number(doctorForm.fee),
      });
      setMessage(`Doctor ${doctorForm.name} added.`);
      setDoctorForm({ name: '', specialization: '', fee: '' });
      loadDoctors();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addSlot(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const time = slotForm.startTime.length === 16 ? `${slotForm.startTime}:00` : slotForm.startTime;
      await api.addSlot(token, Number(slotForm.doctorId), time);
      setMessage('Time slot added.');
      setSlotForm({ ...slotForm, startTime: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>Manage clinic</h2>

      {message && <div className="alert alert-ok" data-testid="admin-message">{message}</div>}
      {error && <div className="alert alert-error" data-testid="admin-error">{error}</div>}

      <div className="grid">
        <form className="card" onSubmit={addDoctor}>
          <h3>Add a doctor</h3>
          <label htmlFor="doctor-name">Name</label>
          <input
            id="doctor-name"
            data-testid="doctor-name"
            value={doctorForm.name}
            onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
          />
          <label htmlFor="doctor-specialization">Specialization</label>
          <input
            id="doctor-specialization"
            data-testid="doctor-specialization"
            value={doctorForm.specialization}
            onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
          />
          <label htmlFor="doctor-fee">Consultation fee</label>
          <input
            id="doctor-fee"
            data-testid="doctor-fee"
            type="number"
            min="1"
            value={doctorForm.fee}
            onChange={(e) => setDoctorForm({ ...doctorForm, fee: e.target.value })}
          />
          <button className="btn btn-block" data-testid="add-doctor" type="submit">
            Add doctor
          </button>
        </form>

        <form className="card" onSubmit={addSlot}>
          <h3>Add a time slot</h3>
          <label htmlFor="slot-doctor">Doctor</label>
          <select
            id="slot-doctor"
            data-testid="slot-doctor"
            value={slotForm.doctorId}
            onChange={(e) => setSlotForm({ ...slotForm, doctorId: e.target.value })}
          >
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name}
              </option>
            ))}
          </select>
          <label htmlFor="slot-time">Date and time</label>
          <input
            id="slot-time"
            data-testid="slot-time"
            type="datetime-local"
            value={slotForm.startTime}
            onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
          />
          <button className="btn btn-block" data-testid="add-slot" type="submit">
            Add time slot
          </button>
        </form>
      </div>

      <h3 style={{ marginTop: 24 }}>Doctors on file</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Specialization</th>
            <th>Fee</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map((doctor) => (
            <tr key={doctor.id}>
              <td>{doctor.name}</td>
              <td>{doctor.specialization}</td>
              <td>{formatMoney(doctor.fee)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}