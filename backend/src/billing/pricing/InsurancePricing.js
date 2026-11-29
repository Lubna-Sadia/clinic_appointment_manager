const PricingStrategy = require('./PricingStrategy');

class InsurancePricing extends PricingStrategy {
  calculate(baseFee) {
    this.validate(baseFee);
    const patientShare = 0.3;
    return Math.round(baseFee * patientShare * 100) / 100;
  }
}

module.exports = InsurancePricing;