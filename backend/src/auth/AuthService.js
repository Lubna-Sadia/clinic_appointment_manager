const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const VALID_ROLES = ['patient', 'doctor', 'admin'];

class AuthService {
  constructor(userRepository, secret = process.env.JWT_SECRET || 'dev-secret-change-me') {
    this.userRepository = userRepository;
    this.secret = secret;
  }

  async register({ name, email, password, role = 'patient' }) {
    if (!name || !email || !password) {
      throw new Error('Name, email and password are required');
    }
    if (!VALID_ROLES.includes(role)) {
      throw new Error('Invalid role');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (this.userRepository.findByEmail(email)) {
      throw new Error('Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.userRepository.create({ name, email, passwordHash, role });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async login(email, password) {
    const user = this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new Error('Invalid email or password');
    }

    const token = jwt.sign({ id: user.id, role: user.role }, this.secret, { expiresIn: '2h' });
    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}

module.exports = AuthService;