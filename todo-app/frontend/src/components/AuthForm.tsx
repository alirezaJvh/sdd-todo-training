import { useState } from 'react'
import type { ZodSchema } from 'zod'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'
import { Input } from './ui/Input'

interface FieldConfig {
  id: string
  label: string
  type?: string
  autoComplete?: string
}

interface AuthFormProps<T extends Record<string, string>> {
  title: string
  fields: FieldConfig[]
  schema: ZodSchema<T>
  onSubmit: (values: T) => void
  submitLabel: string
  apiError?: string
  isLoading?: boolean
  footer?: React.ReactNode
}

export function AuthForm<T extends Record<string, string>>({
  title,
  fields,
  schema,
  onSubmit,
  submitLabel,
  apiError,
  isLoading,
  footer,
}: AuthFormProps<T>) {
  const initialValues = Object.fromEntries(fields.map((f) => [f.id, ''])) as T
  const [values, setValues] = useState<T>(initialValues)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, string>>
  >({})

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = schema.safeParse(values)
    if (!result.success) {
      const errors: Partial<Record<string, string>> = {}
      result.error.issues.forEach((issue) => {
        const key = issue.path[0]
        if (typeof key === 'string') errors[key] = issue.message
      })
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    onSubmit(result.data)
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">{title}</h1>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {fields.map((field) => (
          <Input
            key={field.id}
            id={field.id}
            label={field.label}
            type={field.type}
            autoComplete={field.autoComplete}
            value={values[field.id] ?? ''}
            onChange={(val) =>
              setValues((prev) => ({ ...prev, [field.id]: val }))
            }
            error={fieldErrors[field.id]}
            disabled={isLoading}
          />
        ))}
        {apiError !== undefined && <ErrorMessage message={apiError} />}
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </form>
      {footer}
    </div>
  )
}
