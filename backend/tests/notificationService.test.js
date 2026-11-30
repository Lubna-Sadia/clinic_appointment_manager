const NotificationService = require('../src/notifications/NotificationService');

function makeMocks(options = {}) {
  const notifier = { send: jest.fn() };
  const notifierFactory = { create: jest.fn().mockReturnValue(notifier) };
  const userRepository = {
    findById: jest.fn().mockReturnValue(
      options.user || { id: 5, name: 'Rina', email: 'rina@example.com' }
    ),
  };
  const scheduleRepository = {
    findDoctorById: jest.fn().mockReturnValue({ id: 2, name: 'Dr. Karim' }),
    findSlotById: jest.fn().mockReturnValue({ id: 10, startTime: '2026-12-01T10:00:00' }),
  };
  const notificationRepository = { create: jest.fn(), listByUser: jest.fn() };

  const service = new NotificationService({
    notifierFactory,
    userRepository,
    scheduleRepository,
    notificationRepository,
    channels: options.channels,
  });
  return { service, notifier, notifierFactory, userRepository, notificationRepository };
}

const appointment = { id: 1, patientId: 5, doctorId: 2, slotId: 10, status: 'booked' };

describe('NotificationService.update (acts as an Observer)', () => {
  test('sends a confirmation by email when an appointment is booked', () => {
    const { service, notifier, notifierFactory, notificationRepository } = makeMocks();

    service.update('AppointmentBooked', appointment);

    expect(notifierFactory.create).toHaveBeenCalledWith('email');
    expect(notifier.send).toHaveBeenCalledWith(
      'rina@example.com',
      expect.stringContaining('confirmed')
    );
    expect(notificationRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 5, appointmentId: 1, channel: 'email', status: 'sent',
      })
    );
  });

  test('the message mentions the doctor and the time', () => {
    const { service, notifier } = makeMocks();

    service.update('AppointmentBooked', appointment);

    const message = notifier.send.mock.calls[0][1];
    expect(message).toContain('Dr. Karim');
    expect(message).toContain('2026-12-01T10:00:00');
    expect(message).toContain('Rina');
  });

  test('sends a cancellation message when an appointment is cancelled', () => {
    const { service, notifier } = makeMocks();

    service.update('AppointmentCancelled', { ...appointment, status: 'cancelled' });

    expect(notifier.send).toHaveBeenCalledWith(
      'rina@example.com',
      expect.stringContaining('cancelled')
    );
  });

  test('ignores events it does not know', () => {
    const { service, notifierFactory, notificationRepository } = makeMocks();

    service.update('SomethingElse', appointment);

    expect(notifierFactory.create).not.toHaveBeenCalled();
    expect(notificationRepository.create).not.toHaveBeenCalled();
  });

  test('a failing notifier is recorded as failed and does not throw', () => {
    const { service, notifier, notificationRepository } = makeMocks();
    notifier.send.mockImplementation(() => { throw new Error('mail server down'); });

    expect(() => service.update('AppointmentBooked', appointment)).not.toThrow();
    expect(notificationRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'failed', channel: 'email' })
    );
  });

  test('does nothing when the patient no longer exists', () => {
    const { service, notifier, userRepository } = makeMocks();
    userRepository.findById.mockReturnValue(undefined);

    expect(() => service.update('AppointmentBooked', appointment)).not.toThrow();
    expect(notifier.send).not.toHaveBeenCalled();
  });

  test('uses every configured channel when the contact exists', () => {
    const user = { id: 5, name: 'Rina', email: 'rina@example.com', phone: '01700000000' };
    const { service, notifier, notifierFactory } = makeMocks({ user, channels: ['email', 'sms'] });

    service.update('AppointmentBooked', appointment);

    expect(notifierFactory.create).toHaveBeenCalledWith('email');
    expect(notifierFactory.create).toHaveBeenCalledWith('sms');
    expect(notifier.send).toHaveBeenCalledTimes(2);
    expect(notifier.send).toHaveBeenCalledWith('01700000000', expect.any(String));
  });

  test('skips a channel when the patient has no contact for it', () => {
    const { service, notifier, notifierFactory } = makeMocks({ channels: ['sms'] });

    service.update('AppointmentBooked', appointment);

    expect(notifierFactory.create).not.toHaveBeenCalled();
    expect(notifier.send).not.toHaveBeenCalled();
  });
});

describe('NotificationService.listForUser', () => {
  test('returns the notifications of that user', () => {
    const { service, notificationRepository } = makeMocks();
    notificationRepository.listByUser.mockReturnValue([{ id: 1 }]);

    expect(service.listForUser(5)).toEqual([{ id: 1 }]);
    expect(notificationRepository.listByUser).toHaveBeenCalledWith(5);
  });
});