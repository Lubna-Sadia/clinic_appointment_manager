// How to find the patient's contact detail for each channel.
const CONTACT = {
  email: (user) => user.email,
  sms: (user) => user.phone,
};

// This class is an Observer: BookingService calls update() when something happens.
class NotificationService {
  constructor({
    notifierFactory,
    userRepository,
    scheduleRepository,
    notificationRepository,
    channels = ['email'],
  }) {
    this.notifierFactory = notifierFactory;
    this.userRepository = userRepository;
    this.scheduleRepository = scheduleRepository;
    this.notificationRepository = notificationRepository;
    this.channels = channels;
  }

  update(event, appointment) {
    if (event !== 'AppointmentBooked' && event !== 'AppointmentCancelled') {
      return;
    }

    const user = this.userRepository.findById(appointment.patientId);
    if (!user) {
      return;
    }

    const message = this.buildMessage(event, appointment, user);

    this.channels.forEach((channel) => {
      const getContact = CONTACT[channel];
      const to = getContact ? getContact(user) : undefined;
      if (!to) {
        return;
      }

      let status = 'sent';
      try {
        this.notifierFactory.create(channel).send(to, message);
      } catch (err) {
        status = 'failed';
      }

      this.notificationRepository.create({
        userId: user.id,
        appointmentId: appointment.id,
        channel,
        message,
        status,
      });
    });
  }

  buildMessage(event, appointment, user) {
    const doctor = this.scheduleRepository.findDoctorById(appointment.doctorId);
    const slot = this.scheduleRepository.findSlotById(appointment.slotId);
    const doctorName = doctor ? doctor.name : 'your doctor';
    const when = slot ? slot.startTime : 'the scheduled time';

    if (event === 'AppointmentBooked') {
      return `Hello ${user.name}, your appointment with ${doctorName} on ${when} is confirmed.`;
    }
    return `Hello ${user.name}, your appointment with ${doctorName} on ${when} has been cancelled.`;
  }

  listForUser(userId) {
    return this.notificationRepository.listByUser(userId);
  }
}

module.exports = NotificationService;