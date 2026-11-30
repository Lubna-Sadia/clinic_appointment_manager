const request = require('supertest');
const app = require('../src/app');

async function registerAndLogin(role, email) {
  await request(app)
    .post('/auth/register')
    .send({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

describe('Booking routes', () => {
  let adminToken;
  let patientToken;
  let otherPatientToken;
  let doctorId;
  let slotId;
  let appointmentId;

  beforeAll(async () => {
    adminToken = await registerAndLogin('admin', 'admin@example.com');
    patientToken = await registerAndLogin('patient', 'p1@example.com');
    otherPatientToken = await registerAndLogin('patient', 'p2@example.com');

    const doctor = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Karim', specialization: 'ENT', fee: 500 });
    doctorId = doctor.body.id;

    const slot = await request(app)
      .post(`/doctors/${doctorId}/slots`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startTime: '2026-12-01T10:00:00' });
    slotId = slot.body.id;
  });

  test('booking without a token is rejected', async () => {
    const res = await request(app).post('/appointments').send({ slotId });
    expect(res.statusCode).toBe(401);
  });

  test('an admin cannot book as a patient', async () => {
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ slotId });
    expect(res.statusCode).toBe(403);
  });

  test('a patient books a free slot', async () => {
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ slotId });
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('booked');
    appointmentId = res.body.id;
  });

  test('the booked slot disappears from the available list', async () => {
    const res = await request(app).get(`/doctors/${doctorId}/slots`);
    expect(res.body).toHaveLength(0);
  });

  test('booking the same slot again fails', async () => {
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${otherPatientToken}`)
      .send({ slotId });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Slot already booked');
  });

  test('booking an unknown slot returns 404', async () => {
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ slotId: 9999 });
    expect(res.statusCode).toBe(404);
  });

  test('GET /appointments/mine lists my appointments', async () => {
    const res = await request(app)
      .get('/appointments/mine')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('another patient cannot cancel it', async () => {
    const res = await request(app)
      .delete(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${otherPatientToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('the owner cancels and the slot becomes available again', async () => {
    const res = await request(app)
      .delete(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('cancelled');

    const slots = await request(app).get(`/doctors/${doctorId}/slots`);
    expect(slots.body).toHaveLength(1);
  });

  test('cancelling twice returns 400', async () => {
    const res = await request(app)
      .delete(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Appointment already cancelled');
  });

  test('cancelling an unknown appointment returns 404', async () => {
    const res = await request(app)
      .delete('/appointments/9999')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.statusCode).toBe(404);
  });
});