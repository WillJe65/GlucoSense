import type {
  ModelFeatureKey,
  ModelFeatures,
  ScreeningDraft,
  SimulatableFeatureKey,
} from '@/types/glucosense'

/**
 * Single Source of Truth for CDC BRFSS 2015 Final Model Schema (13 Fitur Non-Invasif).
 * Disinkronkan langsung dengan konfigurasi_model.json dari WillJe65/GlucoSense:
 * - Model terpilih : HistGradientBoosting (13 Fitur Mentah + CatBin)
 * - Ambang OOF     : 0.199954 (Max Recall @ Akurasi OOF >= 75.5%)
 */

export const SCHEMA_CONFIG = {
  profileName: '13 Fitur Non-Invasif (Model Final)',
  datasetName: 'Diabetes Health Indicators Dataset — CDC BRFSS 2015',
  datasetFile: 'diabetes_binary_health_indicators_BRFSS2015.csv',
  rawRows: 253680,
  cleanRows: 229474,
  trainRows: 183579,
  testRows: 45895,
  totalOriginalFeatures: 21,
  activeFeatures: [
    'Age',
    'Sex',
    'BMI',
    'Smoker',
    'PhysActivity',
    'Fruits',
    'Veggies',
    'HvyAlcoholConsump',
    'GenHlth',
    'PhysHlth',
    'MentHlth',
    'DiffWalk',
    'HighBP',
  ] as ModelFeatureKey[],
  simulatableFeatures: [
    'BMI',
    'PhysActivity',
    'Fruits',
    'Veggies',
  ] as SimulatableFeatureKey[],
  selectedModel: {
    name: 'HistGradientBoosting',
    representation: '13 Fitur Mentah + CatBin',
    threshold: 0.199954,
    thresholdCriteria: 'Max Recall @ Akurasi OOF >= 75,5%',
    sklearnVersion: '1.9.1',
    testMetrics: {
      rocAuc: 0.8094,
      prAuc: 0.4226,
      brierScore: 0.1068,
      logLoss: 0.3429,
      ece: 0.0061,
      accuracy: 0.7537,
      recall: 0.6821,
      specificity: 0.7667,
      precision: 0.3455,
      f1: 0.4587,
      balancedAcc: 0.7244,
    },
  },
}

export const BMI_RANGE = {
  min: 12,
  max: 98,
  simulationMin: 16,
  simulationMax: 45,
  step: 0.1,
  unit: 'kg/m²',
} as const

export const DAYS_RANGE = {
  min: 0,
  max: 30,
  step: 1,
  unit: 'hari',
} as const

export const BRFSS_AGE_CATEGORIES: Array<{
  value: number
  label: string
  shortLabel: string
}> = [
  { value: 1, label: '18–24 tahun (Kode BRFSS 1)', shortLabel: '18–24 tahun' },
  { value: 2, label: '25–29 tahun (Kode BRFSS 2)', shortLabel: '25–29 tahun' },
  { value: 3, label: '30–34 tahun (Kode BRFSS 3)', shortLabel: '30–34 tahun' },
  { value: 4, label: '35–39 tahun (Kode BRFSS 4)', shortLabel: '35–39 tahun' },
  { value: 5, label: '40–44 tahun (Kode BRFSS 5)', shortLabel: '40–44 tahun' },
  { value: 6, label: '45–49 tahun (Kode BRFSS 6)', shortLabel: '45–49 tahun' },
  { value: 7, label: '50–54 tahun (Kode BRFSS 7)', shortLabel: '50–54 tahun' },
  { value: 8, label: '55–59 tahun (Kode BRFSS 8)', shortLabel: '55–59 tahun' },
  { value: 9, label: '60–64 tahun (Kode BRFSS 9)', shortLabel: '60–64 tahun' },
  { value: 10, label: '65–69 tahun (Kode BRFSS 10)', shortLabel: '65–69 tahun' },
  { value: 11, label: '70–74 tahun (Kode BRFSS 11)', shortLabel: '70–74 tahun' },
  { value: 12, label: '75–79 tahun (Kode BRFSS 12)', shortLabel: '75–79 tahun' },
  { value: 13, label: '80 tahun ke atas (Kode BRFSS 13)', shortLabel: '≥ 80 tahun' },
]

export const BRFSS_GENHLTH_OPTIONS: Array<{
  value: 1 | 2 | 3 | 4 | 5
  label: string
  shortLabel: string
  englishTerm: string
}> = [
  { value: 1, label: '1 — Sangat Baik (Excellent)', shortLabel: '1 — Sangat Baik', englishTerm: 'Excellent' },
  { value: 2, label: '2 — Baik Sekali (Very Good)', shortLabel: '2 — Baik Sekali', englishTerm: 'Very good' },
  { value: 3, label: '3 — Baik (Good)', shortLabel: '3 — Baik', englishTerm: 'Good' },
  { value: 4, label: '4 — Cukup / Kurang Baik (Fair)', shortLabel: '4 — Cukup', englishTerm: 'Fair' },
  { value: 5, label: '5 — Buruk (Poor)', shortLabel: '5 — Buruk', englishTerm: 'Poor' },
]

export interface FeatureMetadata {
  key: ModelFeatureKey
  labelId: string
  shortLabelId: string
  section: 1 | 2 | 3 | 4
  sectionTitle: string
  encodingSummary: string
  brfssDefinition: string
  tooltipNote: string
}

export const FEATURE_METADATA: Record<ModelFeatureKey, FeatureMetadata> = {
  Age: {
    key: 'Age',
    labelId: 'Kategori Usia',
    shortLabelId: 'Usia (BRFSS)',
    section: 1,
    sectionTitle: 'Profil Dasar & Antropometri',
    encodingSummary: 'Ordinal 1–13',
    brfssDefinition:
      'Kategori kelompok usia 13 tingkat sesuai kuesioner CDC BRFSS (bukan umur kontinu dalam tahun).',
    tooltipNote:
      'Model dilatih menggunakan kode kategori 1 (18–24 tahun) sampai 13 (≥80 tahun) agar selaras dengan struktur survei asli.',
  },
  Sex: {
    key: 'Sex',
    labelId: 'Jenis Kelamin',
    shortLabelId: 'Jenis Kelamin',
    section: 1,
    sectionTitle: 'Profil Dasar & Antropometri',
    encodingSummary: 'Biner (0 = Perempuan, 1 = Laki-laki)',
    brfssDefinition:
      'Jenis kelamin responden sesuai pencatatan demografi survei CDC BRFSS 2015.',
    tooltipNote: 'Kode internal model: 0 untuk Perempuan, 1 untuk Laki-laki.',
  },
  BMI: {
    key: 'BMI',
    labelId: 'Indeks Massa Tubuh (BMI)',
    shortLabelId: 'BMI',
    section: 1,
    sectionTitle: 'Profil Dasar & Antropometri',
    encodingSummary: `Numerik (${BMI_RANGE.min}–${BMI_RANGE.max} kg/m²)`,
    brfssDefinition:
      'Nilai Body Mass Index dalam satuan kg/m². Masukkan langsung agar konsisten dengan preprocessing pipeline training.',
    tooltipNote:
      'Rumus referensi: berat badan (kg) dibagi kuadrat tinggi badan (meter). Contoh: 70 kg / (1,70 m)² ≈ 24,2 kg/m².',
  },
  PhysActivity: {
    key: 'PhysActivity',
    labelId: 'Aktivitas Fisik (30 Hari Terakhir)',
    shortLabelId: 'Aktivitas Fisik',
    section: 2,
    sectionTitle: 'Gaya Hidup & Pola Makan',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda melakukan aktivitas fisik atau olahraga di luar pekerjaan rutin dalam 30 hari terakhir (misalnya jalan cepat, berlari, bersepeda, atau berkebun)?',
    tooltipNote:
      'Mencakup olahraga atau aktivitas fisik di waktu luang di luar pekerjaan utama selama 30 hari terakhir.',
  },
  Smoker: {
    key: 'Smoker',
    labelId: 'Riwayat Merokok (≥ 100 Batang Seumur Hidup)',
    shortLabelId: 'Riwayat Merokok ≥100',
    section: 2,
    sectionTitle: 'Gaya Hidup & Pola Makan',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda pernah merokok sedikitnya 100 batang rokok sepanjang hidup Anda (sekitar 5 bungkus)? Bukan sekadar status perokok aktif saat ini.',
    tooltipNote:
      'Responden yang dulu pernah merokok ≥100 batang namun kini berhenti tetap memilih "Ya" sesuai definisi BRFSS.',
  },
  Fruits: {
    key: 'Fruits',
    labelId: 'Konsumsi Buah Harian',
    shortLabelId: 'Konsumsi Buah',
    section: 2,
    sectionTitle: 'Gaya Hidup & Pola Makan',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda mengonsumsi buah-buahan minimal 1 kali atau lebih setiap hari?',
    tooltipNote:
      'Definisi BRFSS: mengonsumsi buah (segar, beku, atau jus buah murni) ≥1 kali per hari.',
  },
  Veggies: {
    key: 'Veggies',
    labelId: 'Konsumsi Sayuran Harian',
    shortLabelId: 'Konsumsi Sayuran',
    section: 2,
    sectionTitle: 'Gaya Hidup & Pola Makan',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda mengonsumsi sayuran minimal 1 kali atau lebih setiap hari?',
    tooltipNote:
      'Definisi BRFSS: mengonsumsi sayuran hijau atau sayuran lain ≥1 kali per hari.',
  },
  HvyAlcoholConsump: {
    key: 'HvyAlcoholConsump',
    labelId: 'Konsumsi Alkohol Berat',
    shortLabelId: 'Alkohol Berat',
    section: 2,
    sectionTitle: 'Gaya Hidup & Pola Makan',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda tergolong pengonsumsi alkohol berat menurut batas BRFSS (laki-laki ≥14 minuman/minggu atau perempuan ≥7 minuman/minggu)?',
    tooltipNote:
      'Ambang resmi CDC BRFSS untuk kategori Heavy Alcohol Consumption.',
  },
  GenHlth: {
    key: 'GenHlth',
    labelId: 'Penilaian Kesehatan Umum',
    shortLabelId: 'Kesehatan Umum',
    section: 3,
    sectionTitle: 'Kondisi Kesehatan & Mobilitas',
    encodingSummary: 'Ordinal 1–5 (1 Excellent .. 5 Poor)',
    brfssDefinition:
      'Secara umum, bagaimana Anda menilai kondisi kesehatan Anda saat ini pada skala 1 (Sangat Baik) hingga 5 (Buruk)?',
    tooltipNote:
      'Urutan kode dipertahankan persis seperti dataset BRFSS: 1 = Excellent, 2 = Very good, 3 = Good, 4 = Fair, 5 = Poor.',
  },
  PhysHlth: {
    key: 'PhysHlth',
    labelId: 'Hari Kesehatan Fisik Tidak Baik (30 Hari Terakhir)',
    shortLabelId: 'Hari Fisik Tdk Baik',
    section: 3,
    sectionTitle: 'Kondisi Kesehatan & Mobilitas',
    encodingSummary: 'Numerik 0–30 hari',
    brfssDefinition:
      'Dalam 30 hari terakhir, berapa hari kesehatan fisik Anda (termasuk penyakit fisik atau cedera) terasa tidak baik? Isi 0 jika tidak ada.',
    tooltipNote: 'Rentang nilai valid BRFSS: 0 sampai 30 hari.',
  },
  MentHlth: {
    key: 'MentHlth',
    labelId: 'Hari Kesehatan Mental Tidak Baik (30 Hari Terakhir)',
    shortLabelId: 'Hari Mental Tdk Baik',
    section: 3,
    sectionTitle: 'Kondisi Kesehatan & Mobilitas',
    encodingSummary: 'Numerik 0–30 hari',
    brfssDefinition:
      'Dalam 30 hari terakhir, berapa hari kesehatan mental Anda (termasuk stres, depresi, atau masalah emosional) terasa tidak baik? Isi 0 jika tidak ada.',
    tooltipNote: 'Rentang nilai valid BRFSS: 0 sampai 30 hari.',
  },
  DiffWalk: {
    key: 'DiffWalk',
    labelId: 'Kesulitan Berjalan atau Menaiki Tangga',
    shortLabelId: 'Kesulitan Berjalan',
    section: 3,
    sectionTitle: 'Kondisi Kesehatan & Mobilitas',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda mengalami kesulitan serius saat berjalan kaki atau menaiki tangga?',
    tooltipNote:
      'Indikator keterbatasan mobilitas fungsional yang dilaporkan sendiri oleh responden.',
  },
  HighBP: {
    key: 'HighBP',
    labelId: 'Riwayat Tekanan Darah Tinggi',
    shortLabelId: 'Tekanan Darah Tinggi',
    section: 4,
    sectionTitle: 'Riwayat Tekanan Darah',
    encodingSummary: 'Biner (0 = Tidak, 1 = Ya)',
    brfssDefinition:
      'Apakah Anda pernah diberi tahu oleh dokter, perawat, atau tenaga kesehatan lain bahwa Anda memiliki tekanan darah tinggi?',
    tooltipNote:
      'Mengacu pada riwayat informasi dari tenaga kesehatan (self-reported), bukan pengukuran tensi sesaat.',
  },
}

export const EMPTY_SCREENING_DRAFT: ScreeningDraft = {
  Age: null,
  Sex: null,
  BMI: '',
  Smoker: null,
  PhysActivity: null,
  Fruits: null,
  Veggies: null,
  HvyAlcoholConsump: null,
  GenHlth: null,
  PhysHlth: '0',
  MentHlth: '0',
  DiffWalk: null,
  HighBP: null,
}

export function formatFeatureValue(
  key: ModelFeatureKey,
  value: number | null | string,
): string {
  if (value === null || value === '') return 'Belum diisi'

  switch (key) {
    case 'Age': {
      const found = BRFSS_AGE_CATEGORIES.find((c) => c.value === Number(value))
      return found ? found.shortLabel : `Kategori ${value}`
    }
    case 'Sex':
      return Number(value) === 1 ? 'Laki-laki' : 'Perempuan'
    case 'BMI': {
      const num = typeof value === 'string' ? parseFloat(value) : value
      return Number.isFinite(num) ? `${num.toFixed(1)} kg/m²` : 'Tidak valid'
    }
    case 'PhysHlth':
    case 'MentHlth': {
      const num = typeof value === 'string' ? parseInt(value, 10) : Math.round(value)
      return Number.isFinite(num) ? `${num} hari` : 'Tidak valid'
    }
    case 'HighBP':
    case 'PhysActivity':
    case 'Smoker':
    case 'Fruits':
    case 'Veggies':
    case 'HvyAlcoholConsump':
    case 'DiffWalk':
      return Number(value) === 1 ? 'Ya' : 'Tidak'
    case 'GenHlth': {
      const found = BRFSS_GENHLTH_OPTIONS.find((g) => g.value === Number(value))
      return found ? found.shortLabel : `Skala ${value}`
    }
  }
}

export function validateStep(
  step: 1 | 2 | 3 | 4,
  draft: ScreeningDraft,
): Partial<Record<ModelFeatureKey, string>> {
  const errors: Partial<Record<ModelFeatureKey, string>> = {}

  if (step === 1) {
    if (draft.Age === null || draft.Age < 1 || draft.Age > 13) {
      errors.Age = 'Pilih salah satu kategori usia BRFSS.'
    }
    if (draft.Sex === null) {
      errors.Sex = 'Pilih jenis kelamin sesuai kategori survei.'
    }
    const rawBmi = draft.BMI.trim()
    if (!rawBmi) {
      errors.BMI = 'Masukkan nilai BMI dalam satuan kg/m².'
    } else {
      const numBmi = Number(rawBmi)
      if (!Number.isFinite(numBmi)) {
        errors.BMI = 'Nilai BMI harus berupa angka yang valid.'
      } else if (numBmi < BMI_RANGE.min || numBmi > BMI_RANGE.max) {
        errors.BMI = `Nilai BMI harus berada dalam rentang ${BMI_RANGE.min}–${BMI_RANGE.max} kg/m² sesuai schema.`
      }
    }
  }

  if (step === 2) {
    if (draft.PhysActivity === null) {
      errors.PhysActivity = 'Pilih Ya atau Tidak untuk aktivitas fisik 30 hari terakhir.'
    }
    if (draft.Smoker === null) {
      errors.Smoker = 'Pilih Ya atau Tidak untuk riwayat merokok ≥100 batang.'
    }
    if (draft.Fruits === null) {
      errors.Fruits = 'Pilih Ya atau Tidak untuk konsumsi buah harian.'
    }
    if (draft.Veggies === null) {
      errors.Veggies = 'Pilih Ya atau Tidak untuk konsumsi sayuran harian.'
    }
    if (draft.HvyAlcoholConsump === null) {
      errors.HvyAlcoholConsump = 'Pilih Ya atau Tidak untuk konsumsi alkohol berat.'
    }
  }

  if (step === 3) {
    if (draft.GenHlth === null || draft.GenHlth < 1 || draft.GenHlth > 5) {
      errors.GenHlth = 'Pilih penilaian kondisi kesehatan umum (skala 1–5).'
    }
    const physRaw = draft.PhysHlth.trim()
    if (!physRaw) {
      errors.PhysHlth = 'Masukkan jumlah hari (0–30).'
    } else {
      const n = Number(physRaw)
      if (!Number.isInteger(n) || n < DAYS_RANGE.min || n > DAYS_RANGE.max) {
        errors.PhysHlth = 'Masukkan bilangan bulat antara 0 hingga 30 hari.'
      }
    }
    const mentRaw = draft.MentHlth.trim()
    if (!mentRaw) {
      errors.MentHlth = 'Masukkan jumlah hari (0–30).'
    } else {
      const n = Number(mentRaw)
      if (!Number.isInteger(n) || n < DAYS_RANGE.min || n > DAYS_RANGE.max) {
        errors.MentHlth = 'Masukkan bilangan bulat antara 0 hingga 30 hari.'
      }
    }
    if (draft.DiffWalk === null) {
      errors.DiffWalk = 'Pilih Ya atau Tidak untuk kesulitan berjalan atau menaiki tangga.'
    }
  }

  if (step === 4) {
    if (draft.HighBP === null) {
      errors.HighBP = 'Pilih Ya atau Tidak untuk riwayat tekanan darah tinggi.'
    }
  }

  return errors
}

export function validateAllDraft(
  draft: ScreeningDraft,
): Partial<Record<ModelFeatureKey, string>> {
  return {
    ...validateStep(1, draft),
    ...validateStep(2, draft),
    ...validateStep(3, draft),
    ...validateStep(4, draft),
  }
}

export function draftToFeatures(draft: ScreeningDraft): ModelFeatures | null {
  const errors = validateAllDraft(draft)
  if (Object.keys(errors).length > 0) return null

  return {
    Age: draft.Age as number,
    Sex: draft.Sex as 0 | 1,
    BMI: Number(Number(draft.BMI).toFixed(1)),
    Smoker: draft.Smoker as 0 | 1,
    PhysActivity: draft.PhysActivity as 0 | 1,
    Fruits: draft.Fruits as 0 | 1,
    Veggies: draft.Veggies as 0 | 1,
    HvyAlcoholConsump: draft.HvyAlcoholConsump as 0 | 1,
    GenHlth: draft.GenHlth as 1 | 2 | 3 | 4 | 5,
    PhysHlth: Math.round(Number(draft.PhysHlth)),
    MentHlth: Math.round(Number(draft.MentHlth)),
    DiffWalk: draft.DiffWalk as 0 | 1,
    HighBP: draft.HighBP as 0 | 1,
  }
}

export function featuresToDraft(features: ModelFeatures): ScreeningDraft {
  return {
    Age: features.Age,
    Sex: features.Sex,
    BMI: features.BMI.toFixed(1),
    Smoker: features.Smoker,
    PhysActivity: features.PhysActivity,
    Fruits: features.Fruits,
    Veggies: features.Veggies,
    HvyAlcoholConsump: features.HvyAlcoholConsump,
    GenHlth: features.GenHlth,
    PhysHlth: String(features.PhysHlth),
    MentHlth: String(features.MentHlth),
    DiffWalk: features.DiffWalk,
    HighBP: features.HighBP,
  }
}

/**
 * Exact non-diagnostic BRFSS survey label statements required by PRD Section 9.4.
 */
export function getBrfssLabelStatement(label: 0 | 1): {
  shortBadge: string
  statement: string
  interpretation: string
} {
  if (label === 0) {
    return {
      shortBadge: 'Kelompok Label 0 (BRFSS)',
      statement:
        'Model memperkirakan kelompok label BRFSS: tidak melaporkan diabetes/prediabetes.',
      interpretation:
        'Pola indikator yang dimasukkan lebih dekat dengan profil responden survei CDC BRFSS 2015 yang tidak melaporkan diabetes maupun prediabetes (di bawah ambang keputusan model). Estimasi ini bersifat statistik dan tidak memastikan kondisi medis Anda.',
    }
  }

  return {
    shortBadge: 'Kelompok Label 1 (BRFSS)',
    statement:
      'Model memperkirakan kelompok label BRFSS: melaporkan prediabetes/diabetes.',
    interpretation:
      'Pola indikator yang dimasukkan memiliki kemiripan statistik dengan profil responden survei CDC BRFSS 2015 yang melaporkan prediabetes atau diabetes (mencapai/melewati ambang keputusan model). Estimasi ini bukan diagnosis klinis maupun prediksi masa depan.',
  }
}
