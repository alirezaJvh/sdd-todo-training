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
