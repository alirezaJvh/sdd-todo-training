import type { z } from 'zod'
import type { taskSchema, taskListSchema } from '../schemas/task.schema'

export type Task = z.infer<typeof taskSchema>
export type TaskList = z.infer<typeof taskListSchema>
