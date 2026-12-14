import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ModelStatusBadge } from '@/components/ui/StatusFeedback'
import { useGlucoSense } from '@/context/GlucoSenseContext'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', match: (p: string) => p === '/' },
  { to: '/screening', label: 'Skrining', match: (p: string) => p.startsWith('/screening') },
  { to: '/result', label: 'Hasil', match: (p: string) => p === '/result' },
  { to: '/simulation', label: 'Simulasi', match: (p: string) => p === '/simulation' },
  { to: '/explainability', label: 'Penjelasan Model', match: (p: string) => p === '/explainability' },
  { to: '/about', label: 'Metodologi', match: (p: string) => p === '/about' },
]

/**
 * Custom minimal GlucoSense flat calibration mark (single solid Med Blue stroke).
 */
function GlucoSenseMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#0077B6" />
      <path
        d="M6.5 13H9.2L10.8 8.5L13.2 15.5L14.8 11.5H17.5"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { runtimeMode, baselinePrediction } = useGlucoSense()

  // 21st.dev Sliding Indicator Navigation state
  const navRef = useRef<HTMLElement | null>(null)
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([])
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  })

  const activeIndex = NAV_ITEMS.findIndex((item) => item.match(location.pathname))

  useLayoutEffect(() => {
    function measure() {
      const navEl = navRef.current
      const activeEl = activeIndex >= 0 ? linkRefs.current[activeIndex] : null
      if (!navEl || !activeEl) {
        setIndicator((prev) => ({ ...prev, ready: false }))
        return
      }
      const navRect = navEl.getBoundingClientRect()
      const elRect = activeEl.getBoundingClientRect()
      setIndicator({
        left: elRect.left - navRect.left,
        width: elRect.width,
        ready: true,
      })
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [activeIndex])

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white focus:font-semibold"
      >
        Langsung ke konten utama
      </a>

      {/* Quiet Clinical Top Navigation with 21st.dev Sliding Active Pill */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-border/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[64px] flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-md py-1 pr-2 focus-clinical shrink-0"
          >
            <GlucoSenseMark />
            <span className="font-headline text-[18px] font-bold leading-none text-ink tracking-[-0.015em]">
              GlucoSense
            </span>
          </Link>

          {/* Desktop Navigation with Smooth Sliding Pill */}
          <nav
            ref={navRef}
            aria-label="Navigasi utama"
            className="relative hidden lg:flex items-center h-[44px] gap-0.5"
          >
            {indicator.ready && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-md bg-primary-container transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translate3d(${indicator.left}px, 0, 0)`,
                  width: `${indicator.width}px`,
                }}
              />
            )}

            {NAV_ITEMS.map((item, idx) => {
              const isActive = idx === activeIndex
              return (
                <Link
                  key={item.to}
                  ref={(el) => {
                    linkRefs.current[idx] = el
                  }}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative z-10 inline-flex items-center min-h-[44px] px-3.5 rounded-md text-[14px] font-medium transition-colors duration-100 focus-clinical whitespace-nowrap',
                    isActive
                      ? 'text-primary-active font-semibold'
                      : 'text-ink-secondary hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Single Authoritative Runtime Indicator + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center pl-3 border-l border-border">
              <ModelStatusBadge
                mode={runtimeMode}
                modelName={baselinePrediction?.model_name}
                variant="quiet"
                compact
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded-md border border-border bg-surface text-ink hover:bg-surface-low transition-colors duration-100 focus-clinical cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-border bg-surface px-4 py-3 animate-surface-in"
          >
            <div className="sm:hidden pb-3 mb-2 border-b border-border">
              <ModelStatusBadge
                mode={runtimeMode}
                modelName={baselinePrediction?.model_name}
                variant="quiet"
              />
            </div>
            <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center min-h-[44px] px-3.5 rounded-md text-[15px] font-medium transition-colors duration-100 focus-clinical',
                      isActive
                        ? 'bg-primary-container text-primary-active font-semibold'
                        : 'text-ink-secondary hover:bg-surface-low hover:text-ink',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-surface border-t border-border mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="font-headline text-[15px] font-semibold text-ink">
                GlucoSense
              </span>
              <span className="text-border-strong" aria-hidden="true">
                ·
              </span>
              <span className="num-mono text-[12px] text-ink-muted">
                CDC BRFSS 2015
              </span>
            </div>
            <p className="text-[13px] leading-[20px] text-ink-secondary">
              Prototipe akademik berbasis supervised machine learning. Bukan alat diagnosis
              medis, bukan skrining klinis tervalidasi, dan tidak menggantikan pemeriksaan dokter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/screening"
              className="min-h-[44px] inline-flex items-center text-[13px] font-medium text-ink-secondary hover:text-primary transition-colors duration-100 focus-clinical rounded-sm"
            >
              Kuesioner
            </Link>
            <Link
              to="/explainability"
              className="min-h-[44px] inline-flex items-center text-[13px] font-medium text-ink-secondary hover:text-primary transition-colors duration-100 focus-clinical rounded-sm"
            >
              Penjelasan Model
            </Link>
            <Link
              to="/about"
              className="min-h-[44px] inline-flex items-center text-[13px] font-medium text-ink-secondary hover:text-primary transition-colors duration-100 focus-clinical rounded-sm"
            >
              Metodologi &amp; Batasan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
