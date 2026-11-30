// Stands in for a real email or SMS provider. It only records (and optionally prints) messages.
class FakeTransport {
  constructor(label = 'FAKE', { log = true } = {}) {
    this.label = label;
    this.log = log;
    this.sent = [];
  }

  deliver(to, body) {
    this.sent.push({ to, body });
    if (this.log) {
      console.log(`[${this.label}] to ${to}: ${body}`);
    }
  }
}

module.exports = FakeTransport;