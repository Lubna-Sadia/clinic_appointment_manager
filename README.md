# Clinic Appointment Manager

![CI](https://github.com/Lubna-Sadia/clinic_appointment_manager/actions/workflows/ci.yml/badge.svg)

A web application for managing clinic appointments: patients book slots with doctors, pay fees, and get notifications.

## Tech stack
- Backend: Node.js, Express, SQLite
- Frontend: React (Vite)
- Testing: Jest (unit tests and mocks), Selenium (end-to-end)

## Modules
1. Authentication
2. Doctors and schedule
3. Appointment booking
4. Billing and payment
5. Notifications

## Conventions
- Branches: `feature/<name>`, `bugfix/<name>`, `docs/<name>`
- Commits: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`
- Every feature goes through a pull request into `main`.

## How to run
1. Install dependencies: `cd backend`, then `npm install`
2. Run the tests: `npm test`
3. Start the server: `npm start` (runs on http://localhost:3000)
4. Fill the database with demo data (first time only): `npm run seed`
5. In a second terminal: `cd frontend`, then `npm install` and `npm run dev`
6. Open http://localhost:5173

Demo accounts: `admin@clinic.com` / `admin123` and `patient@clinic.com` / `patient123`.

## API endpoints
| Method | Path | Access |
|---|---|---|
| GET | /health | public |
| POST | /auth/register | public |
| POST | /auth/login | public |
| GET | /doctors | public |
| POST | /doctors | admin |
| GET | /doctors/:id/slots | public |
| POST | /doctors/:id/slots | admin |
| POST | /appointments | patient |
| GET | /appointments/mine | patient |
| DELETE | /appointments/:id | patient (own) or admin |
| POST | /payments | patient |
| GET | /notifications/mine | patient |

## End-to-end tests (Selenium)
Requires Google Chrome. Start the backend with a test database and the frontend, then run the tests:

1. Terminal 1: `cd backend`, then set `DB_FILE=e2e.db`, run `npm run seed` and `npm start`
2. Terminal 2: `cd frontend`, then `npm run dev`
3. Terminal 3: `cd e2e`, then `npm install` and `npm test`


## Continuous integration
Every push and pull request to `main` runs GitHub Actions: backend unit tests with a coverage threshold (80% lines and functions) and a production build of the frontend. The Selenium tests are run locally because they need a browser and both servers.