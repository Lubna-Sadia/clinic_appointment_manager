const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');
const ScheduleRepository = require('../src/schedule/ScheduleRepository');
const BookingRepository = require('../src/booking/BookingRepository');
const BillingRepository = require('../src/billing/BillingRepository');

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
  return { repo: new BillingRepository(db), appointment };
}

describe('BillingRepository (real in-memory SQLite)', () => {
  test('create stores a paid payment', () => {
    const { repo, appointment } = setup();

    const payment = repo.create({
      appointmentId: appointment.id, amount: 400, pricingType: 'senior',
      status: 'paid', transactionId: 'ch_1',
    });

    expect(payment.id).toBeDefined();
    expect(payment.status).toBe('paid');
  });

  test('findPaidByAppointment finds a paid payment', () => {
    const { repo, appointment } = setup();
    repo.create({
      appointmentId: appointment.id, amount: 500, pricingType: 'standard',
      status: 'paid', transactionId: 'ch_2',
    });

    const found = repo.findPaidByAppointment(appointment.id);

    expect(found.amount).toBe(500);
    expect(found.transactionId).toBe('ch_2');
  });

  test('a failed payment is not counted as paid', () => {
    const { repo, appointment } = setup();
    repo.create({
      appointmentId: appointment.id, amount: 500, pricingType: 'standard',
      status: 'failed', transactionId: null,
    });

    expect(repo.findPaidByAppointment(appointment.id)).toBeUndefined();
  });

  test('findPaidByAppointment returns undefined when there is no payment', () => {
    const { repo, appointment } = setup();
    expect(repo.findPaidByAppointment(appointment.id)).toBeUndefined();
  });

  test('an invalid status is rejected by the database', () => {
    const { repo, appointment } = setup();
    expect(() =>
      repo.create({
        appointmentId: appointment.id, amount: 500, pricingType: 'standard',
        status: 'refunded', transactionId: null,
      })
    ).toThrow();
  });
});