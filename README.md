# GlucoSense: Pengembangan Sistem Skrining Indikator Diabetes dan Prediabetes Berbasis Supervised Machine Learning dengan What-If Simulation

Prototipe aplikasi web akademik dan pipeline *supervised machine learning* untuk mengeksplorasi indikator kesehatan yang berkaitan dengan label diabetes dan prediabetes pada dataset **Behavioral Risk Factor Surveillance System (BRFSS) 2015** oleh CDC Amerika Serikat.

> **Batasan Medis & Penggunaan:** GlucoSense adalah prototipe penelitian/akademik, **bukan** alat diagnosis medis, bukan alat skrining klinis tervalidasi, dan tidak menggantikan konsultasi dokter maupun pemeriksaan laboratorium (seperti HbA1c atau gula darah puasa).

---

## Anggota Kelompok

| No | Nama | NIM |
|---:|---|---|
| 1 | Dzaky Pramadhani | `123140208` |
| 2 | Reyhan Oktavian Putra | `123140202` |
| 3 | Muhammad Piela Nugraha | `123140200` |
| 4 | Muhammad Royhan Alfitra | `123140146` |

## Ringkasan Model & Evaluasi

Eksperimen pemodelan lengkap terdokumentasi di [`notebook/modeling_3_algoritma.ipynb`](./notebook/modeling_3_algoritma.ipynb) pada **229.474 baris bersih** hasil deduplikasi (*split* 80:20 stratifikasi: 183.579 data latih, 45.895 data uji) dengan **13 fitur non-invasif**:
`Age`, `Sex`, `BMI`, `Smoker`, `PhysActivity`, `Fruits`, `Veggies`, `HvyAlcoholConsump`, `GenHlth`, `PhysHlth`, `MentHlth`, `DiffWalk`, dan `HighBP`.

| Model | Representasi Fitur | Ambang (OOF) | ROC-AUC | PR-AUC | Akurasi | Recall | Specificity | Precision | F1 | Brier | ECE |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **HistGradientBoosting** *(terpilih)* | 13 Fitur Mentah + CatBin | `0.2000` | **0.8094** | 0.4226 | 75.37% | 68.21% | 76.67% | 34.55% | 0.4587 | 0.1068 | 0.0061 |
| Logistic Regression | Domain FE + OHE + Spline | `0.1998` | 0.8086 | 0.4228 | 75.40% | 68.56% | 76.64% | 34.63% | 0.4602 | 0.1069 | 0.0052 |
| Random Forest Classifier | 13 Fitur Mentah | `0.2042` | 0.8082 | 0.4212 | 75.51% | 67.97% | 76.87% | 34.67% | 0.4591 | 0.1072 | 0.0094 |

- **Strategi kelas & ambang:** *Unweighted* (menjaga kalibrasi probabilitas untuk *What-If Simulation*) + *Constrained Thresholding* OOF (`t = 0.199954`, *Max Recall @ Akurasi OOF ≥ 75,5%*).

---

## Struktur Repository

```text
GlucoSense/
├── notebook/                           # Eksperimen EDA, training 3 algoritma, data split & artefak asli
│   ├── modeling_3_algoritma.ipynb
│   ├── model_histgradientboosting.joblib
│   ├── konfigurasi_model.json
│   ├── data_latih.csv
│   └── data_uji.csv
├── backend/                            # FastAPI ML Inference & Explainability API
│   ├── main.py                         # Endpoint /api/health, /api/predict, /api/simulate, /api/explanations/*
│   ├── requirements.txt
│   └── artifacts/                      # Model final, konfigurasi, dan sampel latar 200 baris BRFSS
├── src/                                # Web Dashboard (React 19 + TypeScript + Tailwind CSS v4)
│   ├── config/                         # Single source of truth schema 13 fitur & runtime config
│   ├── services/                       # predictionService, simulationService, explanationService & mockFixtures
│   ├── context/                        # Session state management (tanpa penyimpanan permanen)
│   ├── components/                     # UI MediCare+ & adaptasi komponen 21st.dev + grafik klinis
│   └── pages/                          # Home, Screening, Review, Result, What-If Simulation, XAI, About
├── design.md                           # Panduan design system MediCare+
├── .env.example                        # Template konfigurasi mode API / DEMO
└── README.md
```

---

## Fitur Utama Web Dashboard

| Route | Halaman | Deskripsi |
|---|---|---|
| `/` | Beranda | Pengenalan GlucoSense, pratinjau interaktif sensitivitas model, spesifikasi dataset, dan disclaimer |
| `/screening` | Kuesioner Skrining | Formulir 4 tahap (13 indikator non-invasif) dengan validasi schema, definisi BRFSS, dan alat bantu hitung BMI opsional |
| `/screening/review` | Tinjau Jawaban | Ringkasan jawaban beserta kode encoding BRFSS, aksi Edit per bagian, dan pencegahan *double submission* |
| `/result` | Hasil Estimasi | Label survei BRFSS non-diagnostik, probabilitas terkalibrasi, penanda ambang `20%`, dan ringkasan baseline |
| `/simulation` | Simulasi What-If | Perbandingan *Baseline vs Skenario Alternatif* (`BMI`, `PhysActivity`, `Fruits`, `Veggies`) beserta delta dalam *percentage points* (`pp`) |
| `/explainability` | Penjelasan Model (XAI) | Pemisahan **Permutation Importance Global** dan **Shapley Marginal Attribution Lokal** dengan catatan non-kausal wajib |
| `/about` | Metodologi & Batasan | Dokumentasi dataset BRFSS 2015, tabel 13 fitur, hasil evaluasi 3 algoritma, dan 5 keterbatasan sistem |

---

## Cara Menjalankan Proyek

### Prasyarat
- **Node.js** ≥ 20 dan **npm**
- **Python** 3.12+ (disarankan memakai `uv` atau `venv` + `pip`)

### 1. Jalankan Backend ML (FastAPI di port `8000`)

Menggunakan `uv`:
```bash
cd backend
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python -r requirements.txt
.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
```

Atau menggunakan `python -m venv`:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Verifikasi backend aktif: `http://127.0.0.1:8000/api/health`

### 2. Jalankan Frontend Web Dashboard (Vite di port `5173`)

Salin file konfigurasi lingkungan lalu jalankan server pengembangan:
```bash
cp .env.example .env
npm install
npm run dev
```

Buka `http://localhost:5173/`. Vite secara otomatis meneruskan request `/api/*` ke `http://127.0.0.1:8000` (dikonfigurasi di `vite.config.ts`).

### Build Produksi & Typecheck
```bash
npm run typecheck
npm run build
npm run preview
```

### Mode DEMO (Opsional Tanpa Backend)
Jika ingin menjalankan antarmuka tanpa backend Python, ubah nilai di `.env`:
```env
VITE_PREDICTION_MODE=mock
```
Seluruh output dalam mode ini berasal dari fixture terpusat di [`src/services/mockFixtures.ts`](./src/services/mockFixtures.ts) dan ditandai eksplisit sebagai **`DEMO / DATA SIMULASI`**. Saat `VITE_PREDICTION_MODE=api`, error koneksi backend ditampilkan secara jelas tanpa fallback diam-diam ke mode mock.

---

## Kontrak Endpoint Backend API

- `GET /api/health` — status layanan, nama & versi model, ambang keputusan, dan metrik data uji.
- `POST /api/predict` — menerima `{ "features": { ...13 fitur BRFSS } }`, mengembalikan `prediction_label` (`0`/`1`), `probabilities`, `threshold`, dan metadata model.
- `POST /api/simulate` — menerima `{ "baseline_features": {...}, "scenario_features": {...} }`, mengembalikan hasil keduanya serta `probability_delta_pp`.
- `GET /api/explanations/global` — mengembalikan skor Permutation Importance (penurunan ROC-AUC pada data uji).
- `POST /api/explanations/local` — menerima `{ "features": {...} }`, mengembalikan Shapley Marginal Attribution dalam ruang probabilitas dari model `HistGradientBoosting`.
