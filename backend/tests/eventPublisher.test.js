const EventPublisher = require('../src/booking/EventPublisher');

describe('EventPublisher (Observer pattern)', () => {
  test('notifies every subscribed observer', () => {
    const publisher = new EventPublisher();
    const a = { update: jest.fn() };
    const b = { update: jest.fn() };
    publisher.subscribe(a);
    publisher.subscribe(b);

    publisher.notify('SomethingHappened', { id: 1 });

    expect(a.update).toHaveBeenCalledWith('SomethingHappened', { id: 1 });
    expect(b.update).toHaveBeenCalledWith('SomethingHappened', { id: 1 });
  });

  test('an unsubscribed observer is no longer notified', () => {
    const publisher = new EventPublisher();
    const a = { update: jest.fn() };
    publisher.subscribe(a);
    publisher.unsubscribe(a);

    publisher.notify('SomethingHappened', {});

    expect(a.update).not.toHaveBeenCalled();
  });

  test('rejects an observer without an update method', () => {
    const publisher = new EventPublisher();
    expect(() => publisher.subscribe({})).toThrow('Observer must have an update(event, data) method');
    expect(() => publisher.subscribe(null)).toThrow('Observer must have an update(event, data) method');
  });

  test('a failing observer does not stop the others', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const publisher = new EventPublisher();
    const broken = { update: jest.fn(() => { throw new Error('boom'); }) };
    const healthy = { update: jest.fn() };
    publisher.subscribe(broken);
    publisher.subscribe(healthy);

    expect(() => publisher.notify('Event', {})).not.toThrow();
    expect(healthy.update).toHaveBeenCalled();

    spy.mockRestore();
  });
});