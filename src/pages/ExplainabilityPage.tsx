import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, BookOpen, FlaskConical } from 'lucide-react'
import {
  GlobalImportanceChart,
  LocalDivergingChart,
} from '@/components/charts/ClinicalCharts'
import { Button, buttonClasses } from '@/components/ui/Button'
import {
  ClinicalTabs,
  ClinicalTabsContent,
  ClinicalTabsList,
  ClinicalTabsTrigger,
  InfoTooltip,
} from '@/components/ui/ClinicalTabs'
import {
  DisclaimerNotice,
  EmptyState,
  ErrorState,
  LoadingState,
  ModelStatusBadge,
} from '@/components/ui/StatusFeedback'
import { useGlucoSense } from '@/context/GlucoSenseContext'
import { explanationService } from '@/services/predictionService'
import type {
  GlobalExplanationResponse,
  LocalExplanationResponse,
} from '@/types/glucosense'

export function ExplainabilityPage() {
  const { runtimeMode, baselineFeatures, baselinePrediction, loadSampleSession } =
    useGlucoSense()

  const [globalData, setGlobalData] = useState<GlobalExplanationResponse | null>(null)
  const [globalLoading, setGlobalLoading] = useState(true)
  const [globalError, setGlobalError] = useState<string | null>(null)

  const [localData, setLocalData] = useState<LocalExplanationResponse | null>(null)
  const [localLoading, setLocalLoading] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const fetchGlobal = useCallback(async () => {
    setGlobalLoading(true)
    setGlobalError(null)
    try {
      const res = await explanationService.getGlobalExplanation()
      setGlobalData(res)
    } catch (err) {
      setGlobalError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Global Feature Importance.',
      )
    } finally {
      setGlobalLoading(false)
    }
  }, [])

  const fetchLocal = useCallback(async () => {
    if (!baselineFeatures) {
      setLocalData(null)
      setLocalError(null)
      return
    }
    setLocalLoading(true)
    setLocalError(null)
    try {
      const res = await explanationService.getLocalExplanation(baselineFeatures)
      setLocalData(res)
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat penjelasan kontribusi fitur lokal.',
      )
    } finally {
      setLocalLoading(false)
    }
  }, [baselineFeatures])

  useEffect(() => {
    fetchGlobal()
  }, [fetchGlobal])

  useEffect(() => {
    fetchLocal()
  }, [fetchLocal])

  function renderGlobalSection() {
    if (globalLoading) {
      return (
        <LoadingState
          title="Memuat Global Feature Importance"
          description="Mengambil peringkat kontribusi fitur model dari layanan penjelasan."
        />
      )
    }
    if (globalError) {
      return (
        <ErrorState
          title="Global explanation tidak dapat dimuat"
          message={globalError}
          onRetry={fetchGlobal}
        />
      )
    }
    if (!globalData || !globalData.is_available || globalData.items.length === 0) {
      return (
        <EmptyState
          icon={<BarChart3 className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Data Global Explanation belum tersedia"
          description="Layanan model belum menyediakan nilai feature importance global."
        />
      )
    }

    return (
      <article className="bg-surface border border-border rounded-lg p-6 sm:p-7 shadow-[var(--shadow-subtle)] flex flex-col gap-5">
        <header className="pb-4 border-b border-border flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <h2 className="font-headline text-[19px] font-semibold text-ink">
                Global Feature Importance
              </h2>
              <InfoTooltip
                label="Tentang Global Feature Importance"
                content="Rata-rata penurunan ROC-AUC saat setiap fitur diacak pada data uji (Permutation Importance), menunjukkan pengaruh global fitur terhadap model."
              />
            </div>
            <span className="num-mono text-[12px] text-ink-muted">
              {globalData.items.length} fitur
            </span>
          </div>
          <p className="text-[13px] text-ink-secondary">{globalData.method}</p>
        </header>

        <GlobalImportanceChart items={globalData.items} />
      </article>
    )
  }

  function renderLocalSection() {
    if (!baselineFeatures) {
      return (
        <EmptyState
          icon={<BarChart3 className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Belum ada prediksi untuk penjelasan lokal"
          description="Penjelasan lokal membutuhkan satu hasil estimasi dari kuesioner Anda untuk menampilkan kontribusi tiap jawaban."
          action={
            <Link to="/screening" className={buttonClasses({ variant: 'primary' })}>
              <span>Isi Kuesioner Skrining</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          }
          secondaryAction={
            <Button
              variant="secondary"
              onClick={async () => {
                await loadSampleSession()
              }}
            >
              <FlaskConical className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>
                {runtimeMode === 'mock'
                  ? 'Muat Contoh Demo'
                  : 'Uji dengan Profil Contoh'}
              </span>
            </Button>
          }
        />
      )
    }

    if (localLoading) {
      return (
        <LoadingState
          title="Memuat kontribusi fitur lokal"
          description="Menghitung arah dan besar kontribusi tiap jawaban terhadap estimasi saat ini."
        />
      )
    }

    if (localError) {
      return (
        <ErrorState
          title="Penjelasan lokal tidak dapat dimuat"
          message={localError}
          onRetry={fetchLocal}
        />
      )
    }

    if (!localData || !localData.is_available || localData.items.length === 0) {
      return (
        <EmptyState
          icon={<BarChart3 className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Data Local Explanation belum tersedia"
          description="Model yang terhubung belum menyediakan keluaran kontribusi lokal untuk prediksi individual."
        />
      )
    }

    return (
      <article className="bg-surface border border-border rounded-lg p-6 sm:p-7 shadow-[var(--shadow-subtle)] flex flex-col gap-5">
        <header className="pb-4 border-b border-border flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <h2 className="font-headline text-[19px] font-semibold text-ink">
              Kontribusi Lokal
            </h2>
            <InfoTooltip
              label="Tentang Kontribusi Lokal"
              content="Menjelaskan bagaimana masing-masing jawaban Anda menggeser probabilitas output model ke arah Label 1 (+) atau Label 0 (−) dari nilai dasar."
            />
          </div>
          <p className="text-[13px] text-ink-secondary">{localData.method}</p>
        </header>

        <LocalDivergingChart
          items={localData.items}
          baseValue={localData.base_value}
        />
      </article>
    )
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-8 animate-surface-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[28px] sm:text-[32px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
            Penjelasan model (Explainable AI)
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-secondary">
            <ModelStatusBadge
              mode={runtimeMode}
              modelName={baselinePrediction?.model_name}
              variant="quiet"
            />
            <span>Perilaku fitur secara global dan lokal terpisah</span>
          </div>
        </div>

        <Link
          to="/simulation"
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          <span>Uji di Simulasi What-If</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </header>

      <ClinicalTabs defaultValue="overview">
        <ClinicalTabsList aria-label="Tampilan penjelasan model">
          <ClinicalTabsTrigger value="overview">Ringkasan Global &amp; Lokal</ClinicalTabsTrigger>
          <ClinicalTabsTrigger value="global">Global Importance</ClinicalTabsTrigger>
          <ClinicalTabsTrigger value="local">Kontribusi Lokal</ClinicalTabsTrigger>
          <ClinicalTabsTrigger value="glossary">
            <BookOpen className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Cara Membaca</span>
          </ClinicalTabsTrigger>
        </ClinicalTabsList>

        <ClinicalTabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">{renderGlobalSection()}</div>
            <div className="lg:col-span-5">{renderLocalSection()}</div>
          </div>
        </ClinicalTabsContent>

        <ClinicalTabsContent value="global">
          <div className="max-w-[820px]">{renderGlobalSection()}</div>
        </ClinicalTabsContent>

        <ClinicalTabsContent value="local">
          <div className="max-w-[760px]">{renderLocalSection()}</div>
        </ClinicalTabsContent>

        <ClinicalTabsContent value="glossary">
          <div className="bg-surface border border-border rounded-lg p-6 sm:p-8 max-w-[780px]">
            <h2 className="font-headline text-[20px] font-semibold text-ink mb-4">
              Catatan membaca visualisasi Explainable AI
            </h2>
            <dl className="divide-y divide-border">
              <div className="py-4">
                <dt className="font-headline text-[16px] font-semibold text-ink">
                  Permutation Importance (Global)
                </dt>
                <dd className="text-[14px] leading-[22px] text-ink-secondary mt-1">
                  Mengukur seberapa besar penurunan skor ROC-AUC pada data uji ketika nilai satu
                  fitur diacak. Semakin besar penurunannya, semakin bergantung model pada fitur
                  tersebut di seluruh populasi sampel.
                </dd>
              </div>
              <div className="py-4">
                <dt className="font-headline text-[16px] font-semibold text-ink">
                  Kontribusi Lokal (Per Individu)
                </dt>
                <dd className="text-[14px] leading-[22px] text-ink-secondary mt-1">
                  Menjelaskan bagaimana setiap jawaban spesifik pada profil Anda menggeser
                  probabilitas output model ke arah Label 1 (+) atau Label 0 (−) dibandingkan
                  nilai dasar rata-rata model.
                </dd>
              </div>
              <div className="py-4">
                <dt className="font-headline text-[16px] font-semibold text-ink">
                  Perilaku model bukan hubungan sebab-akibat medis
                </dt>
                <dd className="text-[14px] leading-[22px] text-ink-secondary mt-1">
                  Visualisasi ini mencerminkan korelasi statistik yang dipelajari model dari
                  data survei observasional, bukan penyebab biologis atau rekomendasi terapi.
                </dd>
              </div>
            </dl>
          </div>
        </ClinicalTabsContent>
      </ClinicalTabs>

      <DisclaimerNotice
        variant="warning"
        title="Catatan interpretasi wajib: kontribusi model bukan sebab-akibat medis"
      >
        Feature importance dan kontribusi lokal menjelaskan perilaku model statistik terhadap
        data survei CDC BRFSS 2015. Kontribusi positif atau negatif terhadap output model tidak
        berarti faktor tersebut secara kausal menaikkan atau menurunkan risiko diabetes.
      </DisclaimerNotice>
    </div>
  )
}
