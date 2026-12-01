const { Builder, By, Key, until, error } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const WAIT = 10000;

// React re-renders can make an element "stale" or briefly unclickable, so we retry.
const RETRYABLE = [
  error.StaleElementReferenceError,
  error.ElementClickInterceptedError,
  error.ElementNotInteractableError,
];

async function createDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1280,900');
  if (process.env.HEADLESS === '1') {
    options.addArguments('--headless=new');
  }
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

// Elements in the React app are found by data-testid, not by text or styling.
function tid(id) {
  return By.css(`[data-testid="${id}"]`);
}

async function retry(driver, action, attempts = 5) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await action();
    } catch (err) {
      if (!RETRYABLE.some((ErrorType) => err instanceof ErrorType)) {
        throw err;
      }
      lastError = err;
      await driver.sleep(300);
    }
  }
  throw lastError;
}

async function waitFor(driver, id) {
  return retry(driver, async () => {
    const element = await driver.wait(
      until.elementLocated(tid(id)),
      WAIT,
      `Timed out waiting for [data-testid="${id}"]`
    );
    await driver.wait(until.elementIsVisible(element), WAIT);
    return element;
  });
}

async function click(driver, id) {
  return retry(driver, async () => {
    const element = await waitFor(driver, id);
    await element.click();
  });
}

async function type(driver, id, text) {
  return retry(driver, async () => {
    const element = await waitFor(driver, id);
    // Select-all + delete works better with React inputs than clear().
    await element.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
    await element.sendKeys(text);
  });
}

async function textOf(driver, id) {
  return retry(driver, async () => {
    const element = await waitFor(driver, id);
    return element.getText();
  });
}

// Waits until the visible text of an element equals the expected text (case-insensitive).
async function waitForTextOf(driver, id, expected) {
  await driver.wait(
    async () => {
      try {
        return (await textOf(driver, id)).toLowerCase() === expected.toLowerCase();
      } catch (err) {
        return false;
      }
    },
    WAIT,
    `Timed out waiting for [${id}] to show "${expected}"`
  );
}

// Waits until some text appears anywhere on the page.
async function waitForText(driver, text) {
  await driver.wait(
    async () => {
      const body = await driver.findElement(By.css('body')).getText();
      return body.includes(text);
    },
    WAIT,
    `Timed out waiting for the page to show "${text}"`
  );
}

module.exports = {
  BASE_URL,
  By,
  createDriver,
  tid,
  waitFor,
  click,
  type,
  textOf,
  waitForTextOf,
  waitForText,
};