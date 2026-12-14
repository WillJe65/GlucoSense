import * as React from 'react'
import { cn } from '@/lib/cn'

export interface SegmentedOption<T extends string | number> {
  value: T
  label: string
  description?: string
}

interface SegmentedControlProps<T extends string | number> {
  name: string
  legend: string
  required?: boolean
  helperText?: string
  error?: string
  value: T | null
  onChange: (value: T) => void
  options: SegmentedOption<T>[]
  columns?: 2 | 3
  headerExtra?: React.ReactNode
}

/**
 * Adapted from 21st.dev Segmented Control & Origin UI Radio Card Group.
 * Accessible radiogroup with MediCare+ 20px radio indicators and 44px+ touch targets.
 */
export function SegmentedControl<T extends string | number>({
  name,
  legend,
  required,
  helperText,
  error,
  value,
  onChange,
  options,
  columns = 2,
  headerExtra,
}: SegmentedControlProps<T>) {
  const errorId = `${name}-error`
  const helperId = `${name}-helper`

  return (
    <fieldset
      className="flex flex-col gap-2"
      aria-describedby={error ? errorId : helperText ? helperId : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <legend className="text-[14px] font-semibold text-ink leading-[20px]">
          {legend}
          {required && (
            <span className="text-error ml-1" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        {headerExtra}
      </div>

      <div
        role="radiogroup"
        className={cn(
          'grid gap-2.5',
          columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3',
        )}
      >
        {options.map((opt) => {
          const checked = value === opt.value
          const inputId = `${name}-${String(opt.value)}`
          return (
            <label
              key={String(opt.value)}
              htmlFor={inputId}
              className={cn(
                'relative flex items-start gap-3 min-h-[48px] px-4 py-3 rounded-md border-[1.5px] cursor-pointer transition-colors duration-100 select-none',
                checked
                  ? 'bg-primary-container border-primary text-ink'
                  : 'bg-surface border-border-strong text-ink hover:border-primary hover:bg-primary-container/50',
                error && !checked && 'border-error/60',
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={String(opt.value)}
                checked={checked}
                onChange={() => onChange(opt.value)}
                className="sr-only peer"
              />
              {/* MediCare+ 20px clinical radio indicator */}
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors duration-100',
                  'peer-focus-visible:shadow-[0_0_0_2px_#FAFCFF,0_0_0_4px_#0077B6]',
                  checked ? 'border-primary bg-surface' : 'border-border-strong bg-surface',
                )}
              >
                <span
                  className={cn(
                    'w-2.5 h-2.5 rounded-full bg-primary transition-transform duration-100',
                    checked ? 'scale-100' : 'scale-0',
                  )}
                />
              </span>

              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-semibold leading-[22px] text-ink">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="text-[13px] leading-[18px] text-ink-secondary">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      {helperText && !error && (
        <p id={helperId} className="text-[13px] leading-[19px] text-ink-secondary">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-[13px] leading-[19px] font-medium text-error flex items-center gap-1.5"
        >
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  )
}
