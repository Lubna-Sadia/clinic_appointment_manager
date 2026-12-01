const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');
const ScheduleRepository = require('../src/schedule/ScheduleRepository');
const BookingRepository = require('../src/booking/BookingRepository');
const NotificationRepository = require('../src/notifications/NotificationRepository');

function setup() {
  const db = createDatabase(':memory:');
  const patient = new UserRepository(db).create({
    name: 'Rina', email: 'rina@example.com', passwordHash: 'hash', role: 'patient',
  });
  const schedule = new ScheduleRepository(db);
  const doctor = schedule.createDoctor({ name: 'Dr. Karim', specialization: 'ENT', fee: 500 });
  const slot = schedule.createSlot(doctor.id, '2026-12-01T10:00:00');
  const appointment = new BookingRepository(db).create({
    patientId: patient.id, doctorId: doctor.id, slotId: slot.id,
  });
  return { repo: new NotificationRepository(db), patient, appointment };
}

describe('NotificationRepository (real in-memory SQLite)', () => {
  test('create stores a notification', () => {
    const { repo, patient, appointment } = setup();

    const saved = repo.create({
      userId: patient.id, appointmentId: appointment.id,
      channel: 'email', message: 'Confirmed', status: 'sent',
    });

    expect(saved.id).toBeDefined();
    expect(saved.status).toBe('sent');
  });

  test('listByUser returns newest first', () => {
    const { repo, patient, appointment } = setup();
    repo.create({ userId: patient.id, appointmentId: appointment.id, channel: 'email', message: 'First', status: 'sent' });
    repo.create({ userId: patient.id, appointmentId: appointment.id, channel: 'email', message: 'Second', status: 'sent' });

    const list = repo.listByUser(patient.id);

    expect(list).toHaveLength(2);
    expect(list[0].message).toBe('Second');
    expect(list[1].message).toBe('First');
  });

  test('listByUser returns only that user\'s notifications', () => {
    const { repo, patient, appointment } = setup();
    repo.create({ userId: patient.id, appointmentId: appointment.id, channel: 'email', message: 'Hi', status: 'sent' });

    expect(repo.listByUser(99999)).toEqual([]);
  });

  test('an unknown channel is rejected by the database', () => {
    const { repo, patient, appointment } = setup();
    expect(() =>
      repo.create({ userId: patient.id, appointmentId: appointment.id, channel: 'push', message: 'Hi', status: 'sent' })
    ).toThrow();
  });

  test('an unknown status is rejected by the database', () => {
    const { repo, patient, appointment } = setup();
    expect(() =>
      repo.create({ userId: patient.id, appointmentId: appointment.id, channel: 'email', message: 'Hi', status: 'pending' })
    ).toThrow();
  });
});