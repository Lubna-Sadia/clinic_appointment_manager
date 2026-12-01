# New Tool: Selenium WebDriver

## Why I chose it
The sessional covered unit testing (Jest/gtest) but never tested the application through a real browser.
My clinic app is a web application, and its most important behaviour is a user flow (log in, book a time,
pay, get a notification). Unit tests with mocks cannot prove that the React interface, the API and the
database work together, so I chose Selenium to test the real interface end to end.

## Alternative considered: Playwright
| Aspect | Selenium WebDriver | Playwright |
|---|---|---|
| Waiting for elements | Explicit waits written by the developer | Automatic waiting built in |
| Setup | Library plus browser driver (managed automatically by Selenium Manager) | Library plus its own downloaded browsers |
| Test runner | None built in (I used Jest) | Own test runner included |
| Languages | Many (JavaScript, Python, Java, C#, ...) | Several (JavaScript, Python, Java, .NET) |
| Maturity and learning material | Very widely used and documented | Newer, fast-growing |
| Fit for this project | Industry-standard skill, works with my existing Jest setup | Easier at first, but less aligned with what the course expects |

I chose Selenium because it is the long-established standard for browser testing and it fits my existing
Jest setup, even though Playwright would have needed less waiting code.

## How I used it in the project
- A separate `e2e` folder with its own `package.json`, so unit tests stay fast and need no browser.
- A helper module (`helpers.js`) with explicit waits and a retry for stale elements.
- Elements are found with `data-testid` attributes added to the React components, so tests do not break when
  text or styling changes.
- Two test files: the patient flow (wrong password, register, book, decline, pay, notification, cancel, logout)
  and the admin flow (login, role-based pages, add a doctor).
- The tests run against a separate test database that is created and seeded before each run.

## What I learned and what was difficult
[Write your real experience here: for example what explicit waits are and why they were needed, what a stale
element error was and how the retry fixed it, any driver or Chrome problem you hit, and which resources
(official Selenium documentation, videos, etc.) helped and which did not.]