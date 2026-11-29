const jwt = require('jsonwebtoken');
const { authenticate, requireRole } = require('../src/auth/authMiddleware');

function makeRes() {
  return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

describe('authenticate', () => {
  const secret = 'test-secret';

  test('rejects a request without a token', () => {
    const res = makeRes();
    const next = jest.fn();
    authenticate(secret)({ headers: {} }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('rejects an invalid token', () => {
    const res = makeRes();
    const next = jest.fn();
    authenticate(secret)({ headers: { authorization: 'Bearer garbage' } }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('accepts a valid token and attaches the user', () => {
    const token = jwt.sign({ id: 3, role: 'admin' }, secret);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = jest.fn();

    authenticate(secret)(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user.id).toBe(3);
    expect(req.user.role).toBe('admin');
  });
});

describe('requireRole', () => {
  test('blocks a user with the wrong role', () => {
    const res = makeRes();
    const next = jest.fn();
    requireRole('admin')({ user: { role: 'patient' } }, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('allows a user with the right role', () => {
    const res = makeRes();
    const next = jest.fn();
    requireRole('admin')({ user: { role: 'admin' } }, res, next);

    expect(next).toHaveBeenCalled();
  });

  test('blocks a request with no user at all', () => {
    const res = makeRes();
    const next = jest.fn();
    requireRole('admin')({}, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
  });
});