import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/lib/cn'

interface SliderWithTicksProps {
  id: string
  label: string
  value: number
  baselineValue?: number
  min: number
  max: number
  step?: number
  unit?: string
  ticks: number[]
  onChange: (value: number) => void
  helperText?: string
}

/**
 * Adapted from 21st.dev / Origin UI Slider with Tick Marks (Radix UI Slider).
 * Adds a baseline calibration marker so What-If users see exact deviation from their baseline.
 */
export function SliderWithTicks({
  id,
  label,
  value,
  baselineValue,
  min,
  max,
  step = 0.5,
  unit = '',
  ticks,
  onChange,
  helperText,
}: SliderWithTicksProps) {
  const baselinePct =
    baselineValue !== undefined
      ? Math.max(0, Math.min(100, ((baselineValue - min) / (max - min)) * 100))
      : null

  const delta = baselineValue !== undefined ? value - baselineValue : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-semibold text-ink">
          {label}
        </label>
        <div className="flex items-baseline gap-2">
          <span className="num-mono text-[20px] font-semibold text-primary">
            {value.toFixed(1)}
            {unit && (
              <span className="text-[13px] font-normal text-ink-secondary ml-1">
                {unit}
              </span>
            )}
          </span>
          {delta !== null && Math.abs(delta) >= 0.05 && (
            <span
              className={cn(
                'num-mono text-[12px] font-medium px-2 py-0.5 rounded-sm border',
                delta < 0
                  ? 'bg-success-bg text-success-ink border-success-border'
                  : 'bg-primary-container text-primary-active border-tertiary',
              )}
            >
              {delta > 0 ? '+' : ''}
              {delta.toFixed(1)} vs baseline
            </span>
          )}
        </div>
      </div>

      <div className="relative pt-3 pb-1">
        {/* Baseline calibration reference tick */}
        {baselinePct !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 flex flex-col items-center z-10"
            style={{ left: `${baselinePct}%` }}
            aria-hidden="true"
          >
            <span className="num-mono text-[10px] font-semibold text-ink-secondary bg-surface-low border border-border px-1 rounded-sm leading-tight">
              awal {baselineValue?.toFixed(1)}
            </span>
            <span className="w-[1.5px] h-2 bg-ink-muted" />
          </div>
        )}

        <SliderPrimitive.Root
          id={id}
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={([next]) => {
            if (typeof next === 'number') onChange(next)
          }}
          aria-label={label}
          className="relative flex w-full touch-none select-none items-center h-9"
        >
          <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-primary-container-high border border-border">
            <SliderPrimitive.Range className="absolute h-full bg-primary" />
          </SliderPrimitive.Track>
          <SliderPrimitive.Thumb className="block h-6 w-6 rounded-full border-2 border-primary bg-surface shadow-[var(--shadow-subtle)] transition-colors duration-100 hover:bg-primary-container focus-clinical cursor-grab active:cursor-grabbing" />
        </SliderPrimitive.Root>

        {/* Numeric tick marks */}
        <div
          className="flex justify-between items-center mt-1 px-0.5"
          aria-hidden="true"
        >
          {ticks.map((tick) => (
            <div key={tick} className="flex flex-col items-center gap-1">
              <span className="w-[1px] h-1.5 bg-border-strong" />
              <span className="num-mono text-[11px] text-ink-muted">{tick}</span>
            </div>
          ))}
        </div>
      </div>

      {helperText && (
        <p className="text-[13px] leading-[19px] text-ink-secondary">{helperText}</p>
      )}
    </div>
  )
}
