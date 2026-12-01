# Learning Log

## Entry 1 – [28/11/2026, 9:15 pm]
**Goal:** Set up the project and choose the new tool.
**What I did:** Created the GitHub repo, cloned it, set up Git.

**Tool chosen:** Selenium (browser automation), compared with Playwright.

**Why:** It was not covered in lab, and my app is a web app, so I can test the real booking flow in a browser.

**Resources I plan to use:** Selenium official docs, Playwright docs for comparison.

**Problems so far:** None yet.

## Entry 2 – [29/11/2026, 7:05 am]
**Goal:** Set up the Express backend skeleton and implement the first feature using Test-Driven Development (TDD).

**What I did:** Created a feature branch named `feature/backend-setup`, initialized the backend Node.js project using `npm init -y`, and installed Express, Jest, and Supertest. Created the `src` and `tests` directories and wrote the first test for the `/health` endpoint. Then implemented the Express application in `app.js` and created `server.js` to start the backend server.

**Tools used:** Express (backend framework), Jest (testing framework), Supertest (HTTP endpoint testing), and Git (version control).

**Why:** Express provides the foundation for building the backend API. Jest and Supertest allow me to test API endpoints automatically. Following TDD helps verify that each feature behaves as expected before moving on to more complex functionality.

**Problems encountered:** Initially, I faced some confusion with PowerShell's working directory while running npm and Git commands, which caused errors related to missing `package.json` and Git repositories. I also encountered a `MODULE_NOT_FOUND` error when running `npm start` because `server.js` had not yet been created. I resolved these issues by navigating to the correct project directory and creating the missing file.

**What I learned:** Learned how to initialize a Node.js backend, manage dependencies through `package.json`, configure npm scripts, and separate the Express application (`app.js`) from the server startup file (`server.js`). Also learned how Supertest can test Express routes without manually starting the server. The `/health` endpoint now returns a successful response, and the test passes.

## Entry 3 – [29/11/2026, 1:12 pm]
**Goal:** Implement the Strategy design pattern for the clinic's pricing module and practice the code review and revision workflow using GitHub Pull Requests.

**What I did:** Created a feature branch named `feature/pricing-strategy` and implemented three pricing strategies: Standard Pricing, Senior Pricing, and Insurance Pricing. Created a `PricingCalculator` to use and switch between these strategies at runtime. Wrote unit tests using Jest before implementing the classes, then implemented the required functionality. Opened a Pull Request on GitHub and reviewed my own code by leaving a review comment on the hardcoded discount rate in `SeniorPricing.js`. Based on the review feedback, moved the pricing rates into a separate `pricingConfig.js` file and updated both the senior and insurance pricing classes to use the centralized configuration. Also documented the Strategy pattern in `docs/patterns.md`.

**Tools used:** JavaScript, Jest (unit testing), Git and GitHub (branching, commits, Pull Requests, and code reviews).

**Why:** The Strategy pattern allows different pricing rules to be implemented independently without putting all the conditions into a single function. It makes the pricing module easier to extend and maintain. The Pull Request and review workflow also provides practice in evaluating code quality and improving an implementation based on feedback.

**Problems encountered:** Initially, I needed to understand how the different pricing classes would work together through the `PricingCalculator`. I also had to understand how to submit a review on GitHub and how to incorporate review feedback into an existing Pull Request.

**What I learned:** Learned how the Strategy pattern separates different algorithms into interchangeable classes and allows them to be switched at runtime. Also understood the importance of separating configuration values from business logic. The review process helped me recognize that hardcoding values inside strategy classes makes future changes less convenient. Moving these values into a centralized configuration file makes the code easier to maintain. Practiced the TDD workflow, unit testing, Git branching, Pull Requests, code reviews, and refactoring.

## Entry 4 – [29/11/2026, 9:38 pm]
**Goal:** Implement the database and authentication module for the clinic appointment manager and practice testing with mocks and a real database.

**What I did:** Created a feature branch named `feature/auth-module` and installed the required dependencies: `better-sqlite3`, `bcryptjs`, and `jsonwebtoken`. Set up the SQLite database with a `users` table and implemented the `UserRepository` to handle user creation and retrieval by email. Created an `AuthService` to manage user registration and login, including input validation, duplicate email checking, password hashing, password verification, and JWT generation. Added authentication routes for `/auth/register` and `/auth/login`. Wrote tests for the authentication service, user repository, and authentication routes before implementing the functionality. Also tested the backend by starting the server and verifying that it ran successfully. Committed and pushed the implementation to GitHub.

**Tools used:** JavaScript, SQLite (`better-sqlite3`), bcryptjs (password hashing), jsonwebtoken (JWT authentication), Jest (unit testing), Supertest (HTTP endpoint testing), Git and GitHub (branching, commits, and Pull Requests).

**Why:** Authentication is essential for managing access to the clinic appointment system. SQLite provides persistent storage for user information, while the authentication service separates registration and login logic from database operations. Using password hashing protects users' passwords, and JWTs allow the application to identify authenticated users. Testing with both mock and real repositories helps verify the authentication logic independently as well as the actual database operations.

**Problems encountered:** Initially, I had to understand the difference between testing with a mock repository and testing against a real database. I also needed to distinguish between pushing a feature branch to GitHub and creating a Pull Request, since pushing the branch does not automatically create a PR.

**What I learned:** Learned how to integrate SQLite into a Node.js application and use the repository pattern to separate database operations from business logic. Understood how `bcryptjs` hashes passwords and verifies login credentials without storing plain-text passwords. Also learned how JWTs are generated and verified to support authentication. Practiced mocking dependencies in unit tests, testing database operations with an in-memory SQLite database, and testing HTTP routes using Supertest. This step helped me understand how to combine database management, authentication, security, and testing in a backend application.

## Entry 5 – [29/11/2026, 11:55 pm]
**Goal:** Implement the doctors and schedule slots module and introduce authentication middleware for role-based access control.

**What I did:** Created a feature branch named `feature/doctors-schedule` and implemented the doctors and schedule slots functionality. Extended the SQLite database to store doctor information and schedule slots, and created a `ScheduleRepository` to handle the related database operations. Implemented authentication middleware to verify JWT tokens and check user roles before allowing access to protected routes. Added the required routes so that doctor and schedule information can be viewed publicly, while only authenticated admins can add doctors and schedule slots. Wrote tests for the schedule service, schedule repository, authentication middleware, and HTTP routes before implementing the functionality. Used a mock repository to test the service logic, an in-memory SQLite database to test repository operations, and Supertest to test the routes. Also practiced the GitHub Pull Request workflow by opening, reviewing, and merging the feature branch.

**Tools used:** JavaScript, SQLite (`better-sqlite3`), Express.js (routes and middleware), JSON Web Token (JWT), Jest (unit testing), Supertest (HTTP endpoint testing), Git and GitHub (branching, commits, Pull Requests, and code reviews).

**Why:** The doctors and schedule modules are essential for allowing patients to view available doctors and appointment slots. Authentication middleware helps protect sensitive operations by checking whether a user is logged in and has the required role. Separating authentication and authorization checks from individual route handlers also makes the application easier to maintain and extend.

**Problems encountered:** I had to understand how authentication middleware works before a request reaches its route handler and how it can either allow the request to continue or reject it. I also needed to distinguish between HTTP 401 (Unauthorized), which indicates that valid authentication is missing, and HTTP 403 (Forbidden), which indicates that the user is authenticated but does not have permission to perform the requested action.

**What I learned:** Learned how to implement Express middleware and use JWT-based authentication together with role-based authorization. Understood how middleware can verify a user's identity and restrict certain operations to specific roles. Also learned the difference between 401 and 403 responses and practiced testing protected routes under different authentication and authorization conditions. Used mocks, in-memory databases, and Supertest to test different layers of the application independently.

**Limitations identified:** The current `/auth/register` endpoint allows users to register with the `admin` role. Although this is acceptable for the scope of this lab project, it would be a security risk in a real application. Admin accounts should only be created through a protected process rather than allowing anyone to assign themselves administrative privileges.

## Entry 6 – [30/11/2026, 1:50 pm]
**Goal:** Implement the Booking module and apply the Observer design pattern so that booking events can be broadcast to other parts of the system.

**What I did:** Created a feature branch named `feature/booking-observer`. Added an `appointments` table to the SQLite schema and implemented `BookingRepository`, `BookingService` and the `/appointments` routes for booking, listing and cancelling appointments. Implemented the Observer pattern with an `EventPublisher` class; `BookingService` extends it and publishes `AppointmentBooked` and `AppointmentCancelled` events. Wrote the tests first: `BookingService` and `EventPublisher` were tested with mock repositories and mock observers, `BookingRepository` was tested against a real in-memory SQLite database, and the routes were tested end-to-end with supertest. Opened a Pull Request, left a review comment on the error handling in `EventPublisher`, and merged it. Documented the Observer pattern in `docs/patterns.md`.

**Tools used:** JavaScript, Node.js, Express, SQLite (better-sqlite3), Jest (unit tests and mocks), Supertest, Git and GitHub (branching, commits, Pull Requests and reviews).

**Why:** Booking and cancelling an appointment should trigger other actions such as notifications and billing. With the Observer pattern the booking code only announces what happened and does not need to know who is listening, so new features can be added without changing tested booking logic. Role checks make sure patients can only cancel their own appointments, while admins can cancel any.

**Problems encountered:** Understanding how the subject and observers are connected. Understanding why a failing observer must be caught so it cannot break a booking.

**What I learned:** Learned how the Observer pattern decouples the code that produces an event from the code that reacts to it. Practiced testing with mock objects, including mock observers whose calls can be verified, and learned why the repository is tested against a real database while the service is tested against a mock. Learned how an event-based design makes the system easier to extend. Practiced the TDD workflow, role-based authorization, Pull Requests and code reviews.

## Entry 7 – [30/11/2026, 2:14 pm]
**Goal:** Implement the Billing and Payment module, connect it to the Strategy pricing classes, and apply the Adapter design pattern to isolate the third-party payment provider.

**What I did:** Created a feature branch named `feature/billing-payment`. Added a `payments` table and implemented `BillingRepository`, `BillingService` and the `POST /payments` route. The billing service reads the doctor's fee, selects a pricing strategy (standard, senior or insurance), calculates the amount with `PricingCalculator`, and pays through a gateway. Implemented a `PaymentGatewayAdapter` that wraps a `FakePaymentSDK` and converts amounts to cents and SDK responses to our own `{ success, transactionId }` format. Wrote tests first: `BillingService` was tested with mock repositories and a mock gateway covering a successful payment, a declined card and a gateway crash; the adapter was tested with a mock SDK; the repository was tested against a real in-memory database; the route was tested with supertest. Opened a Pull Request, left a review comment on the gateway error handling, and merged it. Documented the Adapter pattern in `docs/patterns.md`.

**Tools used:** JavaScript, Node.js, Express, SQLite (better-sqlite3), Jest (unit tests and mocks), Supertest, Git and GitHub (branching, commits, Pull Requests and reviews).

**Why:** Payment providers have their own interfaces, so calling one directly would tie the whole system to a single vendor. The Adapter pattern gives the application one simple interface, and a different provider only needs a new adapter. Mocking the gateway lets the tests cover declined cards and network failures without any real payment service, and the Strategy pattern keeps fee rules separate from the payment logic.

**Problems encountered:** Understanding why a failed payment is saved with status failed and why it must not block a retry.

**What I learned:** Learned how the Adapter pattern translates between our interface and an incompatible external one, and how it keeps vendor details out of the business logic. Practiced mocking an external dependency to simulate success, failure and crashes, and saw how the validation order (ownership, cancelled, already paid, input checks) ensures the gateway is never called with invalid requests. Learned how several patterns can work together in one feature. Practiced the TDD workflow, Pull Requests and code reviews.

## Entry 8 – [01/12/2026, 6:54 pm]
**Goal:** Implement the Notifications module, apply the Factory design pattern to create notifiers, and connect the module to the booking events through the Observer pattern.

**What I did:** Created a feature branch named `feature/notifications-factory`. Added a `notifications` table and implemented `EmailNotifier`, `SmsNotifier` (with a 160-character limit), a `FakeTransport` that stands in for a real email or SMS provider, and a `NotifierFactory` that creates the right notifier by name. Implemented a `NotificationService` that subscribes to the booking events, builds a confirmation or cancellation message with the doctor's name and the appointment time, sends it through the factory-created notifier, and saves the result as sent or failed. Added `findById` to `UserRepository` and a `GET /notifications/mine` route. Wrote tests first: the service was tested with a mock factory, a mock notifier and mock repositories; the notifiers were tested with a mock transport; the repository was tested against a real in-memory database; and the full flow was tested with supertest to confirm that booking and cancelling create notifications. Opened a Pull Request, left a review comment on the error handling, and merged it. Documented the Factory pattern and summarised all four patterns in `docs/patterns.md`.

**Tools used:** JavaScript, Node.js, Express, SQLite (better-sqlite3), Jest (unit tests and mocks), Supertest, Git and GitHub (branching, commits, Pull Requests and reviews).

**Why:** The system should tell patients when an appointment is booked or cancelled, without the booking code knowing how messages are sent. The Factory pattern keeps the creation of email and SMS notifiers in one place, so a new channel only needs a new class and one line in the factory. Subscribing the notification service to the booking events through the Observer pattern means the booking module did not have to be changed at all. Recording failed sends instead of throwing means a broken notification channel can never stop a booking.

**Problems encountered:** After implementing the module, the tests failed with "no such table: notifications" because I forgot to add the new table to the schema in `database.js`, and one test file failed with "Your test suite must contain at least one test" because it had been saved empty. The failing tests pointed me straight to both causes. I also noticed that the booking and billing tests kept passing while the notification observer was failing, which showed me that catching observer errors in `EventPublisher` really protects the booking flow. In addition, I committed my work on the old `feature/billing-payment` branch because I had not created the new feature branch first, so the push failed with "src refspec does not match any". I fixed it by creating the correct branch with `git checkout -b` at the current commit and deleting the old local branch. I also had to understand how the Factory and the Observer cooperate.

**What I learned:** Learned how the Factory pattern centralises object creation and hides the construction details from the caller. Saw the Observer pattern pay off: a completely new feature was added by subscribing one object, without editing the booking code. Practiced mocking several layers (factory, notifier, transport and repositories) and testing error handling for a failing external service. Learned how four patterns from three categories (Strategy, Observer, Adapter and Factory) cooperate in one workflow. Learned to check which branch I am on with `git branch` before committing, and how to recover from committing on the wrong branch. Practiced the TDD workflow, Pull Requests and code reviews.

## Entry 9 – [1/12/2026, 7:30 pm]
**Goal:** Practice resolving a real merge conflict with Git and GitHub, and document the process with evidence.

**What I did:** Created two branches from the same commit of `main`: `docs/readme-run-instructions` and `docs/readme-api-endpoints`. Both changed the same placeholder line in `README.md`, one adding the run instructions and the other adding an API endpoint table. Merged the first Pull Request into `main`, after which GitHub reported that the second Pull Request had conflicts. Merged `main` into my second branch locally, opened the conflicting file in VS Code, kept both changes in the right order, removed the conflict markers, committed the merge, pushed, and merged the Pull Request. Wrote a conflict note in `docs/merge-conflict-note.md` and took screenshots of every stage, including the commit graph.

**Tools used:** Git (branching, merging, conflict resolution, commit graph), GitHub (Pull Requests), VS Code (conflict view).

**Why:** Merge conflicts are a normal part of team work, and the assignment requires evidence that I can resolve one. Using the README for the conflict meant the changes were both useful and low-risk, so no code could be broken.

**Problems encountered:** My internet connection went down while I was pushing the two branches, so the pushes to GitHub failed and I worked with the branches locally until the connection came back. I also first tried to push with the wrong command and got "no upstream branch", which I fixed with `git push -u origin <branch>`, and I had to learn which side of the conflict markers is my branch and which is `main`.

**What I learned:** Learned why conflicts happen: two branches changed the same lines of the same file starting from the same commit. Learned to read the conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`), to merge `main` into my branch, to decide the final content by hand, and to finish with `git add` and a merge commit. Learned that Git works fully offline for local branches and commits, and that `-u` sets the upstream branch for later pushes. Also learned that short-lived branches and frequent merges reduce the chance of conflicts, and how to read the history with `git log --graph`.

## Entry 10 – [2/12/2026, 12:33 am]
**Goal:** Build the React frontend for the clinic application and extend the backend so the interface can show useful appointment information.

**What I did:** First created a feature branch named `feature/appointment-details` and, writing the tests first, extended the appointment list so that each appointment includes the doctor's name, specialization, fee, time and a paid flag, using a single SQL join. Then created a feature branch named `feature/react-frontend` and built a React app with Vite. Wrote a small `api.js` helper that sends every request with the login token, and built pages for login and registration, the doctor list with available times and booking, my appointments with payment and cancellation, notifications, and an admin page for adding doctors and time slots. Configured the Vite proxy so the frontend can call the backend without CORS changes. Designed a writing-pad theme with pale yellow paper, a margin line, serif headings and ink-blue buttons using plain CSS. Added `data-testid` attributes to the main elements for the Selenium tests and wrote a seed script for demo data. Opened Pull Requests with review comments for both branches and merged them.

**Tools used:** React, Vite, JavaScript (fetch API), CSS, Node.js, Express, SQLite, Jest, Supertest, Git and GitHub (branches, Pull Requests and reviews).

**Why:** The backend could only be tested through code, so a user interface was needed for the demo and for the end-to-end tests. The backend change was needed because the appointment list contained only ids, which would have made the interface unusable. A Vite proxy was chosen instead of enabling CORS in the backend so that the working backend did not need to be changed, and stable `data-testid` attributes make the later Selenium tests independent of text and styling.

**Problems encountered:** I ran `git add .` while my terminal was inside the `backend` folder, so only the backend files were committed and pushed. The Pull Request did not contain the frontend or the README change, which I noticed by checking the Files changed tab, so I closed it. I fixed it by going back to the repository root, running `git add .` again, committing and pushing to the same branch, and reopening the Pull Request. I learned that `git add .` only adds files from the current folder, so I should check `pwd` and `git status` before committing. I also had to understand how the Vite proxy forwards `/api` to the backend and how to run the two servers in two terminals.

**What I learned:** Learned how a React app talks to an Express API with fetch and a bearer token, how component state is used for forms, messages and errors, and how a proxy avoids CORS problems during development. Learned that a backend sometimes has to be extended to fit what the interface needs, and that this can be done with the same test-first workflow. Practiced structuring a frontend into small components and a single API module, designing a consistent theme with CSS variables, and preparing stable element selectors for browser testing.

## Entry 11 – [02/12/2026, 2:12 am]

**Goal:** Learn Selenium WebDriver independently and use it to test the application through a real browser. Also, improve the project's testing setup by adding code coverage reporting and Continuous Integration (CI).

**What I did:** Created a feature branch named `feature/selenium-e2e` and set up a separate `e2e` testing environment using Jest and `selenium-webdriver`. Implemented helper functions using explicit waits to handle elements that might take time to appear, along with a retry mechanism for stale element errors.

Wrote two end-to-end test suites covering the main application workflows. The patient flow included testing an incorrect password, registration, appointment booking, a declined payment, a successful payment with senior pricing, notifications, appointment cancellation and logout. The admin flow covered login, role-based page access and adding a doctor.

Added `data-testid` attributes to React components so Selenium could locate elements using stable selectors instead of depending on CSS classes or visible text. Configured the tests to use a separate seeded test database to avoid interfering with the development database. Also documented a comparison between Selenium and Playwright in `docs/new-tool-selenium.md`.

After that, created another feature branch, `feature/ci-coverage`, to configure Jest code coverage with an 80% threshold and add a GitHub Actions workflow. The workflow runs backend tests with coverage and builds the frontend automatically on pushes and Pull Requests. Opened Pull Requests, addressed review comments and merged the changes after the required checks passed.

**Tools used:** Selenium WebDriver (`selenium-webdriver`), Jest, Google Chrome, GitHub Actions, JavaScript, Node.js, React, Git and GitHub. Resources: Official Selenium documentation, Jest documentation, GitHub Actions documentation, and AI assistance.

**Why:** Previously, most of my tests focused on individual functions, services and routes. However, unit tests with mocks cannot fully verify whether the frontend, backend and database work together correctly during an actual user interaction. Selenium allowed me to automate a real browser and test complete user journeys.

I also wanted to understand the differences between Selenium and Playwright before choosing a browser automation tool. Adding code coverage helped measure how much of the code was exercised by the tests, while the CI workflow automated testing and building so that problems could be detected before changes were merged.

**Problems encountered:** I initially struggled with setting up the GitHub Actions workflow because I was unfamiliar with its required folder structure and file location. I needed to understand that the workflow file had to be created at the repository root inside `.github/workflows/ci.yml`, rather than inside the backend or frontend folders. I also had difficulty creating the nested folders and the YAML file through VS Code, so I learned how to create the complete directory structure and file using PowerShell commands. Another challenge was understanding how the CI workflow connects to the project's existing backend tests, frontend build process and GitHub Pull Requests.

**What I learned:** Learned how Selenium WebDriver interacts with a real browser and how explicit waits help handle asynchronous page updates in React applications. Understood why stable `data-testid` selectors are useful for automated testing and how stale element errors can occur when the DOM changes.

Also learned the difference between unit testing with mocks and end-to-end testing through a real browser, and how both contribute to application reliability. Explored the testing pyramid and why a project generally needs many fast unit tests alongside a smaller number of end-to-end tests.

Finally, learned how to configure Jest coverage thresholds, understand the structure of a GitHub Actions workflow, create nested project directories and YAML files using PowerShell, and automate backend testing and frontend builds. I also gained a better understanding of how CI checks integrate with GitHub Pull Requests and help maintain project quality.