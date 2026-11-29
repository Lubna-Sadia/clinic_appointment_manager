class PricingCalculator {
  constructor(strategy) {
    if (!strategy) {
      throw new Error('A pricing strategy is required');
    }
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    if (!strategy) {
      throw new Error('A pricing strategy is required');
    }
    this.strategy = strategy;
  }

  getFee(baseFee) {
    return this.strategy.calculate(baseFee);
  }
}

module.exports = PricingCalculator;