import type { PredictionMode } from '@/types/glucosense'

const rawMode = (import.meta.env.VITE_PREDICTION_MODE ?? 'mock').toString().trim().toLowerCase()
const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').toString().trim().replace(/\/+$/, '')

export const RUNTIME_CONFIG: {
  predictionMode: PredictionMode
  apiBaseUrl: string
  endpoints: {
    predict: string
    simulate: string
    globalExplanation: string
    localExplanation: string
  }
} = {
  predictionMode: rawMode === 'api' ? 'api' : 'mock',
  apiBaseUrl: rawBaseUrl,
  endpoints: {
    predict: '/api/predict',
    simulate: '/api/simulate',
    globalExplanation: '/api/explanations/global',
    localExplanation: '/api/explanations/local',
  },
}
