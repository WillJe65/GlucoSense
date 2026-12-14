import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'
import type {
  GlobalFeatureImportanceItem,
  LocalContributionItem,
} from '@/types/glucosense'

/* -------------------------------------------------------------------------- */
/* 1. Calibrated Probability Scale (SVG Precision Instrument, zero overlap)   */
/* -------------------------------------------------------------------------- */
interface ProbabilityScaleProps {
  probLabel1Pct: number
  probLabel0Pct: number
  thresholdPct?: number | null
  baselinePct?: number | null
  ariaLabel: string
}

export function ProbabilityScale({
  probLabel1Pct,
  probLabel0Pct,
  thresholdPct = null,
  baselinePct = null,
  ariaLabel,
}: ProbabilityScaleProps) {
  const clamped = Math.max(0, Math.min(100, probLabel1Pct))
  const ticks = [0, 25, 50, 75, 100]

  return (
    <div className="flex flex-col gap-2" role="img" aria-label={ariaLabel}>
      {/* Upper annotation rail (reserved height so labels never collide with track) */}
      <div className="relative h-6 w-full">
        {thresholdPct !== null && (
          <div
            className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center"
            style={{ left: `${Math.max(8, Math.min(92, thresholdPct))}%` }}
          >
            <span className="num-mono text-[11px] font-medium text-ink-secondary whitespace-nowrap">
              ambang {thresholdPct.toFixed(0)}%
            </span>
          </div>
        )}
        {baselinePct !== null && Math.abs(baselinePct - (thresholdPct ?? -100)) > 12 && (
          <div
            className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center"
            style={{ left: `${Math.max(8, Math.min(92, baselinePct))}%` }}
          >
            <span className="num-mono text-[11px] font-medium text-ink-muted whitespace-nowrap">
              awal {baselinePct.toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {/* Full-width Responsive Precision Linear Scale */}
      <div className="relative w-full h-7 flex items-center" aria-hidden="true">
        {/* Calibrated Track */}
        <div className="relative w-full h-2.5 rounded-full bg-primary-container-high overflow-hidden">
          {/* Active probability fill */}
          <div
            className="h-full bg-primary rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${Math.max(1.5, clamped)}%` }}
          />
          {/* Crisp quartile hairline dividers */}
          {ticks.slice(1, -1).map((t) => (
            <span
              key={t}
              className="absolute inset-y-0 w-[1.5px] bg-white/80"
              style={{ left: `${t}%` }}
            />
          ))}
        </div>

        {/* Baseline marker dashed pin */}
        {baselinePct !== null && (
          <span
            className="absolute top-1 bottom-1 w-0 border-l-2 border-dashed border-ink-muted -translate-x-1/2"
            style={{ left: `${Math.max(0, Math.min(100, baselinePct))}%` }}
          />
        )}

        {/* Threshold marker needle + diamond */}
        {thresholdPct !== null && (
          <div
            className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center"
            style={{ left: `${Math.max(0, Math.min(100, thresholdPct))}%` }}
          >
            <span className="w-2 h-2 rotate-45 bg-ink -mt-0.5 shrink-0" />
            <span className="w-[1.5px] flex-1 bg-ink" />
          </div>
        )}
      </div>

      {/* Bottom calibrated ticks + class split */}
      <div className="flex items-center justify-between num-mono text-[11px] text-ink-muted">
        <span>0%</span>
        <span className="text-ink-secondary">
          Label 0: {probLabel0Pct.toFixed(1)}% · Label 1: {probLabel1Pct.toFixed(1)}%
        </span>
        <span>100%</span>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. Interactive Global Feature Importance Chart (Calibrated Precision Bars) */
/* -------------------------------------------------------------------------- */
interface GlobalImportanceChartProps {
  items: GlobalFeatureImportanceItem[]
}

export function GlobalImportanceChart({ items }: GlobalImportanceChartProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const maxVal = Math.max(...items.map((i) => i.importance), 0.001)
  const decimals = maxVal < 0.2 ? 4 : 2
  const axisStep = maxVal / 4
  const gridTicks = [0, axisStep, axisStep * 2, axisStep * 3, maxVal]

  const activeItem = items.find((i) => i.feature === hoveredKey) ?? items[0]

  return (
    <div className="flex flex-col gap-5">
      {/* Interactive readout bar (quiet, informative) */}
      {activeItem && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-surface-low border border-border text-[13px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="num-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-sm bg-primary-container text-primary-active">
              #{activeItem.rank}
            </span>
            <span className="font-semibold text-ink truncate">
              {activeItem.label_id}
            </span>
            <span className="num-mono text-[12px] text-ink-muted hidden sm:inline">
              {activeItem.feature}
            </span>
          </div>
          <span className="num-mono text-[13px] font-semibold text-primary shrink-0">
            ΔROC-AUC {activeItem.importance.toFixed(decimals)}
            {activeItem.std !== undefined ? ` ±${activeItem.std.toFixed(decimals)}` : ''}
          </span>
        </div>
      )}

      {/* Plot area with vertical gridlines */}
      <div className="relative" role="list" aria-label="Grafik Global Feature Importance">
        {/* Subtle vertical gridlines behind plot column on sm+ */}
        <div className="flex flex-col gap-2">
          {items.map((item, idx) => {
            const pct = Math.max(3, (item.importance / maxVal) * 100)
            const isHovered = hoveredKey === item.feature
            const isDimmed = hoveredKey !== null && !isHovered
            const isLead = idx === 0

            return (
              <div
                key={item.feature}
                role="listitem"
                onMouseEnter={() => setHoveredKey(item.feature)}
                onMouseLeave={() => setHoveredKey(null)}
                className={cn(
                  'grid grid-cols-1 sm:grid-cols-12 items-center gap-1.5 sm:gap-4 py-2 px-2.5 -mx-2.5 rounded-md transition-colors duration-100 cursor-default',
                  isHovered && 'bg-primary-container/50',
                  isDimmed && 'opacity-55',
                )}
              >
                {/* Label column */}
                <div className="sm:col-span-5 flex items-baseline justify-between sm:justify-start gap-2 min-w-0">
                  <span className="flex items-baseline gap-2 min-w-0">
                    <span className="num-mono text-[12px] text-ink-muted w-4 shrink-0">
                      {item.rank}
                    </span>
                    <span className="text-[14px] font-medium text-ink truncate">
                      {item.label_id}
                    </span>
                  </span>
                  <span className="num-mono text-[13px] font-semibold text-ink sm:hidden">
                    {item.importance.toFixed(decimals)}
                  </span>
                </div>

                {/* Calibrated bar track */}
                <div className="sm:col-span-5 relative h-5 flex items-center">
                  <div className="w-full h-2.5 rounded-[3px] bg-surface-low relative overflow-hidden">
                    {/* Faint quartile grid marks */}
                    <div
                      className="absolute inset-y-0 left-1/4 w-[1px] bg-border/80"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute inset-y-0 left-2/4 w-[1px] bg-border/80"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute inset-y-0 left-3/4 w-[1px] bg-border/80"
                      aria-hidden="true"
                    />
                    <div
                      className={cn(
                        'h-full rounded-[3px] transition-colors duration-100',
                        isLead || isHovered ? 'bg-primary' : 'bg-secondary',
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Right-aligned tabular value */}
                <div className="hidden sm:flex sm:col-span-2 justify-end">
                  <span
                    className={cn(
                      'num-mono text-[13px] font-semibold',
                      isLead || isHovered ? 'text-primary' : 'text-ink-secondary',
                    )}
                  >
                    {item.importance.toFixed(decimals)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom numeric axis */}
        <div className="hidden sm:grid grid-cols-12 gap-4 pt-3 mt-2 border-t border-border">
          <div className="col-span-5 text-[11px] text-ink-muted">
            Indikator (urut dari kontribusi tertinggi)
          </div>
          <div className="col-span-5 flex items-center justify-between num-mono text-[11px] text-ink-muted">
            {gridTicks.map((t, i) => (
              <span key={i}>{t.toFixed(decimals === 4 ? 3 : 2)}</span>
            ))}
          </div>
          <div className="col-span-2 text-right num-mono text-[11px] text-ink-muted">
            Skor
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive Diverging Tornado Chart (Local Feature Contributions)       */
/* -------------------------------------------------------------------------- */
interface LocalDivergingChartProps {
  items: LocalContributionItem[]
  baseValue: number | null
}

export function LocalDivergingChart({
  items,
  baseValue,
}: LocalDivergingChartProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const maxAbs = Math.max(...items.map((i) => Math.abs(i.contribution)), 0.05)

  return (
    <div className="flex flex-col gap-4">
      {/* Direction legend & base value */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border text-[12px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-primary" aria-hidden="true" />
            <span>Arah Label 1 (+)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-success" aria-hidden="true" />
            <span>Arah Label 0 (−)</span>
          </span>
        </div>
        {baseValue !== null && (
          <span className="num-mono text-ink-secondary">
            dasar rata-rata: {(baseValue * 100).toFixed(1)}%
          </span>
        )}
      </div>

      {/* Diverging Tornado Rows */}
      <div className="flex flex-col divide-y divide-border/70" role="list" aria-label="Grafik kontribusi lokal fitur">
        {items.map((item) => {
          const widthPct = Math.min(100, (Math.abs(item.contribution) / maxAbs) * 100)
          const isPos = item.direction === 'toward_label_1'
          const isNeg = item.direction === 'toward_label_0'
          const isHovered = hoveredKey === item.feature
          const isDimmed = hoveredKey !== null && !isHovered

          return (
            <div
              key={item.feature}
              role="listitem"
              onMouseEnter={() => setHoveredKey(item.feature)}
              onMouseLeave={() => setHoveredKey(null)}
              className={cn(
                'py-3 px-2 -mx-2 rounded-md transition-opacity duration-100 flex flex-col gap-2',
                isHovered && 'bg-surface-low',
                isDimmed && 'opacity-55',
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                  <span className="text-[14px] font-semibold text-ink">
                    {item.label_id}
                  </span>
                  <span className="num-mono text-[12px] text-ink-secondary">
                    {item.formatted_value}
                  </span>
                </div>

                <span
                  className={cn(
                    'inline-flex items-center gap-1 num-mono text-[13px] font-semibold shrink-0',
                    isPos && 'text-primary',
                    isNeg && 'text-success-ink',
                    !isPos && !isNeg && 'text-ink-muted',
                  )}
                >
                  {isPos ? (
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  ) : isNeg ? (
                    <ArrowDownLeft className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>
                    {item.contribution > 0 ? '+' : ''}
                    {item.contribution.toFixed(3)}
                  </span>
                </span>
              </div>

              {/* Bidirectional SVG-style calibrated track */}
              <div className="grid grid-cols-2 items-center h-2.5 bg-surface-low rounded-[3px] overflow-hidden relative">
                {/* Left half (toward Label 0) */}
                <div className="flex justify-end h-full border-r-[1.5px] border-ink-secondary/60 pr-[1px]">
                  {isNeg && (
                    <div
                      className="h-full bg-success rounded-l-[2px]"
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  )}
                </div>
                {/* Right half (toward Label 1) */}
                <div className="flex justify-start h-full pl-[1px]">
                  {isPos && (
                    <div
                      className="h-full bg-primary rounded-r-[2px]"
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Zero-centered axis ticks */}
      <div className="grid grid-cols-3 num-mono text-[11px] text-ink-muted pt-1">
        <span>−{maxAbs.toFixed(2)}</span>
        <span className="text-center">0.00</span>
        <span className="text-right">+{maxAbs.toFixed(2)}</span>
      </div>
    </div>
  )
}
