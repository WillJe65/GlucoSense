import { RUNTIME_CONFIG } from '@/config/runtimeConfig'
import {
  buildDemoGlobalExplanation,
  buildDemoLocalExplanation,
  buildDemoPrediction,
  buildDemoSimulation,
} from '@/services/mockFixtures'
import type {
  GlobalExplanationResponse,
  LocalExplanationResponse,
  ModelFeatures,
  PredictionResponse,
  SimulationRequest,
  SimulationResponse,
} from '@/types/glucosense'

export class ServiceError extends Error {
  readonly code: 'NETWORK_ERROR' | 'INVALID_RESPONSE' | 'API_UNCONFIGURED' | 'HTTP_ERROR'

  constructor(
    message: string,
    code: 'NETWORK_ERROR' | 'INVALID_RESPONSE' | 'API_UNCONFIGURED' | 'HTTP_ERROR',
  ) {
    super(message)
    this.name = 'ServiceError'
    this.code = code
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function resolveApiUrl(path: string): string {
  // Supports both explicit VITE_API_BASE_URL (e.g. http://localhost:8000) and same-origin proxy ("")
  return `${RUNTIME_CONFIG.apiBaseUrl}${path}`
}

function validatePredictionPayload(raw: unknown): PredictionResponse {
  if (!raw || typeof raw !== 'object') {
    throw new ServiceError(
      'Respons dari layanan prediksi tidak valid atau tidak lengkap.',
      'INVALID_RESPONSE',
    )
  }

  const obj = raw as Record<string, unknown>
  if (obj.prediction_label !== 0 && obj.prediction_label !== 1) {
    throw new ServiceError(
      'Respons layanan tidak memuat prediction_label (0 atau 1) yang valid.',
      'INVALID_RESPONSE',
    )
  }

  let probabilities: PredictionResponse['probabilities'] = null
  if (obj.probabilities && typeof obj.probabilities === 'object') {
    const p = obj.probabilities as Record<string, unknown>
    if (
      typeof p['0'] === 'number' &&
      typeof p['1'] === 'number' &&
      Number.isFinite(p['0']) &&
      Number.isFinite(p['1']) &&
      p['0'] >= 0 &&
      p['0'] <= 1 &&
      p['1'] >= 0 &&
      p['1'] <= 1
    ) {
      probabilities = { '0': p['0'], '1': p['1'] }
    }
  }

  return {
    prediction_label: obj.prediction_label,
    probabilities,
    threshold:
      typeof obj.threshold === 'number' && Number.isFinite(obj.threshold)
        ? obj.threshold
        : null,
    model_name: typeof obj.model_name === 'string' ? obj.model_name : null,
    model_version: typeof obj.model_version === 'string' ? obj.model_version : null,
    mode: 'api',
    schema_profile:
      typeof obj.schema_profile === 'string' ? obj.schema_profile : undefined,
    generated_at:
      typeof obj.generated_at === 'string'
        ? obj.generated_at
        : new Date().toISOString(),
  }
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    })
  } catch {
    throw new ServiceError(
      'Layanan model tidak dapat dihubungi. Pastikan server backend FastAPI sedang berjalan.',
      'NETWORK_ERROR',
    )
  }

  if (!response.ok) {
    let detail = ''
    try {
      const errBody = (await response.json()) as { detail?: unknown }
      if (typeof errBody.detail === 'string') {
        detail = ` (${errBody.detail})`
      }
    } catch {
      // ignore non-json error body
    }
    throw new ServiceError(
      `Layanan model mengembalikan status kesalahan ${response.status}${detail}. Silakan coba kembali.`,
      'HTTP_ERROR',
    )
  }

  try {
    return await response.json()
  } catch {
    throw new ServiceError(
      'Format data yang diterima dari layanan model tidak dapat dibaca.',
      'INVALID_RESPONSE',
    )
  }
}

/* -------------------------------------------------------------------------- */
/* predictionService                                                          */
/* -------------------------------------------------------------------------- */
export const predictionService = {
  async predict(features: ModelFeatures): Promise<PredictionResponse> {
    if (RUNTIME_CONFIG.predictionMode === 'mock') {
      await delay(280)
      return buildDemoPrediction(features)
    }

    // Strict API mode: NEVER silently fallback to mock on error (PRD 9.2 & 11.2)
    const raw = await fetchJson(resolveApiUrl(RUNTIME_CONFIG.endpoints.predict), {
      method: 'POST',
      body: JSON.stringify({ features }),
    })
    return validatePredictionPayload(raw)
  },
}

/* -------------------------------------------------------------------------- */
/* simulationService                                                          */
/* -------------------------------------------------------------------------- */
export const simulationService = {
  async simulate(request: SimulationRequest): Promise<SimulationResponse> {
    if (RUNTIME_CONFIG.predictionMode === 'mock') {
      await delay(220)
      return buildDemoSimulation(request)
    }

    const raw = await fetchJson(resolveApiUrl(RUNTIME_CONFIG.endpoints.simulate), {
      method: 'POST',
      body: JSON.stringify(request),
    })

    if (!raw || typeof raw !== 'object') {
      throw new ServiceError(
        'Respons simulasi What-If dari layanan tidak lengkap.',
        'INVALID_RESPONSE',
      )
    }

    const obj = raw as Record<string, unknown>
    const baseline = validatePredictionPayload(obj.baseline)
    const scenario = validatePredictionPayload(obj.scenario)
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
      mode: 'api',
    }
  },
}

/* -------------------------------------------------------------------------- */
/* explanationService                                                         */
/* -------------------------------------------------------------------------- */
export const explanationService = {
  async getGlobalExplanation(): Promise<GlobalExplanationResponse> {
    if (RUNTIME_CONFIG.predictionMode === 'mock') {
      await delay(180)
      return buildDemoGlobalExplanation()
    }

    const raw = await fetchJson(
      resolveApiUrl(RUNTIME_CONFIG.endpoints.globalExplanation),
      { method: 'GET' },
    )
    if (!raw || typeof raw !== 'object') {
      throw new ServiceError(
        'Data Global Feature Importance dari backend belum tersedia.',
        'INVALID_RESPONSE',
      )
    }
    return raw as GlobalExplanationResponse
  },

  async getLocalExplanation(
    features: ModelFeatures,
  ): Promise<LocalExplanationResponse> {
    if (RUNTIME_CONFIG.predictionMode === 'mock') {
      await delay(200)
      return buildDemoLocalExplanation(features)
    }

    const raw = await fetchJson(
      resolveApiUrl(RUNTIME_CONFIG.endpoints.localExplanation),
      {
        method: 'POST',
        body: JSON.stringify({ features }),
      },
    )
    if (!raw || typeof raw !== 'object') {
      throw new ServiceError(
        'Data kontribusi fitur lokal belum tersedia dari backend.',
        'INVALID_RESPONSE',
      )
    }
    return raw as LocalExplanationResponse
  },
}
