import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { AuthForm } from '../components/AuthForm'
import { registerSchema } from '../schemas/auth.schema'
import { register } from '../services/auth.api'
import { useAuthStore } from '../stores/auth.store'
import type { RegisterForm } from '../types/auth.types'

function RegisterPage() {
  const router = useRouter()
  const setToken = useAuthStore((state) => state.setToken)

  const mutation = useMutation({
    mutationFn: (data: RegisterForm) => register(data),
    onSuccess: (token) => {
      setToken(token)
      void router.navigate({ to: '/tasks' })
    },
  })

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthForm
        title="Create account"
        fields={[
          {
            id: 'email',
            label: 'Email',
            type: 'email',
            autoComplete: 'email',
          },
          {
            id: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'new-password',
          },
        ]}
        schema={registerSchema}
        onSubmit={(values) => mutation.mutate(values)}
        submitLabel="Create account"
        apiError={
          mutation.isError ? (mutation.error as Error).message : undefined
        }
        isLoading={mutation.isPending}
        footer={
          <p className="mt-4 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-blue-600 underline hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Sign in
            </Link>
          </p>
        }
      />
    </div>
  )
}

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})
