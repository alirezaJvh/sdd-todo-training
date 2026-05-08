import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TaskItem } from './TaskItem'
import type { Task } from '../types/task.types'

const activeTask: Task = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  description: 'Buy milk',
  is_completed: false,
  created_at: '2026-05-08T09:00:00+00:00',
}

const completedTask: Task = {
  id: '223e4567-e89b-12d3-a456-426614174001',
  description: 'Write tests',
  is_completed: true,
  created_at: '2026-05-08T10:30:00+00:00',
}

const noop = () => undefined

describe('TaskItem — display', () => {
  it('renders the task description', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
  })

  it('renders a formatted creation timestamp', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    const formatted = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(activeTask.created_at))
    expect(screen.getByText(formatted)).toBeInTheDocument()
  })

  it('renders unchecked checkbox for active task', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('renders checked checkbox for completed task', () => {
    render(<TaskItem task={completedTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('applies strikethrough styling to completed task description', () => {
    render(<TaskItem task={completedTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByText('Write tests')).toHaveClass('line-through')
  })

  it('does NOT apply strikethrough to active task description', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByText('Buy milk')).not.toHaveClass('line-through')
  })

  it('shows a non-colour "done" indicator for completed tasks', () => {
    render(<TaskItem task={completedTask} onToggle={noop} onDelete={noop} />)
    expect(screen.getByText('done')).toBeInTheDocument()
  })

  it('does NOT show the "done" indicator for active tasks', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    expect(screen.queryByText('done')).not.toBeInTheDocument()
  })
})

describe('TaskItem — interactions', () => {
  it('calls onToggle with correct args when checkbox is clicked on active task', () => {
    const onToggle = vi.fn()
    render(
      <TaskItem task={activeTask} onToggle={onToggle} onDelete={noop} />,
    )
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledOnce()
    expect(onToggle).toHaveBeenCalledWith(activeTask.id, true)
  })

  it('calls onToggle with correct args when checkbox is clicked on completed task', () => {
    const onToggle = vi.fn()
    render(
      <TaskItem task={completedTask} onToggle={onToggle} onDelete={noop} />,
    )
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledOnce()
    expect(onToggle).toHaveBeenCalledWith(completedTask.id, false)
  })

  it('renders a delete button', () => {
    render(<TaskItem task={activeTask} onToggle={noop} onDelete={noop} />)
    expect(
      screen.getByRole('button', { name: /delete task/i }),
    ).toBeInTheDocument()
  })

  it('calls onDelete with task id when delete button is clicked', () => {
    const onDelete = vi.fn()
    render(
      <TaskItem task={activeTask} onToggle={noop} onDelete={onDelete} />,
    )
    fireEvent.click(screen.getByRole('button', { name: /delete task/i }))
    expect(onDelete).toHaveBeenCalledOnce()
    expect(onDelete).toHaveBeenCalledWith(activeTask.id)
  })
})
