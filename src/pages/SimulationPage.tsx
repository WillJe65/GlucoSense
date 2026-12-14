import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  FlaskConical,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import { ProbabilityScale } from '@/components/charts/ClinicalCharts'
import { Button, buttonClasses } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { SliderWithTicks } from '@/components/ui/SliderWithTicks'
import { SlidingNumber } from '@/components/ui/SlidingNumber'
import {
  DisclaimerNotice,
  EmptyState,
  ErrorState,
  ModelStatusBadge,
} from '@/components/ui/StatusFeedback'
import {
  BMI_RANGE,
  FEATURE_METADATA,
  SCHEMA_CONFIG,
  formatFeatureValue,
  getBrfssLabelStatement,
} from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'
import { cn } from '@/lib/cn'

const BMI_TICKS = [16, 20, 25, 30, 35, 40, 45]

export function SimulationPage() {
  const {
    runtimeMode,
    baselineFeatures,
    baselinePrediction,
    scenarioFeatures,
    lastSimulatedFeatures,
    simulationResult,
    isSimulating,
    simulationError,
    updateScenarioFeature,
    runSimulation,
    resetScenario,
    loadSampleSession,
  } = useGlucoSense()

  if (!baselineFeatures || !baselinePrediction || !scenarioFeatures) {
    return (
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-surface-in">
        <EmptyState
          icon={<SlidersHorizontal className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Baseline skrining diperlukan untuk simulasi"
          description="Simulasi What-If membandingkan keluaran model pada jawaban baseline kuesioner Anda terhadap skenario input alternatif. Selesaikan skrining terlebih dahulu untuk menetapkan baseline."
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
                  ? 'Muat Contoh Skenario Demo'
                  : 'Uji dengan Profil Contoh'}
              </span>
            </Button>
          }
        />
      </div>
    )
  }

  const activeBaselinePred = simulationResult?.baseline ?? baselinePrediction
  const activeScenarioPred = simulationResult?.scenario ?? baselinePrediction

  const hasBaselineProb = Boolean(
    activeBaselinePred.probabilities &&
      typeof activeBaselinePred.probabilities['1'] === 'number',
  )
  const hasScenarioProb = Boolean(
    activeScenarioPred.probabilities &&
      typeof activeScenarioPred.probabilities['1'] === 'number',
  )
  const canShowProbComparison = hasBaselineProb && hasScenarioProb

  const baselineProbPct = canShowProbComparison
    ? activeBaselinePred.probabilities!['1'] * 100
    : null
  const scenarioProbPct = canShowProbComparison
    ? activeScenarioPred.probabilities!['1'] * 100
    : null
  const scenarioProb0Pct = canShowProbComparison
    ? activeScenarioPred.probabilities!['0'] * 100
    : null
  const deltaPp = simulationResult
    ? simulationResult.probability_delta_pp
    : canShowProbComparison
      ? 0
      : null
  const thresholdPct =
    typeof activeScenarioPred.threshold === 'number'
      ? activeScenarioPred.threshold * 100
      : null

  const referenceFeatures = lastSimulatedFeatures ?? baselineFeatures
  const hasUnsimulatedEdits =
    Math.abs(scenarioFeatures.BMI - referenceFeatures.BMI) >= 0.05 ||
    scenarioFeatures.PhysActivity !== referenceFeatures.PhysActivity ||
    scenarioFeatures.Fruits !== referenceFeatures.Fruits ||
    scenarioFeatures.Veggies !== referenceFeatures.Veggies

  const hasAnyDiffFromBaseline =
    Math.abs(scenarioFeatures.BMI - baselineFeatures.BMI) >= 0.05 ||
    scenarioFeatures.PhysActivity !== baselineFeatures.PhysActivity ||
    scenarioFeatures.Fruits !== baselineFeatures.Fruits ||
    scenarioFeatures.Veggies !== baselineFeatures.Veggies

  const baselineLabelInfo = getBrfssLabelStatement(activeBaselinePred.prediction_label)
  const scenarioLabelInfo = getBrfssLabelStatement(activeScenarioPred.prediction_label)

  const clampedSliderBmi = Math.max(
    BMI_RANGE.simulationMin,
    Math.min(BMI_RANGE.simulationMax, scenarioFeatures.BMI),
  )

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-8 animate-surface-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[28px] sm:text-[32px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
            Simulasi What-If
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-secondary">
            <ModelStatusBadge
              mode={activeScenarioPred.mode}
              modelName={activeScenarioPred.model_name}
              variant="quiet"
            />
            <span className="num-mono text-[12px] text-ink-muted">
              fitur simulasi: BMI, PhysActivity, Fruits, Veggies
            </span>
          </div>
        </div>

        <Link
          to="/explainability"
          className={buttonClasses({ variant: 'ghost', size: 'sm' })}
        >
          <BarChart3 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Penjelasan Model</span>
        </Link>
      </header>

      {simulationError && (
        <ErrorState
          title="Simulasi gagal dijalankan"
          message={simulationError}
          onRetry={runSimulation}
        />
      )}

      {/* Unified Surgical Comparison Instrument */}
      <section
        aria-label="Perbandingan hasil baseline dan skenario"
        className="bg-surface border border-border rounded-lg shadow-[var(--shadow-subtle)] overflow-hidden"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="p-6 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-ink-secondary">
                Baseline awal
              </span>
              <span className="num-mono text-[12px] text-ink-muted">
                Label {activeBaselinePred.prediction_label}
              </span>
            </div>
            {canShowProbComparison && baselineProbPct !== null ? (
              <div className="flex items-baseline gap-2 pt-1">
                <SlidingNumber
                  value={baselineProbPct}
                  decimals={1}
                  suffix="%"
                  className="text-[32px] font-semibold leading-none tracking-[-0.02em] text-ink whitespace-nowrap"
                />
                <span className="text-[12px] text-ink-muted">output awal</span>
              </div>
            ) : (
              <p className="font-headline text-[16px] font-semibold text-ink pt-1">
                {baselineLabelInfo.shortBadge}
              </p>
            )}
          </div>

          <div className="p-6 bg-primary-container/35 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-primary-active">
                Skenario alternatif
              </span>
              <span className="num-mono text-[12px] font-semibold text-primary">
                Label {activeScenarioPred.prediction_label}
              </span>
            </div>
            {canShowProbComparison && scenarioProbPct !== null ? (
              <div className="flex items-baseline gap-2 pt-1">
                <SlidingNumber
                  value={scenarioProbPct}
                  decimals={1}
                  suffix="%"
                  className="text-[32px] font-semibold leading-none tracking-[-0.02em] text-primary whitespace-nowrap"
                />
                <span className="text-[12px] text-ink-secondary">
                  {simulationResult ? 'hasil simulasi' : 'sama dengan baseline'}
                </span>
              </div>
            ) : (
              <p className="font-headline text-[16px] font-semibold text-primary pt-1">
                {scenarioLabelInfo.shortBadge}
              </p>
            )}
          </div>

          <div className="p-6 flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-ink-secondary">
              Selisih vs baseline
            </span>
            {canShowProbComparison && deltaPp !== null ? (
              <>
                <div className="flex items-baseline gap-2 pt-1">
                  <SlidingNumber
                    value={deltaPp}
                    decimals={1}
                    prefix={deltaPp > 0 ? '+' : ''}
                    suffix=" pp"
                    className={cn(
                      'text-[32px] font-semibold leading-none tracking-[-0.02em] whitespace-nowrap',
                      deltaPp < 0
                        ? 'text-success-ink'
                        : deltaPp > 0
                          ? 'text-primary-active'
                          : 'text-ink',
                    )}
                  />
                  <span className="text-[12px] text-ink-muted whitespace-nowrap">
                    poin persentase
                  </span>
                </div>
                <p className="text-[12px] leading-[18px] text-ink-secondary mt-0.5">
                  {simulationResult &&
                  activeScenarioPred.prediction_label !==
                    activeBaselinePred.prediction_label
                    ? `Berubah dari Label ${activeBaselinePred.prediction_label} ke Label ${activeScenarioPred.prediction_label}.`
                    : 'Sensitivitas output model terhadap perubahan input.'}
                </p>
              </>
            ) : (
              <p className="text-[14px] text-ink-secondary pt-1">
                {activeScenarioPred.prediction_label !==
                activeBaselinePred.prediction_label
                  ? `Label ${activeBaselinePred.prediction_label} → Label ${activeScenarioPred.prediction_label}`
                  : 'Tidak ada perubahan kelas.'}
              </p>
            )}
          </div>
        </div>

        {canShowProbComparison &&
          scenarioProbPct !== null &&
          scenarioProb0Pct !== null &&
          baselineProbPct !== null && (
            <div className="px-6 py-4 bg-surface-low border-t border-border">
              <ProbabilityScale
                probLabel1Pct={scenarioProbPct}
                probLabel0Pct={scenarioProb0Pct}
                thresholdPct={thresholdPct}
                baselinePct={baselineProbPct}
                ariaLabel={`Perbandingan skenario ${scenarioProbPct.toFixed(1)}% terhadap baseline ${baselineProbPct.toFixed(1)}%`}
              />
            </div>
          )}
      </section>

      {/* Main Split: Interactive Controls (7 cols) + Read-only Baseline Ledger (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className="lg:col-span-7 bg-surface border border-border rounded-lg p-6 sm:p-7 shadow-[var(--shadow-subtle)] flex flex-col gap-6">
          <div className="pb-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-ink">
                Kontrol skenario alternatif
              </h2>
              <p className="text-[13px] text-ink-secondary mt-0.5">
                Sesuaikan BMI, aktivitas fisik, atau konsumsi buah/sayur lalu jalankan ulang inferensi.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetScenario}
              disabled={isSimulating || (!hasAnyDiffFromBaseline && !simulationResult)}
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>

          <SliderWithTicks
            id="sim-bmi-slider"
            label="Indeks Massa Tubuh (BMI) pada skenario"
            value={clampedSliderBmi}
            baselineValue={baselineFeatures.BMI}
            min={BMI_RANGE.simulationMin}
            max={BMI_RANGE.simulationMax}
            step={0.5}
            unit={BMI_RANGE.unit}
            ticks={BMI_TICKS}
            onChange={(val) => updateScenarioFeature('BMI', val)}
            helperText={`Nilai baseline Anda: ${baselineFeatures.BMI.toFixed(1)} kg/m². Rentang simulasi: ${BMI_RANGE.simulationMin}–${BMI_RANGE.simulationMax} kg/m².`}
          />

          <div className="pt-4 border-t border-border">
            <SegmentedControl<0 | 1>
              name="sim-physactivity"
              legend="Aktivitas fisik (30 hari terakhir) pada skenario"
              value={scenarioFeatures.PhysActivity}
              onChange={(val) => updateScenarioFeature('PhysActivity', val)}
              helperText={`Baseline Anda: ${formatFeatureValue('PhysActivity', baselineFeatures.PhysActivity)}.`}
              options={[
                { value: 1, label: 'Ya', description: 'Ada aktivitas fisik di luar pekerjaan' },
                { value: 0, label: 'Tidak', description: 'Tidak ada aktivitas fisik di luar pekerjaan' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-border">
            <SegmentedControl<0 | 1>
              name="sim-fruits"
              legend="Konsumsi buah harian"
              value={scenarioFeatures.Fruits}
              onChange={(val) => updateScenarioFeature('Fruits', val)}
              helperText={`Baseline: ${formatFeatureValue('Fruits', baselineFeatures.Fruits)}`}
              options={[
                { value: 1, label: 'Ya' },
                { value: 0, label: 'Tidak' },
              ]}
            />

            <SegmentedControl<0 | 1>
              name="sim-veggies"
              legend="Konsumsi sayuran harian"
              value={scenarioFeatures.Veggies}
              onChange={(val) => updateScenarioFeature('Veggies', val)}
              helperText={`Baseline: ${formatFeatureValue('Veggies', baselineFeatures.Veggies)}`}
              options={[
                { value: 1, label: 'Ya' },
                { value: 0, label: 'Tidak' },
              ]}
            />
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <Button
              variant="primary"
              onClick={runSimulation}
              disabled={isSimulating}
              aria-busy={isSimulating}
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  <span>Menjalankan Simulasi...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Jalankan Simulasi</span>
                </>
              )}
            </Button>

            {hasUnsimulatedEdits && !isSimulating && (
              <span className="text-[13px] text-ink-secondary">
                Tekan Jalankan Simulasi untuk memperbarui hasil.
              </span>
            )}
            {!hasUnsimulatedEdits && simulationResult && !isSimulating && (
              <span className="text-[13px] font-medium text-success-ink">
                Hasil perbandingan telah sesuai dengan nilai kontrol di atas.
              </span>
            )}
          </div>
        </article>

        {/* Read-only Baseline Ledger */}
        <article className="lg:col-span-5 bg-surface border border-border rounded-lg p-6 shadow-[var(--shadow-subtle)] flex flex-col gap-4">
          <div className="pb-3 border-b border-border">
            <h2 className="font-headline text-[18px] font-semibold text-ink">
              Referensi input baseline
            </h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Input demografi dan riwayat medis dipertahankan tetap dari kuesioner Anda.
            </p>
          </div>

          <dl className="divide-y divide-border/70">
            {SCHEMA_CONFIG.activeFeatures.map((key) => {
              const isEditable = (SCHEMA_CONFIG.simulatableFeatures as string[]).includes(key)
              return (
                <div
                  key={key}
                  className="py-2 flex items-center justify-between gap-3 text-[13px]"
                >
                  <dt className="flex items-center gap-2 text-ink-secondary min-w-0">
                    {!isEditable && (
                      <Lock
                        className="w-3.5 h-3.5 text-ink-muted shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{FEATURE_METADATA[key].shortLabelId}</span>
                  </dt>
                  <dd className="flex items-center gap-2 shrink-0">
                    <span
                      className={
                        key === 'BMI' || key === 'PhysHlth' || key === 'MentHlth'
                          ? 'num-mono font-semibold text-ink'
                          : 'font-semibold text-ink'
                      }
                    >
                      {formatFeatureValue(key, baselineFeatures[key])}
                    </span>
                    {isEditable && (
                      <span className="num-mono text-[11px] font-medium text-primary">
                        ubah
                      </span>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </article>
      </section>

      <DisclaimerNotice
        variant="info"
        title="Batasan interpretasi Simulasi What-If"
      >
        Perubahan angka keluaran pada simulasi ini hanya mencerminkan sensitivitas matematis
        model terhadap input yang diubah. Simulasi bukan bukti hubungan sebab-akibat dan bukan
        jaminan dampak klinis di dunia nyata.
      </DisclaimerNotice>
    </div>
  )
}
