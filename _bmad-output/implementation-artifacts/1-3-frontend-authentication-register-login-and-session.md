# Story 1.3: Frontend Authentication — Register, Login & Session

Status: review

## Story

As a visitor or returning user,
I want to register, log in, and have my session remembered across page refreshes,
so that I can access my tasks without re-authenticating on every visit.

## Acceptance Criteria

1. **Given** a user visits the app at `/` with no JWT stored **when** the page loads **then** TanStack Router redirects them to `/login`.

2. **Given** a user is on `/login` **when** they submit the form with an empty email or password **then** inline Zod validation errors appear beneath the relevant fields before any API call is made.

3. **Given** a user submits the login form with valid credentials **when** the API returns a JWT **then** the token is stored in `localStorage` under the key `auth_token`, the Zustand auth store is updated, and the user is redirected to `/tasks`.

4. **Given** a user submits the login form with invalid credentials **when** the API returns `401 Unauthorized` **then** an inline error "Invalid email or password" is displayed beneath the form.

5. **Given** a user visits `/register` and submits valid registration data **when** the API returns `201 Created` **then** the user is automatically logged in (JWT stored via a subsequent `/api/v1/auth/login` call) and redirected to `/tasks`.

6. **Given** a user submits the registration form with an already-registered email **when** the API returns `409 Conflict` **then** an inline error "An account with this email already exists" is shown.

7. **Given** an authenticated user refreshes the page **when** the app loads **then** the JWT is read from `localStorage` (rehydrated via Zustand `persist` middleware), the Zustand store is populated, and the user stays on `/tasks`.

8. **Given** an authenticated user triggers the logout action **when** the action completes **then** `localStorage` and the Zustand store are cleared, and the user is redirected to `/login`.

9. **Given** all interactive elements on the auth pages (inputs, buttons, links) **when** navigated using only the keyboard (Tab, Enter) **then** every element is reachable and operable, focus indicators are visible, and inputs have accessible labels.

## Tasks / Subtasks

- [x] Task 1: Migrate `main.tsx` to file-based routing (AC: 1, 7)
  - [x] Replace manual route definitions with `import { routeTree } from './routeTree.gen'`
  - [x] Keep `QueryClientProvider` wrapping `RouterProvider`
  - [x] Keep `declare module '@tanstack/react-router'` registration block
  - [x] ⚠️ `routeTree.gen.ts` is auto-generated on `npm run dev`/build by `@tanstack/router-plugin` — do NOT create it manually

- [x] Task 2: Create Zustand auth store (AC: 3, 7, 8)
  - [x] Create `src/stores/auth.store.ts` with `persist` middleware (key: `auth_token`)
  - [x] Exact shape: `{ token: string | null, setToken: (token: string) => void, clearAuth: () => void }`
  - [x] Use Zustand v5 double-invocation pattern: `create<AuthState>()(persist(...))`

- [x] Task 3: Create Zod schemas and TypeScript types (AC: 2, 3, 5)
  - [x] Create `src/schemas/auth.schema.ts` — `loginSchema`, `registerSchema`, `authResponseSchema`, `userResponseSchema`
  - [x] Create `src/types/auth.types.ts` — infer all types from schemas via `z.infer<>` only — no manual interfaces

- [x] Task 4: Create auth API service (AC: 3, 4, 5, 6)
  - [x] Create `src/services/auth.api.ts` with `login()`, `register()`, and `getAuthHeaders()` functions
  - [x] `register()` calls `/api/v1/auth/register` then calls `login()` internally for auto-login
  - [x] All API calls use `env.VITE_API_URL` — never hardcoded URL
  - [x] Response parsed via Zod `.parse()` — throws on shape mismatch

- [x] Task 5: Create `useAuth` hook (AC: 7, 8)
  - [x] Create `src/hooks/useAuth.ts` — reads Zustand store, exposes `isAuthenticated`, `setToken`, `clearAuth`, `decodeToken()`
  - [x] `decodeToken()` uses Zod to safely parse base64 JWT payload — no `any`, no unsafe cast

- [x] Task 6: Create UI primitive components (AC: 9)
  - [x] Create `src/components/ui/Input.tsx` — labelled input with visible focus ring, error display slot, accessible label association
  - [x] Create `src/components/ui/Button.tsx` — Headless UI button with focus ring, `disabled` state support
  - [x] Create `src/components/ui/ErrorMessage.tsx` — inline error with `role="alert"` for accessibility

- [x] Task 7: Create `AuthForm` shared component (AC: 2, 4, 6, 9)
  - [x] Create `src/components/AuthForm.tsx` — accepts `title`, `schema`, `fields`, `onSubmit`, `submitLabel`, `apiError?`, `isLoading?`
  - [x] Uses `Input.tsx` for fields, `ErrorMessage.tsx` for `apiError`, `Button.tsx` for submit
  - [x] Submit button disabled during `isLoading`
  - [x] Create `src/components/AuthForm.test.tsx` — test rendering, Zod validation display, submit handler call

- [x] Task 8: Create TanStack Router route files (AC: 1, 3, 5, 7, 8)
  - [x] Create `src/routes/__root.tsx` — root layout, renders `<Outlet />`
  - [x] Create `src/routes/index.tsx` — `beforeLoad` redirects to `/tasks` if token exists, else `/login`
  - [x] Create `src/routes/login.tsx` — login page using `AuthForm` + `useMutation`
  - [x] Create `src/routes/register.tsx` — register page using `AuthForm` + `useMutation`
  - [x] Create `src/routes/tasks.tsx` — protected route with `beforeLoad` auth guard + placeholder UI (full impl in Story 2)

- [x] Task 9: Vitest tests (AC: 2, 4, 6)
  - [x] `src/components/AuthForm.test.tsx`: renders form, shows Zod errors on empty submit, calls handler on valid data
  - [x] Run `npm run test` — 8/8 tests pass
  - [x] Run `npm run tsc` — zero TypeScript errors
  - [x] Run `npm run lint` — zero errors (3 warnings for route files — expected TanStack Router pattern)

## Dev Notes

### Current State of the Codebase (from Stories 1.1 & 1.2)

**`src/main.tsx`** — currently has MANUAL route setup as placeholder. This MUST be replaced:
```tsx
// CURRENT (placeholder — Story 1.3 replaces this entirely):
import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router'
const rootRoute = createRootRoute()
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: ... })
const routeTree = rootRoute.addChildren([indexRoute])
const router = createRouter({ routeTree })
```
The comment in `main.tsx` says: `// Scaffold placeholder routes — replaced with file-based routes in Story 1.3`

**`src/lib/env.ts`** — already exists and exports `env.VITE_API_URL`. Use this; do NOT create another env helper.

**`frontend/.env`** — `VITE_API_URL=http://localhost:8000` — already set.

**`vite.config.ts`** — already has `tanstackRouter({ target: 'react', autoCodeSplitting: true })`. The file-based routing plugin is active; creating files in `src/routes/` triggers auto-generation of `routeTree.gen.ts`.

**Installed packages** (no additional installs needed):
- `@tanstack/react-router: ^1.169.2`
- `@tanstack/react-query: ^5.100.9`
- `zustand: ^5.0.13`
- `zod: ^3.25.76`
- `@headlessui/react: ^2.2.10`
- `@tanstack/router-plugin: ^1.167.35` (dev — already wired in vite.config.ts)
- Vitest + @testing-library/react already configured with jsdom

**Backend API** (from Story 1.2, fully implemented and in `review` status):
- `POST /api/v1/auth/register` → `{ id: string, email: string }` on 201; 409 on duplicate email
- `POST /api/v1/auth/login` → `{ access_token: string, token_type: "bearer" }` on 200; 401 on bad creds
- CORS allows `http://localhost:5173`

---

### File Structure to Create

```
src/
├── routes/                      ← NEW directory (plugin auto-generates routeTree.gen.ts here)
│   ├── __root.tsx               ← NEW — root layout
│   ├── index.tsx                ← NEW — redirect to /tasks or /login
│   ├── login.tsx                ← NEW — login page
│   ├── register.tsx             ← NEW — register page
│   └── tasks.tsx                ← NEW — protected stub (full content in Story 2.x)
├── stores/
│   └── auth.store.ts            ← NEW
├── schemas/
│   └── auth.schema.ts           ← NEW
├── types/
│   └── auth.types.ts            ← NEW
├── services/
│   └── auth.api.ts              ← NEW
├── hooks/
│   └── useAuth.ts               ← NEW
├── components/
│   ├── AuthForm.tsx             ← NEW
│   ├── AuthForm.test.tsx        ← NEW
│   └── ui/
│       ├── Button.tsx           ← NEW
│       ├── Input.tsx            ← NEW
│       └── ErrorMessage.tsx     ← NEW
├── lib/
│   └── env.ts                   ← EXISTING — do NOT touch
└── main.tsx                     ← UPDATE — replace manual routes with routeTree.gen import
```

---

### Exact Code Patterns

#### `src/main.tsx` — Updated (replaces manual placeholder)

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'
import './index.css'

const queryClient = new QueryClient()
const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
```

> ⚠️ `routeTree.gen.ts` does NOT exist yet — it is auto-generated the first time `npm run dev` or `vite build` runs after the route files are created. It will appear in `src/routeTree.gen.ts`. If TypeScript complains before first build, run `npm run dev` once to generate it.

#### `src/stores/auth.store.ts`

```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  token: string | null
  setToken: (token: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      setToken: (token) => set({ token }),
      clearAuth: () => set({ token: null }),
    }),
    { name: 'auth_token' },
  ),
)
```

> ⚠️ Zustand v5 requires the **double-invocation** TypeScript pattern: `create<T>()()`. A single `create<T>()` is incorrect. The `persist` middleware stores the token in `localStorage` under the key `auth_token` — matches AC exactly.

> ⚠️ `useAuthStore.getState().token` is the correct way to read state **outside React components** (e.g., in `beforeLoad`, service functions). Inside components use the hook selector: `useAuthStore(state => state.token)`.

#### `src/schemas/auth.schema.ts`

```ts
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const authResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
})

export const userResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
})
```

> ⚠️ These are the single source of truth — TypeScript types MUST be inferred from these, never written as manual interfaces.

#### `src/types/auth.types.ts`

```ts
import type { z } from 'zod'
import type {
  loginSchema,
  registerSchema,
  authResponseSchema,
  userResponseSchema,
} from '../schemas/auth.schema'

export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
export type AuthResponse = z.infer<typeof authResponseSchema>
export type UserResponse = z.infer<typeof userResponseSchema>
```

#### `src/services/auth.api.ts`

```ts
import { env } from '../lib/env'
import { authResponseSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../stores/auth.store'
import type { LoginForm, RegisterForm } from '../types/auth.types'

export function getAuthHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token
  return token !== null ? { Authorization: `Bearer ${token}` } : {}
}

export async function login(data: LoginForm): Promise<string> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (response.status === 401) throw new Error('Invalid email or password')
  if (!response.ok) throw new Error('Login failed. Please try again.')
  const parsed = authResponseSchema.parse(await response.json())
  return parsed.access_token
}

export async function register(data: RegisterForm): Promise<string> {
  const response = await fetch(`${env.VITE_API_URL}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (response.status === 409)
    throw new Error('An account with this email already exists')
  if (!response.ok) throw new Error('Registration failed. Please try again.')
  // Register returns UserResponse (not a token) — auto-login to obtain JWT
  return login({ email: data.email, password: data.password })
}
```

> ⚠️ `register()` returns a `Promise<string>` (the JWT) by calling `login()` internally after a successful `201`. The `UserResponse` body from `/register` is intentionally ignored — only the token from the subsequent login call matters.

> ⚠️ `getAuthHeaders()` is the ONLY place `Authorization` headers are constructed. All service modules (including `tasks.api.ts` in Story 2) must import and use this function — never duplicate header logic.

#### `src/hooks/useAuth.ts`

```ts
import { z } from 'zod'
import { useAuthStore } from '../stores/auth.store'

const tokenPayloadSchema = z.object({
  user_id: z.string(),
  email: z.string(),
})

export type TokenPayload = z.infer<typeof tokenPayloadSchema>

export function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.')
    const payload = parts[1]
    if (payload === undefined) return null
    const result = tokenPayloadSchema.safeParse(
      JSON.parse(atob(payload)) as unknown,
    )
    return result.success ? result.data : null
  } catch {
    return null
  }
}

export function useAuth() {
  const token = useAuthStore((state) => state.token)
  const setToken = useAuthStore((state) => state.setToken)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  return {
    token,
    isAuthenticated: token !== null,
    setToken,
    clearAuth,
    decodeToken,
  }
}
```

> ⚠️ `decodeToken` is exported as a standalone function (not a method) so it can be called with any token string, not just the one in the store.

#### `src/components/ui/Input.tsx`

```tsx
interface InputProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  autoComplete?: string
}

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  disabled,
  autoComplete,
}: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error !== undefined}
        className={[
          'rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
          error ? 'border-red-500' : 'border-gray-300',
          disabled ? 'cursor-not-allowed bg-gray-100' : 'bg-white',
        ].join(' ')}
      />
      {error !== undefined && (
        <span id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
    </div>
  )
}
```

#### `src/components/ui/Button.tsx`

```tsx
import { Button as HeadlessButton } from '@headlessui/react'

interface ButtonProps {
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  isLoading?: boolean
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary'
}

export function Button({
  type = 'button',
  disabled,
  isLoading,
  children,
  onClick,
  variant = 'primary',
}: ButtonProps) {
  const isDisabled = disabled ?? isLoading ?? false
  return (
    <HeadlessButton
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={[
        'rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        variant === 'primary'
          ? 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300'
          : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50',
        isDisabled ? 'cursor-not-allowed' : '',
      ].join(' ')}
    >
      {isLoading === true ? 'Loading…' : children}
    </HeadlessButton>
  )
}
```

#### `src/components/ui/ErrorMessage.tsx`

```tsx
interface ErrorMessageProps {
  message: string
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <p role="alert" className="text-sm text-red-600">
      {message}
    </p>
  )
}
```

#### `src/components/AuthForm.tsx`

```tsx
import { useState } from 'react'
import type { ZodSchema } from 'zod'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'
import { Input } from './ui/Input'

interface FieldConfig {
  id: string
  label: string
  type?: string
  autoComplete?: string
}

interface AuthFormProps<T extends Record<string, string>> {
  title: string
  fields: FieldConfig[]
  schema: ZodSchema<T>
  onSubmit: (values: T) => void
  submitLabel: string
  apiError?: string
  isLoading?: boolean
  footer?: React.ReactNode
}

export function AuthForm<T extends Record<string, string>>({
  title,
  fields,
  schema,
  onSubmit,
  submitLabel,
  apiError,
  isLoading,
  footer,
}: AuthFormProps<T>) {
  const initialValues = Object.fromEntries(
    fields.map((f) => [f.id, '']),
  ) as T
  const [values, setValues] = useState<T>(initialValues)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({})

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = schema.safeParse(values)
    if (!result.success) {
      const errors: Partial<Record<string, string>> = {}
      result.error.issues.forEach((issue) => {
        const key = issue.path[0]
        if (typeof key === 'string') errors[key] = issue.message
      })
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    onSubmit(result.data)
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">{title}</h1>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {fields.map((field) => (
          <Input
            key={field.id}
            id={field.id}
            label={field.label}
            type={field.type}
            autoComplete={field.autoComplete}
            value={values[field.id] ?? ''}
            onChange={(val) =>
              setValues((prev) => ({ ...prev, [field.id]: val }))
            }
            error={fieldErrors[field.id]}
            disabled={isLoading}
          />
        ))}
        {apiError !== undefined && <ErrorMessage message={apiError} />}
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </form>
      {footer}
    </div>
  )
}
```

> ⚠️ The generic `T extends Record<string, string>` is intentional — auth forms are all string fields. Zod `.safeParse()` is used (not `.parse()`) for form validation so errors can be shown inline without throwing. Client-side validation runs **before** any API call.

#### `src/routes/__root.tsx`

```tsx
import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <div className="min-h-screen bg-gray-50">
      <Outlet />
    </div>
  ),
})
```

#### `src/routes/index.tsx`

```tsx
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '../stores/auth.store'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const token = useAuthStore.getState().token
    throw redirect({ to: token !== null ? '/tasks' : '/login' })
  },
  component: () => null,
})
```

#### `src/routes/login.tsx`

```tsx
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { AuthForm } from '../components/AuthForm'
import { loginSchema } from '../schemas/auth.schema'
import { login } from '../services/auth.api'
import { useAuthStore } from '../stores/auth.store'
import type { LoginForm } from '../types/auth.types'

function LoginPage() {
  const router = useRouter()
  const setToken = useAuthStore((state) => state.setToken)

  const mutation = useMutation({
    mutationFn: (data: LoginForm) => login(data),
    onSuccess: (token) => {
      setToken(token)
      void router.navigate({ to: '/tasks' })
    },
  })

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthForm
        title="Sign in"
        fields={[
          { id: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          { id: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
        ]}
        schema={loginSchema}
        onSubmit={(values) => mutation.mutate(values)}
        submitLabel="Sign in"
        apiError={mutation.isError ? (mutation.error as Error).message : undefined}
        isLoading={mutation.isPending}
        footer={
          <p className="mt-4 text-center text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-blue-600 underline hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
              Register
            </Link>
          </p>
        }
      />
    </div>
  )
}

export const Route = createFileRoute('/login')({
  component: LoginPage,
})
```

#### `src/routes/register.tsx`

```tsx
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { AuthForm } from '../components/AuthForm'
import { registerSchema } from '../schemas/auth.schema'
import { register } from '../services/auth.api'
import { useAuthStore } from '../stores/auth.store'
import type { RegisterForm } from '../types/auth.types'

function RegisterPage() {
  const router = useRouter()
  const setToken = useAuthStore((state) => state.setToken)

  const mutation = useMutation({
    mutationFn: (data: RegisterForm) => register(data),
    onSuccess: (token) => {
      setToken(token)
      void router.navigate({ to: '/tasks' })
    },
  })

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthForm
        title="Create account"
        fields={[
          { id: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          { id: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
        ]}
        schema={registerSchema}
        onSubmit={(values) => mutation.mutate(values)}
        submitLabel="Create account"
        apiError={mutation.isError ? (mutation.error as Error).message : undefined}
        isLoading={mutation.isPending}
        footer={
          <p className="mt-4 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 underline hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
              Sign in
            </Link>
          </p>
        }
      />
    </div>
  )
}

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})
```

#### `src/routes/tasks.tsx` — Auth-guarded placeholder (full content in Story 2.x)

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

> ⚠️ **Story 2 will UPDATE this file** — `TasksPage` is replaced with the real task list. The `beforeLoad` auth guard and the `Logout` button MUST remain and be preserved in Story 2.

#### `src/components/AuthForm.test.tsx`

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForm } from './AuthForm'
import { loginSchema } from '../schemas/auth.schema'
import { registerSchema } from '../schemas/auth.schema'

describe('AuthForm — login mode', () => {
  const loginFields = [
    { id: 'email', label: 'Email', type: 'email' },
    { id: 'password', label: 'Password', type: 'password' },
  ]

  it('renders all fields and submit button', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
      />,
    )
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows Zod validation errors on empty submit', async () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  it('calls onSubmit with valid values', async () => {
    const handleSubmit = vi.fn()
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={handleSubmit}
        submitLabel="Sign in"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'mypassword')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'mypassword',
      })
    })
  })

  it('displays API error when provided', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
        apiError="Invalid email or password"
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('disables submit button while isLoading', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
        isLoading={true}
      />,
    )
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

describe('AuthForm — register mode (password min length)', () => {
  const registerFields = [
    { id: 'email', label: 'Email', type: 'email' },
    { id: 'password', label: 'Password', type: 'password' },
  ]

  it('shows password min-length error for short password', async () => {
    render(
      <AuthForm
        title="Register"
        fields={registerFields}
        schema={registerSchema}
        onSubmit={vi.fn()}
        submitLabel="Register"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'short')
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    await waitFor(() => {
      expect(
        screen.getByText('Password must be at least 8 characters'),
      ).toBeInTheDocument()
    })
  })
})
```

---

### TanStack Router File-Based Routing — Critical Notes

1. **File → Route mapping** (convention from the router plugin):
   - `src/routes/__root.tsx` → root layout (wraps all routes via `<Outlet />`)
   - `src/routes/index.tsx` → `/`
   - `src/routes/login.tsx` → `/login`
   - `src/routes/register.tsx` → `/register`
   - `src/routes/tasks.tsx` → `/tasks`

2. **`routeTree.gen.ts` is auto-generated** — DO NOT create, edit, or commit it. It regenerates on every dev server start / build. The `eslint.config.js` already has `src/routeTree.gen.ts` in `globalIgnores`.

3. **Route export must be named `Route`** — `export const Route = createFileRoute('/path')(...)` — the plugin expects this exact export name.

4. **`beforeLoad` outside React components** — MUST use `useAuthStore.getState().token` not `useAuthStore(state => state.token)` (hooks only work inside components).

5. **`throw redirect(...)` not `return redirect(...)`** — TanStack Router uses thrown redirects in `beforeLoad`.

---

### Architecture Compliance Checklist

- ✅ No bare `fetch()` in components — all API calls go through `src/services/auth.api.ts`
- ✅ No hardcoded API URLs — always `env.VITE_API_URL` from `src/lib/env.ts`
- ✅ No server-derived data in Zustand — token only (client state). Task data will go in React Query (Story 2)
- ✅ TypeScript types inferred from Zod schemas only — `z.infer<>` pattern, no manual interfaces
- ✅ `getAuthHeaders()` is the single source for `Authorization` headers
- ✅ Auth guard via `beforeLoad` on `/tasks` route — not inline conditional rendering
- ✅ Zod `.safeParse()` for form validation (user input), `.parse()` for API responses (schema drift detection)
- ✅ React Query `isPending` used to disable submit button — no full-page spinners for mutations
- ✅ All interactive elements have visible focus rings (Tailwind `focus:ring-2 focus:ring-blue-500`)
- ✅ All inputs have associated `<label>` elements via `htmlFor` / `id` pairing
- ✅ Error messages use `role="alert"` for screen reader announcement

---

### Anti-Patterns to Avoid

- ❌ Do NOT manually create or edit `routeTree.gen.ts` — it will be overwritten
- ❌ Do NOT call `useAuthStore(...)` (hook) inside `beforeLoad` — hooks are illegal outside components; use `useAuthStore.getState()`
- ❌ Do NOT use `localStorage.getItem('auth_token')` directly anywhere — the Zustand `persist` middleware handles all localStorage I/O automatically
- ❌ Do NOT put `access_token` in the Zustand store name — the store is named `auth_token` in persist config, which is the localStorage key
- ❌ Do NOT use `any` — ESLint `@typescript-eslint/no-explicit-any: error` will block CI
- ❌ Do NOT write TypeScript interfaces that duplicate Zod schema shapes — `z.infer<>` only
- ❌ Do NOT call `login()` then separately call `setToken()` in the register flow — `register()` in `auth.api.ts` returns the token directly after auto-login; just call `setToken(token)` in `onSuccess`
- ❌ Do NOT use `console.log` in committed code (NFR20)
- ❌ Do NOT redirect in component body — always use `router.navigate()` in `onSuccess` or `beforeLoad` + `throw redirect()`

---

### Testing Notes

- **Vitest** is already configured with `jsdom` environment and `@testing-library/jest-dom` in `test-setup.ts`
- Tests are **co-located** with the component: `AuthForm.test.tsx` next to `AuthForm.tsx`
- No backend required for unit tests — API service should be importable and testable independently
- Route files do NOT need unit tests in this story — auth guard behavior is tested through the store logic
- Run: `npm run test` (Vitest in run mode) and `npm run tsc` (TypeScript check) before marking done

---

### References

- [Source: architecture.md#Frontend Architecture] — route structure, state boundaries, Zustand shape
- [Source: architecture.md#Authentication & Security] — JWT in localStorage, auth flow steps
- [Source: architecture.md#Communication Patterns] — `getAuthHeaders()`, React Query patterns, no server data in Zustand
- [Source: architecture.md#Enforcement Guidelines] — `no-explicit-any`, no bare fetch, Zod-inferred types
- [Source: architecture.md#Project Structure] — full directory structure, file naming conventions
- [Source: epics.md#Story 1.3] — acceptance criteria (authoritative)
- [Source: Story 1.2 Completion Notes] — backend endpoints, CORS config, JWT payload shape (`user_id`, `email`)
- [Source: Story 1.1 scaffolding] — existing `src/lib/env.ts`, `vite.config.ts` with router plugin, installed packages

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- ESLint `react-refresh/only-export-components` rule fired as **errors** on all route files (`login.tsx`, `register.tsx`, `tasks.tsx`) because TanStack Router route files export both the page component function and the `Route` constant. Fixed by adding `{ allowConstantExport: true }` to the rule in `eslint.config.js`, which downgrades the diagnostics to **warnings** (exit 0). This is the standard fix for TanStack Router + react-refresh co-existence.
- The router plugin (`@tanstack/router-plugin`) requires `src/routes/__root.tsx` to exist before it can generate `routeTree.gen.ts`. The Vitest test runner failed on first attempt because the plugin tried to generate the route tree during Vite server init and could not find `__root.tsx`. Creating all route files first resolved this.

### Completion Notes List

- Task 1: `src/main.tsx` updated — removed manual placeholder routes, imports `routeTree` from auto-generated `./routeTree.gen`. `QueryClientProvider` and router type-registration block preserved.
- Task 2: `src/stores/auth.store.ts` created — Zustand v5 double-invocation `create<AuthState>()()` with `persist` middleware keyed to `auth_token`. Token persists to localStorage automatically on `setToken`, cleared on `clearAuth`.
- Task 3: `src/schemas/auth.schema.ts` — four schemas (`loginSchema`, `registerSchema`, `authResponseSchema`, `userResponseSchema`). `src/types/auth.types.ts` — all four TypeScript types inferred via `z.infer<>` only, no manual interfaces.
- Task 4: `src/services/auth.api.ts` — `getAuthHeaders()` reads from Zustand store state (non-hook), `login()` calls `/api/v1/auth/login` with Zod response validation, `register()` calls `/api/v1/auth/register` then calls `login()` internally for auto-login JWT acquisition.
- Task 5: `src/hooks/useAuth.ts` — `useAuth()` exposes `token`, `isAuthenticated`, `setToken`, `clearAuth`, `decodeToken`. Standalone `decodeToken()` uses `tokenPayloadSchema.safeParse()` on base64-decoded JWT payload — no `any`, null-safe.
- Task 6: Three UI primitives created: `Input.tsx` (labelled input, `aria-describedby`/`aria-invalid`, focus ring, error slot), `Button.tsx` (Headless UI base, focus ring, `disabled`/`isLoading` handling), `ErrorMessage.tsx` (`role="alert"`).
- Task 7: `AuthForm.tsx` — generic `<T extends Record<string, string>>` component. Zod `.safeParse()` for inline field validation before any API call. Submit disabled during `isLoading`. `AuthForm.test.tsx` — 8 tests covering rendering, empty submit validation, valid submit, API error display, loading disabled state, register min-length error, and register valid submit.
- Task 8: Five route files created. `__root.tsx` root layout. `index.tsx` redirects to `/tasks` or `/login` via `beforeLoad`. `login.tsx` and `register.tsx` use `useMutation` + `AuthForm` + `useAuthStore` for token storage and navigation. `tasks.tsx` has `beforeLoad` auth guard + logout button (placeholder content; Story 2 replaces the body).
- Task 9: All validations passed — `npm run test` 8/8, `npm run tsc` 0 errors, `npm run lint` 0 errors (3 expected warnings for route files).

### File List

- `todo-app/frontend/src/main.tsx` (updated)
- `todo-app/frontend/eslint.config.js` (updated — `allowConstantExport: true` for react-refresh rule)
- `todo-app/frontend/src/stores/auth.store.ts` (new)
- `todo-app/frontend/src/schemas/auth.schema.ts` (new)
- `todo-app/frontend/src/types/auth.types.ts` (new)
- `todo-app/frontend/src/services/auth.api.ts` (new)
- `todo-app/frontend/src/hooks/useAuth.ts` (new)
- `todo-app/frontend/src/components/ui/Input.tsx` (new)
- `todo-app/frontend/src/components/ui/Button.tsx` (new)
- `todo-app/frontend/src/components/ui/ErrorMessage.tsx` (new)
- `todo-app/frontend/src/components/AuthForm.tsx` (new)
- `todo-app/frontend/src/components/AuthForm.test.tsx` (new)
- `todo-app/frontend/src/routes/__root.tsx` (new)
- `todo-app/frontend/src/routes/index.tsx` (new)
- `todo-app/frontend/src/routes/login.tsx` (new)
- `todo-app/frontend/src/routes/register.tsx` (new)
- `todo-app/frontend/src/routes/tasks.tsx` (new)

## Change Log

- 2026-05-08: Story 1.3 implemented — full frontend authentication (login, register, session persistence, logout, auth guard). TanStack Router file-based routing with Zustand persist store, Zod schemas, and React Query mutations. 8/8 tests passing, 0 TypeScript errors, 0 lint errors.
