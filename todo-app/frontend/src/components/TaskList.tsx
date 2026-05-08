import type { Task } from '../types/task.types'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  isLoading: boolean
  isError: boolean
  error: Error | null
  tasks: Task[] | undefined
  onToggle: (id: string, is_completed: boolean) => void
  onDelete: (id: string) => void
}

export function TaskList({
  isLoading,
  isError,
  error,
  tasks,
  onToggle,
  onDelete,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading tasks"
        className="flex items-center justify-center py-12"
      >
        <svg
          className="h-6 w-6 animate-spin text-blue-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <span className="sr-only">Loading tasks…</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {error?.message ?? 'Something went wrong. Please try again.'}
      </div>
    )
  }

  if (tasks === undefined || tasks.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-400">
        No tasks yet — add one above
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
