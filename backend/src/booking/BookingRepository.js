function mapAppointment(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    patientId: row.patient_id,
    doctorId: row.doctor_id,
    slotId: row.slot_id,
    status: row.status,
  };
}

class BookingRepository {
  constructor(db) {
    this.db = db;
  }

  create({ patientId, doctorId, slotId }) {
    const info = this.db
      .prepare('INSERT INTO appointments (patient_id, doctor_id, slot_id) VALUES (?, ?, ?)')
      .run(patientId, doctorId, slotId);
    return { id: Number(info.lastInsertRowid), patientId, doctorId, slotId, status: 'booked' };
  }

  findById(id) {
    return mapAppointment(this.db.prepare('SELECT * FROM appointments WHERE id = ?').get(id));
  }

  listByPatient(patientId) {
    return this.db
      .prepare('SELECT * FROM appointments WHERE patient_id = ? ORDER BY id')
      .all(patientId)
      .map(mapAppointment);
  }

  updateStatus(id, status) {
    this.db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  }
}

module.exports = BookingRepository;