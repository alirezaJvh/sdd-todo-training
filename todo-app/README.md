# Todo App

A full-stack Todo application built with React + FastAPI + PostgreSQL, developed as a Spec-Driven Design (SDD) learning exercise.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- [Node.js](https://nodejs.org/) ≥ 22 (for local frontend development outside Docker)
- [uv](https://docs.astral.sh/uv/) (for local backend development outside Docker)

## Quick Start (Docker)

```bash
# 1. Clone the repo and enter the project root
cd todo-app

# 2. Create backend environment file
cp backend/.env.example backend/.env
# Edit backend/.env and fill in JWT_SECRET and PASSWORD_PEPPER

# 3. Create frontend environment file
cp frontend/.env.example frontend/.env

# 4. Start all services
docker compose up
```

Services will be available at:

| Service | URL |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

## Local Development (without Docker)

### Backend

```bash
cd backend
uv sync
cp .env.example .env  # fill in values
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Running Tests

```bash
# Backend
cd backend && uv run pytest

# Frontend
cd frontend && npm run test
```

## Type Checking

```bash
# Backend
cd backend && uv run mypy app/

# Frontend
cd frontend && npm run tsc --noEmit
```

## Project Structure

```
todo-app/
├── frontend/     # React 19 SPA (Vite, TypeScript, Tailwind, TanStack)
├── backend/      # FastAPI application (Python, SQLAlchemy, PostgreSQL)
├── docker-compose.yml
└── README.md
```
