import * as TabsPrimitive from '@radix-ui/react-tabs'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { HelpCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

/* -------------------------------------------------------------------------- */
/* Clinical Tabs (Adapted from 21st.dev / Origin UI Tabs)                     */
/* -------------------------------------------------------------------------- */
export const ClinicalTabs = TabsPrimitive.Root

export function ClinicalTabsList({
  className,
  ...props
}: TabsPrimitive.TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        'inline-flex flex-wrap items-center gap-1 border-b border-border w-full',
        className,
      )}
      {...props}
    />
  )
}

export function ClinicalTabsTrigger({
  className,
  ...props
}: TabsPrimitive.TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'relative inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-[14px] font-semibold text-ink-secondary transition-colors duration-100 cursor-pointer focus-clinical rounded-t-md',
        'hover:text-ink hover:bg-primary-container/50',
        'data-[state=active]:text-primary data-[state=active]:after:content-[""] data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:bottom-[-1px] data-[state=active]:after:h-[2px] data-[state=active]:after:bg-primary',
        className,
      )}
      {...props}
    />
  )
}

export function ClinicalTabsContent({
  className,
  ...props
}: TabsPrimitive.TabsContentProps) {
  return (
    <TabsPrimitive.Content
      className={cn('pt-6 focus-clinical', className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* MediCare+ Info Tooltip (Radix Tooltip with exact design.md specs)          */
/* -------------------------------------------------------------------------- */
interface InfoTooltipProps {
  label: string
  content: string
}

export function InfoTooltip({ label, content }: InfoTooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={300}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <button
            type="button"
            aria-label={label}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-ink-muted hover:text-primary hover:bg-primary-container transition-colors duration-100 focus-clinical cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={6}
            className="z-50 max-w-[280px] rounded-md bg-ink px-3.5 py-2 text-[13px] font-medium leading-[18px] text-white shadow-[var(--shadow-tooltip)] animate-surface-in"
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-ink" width={12} height={6} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
