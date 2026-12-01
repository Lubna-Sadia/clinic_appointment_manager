const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');

describe('UserRepository.findById (real in-memory SQLite)', () => {
  test('returns the stored user', () => {
    const repo = new UserRepository(createDatabase(':memory:'));
    const created = repo.create({
      name: 'Rina', email: 'rina@example.com', passwordHash: 'hash', role: 'patient',
    });

    const found = repo.findById(created.id);

    expect(found.name).toBe('Rina');
    expect(found.email).toBe('rina@example.com');
    expect(found.role).toBe('patient');
  });

  test('returns undefined for an unknown id', () => {
    const repo = new UserRepository(createDatabase(':memory:'));
    expect(repo.findById(12345)).toBeUndefined();
  });
});