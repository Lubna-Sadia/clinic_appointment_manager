const PricingStrategy = require('./PricingStrategy');
const { INSURANCE_PATIENT_SHARE } = require('./pricingConfig');

class InsurancePricing extends PricingStrategy {
  calculate(baseFee) {
    this.validate(baseFee);
    return Math.round(baseFee * INSURANCE_PATIENT_SHARE * 100) / 100;
  }
}

module.exports = InsurancePricing;