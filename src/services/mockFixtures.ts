import {
  FEATURE_METADATA,
  SCHEMA_CONFIG,
  formatFeatureValue,
} from '@/config/featureSchema'
import type {
  GlobalExplanationResponse,
  LocalContributionItem,
  LocalExplanationResponse,
  ModelFeatureKey,
  ModelFeatures,
  PredictionResponse,
  SimulationRequest,
  SimulationResponse,
} from '@/types/glucosense'

/**
 * SINGLE CENTRALIZED DEMO / MOCK FIXTURE MODULE (PRD 11.2 & AC-05)
 * Digunakan hanya ketika VITE_PREDICTION_MODE=mock.
 * Ketika VITE_PREDICTION_MODE=api, aplikasi menggunakan backend FastAPI dengan
 * model_histgradientboosting.joblib asli tanpa fallback diam-diam ke file ini.
 */

export const SAMPLE_PROFILE_FEATURES: ModelFeatures = {
  Age: 9, // 60–64 tahun (sama dengan profil uji di notebook modeling_3_algoritma.ipynb)
  Sex: 1, // Laki-laki
  BMI: 33.0,
  Smoker: 1,
  PhysActivity: 0,
  Fruits: 0,
  Veggies: 0,
  HvyAlcoholConsump: 0,
  GenHlth: 4, // Cukup / Kurang Baik (Fair)
  PhysHlth: 5,
  MentHlth: 2,
  DiffWalk: 0,
  HighBP: 1,
}

export const DEMO_THRESHOLD = SCHEMA_CONFIG.selectedModel.threshold
export const DEMO_MODEL_LABEL = 'Demo Mock Adapter (Mode Simulasi)'
export const DEMO_MODEL_VERSION = 'demo-fixture-13f'

const DEMO_GLOBAL_WEIGHTS: Array<{
  feature: ModelFeatureKey
  importance: number
}> = [
  { feature: 'GenHlth', importance: 0.0724 },
  { feature: 'Age', importance: 0.0521 },
  { feature: 'BMI', importance: 0.0439 },
  { feature: 'HighBP', importance: 0.0274 },
  { feature: 'HvyAlcoholConsump', importance: 0.0051 },
  { feature: 'Sex', importance: 0.003 },
  { feature: 'DiffWalk', importance: 0.0023 },
  { feature: 'MentHlth', importance: 0.0012 },
  { feature: 'Veggies', importance: 0.0003 },
  { feature: 'PhysHlth', importance: 0.0001 },
  { feature: 'Fruits', importance: 0.0001 },
  { feature: 'Smoker', importance: 0.0 },
  { feature: 'PhysActivity', importance: 0.0 },
]

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z))
}

function computeDemoContributions(features: ModelFeatures): {
  probability1: number
  baseProbability: number
  contributions: LocalContributionItem[]
} {
  const baseLogit = -1.72 // ~15.2% prevalensi kelas 1 BRFSS
  const baseProbability = Number(sigmoid(baseLogit).toFixed(4))

  const rawDeltas: Record<ModelFeatureKey, number> = {
    GenHlth: (features.GenHlth - 2.6) * 0.48,
    Age: (features.Age - 8.1) * 0.14,
    BMI: (features.BMI - 28.7) * 0.065,
    HighBP: features.HighBP === 1 ? 0.56 : -0.35,
    HvyAlcoholConsump: features.HvyAlcoholConsump === 1 ? -0.45 : 0.03,
    Sex: features.Sex === 1 ? 0.14 : -0.11,
    DiffWalk: features.DiffWalk === 1 ? 0.25 : -0.06,
    MentHlth: (features.MentHlth - 3.5) * -0.006,
    PhysHlth: (features.PhysHlth - 4.7) * 0.004,
    Veggies: features.Veggies === 1 ? -0.05 : 0.04,
    Fruits: features.Fruits === 1 ? -0.04 : 0.03,
    PhysActivity: features.PhysActivity === 1 ? -0.08 : 0.06,
    Smoker: features.Smoker === 1 ? 0.04 : -0.03,
  }

  const totalLogit =
    baseLogit + Object.values(rawDeltas).reduce((acc, v) => acc + v, 0)
  const probability1 = clamp(Number(sigmoid(totalLogit).toFixed(4)), 0.01, 0.96)

  const probShift = probability1 - baseProbability
  const rawSum = Object.values(rawDeltas).reduce((acc, v) => acc + v, 0)
  const scale = Math.abs(rawSum) > 0.001 ? probShift / rawSum : 0.12

  const items: LocalContributionItem[] = (
    Object.keys(rawDeltas) as ModelFeatureKey[]
  )
    .map((key) => {
      const scaled = Number((rawDeltas[key] * Math.min(Math.abs(scale), 0.24)).toFixed(4))
      const direction: LocalContributionItem['direction'] =
        scaled > 0.002
          ? 'toward_label_1'
          : scaled < -0.002
            ? 'toward_label_0'
            : 'neutral'

      return {
        feature: key,
        label_id: FEATURE_METADATA[key].labelId,
        formatted_value: formatFeatureValue(key, features[key]),
        contribution: scaled,
        direction,
      }
    })
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))

  return {
    probability1,
    baseProbability,
    contributions: items,
  }
}

export function buildDemoPrediction(features: ModelFeatures): PredictionResponse {
  const { probability1 } = computeDemoContributions(features)
  const probability0 = Number((1 - probability1).toFixed(4))
  const label: 0 | 1 = probability1 >= DEMO_THRESHOLD ? 1 : 0

  return {
    prediction_label: label,
    probabilities: {
      '0': probability0,
      '1': probability1,
    },
    threshold: DEMO_THRESHOLD,
    model_name: DEMO_MODEL_LABEL,
    model_version: DEMO_MODEL_VERSION,
    mode: 'mock',
    schema_profile: SCHEMA_CONFIG.profileName,
    generated_at: new Date().toISOString(),
  }
}

export function buildDemoSimulation(
  request: SimulationRequest,
): SimulationResponse {
  const baseline = buildDemoPrediction(request.baseline_features)
  const scenario = buildDemoPrediction(request.scenario_features)

  const deltaPp =
    baseline.probabilities && scenario.probabilities
      ? Number(
          ((scenario.probabilities['1'] - baseline.probabilities['1']) * 100).toFixed(1),
        )
      : null

  return {
    baseline,
    scenario,
    probability_delta_pp: deltaPp,
    mode: 'mock',
  }
}

export function buildDemoGlobalExplanation(): GlobalExplanationResponse {
  return {
    method: 'Ilustrasi Permutation Importance (Mode DEMO)',
    description:
      'Menampilkan struktur visualisasi Permutation Importance dalam mode DEMO. Aktifkan VITE_PREDICTION_MODE=api untuk mengambil data langsung dari backend model HistGradientBoosting.',
    is_available: true,
    mode: 'mock',
    items: DEMO_GLOBAL_WEIGHTS.map((entry, idx) => ({
      feature: entry.feature,
      label_id: FEATURE_METADATA[entry.feature].labelId,
      importance: entry.importance,
      rank: idx + 1,
    })),
  }
}

export function buildDemoLocalExplanation(
  features: ModelFeatures,
): LocalExplanationResponse {
  const { baseProbability, contributions } = computeDemoContributions(features)

  return {
    method: 'Ilustrasi Kontribusi Lokal (Mode DEMO)',
    base_value: baseProbability,
    is_available: true,
    mode: 'mock',
    items: contributions,
  }
}
