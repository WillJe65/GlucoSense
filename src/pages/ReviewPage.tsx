import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Loader2,
} from 'lucide-react'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Stepper } from '@/components/ui/Stepper'
import {
  DisclaimerNotice,
  EmptyState,
  ErrorState,
  ModelStatusBadge,
} from '@/components/ui/StatusFeedback'
import {
  FEATURE_METADATA,
  draftToFeatures,
  formatFeatureValue,
} from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'
import { SCREENING_STEPS } from '@/pages/ScreeningPage'
import type { ModelFeatureKey } from '@/types/glucosense'

const REVIEW_GROUPS: Array<{
  section: 1 | 2 | 3 | 4
  title: string
  keys: ModelFeatureKey[]
}> = [
  { section: 1, title: 'Profil Dasar & Antropometri', keys: ['Age', 'Sex', 'BMI'] },
  {
    section: 2,
    title: 'Gaya Hidup & Pola Makan',
    keys: ['PhysActivity', 'Smoker', 'Fruits', 'Veggies', 'HvyAlcoholConsump'],
  },
  {
    section: 3,
    title: 'Kondisi Kesehatan & Mobilitas',
    keys: ['GenHlth', 'PhysHlth', 'MentHlth', 'DiffWalk'],
  },
  { section: 4, title: 'Riwayat Tekanan Darah', keys: ['HighBP'] },
]

export function ReviewPage() {
  const navigate = useNavigate()
  const {
    runtimeMode,
    draft,
    setActiveStep,
    submitPrediction,
    isPredicting,
    predictionError,
  } = useGlucoSense()

  const encodedFeatures = draftToFeatures(draft)

  function handleEditSection(section: 1 | 2 | 3 | 4) {
    setActiveStep(section)
    navigate('/screening')
  }

  async function handleConfirmSubmit() {
    if (!encodedFeatures || isPredicting) return
    const ok = await submitPrediction(encodedFeatures)
    if (ok) {
      navigate('/result')
    }
  }

  if (!encodedFeatures) {
    return (
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-surface-in">
        <EmptyState
          icon={<ClipboardCheck className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />}
          title="Jawaban kuesioner belum lengkap"
          description="Beberapa dari 13 indikator wajib pada kuesioner belum terisi atau belum valid. Silakan lengkapi seluruh bagian terlebih dahulu."
          action={
            <Link to="/screening" className={buttonClasses({ variant: 'primary' })}>
              Kembali ke Kuesioner
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-6 animate-surface-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[28px] sm:text-[30px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
            Tinjau jawaban kuesioner
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-secondary">
            <ModelStatusBadge mode={runtimeMode} variant="quiet" />
            <span>Periksa seluruh 13 nilai indikator sebelum dikirim ke layanan model</span>
          </div>
        </div>
      </header>

      <Stepper
        steps={SCREENING_STEPS}
        currentStep={5}
        completedSteps={[1, 2, 3, 4]}
        onStepSelect={(stepId) => {
          if (stepId >= 1 && stepId <= 4) {
            handleEditSection(stepId as 1 | 2 | 3 | 4)
          }
        }}
      />

      {predictionError && (
        <ErrorState
          title="Gagal memproses jawaban"
          message={predictionError}
          onRetry={handleConfirmSubmit}
        />
      )}

      <div className="bg-surface border border-border rounded-lg shadow-[var(--shadow-subtle)] divide-y divide-border overflow-hidden">
        {REVIEW_GROUPS.map((group) => (
          <section key={group.section} className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                {group.section}. {group.title}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditSection(group.section)}
                disabled={isPredicting}
              >
                <Edit3 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Edit</span>
              </Button>
            </div>

            <dl className="divide-y divide-border/70">
              {group.keys.map((key) => {
                const meta = FEATURE_METADATA[key]
                const rawVal = encodedFeatures[key]
                return (
                  <div
                    key={key}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                  >
                    <dt className="text-[14px] text-ink-secondary">{meta.labelId}</dt>
                    <dd className="flex items-center gap-2.5">
                      <span className="text-[14px] font-semibold text-ink">
                        {formatFeatureValue(key, rawVal)}
                      </span>
                      <span
                        className="num-mono text-[12px] text-ink-secondary bg-surface-low border border-border px-2 py-0.5 rounded-sm"
                        title="Kode fitur yang dikirim ke model HistGradientBoosting"
                      >
                        {key}={rawVal}
                      </span>
                    </dd>
                  </div>
                )
              })}
            </dl>
          </section>
        ))}

        <div className="p-5 sm:p-6 bg-surface-low flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Link
            to="/screening"
            className={buttonClasses({
              variant: 'secondary',
              className: isPredicting ? 'pointer-events-none opacity-60' : '',
            })}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Kembali ke Kuesioner</span>
          </Link>

          <Button
            variant="primary"
            onClick={handleConfirmSubmit}
            disabled={isPredicting}
            aria-busy={isPredicting}
          >
            {isPredicting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                <span>Memproses Jawaban...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Proses Jawaban</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <DisclaimerNotice variant="warning" title="Konfirmasi sifat hasil estimasi">
        {runtimeMode === 'mock'
          ? 'Saat ini aplikasi berjalan dalam mode DEMO / DATA SIMULASI. Hasil yang ditampilkan hanya bersifat ilustratif.'
          : 'Jawaban akan dikirim ke model HistGradientBoosting (CDC BRFSS 2015) yang berjalan di backend lokal. Keluaran merupakan estimasi label survei, bukan diagnosis klinis.'}
      </DisclaimerNotice>
    </div>
  )
}
