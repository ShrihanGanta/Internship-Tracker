
# InternTrack

A full-stack web application for tracking internship applications and visualizing recruiting progress. Built with Next.js and FastAPI, with PostgreSQL for persistent storage and JWT-based user authentication.

**Live Website:** [interntrack-azure.vercel.app](https://interntrack-azure.vercel.app/)

[![CI](https://github.com/ShrihanGanta/Internship-Tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/ShrihanGanta/Internship-Tracker/actions/workflows/ci.yml)

## Features

- User registration and login with JWT authentication
- Password hashing using Argon2
- Add, edit, and delete internship applications
- Optional application portal URLs with direct access to company application portals
- Search applications by company or job title
- Filter by application status and sort by date or company
- Interactive analytics with application status distribution and monthly trends
- Interview and offer statistics
- Persistent, user-specific data storage
- REST API with interactive Swagger documentation

## Tech Stack

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT / OAuth2
- Argon2

**Database**
- PostgreSQL

**Infrastructure & Testing**
- Docker
- Docker Compose
- GitHub Actions
- Pytest
- HTTPX

## Local Development

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/ShrihanGanta/Internship-Tracker.git
   cd Internship-Tracker
   ```

2. Create a `.env` file in the project root:

   ```bash
   cp .env.example .env
   ```

3. Configure the environment variables:

   ```env
   POSTGRES_PASSWORD=your_postgres_password
   SECRET_KEY=your_jwt_secret_key
   ```

   Generate random values using:

   ```bash
   openssl rand -hex 32
   ```

4. Build and start the containers:

   ```bash
   docker compose up --build
   ```

Frontend: http://localhost:3000

Backend: http://localhost:8000

API Documentation: http://localhost:8000/docs

### Database Migration

For existing PostgreSQL databases created before application portal URLs were introduced, run the following command after starting the containers:

```bash
docker compose exec backend python migrate_application_url.py
```

This migration adds the optional application URL column without deleting existing application data. Fresh database installations do not require this step.

### Stop Development

```bash
docker compose down
```

## Usage

**Authentication:** Create an account or log in to access your personal dashboard.

**Applications:** Add internship applications with company names, job titles, application dates, statuses, and optional application portal URLs.

**Dashboard:** Search, filter, sort, edit, and delete existing applications, or access company application portals directly through saved links.

**Analytics:** Visualize application distribution, monthly application activity, and recruiting statistics.

## Project Structure

```text
Internship-Tracker/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── tests/
│   ├── auth.py
│   ├── database.py
│   ├── dependencies.py
│   ├── main.py
│   ├── migrate_application_url.py
│   ├── models.py
│   ├── routes_auth.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Architecture

```mermaid
flowchart LR
    A[Client Browser] --> B[Next.js / Vercel]
    A -->|REST API + JWT| C[FastAPI / Render]
    C --> D[SQLAlchemy]
    D --> E[PostgreSQL / Neon]
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/auth/register` | Register an account |
| POST | `/auth/login` | Authenticate a user |
| GET | `/applications` | Retrieve applications |
| POST | `/applications` | Create an application |
| PUT | `/applications/{id}` | Update an application |
| DELETE | `/applications/{id}` | Delete an application |

Application endpoints require JWT authentication.

**API Documentation:** [Swagger UI](https://interntrack-backend-bl6q.onrender.com/docs)

## Testing

The backend includes 12 automated tests covering:

- Health endpoint
- Unauthorized access
- Invalid login attempts
- Application creation
- Application CRUD operations
- User data isolation
- Application creation with a valid portal URL
- Application creation without a portal URL
- Application URL updates
- Application URL removal
- Invalid URL rejection
- Unsafe URL protocol rejection

GitHub Actions runs the backend test suite, TypeScript type checking, and frontend production build validation on pushes and pull requests to the main branch.

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon |

Production credentials are managed through environment variables and excluded from version control. Cross-origin requests are restricted to configured frontend origins.

## Notes

- The backend is hosted on Render's free tier and may take additional time to respond after inactivity.
- Automated backend tests use SQLite, while the deployed application uses PostgreSQL.
- Each registered user can only access their own internship applications.
