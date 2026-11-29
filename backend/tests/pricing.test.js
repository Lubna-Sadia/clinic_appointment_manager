const PricingStrategy = require('../src/billing/pricing/PricingStrategy');
const StandardPricing = require('../src/billing/pricing/StandardPricing');
const SeniorPricing = require('../src/billing/pricing/SeniorPricing');
const InsurancePricing = require('../src/billing/pricing/InsurancePricing');
const PricingCalculator = require('../src/billing/pricing/PricingCalculator');

describe('Pricing strategies', () => {
  test('base class forces subclasses to implement calculate()', () => {
    expect(() => new PricingStrategy().calculate(100)).toThrow();
  });

  test('standard pricing charges the full fee', () => {
    expect(new StandardPricing().calculate(1000)).toBe(1000);
  });

  test('senior pricing gives a 20% discount', () => {
    expect(new SeniorPricing().calculate(1000)).toBe(800);
  });

  test('insurance pricing makes the patient pay 30%', () => {
    expect(new InsurancePricing().calculate(1000)).toBe(300);
  });

  test('negative fee is rejected', () => {
    expect(() => new StandardPricing().calculate(-5)).toThrow('Invalid base fee');
  });

  test('non-numeric fee is rejected', () => {
    expect(() => new SeniorPricing().calculate('abc')).toThrow('Invalid base fee');
  });
});

describe('PricingCalculator', () => {
  test('delegates to the strategy it was given', () => {
    const fakeStrategy = { calculate: jest.fn().mockReturnValue(123) };
    const calculator = new PricingCalculator(fakeStrategy);

    expect(calculator.getFee(500)).toBe(123);
    expect(fakeStrategy.calculate).toHaveBeenCalledWith(500);
  });

  test('strategy can be swapped at runtime', () => {
    const calculator = new PricingCalculator(new StandardPricing());
    expect(calculator.getFee(1000)).toBe(1000);

    calculator.setStrategy(new SeniorPricing());
    expect(calculator.getFee(1000)).toBe(800);
  });

  test('throws if created without a strategy', () => {
    expect(() => new PricingCalculator()).toThrow('A pricing strategy is required');
  });
});