interface InputProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  autoComplete?: string
}

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  disabled,
  autoComplete,
}: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-describedby={error !== undefined ? `${id}-error` : undefined}
        aria-invalid={error !== undefined}
        className={[
          'rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
          error !== undefined ? 'border-red-500' : 'border-gray-300',
          disabled === true ? 'cursor-not-allowed bg-gray-100' : 'bg-white',
        ].join(' ')}
      />
      {error !== undefined && (
        <span id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
    </div>
  )
}
