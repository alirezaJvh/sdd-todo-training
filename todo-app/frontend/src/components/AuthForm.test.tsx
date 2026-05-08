import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForm } from './AuthForm'
import { loginSchema, registerSchema } from '../schemas/auth.schema'

const loginFields = [
  { id: 'email', label: 'Email', type: 'email' },
  { id: 'password', label: 'Password', type: 'password' },
]

const registerFields = [
  { id: 'email', label: 'Email', type: 'email' },
  { id: 'password', label: 'Password', type: 'password' },
]

describe('AuthForm — login mode', () => {
  it('renders all fields and submit button', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
      />,
    )
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows Zod validation errors on empty submit', async () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  it('calls onSubmit with valid values', async () => {
    const handleSubmit = vi.fn()
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={handleSubmit}
        submitLabel="Sign in"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'mypassword')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'mypassword',
      })
    })
  })

  it('displays API error when provided', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
        apiError="Invalid email or password"
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    )
  })

  it('disables submit button while isLoading', () => {
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={vi.fn()}
        submitLabel="Sign in"
        isLoading={true}
      />,
    )
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('does not call onSubmit when submit is clicked with invalid data', async () => {
    const handleSubmit = vi.fn()
    render(
      <AuthForm
        title="Sign in"
        fields={loginFields}
        schema={loginSchema}
        onSubmit={handleSubmit}
        submitLabel="Sign in"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled()
    })
  })
})

describe('AuthForm — register mode (password min length)', () => {
  it('shows password min-length error for short password', async () => {
    render(
      <AuthForm
        title="Register"
        fields={registerFields}
        schema={registerSchema}
        onSubmit={vi.fn()}
        submitLabel="Register"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'short')
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    await waitFor(() => {
      expect(
        screen.getByText('Password must be at least 8 characters'),
      ).toBeInTheDocument()
    })
  })

  it('calls onSubmit when password meets minimum length', async () => {
    const handleSubmit = vi.fn()
    render(
      <AuthForm
        title="Register"
        fields={registerFields}
        schema={registerSchema}
        onSubmit={handleSubmit}
        submitLabel="Register"
      />,
    )
    await userEvent.type(screen.getByLabelText('Email'), 'user@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'longpassword')
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'longpassword',
      })
    })
  })
})
