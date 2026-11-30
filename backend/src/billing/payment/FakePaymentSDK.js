// Stands in for a real third-party payment provider SDK.
// Its interface is deliberately different from ours (cents, "status", "chargeId").
class FakePaymentSDK {
  makeCharge({ amountInCents, cardToken }) {
    if (cardToken === 'tok_declined') {
      return { status: 'declined', chargeId: null };
    }
    return { status: 'succeeded', chargeId: `ch_${Date.now()}_${amountInCents}` };
  }
}

module.exports = FakePaymentSDK;