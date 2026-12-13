# Event Ticket Booking System

A full-stack Event Ticket Booking System built as part of the **Incubyte TDD Kata assessment**. The application allows users to discover events, book tickets, and manage their bookings. Administrators can manage events and monitor ticket availability.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Role-based access control for users and administrators.

### Event Management
- Public event listing and event details.
- Search events by name, venue, category, date range, and price range.
- Admins can create, update, and delete events.
- Admins can add seats to existing events.
- Unique event codes and seat availability tracking.

### Booking Management
- Authenticated users can book event tickets.
- Users can view their bookings.
- Users can cancel eligible bookings.
- Booking records preserve the ticket price at the time of booking.
- Cancellation restores the event's available seats.
- Booking validation prevents invalid ticket quantities and bookings for past events.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT
- bcrypt
- Zod

**Testing**
- Vitest
- Supertest
- React Testing Library

## Project Structure

```text
incubyte-event-ticket-booking/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
├── server/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── tests/
│   └── package.json
│
├── prompts/
├── screenshots/
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

### Admin Login

- Email: logesh@gmail.com
- Password: logesh@200510
- Role: ADMIN

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/logeshlokey/incubyte-event-ticket-booking.git
cd incubyte-event-ticket-booking
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file using the variables and format documented in `server/.env.example`. Configure your PostgreSQL connection and authentication secrets. Do not commit your actual `.env` file.

Generate the Prisma client and apply the database migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using `client/.env.example` and configure the backend API URL.

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

## API Endpoints

Base URL: `http://localhost:4000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Log in |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | List events |
| GET | `/events/search` | Search and filter events |
| GET | `/events/:id` | Get event details |
| POST | `/events` | Create an event (Admin) |
| PUT | `/events/:id` | Update an event (Admin) |
| POST | `/events/:id/seats` | Add seats (Admin) |
| DELETE | `/events/:id` | Delete an event (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Create a booking |
| GET | `/bookings` | Get the authenticated user's bookings |
| PATCH | `/bookings/:id/cancel` | Cancel an eligible booking |

Protected endpoints require a valid JWT. Admin-only event management endpoints require administrator authorization.

## Running Tests

Run backend tests:

```bash
cd server
npm test
```

Build the backend:

```bash
npm run build
```

Run frontend tests:

```bash
cd client
npm test
```

Build the frontend:

```bash
npm run build
```

Refer to the actual test command and environment configuration in each package's `package.json` and `.env.example`.

## Test-Driven Development

The project was developed using a Red-Green-Refactor workflow:

1. Write a test for the expected behaviour.
2. Run the test and verify that it fails.
3. Implement the minimum code required to pass.
4. Refactor while keeping the tests passing.
5. Repeat for additional functionality.

Automated tests cover authentication, event management, booking management, and frontend service/context behaviour.

## Screenshots

Add application screenshots to the `screenshots/` directory and link them here.

Suggested evidence:
- Login page
- Registration page
- User event listing
- Event details and booking
- My bookings page
- Admin dashboard
- Event creation form
- Booking cancellation result

## My AI Usage

AI tools were used as development assistants during this project.

**How AI was used:**
- Discussing application architecture and implementation approaches.
- Understanding TypeScript, React, Express, Prisma, and testing issues.
- Troubleshooting errors and build failures.
- Reviewing implementation ideas and improving documentation.

**My development responsibility:**
- Reviewed and integrated suggested code.
- Ran the application and tests.
- Debugged issues and verified functionality.
- Made implementation decisions and validated the final behaviour.

AI assistance is acknowledged transparently. The complete, unedited AI conversation history used during development is provided in the `prompts/` directory or through the conversation share link supplied with the submission.

## Author

**Logesh V.**

GitHub: https://github.com/logeshlokey

## License

This project was developed for the Incubyte TDD Kata assessment.