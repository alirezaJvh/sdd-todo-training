---
stepsCompleted: [step-01-validate-prerequisites, step-02-design-epics, step-03-create-stories, step-04-final-validation]
inputDocuments: ['_bmad-output/planning-artifacts/prd.md', '_bmad-output/planning-artifacts/architecture.md']
---

# Todo App - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for the Todo App, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

- **FR1:** A visitor can register for a new account using an email address and password
- **FR2:** A registered user can log in using their email address and password
- **FR3:** The system issues a JWT token upon successful login
- **FR4:** An authenticated user's session persists across page refreshes without requiring re-login
- **FR5:** An authenticated user can log out, clearing their session
- **FR6:** The system rejects login attempts with incorrect credentials and communicates the failure clearly
- **FR7:** The system rejects registration attempts with an already-registered email address
- **FR8:** The system enforces a minimum password length at registration
- **FR9:** An authenticated user can create a new task with a text description
- **FR10:** The system rejects task creation when the description is empty or whitespace-only
- **FR11:** An authenticated user can view all of their tasks in a single list
- **FR12:** Tasks are displayed in order of creation time
- **FR13:** Each task displays its description, completion status, and creation timestamp
- **FR14:** An authenticated user can mark an active task as complete
- **FR15:** An authenticated user can mark a completed task as active (toggle)
- **FR16:** An authenticated user can permanently delete a task
- **FR17:** A user can only view and modify their own tasks — task data is fully user-scoped
- **FR18:** The application displays a loading indicator while fetching the task list
- **FR19:** The application displays a dedicated empty state when the user has no tasks
- **FR20:** The application displays an error message when a server or network operation fails
- **FR21:** The application provides immediate visual feedback after task creation, completion toggle, and deletion
- **FR22:** Authentication forms provide inline validation feedback before submission
- **FR23:** Task data persists across page refreshes and browser restarts
- **FR24:** User account data persists across sessions
- **FR25:** Authentication state (JWT) is preserved across page refreshes
- **FR26:** The application is fully usable at desktop viewport widths (1280px and above)
- **FR27:** The application is fully usable at mobile viewport widths (375px and above)
- **FR28:** All core interactions are operable via keyboard

### NonFunctional Requirements

- **NFR1:** All API responses for CRUD operations complete in < 200ms under normal load (single user, standard hardware)
- **NFR2:** The frontend reaches time-to-interactive in < 1s after initial page load on a standard broadband connection
- **NFR3:** UI interactions (task creation, toggle, delete) provide visual feedback within 100ms of user action — before the server responds
- **NFR4:** The initial page load delivers a fully rendered task list within 2s on a standard broadband connection
- **NFR5:** Passwords are never stored in plaintext — a secret pepper (loaded from the `PASSWORD_PEPPER` environment variable) is concatenated to the password before bcrypt hashing (cost factor ≥ 12); the pepper provides an additional layer of protection if the database is compromised without the application secrets
- **NFR6:** JWTs are signed with a secret loaded from an environment variable — never hardcoded
- **NFR7:** JWT tokens expire after 30 days; the system rejects expired tokens
- **NFR8:** All API endpoints that access or modify task data require a valid JWT — unauthenticated requests receive HTTP 401
- **NFR9:** Users cannot access or modify another user's tasks — all data queries are scoped by authenticated user ID
- **NFR10:** API responses never expose password hashes or internal system details in error messages
- **NFR11:** All client-server communication occurs over HTTPS in any deployed environment
- **NFR12:** All interactive elements (buttons, inputs, checkboxes) are reachable and operable via keyboard
- **NFR13:** Colour contrast meets WCAG 2.1 AA (minimum 4.5:1 for normal text, 3:1 for large text)
- **NFR14:** Active and completed task states are distinguishable by more than colour alone (e.g. strikethrough, icon, or label)
- **NFR15:** Form inputs and error messages are associated with descriptive labels accessible to screen readers
- **NFR16:** The application can be run locally by a developer following the README in under 10 minutes, assuming Docker and Node/Python are available
- **NFR17:** Frontend and backend are independently deployable units with no shared runtime coupling
- **NFR18:** All environment-specific configuration (database URL, JWT secret, API base URL) is managed via environment variables — no hardcoded config
- **NFR19:** The FastAPI backend exposes auto-generated OpenAPI documentation at `/docs` in development mode
- **NFR20:** The codebase contains no dead code, commented-out code blocks, or unexplained magic values

### Additional Requirements

- **AR1:** Monorepo root with `frontend/`, `backend/`, `docker-compose.yml`, `.gitignore`, `README.md`
- **AR2:** Frontend scaffolded via `npm create vite@latest frontend -- --template react-ts`; dependencies: `@headlessui/react`, `@tanstack/react-query`, `@tanstack/react-router`, `zustand`, `zod`; dev: `tailwindcss`, `@tailwindcss/vite`, `vitest`, `@testing-library/react`
- **AR3:** Backend initialised via `uv init backend`; dependencies: `fastapi`, `uvicorn[standard]`, `sqlalchemy`, `asyncpg`, `pydantic`, `pydantic-settings`, `passlib[bcrypt]`, `pyjwt`, `alembic`, `psycopg2-binary`; dev: `mypy`, `types-passlib`, `pytest`, `httpx`, `pytest-asyncio`
- **AR4:** PostgreSQL database; Alembic baseline migration creating `users` and `tasks` tables with UUID primary keys
- **AR5:** Domain-driven backend structure: `app/auth/`, `app/tasks/`, `app/core/`, `app/db/`, `app/main.py`
- **AR6:** JWT stored in localStorage; all authenticated API calls include `Authorization: Bearer <token>` header
- **AR7:** All API routes under `/api/v1/` prefix
- **AR8:** All API errors return `{ "detail": "message" }` — no exceptions
- **AR9:** TypeScript strict mode + ESLint `no-explicit-any: error`; mypy strict mode on Python (`strict = true`, `disallow_untyped_defs = true`)
- **AR10:** Zod schemas in `src/schemas/` are the single source of truth; TypeScript types are `z.infer<typeof schema>` — no manual interface duplication
- **AR11:** `getAuthHeaders()` helper in `src/services/` used by all service functions; no bare `fetch()` in components
- **AR12:** React Query query keys use tuple format: `["tasks"]`, `["tasks", taskId]`
- **AR13:** Zustand auth store shape: `{ token: string | null, setToken: (token: string) => void, clearAuth: () => void }`
- **AR14:** TanStack Router `beforeLoad` auth guard on `/tasks` route — redirects to `/login` if no token
- **AR15:** Backend router → service → repository separation within each domain; no cross-domain imports except `app/core/` and `app/db/`

### UX Design Requirements

_No UX Design document provided. UI implementation will follow the architectural component structure and PRD feedback/state requirements (FR18–22, FR26–28, NFR12–15)._

### FR Coverage Map

| FR | Epic | Description |
|---|---|---|
| FR1 | Epic 1 | Visitor registration |
| FR2 | Epic 1 | User login |
| FR3 | Epic 1 | JWT issuance on login |
| FR4 | Epic 1 | Session persistence across refresh |
| FR5 | Epic 1 | Logout |
| FR6 | Epic 1 | Login rejection with error feedback |
| FR7 | Epic 1 | Duplicate email rejection |
| FR8 | Epic 1 | Minimum password enforcement |
| FR9 | Epic 2 | Task creation |
| FR10 | Epic 2 | Empty/whitespace task rejection |
| FR11 | Epic 2 | Task list view |
| FR12 | Epic 2 | Task ordering by creation time |
| FR13 | Epic 2 | Task display (description, status, timestamp) |
| FR14 | Epic 2 | Mark task complete |
| FR15 | Epic 2 | Toggle task back to active |
| FR16 | Epic 2 | Delete task |
| FR17 | Epic 2 | User-scoped task access |
| FR18 | Epic 2 | Loading indicator |
| FR19 | Epic 2 | Empty state |
| FR20 | Epic 2 | Error message on failure |
| FR21 | Epic 2 | Optimistic UI feedback |
| FR22 | Epic 1 | Auth form inline validation |
| FR23 | Epic 2 | Task data persistence |
| FR24 | Epic 1 | User account persistence |
| FR25 | Epic 1 | JWT preservation across refresh |
| FR26 | Epic 2 | Desktop responsive layout |
| FR27 | Epic 2 | Mobile responsive layout |
| FR28 | Epic 2 | Keyboard accessibility |

## Epic List

### Epic 1: User Authentication
Users can register for a new account and log in with email and password. The entire project infrastructure (monorepo, Docker Compose, scaffolding, database, Alembic) is established as the first story within this epic. Delivers a complete, working auth system with JWT session persistence, logout, and full error/validation feedback.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR22, FR24, FR25

### Epic 2: Task Management
Authenticated users can create tasks, view their personal task list in creation order, toggle completion status, and permanently delete tasks — with correct loading, empty, and error states, fully responsive across desktop and mobile, with keyboard accessibility throughout.
**FRs covered:** FR9, FR10, FR11, FR12, FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR23, FR26, FR27, FR28

---

## Epic 1: User Authentication

Users can register for a new account and log in with email and password. The entire project infrastructure (monorepo, Docker Compose, scaffolding, database, Alembic) is established as the first story within this epic. Delivers a complete, working auth system with JWT session persistence, logout, and full error/validation feedback.

### Story 1.1: Project Scaffolding & Infrastructure Setup

As a developer,
I want the monorepo scaffolded with Docker Compose, frontend and backend bootstrapped, and a running PostgreSQL database,
So that all subsequent stories have a consistent local development environment to build on.

**Acceptance Criteria:**

**Given** the developer has Docker, Node.js, and Python installed
**When** they run `docker compose up` from the project root
**Then** three services start: `db` (PostgreSQL), `backend` (FastAPI/uvicorn), and `frontend` (Vite dev server)
**And** `http://localhost:5173` serves the default Vite React starter page
**And** `http://localhost:8000/docs` serves the FastAPI OpenAPI documentation page
**And** `http://localhost:8000/health` returns `{ "status": "ok" }`

**Given** the monorepo root
**When** inspecting the directory structure
**Then** `frontend/`, `backend/`, `docker-compose.yml`, `.gitignore`, and `README.md` are present
**And** `frontend/` is a Vite + React + TypeScript project with Tailwind CSS, Headless UI, TanStack Router, React Query, Zustand, and Zod installed
**And** `backend/` is a `uv`-managed Python project with FastAPI, SQLAlchemy async, Pydantic v2, pydantic-settings, passlib, PyJWT, Alembic, asyncpg, mypy, pytest, and httpx installed
**And** `backend/.env.example` documents all required keys: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRY_DAYS`, `PASSWORD_PEPPER`

**Given** the TypeScript compiler runs in strict mode on `frontend/src/`
**When** no application code has been written yet (only scaffold)
**Then** it exits with zero errors

**Given** mypy runs with `--strict` on `backend/app/`
**When** no application code has been written yet (only scaffold)
**Then** it exits with zero errors

---

### Story 1.2: Backend Auth API — Register & Login

As a visitor,
I want to register a new account and log in with my email and password,
So that I can securely access my personal task list.

**Acceptance Criteria:**

**Given** a POST to `/api/v1/auth/register` with a valid email and password of at least 8 characters
**When** the email is not already registered
**Then** the response is `201 Created` with `{ "id": "...", "email": "..." }`
**And** the `PASSWORD_PEPPER` env var is concatenated to the plaintext password before bcrypt hashing (cost factor ≥ 12)
**And** the password hash is never included in any response

**Given** a POST to `/api/v1/auth/register` with an already-registered email
**When** the request is processed
**Then** the response is `409 Conflict` with `{ "detail": "Email already registered" }`

**Given** a POST to `/api/v1/auth/register` with a password shorter than 8 characters
**When** the request is processed
**Then** the response is `422 Unprocessable Entity`

**Given** a POST to `/api/v1/auth/login` with correct credentials
**When** the credentials are validated
**Then** the response is `200 OK` with `{ "access_token": "...", "token_type": "bearer" }`
**And** the JWT is HS256-signed, contains `user_id`, `email`, and `exp` (now + 30 days), signed with `JWT_SECRET` from environment — never hardcoded
**And** verification re-applies `PASSWORD_PEPPER` before `bcrypt.verify()`

**Given** a POST to `/api/v1/auth/login` with an incorrect password or unregistered email
**When** the request is processed
**Then** the response is `401 Unauthorized` with `{ "detail": "Invalid credentials" }`

**Given** the Alembic baseline migration is run against a fresh database
**When** `alembic upgrade head` completes
**Then** the `users` table exists with columns: `id` (UUID PK), `email` (unique, not null), `hashed_password` (not null), `created_at` (timestamptz, default now)

---

### Story 1.3: Frontend Authentication — Register, Login & Session

As a visitor or returning user,
I want to register, log in, and have my session remembered across page refreshes,
So that I can access my tasks without re-authenticating on every visit.

**Acceptance Criteria:**

**Given** a user visits the app at `/` with no JWT stored
**When** the page loads
**Then** TanStack Router redirects them to `/login`

**Given** a user is on `/login`
**When** they submit the form with an empty email or password
**Then** inline Zod validation errors appear beneath the relevant fields before any API call is made

**Given** a user submits the login form with valid credentials
**When** the API returns a JWT
**Then** the token is stored in `localStorage` under the key `auth_token`, the Zustand auth store is updated, and the user is redirected to `/tasks`

**Given** a user submits the login form with invalid credentials
**When** the API returns `401 Unauthorized`
**Then** an inline error "Invalid email or password" is displayed beneath the form

**Given** a user visits `/register` and submits valid registration data
**When** the API returns `201 Created`
**Then** the user is automatically logged in (JWT stored) and redirected to `/tasks`

**Given** a user submits the registration form with an already-registered email
**When** the API returns `409 Conflict`
**Then** an inline error "An account with this email already exists" is shown

**Given** an authenticated user refreshes the page
**When** the app loads
**Then** the JWT is read from `localStorage`, the Zustand store is rehydrated, and the user stays on `/tasks`

**Given** an authenticated user triggers the logout action
**When** the action completes
**Then** `localStorage` and the Zustand store are cleared, and the user is redirected to `/login`

**Given** all interactive elements on the auth pages (inputs, buttons, links)
**When** navigated using only the keyboard (Tab, Enter)
**Then** every element is reachable and operable, focus indicators are visible, and inputs have accessible labels

---

## Epic 2: Task Management

Authenticated users can create tasks, view their personal task list in creation order, toggle completion status, and permanently delete tasks — with correct loading, empty, and error states, fully responsive across desktop and mobile, with keyboard accessibility throughout.

### Story 2.1: Backend Tasks API — CRUD with User Scoping

As an authenticated user,
I want a secure API to create, list, toggle, and delete my tasks,
So that my task data is persisted reliably and is accessible only to me.

**Acceptance Criteria:**

**Given** the Alembic migrations are run against a fresh database
**When** `alembic upgrade head` completes
**Then** the `tasks` table exists with columns: `id` (UUID PK), `user_id` (UUID FK → `users.id`, not null), `description` (text, not null), `is_completed` (boolean, default false), `created_at` (timestamptz, default now)

**Given** a POST to `/api/v1/tasks` with a non-empty description and a valid JWT
**When** the task is created
**Then** the response is `201 Created` with `{ "id": "...", "description": "...", "is_completed": false, "created_at": "..." }`
**And** the task's `user_id` is set to the authenticated user's ID from the JWT payload

**Given** a POST to `/api/v1/tasks` with an empty or whitespace-only description
**When** the request is processed
**Then** the response is `422 Unprocessable Entity`

**Given** a GET to `/api/v1/tasks` with a valid JWT
**When** the query runs
**Then** the response is `200 OK` with an array containing only tasks belonging to the authenticated user
**And** tasks are ordered by `created_at` ascending

**Given** a PATCH to `/api/v1/tasks/{id}` with `{ "is_completed": true }` and a valid JWT
**When** the task exists and belongs to the authenticated user
**Then** the response is `200 OK` with the updated task object

**Given** a PATCH to `/api/v1/tasks/{id}` for a task that belongs to a different user
**When** the request is processed
**Then** the response is `404 Not Found` — the task is invisible to this user

**Given** a DELETE to `/api/v1/tasks/{id}` with a valid JWT
**When** the task exists and belongs to the authenticated user
**Then** the response is `204 No Content` and the task is permanently removed

**Given** any request to `/api/v1/tasks` without a JWT or with an expired JWT
**When** the request hits the `get_current_user` dependency
**Then** the response is `401 Unauthorized` with `{ "detail": "Not authenticated" }`

---

### Story 2.2: Frontend Task List Page — View, Loading & Empty States

As an authenticated user,
I want to see my task list with clear loading and empty states when I open the app,
So that I always know the current status of my tasks at a glance.

**Acceptance Criteria:**

**Given** an authenticated user navigates to `/tasks`
**When** the React Query fetch is in-flight
**Then** a loading indicator is visible in place of the task list

**Given** an authenticated user navigates to `/tasks`
**When** the API returns a non-empty task list
**Then** each task is rendered showing its description, a completion indicator, and its creation timestamp formatted in a human-readable way
**And** tasks are displayed oldest-first (creation order)
**And** completed tasks are visually distinct from active tasks by more than colour alone (e.g. strikethrough text on the description)

**Given** an authenticated user navigates to `/tasks`
**When** the API returns an empty array
**Then** a dedicated empty-state message is shown (e.g. "No tasks yet — add one above")
**And** no task items are rendered

**Given** an authenticated user navigates to `/tasks`
**When** the API call fails (network error or 5xx)
**Then** an error message is displayed explaining the failure
**And** the user is not redirected or logged out

**Given** the `/tasks` page is rendered at 375px viewport width
**When** the task list contains several items
**Then** all task items are fully readable with no horizontal overflow and no content clipped

**Given** the `/tasks` page is rendered at 1280px viewport width
**When** the task list renders
**Then** the layout makes appropriate use of the available width without items stretching uncomfortably

---

### Story 2.3: Frontend Task Actions — Create, Toggle & Delete

As an authenticated user,
I want to create tasks, toggle their completion, and delete them with immediate visual feedback,
So that I can manage my task list quickly and confidently without waiting for the server.

**Acceptance Criteria:**

**Given** an authenticated user is on `/tasks`
**When** they type a description in the create input and submit (Enter or button click)
**Then** the new task appears in the list immediately as an optimistic update via React Query
**And** the create input is cleared after submission
**And** a POST is sent to `/api/v1/tasks`

**Given** a user attempts to submit an empty or whitespace-only description
**When** the form is submitted
**Then** an inline validation error is shown and no API call is made

**Given** an authenticated user clicks the completion toggle on an active task
**When** the toggle is clicked
**Then** the task is shown as completed immediately (optimistic update)
**And** a PATCH request is sent to `/api/v1/tasks/{id}` with `{ "is_completed": true }`

**Given** an authenticated user clicks the completion toggle on a completed task
**When** the toggle is clicked
**Then** the task is shown as active immediately (optimistic update)
**And** a PATCH request is sent with `{ "is_completed": false }`

**Given** an authenticated user clicks delete on a task
**When** the action fires
**Then** the task is removed from the list immediately (optimistic update)
**And** a DELETE request is sent to `/api/v1/tasks/{id}`

**Given** any mutation (create, toggle, delete) receives a network error or API error response
**When** the error is received
**Then** the optimistic update is rolled back to the previous list state
**And** an error message is shown to the user

**Given** all interactive elements on the page (create input, submit button, toggle checkboxes, delete buttons)
**When** navigated using only the keyboard (Tab, Enter, Space)
**Then** every action is reachable and operable
**And** focus indicators are clearly visible on all interactive elements at all viewport widths
