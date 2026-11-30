const NotifierFactory = require('../src/notifications/NotifierFactory');
const EmailNotifier = require('../src/notifications/EmailNotifier');
const SmsNotifier = require('../src/notifications/SmsNotifier');

describe('NotifierFactory (Factory pattern)', () => {
  const makeTransports = () => ({
    email: { deliver: jest.fn() },
    sms: { deliver: jest.fn() },
  });

  test('creates an EmailNotifier for "email"', () => {
    const factory = new NotifierFactory(makeTransports());
    expect(factory.create('email')).toBeInstanceOf(EmailNotifier);
  });

  test('creates an SmsNotifier for "sms"', () => {
    const factory = new NotifierFactory(makeTransports());
    expect(factory.create('sms')).toBeInstanceOf(SmsNotifier);
  });

  test('throws for an unknown type', () => {
    const factory = new NotifierFactory(makeTransports());
    expect(() => factory.create('push')).toThrow('Unknown notifier type: push');
  });

  test('the created notifiers use the transports given to the factory', () => {
    const transports = makeTransports();
    const factory = new NotifierFactory(transports);

    factory.create('email').send('a@b.com', 'hi');
    factory.create('sms').send('0170', 'hi');

    expect(transports.email.deliver).toHaveBeenCalledWith('a@b.com', 'hi');
    expect(transports.sms.deliver).toHaveBeenCalledWith('0170', 'hi');
  });

  test('works with its default fake transports', () => {
    const factory = new NotifierFactory();
    expect(factory.create('email').send('a@b.com', 'hi')).toBe(true);
  });
});