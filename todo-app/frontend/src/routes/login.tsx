import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { AuthForm } from '../components/AuthForm'
import { loginSchema } from '../schemas/auth.schema'
import { login } from '../services/auth.api'
import { useAuthStore } from '../stores/auth.store'
import type { LoginForm } from '../types/auth.types'

function LoginPage() {
  const router = useRouter()
  const setToken = useAuthStore((state) => state.setToken)

  const mutation = useMutation({
    mutationFn: (data: LoginForm) => login(data),
    onSuccess: (token) => {
      setToken(token)
      void router.navigate({ to: '/tasks' })
    },
  })

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthForm
        title="Sign in"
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
            autoComplete: 'current-password',
          },
        ]}
        schema={loginSchema}
        onSubmit={(values) => mutation.mutate(values)}
        submitLabel="Sign in"
        apiError={
          mutation.isError ? (mutation.error as Error).message : undefined
        }
        isLoading={mutation.isPending}
        footer={
          <p className="mt-4 text-center text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="text-blue-600 underline hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Register
            </Link>
          </p>
        }
      />
    </div>
  )
}

export const Route = createFileRoute('/login')({
  component: LoginPage,
})
