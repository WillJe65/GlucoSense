import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { AlertCircle, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/cn'

/* -------------------------------------------------------------------------- */
/* SelectField (Adapted from 21st.dev / Origin UI Radix Select)               */
/* Guaranteed single chevron, MediCare+ overlay shadow, 44px touch targets.   */
/* -------------------------------------------------------------------------- */
export interface SelectOption {
  value: number
  label: string
}

interface SelectFieldProps {
  id: string
  label: string
  required?: boolean
  value: number | null
  onChange: (value: number | null) => void
  options: SelectOption[]
  placeholder?: string
  helperText?: string
  error?: string
  headerExtra?: React.ReactNode
}

export function SelectField({
  id,
  label,
  required,
  value,
  onChange,
  options,
  placeholder = 'Pilih salah satu',
  helperText,
  error,
  headerExtra,
}: SelectFieldProps) {
  const helperId = `${id}-helper`
  const errorId = `${id}-error`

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

      <SelectPrimitive.Root
        value={value === null ? '' : String(value)}
        onValueChange={(raw) => onChange(raw === '' ? null : Number(raw))}
      >
        <SelectPrimitive.Trigger
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            'w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-surface border-[1.5px] border-border-strong text-[16px] text-ink flex items-center justify-between gap-3 text-left transition-colors duration-100 focus-clinical cursor-pointer',
            'data-[placeholder]:text-ink-muted hover:border-primary',
            error && 'error-halo',
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              className="w-[18px] h-[18px] text-ink-secondary shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-50 max-h-[300px] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-overlay)] animate-surface-in"
          >
            <SelectPrimitive.ScrollUpButton className="flex items-center justify-center h-7 bg-surface text-ink-secondary">
              <ChevronUp className="w-4 h-4" strokeWidth={1.6} />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport className="p-1.5">
              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={String(opt.value)}
                  className="relative flex items-center min-h-[40px] pl-9 pr-3 py-2 rounded-sm text-[15px] text-ink select-none cursor-pointer outline-none data-[highlighted]:bg-primary-container data-[highlighted]:text-primary-active data-[state=checked]:font-semibold"
                >
                  <span className="absolute left-2.5 flex items-center justify-center w-4 h-4 text-primary">
                    <SelectPrimitive.ItemIndicator>
                      <Check className="w-4 h-4" strokeWidth={2} />
                    </SelectPrimitive.ItemIndicator>
                  </span>
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex items-center justify-center h-7 bg-surface text-ink-secondary">
              <ChevronDown className="w-4 h-4" strokeWidth={1.6} />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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

/* -------------------------------------------------------------------------- */
/* NumericField (IBM Plex Mono value, explicit unit suffix, MediCare+ halo)   */
/* -------------------------------------------------------------------------- */
interface NumericFieldProps {
  id: string
  label: string
  required?: boolean
  value: string
  onChange: (raw: string) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  placeholder?: string
  helperText?: string
  error?: string
  headerExtra?: React.ReactNode
}

export function NumericField({
  id,
  label,
  required,
  value,
  onChange,
  min,
  max,
  step = 0.1,
  unit,
  placeholder,
  helperText,
  error,
  headerExtra,
}: NumericFieldProps) {
  const helperId = `${id}-helper`
  const errorId = `${id}-error`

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

      <div className="relative flex items-center">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            'w-full min-h-[44px] pl-3.5 py-2.5 rounded-md bg-surface border-[1.5px] border-border-strong num-mono text-[16px] text-ink placeholder:text-placeholder transition-colors duration-100 focus-clinical',
            unit ? 'pr-16' : 'pr-3.5',
            error && 'error-halo',
          )}
        />
        {unit && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 num-mono text-[13px] font-medium text-ink-secondary"
          >
            {unit}
          </span>
        )}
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
