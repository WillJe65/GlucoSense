import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  ClipboardList,
  Edit3,
  FlaskConical,
  SlidersHorizontal,
} from 'lucide-react'
import { ProbabilityScale } from '@/components/charts/ClinicalCharts'
import { Button, buttonClasses } from '@/components/ui/Button'
import { SlidingNumber } from '@/components/ui/SlidingNumber'
import {
  DisclaimerNotice,
  EmptyState,
  LoadingState,
  ModelStatusBadge,
} from '@/components/ui/StatusFeedback'
import {
  FEATURE_METADATA,
  SCHEMA_CONFIG,
  formatFeatureValue,
  getBrfssLabelStatement,
} from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'

export function ResultPage() {
  const navigate = useNavigate()
  const {
    runtimeMode,
    baselineFeatures,
    baselinePrediction,
    isPredicting,
    loadSampleSession,
  } = useGlucoSense()

  if (isPredicting) {
    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState
          title="Memproses estimasi model"
          description="Menghitung keluaran model berdasarkan 13 indikator kuesioner Anda."
        />
      </div>
    )
  }

  if (!baselineFeatures || !baselinePrediction) {
    return (
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-surface-in">
        <EmptyState
          icon={<ClipboardList className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Belum ada hasil estimasi"
          description="Selesaikan kuesioner indikator kesehatan terlebih dahulu untuk melihat estimasi keluaran model terhadap label survei BRFSS 2015."
          action={
            <Link to="/screening" className={buttonClasses({ variant: 'primary' })}>
              <span>Mulai Skrining</span>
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
                  ? 'Muat Contoh Skenario Demo'
                  : 'Uji dengan Profil Contoh'}
              </span>
            </Button>
          }
        />
      </div>
    )
  }

  const labelInfo = getBrfssLabelStatement(baselinePrediction.prediction_label)
  const hasProbabilities = Boolean(
    baselinePrediction.probabilities &&
      typeof baselinePrediction.probabilities['1'] === 'number',
  )
  const probLabel1Pct = hasProbabilities
    ? baselinePrediction.probabilities!['1'] * 100
    : null
  const probLabel0Pct = hasProbabilities
    ? baselinePrediction.probabilities!['0'] * 100
    : null
  const thresholdPct =
    typeof baselinePrediction.threshold === 'number'
      ? baselinePrediction.threshold * 100
      : null

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-8 animate-surface-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[28px] sm:text-[32px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
            Hasil estimasi keluaran model
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-secondary">
            <ModelStatusBadge
              mode={baselinePrediction.mode}
              modelName={baselinePrediction.model_name}
              variant="quiet"
            />
            {baselinePrediction.model_version && (
              <span className="num-mono text-[12px] text-ink-muted">
                {baselinePrediction.model_version}
              </span>
            )}
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/screening/review')}
          className="self-start md:self-auto"
        >
          <Edit3 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Ubah Jawaban</span>
        </Button>
      </header>

      <section className="bg-surface border border-border rounded-lg shadow-[var(--shadow-subtle)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* Left (5 cols): Primary Model Estimate + Calibrated Scale */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-7">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-ink-secondary">
                  Kelompok label yang diperkirakan
                </span>
                <span className="num-mono text-[12px] font-semibold text-primary-active bg-primary-container px-2.5 py-0.5 rounded-sm">
                  {labelInfo.shortBadge}
                </span>
              </div>

              <p className="font-headline text-[20px] font-semibold leading-[1.35] text-ink">
                {labelInfo.statement}
              </p>
            </div>

            {hasProbabilities && probLabel1Pct !== null && probLabel0Pct !== null && (
              <div className="pt-6 border-t border-border flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium text-ink-secondary">
                    Probabilitas output model (Label 1)
                  </span>
                  <SlidingNumber
                    value={probLabel1Pct}
                    decimals={1}
                    suffix="%"
                    className="text-[36px] font-semibold leading-none tracking-[-0.02em] text-primary whitespace-nowrap"
                  />
                </div>

                <ProbabilityScale
                  probLabel1Pct={probLabel1Pct}
                  probLabel0Pct={probLabel0Pct}
                  thresholdPct={thresholdPct}
                  ariaLabel={`Probabilitas output model untuk Label 1 sebesar ${probLabel1Pct.toFixed(1)} persen`}
                />

                <p className="text-[13px] leading-[20px] text-ink-secondary pt-1">
                  Ambang keputusan model dikalibrasi pada{' '}
                  <span className="num-mono font-semibold text-ink">
                    {thresholdPct !== null ? `${thresholdPct.toFixed(1)}%` : '—'}
                  </span>{' '}
                  (OOF constrained thresholding). Angka probabilitas ini adalah estimasi statistik
                  survei, bukan peluang medis terkena diabetes.
                </p>
              </div>
            )}

            <div className="pt-6 border-t border-border flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <Link
                to="/simulation"
                className={buttonClasses({ variant: 'primary', className: 'w-full' })}
              >
                <SlidersHorizontal className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                <span>Simulasi What-If</span>
              </Link>
              <Link
                to="/explainability"
                className={buttonClasses({ variant: 'secondary', className: 'w-full' })}
              >
                <BarChart3 className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                <span>Penjelasan Model (XAI)</span>
              </Link>
            </div>
          </div>

          {/* Right (7 cols): Input Baseline Ledger + Plain Interpretation */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="p-6 sm:p-8 flex flex-col gap-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="font-headline text-[18px] font-semibold text-ink">
                    Ringkasan jawaban baseline
                  </h2>
                  <p className="text-[14px] text-ink-secondary mt-0.5">
                    13 indikator yang diproses model dan disimpan sementara untuk simulasi sesi ini.
                  </p>
                </div>
                <span className="num-mono text-[12px] text-ink-muted shrink-0">
                  {SCHEMA_CONFIG.activeFeatures.length} fitur
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t border-border">
                {SCHEMA_CONFIG.activeFeatures.map((key) => (
                  <div
                    key={key}
                    className="py-2.5 border-b border-border/75 flex items-baseline justify-between gap-3"
                  >
                    <dt className="text-[13px] text-ink-secondary">
                      {FEATURE_METADATA[key].shortLabelId}
                    </dt>
                    <dd
                      className={
                        key === 'BMI' || key === 'PhysHlth' || key === 'MentHlth'
                          ? 'num-mono text-[13px] font-semibold text-ink'
                          : 'text-[13px] font-semibold text-ink text-right'
                      }
                    >
                      {formatFeatureValue(key, baselineFeatures[key])}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="px-6 sm:px-8 py-5 bg-surface-low border-t border-border">
              <h3 className="text-[14px] font-semibold text-ink mb-1">
                Makna label survei BRFSS
              </h3>
              <p className="text-[14px] leading-[22px] text-ink-secondary">
                {labelInfo.interpretation}
              </p>
            </div>
          </div>
        </div>
      </section>

      <DisclaimerNotice
        variant="warning"
        title="Bukan diagnosis klinis atau rekomendasi medis"
      >
        Hasil estimasi ini tidak memastikan status kesehatan Anda dan tidak menggantikan
        pemeriksaan laboratorium seperti HbA1c atau gula darah puasa. Konsultasikan dengan
        dokter atau fasilitas layanan kesehatan profesional untuk keperluan medis.
      </DisclaimerNotice>
    </div>
  )
}
