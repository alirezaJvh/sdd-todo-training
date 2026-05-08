---
stepsCompleted: [step-01-init, step-02-discovery, step-02b-vision, step-02c-executive-summary, step-03-success, step-04-journeys, step-05-domain, step-06-innovation, step-07-project-type, step-08-scoping, step-09-functional, step-10-nonfunctional, step-11-polish, step-12-complete]
completedAt: '2026-05-07T17:46:00+02:00'
releaseMode: single-release
inputDocuments: []
workflowType: 'prd'
briefCount: 0
researchCount: 0
brainstormingCount: 0
projectDocsCount: 0
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - Todo App

**Author:** Alireza
**Date:** 2026-05-07

## Executive Summary

A minimal full-stack Todo application built as a hands-on exercise in spec-driven design (SDD). The product serves individual users managing personal tasks through a browser-based interface backed by a REST API. The goal is not to compete with existing todo tools but to demonstrate that a clean, complete, production-quality product can be specified, designed, and delivered through rigorous requirements and architectural discipline — even at deliberately small scope.

The application supports user registration and login via email/password with JWT-based sessions, and four core task operations: create, view, complete, and delete. Each task carries a description, completion status, and creation timestamp. Tasks are user-scoped. The system persists data across sessions and handles empty, loading, and error states gracefully. Multi-user collaboration, email verification, and password recovery are out of scope.

### What Makes This Special

The differentiator is intentional minimalism in service of a learning goal. Most todo apps accumulate features over time — this one deliberately stops at the core. Every design and implementation decision flows from a formal spec, making it a reference example of SDD applied to a well-understood domain. The narrow scope removes noise so the methodology itself can be evaluated clearly. A developer encountering this project should immediately understand not just what was built, but why each decision was made and how to extend it.

## Project Classification

- **Project Type:** Full-stack web application (SPA frontend + REST backend)
- **Domain:** General productivity / task management
- **Complexity:** Low — standard CRUD, no regulated domain, no novel technology
- **Project Context:** Greenfield — built from scratch with no existing system dependencies

## Success Criteria

### User Success

- A first-time user can register, log in, and manage tasks without instructions, tooltips, or onboarding
- The task list is visible and actionable immediately after login — no navigation or setup required
- Completed tasks are visually distinct from active tasks at a glance
- The application responds to all interactions (add, complete, delete) without perceptible delay under normal network conditions
- Empty state, loading state, and error state are all handled gracefully and never leave the user confused

### Business Success

- The project is completed as a coherent, end-to-end SDD exercise: spec → architecture → implementation
- The resulting codebase and documentation serve as a personal reference for future SDD-driven projects
- Any developer reading the spec and code can understand the decisions made, without needing to ask the author

### Technical Success

- All CRUD operations are backed by a persistent data store — data survives page refreshes and browser restarts
- The API is well-defined with consistent error responses and predictable behaviour
- The frontend handles server errors gracefully without crashing or leaving the UI in a broken state
- The architecture does not block future extension with email verification, password reset, or multi-user collaboration
- The codebase is straightforward to run locally with minimal setup

### Measurable Outcomes

- All core actions (register, login, create, view, complete, delete) work correctly in an end-to-end test scenario
- The UI renders correctly on both desktop (1280px+) and mobile (375px+) viewports
- API response time under normal conditions: < 200ms for all operations
- Zero data loss on page refresh or server restart

## Product Scope

### MVP — Minimum Viable Product

- User registration (email + password)
- User login → JWT issued and persisted client-side
- Task creation with a text description
- Task list view showing all tasks (active and completed), user-scoped
- Mark task as complete (toggle)
- Delete a task
- Persistent storage via PostgreSQL backend
- Responsive UI (desktop + mobile)
- Sensible empty, loading, and error states

### Growth Features (Post-MVP)

- Task editing (update description after creation)
- Filter/sort tasks (active only, completed only, by date)
- Email verification on registration
- Password reset flow
- Keyboard shortcuts for power users

### Vision (Future)

- Multi-user collaboration with shared task lists
- Task prioritisation and due dates
- Notifications and reminders

## User Journeys

### Journey 1: Alex manages their day (Happy Path)

Alex opens the app during their morning routine. They log in with email and password — the task list loads immediately. Alex types "Buy groceries" into the input field and hits Enter. The task appears at the top of the list instantly. They scan the list, notice "Schedule dentist appointment" is done, and click the checkbox — it shifts visually to a struck-through, muted state. They delete two completed tasks that no longer matter. The list now reflects exactly what's left for today. Alex closes the tab and returns after lunch — every task is exactly as they left it.

**Capabilities revealed:** Authentication, task creation, task list display, completion toggle, deletion, data persistence across sessions, instant UI feedback.

---

### Journey 2: Alex hits turbulence (Error & Edge Cases)

**Empty state:** Alex logs in for the first time. Instead of a blank broken screen, a friendly empty state message tells them they have no tasks yet, with a clear prompt to add one. They type their first task and the list comes alive.

**Invalid input:** Alex accidentally hits Enter on an empty input field. Nothing happens — no task is created, no error is shown. The input stays focused and ready.

**Network failure:** Alex adds a task while their Wi-Fi briefly drops. The UI shows an error indicator — the task doesn't silently vanish or appear in a broken state. When the connection restores, they can try again. The existing task list remains visible and intact.

**Mid-action failure:** Alex tries to delete a task and the server returns a 500. The task remains in the list with an error notification rather than disappearing and never returning.

**Capabilities revealed:** Empty state UI, input validation (no empty tasks), safe error handling, error messaging, graceful degradation under network failure.

---

### Journey 3: Morgan picks up the project (Future Developer)

Morgan is a developer who wants to understand how spec-driven design works in practice. They clone the repository and read the PRD first — the scope, decisions, and rationale are immediately clear. They run the app locally in under ten minutes following the README. They read the API spec at `/docs`, make a test request with curl, and understand the data model instantly. They want to add task editing (a Growth feature). The architecture — clean separation between frontend and backend, a well-defined API contract — makes it obvious where to start. They add the feature without touching anything they shouldn't. No archaeology required.

**Capabilities revealed:** Clear API contract, well-defined data model, minimal local setup, self-documenting architecture, separation of concerns between frontend and backend.

---

### Journey Requirements Summary

| Capability Area | Revealed By |
|---|---|
| User authentication (register, login, JWT) | Journey 1 |
| Task CRUD (create, read, complete, delete) | Journey 1 |
| Persistent storage across sessions | Journey 1 |
| Instant UI feedback on all actions | Journey 1 |
| Empty, loading, and error states | Journey 2 |
| Input validation (no empty tasks) | Journey 2 |
| Graceful error handling (network, server) | Journey 2 |
| Well-defined REST API with clear contract | Journey 3 |
| Minimal local setup and clear README | Journey 3 |
| Extensible architecture | Journey 3 |

## Web Application Specific Requirements

### Project-Type Overview

A single-page application (SPA) built with React, communicating with a FastAPI (Python) REST backend over a RESTful JSON API. The frontend manages all rendering client-side. No server-side rendering, no SEO requirements, no real-time communication.

### Technical Architecture

**Frontend:**
- React SPA served as static files (build output)
- All routing and state management handled client-side
- HTTP client communicates with the FastAPI backend via REST
- Plain React (Vite) — no SSR framework required

**Backend:**
- FastAPI application exposing a RESTful JSON API
- Async-capable Python backend; HTTP 1.1 request/response only
- Single deployable unit; no microservices
- CORS configured to allow requests from the frontend origin

**Data Persistence:**
- PostgreSQL as the relational database
- SQLAlchemy as the ORM — keeps data access clean and replaceable

**Configuration:**
- All environment-specific values (database URL, JWT secret, API base URL) managed via environment variables
- FastAPI auto-generates OpenAPI documentation at `/docs` in development mode
- CORS middleware required in FastAPI to allow frontend dev server origin

### Browser Matrix

| Browser | Support |
|---|---|
| Chrome (latest) | ✅ Full |
| Firefox (latest) | ✅ Full |
| Safari (latest) | ✅ Full |
| Edge (latest) | ✅ Full |
| Internet Explorer | ❌ Not supported |

### Responsive Design

- Layout responsive from 375px (mobile) to 1440px+ (desktop)
- No native mobile app; no PWA requirements for v1
- CSS: standard responsive design (flexbox/grid); no specific framework mandated

## Project Scoping

### Strategy & Philosophy

**Approach:** Single release — deliver the complete defined scope as one cohesive product. Growth and Vision features are documented for future reference only and carry no delivery commitment.

**Resource Requirements:** Solo developer; standard Python/React toolchain.

### Complete Feature Set

**Must-Have Capabilities:**

| Capability | Notes |
|---|---|
| User registration (email + password) | Password hashed server-side (bcrypt) |
| User login → JWT issued | JWT stored client-side |
| Protected task endpoints (JWT required) | All CRUD requires valid token |
| Create task | Text description, non-empty |
| View task list | User-scoped; sorted by creation time |
| Mark task complete (toggle) | Visual distinction in UI |
| Delete task | Immediate removal |
| Persistent storage (PostgreSQL) | Data survives refresh and restart |
| Responsive UI (375px – 1440px+) | Desktop and mobile |
| Empty, loading, and error states | All three handled gracefully |
| Input validation (client + server) | No empty tasks; auth form validation |

**Out of Scope for v1:**
- Task editing, filter/sort tasks, email verification, password reset, keyboard shortcuts

### Risk Mitigation

- JWT secret: loaded from environment variable, never hardcoded
- Password security: bcrypt via `passlib` (cost factor ≥ 12); no custom crypto
- Token expiry: 30 days; no refresh token complexity for v1
- Auth patterns are well-established in FastAPI — implementation risk is low

## Functional Requirements

### User Account Management

- **FR1:** A visitor can register for a new account using an email address and password
- **FR2:** A registered user can log in using their email address and password
- **FR3:** The system issues a JWT token upon successful login
- **FR4:** An authenticated user's session persists across page refreshes without requiring re-login
- **FR5:** An authenticated user can log out, clearing their session
- **FR6:** The system rejects login attempts with incorrect credentials and communicates the failure clearly
- **FR7:** The system rejects registration attempts with an already-registered email address
- **FR8:** The system enforces a minimum password length at registration

### Task Management

- **FR9:** An authenticated user can create a new task with a text description
- **FR10:** The system rejects task creation when the description is empty or whitespace-only
- **FR11:** An authenticated user can view all of their tasks in a single list
- **FR12:** Tasks are displayed in order of creation time
- **FR13:** Each task displays its description, completion status, and creation timestamp
- **FR14:** An authenticated user can mark an active task as complete
- **FR15:** An authenticated user can mark a completed task as active (toggle)
- **FR16:** An authenticated user can permanently delete a task
- **FR17:** A user can only view and modify their own tasks — task data is fully user-scoped

### Application Feedback & States

- **FR18:** The application displays a loading indicator while fetching the task list
- **FR19:** The application displays a dedicated empty state when the user has no tasks
- **FR20:** The application displays an error message when a server or network operation fails
- **FR21:** The application provides immediate visual feedback after task creation, completion toggle, and deletion
- **FR22:** Authentication forms provide inline validation feedback before submission

### Data Persistence

- **FR23:** Task data persists across page refreshes and browser restarts
- **FR24:** User account data persists across sessions
- **FR25:** Authentication state (JWT) is preserved across page refreshes

### Cross-Device Access

- **FR26:** The application is fully usable at desktop viewport widths (1280px and above)
- **FR27:** The application is fully usable at mobile viewport widths (375px and above)
- **FR28:** All core interactions are operable via keyboard

## Non-Functional Requirements

### Performance

- **NFR1:** All API responses for CRUD operations complete in < 200ms under normal load (single user, standard hardware)
- **NFR2:** The frontend reaches time-to-interactive in < 1s after initial page load on a standard broadband connection
- **NFR3:** UI interactions (task creation, toggle, delete) provide visual feedback within 100ms of user action — before the server responds
- **NFR4:** The initial page load delivers a fully rendered task list within 2s on a standard broadband connection

### Security

- **NFR5:** Passwords are never stored in plaintext — a secret pepper (loaded from the `PASSWORD_PEPPER` environment variable) is concatenated to the password before bcrypt hashing (cost factor ≥ 12); the pepper provides an additional layer of protection if the database is compromised without the application secrets
- **NFR6:** JWTs are signed with a secret loaded from an environment variable — never hardcoded
- **NFR7:** JWT tokens expire after 30 days; the system rejects expired tokens
- **NFR8:** All API endpoints that access or modify task data require a valid JWT — unauthenticated requests receive HTTP 401
- **NFR9:** Users cannot access or modify another user's tasks — all data queries are scoped by authenticated user ID
- **NFR10:** API responses never expose password hashes or internal system details in error messages
- **NFR11:** All client-server communication occurs over HTTPS in any deployed environment

### Accessibility

- **NFR12:** All interactive elements (buttons, inputs, checkboxes) are reachable and operable via keyboard
- **NFR13:** Colour contrast meets WCAG 2.1 AA (minimum 4.5:1 for normal text, 3:1 for large text)
- **NFR14:** Active and completed task states are distinguishable by more than colour alone (e.g. strikethrough, icon, or label)
- **NFR15:** Form inputs and error messages are associated with descriptive labels accessible to screen readers

### Maintainability

- **NFR16:** The application can be run locally by a developer following the README in under 10 minutes, assuming Docker and Node/Python are available
- **NFR17:** Frontend and backend are independently deployable units with no shared runtime coupling
- **NFR18:** All environment-specific configuration (database URL, JWT secret, API base URL) is managed via environment variables — no hardcoded config
- **NFR19:** The FastAPI backend exposes auto-generated OpenAPI documentation at `/docs` in development mode
- **NFR20:** The codebase contains no dead code, commented-out code blocks, or unexplained magic values
