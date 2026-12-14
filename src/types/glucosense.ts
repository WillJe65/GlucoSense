export type PredictionMode = 'mock' | 'api'

/**
 * 13 Non-Invasive Features locked by the final HistGradientBoosting model
 * from WillJe65/GlucoSense (konfigurasi_model.json).
 */
export type ModelFeatureKey =
  | 'Age'
  | 'Sex'
  | 'BMI'
  | 'Smoker'
  | 'PhysActivity'
  | 'Fruits'
  | 'Veggies'
  | 'HvyAlcoholConsump'
  | 'GenHlth'
  | 'PhysHlth'
  | 'MentHlth'
  | 'DiffWalk'
  | 'HighBP'

export type SimulatableFeatureKey = 'BMI' | 'PhysActivity' | 'Fruits' | 'Veggies'

/**
 * Exact numerical feature vector sent to the inference API.
 * Mirrors the exact 13 columns and encoding used in model_histgradientboosting.joblib.
 */
export interface ModelFeatures {
  Age: number // 1..13 BRFSS age category
  Sex: 0 | 1 // 0 = Perempuan, 1 = Laki-laki
  BMI: number // 12..98 kg/m^2
  Smoker: 0 | 1 // >= 100 cigarettes lifetime
  PhysActivity: 0 | 1 // Physical activity past 30 days outside job
  Fruits: 0 | 1 // Fruit >= 1 time/day
  Veggies: 0 | 1 // Vegetables >= 1 time/day
  HvyAlcoholConsump: 0 | 1 // Heavy alcohol consumption (M>=14, F>=7/wk)
  GenHlth: 1 | 2 | 3 | 4 | 5 // 1 Excellent .. 5 Poor
  PhysHlth: number // 0..30 days physical health not good
  MentHlth: number // 0..30 days mental health not good
  DiffWalk: 0 | 1 // Serious difficulty walking/climbing stairs
  HighBP: 0 | 1 // Told have high blood pressure
}

/**
 * Questionnaire draft state during multi-step completion.
 */
export interface ScreeningDraft {
  Age: number | null
  Sex: 0 | 1 | null
  BMI: string
  Smoker: 0 | 1 | null
  PhysActivity: 0 | 1 | null
  Fruits: 0 | 1 | null
  Veggies: 0 | 1 | null
  HvyAlcoholConsump: 0 | 1 | null
  GenHlth: 1 | 2 | 3 | 4 | 5 | null
  PhysHlth: string
  MentHlth: string
  DiffWalk: 0 | 1 | null
  HighBP: 0 | 1 | null
}

/**
 * Prediction API response contract (PRD Section 11.4).
 */
export interface PredictionResponse {
  prediction_label: 0 | 1
  probabilities?: {
    '0': number
    '1': number
  } | null
  threshold?: number | null
  model_name?: string | null
  model_version?: string | null
  mode: PredictionMode
  schema_profile?: string
  generated_at?: string
}

export interface SimulationRequest {
  baseline_features: ModelFeatures
  scenario_features: ModelFeatures
}

export interface SimulationResponse {
  baseline: PredictionResponse
  scenario: PredictionResponse
  probability_delta_pp: number | null
  mode: PredictionMode
}

export interface GlobalFeatureImportanceItem {
  feature: ModelFeatureKey
  label_id: string
  importance: number
  std?: number
  rank: number
}

export interface GlobalExplanationResponse {
  method: string
  description: string
  is_available: boolean
  mode: PredictionMode
  items: GlobalFeatureImportanceItem[]
}

export interface LocalContributionItem {
  feature: ModelFeatureKey
  label_id: string
  formatted_value: string
  contribution: number
  direction: 'toward_label_1' | 'toward_label_0' | 'neutral'
}

export interface LocalExplanationResponse {
  method: string
  base_value: number | null
  is_available: boolean
  mode: PredictionMode
  items: LocalContributionItem[]
}
