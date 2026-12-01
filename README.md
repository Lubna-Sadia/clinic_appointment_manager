# Clinic Appointment Manager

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