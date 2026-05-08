import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TaskList } from './TaskList'
import type { Task } from '../types/task.types'

const tasks: Task[] = [
  {
    id: '123e4567-e89b-12d3-a456-426614174000',
    description: 'First task',
    is_completed: false,
    created_at: '2026-05-08T09:00:00+00:00',
  },
  {
    id: '223e4567-e89b-12d3-a456-426614174001',
    description: 'Second task',
    is_completed: true,
    created_at: '2026-05-08T10:00:00+00:00',
  },
]

const noop = () => undefined

describe('TaskList — loading state', () => {
  it('shows a loading indicator when isLoading is true', () => {
    render(
      <TaskList
        isLoading={true}
        isError={false}
        error={null}
        tasks={undefined}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(
      screen.getByRole('status', { name: /loading tasks/i }),
    ).toBeInTheDocument()
  })

  it('does not render task items while loading', () => {
    render(
      <TaskList
        isLoading={true}
        isError={false}
        error={null}
        tasks={tasks}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })
})

describe('TaskList — error state', () => {
  it('shows an error alert when isError is true', () => {
    render(
      <TaskList
        isLoading={false}
        isError={true}
        error={new Error('Failed to load tasks. Please try again.')}
        tasks={undefined}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/failed to load tasks/i)).toBeInTheDocument()
  })

  it('shows fallback message when error has no message', () => {
    render(
      <TaskList
        isLoading={false}
        isError={true}
        error={null}
        tasks={undefined}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
  })
})

describe('TaskList — empty state', () => {
  it('shows the empty-state message when tasks array is empty', () => {
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={[]}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument()
  })

  it('shows the empty-state message when tasks is undefined', () => {
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={undefined}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument()
  })
})

describe('TaskList — populated state', () => {
  it('renders all tasks in the list', () => {
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={tasks}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getByText('First task')).toBeInTheDocument()
    expect(screen.getByText('Second task')).toBeInTheDocument()
  })

  it('renders exactly the right number of list items', () => {
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={tasks}
        onToggle={noop}
        onDelete={noop}
      />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('forwards onToggle to TaskItem', () => {
    const onToggle = vi.fn()
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={tasks}
        onToggle={onToggle}
        onDelete={noop}
      />,
    )
    const checkboxes = screen.getAllByRole('checkbox')
    fireEvent.click(checkboxes[0])
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('forwards onDelete to TaskItem', () => {
    const onDelete = vi.fn()
    render(
      <TaskList
        isLoading={false}
        isError={false}
        error={null}
        tasks={tasks}
        onToggle={noop}
        onDelete={onDelete}
      />,
    )
    const deleteButtons = screen.getAllByRole('button', { name: /delete task/i })
    fireEvent.click(deleteButtons[0])
    expect(onDelete).toHaveBeenCalledOnce()
  })
})
