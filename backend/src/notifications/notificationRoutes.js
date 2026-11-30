const express = require('express');
const { authenticate, requireRole } = require('../auth/authMiddleware');

function createNotificationRouter(notificationService, secret) {
  const router = express.Router();

  router.get('/mine', authenticate(secret), requireRole('patient'), (req, res) => {
    res.json(notificationService.listForUser(req.user.id));
  });

  return router;
}

module.exports = createNotificationRouter;