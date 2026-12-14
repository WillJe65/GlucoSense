import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { buttonClasses } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/StatusFeedback'
import { GlucoSenseProvider } from '@/context/GlucoSenseContext'
import { AboutPage } from '@/pages/AboutPage'
import { ExplainabilityPage } from '@/pages/ExplainabilityPage'
import { HomePage } from '@/pages/HomePage'
import { ResultPage } from '@/pages/ResultPage'
import { ReviewPage } from '@/pages/ReviewPage'
import { ScreeningPage } from '@/pages/ScreeningPage'
import { SimulationPage } from '@/pages/SimulationPage'

function NotFoundPage() {
  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-surface-in">
      <EmptyState
        icon={<FileQuestion className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />}
        title="Halaman tidak ditemukan"
        description="Rute yang Anda tuju tidak tersedia di dashboard GlucoSense. Kembali ke beranda atau mulai kuesioner skrining."
        action={
          <Link to="/" className={buttonClasses({ variant: 'primary' })}>
            Kembali ke Beranda
          </Link>
        }
        secondaryAction={
          <Link to="/screening" className={buttonClasses({ variant: 'secondary' })}>
            Mulai Skrining
          </Link>
        }
      />
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <GlucoSenseProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/screening" element={<ScreeningPage />} />
            <Route path="/screening/review" element={<ReviewPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/simulation" element={<SimulationPage />} />
            <Route path="/explainability" element={<ExplainabilityPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </GlucoSenseProvider>
    </BrowserRouter>
  )
}

export default App
