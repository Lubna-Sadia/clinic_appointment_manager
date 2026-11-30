// Subject in the Observer pattern: keeps a list of observers and notifies them.
class EventPublisher {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    if (!observer || typeof observer.update !== 'function') {
      throw new Error('Observer must have an update(event, data) method');
    }
    this.observers.push(observer);
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter((o) => o !== observer);
  }

  notify(event, data) {
    this.observers.forEach((observer) => {
      try {
        observer.update(event, data);
      } catch (err) {
        // One broken observer must never break the booking itself.
        console.error(`Observer failed on ${event}:`, err.message);
      }
    });
  }
}

module.exports = EventPublisher;