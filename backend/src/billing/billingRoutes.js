const express = require('express');
const { authenticate, requireRole } = require('../auth/authMiddleware');

function statusFor(err) {
  if (err.message === 'Appointment not found') return 404;
  if (err.message === 'Not allowed to pay for this appointment') return 403;
  if (err.message === 'Payment failed') return 402;
  return 400;
}

function createBillingRouter(billingService, secret) {
  const router = express.Router();

  router.post('/', authenticate(secret), requireRole('patient'), (req, res) => {
    try {
      const payment = billingService.charge(Number(req.body.appointmentId), req.user, {
        pricingType: req.body.pricingType,
        cardToken: req.body.cardToken,
      });
      res.status(201).json(payment);
    } catch (err) {
      res.status(statusFor(err)).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createBillingRouter;