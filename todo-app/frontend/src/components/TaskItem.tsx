import type { Task } from '../types/task.types'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'short',
  timeStyle: 'short',
})

interface TaskItemProps {
  task: Task
  onToggle: (id: string, is_completed: boolean) => void
  onDelete: (id: string) => void
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const formattedDate = dateFormatter.format(new Date(task.created_at))

  return (
    <li className="flex min-w-0 items-start gap-3 rounded-lg border border-gray-200 bg-white p-4">
      <input
        type="checkbox"
        checked={task.is_completed}
        onChange={() => onToggle(task.id, !task.is_completed)}
        aria-label={task.is_completed ? 'Mark task active' : 'Mark task complete'}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 accent-blue-600 focus:ring-2 focus:ring-blue-500"
      />
      <div className="min-w-0 flex-1">
        <p
          className={[
            'break-words text-sm',
            task.is_completed
              ? 'text-gray-400 line-through'
              : 'text-gray-800',
          ].join(' ')}
        >
          {task.description}
          {task.is_completed && (
            <span className="ml-2 text-xs font-medium text-green-600">
              done
            </span>
          )}
        </p>
        <p className="mt-1 text-xs text-gray-400">{formattedDate}</p>
      </div>
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete task: ${task.description}`}
        className="ml-auto shrink-0 rounded p-1 text-gray-400 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ×
        </span>
      </button>
    </li>
  )
}
