import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface StepItem {
  id: number
  label: string
  shortLabel: string
}

interface StepperProps {
  steps: StepItem[]
  currentStep: number
  completedSteps: number[]
  onStepSelect?: (stepId: number) => void
}

/**
 * Adapted from 21st.dev / Origin UI Horizontal Stepper
 * Styled strictly with MediCare+ tokens & 44px touch targets.
 */
export function Stepper({
  steps,
  currentStep,
  completedSteps,
  onStepSelect,
}: StepperProps) {
  const progressPct = Math.round((currentStep / steps.length) * 100)

  return (
    <div
      className="bg-surface border border-border rounded-md p-4 sm:p-5 shadow-[var(--shadow-subtle)]"
      aria-label="Progres kuesioner"
    >
      {/* Mobile & compact header */}
      <div className="flex items-center justify-between gap-4 mb-3 sm:mb-4">
        <span className="text-[14px] font-semibold text-ink">
          {steps.find((s) => s.id === currentStep)?.label}
        </span>
        <span className="num-mono text-[13px] font-medium text-primary shrink-0">
          Langkah {currentStep} / {steps.length}
        </span>
      </div>

      {/* Continuous calibration track */}
      <div
        className="w-full h-1.5 rounded-full bg-primary-container-high overflow-hidden mb-4"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progres pengisian ${progressPct}%`}
      >
        <div
          className="h-full bg-primary rounded-full transition-transform duration-200 ease-[var(--ease-clinical)] origin-left"
          style={{ transform: `scaleX(${currentStep / steps.length})` }}
        />
      </div>

      {/* Desktop connected step nodes */}
      <ol className="hidden sm:grid grid-cols-5 gap-2">
        {steps.map((step) => {
          const isActive = step.id === currentStep
          const isCompleted = completedSteps.includes(step.id) && !isActive
          const isClickable =
            Boolean(onStepSelect) && (isCompleted || step.id < currentStep)

          return (
            <li key={step.id} className="flex">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepSelect?.(step.id)}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'w-full min-h-[44px] px-2.5 py-2 rounded-md border text-left flex items-center gap-2 transition-colors duration-100 focus-clinical',
                  isActive &&
                    'bg-primary-container border-primary text-primary-active',
                  isCompleted &&
                    'bg-surface border-border text-ink hover:bg-primary-container hover:border-border-strong cursor-pointer',
                  !isActive &&
                    !isCompleted &&
                    'bg-surface-low border-border text-ink-muted cursor-default',
                )}
              >
                <span
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[12px] font-semibold num-mono',
                    isActive && 'bg-primary text-white',
                    isCompleted && 'bg-success text-white',
                    !isActive && !isCompleted && 'bg-border text-ink-secondary',
                  )}
                  aria-hidden="true"
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : step.id}
                </span>
                <span className="text-[13px] font-semibold leading-tight truncate">
                  {step.shortLabel}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
