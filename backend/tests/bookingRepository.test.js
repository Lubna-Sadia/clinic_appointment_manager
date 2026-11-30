const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');
const ScheduleRepository = require('../src/schedule/ScheduleRepository');
const BookingRepository = require('../src/booking/BookingRepository');

function setup() {
  const db = createDatabase(':memory:');
  const users = new UserRepository(db);
  const schedule = new ScheduleRepository(db);

  const patient = users.create({
    name: 'Rina', email: 'rina@example.com', passwordHash: 'hash', role: 'patient',
  });
  const doctor = schedule.createDoctor({ name: 'Dr. Karim', specialization: 'ENT', fee: 500 });
  const slot = schedule.createSlot(doctor.id, '2026-12-01T10:00:00');

  return { repo: new BookingRepository(db), patient, doctor, slot };
}

describe('BookingRepository (real in-memory SQLite)', () => {
  test('create stores an appointment with status booked', () => {
    const { repo, patient, doctor, slot } = setup();

    const appointment = repo.create({
      patientId: patient.id, doctorId: doctor.id, slotId: slot.id,
    });

    expect(appointment.id).toBeDefined();
    expect(appointment.status).toBe('booked');
  });

  test('findById returns the stored appointment', () => {
    const { repo, patient, doctor, slot } = setup();
    const created = repo.create({ patientId: patient.id, doctorId: doctor.id, slotId: slot.id });

    const found = repo.findById(created.id);

    expect(found.patientId).toBe(patient.id);
    expect(found.slotId).toBe(slot.id);
  });

  test('findById returns undefined for a missing appointment', () => {
    const { repo } = setup();
    expect(repo.findById(999)).toBeUndefined();
  });

  test('listByPatient returns only that patient\'s appointments', () => {
    const { repo, patient, doctor, slot } = setup();
    repo.create({ patientId: patient.id, doctorId: doctor.id, slotId: slot.id });

    expect(repo.listByPatient(patient.id)).toHaveLength(1);
    expect(repo.listByPatient(12345)).toHaveLength(0);
  });

  test('updateStatus changes the status', () => {
    const { repo, patient, doctor, slot } = setup();
    const created = repo.create({ patientId: patient.id, doctorId: doctor.id, slotId: slot.id });

    repo.updateStatus(created.id, 'cancelled');

    expect(repo.findById(created.id).status).toBe('cancelled');
  });
});