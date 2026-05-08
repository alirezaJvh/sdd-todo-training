---
stepsCompleted: [step-01-init, step-02-context, step-03-starter, step-04-decisions, step-05-patterns, step-06-structure, step-07-validation, step-08-complete]
status: 'complete'
completedAt: '2026-05-08T12:01:00+02:00'
inputDocuments: ['_bmad-output/planning-artifacts/prd.md']
workflowType: 'architecture'
project_name: 'Todo App'
user_name: 'Alireza'
date: '2026-05-07'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:** 28 FRs across 5 capability areas.

| Area | FRs | Architectural Implication |
|---|---|---|
| User Account Management | FR1–8 | Auth service, users table, JWT issuance, bcrypt hashing |
| Task Management | FR9–17 | Tasks table with user FK, CRUD endpoints, user-scoped queries |
| Application Feedback & States | FR18–22 | React Query loading/error states + Zustand for local UI state |
| Data Persistence | FR23–25 | PostgreSQL, JWT stored client-side |
| Cross-Device Access | FR26–28 | Responsive layout (Tailwind), keyboard-accessible Headless UI primitives |

**Non-Functional Requirements:** 20 NFRs driving architectural decisions.

- **Performance:** < 200ms API responses, < 1s TTI, 100ms UI feedback pre-server-response — React Query's optimistic updates handle this pattern cleanly
- **Security:** pepper + bcrypt (cost ≥ 12) — `PASSWORD_PEPPER` env var concatenated before hashing; JWT via env var (pydantic-settings), 30-day expiry, HTTP 401 on missing/invalid token, all task queries user-scoped at DB layer
- **Accessibility:** WCAG 2.1 AA — Headless UI provides accessible primitives (focus management, ARIA) out of the box; Tailwind handles contrast via design tokens
- **Maintainability:** < 10min local setup, independent frontend/backend deploy, all config via `.env` + pydantic-settings, `/docs` auto-generated

**Scale & Complexity:**
- Primary domain: Full-stack web (SPA + REST API)
- Complexity: Low — no real-time, no multi-tenancy, no external integrations
- Estimated architectural components: ~8 (React SPA, FastAPI app, PostgreSQL, JWT middleware, users table, tasks table, React Query layer, Zustand store)

### Technical Constraints & Dependencies

**Backend:**
- FastAPI (Python) — async, OpenAPI auto-generated at `/docs`
- Pydantic v2 — all request/response models, input validation
- pydantic-settings — env/`.env` file loading for all configuration
- SQLAlchemy — ORM for PostgreSQL access
- passlib (bcrypt) — password hashing, cost factor ≥ 12
- PyJWT — JWT signing and verification
- PostgreSQL — relational database

**Frontend:**
- React (Vite) — SPA, static build output
- TanStack Query (React Query) — all server-state: task list, auth, API mutations
- Zustand — client-state: local UI state not tied to server data
- Headless UI — accessible unstyled component primitives
- Tailwind CSS — utility-first styling
- fetch API — HTTP communication with backend

**Configuration:**
- All backend secrets and URLs via `.env` files loaded through pydantic-settings
- Frontend API base URL via Vite `.env` variables (`VITE_API_URL`)
- CORS middleware in FastAPI configured for frontend origin

### Cross-Cutting Concerns Identified

1. **Authentication & Authorization** — JWT verification middleware on all task routes; user ID from token scopes every DB query
2. **Server-State / Client-State Boundary** — React Query owns all API-derived state; Zustand owns ephemeral UI state only
3. **Error Handling** — consistent Pydantic error envelope server-side; React Query error states surface to UI components
4. **Input Validation** — Pydantic at API layer; form-level validation at React component layer
5. **Environment Configuration** — pydantic-settings for backend; Vite `.env` variables for frontend
6. **Responsive Layout** — Tailwind breakpoints (sm: 375px, lg: 1280px) applied consistently across all components

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web application — separate frontend SPA and backend API, organized as a monorepo with two independently deployable units.

### Approach: Two Scaffolded Projects in a Monorepo

No single starter covers this exact stack. Each project is scaffolded with its official toolchain and organized under a shared root.

**Monorepo root structure:**
```
todo-app/
├── frontend/         # React SPA
├── backend/          # FastAPI application
├── docker-compose.yml
└── README.md
```

### Frontend Initialization

**Initialization Command:**
```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install @headlessui/react @tanstack/react-query zustand
npm install -D tailwindcss @tailwindcss/vite
```

**Architectural Decisions Established:**

- **Language:** TypeScript — strict mode (`"strict": true`, `"noImplicitAny": true` in `tsconfig.json`)
- **Lint enforcement:** ESLint rule `@typescript-eslint/no-explicit-any: "error"` — blocks `any` at lint time
- **Build Tooling:** Vite 9.x — dev server at `localhost:5173`
- **Runtime:** React 19
- **Styling:** Tailwind CSS via `@tailwindcss/vite` plugin
- **Component Primitives:** Headless UI — accessible, unstyled, composable
- **Server State:** TanStack Query — fetching, caching, mutations, loading/error states
- **Client State:** Zustand — minimal store for UI-only state
- **Code Organization:** `src/components/`, `src/hooks/`, `src/stores/`, `src/services/`, `src/types/`

### Backend Initialization

**Initialization Command:**
```bash
uv init backend && cd backend
uv add fastapi "uvicorn[standard]" sqlalchemy asyncpg pydantic pydantic-settings \
  "passlib[bcrypt]" pyjwt alembic psycopg2-binary
uv add --dev mypy types-passlib
```

- `uv init` creates the project with `pyproject.toml` and `.venv` — no manual venv activation needed
- `uv run uvicorn app.main:app --reload` — runs the dev server
- `uv run mypy app/` — runs type checking
- `pyproject.toml` is the single source of truth; no `requirements.txt` needed

**Project Structure:**
```
backend/
├── app/
│   ├── auth/
│   │   ├── router.py        # POST /api/v1/auth/register, /api/v1/auth/login
│   │   ├── service.py       # Auth business logic
│   │   ├── repository.py    # User DB queries
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── models.py        # SQLAlchemy User model
│   │   └── dependencies.py  # get_current_user JWT dependency
│   ├── tasks/
│   │   ├── router.py        # GET/POST/PATCH/DELETE /api/v1/tasks
│   │   ├── service.py       # Task business logic
│   │   ├── repository.py    # Task DB queries (user-scoped)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── models.py        # SQLAlchemy Task model
│   ├── core/
│   │   ├── config.py        # pydantic-settings Settings class (@lru_cache)
│   │   └── security.py      # pepper+bcrypt helpers + PyJWT sign/verify
│   ├── db/
│   │   └── session.py       # async engine + get_db()
│   └── main.py              # FastAPI app, CORS, router registration
├── alembic/                 # DB migrations
├── tests/
├── .env
├── .env.example
└── pyproject.toml
```

**Architectural Decisions Established:**

- **Language:** Python — mypy strict mode (`strict = true`, `disallow_any_generics = true`, `disallow_untyped_defs = true`)
- **Package Management:** uv — replaces pip + venv
- **Framework:** FastAPI async, OpenAPI auto-generated at `/docs`
- **Config:** pydantic-settings `Settings` class with `@lru_cache`, reads from `.env`
- **ORM:** SQLAlchemy 2.x async with `asyncpg` driver
- **Migrations:** Alembic
- **Validation:** Pydantic v2 schemas for all request/response models
- **Auth:** passlib bcrypt (cost ≥ 12) with pepper (`PASSWORD_PEPPER` env var concatenated before hashing) + PyJWT (HS256)
- **Structure:** Router → Service → Repository separation of concerns

**Note:** Project initialization (monorepo setup, frontend scaffold, backend scaffold, Docker Compose wiring) should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- JWT stored in localStorage; `Authorization: Bearer <token>` header on all API calls
- All API routes prefixed `/api/v1/`
- Uniform JSON error envelope across all endpoints: `{ "detail": "message" }`
- TanStack Router for client-side routing
- Zod for all schema validation on the frontend
- Domain-driven backend structure — each domain owns its full vertical slice

**Important Decisions (Shape Architecture):**
- Docker Compose for local dev orchestration (db + backend + frontend)
- pytest + httpx + pytest-asyncio for backend testing; Vitest + React Testing Library for frontend
- No refresh tokens in v1 — 30-day JWT expiry, re-login on expiry

**Deferred Decisions (Post-MVP):**
- Deployment target (not in scope for SDD exercise v1)
- E2E testing (Playwright or Cypress — deferred)
- Token refresh strategy (revisit if auth UX becomes a concern)

### Data Architecture

**Database:** PostgreSQL via SQLAlchemy 2.x async ORM (`asyncpg` driver)

**Data Model:**

```
users
├── id               UUID, primary key
├── email            VARCHAR, unique, not null
├── hashed_password  VARCHAR, not null
└── created_at       TIMESTAMP WITH TIME ZONE, default now()

tasks
├── id           UUID, primary key
├── user_id      UUID, foreign key → users.id, ON DELETE CASCADE
├── description  TEXT, not null
├── is_complete  BOOLEAN, default false
└── created_at   TIMESTAMP WITH TIME ZONE, default now()
```

**Migrations:** Alembic — all schema changes via versioned migration files, never manual `ALTER TABLE`

**Session Management:** `get_db()` async dependency injected per request; `expire_on_commit=False` on session factory

### Authentication & Security

**JWT Storage:** localStorage on the client — `Authorization: Bearer <token>` header on all API requests

**JWT Configuration:**
- Algorithm: HS256
- Expiry: 30 days
- Secret: loaded from `.env` via pydantic-settings, never hardcoded
- No refresh tokens in v1 — expired token → redirect to login

**Auth Flow:**
1. `POST /api/v1/auth/register` → hash password, create user, return JWT
2. `POST /api/v1/auth/login` → verify password, return JWT
3. Frontend stores JWT in localStorage on success
4. React Query includes JWT in all task request headers via a shared `authHeaders()` helper
5. FastAPI `get_current_user` dependency (in `app/auth/dependencies.py`) verifies JWT on all task routes
6. `401` response → Zustand clears auth state, redirect to login

**Password Hashing:** passlib bcrypt, cost factor 12, with pepper — `PASSWORD_PEPPER` (from env) is concatenated to the plaintext password before hashing; verification re-applies the same pepper before `bcrypt.verify()`

### API & Communication Patterns

**Versioning:** All endpoints under `/api/v1/` — e.g. `/api/v1/auth/register`, `/api/v1/tasks`

**Error Response Envelope:** All API errors return the same shape:
```json
{ "detail": "Human-readable error message" }
```
- FastAPI's `HTTPException` uses this shape natively
- Pydantic validation errors caught and re-raised as `422` with the same envelope
- No nested error objects, no error codes — flat and consistent

**CORS:** FastAPI `CORSMiddleware` configured for `http://localhost:5173` in development; production origin via env var

**API Documentation:** FastAPI auto-generates OpenAPI at `/docs` — used as the living API reference throughout development

### Frontend Architecture

**Routing:** TanStack Router — fully type-safe routes, native Zod integration for search params

**Route Structure:**
```
/           → redirect to /tasks (if authed) or /login
/login      → Login page (public)
/register   → Register page (public)
/tasks      → Task list page (protected)
```

**Auth Guard:** TanStack Router `beforeLoad` on the `/tasks` route — checks Zustand auth store; redirects to `/login` if no token

**State Boundaries:**
- **React Query:** task list, current user — all server-derived state
- **Zustand:** JWT token, `isAuthenticated` flag, ephemeral UI state

**Validation with Zod:**
- API response schemas — all React Query responses parsed through Zod schemas
- Form schemas — register, login, task creation
- Env validation — `VITE_API_URL` validated at app startup
- Route search params — via TanStack Router's built-in Zod support

**Component Organization:**
```
src/
├── components/   # Reusable UI (TaskItem, TaskList, AuthForm, etc.)
├── routes/       # TanStack Router route files
├── hooks/        # Custom React hooks
├── stores/       # Zustand stores (auth.store.ts)
├── services/     # API fetch functions (tasks.api.ts, auth.api.ts)
├── schemas/      # Zod schemas (task.schema.ts, auth.schema.ts)
└── types/        # TypeScript types inferred from Zod schemas
```

### Backend Architecture

**Structure:** Domain-driven — each domain owns its full vertical slice

```
backend/
├── app/
│   ├── auth/
│   │   ├── router.py        # POST /auth/register, /auth/login
│   │   ├── service.py       # Auth business logic
│   │   ├── repository.py    # User DB queries
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── models.py        # SQLAlchemy User model
│   │   └── dependencies.py  # get_current_user JWT dependency
│   ├── tasks/
│   │   ├── router.py        # GET/POST/PATCH/DELETE /tasks
│   │   ├── service.py       # Task business logic
│   │   ├── repository.py    # Task DB queries (user-scoped)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── models.py        # SQLAlchemy Task model
│   ├── core/
│   │   ├── config.py        # pydantic-settings Settings (@lru_cache)
│   │   └── security.py      # bcrypt + PyJWT helpers
│   ├── db/
│   │   └── session.py       # async engine + get_db()
│   └── main.py              # FastAPI app, CORS, router registration
├── alembic/
├── tests/
│   ├── auth/
│   └── tasks/
├── .env
├── .env.example
└── pyproject.toml
```

### Infrastructure & Deployment

**Local Dev — Docker Compose:**
```yaml
services:
  db:
    image: postgres:17
    environment: { POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD }
    ports: ["5432:5432"]
  backend:
    build: ./backend
    command: uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    env_file: ./backend/.env
    depends_on: [db]
    ports: ["8000:8000"]
  frontend:
    build: ./frontend
    command: npm run dev -- --host
    env_file: ./frontend/.env
    ports: ["5173:5173"]
```

**Testing:**
- Backend: pytest + httpx (async) + pytest-asyncio — `uv run pytest`
- Frontend: Vitest + React Testing Library — `npm run test`
- No E2E testing in v1

### Decision Impact Analysis

**Implementation Sequence:**
1. Monorepo + Docker Compose setup
2. Backend: DB models + Alembic baseline migration
3. Backend: Auth domain (register, login) + JWT middleware
4. Backend: Tasks domain (CRUD, user-scoped)
5. Frontend: TanStack Router setup + route structure
6. Frontend: Zustand auth store + Zod schemas
7. Frontend: Auth pages (login, register)
8. Frontend: Task list page + React Query integration

**Cross-Component Dependencies:**
- Zod schemas in `src/schemas/` shared between API service functions and form validation — single source of truth for data shapes
- Zustand auth store read by both TanStack Router (auth guard) and React Query (auth headers)
- `get_current_user` dependency in `app/auth/dependencies.py` reused by every task endpoint

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Database Naming Conventions:**
- Tables: `snake_case` plural — `users`, `tasks` (not `User`, `Task`, `tbl_users`)
- Columns: `snake_case` — `user_id`, `is_complete`, `created_at`
- Foreign keys: `{referenced_table_singular}_id` — `user_id`
- Indexes: `ix_{table}_{column}` — `ix_tasks_user_id`
- Primary keys: always `id` (UUID)

**API Naming Conventions:**
- Resources: plural nouns — `/api/v1/tasks`, `/api/v1/auth` (not `/task`, `/getTask`)
- HTTP verbs map to actions: `GET` list, `POST` create, `PATCH` update, `DELETE` remove
- Path params: `snake_case` — `/tasks/{task_id}`
- Query params: `snake_case` — `?user_id=`
- JSON request/response fields: `snake_case` — `is_complete`, `created_at` (Pydantic default)

**Python Naming Conventions (PEP 8 + mypy strict):**
- Modules/files: `snake_case` — `auth/router.py`, `tasks/service.py`
- Classes: `PascalCase` — `TaskService`, `UserRepository`
- Functions/methods: `snake_case` — `get_current_user`, `create_task`
- Constants: `UPPER_SNAKE_CASE` — `ACCESS_TOKEN_EXPIRE_DAYS`
- Type annotations: required on all function signatures (mypy strict enforces this)

**TypeScript/React Naming Conventions:**
- Files (components): `PascalCase` — `TaskItem.tsx`, `AuthForm.tsx`
- Files (hooks/stores/services/schemas): `camelCase.type.ts` — `auth.store.ts`, `task.schema.ts`, `tasks.api.ts`
- Components: `PascalCase` — `TaskItem`, `TaskList`
- Functions/variables: `camelCase` — `createTask`, `isAuthenticated`
- Types/interfaces: `PascalCase` — `Task`, `AuthResponse`
- Zod schemas: `camelCase` with `Schema` suffix — `taskSchema`, `registerSchema`
- Types inferred from Zod: `type Task = z.infer<typeof taskSchema>` — never duplicate manually

### Structure Patterns

**Backend — Test Location:**
Tests mirror the domain structure under `tests/`:
```
tests/
├── auth/
│   ├── test_router.py
│   └── test_service.py
└── tasks/
    ├── test_router.py
    └── test_service.py
```

**Frontend — Test Location:**
Co-located with the file under test:
```
src/components/TaskItem.tsx
src/components/TaskItem.test.tsx
```

**Shared Utilities:**
- Backend: `app/core/` for cross-cutting concerns only (config, security)
- Frontend: `src/hooks/` for custom hooks, `src/services/` for API functions — no generic `utils/` folder

### Format Patterns

**API Response Format:**
- Success: return the resource directly — no wrapper object
  ```json
  { "id": "uuid", "description": "Buy milk", "is_complete": false, "created_at": "2026-05-08T..." }
  ```
- List: return array directly — `[{...}, {...}]`
- Error: always `{ "detail": "message" }` — no exceptions to this rule

**Date/Time Format:** ISO 8601 UTC strings everywhere — `"2026-05-08T09:00:00Z"`. Never Unix timestamps. Frontend formats for display using `Intl.DateTimeFormat`.

**Boolean Fields:** `true`/`false` in JSON — never `1`/`0`, never `"yes"`/`"no"`

**UUID Format:** String representation in JSON. PostgreSQL `UUID` type on backend; Zod `.uuid()` on frontend.

### Communication Patterns

**Server State (React Query):**
- Query keys: tuple format — `["tasks"]`, `["tasks", taskId]`
- All API calls go through `src/services/` — never `fetch()` directly in components
- Error handling: React Query `error` state surfaced to UI — no `try/catch` in components
- Auth header injection: shared `getAuthHeaders()` helper used by all service functions

**Client State (Zustand):**
- One store per domain — `auth.store.ts` only in v1
- Auth store shape: `{ token: string | null, setToken: (token: string) => void, clearAuth: () => void }`
- No server data in Zustand — if it came from the API, it lives in React Query

**No-mix rule:** API data → React Query. UI-only state → Zustand. Never cross this boundary.

### Process Patterns

**Error Handling — Backend:**
- All expected errors: `raise HTTPException(status_code=..., detail="message")`
- Unexpected errors: let propagate to FastAPI's 500 handler — log, don't swallow
- Never return `200` with an error payload

**Error Handling — Frontend:**
- React Query `isError` + `error` for all async errors
- Auth errors (`401`): intercepted in service layer → `clearAuth()` → redirect to `/login`
- Form errors: Zod `.safeParse()` before submission; display field-level messages inline
- No global toast for every error — display errors near the triggering action

**Loading States:**
- Use React Query's `isPending` (mutations) and `isLoading` (queries) directly
- Disable submit buttons during mutations (`isPending`) — no full-page spinners for mutations
- Show task list skeleton/spinner on initial `isLoading` only

**Validation:**
- Frontend: `.parse()` on API responses (throws on schema drift), `.safeParse()` on form input
- Backend: Pydantic validates all request bodies via FastAPI automatically — no manual validation in routers
- Empty task description: `min_length=1` on Pydantic schema field + Zod `.min(1)` on frontend

### Enforcement Guidelines

**All AI Agents MUST:**
- Use `snake_case` for all Python identifiers and JSON fields
- Use `camelCase`/`PascalCase` for TypeScript per conventions above
- Never put server-derived data in Zustand
- Always use `{ "detail": "..." }` error shape — never invent a different format
- Never write a bare `fetch()` call in a component — always go through `src/services/`
- Always annotate all Python function signatures with types
- Always infer TypeScript types from Zod schemas — no manual interface duplication

**Anti-Patterns:**
- ❌ `any` in TypeScript — ESLint `no-explicit-any: error` blocks this
- ❌ Untyped Python functions — mypy strict blocks this
- ❌ Direct DB queries in routers — must go through repository
- ❌ Business logic in routers — must go through service
- ❌ API calls in React components — must go through `src/services/`
- ❌ Hardcoded API URLs — always `import.meta.env.VITE_API_URL`
- ❌ `console.log` in committed code

## Project Structure & Boundaries

### Complete Project Directory Structure

**Monorepo Root:**
```
todo-app/
├── frontend/
├── backend/
├── docker-compose.yml
├── .gitignore
└── README.md
```

**Frontend (`frontend/`):**
```
frontend/
├── src/
│   ├── main.tsx                    # Entry point: QueryClient, Router providers
│   ├── routes/
│   │   ├── __root.tsx              # Root layout route
│   │   ├── index.tsx               # Redirect → /tasks or /login
│   │   ├── login.tsx               # Login page (public)
│   │   ├── register.tsx            # Register page (public)
│   │   └── tasks.tsx               # Task list page (protected, beforeLoad auth guard)
│   ├── components/
│   │   ├── TaskItem.tsx            # Single task row (checkbox, description, delete)
│   │   ├── TaskItem.test.tsx
│   │   ├── TaskList.tsx            # Task list with loading/empty/error states
│   │   ├── TaskList.test.tsx
│   │   ├── AddTaskForm.tsx         # Controlled input + submit
│   │   ├── AddTaskForm.test.tsx
│   │   ├── AuthForm.tsx            # Shared login/register form shell
│   │   ├── AuthForm.test.tsx
│   │   └── ui/
│   │       ├── Button.tsx          # Headless UI base button
│   │       ├── Input.tsx           # Labelled input with error display
│   │       ├── EmptyState.tsx      # FR19: empty task list state
│   │       ├── LoadingSpinner.tsx  # FR18: loading indicator
│   │       └── ErrorMessage.tsx    # FR20: inline error display
│   ├── hooks/
│   │   └── useAuth.ts              # Reads Zustand auth store; exposes helpers
│   ├── stores/
│   │   └── auth.store.ts           # Zustand: { token, setToken, clearAuth }
│   ├── services/
│   │   ├── auth.api.ts             # register(), login() → calls /api/v1/auth/*
│   │   └── tasks.api.ts            # getTasks(), createTask(), toggleTask(), deleteTask()
│   ├── schemas/
│   │   ├── auth.schema.ts          # Zod: registerSchema, loginSchema, authResponseSchema
│   │   └── task.schema.ts          # Zod: taskSchema, createTaskSchema, taskListSchema
│   ├── types/
│   │   ├── auth.types.ts           # type AuthResponse = z.infer<typeof authResponseSchema>
│   │   └── task.types.ts           # type Task = z.infer<typeof taskSchema>
│   └── lib/
│       └── env.ts                  # Zod-validated import.meta.env.VITE_API_URL
├── public/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .eslintrc.cjs                   # @typescript-eslint/no-explicit-any: error
├── .env                            # VITE_API_URL=http://localhost:8000
├── .env.example
├── package.json
└── Dockerfile
```

**Backend (`backend/`):**
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI app, CORS, router registration
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── router.py               # POST /api/v1/auth/register, /login
│   │   ├── service.py              # hash_password(), verify_password(), create_token()
│   │   ├── repository.py           # get_user_by_email(), create_user()
│   │   ├── schemas.py              # RegisterRequest, LoginRequest, TokenResponse
│   │   ├── models.py               # SQLAlchemy User model
│   │   └── dependencies.py         # get_current_user() JWT dependency
│   ├── tasks/
│   │   ├── __init__.py
│   │   ├── router.py               # GET/POST /api/v1/tasks, PATCH/DELETE /api/v1/tasks/{task_id}
│   │   ├── service.py              # create_task(), get_tasks(), toggle_task(), delete_task()
│   │   ├── repository.py           # All queries scoped by user_id
│   │   ├── schemas.py              # CreateTaskRequest, TaskResponse, TaskListResponse
│   │   └── models.py               # SQLAlchemy Task model
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py               # pydantic-settings Settings class (@lru_cache)
│   │   └── security.py             # pepper+bcrypt helpers + PyJWT sign/verify
│   └── db/
│       ├── __init__.py
│       └── session.py              # async engine, AsyncSession, get_db()
├── alembic/
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│       └── 0001_initial.py         # users + tasks tables baseline migration
├── tests/
│   ├── conftest.py                 # pytest fixtures: test DB, async client, test user
│   ├── auth/
│   │   ├── test_router.py
│   │   └── test_service.py
│   └── tasks/
│       ├── test_router.py
│       └── test_service.py
├── .env
├── .env.example
├── pyproject.toml
├── alembic.ini
└── Dockerfile
```

### Architectural Boundaries

**API Boundaries:**

| Boundary | Endpoint | Auth Required |
|---|---|---|
| Public auth | `POST /api/v1/auth/register` | No |
| Public auth | `POST /api/v1/auth/login` | No |
| Protected tasks | `GET /api/v1/tasks` | Yes (JWT) |
| Protected tasks | `POST /api/v1/tasks` | Yes (JWT) |
| Protected tasks | `PATCH /api/v1/tasks/{task_id}` | Yes (JWT) |
| Protected tasks | `DELETE /api/v1/tasks/{task_id}` | Yes (JWT) |

**Component Boundaries:**
- `routes/` — page-level components; own their React Query calls via `src/services/`
- `components/` — presentational; receive props, emit events — no direct API calls
- `components/ui/` — pure UI primitives; no business logic, no state
- `stores/` — Zustand only; no API calls, no business logic

**Service Boundaries (Backend):**
- `router.py` — HTTP only: parse request, call service, return response
- `service.py` — business logic only: no HTTP concepts, no direct DB access
- `repository.py` — DB only: all SQLAlchemy queries; no business logic
- `dependencies.py` — FastAPI DI only: reads JWT, returns authenticated `User`

### Requirements to Structure Mapping

| FR Category | Backend Location | Frontend Location |
|---|---|---|
| User Account Management (FR1–8) | `app/auth/` | `routes/login.tsx`, `routes/register.tsx`, `components/AuthForm.tsx`, `stores/auth.store.ts` |
| Task Management (FR9–17) | `app/tasks/` | `routes/tasks.tsx`, `components/TaskList.tsx`, `components/TaskItem.tsx`, `components/AddTaskForm.tsx` |
| Application Feedback (FR18–22) | HTTP status codes + error responses | `components/ui/LoadingSpinner.tsx`, `components/ui/EmptyState.tsx`, `components/ui/ErrorMessage.tsx` |
| Data Persistence (FR23–25) | `db/session.py`, `alembic/` | `stores/auth.store.ts` (JWT), React Query cache |
| Cross-Device Access (FR26–28) | N/A | Tailwind responsive classes on all components |

### Data Flow

```
User action in component
  → React Query mutation/query (src/services/)
    → getAuthHeaders() reads from auth.store
      → FastAPI router (JWT verified via dependencies.py)
        → service.py (business logic)
          → repository.py (user-scoped DB query)
            → PostgreSQL
          ← SQLAlchemy model
        ← Pydantic schema response
      ← JSON { snake_case fields }
    ← Zod .parse() validates response shape
  ← Typed data rendered in component
```

### Development Workflow

| Task | Command |
|---|---|
| Start all services | `docker compose up` |
| Run DB migrations | `uv run alembic upgrade head` |
| Backend type check | `uv run mypy app/` |
| Backend tests | `uv run pytest` |
| Frontend type check | `npm run tsc --noEmit` |
| Frontend tests | `npm run test` |

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
All technology choices are mutually compatible:
- FastAPI + Pydantic v2 + pydantic-settings — native integration, zero adapter code
- SQLAlchemy 2.x async + asyncpg + PostgreSQL — standard async stack, well-documented
- PyJWT + passlib (bcrypt) — complementary: passlib handles hashing, PyJWT handles token encoding
- uv + mypy — uv manages the venv mypy runs in; no conflict
- React 19 + TanStack Router + TanStack Query v5 + Zustand — all support React 19; TanStack Router has native Zod integration
- Headless UI + Tailwind CSS — designed as a pair; Headless provides structure, Tailwind provides styling

**Pattern Consistency:**
- Domain-driven backend structure maps cleanly to FastAPI's dependency injection model — each domain registers its own router in `main.py`
- `snake_case` JSON fields align with Pydantic's default serialization — no custom field aliases needed
- Zod schemas as single source of truth for TypeScript types eliminates manual duplication
- React Query error/loading state pattern is consistent across all async operations

**Structure Alignment:**
- Domain folders (`app/auth/`, `app/tasks/`) align with the two FR capability areas requiring backend support
- Frontend `src/services/` as the exclusive API caller enforces the no-bare-fetch rule at the structural level
- Co-located frontend tests support single-responsibility principle

**Gap Resolved:** The `/api/v1/auth/me` endpoint mentioned in earlier notes is unnecessary — the JWT payload carries `user_id` and `email`. The frontend decodes the JWT payload client-side (base64, non-cryptographic) via a `decodeToken()` helper in `useAuth.ts`. No additional endpoint needed.

### Requirements Coverage Validation ✅

**Functional Requirements:**

| FR Category | Architectural Coverage |
|---|---|
| FR1–8 User Account Management | `app/auth/` domain; frontend auth routes + `auth.store.ts` |
| FR9–17 Task Management | `app/tasks/` domain (user-scoped queries); frontend task components + React Query |
| FR18–22 Application Feedback | React Query `isLoading`/`isPending`/`isError`; `EmptyState`, `LoadingSpinner`, `ErrorMessage` components |
| FR23–25 Data Persistence | PostgreSQL + Alembic; JWT in localStorage survives refresh |
| FR26–28 Cross-Device Access | Tailwind responsive breakpoints; Headless UI keyboard/ARIA support |

All 28 FRs architecturally supported. ✅

**Non-Functional Requirements:**

| NFR Area | Architectural Coverage |
|---|---|
| Performance (NFR1–4) | Async FastAPI + asyncpg; React Query optimistic mutations for 100ms UI feedback; Vite SPA |
| Security (NFR5–11) | bcrypt cost 12 + pepper (`PASSWORD_PEPPER` env var); PyJWT secret from env; `get_current_user` on all task routes; user_id scope in all repo queries |
| Accessibility (NFR12–15) | Headless UI ARIA + focus management; Tailwind contrast utilities; `Input.tsx` pairs label + error |
| Maintainability (NFR16–20) | Docker Compose setup; independent deploys; all config via env; `/docs` auto-generated; mypy + ESLint |

All 20 NFRs architecturally supported. ✅

### Gap Analysis Results

**Critical Gaps:** None.

**Minor Gaps (non-blocking):**
- `useAuth.ts` should expose `decodeToken()` to read user info from JWT payload — no endpoint needed
- `conftest.py` fixtures (test DB, async client, test user factory) described in tree; implementation detail

**Nice-to-Have:**
- `docker-compose.override.yml` for local volume mounts (hot-reload without rebuild) — add during implementation

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION**

**Confidence Level:** High — low-complexity domain, fully specified stack, no novel technology, all patterns established.

**Key Strengths:**
- Domain-driven backend makes each feature independently navigable
- Strict typing end-to-end (mypy + TypeScript strict + Zod) catches contract drift early
- Server-state/client-state boundary is explicit and structurally enforced
- Full traceability from FR categories to specific files

**Areas for Future Enhancement:**
- Token refresh strategy (when 30-day expiry becomes a UX concern)
- Pagination on task list (when task volume grows)
- E2E test suite with Playwright (deferred post-MVP)

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented — no improvising on naming, structure, or error format
- The anti-pattern list is binding — mypy and ESLint enforce most of it automatically
- No cross-domain imports between `app/auth/` and `app/tasks/` — only `app/core/` and `app/db/` are shared
- Refer to this document for all architectural questions before making assumptions

**First Implementation Story:** Monorepo setup — create root directory, scaffold frontend with `npm create vite@latest`, initialise backend with `uv init`, wire `docker-compose.yml`, confirm all three services start cleanly.
