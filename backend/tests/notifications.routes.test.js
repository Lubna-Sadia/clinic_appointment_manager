const request = require('supertest');
const app = require('../src/app');

async function registerAndLogin(role, email) {
  await request(app)
    .post('/auth/register')
    .send({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

describe('Notification routes (booking events reach the notifier)', () => {
  let adminToken;
  let patientToken;
  let otherPatientToken;
  let appointmentId;

  beforeAll(async () => {
    adminToken = await registerAndLogin('admin', 'admin@example.com');
    patientToken = await registerAndLogin('patient', 'p1@example.com');
    otherPatientToken = await registerAndLogin('patient', 'p2@example.com');

    const doctor = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Karim', specialization: 'ENT', fee: 500 });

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

  test('listing notifications without a token is rejected', async () => {
    const res = await request(app).get('/notifications/mine');
    expect(res.statusCode).toBe(401);
  });

  test('an admin cannot use the patient notification list', async () => {
    const res = await request(app)
      .get('/notifications/mine')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('booking created a confirmation notification', async () => {
    const res = await request(app)
      .get('/notifications/mine')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].channel).toBe('email');
    expect(res.body[0].status).toBe('sent');
    expect(res.body[0].message).toContain('confirmed');
    expect(res.body[0].message).toContain('Dr. Karim');
  });

  test('cancelling adds a cancellation notification at the top', async () => {
    await request(app)
      .delete(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${patientToken}`);

    const res = await request(app)
      .get('/notifications/mine')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.body).toHaveLength(2);
    expect(res.body[0].message).toContain('cancelled');
  });

  test('another patient sees none of these notifications', async () => {
    const res = await request(app)
      .get('/notifications/mine')
      .set('Authorization', `Bearer ${otherPatientToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });
});