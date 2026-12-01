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


## 2. Observer (Behavioral): Booking events

**Problem it solves:** When an appointment is booked or cancelled, other parts of the
system must react (send a notification, record a payment, update reports). If the booking
code calls each of them directly, it becomes tightly coupled and must be edited every time a
new reaction is added.

**How it is used:** `EventPublisher` is the subject. It keeps a list of observers, each with an
`update(event, data)` method. `BookingService` extends it and calls `notify('AppointmentBooked', appointment)`
or `notify('AppointmentCancelled', appointment)`. Observers subscribe once at startup. A failing
observer is caught, so it cannot break the booking.

**Alternative rejected:** Calling the notifier and billing code directly inside `BookingService.book()`.
Rejected because the booking logic would depend on every other module, tests would need all of them,
and adding a new reaction would mean editing tested booking code.


## 3. Adapter (Structural): Payment gateway

**Problem it solves:** Third-party payment SDKs have their own interface (amounts in cents,
their own status names, their own response format). If billing code calls the SDK directly,
the whole system becomes tied to one provider, and switching providers means rewriting billing logic.

**How it is used:** `BillingService` only knows a simple interface: `pay(amount, { cardToken })`
returning `{ success, transactionId }`. `PaymentGatewayAdapter` implements it by converting
the amount to cents, calling `FakePaymentSDK.makeCharge()` and translating the response.
A different provider only needs a new adapter. In tests, the gateway and the SDK are replaced by mocks.

**Alternative rejected:** Calling the SDK directly from `BillingService`. Rejected because
it couples the business logic to one vendor's format and makes tests depend on the real provider.

## How the patterns work together

Billing uses **Strategy** to calculate the fee, then **Adapter** to pay it, while booking
uses **Observer** to announce events. Patterns used so far: Strategy and Observer (behavioral),
Adapter (structural).

## 4. Factory (Creational): Notifiers

**Problem it solves:** The system can notify patients by email or SMS, and more channels may be added.
If every place that sends a message builds its own notifier with `new EmailNotifier(...)` or
`new SmsNotifier(...)`, the construction details (which transport to use) are repeated everywhere and
adding a channel means editing many files.

**How it is used:** `NotifierFactory.create('email' | 'sms')` is the single place that knows how to build
each notifier and which transport it needs. `NotificationService` only asks the factory for a channel by
name. An unknown type throws a clear error. This is a simple factory (one class with a `create`
method), which is the most common form of the Factory idea in JavaScript.

**Alternative rejected:** Creating notifiers with `new` and `if/else` directly inside `NotificationService`.
Rejected because the service would depend on every concrete notifier class and every transport, and each new
channel would require editing the service and its tests.

## How the patterns work together

When a patient books an appointment: **Strategy** works out the fee, **Adapter** talks to the payment
provider, and **Observer** announces the booking so that `NotificationService` can use the **Factory** to
create the right notifier and send the confirmation.

| Pattern | Category | Where |
|---|---|---|
| Strategy | Behavioral | Pricing (`PricingStrategy` and subclasses) |
| Observer | Behavioral | Booking events (`EventPublisher`, `NotificationService`) |
| Adapter | Structural | Payment gateway (`PaymentGatewayAdapter`) |
| Factory | Creational | Notifiers (`NotifierFactory`) |

Four patterns from three categories (creational, structural, behavioral).