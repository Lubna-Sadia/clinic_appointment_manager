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

function mapDetailed(row) {
  return {
    ...mapAppointment(row),
    doctorName: row.doctor_name,
    specialization: row.specialization,
    doctorFee: row.doctor_fee,
    startTime: row.start_time,
    isPaid: Boolean(row.is_paid),
  };
}

const DETAILED_BY_PATIENT = `
  SELECT a.*,
         d.name AS doctor_name,
         d.specialization AS specialization,
         d.fee AS doctor_fee,
         s.start_time AS start_time,
         EXISTS (
           SELECT 1 FROM payments p
           WHERE p.appointment_id = a.id AND p.status = 'paid'
         ) AS is_paid
  FROM appointments a
  JOIN doctors d ON d.id = a.doctor_id
  JOIN slots s ON s.id = a.slot_id
  WHERE a.patient_id = ?
  ORDER BY a.id
`;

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
    return this.db.prepare(DETAILED_BY_PATIENT).all(patientId).map(mapDetailed);
  }

  updateStatus(id, status) {
    this.db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  }
}

module.exports = BookingRepository;