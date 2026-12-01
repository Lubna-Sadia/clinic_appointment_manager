const {
  BASE_URL, By, createDriver, tid, waitFor, click, type, textOf, waitForTextOf,
} = require('../helpers');

describe('Patient booking flow (Selenium)', () => {
  let driver;
  const email = `patient${Date.now()}@example.com`;

  beforeAll(async () => {
    driver = await createDriver();
  });

  afterAll(async () => {
    if (driver) await driver.quit();
  });

  test('logging in with a wrong password shows an error', async () => {
    await driver.get(BASE_URL);
    await type(driver, 'auth-email', 'patient@clinic.com');
    await type(driver, 'auth-password', 'wrong-password');
    await click(driver, 'auth-submit');

    expect(await textOf(driver, 'auth-error')).toContain('Invalid email or password');
  });

  test('a new patient can register and is logged in', async () => {
    await click(driver, 'auth-toggle');
    await type(driver, 'auth-name', 'Selenium Patient');
    await type(driver, 'auth-email', email);
    await type(driver, 'auth-password', 'secret123');
    await click(driver, 'auth-submit');

    expect(await textOf(driver, 'user-name')).toBe('Selenium Patient');
    expect((await textOf(driver, 'user-role')).toLowerCase()).toBe('patient');
  });

  test('a patient does not see the admin page', async () => {
    await waitFor(driver, 'tab-doctors');
    expect(await driver.findElements(tid('tab-admin'))).toHaveLength(0);
  });

  test('the patient views a doctor\'s times and books one', async () => {
    await waitFor(driver, 'doctor-card');
    await click(driver, 'view-slots');
    await click(driver, 'book-slot');

    expect(await textOf(driver, 'booking-message')).toContain('Appointment booked');
  });

  test('the appointment is listed as booked and unpaid', async () => {
    await click(driver, 'tab-appointments');
    await waitFor(driver, 'appointment-card');

    await waitForTextOf(driver, 'appointment-status', 'booked');
    await waitForTextOf(driver, 'appointment-paid', 'unpaid');
  });

  test('a declined card shows an error and the appointment stays unpaid', async () => {
    await type(driver, 'card-token', 'tok_declined');
    await click(driver, 'pay-button');

    expect(await textOf(driver, 'appointment-error')).toContain('Payment failed');
    await waitForTextOf(driver, 'appointment-paid', 'unpaid');
  });

  test('a valid card pays with senior pricing', async () => {
    await driver.findElement(By.css('[data-testid="pricing-type"] option[value="senior"]')).click();
    await type(driver, 'card-token', 'tok_ok');
    await click(driver, 'pay-button');

    const message = await textOf(driver, 'payment-message');
    expect(message).toContain('Payment of');
    expect(message).toContain('senior');
    await waitForTextOf(driver, 'appointment-paid', 'paid');
  });

  test('a confirmation notification was created', async () => {
    await click(driver, 'tab-notifications');
    const notification = await waitFor(driver, 'notification');

    expect(await notification.getText()).toContain('confirmed');
  });

  test('cancelling updates the status and sends a cancellation notice', async () => {
    await click(driver, 'tab-appointments');
    await waitFor(driver, 'appointment-card');
    await click(driver, 'cancel-button');
    await waitForTextOf(driver, 'appointment-status', 'cancelled');

    await click(driver, 'tab-notifications');
    const newest = await waitFor(driver, 'notification');
    expect(await newest.getText()).toContain('cancelled');
  });

  test('logging out returns to the login page', async () => {
    await click(driver, 'logout');
    await waitFor(driver, 'auth-submit');
  });
});