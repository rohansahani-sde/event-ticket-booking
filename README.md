# Event Ticket Booking System

A full-stack web application for browsing events and booking tickets, built with the MERN stack (MongoDB, Express, React, Node.js) for the Incubyte Software Craftsperson Apprenticeship assessment.

Users can register, search upcoming events, book tickets and cancel bookings. Admins can create, update and delete events and add seats.

## Demo

Walkthrough video: [Link](https://drive.google.com/file/d/1da2sdYgD9Iv2sYF35bWVdIcsDxix14CO/view?usp=sharing)

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Event details | Booking confirmed |
|---|---|
| ![Event details](screenshots/event-details.png) | ![Booking confirmed](screenshots/booking-confirmed.png) |

| My bookings | Admin |
|---|---|
| ![My bookings](screenshots/my-bookings.png) | ![Admin](screenshots/admin.png) |

## Features

**Users**
- Register and log in (JWT authentication)
- Browse upcoming events with search by name, venue, category, date range and price range
- Book a chosen number of tickets (disabled for sold-out or started events)
- View their bookings and cancel a booking before the event starts

**Admins**
- Add, update and delete events
- Add seats to an event

## Business rules

- Event codes are unique. Creating or updating an event with an existing code is rejected.
- The ticket count must be a whole number of at least 1 and must not exceed the available seats. Invalid requests are rejected and the seats do not change.
- Events that have already started cannot be booked.
- Each booking stores the user, event, tickets, total price (price at the time of booking x tickets), booking time and status (confirmed or cancelled).
- Only the user who made a booking can cancel it, only before the event starts. Cancelling returns the tickets to the event, and a booking cannot be cancelled twice.
- Seats are reduced with an atomic database update, so simultaneous bookings cannot oversell an event.

## Tech stack

- **Backend:** Node.js, Express 5, MongoDB Atlas with Mongoose, JWT, bcryptjs
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios
- **Testing:** Jest and Supertest

## Project structure

```
incubyte-event-ticket-booking/
├── Backend/
│   ├── src/
│   │   ├── config/        environment and database connection
│   │   ├── models/        User, Event, Booking
│   │   ├── controllers/   request handling
│   │   ├── services/      business logic
│   │   ├── routes/        API routes
│   │   ├── middleware/    auth, admin and error handling
│   │   ├── validators/    input validation
│   │   └── utils/         token generation, ApiError, admin seed script
│   └── tests/             API tests
├── Frontend/
│   └── src/               pages, components, context, hooks, services
├── prompts/               AI chat history
└── screenshots/
```

## Setup

### Prerequisites
- Node.js 18 or later
- A MongoDB database, for example a free MongoDB Atlas cluster

### Backend

```bash
cd Backend
npm install
cp .env.example .env
```

Fill in `Backend/.env`:

```
PORT=5000
MONGODB_URI=<your MongoDB connection string for the app database>
MONGODB_URI_TEST=<a connection string for a separate test database, name ending in _test>
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=1d
ADMIN_NAME=Admin
ADMIN_EMAIL=<admin email>
ADMIN_PASSWORD=<admin password>
```

Create the admin user and start the server:

```bash
npm run seed:admin
npm run dev
```

The API runs on `http://localhost:5000`. Health check: `GET /api/health`.

### Frontend

```bash
cd Frontend
npm install
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api` in `Frontend/.env`, then:

```bash
npm run dev
```

The app runs on `http://localhost:5173`. Register a normal user in the app, or log in with the admin credentials from your `.env` to manage events.

## API

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/events` | User | Upcoming events |
| GET | `/api/events/search` | User | Search by name, venue, category, startDate, endDate, minPrice, maxPrice |
| GET | `/api/events/:id` | User | Event details |
| POST | `/api/events` | Admin | Add an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats, body `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | Book tickets, body `{ "tickets": 2 }` |
| GET | `/api/bookings/me` | User | The logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | User | Cancel your own booking |

Errors are returned as JSON: `{ "message": "..." }`.

## Tests

```bash
cd Backend
npm test
npm run test:coverage
```

Tests run against a separate test database (`MONGODB_URI_TEST`) and refuse to run if its name does not end with `_test`.

### Test report

[FILL: paste the summary from Backend/TEST_REPORT.md, for example:
Test suites: X passed, X total
Tests: X passed, X total
Coverage: statements X%, branches X%, functions X%, lines X%]

The full report is in [Backend/TEST_REPORT.md](Backend/TEST_REPORT.md).

Note on process: the backend was built first and the tests were written afterwards. I did not follow strict test-first development for most of this project, so the commit history does not show a full Red-Green-Refactor pattern.

## My AI Usage

### Tools used

1. **Claude (Anthropic), chat.** Planning and guidance for the backend.
2. **Antigravity, coding agent.** Frontend implementation, UI polish and the test suite.

### How I used them

**Claude chat (backend).** I decided on the stack (MERN with JavaScript), the folder structure and the order of work. Claude explained each step and gave the code, and I typed and ran it myself, adapting it where I needed to: repository setup, Express app and MongoDB Atlas connection, user model and JWT authentication, auth and admin middleware, the event model with CRUD and search, and the add-seats and booking logic with atomic seat updates. I tested each step with API calls before moving on.

**Antigravity (frontend and tests).** I wrote a design brief and gave the agent one prompt at a time, with the API contract included. It generated the Vite and Tailwind setup, the auth context and routes, the events dashboard, booking dialog, My Bookings, event details, admin dashboard and several rounds of UI polish. I reviewed each result in the browser, checked every flow against the business rules and asked for changes where it fell short. I also used it to write the Jest and Supertest tests and the test report.

**Commits.** Commits where an AI tool helped carry a `Co-authored-by:` trailer, and the commit message says what the AI did. [FILL: if some commits do not have the trailer, say which ones and why.]

**Chat history.** The full, unedited conversations are in the [prompts/](prompts/) folder: `prompts/Coding-Agent/` for the agent sessions.
