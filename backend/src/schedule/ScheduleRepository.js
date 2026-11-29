function mapSlot(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    doctorId: row.doctor_id,
    startTime: row.start_time,
    isBooked: Boolean(row.is_booked),
  };
}

class ScheduleRepository {
  constructor(db) {
    this.db = db;
  }

  createDoctor({ name, specialization, fee }) {
    const info = this.db
      .prepare('INSERT INTO doctors (name, specialization, fee) VALUES (?, ?, ?)')
      .run(name, specialization, fee);
    return { id: Number(info.lastInsertRowid), name, specialization, fee };
  }

  listDoctors() {
    return this.db
      .prepare('SELECT id, name, specialization, fee FROM doctors ORDER BY name')
      .all();
  }

  findDoctorById(id) {
    return this.db
      .prepare('SELECT id, name, specialization, fee FROM doctors WHERE id = ?')
      .get(id);
  }

  createSlot(doctorId, startTime) {
    const info = this.db
      .prepare('INSERT INTO slots (doctor_id, start_time) VALUES (?, ?)')
      .run(doctorId, startTime);
    return { id: Number(info.lastInsertRowid), doctorId, startTime, isBooked: false };
  }

  findSlot(doctorId, startTime) {
    const row = this.db
      .prepare('SELECT * FROM slots WHERE doctor_id = ? AND start_time = ?')
      .get(doctorId, startTime);
    return mapSlot(row);
  }

  findSlotById(id) {
    return mapSlot(this.db.prepare('SELECT * FROM slots WHERE id = ?').get(id));
  }

  listAvailableSlots(doctorId) {
    return this.db
      .prepare('SELECT * FROM slots WHERE doctor_id = ? AND is_booked = 0 ORDER BY start_time')
      .all(doctorId)
      .map(mapSlot);
  }

  setSlotBooked(slotId, booked) {
    this.db.prepare('UPDATE slots SET is_booked = ? WHERE id = ?').run(booked ? 1 : 0, slotId);
  }
}

module.exports = ScheduleRepository;