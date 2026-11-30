const request = require('supertest');
const app = require('../src/app');

async function registerAndLogin(role, email) {
  await request(app)
    .post('/auth/register')
    .send({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

describe('Payment routes', () => {
  let adminToken;
  let patientToken;
  let otherPatientToken;
  const slotIds = [];

  async function newAppointment() {
    const slotId = slotIds.shift();
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ slotId });
    return res.body.id;
  }

  function pay(token, body) {
    return request(app).post('/payments').set('Authorization', `Bearer ${token}`).send(body);
  }

  beforeAll(async () => {
    adminToken = await registerAndLogin('admin', 'admin@example.com');
    patientToken = await registerAndLogin('patient', 'p1@example.com');
    otherPatientToken = await registerAndLogin('patient', 'p2@example.com');

    const doctor = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Karim', specialization: 'ENT', fee: 1000 });

    for (let i = 0; i < 9; i += 1) {
      const slot = await request(app)
        .post(`/doctors/${doctor.body.id}/slots`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ startTime: `2026-12-01T${10 + i}:00:00` });
      slotIds.push(slot.body.id);
    }
  });

  test('paying without a token is rejected', async () => {
    const res = await request(app).post('/payments').send({ appointmentId: 1 });
    expect(res.statusCode).toBe(401);
  });

  test('an admin cannot pay as a patient', async () => {
    const res = await pay(adminToken, { appointmentId: 1, cardToken: 'tok_ok' });
    expect(res.statusCode).toBe(403);
  });

  test('standard payment charges the full fee', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(patientToken, { appointmentId, pricingType: 'standard', cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(1000);
    expect(res.body.status).toBe('paid');
    expect(res.body.transactionId).toBeDefined();
  });

  test('senior pricing charges 800', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(patientToken, { appointmentId, pricingType: 'senior', cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(800);
  });

  test('insurance pricing charges 300', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(patientToken, { appointmentId, pricingType: 'insurance', cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(300);
  });

  test('paying twice for the same appointment fails', async () => {
    const appointmentId = await newAppointment();
    await pay(patientToken, { appointmentId, cardToken: 'tok_ok' });
    const res = await pay(patientToken, { appointmentId, cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Appointment already paid');
  });

  test('a declined card returns 402 and the patient can retry', async () => {
    const appointmentId = await newAppointment();

    const declined = await pay(patientToken, { appointmentId, cardToken: 'tok_declined' });
    expect(declined.statusCode).toBe(402);
    expect(declined.body.error).toBe('Payment failed');

    const retry = await pay(patientToken, { appointmentId, cardToken: 'tok_ok' });
    expect(retry.statusCode).toBe(201);
  });

  test('another patient cannot pay for it', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(otherPatientToken, { appointmentId, cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(403);
  });

  test('a cancelled appointment cannot be paid', async () => {
    const appointmentId = await newAppointment();
    await request(app)
      .delete(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${patientToken}`);

    const res = await pay(patientToken, { appointmentId, cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Cannot pay for a cancelled appointment');
  });

  test('an invalid pricing type returns 400', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(patientToken, { appointmentId, pricingType: 'vip', cardToken: 'tok_ok' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Invalid pricing type');
  });

  test('a missing card token returns 400', async () => {
    const appointmentId = await newAppointment();
    const res = await pay(patientToken, { appointmentId, pricingType: 'standard' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Card token is required');
  });

  test('an unknown appointment returns 404', async () => {
    const res = await pay(patientToken, { appointmentId: 9999, cardToken: 'tok_ok' });
    expect(res.statusCode).toBe(404);
  });
});