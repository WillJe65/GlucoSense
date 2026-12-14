import * as React from 'react'
import {
  EMPTY_SCREENING_DRAFT,
  featuresToDraft,
} from '@/config/featureSchema'
import { RUNTIME_CONFIG } from '@/config/runtimeConfig'
import { SAMPLE_PROFILE_FEATURES } from '@/services/mockFixtures'
import {
  predictionService,
  simulationService,
} from '@/services/predictionService'
import type {
  ModelFeatures,
  PredictionMode,
  PredictionResponse,
  ScreeningDraft,
  SimulatableFeatureKey,
  SimulationResponse,
} from '@/types/glucosense'

interface GlucoSenseState {
  runtimeMode: PredictionMode
  draft: ScreeningDraft
  activeStep: 1 | 2 | 3 | 4
  baselineFeatures: ModelFeatures | null
  baselinePrediction: PredictionResponse | null
  scenarioFeatures: ModelFeatures | null
  lastSimulatedFeatures: ModelFeatures | null
  simulationResult: SimulationResponse | null
  isPredicting: boolean
  predictionError: string | null
  isSimulating: boolean
  simulationError: string | null
}

interface GlucoSenseContextValue extends GlucoSenseState {
  updateDraft: <K extends keyof ScreeningDraft>(key: K, value: ScreeningDraft[K]) => void
  setDraft: (draft: ScreeningDraft) => void
  setActiveStep: (step: 1 | 2 | 3 | 4) => void
  resetScreening: () => void
  submitPrediction: (features: ModelFeatures) => Promise<boolean>
  updateScenarioFeature: <K extends SimulatableFeatureKey>(
    key: K,
    value: ModelFeatures[K],
  ) => void
  runSimulation: () => Promise<void>
  resetScenario: () => Promise<void>
  loadSampleSession: () => Promise<boolean>
}

// Bumped session key to v2 for the 13-feature final model schema
const SESSION_KEY = 'glucosense_session_v2_13f'

const GlucoSenseContext = React.createContext<GlucoSenseContextValue | null>(null)

function readInitialSession(): Partial<GlucoSenseState> {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Partial<GlucoSenseState>
  } catch {
    return {}
  }
}

export function GlucoSenseProvider({ children }: { children: React.ReactNode }) {
  const persisted = React.useMemo(() => readInitialSession(), [])

  const [draft, setDraftState] = React.useState<ScreeningDraft>(
    persisted.draft ?? EMPTY_SCREENING_DRAFT,
  )
  const [activeStep, setActiveStep] = React.useState<1 | 2 | 3 | 4>(
    persisted.activeStep ?? 1,
  )
  const [baselineFeatures, setBaselineFeatures] =
    React.useState<ModelFeatures | null>(persisted.baselineFeatures ?? null)
  const [baselinePrediction, setBaselinePrediction] =
    React.useState<PredictionResponse | null>(persisted.baselinePrediction ?? null)
  const [scenarioFeatures, setScenarioFeatures] =
    React.useState<ModelFeatures | null>(persisted.scenarioFeatures ?? null)
  const [lastSimulatedFeatures, setLastSimulatedFeatures] =
    React.useState<ModelFeatures | null>(persisted.lastSimulatedFeatures ?? null)
  const [simulationResult, setSimulationResult] =
    React.useState<SimulationResponse | null>(persisted.simulationResult ?? null)

  const [isPredicting, setIsPredicting] = React.useState(false)
  const [predictionError, setPredictionError] = React.useState<string | null>(null)
  const [isSimulating, setIsSimulating] = React.useState(false)
  const [simulationError, setSimulationError] = React.useState<string | null>(null)

  const submitLockRef = React.useRef(false)

  React.useEffect(() => {
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          draft,
          activeStep,
          baselineFeatures,
          baselinePrediction,
          scenarioFeatures,
          lastSimulatedFeatures,
          simulationResult,
        }),
      )
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }, [
    draft,
    activeStep,
    baselineFeatures,
    baselinePrediction,
    scenarioFeatures,
    lastSimulatedFeatures,
    simulationResult,
  ])

  const updateDraft = React.useCallback(
    <K extends keyof ScreeningDraft>(key: K, value: ScreeningDraft[K]) => {
      setDraftState((prev) => ({ ...prev, [key]: value }))
    },
    [],
  )

  const setDraft = React.useCallback((next: ScreeningDraft) => {
    setDraftState(next)
  }, [])

  const resetScreening = React.useCallback(() => {
    setDraftState(EMPTY_SCREENING_DRAFT)
    setActiveStep(1)
    setBaselineFeatures(null)
    setBaselinePrediction(null)
    setScenarioFeatures(null)
    setLastSimulatedFeatures(null)
    setSimulationResult(null)
    setPredictionError(null)
    setSimulationError(null)
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // ignore
    }
  }, [])

  const submitPrediction = React.useCallback(
    async (features: ModelFeatures): Promise<boolean> => {
      if (submitLockRef.current) return false
      submitLockRef.current = true
      setIsPredicting(true)
      setPredictionError(null)

      try {
        const result = await predictionService.predict(features)
        setBaselineFeatures(features)
        setBaselinePrediction(result)
        setScenarioFeatures({ ...features })
        setLastSimulatedFeatures(null)
        setSimulationResult(null)
        setSimulationError(null)
        return true
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Terjadi gangguan saat memproses estimasi model. Silakan coba lagi.'
        setPredictionError(msg)
        return false
      } finally {
        setIsPredicting(false)
        submitLockRef.current = false
      }
    },
    [],
  )

  const updateScenarioFeature = React.useCallback(
    <K extends SimulatableFeatureKey>(key: K, value: ModelFeatures[K]) => {
      setScenarioFeatures((prev) => {
        if (!prev) return prev
        return { ...prev, [key]: value }
      })
    },
    [],
  )

  const runSimulation = React.useCallback(async () => {
    if (!baselineFeatures || !scenarioFeatures) return
    setIsSimulating(true)
    setSimulationError(null)

    try {
      const response = await simulationService.simulate({
        baseline_features: baselineFeatures,
        scenario_features: scenarioFeatures,
      })
      setLastSimulatedFeatures({ ...scenarioFeatures })
      setSimulationResult(response)
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal menjalankan simulasi What-If. Silakan coba kembali.'
      setSimulationError(msg)
    } finally {
      setIsSimulating(false)
    }
  }, [baselineFeatures, scenarioFeatures])

  const resetScenario = React.useCallback(async () => {
    if (!baselineFeatures) return
    const resetCopy = { ...baselineFeatures }
    setScenarioFeatures(resetCopy)
    setLastSimulatedFeatures(null)
    setSimulationResult(null)
    setSimulationError(null)
  }, [baselineFeatures])

  const loadSampleSession = React.useCallback(async (): Promise<boolean> => {
    const sampleDraft = featuresToDraft(SAMPLE_PROFILE_FEATURES)
    setDraftState(sampleDraft)
    setActiveStep(4)
    return submitPrediction(SAMPLE_PROFILE_FEATURES)
  }, [submitPrediction])

  const value: GlucoSenseContextValue = {
    runtimeMode: RUNTIME_CONFIG.predictionMode,
    draft,
    activeStep,
    baselineFeatures,
    baselinePrediction,
    scenarioFeatures,
    lastSimulatedFeatures,
    simulationResult,
    isPredicting,
    predictionError,
    isSimulating,
    simulationError,
    updateDraft,
    setDraft,
    setActiveStep,
    resetScreening,
    submitPrediction,
    updateScenarioFeature,
    runSimulation,
    resetScenario,
    loadSampleSession,
  }

  return (
    <GlucoSenseContext.Provider value={value}>
      {children}
    </GlucoSenseContext.Provider>
  )
}

export function useGlucoSense(): GlucoSenseContextValue {
  const ctx = React.useContext(GlucoSenseContext)
  if (!ctx) {
    throw new Error('useGlucoSense must be used inside GlucoSenseProvider')
  }
  return ctx
}
