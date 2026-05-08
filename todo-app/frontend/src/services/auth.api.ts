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
  return login({ email: data.email, password: data.password })
}
