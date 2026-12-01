const EmailNotifier = require('./EmailNotifier');
const SmsNotifier = require('./SmsNotifier');
const FakeTransport = require('./FakeTransport');

const shouldLog = process.env.NODE_ENV !== 'test';

// Factory: the one place that knows how to build each kind of notifier.
class NotifierFactory {
  constructor(
    transports = {
      email: new FakeTransport('EMAIL', { log: shouldLog }),
      sms: new FakeTransport('SMS', { log: shouldLog }),
    }
  ) {
    this.transports = transports;
  }

  create(kind) {
    switch (kind) {
      case 'email':
        return new EmailNotifier(this.transports.email);
      case 'sms':
        return new SmsNotifier(this.transports.sms);
      default:
        throw new Error(`Unknown notifier type: ${kind}`);
    }
  }
}

module.exports = NotifierFactory;