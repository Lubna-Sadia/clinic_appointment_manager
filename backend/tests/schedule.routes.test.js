const request = require('supertest');
const app = require('../src/app');

async function tokenFor(role, email) {
  await request(app)
    .post('/auth/register')
    .send({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

describe('Doctor and schedule routes', () => {
  let adminToken;
  let patientToken;
  let doctorId;

  beforeAll(async () => {
    adminToken = await tokenFor('admin', 'admin@example.com');
    patientToken = await tokenFor('patient', 'patient@example.com');
  });

  test('GET /doctors is public and starts empty', async () => {
    const res = await request(app).get('/doctors');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('POST /doctors without a token is rejected', async () => {
    const res = await request(app)
      .post('/doctors')
      .send({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
    expect(res.statusCode).toBe(401);
  });

  test('POST /doctors as a patient is forbidden', async () => {
    const res = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
    expect(res.statusCode).toBe(403);
  });

  test('POST /doctors as an admin creates a doctor', async () => {
    const res = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('Dr. Karim');
    doctorId = res.body.id;
  });

  test('POST /doctors with a bad fee returns 400', async () => {
    const res = await request(app)
      .post('/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. X', specialization: 'ENT', fee: -10 });
    expect(res.statusCode).toBe(400);
  });

  test('admin can add a slot, and anyone can see it', async () => {
    const add = await request(app)
      .post(`/doctors/${doctorId}/slots`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startTime: '2026-12-01T10:00:00' });
    expect(add.statusCode).toBe(201);

    const list = await request(app).get(`/doctors/${doctorId}/slots`);
    expect(list.statusCode).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].startTime).toBe('2026-12-01T10:00:00');
  });

  test('adding the same slot twice returns 400', async () => {
    const res = await request(app)
      .post(`/doctors/${doctorId}/slots`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startTime: '2026-12-01T10:00:00' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Slot already exists');
  });

  test('slots of an unknown doctor return 404', async () => {
    const res = await request(app).get('/doctors/9999/slots');
    expect(res.statusCode).toBe(404);
  });
});