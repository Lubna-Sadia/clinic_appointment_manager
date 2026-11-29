const PricingStrategy = require('./PricingStrategy');
const { SENIOR_DISCOUNT } = require('./pricingConfig');

class SeniorPricing extends PricingStrategy {
  calculate(baseFee) {
    this.validate(baseFee);
    return Math.round(baseFee * (1 - SENIOR_DISCOUNT) * 100) / 100;
  }
}

module.exports = SeniorPricing;