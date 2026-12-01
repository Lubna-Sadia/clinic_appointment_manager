class Notifier {
  constructor(transport, channel) {
    this.transport = transport;
    this.channel = channel;
  }

  validate(to, message) {
    if (!to) {
      throw new Error('Recipient is required');
    }
    if (!message) {
      throw new Error('Message is required');
    }
  }

  send(to, message) {
    this.validate(to, message);
    this.transport.deliver(to, message);
    return true;
  }
}

module.exports = Notifier;