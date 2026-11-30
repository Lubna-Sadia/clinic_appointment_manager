// Adapter: gives the app a simple pay(amount, details) interface
// on top of a third-party SDK that works differently.
class PaymentGatewayAdapter {
  constructor(sdk) {
    this.sdk = sdk;
  }

  pay(amount, { cardToken }) {
    const response = this.sdk.makeCharge({
      amountInCents: Math.round(amount * 100),
      cardToken,
    });
    return {
      success: response.status === 'succeeded',
      transactionId: response.chargeId,
    };
  }
}

module.exports = PaymentGatewayAdapter;