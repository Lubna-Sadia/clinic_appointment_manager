const express = require('express');
const { authenticate, requireRole } = require('../auth/authMiddleware');

function statusFor(err) {
  if (err.message === 'Slot not found' || err.message === 'Appointment not found') return 404;
  if (err.message === 'Not allowed to cancel this appointment') return 403;
  return 400;
}

function createBookingRouter(bookingService, secret) {
  const router = express.Router();
  router.use(authenticate(secret));

  router.post('/', requireRole('patient'), (req, res) => {
    try {
      const appointment = bookingService.book(req.user.id, req.body.slotId);
      res.status(201).json(appointment);
    } catch (err) {
      res.status(statusFor(err)).json({ error: err.message });
    }
  });

  router.get('/mine', requireRole('patient'), (req, res) => {
    res.json(bookingService.listForPatient(req.user.id));
  });

  router.delete('/:id', requireRole('patient', 'admin'), (req, res) => {
    try {
      const cancelled = bookingService.cancel(Number(req.params.id), req.user);
      res.json(cancelled);
    } catch (err) {
      res.status(statusFor(err)).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createBookingRouter;