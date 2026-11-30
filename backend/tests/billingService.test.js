const BillingService = require('../src/billing/BillingService');

function makeMocks() {
  const billingRepo = { create: jest.fn(), findPaidByAppointment: jest.fn() };
  const bookingRepo = { findById: jest.fn() };
  const scheduleRepo = { findDoctorById: jest.fn() };
  const gateway = { pay: jest.fn() };

  bookingRepo.findById.mockReturnValue({
    id: 1, patientId: 5, doctorId: 2, slotId: 10, status: 'booked',
  });
  scheduleRepo.findDoctorById.mockReturnValue({ id: 2, fee: 1000 });
  billingRepo.findPaidByAppointment.mockReturnValue(undefined);
  gateway.pay.mockReturnValue({ success: true, transactionId: 'ch_1' });
  billingRepo.create.mockImplementation((p) => ({ id: 1, ...p }));

  const service = new BillingService(billingRepo, bookingRepo, scheduleRepo, gateway);
  return { service, billingRepo, bookingRepo, scheduleRepo, gateway };
}

const patient = { id: 5, role: 'patient' };

describe('BillingService.charge: pricing strategies', () => {
  test('standard pricing charges the full doctor fee', () => {
    const { service, gateway, billingRepo } = makeMocks();

    const payment = service.charge(1, patient, { pricingType: 'standard', cardToken: 'tok_ok' });

    expect(gateway.pay).toHaveBeenCalledWith(1000, { cardToken: 'tok_ok' });
    expect(billingRepo.create).toHaveBeenCalledWith({
      appointmentId: 1, amount: 1000, pricingType: 'standard', status: 'paid', transactionId: 'ch_1',
    });
    expect(payment.status).toBe('paid');
  });

  test('senior pricing charges 80% of the fee', () => {
    const { service, gateway } = makeMocks();

    service.charge(1, patient, { pricingType: 'senior', cardToken: 'tok_ok' });

    expect(gateway.pay).toHaveBeenCalledWith(800, { cardToken: 'tok_ok' });
  });

  test('insurance pricing charges 30% of the fee', () => {
    const { service, gateway } = makeMocks();

    service.charge(1, patient, { pricingType: 'insurance', cardToken: 'tok_ok' });

    expect(gateway.pay).toHaveBeenCalledWith(300, { cardToken: 'tok_ok' });
  });

  test('defaults to standard pricing when none is given', () => {
    const { service, gateway } = makeMocks();

    service.charge(1, patient, { cardToken: 'tok_ok' });

    expect(gateway.pay).toHaveBeenCalledWith(1000, { cardToken: 'tok_ok' });
  });
});

describe('BillingService.charge: payment failures', () => {
  test('a declined card records a failed payment and throws', () => {
    const { service, gateway, billingRepo } = makeMocks();
    gateway.pay.mockReturnValue({ success: false, transactionId: null });

    expect(() => service.charge(1, patient, { cardToken: 'tok_declined' })).toThrow('Payment failed');
    expect(billingRepo.create).toHaveBeenCalledWith({
      appointmentId: 1, amount: 1000, pricingType: 'standard', status: 'failed', transactionId: null,
    });
  });

  test('a gateway crash (network down) is treated as a failed payment', () => {
    const { service, gateway, billingRepo } = makeMocks();
    gateway.pay.mockImplementation(() => { throw new Error('network timeout'); });

    expect(() => service.charge(1, patient, { cardToken: 'tok_ok' })).toThrow('Payment failed');
    expect(billingRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'failed' })
    );
  });
});

describe('BillingService.charge: validation (gateway must never be called)', () => {
  test('rejects an invalid appointment id', () => {
    const { service, gateway } = makeMocks();
    expect(() => service.charge('abc', patient, { cardToken: 'tok_ok' })).toThrow(
      'A valid appointmentId is required'
    );
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects an unknown appointment', () => {
    const { service, bookingRepo, gateway } = makeMocks();
    bookingRepo.findById.mockReturnValue(undefined);

    expect(() => service.charge(99, patient, { cardToken: 'tok_ok' })).toThrow('Appointment not found');
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects a patient paying for someone else\'s appointment', () => {
    const { service, gateway } = makeMocks();

    expect(() => service.charge(1, { id: 6, role: 'patient' }, { cardToken: 'tok_ok' })).toThrow(
      'Not allowed to pay for this appointment'
    );
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects a cancelled appointment', () => {
    const { service, bookingRepo, gateway } = makeMocks();
    bookingRepo.findById.mockReturnValue({ id: 1, patientId: 5, doctorId: 2, status: 'cancelled' });

    expect(() => service.charge(1, patient, { cardToken: 'tok_ok' })).toThrow(
      'Cannot pay for a cancelled appointment'
    );
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects an appointment that is already paid', () => {
    const { service, billingRepo, gateway } = makeMocks();
    billingRepo.findPaidByAppointment.mockReturnValue({ id: 3, status: 'paid' });

    expect(() => service.charge(1, patient, { cardToken: 'tok_ok' })).toThrow('Appointment already paid');
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects an unknown pricing type', () => {
    const { service, gateway } = makeMocks();

    expect(() => service.charge(1, patient, { pricingType: 'vip', cardToken: 'tok_ok' })).toThrow(
      'Invalid pricing type'
    );
    expect(gateway.pay).not.toHaveBeenCalled();
  });

  test('rejects a missing card token', () => {
    const { service, gateway } = makeMocks();

    expect(() => service.charge(1, patient, { pricingType: 'standard' })).toThrow(
      'Card token is required'
    );
    expect(gateway.pay).not.toHaveBeenCalled();
  });
});