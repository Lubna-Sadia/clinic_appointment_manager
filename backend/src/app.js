const express = require('express');
const createDatabase = require('./db/database');
const UserRepository = require('./auth/UserRepository');
const AuthService = require('./auth/AuthService');
const createAuthRouter = require('./auth/authRoutes');

// Tests use an in-memory DB by default; server.js sets a real file.
const db = createDatabase(process.env.DB_FILE || ':memory:');
const userRepository = new UserRepository(db);
const authService = new AuthService(userRepository);

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', createAuthRouter(authService));

module.exports = app;