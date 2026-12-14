import * as React from 'react'
import { Minus, Plus, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

interface NumberStepperFieldProps {
  id: string
  label: string
  required?: boolean
  value: string
  onChange: (raw: string) => void
  min: number
  max: number
  step?: number
  unit?: string
  placeholder?: string
  helperText?: string
  error?: string
  headerExtra?: React.ReactNode
}

/**
 * Adapted from 21st.dev Number Stepper (decrease/increase tactile controls
 * flanking a central IBM Plex Mono numeric input with 44px touch targets).
 */
export function NumberStepperField({
  id,
  label,
  required,
  value,
  onChange,
  min,
  max,
  step = 0.5,
  unit,
  placeholder,
  helperText,
  error,
  headerExtra,
}: NumberStepperFieldProps) {
  const helperId = `${id}-helper`
  const errorId = `${id}-error`

  const numericValue = Number(value)
  const isValidNumber = value.trim() !== '' && Number.isFinite(numericValue)

  function adjust(delta: number) {
    const base = isValidNumber ? numericValue : 24.0
    const next = Math.max(min, Math.min(max, Number((base + delta).toFixed(1))))
    onChange(next.toFixed(1))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[14px] font-semibold text-ink">
          {label}
          {required && (
            <span className="text-error ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {headerExtra}
      </div>

      <div
        className={cn(
          'flex items-stretch rounded-md bg-surface border-[1.5px] border-border-strong overflow-hidden transition-colors duration-100 focus-within:border-primary focus-within:shadow-[0_0_0_2px_#FAFCFF,0_0_0_4px_#0077B6]',
          error && 'error-halo',
        )}
      >
        <button
          type="button"
          onClick={() => adjust(-step)}
          disabled={isValidNumber && numericValue <= min}
          aria-label={`Kurangi ${label} sebesar ${step}`}
          className="w-[44px] min-h-[44px] shrink-0 flex items-center justify-center border-r border-border bg-surface-low text-ink-secondary hover:bg-primary-container hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:bg-primary-container"
        >
          <Minus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="relative flex-1 flex items-center">
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={0.1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              'w-full min-h-[44px] bg-transparent pl-3.5 py-2.5 num-mono text-[16px] font-medium text-ink placeholder:text-placeholder focus:outline-none',
              unit ? 'pr-16' : 'pr-3.5',
            )}
          />
          {unit && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 num-mono text-[13px] text-ink-muted"
            >
              {unit}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => adjust(step)}
          disabled={isValidNumber && numericValue >= max}
          aria-label={`Tambah ${label} sebesar ${step}`}
          className="w-[44px] min-h-[44px] shrink-0 flex items-center justify-center border-l border-border bg-surface-low text-ink-secondary hover:bg-primary-container hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:bg-primary-container"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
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
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
