const Notifier = require('./Notifier');

const SMS_LIMIT = 160;

class SmsNotifier extends Notifier {
  constructor(transport) {
    super(transport, 'sms');
  }

  validate(to, message) {
    super.validate(to, message);
    if (message.length > SMS_LIMIT) {
      throw new Error('SMS message too long');
    }
  }
}

module.exports = SmsNotifier;