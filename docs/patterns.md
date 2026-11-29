# Design Patterns

## 1. Strategy (Behavioral): Pricing

**Problem it solves:** The clinic charges patients differently (standard, senior discount,
insurance). Putting all of this in one function leads to a long if/else chain that must be
edited every time a new rule appears.

**How it is used:** `PricingStrategy` defines the interface. `StandardPricing`,
`SeniorPricing` and `InsurancePricing` each implement their own rule. `PricingCalculator`
holds one strategy and can switch it at runtime.

**Alternative rejected:** A single `calculateFee(type, amount)` function with if/else.
Rejected because it breaks the open/closed principle: adding a new rule means editing
tested code, and every rule is harder to test in isolation.