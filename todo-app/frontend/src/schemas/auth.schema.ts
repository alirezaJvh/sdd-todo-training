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
