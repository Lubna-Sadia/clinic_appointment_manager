const PaymentGatewayAdapter = require('../src/billing/payment/PaymentGatewayAdapter');
const FakePaymentSDK = require('../src/billing/payment/FakePaymentSDK');

describe('PaymentGatewayAdapter (Adapter pattern, SDK mocked)', () => {
  test('converts the amount to cents before calling the SDK', () => {
    const sdk = { makeCharge: jest.fn().mockReturnValue({ status: 'succeeded', chargeId: 'ch_1' }) };
    const adapter = new PaymentGatewayAdapter(sdk);

    adapter.pay(800, { cardToken: 'tok_ok' });

    expect(sdk.makeCharge).toHaveBeenCalledWith({ amountInCents: 80000, cardToken: 'tok_ok' });
  });

  test('rounds fractional amounts correctly', () => {
    const sdk = { makeCharge: jest.fn().mockReturnValue({ status: 'succeeded', chargeId: 'ch_2' }) };
    const adapter = new PaymentGatewayAdapter(sdk);

    adapter.pay(10.99, { cardToken: 'tok_ok' });

    expect(sdk.makeCharge).toHaveBeenCalledWith({ amountInCents: 1099, cardToken: 'tok_ok' });
  });

  test('maps a succeeded charge to success: true with the transaction id', () => {
    const sdk = { makeCharge: jest.fn().mockReturnValue({ status: 'succeeded', chargeId: 'ch_3' }) };
    const adapter = new PaymentGatewayAdapter(sdk);

    expect(adapter.pay(100, { cardToken: 'tok_ok' })).toEqual({
      success: true,
      transactionId: 'ch_3',
    });
  });

  test('maps a declined charge to success: false', () => {
    const sdk = { makeCharge: jest.fn().mockReturnValue({ status: 'declined', chargeId: null }) };
    const adapter = new PaymentGatewayAdapter(sdk);

    expect(adapter.pay(100, { cardToken: 'tok_x' })).toEqual({
      success: false,
      transactionId: null,
    });
  });
});

describe('FakePaymentSDK', () => {
  test('succeeds for a normal card token', () => {
    const result = new FakePaymentSDK().makeCharge({ amountInCents: 5000, cardToken: 'tok_ok' });
    expect(result.status).toBe('succeeded');
    expect(typeof result.chargeId).toBe('string');
  });

  test('declines the special declined token', () => {
    const result = new FakePaymentSDK().makeCharge({ amountInCents: 5000, cardToken: 'tok_declined' });
    expect(result.status).toBe('declined');
    expect(result.chargeId).toBeNull();
  });
});