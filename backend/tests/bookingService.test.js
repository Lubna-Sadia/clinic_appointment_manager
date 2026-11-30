const BookingService = require('../src/booking/BookingService');

function makeMocks() {
  const bookingRepo = {
    create: jest.fn(),
    findById: jest.fn(),
    listByPatient: jest.fn(),
    updateStatus: jest.fn(),
  };
  const scheduleRepo = {
    findSlotById: jest.fn(),
    setSlotBooked: jest.fn(),
  };
  return { bookingRepo, scheduleRepo };
}

const freeSlot = { id: 10, doctorId: 2, startTime: '2026-12-01T10:00:00', isBooked: false };
const bookedAppointment = { id: 1, patientId: 5, doctorId: 2, slotId: 10, status: 'booked' };

describe('BookingService.book', () => {
  test('books a free slot, marks it booked and notifies observers', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    scheduleRepo.findSlotById.mockReturnValue(freeSlot);
    bookingRepo.create.mockReturnValue(bookedAppointment);
    const service = new BookingService(bookingRepo, scheduleRepo);
    const observer = { update: jest.fn() };
    service.subscribe(observer);

    const result = service.book(5, 10);

    expect(scheduleRepo.setSlotBooked).toHaveBeenCalledWith(10, true);
    expect(bookingRepo.create).toHaveBeenCalledWith({ patientId: 5, doctorId: 2, slotId: 10 });
    expect(result).toEqual(bookedAppointment);
    expect(observer.update).toHaveBeenCalledWith('AppointmentBooked', bookedAppointment);
  });

  test('rejects an unknown slot', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    scheduleRepo.findSlotById.mockReturnValue(undefined);
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.book(5, 999)).toThrow('Slot not found');
    expect(bookingRepo.create).not.toHaveBeenCalled();
  });

  test('rejects a slot that is already booked', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    scheduleRepo.findSlotById.mockReturnValue({ ...freeSlot, isBooked: true });
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.book(5, 10)).toThrow('Slot already booked');
    expect(bookingRepo.create).not.toHaveBeenCalled();
    expect(scheduleRepo.setSlotBooked).not.toHaveBeenCalled();
  });

  test('rejects a slot id that is not an integer', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.book(5, 'abc')).toThrow('A valid slotId is required');
  });

  test('a failing observer does not break the booking', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { bookingRepo, scheduleRepo } = makeMocks();
    scheduleRepo.findSlotById.mockReturnValue(freeSlot);
    bookingRepo.create.mockReturnValue(bookedAppointment);
    const service = new BookingService(bookingRepo, scheduleRepo);
    service.subscribe({ update: () => { throw new Error('notifier down'); } });

    expect(service.book(5, 10)).toEqual(bookedAppointment);

    spy.mockRestore();
  });
});

describe('BookingService.cancel', () => {
  test('the owner cancels: status changes, slot is freed, observers notified', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.findById.mockReturnValue(bookedAppointment);
    const service = new BookingService(bookingRepo, scheduleRepo);
    const observer = { update: jest.fn() };
    service.subscribe(observer);

    const result = service.cancel(1, { id: 5, role: 'patient' });

    expect(bookingRepo.updateStatus).toHaveBeenCalledWith(1, 'cancelled');
    expect(scheduleRepo.setSlotBooked).toHaveBeenCalledWith(10, false);
    expect(result.status).toBe('cancelled');
    expect(observer.update).toHaveBeenCalledWith('AppointmentCancelled', result);
  });

  test('an admin can cancel anyone\'s appointment', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.findById.mockReturnValue(bookedAppointment);
    const service = new BookingService(bookingRepo, scheduleRepo);

    const result = service.cancel(1, { id: 99, role: 'admin' });

    expect(result.status).toBe('cancelled');
  });

  test('another patient cannot cancel it', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.findById.mockReturnValue(bookedAppointment);
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.cancel(1, { id: 6, role: 'patient' })).toThrow(
      'Not allowed to cancel this appointment'
    );
    expect(bookingRepo.updateStatus).not.toHaveBeenCalled();
  });

  test('rejects an unknown appointment', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.findById.mockReturnValue(undefined);
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.cancel(404, { id: 5, role: 'patient' })).toThrow('Appointment not found');
  });

  test('rejects cancelling twice', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.findById.mockReturnValue({ ...bookedAppointment, status: 'cancelled' });
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(() => service.cancel(1, { id: 5, role: 'patient' })).toThrow(
      'Appointment already cancelled'
    );
    expect(scheduleRepo.setSlotBooked).not.toHaveBeenCalled();
  });
});

describe('BookingService.listForPatient', () => {
  test('returns the appointments of that patient', () => {
    const { bookingRepo, scheduleRepo } = makeMocks();
    bookingRepo.listByPatient.mockReturnValue([bookedAppointment]);
    const service = new BookingService(bookingRepo, scheduleRepo);

    expect(service.listForPatient(5)).toEqual([bookedAppointment]);
    expect(bookingRepo.listByPatient).toHaveBeenCalledWith(5);
  });
});