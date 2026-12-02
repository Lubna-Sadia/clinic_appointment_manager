# New Tool: Selenium WebDriver

## 1. Why I Chose Selenium

The sessional covered unit testing, but it did not cover testing a web application through a real browser. Since my Clinic Appointment Management System is a web application, I wanted to test complete user workflows instead of testing only individual functions and API routes.

Unit tests with mocks can verify the behaviour of individual modules, but they cannot fully confirm that the React frontend, Express backend, and database work correctly together during actual user interactions.

For this reason, I selected **Selenium WebDriver** as my self-directed learning tool. It allows automated tests to control a real browser and interact with the application as a user would.

## 2. Alternative Considered: Playwright

Before choosing Selenium, I compared it with Playwright.

| Aspect | Selenium WebDriver | Playwright |
|---|---|---|
| Waiting for elements | Requires explicit waits when needed | Provides automatic waiting |
| Setup | Requires the Selenium library and browser setup | Provides its own browser automation setup |
| Test runner | Does not include a built-in test runner; I used Jest | Includes its own test runner |
| Language support | Supports JavaScript, Python, Java, C#, and others | Supports JavaScript, Python, Java, and .NET |
| Maturity | Long-established browser automation tool | Newer, fast-growing tool |

I chose Selenium because it is a mature and widely used browser automation tool. It also allowed me to continue using Jest, which I had already used for backend testing.

Although Playwright provides convenient automatic waiting, Selenium was a suitable choice for learning browser automation and understanding how browser interactions are handled explicitly.

## 3. How I Used Selenium in the Project

I created a separate `e2e` directory with its own `package.json`. This kept browser-based tests separate from the backend unit tests.

The main implementation included:

- **Selenium WebDriver:** Used to control Google Chrome and interact with the application.
- **Jest:** Used as the test runner for the end-to-end test suites.
- **Explicit waits:** Used to wait for elements to become available or interactable before performing actions. This was important because React pages can update asynchronously.
- **Stale element retry:** Added a retry mechanism to handle cases where an element reference becomes invalid after the page changes.
- **`data-testid` attributes:** Added to important React elements so Selenium could locate them using stable identifiers instead of depending on visible text or CSS styling.
- **Separate test database:** Used a dedicated seeded database for end-to-end tests to avoid interfering with the development database.

I created two test files:

### Patient Workflow

The patient test suite covers:

1. Attempting to log in with an incorrect password.
2. Registering a new patient.
3. Booking an appointment.
4. Attempting a declined payment.
5. Successfully paying with senior pricing.
6. Checking appointment notifications.
7. Cancelling an appointment.
8. Logging out.

### Administrator Workflow

The administrator test suite covers:

1. Logging in as an administrator.
2. Checking role-based page access.
3. Adding a new doctor.

The final Selenium test run passed **2 test suites containing 14 tests**.

## 4. Problems Encountered and How I Solved Them

One challenge was understanding how to handle elements that do not appear immediately. React updates the page dynamically, so attempting to interact with an element too early can cause a test to fail. I learned to use explicit waits so Selenium waits for the required condition instead of relying on fixed delays.

Another challenge was stale element errors. These can occur when the page changes after Selenium has located an element, making the previously located reference invalid. I added a retry mechanism so the test could locate the element again before continuing.

I also learned why stable selectors are important. Depending on button text or CSS classes can make tests fragile when the interface changes. Adding `data-testid` attributes made the tests more independent of the frontend's appearance.

Keeping a separate test database was another important decision. It prevented automated test operations, such as registering users or creating appointments, from interfering with the development data.

## 5. Learning Resources and Evaluation

I used the following resources while learning and implementing Selenium:

- **Official Selenium documentation:** Helped me understand WebDriver, browser interaction, element location, and explicit waits.
- **Jest documentation:** Helped me configure and organize the end-to-end test suites using the test runner I already knew.
- **GitHub Actions documentation:** Helped me understand the structure of workflow files and how automated checks are configured.
- **AI assistance:** Helped explain unfamiliar concepts, troubleshoot errors, and understand implementation choices.

The official documentation was useful for understanding the correct methods and configurations, but some concepts became clearer only after I tried them in my own project. AI assistance helped me work through unfamiliar errors more quickly, but I verified the changes by running the tests and checking their results.

## 6. What I Learned

Through this work, I learned how Selenium WebDriver controls a real browser and how end-to-end tests differ from unit and API tests.

I understood why explicit waits are necessary for dynamic web pages, how stale element errors occur, and why stable element selectors improve test reliability. I also learned how to organize browser tests separately from backend tests and use a dedicated database for automated workflows.

Most importantly, I learned that passing unit tests does not automatically guarantee that the complete application works correctly. End-to-end testing provides another level of verification by checking how the frontend, backend, and database work together.

This experience introduced me to browser automation and gave me practical experience with a tool that I had not used during the sessional.