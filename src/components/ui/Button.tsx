import * as React from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg'

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-100 ease-out focus-clinical select-none cursor-pointer active:translate-y-[0.5px]',
    'disabled:bg-border disabled:text-placeholder disabled:border-border disabled:cursor-not-allowed disabled:active:translate-y-0',
    variant === 'primary' &&
      'bg-primary text-white border border-transparent hover:bg-primary-hover active:bg-primary-active',
    variant === 'secondary' &&
      'bg-surface text-primary border-[1.5px] border-primary hover:bg-primary-container active:bg-primary-container-high',
    variant === 'ghost' &&
      'bg-transparent text-primary border border-transparent hover:bg-primary-container active:bg-primary-container-high',
    variant === 'destructive' &&
      'bg-error text-white border border-transparent hover:bg-[#B91C1C] active:bg-[#991B1B]',
    size === 'sm' && 'min-h-[36px] px-4 py-2 text-[13px] leading-[18px]',
    size === 'md' && 'min-h-[44px] px-6 py-2.5 text-[15px] leading-[20px]',
    size === 'lg' && 'min-h-[52px] px-8 py-3.5 text-[16px] leading-[22px]',
    className,
  )
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses({ variant, size, className })}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'
