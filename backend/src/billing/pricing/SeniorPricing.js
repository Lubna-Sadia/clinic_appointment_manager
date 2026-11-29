const PricingStrategy = require('./PricingStrategy');

class SeniorPricing extends PricingStrategy {
  calculate(baseFee) {
    this.validate(baseFee);
    const discount = 0.2;
    return Math.round(baseFee * (1 - discount) * 100) / 100;
  }
}

module.exports = SeniorPricing;