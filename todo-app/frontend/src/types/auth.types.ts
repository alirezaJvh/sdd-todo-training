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
