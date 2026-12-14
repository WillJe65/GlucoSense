import * as React from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'
import type { PredictionMode } from '@/types/glucosense'

/* -------------------------------------------------------------------------- */
/* Quiet Clinical Model Status Badge (Unslop: refined status dot + crisp copy)*/
/* -------------------------------------------------------------------------- */
interface ModelStatusBadgeProps {
  mode: PredictionMode
  modelName?: string | null
  compact?: boolean
  variant?: 'quiet' | 'pill'
  className?: string
}

export function ModelStatusBadge({
  mode,
  modelName,
  compact = false,
  variant = 'quiet',
  className,
}: ModelStatusBadgeProps) {
  const isMock = mode === 'mock'
  const label = isMock
    ? compact
      ? 'DEMO / SIMULASI'
      : 'DEMO / DATA SIMULASI'
    : modelName
      ? `MODEL TERHUBUNG · ${modelName}`
      : 'MODEL TERHUBUNG'

  if (variant === 'quiet') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 text-[12px] font-medium num-mono text-ink-secondary',
          className,
        )}
      >
        <span
          className={cn(
            'w-2 h-2 rounded-full shrink-0',
            isMock ? 'bg-warning' : 'bg-success',
          )}
          aria-hidden="true"
        />
        <span className={cn(isMock ? 'text-warning-ink' : 'text-success-ink', 'font-semibold')}>
          {label}
        </span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[12px] font-semibold num-mono leading-[16px]',
        isMock
          ? 'bg-warning-bg/80 text-warning-ink border-warning-border'
          : 'bg-success-bg/80 text-success-ink border-success-border',
        className,
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full shrink-0',
          isMock ? 'bg-warning' : 'bg-success',
        )}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Non-Dismissible Medical / Academic Disclaimer Notice                       */
/* -------------------------------------------------------------------------- */
interface DisclaimerNoticeProps {
  variant?: 'warning' | 'info'
  title: string
  children: React.ReactNode
  className?: string
}

export function DisclaimerNotice({
  variant = 'warning',
  title,
  children,
  className,
}: DisclaimerNoticeProps) {
  const isWarning = variant === 'warning'

  return (
    <aside
      role="note"
      aria-label={title}
      className={cn(
        'flex items-start gap-3.5 rounded-md border px-4 py-3.5',
        isWarning
          ? 'bg-warning-bg/70 border-warning-border text-warning-ink'
          : 'bg-info-bg/70 border-info-border text-info-ink',
        className,
      )}
    >
      {isWarning ? (
        <AlertTriangle
          className="w-[18px] h-[18px] shrink-0 mt-0.5 text-warning"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      ) : (
        <Info
          className="w-[18px] h-[18px] shrink-0 mt-0.5 text-primary"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      )}
      <div className="flex flex-col gap-0.5 min-w-0">
        <p className="text-[14px] font-semibold leading-[20px]">{title}</p>
        <div className="text-[14px] leading-[22px] opacity-95">{children}</div>
      </div>
    </aside>
  )
}

/* -------------------------------------------------------------------------- */
/* Loading State                                                              */
/* -------------------------------------------------------------------------- */
interface LoadingStateProps {
  title?: string
  description?: string
  className?: string
}

export function LoadingState({
  title = 'Memproses estimasi model',
  description = 'Menghitung keluaran berdasarkan indikator kuesioner yang dikirim.',
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'bg-surface border border-border rounded-lg p-8 flex flex-col items-center justify-center text-center gap-3',
        className,
      )}
    >
      <Loader2
        className="w-6 h-6 text-primary animate-spin"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-1 max-w-md">
        <p className="font-headline text-[17px] font-semibold text-ink">{title}</p>
        <p className="text-[14px] text-ink-secondary">{description}</p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Empty State                                                                */
/* -------------------------------------------------------------------------- */
interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
  secondaryAction?: React.ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-lg p-8 sm:p-10 flex flex-col items-center text-center gap-4',
        className,
      )}
    >
      {icon && (
        <div className="w-10 h-10 rounded-md bg-primary-container text-primary flex items-center justify-center">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1.5 max-w-lg">
        <h2 className="font-headline text-[20px] font-semibold text-ink">{title}</h2>
        <p className="text-[15px] leading-[24px] text-ink-secondary">{description}</p>
      </div>
      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Error State                                                                */
/* -------------------------------------------------------------------------- */
interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  secondaryAction?: React.ReactNode
  className?: string
}

export function ErrorState({
  title = 'Gagal memproses permintaan',
  message,
  onRetry,
  secondaryAction,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'bg-error-bg border border-error-border rounded-md p-5 text-error-ink flex flex-col sm:flex-row sm:items-start justify-between gap-4',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="w-5 h-5 shrink-0 mt-0.5 text-error"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="flex flex-col gap-1">
          <p className="text-[15px] font-semibold leading-[22px]">{title}</p>
          <p className="text-[14px] leading-[22px]">{message}</p>
        </div>
      </div>

      {(onRetry || secondaryAction) && (
        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              <RefreshCw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Coba Lagi</span>
            </Button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  )
}
