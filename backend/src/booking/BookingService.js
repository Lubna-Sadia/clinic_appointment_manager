const EventPublisher = require('./EventPublisher');

class BookingService extends EventPublisher {
  constructor(bookingRepository, scheduleRepository) {
    super();
    this.bookingRepository = bookingRepository;
    this.scheduleRepository = scheduleRepository;
  }

  book(patientId, slotId) {
    if (!Number.isInteger(slotId)) {
      throw new Error('A valid slotId is required');
    }

    const slot = this.scheduleRepository.findSlotById(slotId);
    if (!slot) {
      throw new Error('Slot not found');
    }
    if (slot.isBooked) {
      throw new Error('Slot already booked');
    }

    this.scheduleRepository.setSlotBooked(slotId, true);
    const appointment = this.bookingRepository.create({
      patientId,
      doctorId: slot.doctorId,
      slotId,
    });

    this.notify('AppointmentBooked', appointment);
    return appointment;
  }

  cancel(appointmentId, user) {
    const appointment = this.bookingRepository.findById(appointmentId);
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    if (user.role !== 'admin' && appointment.patientId !== user.id) {
      throw new Error('Not allowed to cancel this appointment');
    }
    if (appointment.status === 'cancelled') {
      throw new Error('Appointment already cancelled');
    }

    this.bookingRepository.updateStatus(appointmentId, 'cancelled');
    this.scheduleRepository.setSlotBooked(appointment.slotId, false);

    const cancelled = { ...appointment, status: 'cancelled' };
    this.notify('AppointmentCancelled', cancelled);
    return cancelled;
  }

  listForPatient(patientId) {
    return this.bookingRepository.listByPatient(patientId);
  }
}

module.exports = BookingService;