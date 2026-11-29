const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');

describe('UserRepository (real in-memory SQLite)', () => {
  let repo;

  beforeEach(() => {
    repo = new UserRepository(createDatabase(':memory:'));
  });

  const data = { name: 'Rina', email: 'rina@example.com', passwordHash: 'hash', role: 'patient' };

  test('create returns the saved user with an id', () => {
    const user = repo.create(data);
    expect(user.id).toBeDefined();
    expect(user.email).toBe('rina@example.com');
  });

  test('findByEmail returns the stored user', () => {
    repo.create(data);
    const found = repo.findByEmail('rina@example.com');
    expect(found.name).toBe('Rina');
    expect(found.passwordHash).toBe('hash');
  });

  test('findByEmail returns undefined when there is no match', () => {
    expect(repo.findByEmail('nobody@example.com')).toBeUndefined();
  });

  test('email must be unique', () => {
    repo.create(data);
    expect(() => repo.create(data)).toThrow();
  });
});