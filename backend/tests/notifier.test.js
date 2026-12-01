const EmailNotifier = require('../src/notifications/EmailNotifier');
const SmsNotifier = require('../src/notifications/SmsNotifier');
const FakeTransport = require('../src/notifications/FakeTransport');

describe('FakeTransport', () => {
  test('records delivered messages', () => {
    const transport = new FakeTransport('EMAIL', { log: false });

    transport.deliver('a@b.com', 'Hello');

    expect(transport.sent).toEqual([{ to: 'a@b.com', body: 'Hello' }]);
  });
});

describe('EmailNotifier (transport mocked)', () => {
  test('delivers the message through its transport', () => {
    const transport = { deliver: jest.fn() };
    const notifier = new EmailNotifier(transport);

    expect(notifier.send('rina@example.com', 'Hello')).toBe(true);
    expect(transport.deliver).toHaveBeenCalledWith('rina@example.com', 'Hello');
    expect(notifier.channel).toBe('email');
  });

  test('rejects a missing recipient', () => {
    const transport = { deliver: jest.fn() };
    expect(() => new EmailNotifier(transport).send('', 'Hello')).toThrow('Recipient is required');
    expect(transport.deliver).not.toHaveBeenCalled();
  });

  test('rejects a missing message', () => {
    const transport = { deliver: jest.fn() };
    expect(() => new EmailNotifier(transport).send('a@b.com', '')).toThrow('Message is required');
    expect(transport.deliver).not.toHaveBeenCalled();
  });
});

describe('SmsNotifier (transport mocked)', () => {
  test('delivers the message through its transport', () => {
    const transport = { deliver: jest.fn() };
    const notifier = new SmsNotifier(transport);

    expect(notifier.send('01700000000', 'Hello')).toBe(true);
    expect(transport.deliver).toHaveBeenCalledWith('01700000000', 'Hello');
    expect(notifier.channel).toBe('sms');
  });

  test('rejects a message longer than 160 characters', () => {
    const transport = { deliver: jest.fn() };
    const longMessage = 'x'.repeat(161);

    expect(() => new SmsNotifier(transport).send('01700000000', longMessage)).toThrow(
      'SMS message too long'
    );
    expect(transport.deliver).not.toHaveBeenCalled();
  });

  test('accepts exactly 160 characters', () => {
    const transport = { deliver: jest.fn() };
    expect(new SmsNotifier(transport).send('01700000000', 'x'.repeat(160))).toBe(true);
  });
});