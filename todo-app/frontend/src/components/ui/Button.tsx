import { Button as HeadlessButton } from '@headlessui/react'

interface ButtonProps {
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  isLoading?: boolean
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary'
}

export function Button({
  type = 'button',
  disabled,
  isLoading,
  children,
  onClick,
  variant = 'primary',
}: ButtonProps) {
  const isDisabled = (disabled ?? false) || (isLoading ?? false)
  return (
    <HeadlessButton
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={[
        'rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        variant === 'primary'
          ? 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300'
          : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50',
        isDisabled ? 'cursor-not-allowed' : '',
      ].join(' ')}
    >
      {isLoading === true ? 'Loading…' : children}
    </HeadlessButton>
  )
}
