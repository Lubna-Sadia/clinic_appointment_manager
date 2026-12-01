const Notifier = require('./Notifier');

class EmailNotifier extends Notifier {
  constructor(transport) {
    super(transport, 'email');
  }
}

module.exports = EmailNotifier;