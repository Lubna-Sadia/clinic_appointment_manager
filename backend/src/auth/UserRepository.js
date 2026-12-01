function mapUser(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

class UserRepository {
  constructor(db) {
    this.db = db;
  }

  create({ name, email, passwordHash, role }) {
    const info = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(name, email, passwordHash, role);
    return { id: Number(info.lastInsertRowid), name, email, passwordHash, role };
  }

  findByEmail(email) {
    return mapUser(this.db.prepare('SELECT * FROM users WHERE email = ?').get(email));
  }

  findById(id) {
    return mapUser(this.db.prepare('SELECT * FROM users WHERE id = ?').get(id));
  }
}

module.exports = UserRepository;