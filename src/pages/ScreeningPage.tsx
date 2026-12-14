import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { InfoTooltip } from '@/components/ui/ClinicalTabs'
import { NumericField, SelectField } from '@/components/ui/FormFields'
import { NumberStepperField } from '@/components/ui/NumberStepperField'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Stepper, type StepItem } from '@/components/ui/Stepper'
import { DisclaimerNotice } from '@/components/ui/StatusFeedback'
import {
  BMI_RANGE,
  BRFSS_AGE_CATEGORIES,
  BRFSS_GENHLTH_OPTIONS,
  DAYS_RANGE,
  FEATURE_METADATA,
  SCHEMA_CONFIG,
  featuresToDraft,
  validateStep,
} from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'
import { SAMPLE_PROFILE_FEATURES } from '@/services/mockFixtures'
import type { ModelFeatureKey } from '@/types/glucosense'

export const SCREENING_STEPS: StepItem[] = [
  { id: 1, label: 'Bagian 1: Profil Dasar & BMI', shortLabel: 'Profil' },
  { id: 2, label: 'Bagian 2: Gaya Hidup & Pola Makan', shortLabel: 'Gaya Hidup' },
  { id: 3, label: 'Bagian 3: Kondisi Kesehatan & Mobilitas', shortLabel: 'Kondisi' },
  { id: 4, label: 'Bagian 4: Riwayat Tekanan Darah', shortLabel: 'Tekanan Darah' },
  { id: 5, label: 'Bagian 5: Tinjau Jawaban', shortLabel: 'Tinjau' },
]

export function ScreeningPage() {
  const navigate = useNavigate()
  const {
    draft,
    activeStep,
    setActiveStep,
    updateDraft,
    setDraft,
    resetScreening,
  } = useGlucoSense()

  const [stepErrors, setStepErrors] = useState<
    Partial<Record<ModelFeatureKey, string>>
  >({})
  const [showBmiHelper, setShowBmiHelper] = useState(false)
  const [helperHeight, setHelperHeight] = useState('')
  const [helperWeight, setHelperWeight] = useState('')

  const completedSteps: number[] = []
  ;([1, 2, 3, 4] as const).forEach((s) => {
    if (Object.keys(validateStep(s, draft)).length === 0) {
      completedSteps.push(s)
    }
  })

  function handleNext() {
    const errors = validateStep(activeStep, draft)
    if (Object.keys(errors).length > 0) {
      setStepErrors(errors)
      return
    }
    setStepErrors({})

    if (activeStep < 4) {
      setActiveStep((activeStep + 1) as 1 | 2 | 3 | 4)
    } else {
      navigate('/screening/review')
    }
  }

  function handleBack() {
    setStepErrors({})
    if (activeStep > 1) {
      setActiveStep((activeStep - 1) as 1 | 2 | 3 | 4)
    }
  }

  function handleStepSelect(stepId: number) {
    setStepErrors({})
    if (stepId >= 1 && stepId <= 4) {
      setActiveStep(stepId as 1 | 2 | 3 | 4)
    } else if (stepId === 5 && completedSteps.length === 4) {
      navigate('/screening/review')
    }
  }

  function handleApplyHelperBmi() {
    const h = Number(helperHeight)
    const w = Number(helperWeight)
    if (!Number.isFinite(h) || !Number.isFinite(w) || h < 100 || h > 230 || w < 25 || w > 300) {
      return
    }
    const computed = w / Math.pow(h / 100, 2)
    updateDraft('BMI', computed.toFixed(1))
    setStepErrors((prev) => ({ ...prev, BMI: undefined }))
    setShowBmiHelper(false)
  }

  function handleFillSampleDraft() {
    setDraft(featuresToDraft(SAMPLE_PROFILE_FEATURES))
    setStepErrors({})
  }

  const hasErrors = Object.values(stepErrors).some(Boolean)

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-6 animate-surface-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] sm:text-[30px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
            Kuesioner indikator kesehatan
          </h1>
          <p className="text-[14px] leading-[22px] text-ink-secondary">
            Skema aktif: <span className="font-medium text-ink">{SCHEMA_CONFIG.profileName}</span>{' '}
            ({SCHEMA_CONFIG.activeFeatures.length} indikator non-invasif). Tanpa data identitas pribadi.
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFillSampleDraft}
            title="Isi seluruh formulir dengan profil uji contoh dari notebook evaluasi"
          >
            Isi profil contoh
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetScreening()
              setStepErrors({})
            }}
            className="text-ink-secondary hover:text-ink"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </header>

      <Stepper
        steps={SCREENING_STEPS}
        currentStep={activeStep}
        completedSteps={completedSteps}
        onStepSelect={handleStepSelect}
      />

      {hasErrors && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-md bg-error-bg border border-error-border text-error-ink"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-error" strokeWidth={1.75} aria-hidden="true" />
          <p className="text-[14px] leading-[22px]">
            Mohon lengkapi atau perbaiki kolom yang ditandai sebelum melanjutkan ke bagian berikutnya.
          </p>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleNext()
        }}
        noValidate
        className="bg-surface border border-border rounded-lg p-6 sm:p-8 shadow-[var(--shadow-subtle)] flex flex-col gap-8"
      >
        {/* STEP 1: Profil Dasar & Antropometri (Age, Sex, BMI) */}
        {activeStep === 1 && (
          <div className="flex flex-col gap-6">
            <div className="pb-4 border-b border-border">
              <h2 className="font-headline text-[19px] font-semibold text-ink">
                Profil dasar dan antropometri
              </h2>
              <p className="text-[14px] text-ink-secondary mt-1">
                Pilih kategori usia 13 tingkat BRFSS, jenis kelamin, dan nilai BMI dalam satuan kg/m².
              </p>
            </div>

            <SelectField
              id="field-age"
              label={FEATURE_METADATA.Age.labelId}
              required
              value={draft.Age}
              onChange={(val) => {
                updateDraft('Age', val)
                setStepErrors((prev) => ({ ...prev, Age: undefined }))
              }}
              options={BRFSS_AGE_CATEGORIES.map((c) => ({
                value: c.value,
                label: c.label,
              }))}
              placeholder="Pilih rentang usia Anda"
              helperText={FEATURE_METADATA.Age.brfssDefinition}
              error={stepErrors.Age}
              headerExtra={
                <InfoTooltip
                  label="Informasi kategori usia BRFSS"
                  content={FEATURE_METADATA.Age.tooltipNote}
                />
              }
            />

            <SegmentedControl<0 | 1>
              name="Sex"
              legend={FEATURE_METADATA.Sex.labelId}
              required
              value={draft.Sex}
              onChange={(val) => {
                updateDraft('Sex', val)
                setStepErrors((prev) => ({ ...prev, Sex: undefined }))
              }}
              helperText={FEATURE_METADATA.Sex.brfssDefinition}
              error={stepErrors.Sex}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan jenis kelamin BRFSS"
                  content={FEATURE_METADATA.Sex.tooltipNote}
                />
              }
              options={[
                { value: 0, label: 'Perempuan', description: 'Kode BRFSS: 0' },
                { value: 1, label: 'Laki-laki', description: 'Kode BRFSS: 1' },
              ]}
            />

            <div className="flex flex-col gap-3">
              <NumberStepperField
                id="field-bmi"
                label={FEATURE_METADATA.BMI.labelId}
                required
                value={draft.BMI}
                onChange={(raw) => {
                  updateDraft('BMI', raw)
                  setStepErrors((prev) => ({ ...prev, BMI: undefined }))
                }}
                min={BMI_RANGE.min}
                max={BMI_RANGE.max}
                step={0.5}
                unit={BMI_RANGE.unit}
                placeholder="Contoh: 24.5"
                helperText={`${FEATURE_METADATA.BMI.brfssDefinition} Rentang schema: ${BMI_RANGE.min}–${BMI_RANGE.max} kg/m².`}
                error={stepErrors.BMI}
                headerExtra={
                  <InfoTooltip
                    label="Informasi nilai BMI"
                    content={FEATURE_METADATA.BMI.tooltipNote}
                  />
                }
              />

              <div className="rounded-md border border-border bg-surface-low">
                <button
                  type="button"
                  onClick={() => setShowBmiHelper((prev) => !prev)}
                  aria-expanded={showBmiHelper}
                  className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-[13px] font-medium text-primary hover:bg-primary-container/50 rounded-md transition-colors duration-100 focus-clinical cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Calculator className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    <span>Belum tahu nilai BMI? Gunakan alat bantu hitung</span>
                  </span>
                  {showBmiHelper ? (
                    <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>

                {showBmiHelper && (
                  <div className="px-4 pb-4 pt-2 border-t border-border flex flex-col gap-3">
                    <p className="text-[13px] text-ink-secondary">
                      Menghitung <span className="num-mono">berat / (tinggi dalam meter)²</span>{' '}
                      lalu diisikan ke kolom BMI di atas. Anda tetap dapat mengedit angka secara langsung.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <NumericField
                        id="helper-height"
                        label="Tinggi badan"
                        value={helperHeight}
                        onChange={setHelperHeight}
                        min={100}
                        max={230}
                        step={1}
                        unit="cm"
                        placeholder="168"
                      />
                      <NumericField
                        id="helper-weight"
                        label="Berat badan"
                        value={helperWeight}
                        onChange={setHelperWeight}
                        min={25}
                        max={300}
                        step={0.5}
                        unit="kg"
                        placeholder="70"
                      />
                      <Button
                        variant="secondary"
                        onClick={handleApplyHelperBmi}
                        disabled={
                          !helperHeight ||
                          !helperWeight ||
                          Number(helperHeight) < 100 ||
                          Number(helperHeight) > 230 ||
                          Number(helperWeight) < 25 ||
                          Number(helperWeight) > 300
                        }
                      >
                        Terapkan ke BMI
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Gaya Hidup & Pola Makan */}
        {activeStep === 2 && (
          <div className="flex flex-col gap-6">
            <div className="pb-4 border-b border-border">
              <h2 className="font-headline text-[19px] font-semibold text-ink">
                Gaya hidup dan pola makan
              </h2>
              <p className="text-[14px] text-ink-secondary mt-1">
                Perhatikan definisi spesifik survei BRFSS untuk aktivitas 30 hari, konsumsi harian, dan riwayat seumur hidup.
              </p>
            </div>

            <SegmentedControl<0 | 1>
              name="PhysActivity"
              legend={FEATURE_METADATA.PhysActivity.labelId}
              required
              value={draft.PhysActivity}
              onChange={(val) => {
                updateDraft('PhysActivity', val)
                setStepErrors((prev) => ({ ...prev, PhysActivity: undefined }))
              }}
              helperText={FEATURE_METADATA.PhysActivity.brfssDefinition}
              error={stepErrors.PhysActivity}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan PhysActivity"
                  content={FEATURE_METADATA.PhysActivity.tooltipNote}
                />
              }
              options={[
                {
                  value: 1,
                  label: 'Ya',
                  description: 'Melakukan olahraga/aktivitas fisik di luar pekerjaan rutin',
                },
                {
                  value: 0,
                  label: 'Tidak',
                  description: 'Tidak melakukan aktivitas fisik di luar pekerjaan rutin',
                },
              ]}
            />

            <SegmentedControl<0 | 1>
              name="Smoker"
              legend={FEATURE_METADATA.Smoker.labelId}
              required
              value={draft.Smoker}
              onChange={(val) => {
                updateDraft('Smoker', val)
                setStepErrors((prev) => ({ ...prev, Smoker: undefined }))
              }}
              helperText={FEATURE_METADATA.Smoker.brfssDefinition}
              error={stepErrors.Smoker}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan Smoker"
                  content={FEATURE_METADATA.Smoker.tooltipNote}
                />
              }
              options={[
                {
                  value: 1,
                  label: 'Ya (≥ 100 batang)',
                  description: 'Pernah merokok minimal 100 batang sepanjang hidup',
                },
                {
                  value: 0,
                  label: 'Tidak (< 100 batang)',
                  description: 'Tidak pernah atau kurang dari 100 batang sepanjang hidup',
                },
              ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-border">
              <SegmentedControl<0 | 1>
                name="Fruits"
                legend={FEATURE_METADATA.Fruits.labelId}
                required
                value={draft.Fruits}
                onChange={(val) => {
                  updateDraft('Fruits', val)
                  setStepErrors((prev) => ({ ...prev, Fruits: undefined }))
                }}
                helperText="Konsumsi buah ≥ 1 kali sehari."
                error={stepErrors.Fruits}
                headerExtra={
                  <InfoTooltip
                    label="Penjelasan Fruits"
                    content={FEATURE_METADATA.Fruits.tooltipNote}
                  />
                }
                options={[
                  { value: 1, label: 'Ya' },
                  { value: 0, label: 'Tidak' },
                ]}
              />

              <SegmentedControl<0 | 1>
                name="Veggies"
                legend={FEATURE_METADATA.Veggies.labelId}
                required
                value={draft.Veggies}
                onChange={(val) => {
                  updateDraft('Veggies', val)
                  setStepErrors((prev) => ({ ...prev, Veggies: undefined }))
                }}
                helperText="Konsumsi sayuran ≥ 1 kali sehari."
                error={stepErrors.Veggies}
                headerExtra={
                  <InfoTooltip
                    label="Penjelasan Veggies"
                    content={FEATURE_METADATA.Veggies.tooltipNote}
                  />
                }
                options={[
                  { value: 1, label: 'Ya' },
                  { value: 0, label: 'Tidak' },
                ]}
              />
            </div>

            <div className="pt-2 border-t border-border">
              <SegmentedControl<0 | 1>
                name="HvyAlcoholConsump"
                legend={FEATURE_METADATA.HvyAlcoholConsump.labelId}
                required
                value={draft.HvyAlcoholConsump}
                onChange={(val) => {
                  updateDraft('HvyAlcoholConsump', val)
                  setStepErrors((prev) => ({ ...prev, HvyAlcoholConsump: undefined }))
                }}
                helperText={FEATURE_METADATA.HvyAlcoholConsump.brfssDefinition}
                error={stepErrors.HvyAlcoholConsump}
                headerExtra={
                  <InfoTooltip
                    label="Penjelasan HvyAlcoholConsump"
                    content={FEATURE_METADATA.HvyAlcoholConsump.tooltipNote}
                  />
                }
                options={[
                  { value: 1, label: 'Ya', description: 'Pria ≥14 atau wanita ≥7 minuman/minggu' },
                  { value: 0, label: 'Tidak', description: 'Di bawah ambang konsumsi alkohol berat' },
                ]}
              />
            </div>
          </div>
        )}

        {/* STEP 3: Kondisi Kesehatan & Mobilitas */}
        {activeStep === 3 && (
          <div className="flex flex-col gap-6">
            <div className="pb-4 border-b border-border">
              <h2 className="font-headline text-[19px] font-semibold text-ink">
                Kondisi kesehatan dan mobilitas
              </h2>
              <p className="text-[14px] text-ink-secondary mt-1">
                Penilaian subjektif kesehatan umum, jumlah hari tidak fit dalam 30 hari terakhir, dan keterbatasan mobilitas.
              </p>
            </div>

            <SelectField
              id="field-genhlth"
              label={FEATURE_METADATA.GenHlth.labelId}
              required
              value={draft.GenHlth}
              onChange={(val) => {
                updateDraft('GenHlth', val as 1 | 2 | 3 | 4 | 5 | null)
                setStepErrors((prev) => ({ ...prev, GenHlth: undefined }))
              }}
              options={BRFSS_GENHLTH_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              placeholder="Pilih skala 1 sampai 5"
              helperText={FEATURE_METADATA.GenHlth.brfssDefinition}
              error={stepErrors.GenHlth}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan GenHlth"
                  content={FEATURE_METADATA.GenHlth.tooltipNote}
                />
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <NumberStepperField
                id="field-physhlth"
                label="Hari kesehatan fisik tidak baik"
                required
                value={draft.PhysHlth}
                onChange={(raw) => {
                  updateDraft('PhysHlth', raw)
                  setStepErrors((prev) => ({ ...prev, PhysHlth: undefined }))
                }}
                min={DAYS_RANGE.min}
                max={DAYS_RANGE.max}
                step={1}
                unit={DAYS_RANGE.unit}
                placeholder="0"
                helperText="Dalam 30 hari terakhir (0–30 hari)."
                error={stepErrors.PhysHlth}
                headerExtra={
                  <InfoTooltip
                    label="Penjelasan PhysHlth"
                    content={FEATURE_METADATA.PhysHlth.brfssDefinition}
                  />
                }
              />

              <NumberStepperField
                id="field-menthlth"
                label="Hari kesehatan mental tidak baik"
                required
                value={draft.MentHlth}
                onChange={(raw) => {
                  updateDraft('MentHlth', raw)
                  setStepErrors((prev) => ({ ...prev, MentHlth: undefined }))
                }}
                min={DAYS_RANGE.min}
                max={DAYS_RANGE.max}
                step={1}
                unit={DAYS_RANGE.unit}
                placeholder="0"
                helperText="Dalam 30 hari terakhir (0–30 hari)."
                error={stepErrors.MentHlth}
                headerExtra={
                  <InfoTooltip
                    label="Penjelasan MentHlth"
                    content={FEATURE_METADATA.MentHlth.brfssDefinition}
                  />
                }
              />
            </div>

            <SegmentedControl<0 | 1>
              name="DiffWalk"
              legend={FEATURE_METADATA.DiffWalk.labelId}
              required
              value={draft.DiffWalk}
              onChange={(val) => {
                updateDraft('DiffWalk', val)
                setStepErrors((prev) => ({ ...prev, DiffWalk: undefined }))
              }}
              helperText={FEATURE_METADATA.DiffWalk.brfssDefinition}
              error={stepErrors.DiffWalk}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan DiffWalk"
                  content={FEATURE_METADATA.DiffWalk.tooltipNote}
                />
              }
              options={[
                {
                  value: 1,
                  label: 'Ya',
                  description: 'Mengalami kesulitan serius saat berjalan atau menaiki tangga',
                },
                {
                  value: 0,
                  label: 'Tidak',
                  description: 'Tidak mengalami kesulitan serius saat berjalan atau menaiki tangga',
                },
              ]}
            />
          </div>
        )}

        {/* STEP 4: Riwayat Tekanan Darah */}
        {activeStep === 4 && (
          <div className="flex flex-col gap-6">
            <div className="pb-4 border-b border-border">
              <h2 className="font-headline text-[19px] font-semibold text-ink">
                Riwayat tekanan darah tinggi
              </h2>
              <p className="text-[14px] text-ink-secondary mt-1">
                Indikator terakhir sebelum meninjau seluruh 13 fitur dan menjalankan inferensi model.
              </p>
            </div>

            <SegmentedControl<0 | 1>
              name="HighBP"
              legend={FEATURE_METADATA.HighBP.labelId}
              required
              value={draft.HighBP}
              onChange={(val) => {
                updateDraft('HighBP', val)
                setStepErrors((prev) => ({ ...prev, HighBP: undefined }))
              }}
              helperText={FEATURE_METADATA.HighBP.brfssDefinition}
              error={stepErrors.HighBP}
              headerExtra={
                <InfoTooltip
                  label="Penjelasan HighBP"
                  content={FEATURE_METADATA.HighBP.tooltipNote}
                />
              }
              options={[
                {
                  value: 1,
                  label: 'Ya',
                  description: 'Pernah diberi tahu tenaga kesehatan memiliki tekanan darah tinggi',
                },
                {
                  value: 0,
                  label: 'Tidak',
                  description: 'Belum pernah diberi tahu memiliki tekanan darah tinggi',
                },
              ]}
            />
          </div>
        )}

        <div className="pt-6 border-t border-border flex items-center justify-between gap-4">
          <Button variant="secondary" onClick={handleBack} disabled={activeStep === 1}>
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Kembali</span>
          </Button>

          <Button type="submit" variant="primary">
            <span>{activeStep === 4 ? 'Tinjau Jawaban' : 'Lanjut'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </form>

      <DisclaimerNotice variant="info" title="Catatan penggunaan kuesioner">
        Kuesioner ini bukan pemeriksaan medis dan tidak menyimpan data kesehatan Anda secara
        permanen. Jawaban hanya disimpan sementara di sesi browser untuk diproses oleh model.
      </DisclaimerNotice>
    </div>
  )
}
