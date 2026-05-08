import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CreateTaskForm } from './CreateTaskForm'

const noop = () => undefined

describe('CreateTaskForm — rendering', () => {
  it('renders the text input and Add button', () => {
    render(<CreateTaskForm onSubmit={noop} isPending={false} />)
    expect(screen.getByRole('textbox', { name: /new task description/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument()
  })

  it('shows "Adding…" on button when isPending', () => {
    render(<CreateTaskForm onSubmit={noop} isPending={true} />)
    expect(screen.getByRole('button', { name: /adding/i })).toBeInTheDocument()
  })

  it('disables input and button when isPending', () => {
    render(<CreateTaskForm onSubmit={noop} isPending={true} />)
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

describe('CreateTaskForm — submission', () => {
  it('calls onSubmit with trimmed value on form submit', async () => {
    const onSubmit = vi.fn()
    render(<CreateTaskForm onSubmit={onSubmit} isPending={false} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '  Buy apples  ')
    fireEvent.submit(input.closest('form')!)
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledWith('Buy apples')
  })

  it('clears the input field after successful submission', async () => {
    render(<CreateTaskForm onSubmit={noop} isPending={false} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'Buy apples')
    fireEvent.submit(input.closest('form')!)
    expect(input).toHaveValue('')
  })

  it('does NOT call onSubmit when input is blank', () => {
    const onSubmit = vi.fn()
    render(<CreateTaskForm onSubmit={onSubmit} isPending={false} />)
    const input = screen.getByRole('textbox')
    fireEvent.submit(input.closest('form')!)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does NOT call onSubmit when input is whitespace-only', async () => {
    const onSubmit = vi.fn()
    render(<CreateTaskForm onSubmit={onSubmit} isPending={false} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '   ')
    fireEvent.submit(input.closest('form')!)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})

describe('CreateTaskForm — validation errors', () => {
  it('shows a validation error when submitting blank input', () => {
    render(<CreateTaskForm onSubmit={noop} isPending={false} />)
    const input = screen.getByRole('textbox')
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/description cannot be blank/i)).toBeInTheDocument()
  })

  it('clears the validation error after user starts typing', async () => {
    render(<CreateTaskForm onSubmit={noop} isPending={false} />)
    const input = screen.getByRole('textbox')
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    await userEvent.type(input, 'x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
