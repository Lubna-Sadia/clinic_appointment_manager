const PricingCalculator = require('./pricing/PricingCalculator');
const StandardPricing = require('./pricing/StandardPricing');
const SeniorPricing = require('./pricing/SeniorPricing');
const InsurancePricing = require('./pricing/InsurancePricing');

const STRATEGIES = {
  standard: StandardPricing,
  senior: SeniorPricing,
  insurance: InsurancePricing,
};

class BillingService {
  constructor(billingRepository, bookingRepository, scheduleRepository, paymentGateway) {
    this.billingRepository = billingRepository;
    this.bookingRepository = bookingRepository;
    this.scheduleRepository = scheduleRepository;
    this.paymentGateway = paymentGateway;
  }

  charge(appointmentId, user, { pricingType = 'standard', cardToken } = {}) {
    if (!Number.isInteger(appointmentId)) {
      throw new Error('A valid appointmentId is required');
    }

    const appointment = this.bookingRepository.findById(appointmentId);
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    if (appointment.patientId !== user.id) {
      throw new Error('Not allowed to pay for this appointment');
    }
    if (appointment.status === 'cancelled') {
      throw new Error('Cannot pay for a cancelled appointment');
    }
    if (this.billingRepository.findPaidByAppointment(appointmentId)) {
      throw new Error('Appointment already paid');
    }
    if (!Object.prototype.hasOwnProperty.call(STRATEGIES, pricingType)) {
      throw new Error('Invalid pricing type');
    }
    if (!cardToken) {
      throw new Error('Card token is required');
    }

    const doctor = this.scheduleRepository.findDoctorById(appointment.doctorId);
    const calculator = new PricingCalculator(new STRATEGIES[pricingType]());
    const amount = calculator.getFee(doctor.fee);

    let result;
    try {
      result = this.paymentGateway.pay(amount, { cardToken });
    } catch (err) {
      // A crashing gateway (for example network down) counts as a failed payment.
      result = { success: false, transactionId: null };
    }

    if (!result.success) {
      this.billingRepository.create({
        appointmentId, amount, pricingType, status: 'failed', transactionId: null,
      });
      throw new Error('Payment failed');
    }

    return this.billingRepository.create({
      appointmentId, amount, pricingType, status: 'paid', transactionId: result.transactionId,
    });
  }
}

module.exports = BillingService;