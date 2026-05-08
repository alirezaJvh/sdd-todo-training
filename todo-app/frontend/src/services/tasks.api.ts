import { env } from '../lib/env'
import { taskListSchema, taskSchema } from '../schemas/task.schema'
import { useAuthStore } from '../stores/auth.store'
import type { Task, TaskList } from '../types/task.types'
import { getAuthHeaders } from './auth.api'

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

export async function toggleTask(
  id: string,
  is_completed: boolean,
): Promise<Task> {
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
