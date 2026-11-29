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