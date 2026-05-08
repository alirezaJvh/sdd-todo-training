# Story 2.3: Frontend Task Actions — Create, Toggle & Delete

Status: review

## Story

As an authenticated user,
I want to create tasks, toggle their completion, and delete them with immediate visual feedback,
So that I can manage my task list quickly and confidently without waiting for the server.

## Acceptance Criteria

1. **Given** an authenticated user is on `/tasks` **when** they type a description and submit (Enter or button click) **then** the new task appears in the list immediately as an optimistic update **and** the create input is cleared **and** a POST is sent to `/api/v1/tasks/`.

2. **Given** a user attempts to submit an empty or whitespace-only description **when** the form is submitted **then** an inline validation error is shown and no API call is made.

3. **Given** an authenticated user clicks the completion toggle on an active task **when** the toggle is clicked **then** the task is shown as completed immediately (optimistic update) **and** a PATCH is sent to `/api/v1/tasks/{id}` with `{ "is_completed": true }`.

4. **Given** an authenticated user clicks the completion toggle on a completed task **when** the toggle is clicked **then** the task is shown as active immediately (optimistic update) **and** a PATCH is sent with `{ "is_completed": false }`.

5. **Given** an authenticated user clicks delete on a task **when** the action fires **then** the task is removed from the list immediately (optimistic update) **and** a DELETE is sent to `/api/v1/tasks/{id}`.

6. **Given** any mutation (create, toggle, delete) receives a network error or API error **when** the error is received **then** the optimistic update is rolled back to the previous list state **and** an error message is shown near the triggering action.

7. **Given** all interactive elements (create input, submit button, toggle checkboxes, delete buttons) **when** navigated using only the keyboard (Tab, Enter, Space) **then** every action is reachable and operable **and** focus indicators are clearly visible.

8. **Given** `npm run lint` is executed **then** zero errors.

9. **Given** `npx tsc --noEmit` is executed **then** zero errors.

10. **Given** `npm run test` is executed **then** all tests pass, including regression tests from Story 2.2.

## Tasks / Subtasks

- [x] Task 1: Extend tasks API service with mutation functions (AC: 1, 3, 4, 5)
  - [x] Add `createTask(description: string): Promise<Task>` to `src/services/tasks.api.ts`
  - [x] Add `toggleTask(id: string, is_completed: boolean): Promise<Task>` to `src/services/tasks.api.ts`
  - [x] Add `deleteTask(id: string): Promise<void>` to `src/services/tasks.api.ts`
  - [x] All three functions use `getAuthHeaders()` and handle 401 with `clearAuth()` + throw

- [x] Task 2: Create `CreateTaskForm` component (AC: 1, 2, 7)
  - [x] Create `src/components/CreateTaskForm.tsx`
  - [x] Controlled input with local `useState` for the description value
  - [x] On submit: `.trim()` the value, show inline error if blank (no API call), else call `onSubmit(description)` prop and clear input
  - [x] Submit on Enter keypress or button click
  - [x] Disable submit button while mutation `isPending`
  - [x] Input and button must be keyboard-accessible with visible focus rings

- [x] Task 3: Update `TaskItem` to support toggle and delete (AC: 3, 4, 5, 6, 7)
  - [x] Add `onToggle: (id: string, is_completed: boolean) => void` prop
  - [x] Add `onDelete: (id: string) => void` prop
  - [x] Replace `readOnly` checkbox with one that calls `onToggle(task.id, !task.is_completed)` on change
  - [x] Add a delete button (keyboard accessible, visible focus ring)
  - [x] The delete button must NOT be `readOnly` — it must call `onDelete(task.id)` on click
  - [x] Preserve all existing display behaviour (strikethrough, "done" badge, timestamp)

- [x] Task 4: Update `TaskList` to pass mutation callbacks to `TaskItem` (AC: 3, 4, 5, 6)
  - [x] Add `onToggle` and `onDelete` props to `TaskList`
  - [x] Pass them through to each `<TaskItem>` in the rendered list
  - [x] Preserve all existing loading/empty/error state logic

- [x] Task 5: Wire up all mutations in `tasks.tsx` with optimistic updates (AC: 1, 3, 4, 5, 6)
  - [x] Add `useMutation` for `createTask` with optimistic update on `['tasks']` cache
  - [x] Add `useMutation` for `toggleTask` with optimistic update on `['tasks']` cache
  - [x] Add `useMutation` for `deleteTask` with optimistic update on `['tasks']` cache
  - [x] Each mutation's `onMutate`: snapshot previous data, apply optimistic change to cache
  - [x] Each mutation's `onError`: rollback to snapshot via `queryClient.setQueryData`
  - [x] Each mutation's `onSettled`: `queryClient.invalidateQueries({ queryKey: ['tasks'] })`
  - [x] Render `<CreateTaskForm>` above `<TaskList>` in `TasksPage`
  - [x] Pass mutation error messages to a shared error display near the form/list
  - [x] Pass `onToggle` and `onDelete` callbacks down to `TaskList`

- [x] Task 6: Tests (AC: 1–7, 10)
  - [x] Update `src/components/TaskItem.test.tsx` — test toggle callback, delete button callback
  - [x] Update `src/components/TaskList.test.tsx` — test that `onToggle`/`onDelete` props are forwarded
  - [x] Create `src/components/CreateTaskForm.test.tsx` — submit valid, blank validation, whitespace validation, clears after submit, Enter key submit
  - [x] Run `npm run test` — all pass, no regressions

- [x] Task 7: Type-check and lint (AC: 8, 9)
  - [x] Run `npx tsc --noEmit` — zero errors
  - [x] Run `npm run lint` — zero errors

## Dev Notes

### Current State After Story 2.2 — Files to UPDATE (not recreate)

```
src/
├── components/
│   ├── TaskItem.tsx         ← UPDATE: add onToggle + onDelete props, replace readOnly checkbox
│   ├── TaskList.tsx         ← UPDATE: add onToggle + onDelete props, pass to TaskItem
│   ├── TaskItem.test.tsx    ← UPDATE: add toggle + delete callback tests
│   └── TaskList.test.tsx    ← UPDATE: add onToggle/onDelete forwarding tests
├── routes/
│   └── tasks.tsx            ← UPDATE: add 3 useMutation hooks + CreateTaskForm
├── services/
│   └── tasks.api.ts         ← UPDATE: add createTask, toggleTask, deleteTask
```

**NEW files to create:**
```
src/components/CreateTaskForm.tsx
src/components/CreateTaskForm.test.tsx
```

### `tasks.api.ts` Current State — Add These Three Functions

```ts
// EXISTING (must preserve):
export async function getTasks(): Promise<TaskList> { ... }

// ADD these three:

export async function createTask(description: string): Promise<Task> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/tasks/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ description }),
  })
  if (response.status === 401) {
    useAuthStore.getState().clearAuth()
    throw new Error('Session expired. Please log in again.')
  }
  if (!response.ok) throw new Error('Failed to create task. Please try again.')
  return taskSchema.parse(await response.json())
}

export async function toggleTask(id: string, is_completed: boolean): Promise<Task> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ is_completed }),
  })
  if (response.status === 401) {
    useAuthStore.getState().clearAuth()
    throw new Error('Session expired. Please log in again.')
  }
  if (!response.ok) throw new Error('Failed to update task. Please try again.')
  return taskSchema.parse(await response.json())
}

export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/tasks/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (response.status === 401) {
    useAuthStore.getState().clearAuth()
    throw new Error('Session expired. Please log in again.')
  }
  if (!response.ok) throw new Error('Failed to delete task. Please try again.')
}
```

**Import to add:** `import { taskSchema } from '../schemas/task.schema'` (already has `taskListSchema`).

### `TaskItem.tsx` Current State — What Must Change

```tsx
// CURRENT (Story 2.2):
interface TaskItemProps {
  task: Task
}
// checkbox is: <input type="checkbox" readOnly checked={task.is_completed} ... />
// NO delete button

// STORY 2.3 CHANGES:
interface TaskItemProps {
  task: Task
  onToggle: (id: string, is_completed: boolean) => void  // ADD
  onDelete: (id: string) => void                          // ADD
}
// checkbox: remove readOnly, add onChange={() => onToggle(task.id, !task.is_completed)}
// ADD delete button (accessible, with visible focus ring)
```

**What MUST be preserved:**
- `line-through` + grey text when `is_completed`
- `"done"` badge span
- `formattedDate` display
- `min-w-0`, `break-words`, responsive layout

**Delete button pattern (accessible):**
```tsx
<button
  type="button"
  onClick={() => onDelete(task.id)}
  aria-label={`Delete task: ${task.description}`}
  className="ml-auto shrink-0 rounded p-1 text-gray-400 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
>
  {/* SVG X icon or text "×" */}
  <span aria-hidden="true">×</span>
</button>
```

### `TaskList.tsx` Current State — Minimal Change Required

```tsx
// CURRENT props:
interface TaskListProps {
  isLoading: boolean
  isError: boolean
  error: Error | null
  tasks: Task[] | undefined
}

// STORY 2.3: ADD two more props:
interface TaskListProps {
  isLoading: boolean
  isError: boolean
  error: Error | null
  tasks: Task[] | undefined
  onToggle: (id: string, is_completed: boolean) => void  // ADD
  onDelete: (id: string) => void                          // ADD
}

// In the rendered list, change:
// BEFORE: <TaskItem key={task.id} task={task} />
// AFTER:  <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
```

**All other logic (loading, error, empty states) stays identical.**

### `tasks.tsx` Current State — How to Add Mutations

```tsx
// CURRENT (Story 2.2):
import { useQuery } from '@tanstack/react-query'
// ...
const { isLoading, isError, error, data } = useQuery({ queryKey: ['tasks'], queryFn: getTasks })

// STORY 2.3: Add these imports and hooks:
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTask, deleteTask, toggleTask } from '../services/tasks.api'
import { CreateTaskForm } from '../components/CreateTaskForm'
import type { Task } from '../types/task.types'

// Inside TasksPage:
const queryClient = useQueryClient()
```

**Optimistic update pattern for createTask:**
```tsx
const createMutation = useMutation({
  mutationFn: createTask,
  onMutate: async (description: string) => {
    await queryClient.cancelQueries({ queryKey: ['tasks'] })
    const previous = queryClient.getQueryData<Task[]>(['tasks'])
    // Append an optimistic task with a temporary id
    const optimistic: Task = {
      id: `temp-${Date.now()}`,
      description,
      is_completed: false,
      created_at: new Date().toISOString(),
    }
    queryClient.setQueryData<Task[]>(['tasks'], (old) => [...(old ?? []), optimistic])
    return { previous }
  },
  onError: (_err, _vars, context) => {
    queryClient.setQueryData(['tasks'], context?.previous)
  },
  onSettled: () => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] })
  },
})
```

**Optimistic update pattern for toggleTask:**
```tsx
const toggleMutation = useMutation({
  mutationFn: ({ id, is_completed }: { id: string; is_completed: boolean }) =>
    toggleTask(id, is_completed),
  onMutate: async ({ id, is_completed }) => {
    await queryClient.cancelQueries({ queryKey: ['tasks'] })
    const previous = queryClient.getQueryData<Task[]>(['tasks'])
    queryClient.setQueryData<Task[]>(['tasks'], (old) =>
      old?.map((t) => (t.id === id ? { ...t, is_completed } : t)) ?? []
    )
    return { previous }
  },
  onError: (_err, _vars, context) => {
    queryClient.setQueryData(['tasks'], context?.previous)
  },
  onSettled: () => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] })
  },
})
```

**Optimistic update pattern for deleteTask:**
```tsx
const deleteMutation = useMutation({
  mutationFn: deleteTask,
  onMutate: async (id: string) => {
    await queryClient.cancelQueries({ queryKey: ['tasks'] })
    const previous = queryClient.getQueryData<Task[]>(['tasks'])
    queryClient.setQueryData<Task[]>(['tasks'], (old) =>
      old?.filter((t) => t.id !== id) ?? []
    )
    return { previous }
  },
  onError: (_err, _vars, context) => {
    queryClient.setQueryData(['tasks'], context?.previous)
  },
  onSettled: () => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] })
  },
})
```

**Mutation error display** — collect the first non-null mutation error and show it as an alert below the create form:
```tsx
const mutationError =
  createMutation.error?.message ??
  toggleMutation.error?.message ??
  deleteMutation.error?.message ??
  null
```

**Callback wiring:**
```tsx
<CreateTaskForm
  onSubmit={(desc) => createMutation.mutate(desc)}
  isPending={createMutation.isPending}
/>
{mutationError !== null && (
  <div role="alert" className="...error styles...">
    {mutationError}
  </div>
)}
<TaskList
  ...existing props...
  onToggle={(id, is_completed) => toggleMutation.mutate({ id, is_completed })}
  onDelete={(id) => deleteMutation.mutate(id)}
/>
```

### `CreateTaskForm` Component Spec

```tsx
// src/components/CreateTaskForm.tsx
// Props: { onSubmit: (description: string) => void, isPending: boolean }
// Local state: description (string)
// Validation: description.trim() === '' → show inline error "Description cannot be blank", no onSubmit call
// On valid submit: call onSubmit(description.trim()), reset description to ''
// Submit on: button click OR Enter key (form onSubmit)
// Button disabled when isPending
```

**IMPORTANT:** `CreateTaskForm` owns only local UI state (`description`, `validationError`) — NOT the task list. The task list lives exclusively in React Query.

### Keyboard Accessibility Requirements (AC: 7)

- All interactive elements must have visible `focus:ring-2 focus:ring-blue-500` (or equivalent) classes
- Checkbox: `onChange` must work with Space bar (native checkbox handles this automatically)
- Delete button: `type="button"` (not submit), `aria-label` with the task description
- Create input: `Enter` key triggers form submission via native `<form onSubmit>` handler
- Tab order: create input → submit button → (task items in order) → each task's checkbox → delete button

### Optimistic Update Edge Cases

- **Temporary ID:** The optimistic task for `createTask` uses `id: \`temp-${Date.now()}\`` which looks like a non-UUID string. The `taskSchema` uses `z.string().uuid()` — this will fail if you try to `taskSchema.parse()` the optimistic entry. The optimistic object is created inline (not parsed), so this is fine. The `invalidateQueries` on `onSettled` replaces it with the real server response.
- **Toggle rollback:** If `onError` fires, `queryClient.setQueryData(['tasks'], context?.previous)` restores the snapshot. This works even if the toggle was the last action.
- **Delete rollback:** Same rollback pattern — restore the snapshot that still contains the deleted task.
- **Race conditions:** `cancelQueries` in `onMutate` prevents stale query results from overwriting the optimistic update mid-flight.

### React Query `useMutation` Context Type

TypeScript will infer the context type if you type the `onMutate` return correctly. If mypy-like strict checking flags the `context` parameter in `onError`, explicitly type the mutation:

```tsx
useMutation<ReturnType, Error, Variables, { previous: Task[] | undefined }>({...})
```

### Architecture Compliance Checklist

- ✅ All API calls in `src/services/tasks.api.ts` — no `fetch()` in components
- ✅ `getAuthHeaders()` reused from `auth.api.ts` — not duplicated
- ✅ Query key `['tasks']` consistent for all `invalidateQueries` and `setQueryData` calls
- ✅ No task data in Zustand — React Query owns all server state
- ✅ `CreateTaskForm` has only local `useState` for input value and validation error
- ✅ Submit button disabled when `isPending` — prevents double-submit
- ✅ Optimistic update: `cancelQueries` → snapshot → apply → `onError` rollback → `onSettled` invalidate
- ✅ Mutation errors displayed near the action (not globally)
- ✅ Keyboard: `type="button"` on delete to avoid accidental form submission
- ✅ `taskSchema` (not `taskListSchema`) used to parse single-task POST/PATCH responses

### Anti-Patterns to Avoid

- ❌ Do NOT call `queryClient.invalidateQueries` in `onSuccess` only — use `onSettled` so rollback + invalidate both happen even on errors
- ❌ Do NOT forget `await queryClient.cancelQueries(...)` in `onMutate` — without it, an in-flight GET can overwrite the optimistic update
- ❌ Do NOT put `is_completed` toggle logic in the component — just call `onToggle(task.id, !task.is_completed)`
- ❌ Do NOT add `readOnly` back to the checkbox — it must fire `onChange`
- ❌ Do NOT forget to pass `onToggle` and `onDelete` down through `TaskList` to `TaskItem`
- ❌ Do NOT use `taskListSchema.parse()` for POST/PATCH responses — use `taskSchema.parse()` (single item)
- ❌ Do NOT show a global toast for mutation errors — show near the form/list
- ❌ Do NOT clear the input before the API call — clear it in `onMutate` (or after `onSubmit` in the form component since it's decoupled from the mutation)

### References

- [Source: architecture.md#Communication Patterns] — React Query patterns, optimistic updates, `isPending`
- [Source: architecture.md#Process Patterns] — mutation error handling, loading states
- [Source: epics.md#Story 2.3] — acceptance criteria (authoritative)
- [Source: Story 2.2 File List] — exact current state of all files being modified
- [Source: Story 2.1 Completion Notes] — API shape for POST `{ description }` → `Task`, PATCH `{ is_completed }` → `Task`, DELETE → 204

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

_None yet_

### Completion Notes List

- Task 1: Added `createTask`, `toggleTask`, `deleteTask` to `tasks.api.ts`. All handle 401 with `clearAuth()` + throw and parse responses with `taskSchema`.
- Task 2: Created `CreateTaskForm.tsx` — controlled input, trim + blank validation with inline `role="alert"` error, clears on submit, disables while `isPending`.
- Task 3: Updated `TaskItem.tsx` — removed `readOnly`, wired `onChange` → `onToggle`, added accessible delete button with `aria-label` and `focus:ring-2 focus:ring-red-500`.
- Task 4: Updated `TaskList.tsx` — added `onToggle`/`onDelete` props, forwarded to each `<TaskItem>`.
- Task 5: Wired all three `useMutation` hooks in `tasks.tsx` with full optimistic update cycle (`cancelQueries` → snapshot → apply → `onError` rollback → `onSettled` invalidate). Mutation errors collected and shown as a `role="alert"` div between form and list.
- Task 6: 39 tests pass — `TaskItem.test.tsx` (14 tests), `TaskList.test.tsx` (13 tests, including callback forwarding), `CreateTaskForm.test.tsx` (12 tests), `AuthForm.test.tsx` (unchanged, 0 regressions).
- Task 7: `tsc --noEmit` zero errors; `eslint` zero errors (3 pre-existing TanStack Router warnings).

### File List

- todo-app/frontend/src/services/tasks.api.ts (updated)
- todo-app/frontend/src/components/CreateTaskForm.tsx (new)
- todo-app/frontend/src/components/CreateTaskForm.test.tsx (new)
- todo-app/frontend/src/components/TaskItem.tsx (updated)
- todo-app/frontend/src/components/TaskItem.test.tsx (updated)
- todo-app/frontend/src/components/TaskList.tsx (updated)
- todo-app/frontend/src/components/TaskList.test.tsx (updated)
- todo-app/frontend/src/routes/tasks.tsx (updated)
- _bmad-output/implementation-artifacts/2-3-frontend-task-actions-create-toggle-and-delete.md (this file)
- _bmad-output/implementation-artifacts/sprint-status.yaml (updated)
