import { z } from 'zod'

export const taskSchema = z.object({
  id: z.string().uuid(),
  description: z.string(),
  is_completed: z.boolean(),
  created_at: z.string().datetime({ offset: true }),
})

export const taskListSchema = z.array(taskSchema)
