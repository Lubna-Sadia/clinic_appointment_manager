const PricingStrategy = require('./PricingStrategy');

class StandardPricing extends PricingStrategy {
  calculate(baseFee) {
    this.validate(baseFee);
    return baseFee;
  }
}

module.exports = StandardPricing;