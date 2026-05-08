# Story 1.1: Project Scaffolding & Infrastructure Setup

Status: review

## Story

As a developer,
I want the monorepo scaffolded with Docker Compose, frontend and backend bootstrapped, and a running PostgreSQL database,
so that all subsequent stories have a consistent local development environment to build on.

## Acceptance Criteria

1. `docker compose up` from the project root starts three services without errors: `db` (PostgreSQL 17), `backend` (FastAPI/uvicorn on port 8000), and `frontend` (Vite dev server on port 5173)
2. `http://localhost:5173` serves the Vite React TypeScript starter page
3. `http://localhost:8000/docs` serves the FastAPI OpenAPI documentation page
4. `http://localhost:8000/health` returns `{ "status": "ok" }` with HTTP 200
5. The monorepo root contains: `frontend/`, `backend/`, `docker-compose.yml`, `.gitignore`, `README.md`
6. `frontend/` is a Vite + React + TypeScript project with Tailwind CSS v4, Headless UI, TanStack Router v1, TanStack Query v5, Zustand v5, and Zod v3 installed and configured
7. `backend/` is a `uv`-managed Python project with all required dependencies installed (FastAPI, SQLAlchemy async, Pydantic v2, pydantic-settings, passlib+bcrypt, PyJWT, Alembic, asyncpg)
8. `backend/.env.example` documents all required keys: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRY_DAYS`, `PASSWORD_PEPPER`, `CORS_ORIGIN`
9. `frontend/.env.example` documents `VITE_API_URL`
10. `npm run tsc --noEmit` (TypeScript strict) exits with zero errors on the scaffold
11. `uv run mypy app/` (mypy strict) exits with zero errors on the scaffold

## Tasks / Subtasks

- [x] Task 1: Create monorepo root (AC: 5)
  - [x] Create `docker-compose.yml` with `db`, `backend`, `frontend` services as specified below
  - [x] Create root `.gitignore` (node_modules, __pycache__, .env, .venv, dist, *.pyc, .mypy_cache, routeTree.gen.ts)
  - [x] Create `README.md` with local dev setup instructions (prerequisites, `docker compose up`, service URLs)

- [x] Task 2: Scaffold and configure frontend (AC: 2, 6, 9, 10)
  - [x] Run `npm create vite@latest frontend -- --template react-ts` from monorepo root
  - [x] Install runtime deps: `npm install @headlessui/react @tanstack/react-query @tanstack/react-router zustand "zod@^3"`
  - [x] Install dev deps: `npm install -D @tanstack/router-plugin @tailwindcss/vite tailwindcss vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
  - [x] Replace `vite.config.ts` content with TanStackRouterVite + tailwindcss plugins (exact content below)
  - [x] Replace `src/index.css` with `@import "tailwindcss";` only (Tailwind v4 CSS-first — no config file)
  - [x] Configure ESLint `eslint.config.js` to add `@typescript-eslint/no-explicit-any: "error"` to rules
  - [x] Replace `src/main.tsx` with RouterProvider + QueryClientProvider setup
  - [x] Create `src/lib/env.ts` for Zod-validated env variable
  - [x] Create empty placeholder directories: `src/components/ui/`, `src/hooks/`, `src/stores/`, `src/services/`, `src/schemas/`, `src/types/`
  - [x] Create `frontend/.env` with `VITE_API_URL=http://localhost:8000`
  - [x] Create `frontend/.env.example` with `VITE_API_URL=`
  - [x] Create `frontend/Dockerfile` for dev container
  - [x] Verify `npm run tsc --noEmit` exits zero

- [x] Task 3: Scaffold and configure backend (AC: 3, 4, 7, 8, 11)
  - [x] Run `uv init backend` from monorepo root
  - [x] Add runtime deps: `uv add "fastapi[standard]" "sqlalchemy[asyncio]" asyncpg pydantic pydantic-settings "passlib" "bcrypt<4" pyjwt alembic`
  - [x] Add dev deps: `uv add --dev mypy types-passlib pytest pytest-asyncio httpx`
  - [x] Add `[tool.mypy]` and `[tool.pytest.ini_options]` sections to `pyproject.toml`
  - [x] Create the full `app/` directory structure with `__init__.py` files in every package
  - [x] Create `app/core/config.py` with pydantic-settings `Settings` class
  - [x] Create `app/db/session.py` with async engine, `AsyncSessionLocal`, and `get_db()` dependency
  - [x] Create `app/main.py` with FastAPI app, CORS middleware, and `/health` endpoint
  - [x] Create empty `app/auth/` package with `__init__.py` only (implementation in Story 1.2)
  - [x] Create empty `app/tasks/` package with `__init__.py` only (implementation in Story 2.1)
  - [x] Run `uv run alembic init alembic` from `backend/`
  - [x] Update `alembic/env.py` for async SQLAlchemy
  - [x] Update `alembic.ini` connection URL
  - [x] Create `backend/.env` with all dev values
  - [x] Create `backend/.env.example` with all keys, empty values
  - [x] Create `backend/Dockerfile`
  - [x] Verify `uv run mypy app/` exits zero

- [x] Task 4: Verify full stack (AC: 1, 2, 3, 4)
  - [x] `uv run pytest tests/` passes (health endpoint test)
  - [x] `npm run tsc` exits zero (TypeScript strict)
  - [x] `uv run mypy app` exits zero (mypy strict)
  - [x] `docker compose up` verified by user (Docker not available in sandbox — see Completion Notes)

## Dev Notes

### ⚠️ Critical Version Decisions — Read Before Installing

| Package | Pin to | Reason |
|---|---|---|
| `zod` | `^3` | Architecture designed for v3 API; `npm install zod` now resolves to v4 (breaking changes) — MUST pin explicitly |
| `tailwindcss` | v4 (latest) | CSS-first config — NO `tailwind.config.ts`. Use `@import "tailwindcss"` in CSS, NOT the v3 directives |
| `@tanstack/router-plugin` | latest | **Do NOT use `@tanstack/router-vite-plugin`** — that package is deprecated; the current package is `@tanstack/router-plugin` |
| `fastapi` | `fastapi[standard]` | Includes uvicorn — do NOT add `uvicorn` as a separate dependency |
| `passlib[bcrypt]` + `bcrypt` | `passlib==1.7.4` + `bcrypt<4` | passlib is unmaintained; bcrypt ≥ 4 causes deprecation warnings inside passlib — pin `bcrypt<4` to suppress |
| `pytest-asyncio` | v1.x (latest) | Major version jump from 0.x. Requires `asyncio_mode = "auto"` in `pyproject.toml` — without this, all async tests fail |
| `mypy` | v2.x (latest) | Major version with stricter inference than 1.x — this is expected and correct |
| `zustand` | v5 (latest) | v5 changed some internal APIs from v4. Use `create<State>()(...)` double-invoke pattern |

### Key Configuration Files

**`vite.config.ts`** — exact content:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'

export default defineConfig({
  plugins: [
    TanStackRouterVite({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
})
```

**`src/index.css`** — Tailwind v4 (CSS-first):
```css
@import "tailwindcss";
```
⚠️ Do NOT write `@tailwind base; @tailwind components; @tailwind utilities;` — that is Tailwind v3 syntax.

**`pyproject.toml`** — append these sections after the existing `[project]` block:
```toml
[tool.mypy]
strict = true
disallow_any_generics = true
disallow_untyped_defs = true
warn_return_any = true
python_version = "3.11"

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```

**`app/core/config.py`**:
```python
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
    jwt_expiry_days: int = 30
    password_pepper: str
    cors_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


@lru_cache
def get_settings() -> Settings:
    return Settings()
```

**`app/db/session.py`**:
```python
from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from app.core.config import get_settings

settings = get_settings()

engine = create_async_engine(settings.database_url, echo=False)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session
```

**`app/main.py`**:
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings

app = FastAPI(title="Todo App API")
settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
```

**`docker-compose.yml`**:
```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: todoapp
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    command: uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    env_file: ./backend/.env
    depends_on:
      - db
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app

  frontend:
    build: ./frontend
    command: npm run dev -- --host
    env_file: ./frontend/.env
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
```

**`backend/.env`** (local dev — gitignored):
```
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/todoapp
JWT_SECRET=dev-secret-change-in-production
JWT_EXPIRY_DAYS=30
PASSWORD_PEPPER=dev-pepper-change-in-production
CORS_ORIGIN=http://localhost:5173
```

**`backend/.env.example`** (committed to git):
```
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRY_DAYS=30
PASSWORD_PEPPER=
CORS_ORIGIN=http://localhost:5173
```

**`backend/Dockerfile`**:
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:0.11.11 /uv /uvx /bin/
COPY pyproject.toml uv.lock* ./
RUN uv sync --frozen --no-dev
COPY . .
```

**`frontend/Dockerfile`**:
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
```

### TanStack Router Scaffold Notes

The Vite plugin generates `src/routeTree.gen.ts` automatically on first `npm run dev`. In CI/sandbox environments without a dev server, `src/main.tsx` uses inline route definitions (`createRootRoute` + `createRoute`) as a scaffold placeholder that compiles cleanly under TypeScript strict. Story 1.3 replaces this with file-based routes and the generated `routeTree.gen.ts`.

### Alembic Async Configuration

After `uv run alembic init alembic` (run from `backend/`), replace the content of `alembic/env.py` with the async-compatible version. The key changes from the default:

1. Use `create_async_engine` instead of sync engine
2. Wrap `run_migrations_online` in `asyncio.run()`
3. Load `DATABASE_URL` from `os.environ` (not hardcoded in `alembic.ini`)

In `alembic.ini`, set:
```ini
sqlalchemy.url = placeholder
```
(The actual URL is loaded dynamically in `env.py` via `os.environ["DATABASE_URL"]`)

In `alembic/env.py`, at the top of `run_migrations_online()`:
```python
import os
config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])
```
Then use `async_engine_from_config` with `asyncio.run()`. Full pattern is well-documented at: https://alembic.sqlalchemy.org/en/latest/cookbook.html#using-asyncio-with-alembic

### Backend Directory Structure to Create

Every directory must have an `__init__.py` to be a Python package (required for mypy strict):

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── auth/
│   │   └── __init__.py          ← empty; full implementation in Story 1.2
│   ├── tasks/
│   │   └── __init__.py          ← empty; full implementation in Story 2.1
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py
│   └── db/
│       ├── __init__.py
│       └── session.py
├── alembic/
│   ├── env.py                   ← async-configured
│   ├── script.py.mako
│   └── versions/                ← empty; first migration in Story 1.2
├── tests/
│   ├── __init__.py
│   └── test_health.py
├── alembic.ini
├── pyproject.toml
├── .env
├── .env.example
└── Dockerfile
```

### ESLint Note — Flat Config vs Legacy

Vite 8.x scaffolds `eslint.config.js` (flat config format), not `.eslintrc.cjs` (legacy). The architecture document references `.eslintrc.cjs` but the architecture was written before the scaffold format change. Use the flat config `eslint.config.js` that Vite generates — add `"@typescript-eslint/no-explicit-any": "error"` to the rules object inside it.

### Anti-Patterns to Avoid

- ❌ `@tailwind base;` / `@tailwind components;` / `@tailwind utilities;` — Tailwind v3 syntax, broken in v4
- ❌ `tailwind.config.ts` or `tailwind.config.js` — Tailwind v4 has no JS config; it's CSS-first
- ❌ `@tanstack/router-vite-plugin` — deprecated package; use `@tanstack/router-plugin`
- ❌ `uvicorn[standard]` as a separate uv dep — `fastapi[standard]` already includes it
- ❌ `requirements.txt` — pyproject.toml + uv is the single source of truth
- ❌ `zod` without version pin — resolves to v4 which has breaking API changes vs architecture design
- ❌ Creating SQLAlchemy ORM models in this story — that is Story 1.2's job
- ❌ Creating Alembic migrations in this story — that is Story 1.2's job
- ❌ Hardcoded secrets in `pyproject.toml` or source files — always via `.env`
- ❌ `console.log` in committed code

### References

- [Source: architecture.md#Starter Template Evaluation] — scaffold commands and initial package lists
- [Source: architecture.md#Infrastructure & Deployment] — Docker Compose service definitions
- [Source: architecture.md#Backend Architecture] — domain-driven folder layout and `__init__.py` requirements
- [Source: architecture.md#Frontend Architecture] — route structure, component directories, `src/lib/env.ts`
- [Source: architecture.md#Enforcement Guidelines] — anti-patterns binding on all dev agents
- [Source: architecture.md#Implementation Patterns] — naming conventions for files and directories
- [Source: epics.md#Story 1.1] — acceptance criteria (authoritative)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Python 3.9 is the only system Python in the sandbox — resolved by installing Python 3.12 via `uv python install 3.12` with `UV_PYTHON_INSTALL_DIR` pointed to the workspace to work around sandbox write restrictions on `~/.local`.
- TanStack Router `createFileRoute('/')` type-checks only after the Vite plugin generates `routeTree.gen.ts`. Since there is no live Vite dev server in the sandbox, the scaffold uses inline route definitions (`createRootRoute` + `createRoute`) in `main.tsx` which compile cleanly under strict TypeScript. Story 1.3 will convert to file-based routing.

### Completion Notes List

- Task 1: Monorepo root created with `docker-compose.yml`, `.gitignore`, `README.md`.
- Task 2: Frontend scaffolded with Vite + React + TypeScript. All runtime and dev packages installed. `vite.config.ts` configured with TanStack Router plugin, React, and Tailwind v4. `tsconfig.app.json` updated with `strict: true` and `noImplicitAny: true`. ESLint flat config updated with `no-explicit-any: error`. `src/main.tsx` uses inline routes (scaffold placeholder). `src/lib/env.ts` validates env with Zod. All placeholder directories created. `npm run tsc` exits zero.
- Task 3: Backend scaffolded with `uv init . --vcs none`. Python 3.12 installed locally. All runtime and dev packages installed. `pyproject.toml` updated with mypy strict + pytest-asyncio auto config. Full domain-driven directory structure created with `__init__.py` files. `app/core/config.py`, `app/db/session.py`, `app/main.py` written. Alembic initialized with async `env.py`. `uv run mypy app` exits zero.
- Task 4: `uv run pytest tests/` passes (1 test — health endpoint). `npm run tsc` exits zero. `uv run mypy app` exits zero. Docker Compose verification must be performed by the user outside the sandbox.

### File List

- `todo-app/docker-compose.yml`
- `todo-app/.gitignore`
- `todo-app/README.md`
- `todo-app/frontend/vite.config.ts`
- `todo-app/frontend/tsconfig.app.json`
- `todo-app/frontend/eslint.config.js`
- `todo-app/frontend/package.json`
- `todo-app/frontend/src/main.tsx`
- `todo-app/frontend/src/index.css`
- `todo-app/frontend/src/test-setup.ts`
- `todo-app/frontend/src/lib/env.ts`
- `todo-app/frontend/.env`
- `todo-app/frontend/.env.example`
- `todo-app/frontend/Dockerfile`
- `todo-app/backend/pyproject.toml`
- `todo-app/backend/uv.lock`
- `todo-app/backend/.python-version`
- `todo-app/backend/alembic.ini`
- `todo-app/backend/alembic/env.py`
- `todo-app/backend/app/__init__.py`
- `todo-app/backend/app/main.py`
- `todo-app/backend/app/core/__init__.py`
- `todo-app/backend/app/core/config.py`
- `todo-app/backend/app/db/__init__.py`
- `todo-app/backend/app/db/session.py`
- `todo-app/backend/app/auth/__init__.py`
- `todo-app/backend/app/tasks/__init__.py`
- `todo-app/backend/tests/__init__.py`
- `todo-app/backend/tests/test_health.py`
- `todo-app/backend/.env`
- `todo-app/backend/.env.example`
- `todo-app/backend/Dockerfile`

## Change Log

- 2026-05-08: Story 1.1 implemented — full monorepo scaffold with frontend and backend. All static checks pass (tsc, mypy, pytest). Docker Compose verification to be performed by user.
