const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AuthService = require('../src/auth/AuthService');

function makeMockRepo() {
  return {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };
}

const validUser = {
  name: 'Rina',
  email: 'rina@example.com',
  password: 'secret123',
  role: 'patient',
};

describe('AuthService.register', () => {
  test('stores a hashed password, never the plain one', async () => {
    const repo = makeMockRepo();
    repo.create.mockImplementation((u) => ({ id: 1, ...u }));
    const service = new AuthService(repo, 'test-secret');

    const result = await service.register(validUser);

    const saved = repo.create.mock.calls[0][0];
    expect(saved.passwordHash).not.toBe('secret123');
    expect(saved.passwordHash.length).toBeGreaterThan(20);
    expect(result).not.toHaveProperty('passwordHash');
    expect(result.email).toBe('rina@example.com');
  });

  test('rejects a duplicate email', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockReturnValue({ id: 5, email: 'rina@example.com' });
    const service = new AuthService(repo, 'test-secret');

    await expect(service.register(validUser)).rejects.toThrow('Email already registered');
    expect(repo.create).not.toHaveBeenCalled();
  });

  test('rejects missing fields', async () => {
    const service = new AuthService(makeMockRepo(), 'test-secret');
    await expect(service.register({ email: 'a@b.com' })).rejects.toThrow(
      'Name, email and password are required'
    );
  });

  test('rejects an invalid role', async () => {
    const service = new AuthService(makeMockRepo(), 'test-secret');
    await expect(service.register({ ...validUser, role: 'hacker' })).rejects.toThrow('Invalid role');
  });

  test('rejects a short password', async () => {
    const service = new AuthService(makeMockRepo(), 'test-secret');
    await expect(service.register({ ...validUser, password: '123' })).rejects.toThrow(
      'Password must be at least 6 characters'
    );
  });
});

describe('AuthService.login', () => {
  test('returns a token containing the user id and role', async () => {
    const repo = makeMockRepo();
    const hash = await bcrypt.hash('secret123', 4);
    repo.findByEmail.mockReturnValue({
      id: 7, name: 'Rina', email: 'rina@example.com', passwordHash: hash, role: 'doctor',
    });
    const service = new AuthService(repo, 'test-secret');

    const result = await service.login('rina@example.com', 'secret123');

    const decoded = jwt.verify(result.token, 'test-secret');
    expect(decoded.id).toBe(7);
    expect(decoded.role).toBe('doctor');
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  test('rejects a wrong password', async () => {
    const repo = makeMockRepo();
    const hash = await bcrypt.hash('secret123', 4);
    repo.findByEmail.mockReturnValue({ id: 1, email: 'rina@example.com', passwordHash: hash, role: 'patient' });
    const service = new AuthService(repo, 'test-secret');

    await expect(service.login('rina@example.com', 'wrongpass')).rejects.toThrow(
      'Invalid email or password'
    );
  });

  test('rejects an unknown email', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockReturnValue(undefined);
    const service = new AuthService(repo, 'test-secret');

    await expect(service.login('nobody@example.com', 'secret123')).rejects.toThrow(
      'Invalid email or password'
    );
  });
});