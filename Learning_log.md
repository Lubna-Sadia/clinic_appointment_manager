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