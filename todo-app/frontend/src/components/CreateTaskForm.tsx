import { useState } from 'react'

interface CreateTaskFormProps {
  onSubmit: (description: string) => void
  isPending: boolean
}

export function CreateTaskForm({ onSubmit, isPending }: CreateTaskFormProps) {
  const [description, setDescription] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = description.trim()
    if (trimmed === '') {
      setValidationError('Description cannot be blank')
      return
    }
    setValidationError(null)
    onSubmit(trimmed)
    setDescription('')
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value)
            if (validationError !== null) setValidationError(null)
          }}
          placeholder="Add a new task…"
          aria-label="New task description"
          aria-describedby={
            validationError !== null ? 'create-task-error' : undefined
          }
          aria-invalid={validationError !== null}
          disabled={isPending}
          className={[
            'min-w-0 flex-1 rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
            validationError !== null ? 'border-red-500' : 'border-gray-300',
            isPending ? 'cursor-not-allowed bg-gray-100' : 'bg-white',
          ].join(' ')}
        />
        <button
          type="submit"
          disabled={isPending}
          className="shrink-0 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isPending ? 'Adding…' : 'Add'}
        </button>
      </div>
      {validationError !== null && (
        <span
          id="create-task-error"
          role="alert"
          className="text-xs text-red-600"
        >
          {validationError}
        </span>
      )}
    </form>
  )
}
