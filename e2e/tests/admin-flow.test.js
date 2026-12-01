const {
  BASE_URL, createDriver, tid, waitFor, click, type, textOf, waitForText,
} = require('../helpers');

describe('Admin flow (Selenium)', () => {
  let driver;
  const doctorName = `Dr. Selenium ${Date.now()}`;

  beforeAll(async () => {
    driver = await createDriver();
  });

  afterAll(async () => {
    if (driver) await driver.quit();
  });

  test('the admin logs in and lands on the management page', async () => {
    await driver.get(BASE_URL);
    await type(driver, 'auth-email', 'admin@clinic.com');
    await type(driver, 'auth-password', 'admin123');
    await click(driver, 'auth-submit');

    expect((await textOf(driver, 'user-role')).toLowerCase()).toBe('admin');
    await waitFor(driver, 'add-doctor');
  });

  test('the admin does not see patient-only pages', async () => {
    expect(await driver.findElements(tid('tab-appointments'))).toHaveLength(0);
    expect(await driver.findElements(tid('tab-notifications'))).toHaveLength(0);
  });

  test('the admin can add a doctor', async () => {
    await type(driver, 'doctor-name', doctorName);
    await type(driver, 'doctor-specialization', 'Neurology');
    await type(driver, 'doctor-fee', '700');
    await click(driver, 'add-doctor');

    expect(await textOf(driver, 'admin-message')).toContain('added');
    await waitForText(driver, doctorName);
  });

  test('the new doctor is visible to patients on the Doctors page', async () => {
    await click(driver, 'tab-doctors');
    await waitForText(driver, doctorName);
  });
});