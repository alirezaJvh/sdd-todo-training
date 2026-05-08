# Story 2.2: Frontend Task List Page — View, Loading & Empty States

Status: review

## Story

As an authenticated user,
I want to see my task list with clear loading and empty states when I open the app,
So that I always know the current status of my tasks at a glance.

## Acceptance Criteria

1. **Given** an authenticated user navigates to `/tasks` **when** the React Query fetch is in-flight **then** a loading indicator is visible in place of the task list.

2. **Given** an authenticated user navigates to `/tasks` **when** the API returns a non-empty task list **then** each task is rendered showing its description, a completion indicator, and its creation timestamp formatted in a human-readable way **and** tasks are displayed oldest-first (creation order) **and** completed tasks are visually distinct from active tasks by more than colour alone (e.g. strikethrough text on the description).

3. **Given** an authenticated user navigates to `/tasks` **when** the API returns an empty array **then** a dedicated empty-state message is shown (e.g. "No tasks yet — add one above") **and** no task items are rendered.

4. **Given** an authenticated user navigates to `/tasks` **when** the API call fails (network error or 5xx) **then** an error message is displayed explaining the failure **and** the user is not redirected or logged out.

5. **Given** the `/tasks` page is rendered at 375px viewport width **when** the task list contains several items **then** all task items are fully readable with no horizontal overflow and no content clipped.

6. **Given** the `/tasks` page is rendered at 1280px viewport width **when** the task list renders **then** the layout makes appropriate use of the available width without items stretching uncomfortably.

7. **Given** `npm run lint` is executed **then** zero errors (warnings for TanStack Router `allowConstantExport` pattern are acceptable).

8. **Given** `npx tsc --noEmit` is executed **then** zero errors.

9. **Given** `npm run test` is executed **then** all tests pass.

## Tasks / Subtasks

- [x] Task 1: Create Zod task schema and TypeScript types (AC: 2)
  - [x] Create `src/schemas/task.schema.ts` with `taskSchema` and `taskListSchema`
  - [x] Create `src/types/task.types.ts` with `Task` and `TaskList` types inferred from schemas

- [x] Task 2: Create tasks API service (AC: 2, 4)
  - [x] Create `src/services/tasks.api.ts` with `getTasks()` function
  - [x] Use `getAuthHeaders()` from `auth.api.ts` for auth header injection
  - [x] Parse response through `taskListSchema.parse()` for type safety
  - [x] Handle 401 response: call `clearAuth()` then throw (so React Query sees an error)

- [x] Task 3: Create `TaskItem` component (AC: 2, 5, 6)
  - [x] Create `src/components/TaskItem.tsx`
  - [x] Display: description, completion status indicator (checkbox visual), `created_at` formatted with `Intl.DateTimeFormat`
  - [x] Completed tasks: description has `line-through` styling AND a distinguishing non-colour indicator
  - [x] Fully responsive at both 375px and 1280px (use Tailwind utility classes)

- [x] Task 4: Create `TaskList` component (AC: 1, 2, 3, 4)
  - [x] Create `src/components/TaskList.tsx`
  - [x] `isLoading` state: show a loading spinner/skeleton in place of the list
  - [x] Non-empty data state: render list of `TaskItem` components, oldest-first
  - [x] Empty data state: show `"No tasks yet — add one above"` message
  - [x] `isError` state: show an error message explaining the failure

- [x] Task 5: Wire up React Query in the tasks route and replace placeholder (AC: 1, 2, 3, 4)
  - [x] Update `src/routes/tasks.tsx` — replace the `<p>Task list coming in Story 2.</p>` placeholder
  - [x] Add `useQuery({ queryKey: ['tasks'], queryFn: getTasks })` hook
  - [x] Pass `isLoading`, `isError`, `error`, `data` as props to `TaskList`
  - [x] Preserve existing `beforeLoad` auth guard and logout button

- [x] Task 6: Tests (AC: 1–4, 9)
  - [x] Create `src/components/TaskItem.test.tsx` — renders description, timestamp, completion styles
  - [x] Create `src/components/TaskList.test.tsx` — loading state, empty state, populated list, error state
  - [x] Run `npm run test` — 25 passed (3 test files), no regressions

- [x] Task 7: Type-check and lint (AC: 7, 8)
  - [x] Run `npx tsc --noEmit` — zero errors
  - [x] Run `npm run lint` — 0 errors, 3 warnings (known TanStack Router react-refresh pattern, pre-existing)

## Dev Notes

### Current State of the Codebase (from Stories 1.3 and 2.1)

**Frontend file structure — what already exists:**
```
src/
├── components/
│   ├── ui/
│   │   ├── Button.tsx       ← Headless UI button, primary/secondary variants, isLoading state
│   │   ├── Input.tsx        ← Labeled input with error display, aria-invalid, aria-describedby
│   │   └── ErrorMessage.tsx ← role="alert" wrapper
│   ├── AuthForm.tsx         ← Generic form with Zod validation, error display
│   └── AuthForm.test.tsx
├── hooks/
│   └── useAuth.ts           ← exposes token, isAuthenticated, setToken, clearAuth, decodeToken
├── routes/
│   ├── __root.tsx           ← Root layout with <Outlet />
│   ├── index.tsx            ← Redirects to /tasks (authed) or /login
│   ├── login.tsx
│   ├── register.tsx
│   └── tasks.tsx            ← ⚠️ PLACEHOLDER — needs to be replaced in Task 5
├── schemas/
│   └── auth.schema.ts       ← loginSchema, registerSchema, authResponseSchema, userResponseSchema
├── services/
│   └── auth.api.ts          ← getAuthHeaders(), login(), register()
├── stores/
│   └── auth.store.ts        ← Zustand persist store: token, setToken, clearAuth
├── types/
│   └── auth.types.ts        ← LoginForm, RegisterForm, AuthResponse, UserResponse
└── lib/
    └── env.ts               ← VITE_API_URL validated via Zod
```

**`src/routes/tasks.tsx` current state — MUST be updated (not replaced) in Task 5:**
```tsx
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useAuthStore } from '../stores/auth.store'

function TasksPage() {
  const router = useRouter()
  const clearAuth = useAuthStore((state) => state.clearAuth)

  function handleLogout() {
    clearAuth()
    void router.navigate({ to: '/login' })
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Tasks</h1>
        <button
          onClick={handleLogout}
          className="rounded px-3 py-1 text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Logout
        </button>
      </div>
      <p className="mt-4 text-gray-500">Task list coming in Story 2.</p>
    </div>
  )
}

export const Route = createFileRoute('/tasks')({
  beforeLoad: () => {
    const token = useAuthStore.getState().token
    if (token === null) {
      throw redirect({ to: '/login' })
    }
  },
  component: TasksPage,
})
```
**PRESERVE:** The `beforeLoad` auth guard, the `clearAuth`+navigate logout handler, and the page header. **REPLACE:** Only the `<p>Task list coming in Story 2.</p>` with `<TaskList ... />`.

**`src/services/auth.api.ts` — `getAuthHeaders()` pattern to reuse:**
```ts
export function getAuthHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token
  return token !== null ? { Authorization: `Bearer ${token}` } : {}
}
```
The tasks API service MUST call this same helper — never duplicate the auth header logic.

### API Contract (from Story 2.1)

`GET /api/v1/tasks/` — authenticated, returns array ordered by `created_at` ASC:
```json
[
  {
    "id": "uuid-string",
    "description": "Buy milk",
    "is_completed": false,
    "created_at": "2026-05-08T09:00:00+00:00"
  }
]
```
- 200 OK: array (may be empty `[]`)
- 401: no token or invalid token → clear auth and redirect to login

### Zod Schema to Create

```ts
// src/schemas/task.schema.ts
import { z } from 'zod'

export const taskSchema = z.object({
  id: z.string().uuid(),
  description: z.string(),
  is_completed: z.boolean(),
  created_at: z.string().datetime({ offset: true }),
})

export const taskListSchema = z.array(taskSchema)
```

**TypeScript types (inferred — never hand-written):**
```ts
// src/types/task.types.ts
import type { z } from 'zod'
import type { taskSchema, taskListSchema } from '../schemas/task.schema'

export type Task = z.infer<typeof taskSchema>
export type TaskList = z.infer<typeof taskListSchema>
```

### Tasks API Service Pattern

```ts
// src/services/tasks.api.ts
import { env } from '../lib/env'
import { taskListSchema } from '../schemas/task.schema'
import { getAuthHeaders } from './auth.api'
import { useAuthStore } from '../stores/auth.store'
import type { TaskList } from '../types/task.types'

export async function getTasks(): Promise<TaskList> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/tasks/`, {
    headers: getAuthHeaders(),
  })
  if (response.status === 401) {
    useAuthStore.getState().clearAuth()
    throw new Error('Session expired. Please log in again.')
  }
  if (!response.ok) {
    throw new Error('Failed to load tasks. Please try again.')
  }
  return taskListSchema.parse(await response.json())
}
```

### React Query Integration in tasks.tsx

```tsx
import { useQuery } from '@tanstack/react-query'
import { getTasks } from '../services/tasks.api'

// Inside TasksPage:
const { isLoading, isError, error, data } = useQuery({
  queryKey: ['tasks'],
  queryFn: getTasks,
})
```

Query key **must** be `['tasks']` (tuple format) — AR12 from architecture. This key is what Story 2.3 will use for `invalidateQueries` after mutations.

### TaskItem Component Spec

```tsx
// src/components/TaskItem.tsx
// Props: { task: Task }
// Renders:
//   - completion indicator: <input type="checkbox" readOnly checked={task.is_completed} />
//     (in Story 2.3 this gets an onChange handler; for now readOnly is correct)
//   - description: <span> with line-through class when is_completed
//     AND a visual non-colour indicator (e.g. aria-label "completed", checkmark icon, or "(done)" label)
//   - created_at: formatted with new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(task.created_at))
```

**Important:** The checkbox must be `readOnly` for now — Story 2.3 will add the `onChange` toggle. Without `readOnly`, React will throw a controlled-input warning.

### TaskList Component Spec

```tsx
// src/components/TaskList.tsx
// Props: { isLoading: boolean, isError: boolean, error: Error | null, tasks: Task[] | undefined }
// States:
//   isLoading=true  → <div role="status" aria-label="Loading tasks">...</div> with spinner
//   isError=true    → <div role="alert">Error message from error.message</div>
//   tasks empty []  → <p>"No tasks yet — add one above"</p>
//   tasks non-empty → <ul> of <TaskItem> per task
```

### Date Formatting Pattern

Use the Web API `Intl.DateTimeFormat` — no date library needed:
```ts
const formatted = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'short',
  timeStyle: 'short',
}).format(new Date(task.created_at))
// Output: "08/05/2026, 09:00"
```

### Responsive Layout Guidelines (Tailwind)

- Mobile (375px): single-column, full-width items, adequate tap targets (min 44px height)
- Desktop (1280px): constrained max-width container (e.g. `max-w-2xl mx-auto`) so the list doesn't stretch across a full 1280px screen uncomfortably
- Both: no horizontal overflow — use `min-w-0` on flex children and `truncate` or `break-words` on long descriptions

### Testing Patterns (from Story 1.3)

```tsx
// Test file co-located with component: TaskItem.test.tsx, TaskList.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
// No userEvent needed for Story 2.2 (read-only display only)

// Wrap with QueryClientProvider if component uses useQuery:
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  )
}
```

**For tasks.tsx route tests** — the route file uses TanStack Router, so it's complex to test in isolation. Test `TaskList` and `TaskItem` directly (unit tests), and validate the route integration manually or via vitest + router mocking (optional). The priority is `TaskItem.test.tsx` and `TaskList.test.tsx`.

### Architecture Compliance Checklist

- ✅ Zod schemas in `src/schemas/task.schema.ts` — single source of truth for Task shape
- ✅ TypeScript types inferred from Zod via `z.infer<>` — no manual interface duplication
- ✅ `getTasks()` in `src/services/tasks.api.ts` — no bare `fetch()` in components
- ✅ `getAuthHeaders()` reused from `auth.api.ts` — not duplicated
- ✅ React Query query key `['tasks']` — tuple format, used consistently for invalidation in 2.3
- ✅ No server data in Zustand — task list lives in React Query only
- ✅ Auth error (401) handled in service layer: `clearAuth()` then throw
- ✅ Loading/error state via React Query `isLoading`/`isError` — not local `useState`
- ✅ `TaskItem` checkbox is `readOnly` — Story 2.3 adds `onChange`
- ✅ Completed tasks distinguishable by more than colour (strikethrough + non-colour indicator)

### Anti-Patterns to Avoid

- ❌ Do NOT put the task list in Zustand — all server data lives in React Query
- ❌ Do NOT call `fetch()` directly in `tasks.tsx` — always go through `src/services/tasks.api.ts`
- ❌ Do NOT duplicate `getAuthHeaders()` — import it from `auth.api.ts`
- ❌ Do NOT hand-write TypeScript interfaces for `Task` — use `z.infer<typeof taskSchema>`
- ❌ Do NOT add an `onChange` to the TaskItem checkbox yet — that's Story 2.3 (would cause React warnings with no handler connected)
- ❌ Do NOT use `data ?? []` in the TaskList loading state — wait for `isLoading` to be false first
- ❌ Do NOT add a date-formatting library — `Intl.DateTimeFormat` is built-in and sufficient
- ❌ Do NOT store `created_at` as a `Date` object in the schema — keep as `z.string().datetime()`, format at display time
- ❌ Do NOT clear auth on any non-401 error — only 401 should trigger logout

### References

- [Source: architecture.md#Frontend Architecture] — component org, query key format, no-mix rule
- [Source: architecture.md#Communication Patterns] — React Query patterns, `getAuthHeaders()` rule
- [Source: architecture.md#Process Patterns] — loading states, error handling
- [Source: architecture.md#Naming Patterns] — `task.schema.ts`, `tasks.api.ts`, `TaskItem.tsx`
- [Source: epics.md#Story 2.2] — acceptance criteria (authoritative)
- [Source: Story 1.3 File List] — existing frontend files and their patterns
- [Source: Story 2.1 Completion Notes] — API shape: `id`, `description`, `is_completed`, `created_at`

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

_None yet_

### Completion Notes List

- Task 1: `src/schemas/task.schema.ts` — `taskSchema` (id, description, is_completed, created_at with offset datetime), `taskListSchema` as array. `src/types/task.types.ts` — `Task` and `TaskList` inferred via `z.infer<>`. Zero linter errors.
- Task 2: `src/services/tasks.api.ts` — `getTasks()` calls `GET /api/v1/tasks/` with `getAuthHeaders()`, parses response via `taskListSchema.parse()`, handles 401 by calling `clearAuth()` then throwing, handles other errors with generic message. Zero linter errors.
- Task 3: `src/components/TaskItem.tsx` — renders checkbox (readOnly), description (line-through + grey when completed), inline `"done"` badge as non-colour completion indicator, `created_at` formatted with `Intl.DateTimeFormat('en-GB', { dateStyle:'short', timeStyle:'short' })`. Responsive: `min-w-0` + `break-words` prevents overflow; `max-w-2xl` on page container constrains width at 1280px.
- Task 4: `src/components/TaskList.tsx` — 4 states: loading (`role="status" aria-label="Loading tasks"` + SVG spinner), error (`role="alert"` with error message), empty (`"No tasks yet — add one above"`), populated (`<ul>` of `<TaskItem>`).
- Task 5: `src/routes/tasks.tsx` — replaced placeholder with `useQuery({ queryKey: ['tasks'], queryFn: getTasks })`, renders `<TaskList>` with all 4 props. Preserved `beforeLoad` auth guard, logout handler, and page header. Added `max-w-2xl mx-auto` container for desktop layout constraint.
- Task 6: `TaskItem.test.tsx` (8 tests) + `TaskList.test.tsx` (9 tests) — 25 total tests pass across 3 files, zero regressions.
- Task 7: `tsc --noEmit` — 0 errors. `npm run lint` — 0 errors, 3 pre-existing warnings (TanStack Router react-refresh pattern).

### File List

- `todo-app/frontend/src/schemas/task.schema.ts` (new)
- `todo-app/frontend/src/types/task.types.ts` (new)
- `todo-app/frontend/src/services/tasks.api.ts` (new)
- `todo-app/frontend/src/components/TaskItem.tsx` (new)
- `todo-app/frontend/src/components/TaskItem.test.tsx` (new)
- `todo-app/frontend/src/components/TaskList.tsx` (new)
- `todo-app/frontend/src/components/TaskList.test.tsx` (new)
- `todo-app/frontend/src/routes/tasks.tsx` (updated)

## Change Log

- 2026-05-08: Story 2.2 fully implemented. Task list page wired to backend API via React Query. TaskItem and TaskList components with all 4 states (loading, empty, error, populated). 25/25 tests pass, tsc clean, lint 0 errors.
