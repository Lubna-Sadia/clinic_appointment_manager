const request = require('supertest');
const app = require('../src/app');

describe('Auth routes', () => {
  const user = { name: 'Rina', email: 'rina@example.com', password: 'secret123', role: 'patient' };

  test('POST /auth/register creates a user without leaking the hash', async () => {
    const res = await request(app).post('/auth/register').send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body.email).toBe('rina@example.com');
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  test('registering the same email twice fails', async () => {
    const other = { ...user, email: 'dup@example.com' };
    await request(app).post('/auth/register').send(other);
    const res = await request(app).post('/auth/register').send(other);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email already registered');
  });

  test('POST /auth/login returns a token for correct credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'rina@example.com', password: 'secret123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('POST /auth/login rejects a wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'rina@example.com', password: 'wrongpass' });
    expect(res.statusCode).toBe(401);
  });
});