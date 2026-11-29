class PricingStrategy {
  calculate(baseFee) {
    throw new Error('calculate() must be implemented by a subclass');
  }

  validate(baseFee) {
    if (typeof baseFee !== 'number' || Number.isNaN(baseFee) || baseFee < 0) {
      throw new Error('Invalid base fee');
    }
  }
}

module.exports = PricingStrategy;