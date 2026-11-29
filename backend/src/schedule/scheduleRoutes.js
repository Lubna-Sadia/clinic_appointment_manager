const express = require('express');
const { authenticate, requireRole } = require('../auth/authMiddleware');

function statusFor(err) {
  return err.message === 'Doctor not found' ? 404 : 400;
}

function createScheduleRouter(scheduleService, secret) {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(scheduleService.listDoctors());
  });

  router.post('/', authenticate(secret), requireRole('admin'), (req, res) => {
    try {
      res.status(201).json(scheduleService.addDoctor(req.body));
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/:id/slots', (req, res) => {
    try {
      res.json(scheduleService.listAvailableSlots(Number(req.params.id)));
    } catch (err) {
      res.status(statusFor(err)).json({ error: err.message });
    }
  });

  router.post('/:id/slots', authenticate(secret), requireRole('admin'), (req, res) => {
    try {
      const slot = scheduleService.addSlot(Number(req.params.id), req.body.startTime);
      res.status(201).json(slot);
    } catch (err) {
      res.status(statusFor(err)).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createScheduleRouter;