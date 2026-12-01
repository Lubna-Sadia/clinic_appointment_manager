const request = require('supertest');
const app = require('../src/app');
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
  const doctor = schedule.createDoctor({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
  const slot = schedule.createSlot(doctor.id, '2026-12-01T10:00:00');
  const bookings = new BookingRepository(db);
  const appointment = bookings.create({
    patientId: patient.id, doctorId: doctor.id, slotId: slot.id,
  });
  return { bookings, billing: new BillingRepository(db), patient, appointment };
}

describe('BookingRepository.listByPatient details (real in-memory SQLite)', () => {
  test('includes doctor name, specialization, fee and start time', () => {
    const { bookings, patient } = setup();

    const [item] = bookings.listByPatient(patient.id);

    expect(item.doctorName).toBe('Dr. Karim');
    expect(item.specialization).toBe('Cardiology');
    expect(item.doctorFee).toBe(800);
    expect(item.startTime).toBe('2026-12-01T10:00:00');
    expect(item.status).toBe('booked');
  });

  test('isPaid is false before any payment', () => {
    const { bookings, patient } = setup();
    expect(bookings.listByPatient(patient.id)[0].isPaid).toBe(false);
  });

  test('isPaid becomes true after a paid payment', () => {
    const { bookings, billing, patient, appointment } = setup();
    billing.create({
      appointmentId: appointment.id, amount: 800, pricingType: 'standard',
      status: 'paid', transactionId: 'ch_1',
    });

    expect(bookings.listByPatient(patient.id)[0].isPaid).toBe(true);
  });

  test('a failed payment does not mark the appointment as paid', () => {
    const { bookings, billing, patient, appointment } = setup();
    billing.create({
      appointmentId: appointment.id, amount: 800, pricingType: 'standard',
      status: 'failed', transactionId: null,
    });

    expect(bookings.listByPatient(patient.id)[0].isPaid).toBe(false);
  });
});

async function registerAndLogin(role, email) {
  await request(app)
    .post('/auth/register')
    .send({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

describe('GET /appointments/mine details (through the real app)', () => {
  let patientToken;
  let appointmentId;

  beforeAll(async () => {
    const adminToken = await registerAndLogin('admin', 'admin@example.com');
    patientToken = await registerAndLogin('patient', 'p1@example.com');

    const doctor = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 1000 });

    const slot = await request(app)
      .post(`/doctors/${doctor.body.id}/slots`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startTime: '2026-12-01T10:00:00' });

    const booking = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ slotId: slot.body.id });
    appointmentId = booking.body.id;
  });

  test('the response includes doctor details and isPaid false', async () => {
    const res = await request(app)
      .get('/appointments/mine')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body[0].doctorName).toBe('Dr. Karim');
    expect(res.body[0].specialization).toBe('Cardiology');
    expect(res.body[0].startTime).toBe('2026-12-01T10:00:00');
    expect(res.body[0].isPaid).toBe(false);
  });

  test('isPaid is true after paying', async () => {
    await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ appointmentId, pricingType: 'standard', cardToken: 'tok_ok' });

    const res = await request(app)
      .get('/appointments/mine')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.body[0].isPaid).toBe(true);
  });
});