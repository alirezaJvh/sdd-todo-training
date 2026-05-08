import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { CreateTaskForm } from '../components/CreateTaskForm'
import { TaskList } from '../components/TaskList'
import {
  createTask,
  deleteTask,
  getTasks,
  toggleTask,
} from '../services/tasks.api'
import { useAuthStore } from '../stores/auth.store'
import type { Task } from '../types/task.types'

function TasksPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const { isLoading, isError, error, data } = useQuery({
    queryKey: ['tasks'],
    queryFn: getTasks,
  })

  const createMutation = useMutation<
    Task,
    Error,
    string,
    { previous: Task[] | undefined }
  >({
    mutationFn: createTask,
    onMutate: async (description) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previous = queryClient.getQueryData<Task[]>(['tasks'])
      const optimistic: Task = {
        id: `temp-${Date.now().toString()}`,
        description,
        is_completed: false,
        created_at: new Date().toISOString(),
      }
      queryClient.setQueryData<Task[]>(['tasks'], (old) => [
        ...(old ?? []),
        optimistic,
      ])
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['tasks'], context?.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const toggleMutation = useMutation<
    Task,
    Error,
    { id: string; is_completed: boolean },
    { previous: Task[] | undefined }
  >({
    mutationFn: ({ id, is_completed }) => toggleTask(id, is_completed),
    onMutate: async ({ id, is_completed }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previous = queryClient.getQueryData<Task[]>(['tasks'])
      queryClient.setQueryData<Task[]>(['tasks'], (old) =>
        old?.map((t) => (t.id === id ? { ...t, is_completed } : t)) ?? [],
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['tasks'], context?.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const deleteMutation = useMutation<
    void,
    Error,
    string,
    { previous: Task[] | undefined }
  >({
    mutationFn: deleteTask,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previous = queryClient.getQueryData<Task[]>(['tasks'])
      queryClient.setQueryData<Task[]>(['tasks'], (old) =>
        old?.filter((t) => t.id !== id) ?? [],
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['tasks'], context?.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const mutationError =
    createMutation.error?.message ??
    toggleMutation.error?.message ??
    deleteMutation.error?.message ??
    null

  function handleLogout() {
    clearAuth()
    void router.navigate({ to: '/login' })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">My Tasks</h1>
        <button
          onClick={handleLogout}
          className="rounded px-3 py-1 text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Logout
        </button>
      </div>
      <CreateTaskForm
        onSubmit={(desc) => createMutation.mutate(desc)}
        isPending={createMutation.isPending}
      />
      {mutationError !== null && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {mutationError}
        </div>
      )}
      <TaskList
        isLoading={isLoading}
        isError={isError}
        error={error}
        tasks={data}
        onToggle={(id, is_completed) =>
          toggleMutation.mutate({ id, is_completed })
        }
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </div>
  )
}

export const Route = createFileRoute('/tasks')({
  beforeLoad: () => {
    const token = useAuthStore.getState().token
    if (token === null) {
      throw redirect({ to: '/login' })
    }
  },
  component: TasksPage,
})
