# Online Voting System

A secure, production-ready full-stack online voting application with user/candidate registration, email & mobile OTP verification, admin controls, and one-vote-per-user elections.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Framer Motion
- **Backend:** Spring Boot 3, Spring Security, JWT, Spring Data JPA
- **Database:** MySQL

## Prerequisites

- **JDK 17+**
- **Node.js 18+** and npm
- **MySQL 8** (running locally or remote)

## Quick Start

### 1. Database

Create a database and optionally run the schema:

```bash
mysql -u root -p
CREATE DATABASE voting_db;
# Optional: run database/schema.sql if not using JPA ddl-auto
```

### 2. Backend

```bash
cd backend
# Set env or create application-local.yml with your DB and JWT settings
# Example: copy application.yml and set DB_PASSWORD, JWT_SECRET
mvn spring-boot:run
```

Backend runs at **http://localhost:8080**.

Default admin (created on first run):

- Email: `admin@voting.com`
- Password: `Admin@123`

Set env vars to override:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- `JWT_SECRET` (min 32 chars for HS256)
- `MAIL_USERNAME`, `MAIL_PASSWORD` (for email verification; if not set, OTP is logged/skipped)

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: VITE_API_BASE_URL=http://localhost:8080
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**.

## Project Structure

```
online-voting-system/
├── backend/                 # Spring Boot API
│   ├── src/main/java/com/voting/
│   │   ├── config/          # Security, CORS, JWT config
│   │   ├── controller/      # REST controllers
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Global exception handler
│   │   ├── repository/      # JPA repositories
│   │   ├── security/        # JWT filter, UserPrincipal
│   │   └── service/         # Business logic
│   └── src/main/resources/
│       └── application.yml
├── frontend/                # React Vite app
│   ├── src/
│   │   ├── api/             # Axios instance
│   │   ├── components/      # Layout, ProtectedRoute, Toast, Spinner
│   │   ├── context/         # AuthContext
│   │   └── pages/           # Landing, Login, Register, Dashboards, Results
│   └── index.html
├── database/
│   └── schema.sql           # MySQL schema (optional)
├── docs/
│   └── API.md               # API documentation
└── postman/
    └── Voting-System.postman_collection.json
```

## User Roles

| Role     | Description |
|----------|-------------|
| **USER**    | Register, verify email/OTP, vote once per election, view results after election ends. |
| **CANDIDATE** | Register as candidate (party, manifesto, photo), wait for admin approval; view vote count after election ends. |
| **ADMIN**   | Approve users/candidates, create/start/stop elections, view dashboard and results. |

## Security

- Passwords hashed with **BCrypt**
- **JWT** for stateless auth; token in `Authorization: Bearer <token>`
- **Role-based** access: `/api/admin/**` (ADMIN), `/api/candidate/**` (CANDIDATE), `/api/user/**` (USER, ADMIN)
- One vote per user per election enforced in backend
- CORS configured via `app.cors.allowed-origins` (default: localhost:5173, 3000)

## API Overview

- **Auth:** `POST /api/auth/register`, `/login`, `/verify-email`, `/verify-otp`, `/request-otp`
- **User:** `GET /api/user/profile`, `/user/candidates`, `/user/elections/active`, `/user/elections/ended`, `POST /api/user/vote`, `GET /api/user/results/{electionId}`
- **Candidate:** `POST /api/candidate/register`, `GET /api/candidate/status`
- **Admin:** `GET /api/admin/dashboard`, `/admin/pending-users`, `/admin/pending-candidates`, `/admin/elections`, `/admin/results`, `PUT /api/admin/approve-user/{id}`, `/approve-candidate/{id}`, `POST /api/admin/start-election`, `/stop-election`, `POST /api/admin/elections`, etc.

See **docs/API.md** and **postman/Voting-System.postman_collection.json** for full details.

## Sample Test Data

1. **Admin:** Login with `admin@voting.com` / `Admin@123`.
2. **User:** Register a new user → verify email (use link or call verify-email API with token) → verify OTP (use request-otp then verify-otp).
3. **Candidate:** As a registered USER, go to “Register as Candidate” (or `/candidate/register`), submit party name and manifesto. Admin approves from Admin Dashboard.
4. **Election:** Admin creates an election, starts it. Users vote from User Dashboard. Admin stops election; results appear for users and in Admin Dashboard.

## Environment Variables (Backend)

| Variable | Description | Default |
|----------|-------------|---------|
| DB_HOST | MySQL host | localhost |
| DB_PORT | MySQL port | 3306 |
| DB_NAME | Database name | voting_db |
| DB_USERNAME | DB user | root |
| DB_PASSWORD | DB password | (empty) |
| JWT_SECRET | Secret for JWT (min 32 chars) | (dev default in yml) |
| JWT_EXPIRATION_MS | Token expiry (ms) | 86400000 |
| MAIL_USERNAME / MAIL_PASSWORD | SMTP for email/OTP | (optional) |
| CORS_ORIGINS | Allowed origins (comma-separated) | http://localhost:5173, http://localhost:3000 |

## License

MIT.
