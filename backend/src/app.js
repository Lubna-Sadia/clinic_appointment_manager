const express = require('express');
const createDatabase = require('./db/database');
const UserRepository = require('./auth/UserRepository');
const AuthService = require('./auth/AuthService');
const createAuthRouter = require('./auth/authRoutes');
const ScheduleRepository = require('./schedule/ScheduleRepository');
const ScheduleService = require('./schedule/ScheduleService');
const createScheduleRouter = require('./schedule/scheduleRoutes');
const BookingRepository = require('./booking/BookingRepository');
const BookingService = require('./booking/BookingService');
const createBookingRouter = require('./booking/bookingRoutes');
const FakePaymentSDK = require('./billing/payment/FakePaymentSDK');
const PaymentGatewayAdapter = require('./billing/payment/PaymentGatewayAdapter');
const BillingRepository = require('./billing/BillingRepository');
const BillingService = require('./billing/BillingService');
const createBillingRouter = require('./billing/billingRoutes');
const NotifierFactory = require('./notifications/NotifierFactory');
const FakeTransport = require('./notifications/FakeTransport');
const NotificationRepository = require('./notifications/NotificationRepository');
const NotificationService = require('./notifications/NotificationService');
const createNotificationRouter = require('./notifications/notificationRoutes');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// Tests use an in-memory DB by default; server.js sets a real file.
const db = createDatabase(process.env.DB_FILE || ':memory:');
const userRepository = new UserRepository(db);
const authService = new AuthService(userRepository, JWT_SECRET);
const scheduleRepository = new ScheduleRepository(db);
const scheduleService = new ScheduleService(scheduleRepository);
const bookingRepository = new BookingRepository(db);
const bookingService = new BookingService(bookingRepository, scheduleRepository);
const paymentGateway = new PaymentGatewayAdapter(new FakePaymentSDK());
const billingRepository = new BillingRepository(db);
const billingService = new BillingService(
  billingRepository,
  bookingRepository,
  scheduleRepository,
  paymentGateway
);

// Notifications: printed to the console when the server runs, silent during tests.
const logNotifications = process.env.NODE_ENV !== 'test';
const notifierFactory = new NotifierFactory({
  email: new FakeTransport('EMAIL', { log: logNotifications }),
  sms: new FakeTransport('SMS', { log: logNotifications }),
});
const notificationRepository = new NotificationRepository(db);
const notificationService = new NotificationService({
  notifierFactory,
  userRepository,
  scheduleRepository,
  notificationRepository,
  channels: ['email'],
});

// Observer wiring: the booking code does not know the notifier exists.
bookingService.subscribe(notificationService);

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', createAuthRouter(authService));
app.use('/doctors', createScheduleRouter(scheduleService, JWT_SECRET));
app.use('/appointments', createBookingRouter(bookingService, JWT_SECRET));
app.use('/payments', createBillingRouter(billingService, JWT_SECRET));
app.use('/notifications', createNotificationRouter(notificationService, JWT_SECRET));

module.exports = app;