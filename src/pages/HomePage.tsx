import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { ProbabilityScale } from '@/components/charts/ClinicalCharts'
import { buttonClasses } from '@/components/ui/Button'
import { SliderWithTicks } from '@/components/ui/SliderWithTicks'
import { SlidingNumber } from '@/components/ui/SlidingNumber'
import { DisclaimerNotice, ModelStatusBadge } from '@/components/ui/StatusFeedback'
import { SCHEMA_CONFIG, getBrfssLabelStatement } from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'
import { cn } from '@/lib/cn'
import {
  SAMPLE_PROFILE_FEATURES,
  buildDemoLocalExplanation,
  buildDemoPrediction,
} from '@/services/mockFixtures'
import {
  explanationService,
  predictionService,
} from '@/services/predictionService'
import type {
  LocalExplanationResponse,
  PredictionResponse,
} from '@/types/glucosense'

const PIPELINE_STEPS = [
  {
    num: '01',
    title: 'Kuesioner 13 indikator non-invasif',
    body: 'Lengkapi 13 indikator survei BRFSS 2015 (usia, jenis kelamin, BMI, gaya hidup, pola makan, kesehatan umum/fisik/mental, mobilitas, dan riwayat tekanan darah) dengan validasi schema otomatis.',
  },
  {
    num: '02',
    title: 'Inferensi model HistGradientBoosting',
    body: 'Vektor 13 fitur diproses oleh model HistGradientBoosting terkalibrasi (ambang OOF 20,0%) untuk menampilkan kelompok label survei BRFSS beserta probabilitas keluarannya.',
  },
  {
    num: '03',
    title: 'Simulasi What-If & Explainable AI',
    body: 'Uji sensitivitas keluaran model ketika BMI, aktivitas fisik, atau konsumsi buah/sayur diubah pada skenario terpisah, lalu amati kontribusi fitur secara global maupun lokal.',
  },
]

const DATASET_FACTS = [
  { label: 'Model terpilih', value: SCHEMA_CONFIG.selectedModel.name, mono: true },
  {
    label: 'Data bersih (deduplikasi)',
    value: `${SCHEMA_CONFIG.cleanRows.toLocaleString('id-ID')} baris`,
    mono: true,
  },
  {
    label: 'Fitur input aktif',
    value: `${SCHEMA_CONFIG.activeFeatures.length} fitur non-invasif`,
    mono: true,
  },
  {
    label: 'Ambang keputusan (OOF)',
    value: `${(SCHEMA_CONFIG.selectedModel.threshold * 100).toFixed(1)}%`,
    mono: true,
  },
  {
    label: 'ROC-AUC data uji',
    value: SCHEMA_CONFIG.selectedModel.testMetrics.rocAuc.toFixed(4),
    mono: true,
  },
]

export function HomePage() {
  const { runtimeMode } = useGlucoSense()

  const [previewBmi, setPreviewBmi] = useState<number>(SAMPLE_PROFILE_FEATURES.BMI)
  const [previewPhys, setPreviewPhys] = useState<0 | 1>(SAMPLE_PROFILE_FEATURES.PhysActivity)

  // Initial synchronous state (updated immediately by live API when runtimeMode === 'api')
  const [baselinePred, setBaselinePred] = useState<PredictionResponse>(() =>
    buildDemoPrediction(SAMPLE_PROFILE_FEATURES),
  )
  const [currentPred, setCurrentPred] = useState<PredictionResponse>(() =>
    buildDemoPrediction(SAMPLE_PROFILE_FEATURES),
  )
  const [localExp, setLocalExp] = useState<LocalExplanationResponse>(() =>
    buildDemoLocalExplanation(SAMPLE_PROFILE_FEATURES),
  )
  const [previewError, setPreviewError] = useState<string | null>(null)

  // Fetch baseline once when connected to real API
  useEffect(() => {
    if (runtimeMode !== 'api') return
    let cancelled = false
    predictionService
      .predict(SAMPLE_PROFILE_FEATURES)
      .then((res) => {
        if (!cancelled) {
          setBaselinePred(res)
          setPreviewError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPreviewError(
            err instanceof Error ? err.message : 'Backend model belum merespons.',
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [runtimeMode])

  // Update preview live when BMI or PhysActivity changes
  useEffect(() => {
    const features = {
      ...SAMPLE_PROFILE_FEATURES,
      BMI: previewBmi,
      PhysActivity: previewPhys,
    }

    if (runtimeMode === 'mock') {
      setCurrentPred(buildDemoPrediction(features))
      setLocalExp(buildDemoLocalExplanation(features))
      setPreviewError(null)
      return
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const [predRes, localRes] = await Promise.all([
          predictionService.predict(features),
          explanationService.getLocalExplanation(features),
        ])
        if (!cancelled) {
          setCurrentPred(predRes)
          setLocalExp(localRes)
          setPreviewError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setPreviewError(
            err instanceof Error ? err.message : 'Backend model belum merespons.',
          )
        }
      }
    }, 140)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [previewBmi, previewPhys, runtimeMode])

  const baselinePct = (baselinePred.probabilities?.['1'] ?? 0) * 100
  const currentPct = (currentPred.probabilities?.['1'] ?? 0) * 100
  const current0Pct = (currentPred.probabilities?.['0'] ?? 0) * 100
  const thresholdPct =
    typeof currentPred.threshold === 'number' ? currentPred.threshold * 100 : 20.0
  const deltaPp = Number((currentPct - baselinePct).toFixed(1))
  const labelInfo = getBrfssLabelStatement(currentPred.prediction_label)

  return (
    <div className="animate-surface-in">
      {/* 1. SCENE HERO */}
      <section className="relative overflow-hidden bg-bg">
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="/hero-optics.jpg"
            alt=""
            fetchPriority="high"
            className="w-full h-full object-cover object-[72%_28%] sm:object-[68%_30%] opacity-85 lg:opacity-95 select-none"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, #FAFCFF 0%, rgba(250,252,255,0.92) 38%, rgba(250,252,255,0.42) 64%, rgba(250,252,255,0.06) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-44"
            style={{
              background:
                'linear-gradient(to bottom, rgba(250,252,255,0) 0%, #FAFCFF 88%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
          <div className="max-w-[580px] flex flex-col gap-5">
            <h1 className="font-display text-[32px] sm:text-[42px] lg:text-[46px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
              Pahami cara model membaca indikator kesehatan diabetes
            </h1>

            <p className="text-[17px] sm:text-[18px] leading-[28px] text-ink-secondary max-w-[48ch]">
              Prototipe web akademik berbasis supervised machine learning (HistGradientBoosting)
              pada dataset survei CDC BRFSS 2015 — dari kuesioner 13 indikator hingga simulasi
              What-If dan penjelasan fitur.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/screening"
                className={buttonClasses({ variant: 'primary', size: 'lg' })}
              >
                <span>Mulai Skrining</span>
                <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'lg',
                  className: 'bg-surface/90 backdrop-blur-xs',
                })}
              >
                <span>Pelajari Metodologi</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. LIVE INTERACTIVE WORKBENCH RISING FROM HERO BOTTOM */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
          <div className="bg-surface border border-border rounded-xl shadow-[var(--shadow-medium)] overflow-hidden">
            <div className="px-5 py-3 bg-surface-low border-b border-border flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                  <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                  <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                </div>
                <span className="num-mono text-[12px] text-ink-secondary">
                  pratinjau interaktif · profil uji BRFSS (13 fitur)
                </span>
              </div>
              <ModelStatusBadge
                mode={currentPred.mode}
                modelName={currentPred.model_name}
                variant="quiet"
              />
            </div>

            {previewError && (
              <div className="px-5 py-2.5 bg-error-bg border-b border-error-border text-[13px] text-error-ink">
                {previewError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
              <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col gap-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <span className="text-[13px] font-medium text-ink-secondary block">
                      Estimasi keluaran profil contoh (Label 1 BRFSS)
                    </span>
                    <div className="flex items-baseline gap-3 mt-1">
                      <SlidingNumber
                        value={currentPct}
                        decimals={1}
                        suffix="%"
                        className="text-[36px] font-semibold leading-none tracking-[-0.02em] text-primary whitespace-nowrap"
                      />
                      {Math.abs(deltaPp) >= 0.05 && (
                        <span
                          className={cn(
                            'num-mono text-[13px] font-semibold whitespace-nowrap',
                            deltaPp < 0 ? 'text-success-ink' : 'text-primary-active',
                          )}
                        >
                          {deltaPp > 0 ? '+' : ''}
                          {deltaPp.toFixed(1)} pp vs profil awal
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="num-mono text-[12px] font-medium text-primary-active bg-primary-container px-2.5 py-1 rounded-sm">
                    {labelInfo.shortBadge}
                  </span>
                </div>

                <ProbabilityScale
                  probLabel1Pct={currentPct}
                  probLabel0Pct={current0Pct}
                  thresholdPct={thresholdPct}
                  baselinePct={baselinePct}
                  ariaLabel={`Pratinjau output model sebesar ${currentPct.toFixed(1)} persen`}
                />

                <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
                  <div className="sm:col-span-7">
                    <SliderWithTicks
                      id="home-preview-bmi"
                      label="Geser BMI contoh"
                      value={previewBmi}
                      baselineValue={SAMPLE_PROFILE_FEATURES.BMI}
                      min={18}
                      max={40}
                      step={0.5}
                      unit="kg/m²"
                      ticks={[18, 22, 26, 30, 34, 38, 40]}
                      onChange={setPreviewBmi}
                    />
                  </div>

                  <div className="sm:col-span-5 flex flex-col gap-2">
                    <span className="text-[13px] font-semibold text-ink">
                      Aktivitas fisik (30 hari)
                    </span>
                    <div
                      role="group"
                      aria-label="Aktivitas fisik contoh"
                      className="grid grid-cols-2 p-1 rounded-md bg-surface-low border border-border"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewPhys(1)}
                        aria-pressed={previewPhys === 1}
                        className={cn(
                          'min-h-[38px] rounded-sm text-[13px] font-semibold transition-colors duration-100 cursor-pointer focus-clinical',
                          previewPhys === 1
                            ? 'bg-primary text-white'
                            : 'text-ink-secondary hover:text-ink',
                        )}
                      >
                        Ya
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewPhys(0)}
                        aria-pressed={previewPhys === 0}
                        className={cn(
                          'min-h-[38px] rounded-sm text-[13px] font-semibold transition-colors duration-100 cursor-pointer focus-clinical',
                          previewPhys === 0
                            ? 'bg-primary text-white'
                            : 'text-ink-secondary hover:text-ink',
                        )}
                      >
                        Tidak
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-surface-low/50 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-3">
                  <span className="text-[13px] font-semibold text-ink">
                    Kontribusi fitur dominan pada profil contoh
                  </span>
                  <ul className="divide-y divide-border/80">
                    {localExp.items.slice(0, 4).map((item) => {
                      const isPos = item.direction === 'toward_label_1'
                      return (
                        <li
                          key={item.feature}
                          className="py-2 flex items-center justify-between gap-3 text-[13px]"
                        >
                          <span className="text-ink truncate">
                            {item.label_id}{' '}
                            <span className="num-mono text-ink-muted">
                              ({item.formatted_value})
                            </span>
                          </span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-0.5 num-mono font-semibold shrink-0',
                              isPos ? 'text-primary' : 'text-success-ink',
                            )}
                          >
                            {isPos ? (
                              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                            ) : (
                              <ArrowDownLeft className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                            )}
                            <span>
                              {item.contribution > 0 ? '+' : ''}
                              {item.contribution.toFixed(3)}
                            </span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div className="pt-4 border-t border-border flex flex-col gap-2">
                  <span className="text-[12px] font-semibold text-ink-secondary">
                    Ringkasan model &amp; dataset ({SCHEMA_CONFIG.datasetFile})
                  </span>
                  <dl className="grid grid-cols-1 gap-1.5 text-[13px]">
                    {DATASET_FACTS.map((fact) => (
                      <div key={fact.label} className="flex items-baseline justify-between gap-2">
                        <dt className="text-ink-secondary">{fact.label}</dt>
                        <dd
                          className={cn(
                            'font-medium text-ink text-right',
                            fact.mono && 'num-mono text-[12px]',
                          )}
                        >
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VISIBLE NON-DIAGNOSTIC DISCLAIMER */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <DisclaimerNotice
          variant="warning"
          title="Prototipe penelitian akademik — bukan alat diagnosis medis"
        >
          GlucoSense mengeksplorasi pola indikator kesehatan pada dataset survei CDC BRFSS
          2015. Sistem ini tidak mendiagnosis diabetes, tidak memprediksi kejadian diabetes
          di masa depan, dan tidak menggantikan pemeriksaan dokter atau tes laboratorium.
        </DisclaimerNotice>
      </section>

      {/* 4. THREE-STEP PROCESS RAIL */}
      <section className="bg-surface border-y border-border py-14 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="font-headline text-[24px] sm:text-[28px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">
              Alur eksplorasi GlucoSense
            </h2>
            <p className="text-[15px] leading-[24px] text-ink-secondary mt-2">
              Dirancang agar pengguna umum maupun evaluator akademik dapat mengikuti proses
              prediksi dari 13 indikator kuesioner hingga interpretasi model.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {PIPELINE_STEPS.map((item) => (
              <li
                key={item.num}
                className="flex flex-col gap-2.5 pt-5 border-t border-border-strong"
              >
                <span className="num-mono text-[12px] font-semibold text-primary">
                  {item.num}
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-ink leading-[1.35]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[22px] text-ink-secondary">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. QUIET MODULE DIRECTORY */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/simulation"
            className="group bg-surface border border-border rounded-lg p-6 hover:border-primary transition-colors duration-100 flex flex-col justify-between gap-4 focus-clinical"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-[19px] font-semibold text-ink">
                  Simulasi What-If
                </h3>
                <ArrowRight
                  className="w-4 h-4 text-ink-muted group-hover:text-primary transition-colors duration-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="text-[14px] leading-[22px] text-ink-secondary">
                Bandingkan skenario awal dari kuesioner Anda terhadap variasi BMI, aktivitas
                fisik, dan pola makan harian untuk mengamati sensitivitas keluaran model.
              </p>
            </div>
            <span className="text-[13px] font-semibold text-primary">
              Buka Simulasi
            </span>
          </Link>

          <Link
            to="/explainability"
            className="group bg-surface border border-border rounded-lg p-6 hover:border-primary transition-colors duration-100 flex flex-col justify-between gap-4 focus-clinical"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-[19px] font-semibold text-ink">
                  Penjelasan Model (Explainable AI)
                </h3>
                <ArrowRight
                  className="w-4 h-4 text-ink-muted group-hover:text-primary transition-colors duration-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="text-[14px] leading-[22px] text-ink-secondary">
                Tinjau peringkat Permutation Importance global serta kontribusi lokal fitur
                terhadap estimasi Anda secara terpisah dan transparan.
              </p>
            </div>
            <span className="text-[13px] font-semibold text-primary">
              Buka Penjelasan Model
            </span>
          </Link>
        </div>
      </section>
    </div>
  )
}
