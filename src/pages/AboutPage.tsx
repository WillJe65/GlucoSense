import { ExternalLink, ShieldAlert } from 'lucide-react'
import { DisclaimerNotice, ModelStatusBadge } from '@/components/ui/StatusFeedback'
import { FEATURE_METADATA, SCHEMA_CONFIG } from '@/config/featureSchema'
import { useGlucoSense } from '@/context/GlucoSenseContext'

const TOC_SECTIONS = [
  { id: 'ringkasan', label: 'Ringkasan proyek' },
  { id: 'dataset', label: 'Dataset CDC BRFSS 2015' },
  { id: 'fitur', label: '13 fitur & encoding input' },
  { id: 'metode', label: 'Hasil evaluasi 3 model' },
  { id: 'whatif-xai', label: 'What-If & Explainable AI' },
  { id: 'keterbatasan', label: 'Keterbatasan sistem' },
]

/**
 * Real evaluation results on the locked hold-out test set (45,895 rows)
 * taken directly from WillJe65/GlucoSense (modeling_3_algoritma.ipynb & konfigurasi_model.json).
 */
const EVALUATED_MODELS = [
  {
    name: 'HistGradientBoosting',
    selected: true,
    representation: '13 Fitur Mentah + CatBin',
    threshold: '0.2000',
    rocAuc: '0.8094',
    prAuc: '0.4226',
    accuracy: '75.37%',
    recall: '68.21%',
    precision: '34.55%',
    f1: '0.4587',
    brier: '0.1068',
    ece: '0.0061',
  },
  {
    name: 'Logistic Regression',
    selected: false,
    representation: 'Domain FE + OHE + Spline',
    threshold: '0.1998',
    rocAuc: '0.8086',
    prAuc: '0.4228',
    accuracy: '75.40%',
    recall: '68.56%',
    precision: '34.63%',
    f1: '0.4602',
    brier: '0.1069',
    ece: '0.0052',
  },
  {
    name: 'Random Forest Classifier',
    selected: false,
    representation: '13 Fitur Mentah',
    threshold: '0.2042',
    rocAuc: '0.8082',
    prAuc: '0.4212',
    accuracy: '75.51%',
    recall: '67.97%',
    precision: '34.67%',
    f1: '0.4591',
    brier: '0.1072',
    ece: '0.0094',
  },
]

const MANDATORY_LIMITATIONS = [
  'Dataset pelatihan berasal dari survei telepon populasi Amerika Serikat tahun 2015 (CDC BRFSS), bukan populasi Indonesia.',
  'Target klasifikasi merupakan laporan mandiri (self-reported) oleh responden survei, bukan hasil pemeriksaan laboratorium klinis seperti HbA1c atau gula darah puasa.',
  'Data bersifat observasional dan potong lintang (cross-sectional), sehingga tidak membuktikan hubungan sebab-akibat maupun memprediksi kejadian diabetes di masa depan.',
  'Model belum dinyatakan tervalidasi secara klinis untuk digunakan pada populasi Indonesia atau lingkungan pelayanan kesehatan.',
  'GlucoSense bukan alat diagnosis, bukan alat skrining klinis tervalidasi, dan tidak dapat menggantikan konsultasi maupun pemeriksaan tenaga medis profesional.',
]

export function AboutPage() {
  const { runtimeMode, baselinePrediction } = useGlucoSense()

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 animate-surface-in">
      <header className="pb-6 mb-8 border-b border-border flex flex-col gap-1.5">
        <h1 className="font-headline text-[28px] sm:text-[32px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
          Tentang GlucoSense, dataset, dan metodologi
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-secondary">
          <ModelStatusBadge
            mode={runtimeMode}
            modelName={baselinePrediction?.model_name ?? SCHEMA_CONFIG.selectedModel.name}
            variant="quiet"
          />
          <span>Dokumentasi riset CDC BRFSS 2015, hasil eksperimen 3 algoritma, dan batasan sistem</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <nav aria-label="Daftar isi metodologi" className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-ink-secondary px-3 pb-2">
              Daftar bagian
            </span>
            {TOC_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="min-h-[38px] px-3 py-1.5 rounded-md text-[14px] font-medium text-ink-secondary hover:text-primary hover:bg-primary-container/60 flex items-center transition-colors duration-100 focus-clinical"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-10 max-w-[78ch]">
          {/* 1. Ringkasan Proyek */}
          <section id="ringkasan" className="scroll-mt-24 flex flex-col gap-3">
            <h2 className="font-headline text-[22px] font-semibold text-ink">
              Ringkasan proyek
            </h2>
            <p className="text-[16px] leading-[26px] text-ink-secondary">
              GlucoSense adalah prototipe aplikasi web akademik untuk mengeksplorasi indikator
              kesehatan yang berkaitan dengan label diabetes dan prediabetes menggunakan
              pendekatan supervised machine learning. Antarmuka ini terhubung langsung ke model
              final{' '}
              <strong className="font-semibold text-ink">
                {SCHEMA_CONFIG.selectedModel.name}
              </strong>{' '}
              (artefak dari repository{' '}
              <a
                href="https://github.com/WillJe65/GlucoSense"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-medium hover:underline"
              >
                WillJe65/GlucoSense
              </a>
              ) dengan kuesioner 13 fitur non-invasif, simulasi What-If, dan Explainable AI.
            </p>
          </section>

          {/* 2. Dataset & Target */}
          <section id="dataset" className="scroll-mt-24 flex flex-col gap-4 pt-6 border-t border-border">
            <h2 className="font-headline text-[22px] font-semibold text-ink">
              Dataset CDC BRFSS 2015 dan persiapan data
            </h2>
            <p className="text-[16px] leading-[26px] text-ink-secondary">
              Model dilatih pada{' '}
              <strong className="font-semibold text-ink">{SCHEMA_CONFIG.datasetName}</strong>{' '}
              (
              <code className="num-mono text-[13px] bg-surface-low border border-border px-1.5 py-0.5 rounded-sm text-ink">
                {SCHEMA_CONFIG.datasetFile}
              </code>
              ). Baris duplikat dibuang sebelum pembagian data agar tidak terjadi kebocoran
              profil identik antar data latih dan data uji, lalu dibagi 80:20 secara stratifikasi.
            </p>

            <div className="bg-surface border border-border rounded-md overflow-hidden shadow-[var(--shadow-subtle)]">
              <dl className="divide-y divide-border text-[14px]">
                <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-semibold text-ink">Baris mentah → bersih</dt>
                  <dd className="sm:col-span-2 num-mono text-ink">
                    253.680 → 229.474 baris bebas duplikat
                  </dd>
                </div>
                <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-semibold text-ink">Split 80:20 stratifikasi</dt>
                  <dd className="sm:col-span-2 num-mono text-ink">
                    Latih: 183.579 · Uji: 45.895 (kelas 1 = 15,29%)
                  </dd>
                </div>
                <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-semibold text-ink">Target biner</dt>
                  <dd className="sm:col-span-2 text-ink-secondary">
                    <span className="num-mono text-ink">0</span> = tidak melaporkan diabetes ·{' '}
                    <span className="num-mono text-ink">1</span> = melaporkan prediabetes/diabetes
                  </dd>
                </div>
                <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-semibold text-ink">Strategi kelas &amp; ambang</dt>
                  <dd className="sm:col-span-2 text-ink-secondary">
                    Unweighted (menjaga kalibrasi probabilitas) + Constrained Thresholding OOF (
                    <span className="num-mono text-ink">t = 0.199954</span>, Max Recall @ Akurasi
                    OOF ≥ 75,5%)
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[14px]">
              <a
                href="https://www.kaggle.com/datasets/alexteboul/diabetes-health-indicators-dataset"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline focus-clinical rounded-sm"
              >
                <span>Distribusi Kaggle</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a
                href="https://archive.ics.uci.edu/dataset/891/cdc+diabetes+health+indicators"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline focus-clinical rounded-sm"
              >
                <span>Dokumentasi UCI</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/WillJe65/GlucoSense"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline focus-clinical rounded-sm"
              >
                <span>Repository Model ML</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* 3. Fitur Input */}
          <section id="fitur" className="scroll-mt-24 flex flex-col gap-4 pt-6 border-t border-border">
            <h2 className="font-headline text-[22px] font-semibold text-ink">
              13 fitur input non-invasif (Model Final)
            </h2>
            <p className="text-[15px] leading-[24px] text-ink-secondary">
              Model final menggunakan tepat 13 fitur asli non-invasif yang dapat dijawab langsung
              melalui kuesioner. Delapan kolom lain pada dataset asli (
              <span className="num-mono text-[13px] text-ink">HighChol</span>,{' '}
              <span className="num-mono text-[13px] text-ink">CholCheck</span>,{' '}
              <span className="num-mono text-[13px] text-ink">Stroke</span>,{' '}
              <span className="num-mono text-[13px] text-ink">HeartDiseaseorAttack</span>,{' '}
              <span className="num-mono text-[13px] text-ink">AnyHealthcare</span>,{' '}
              <span className="num-mono text-[13px] text-ink">NoDocbcCost</span>,{' '}
              <span className="num-mono text-[13px] text-ink">Education</span>,{' '}
              <span className="num-mono text-[13px] text-ink">Income</span>) tidak dipakai.
            </p>

            <div className="bg-surface border border-border rounded-md overflow-x-auto shadow-[var(--shadow-subtle)]">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="bg-surface-low border-b border-border text-ink-secondary">
                    <th className="py-3 px-4 font-semibold">Fitur</th>
                    <th className="py-3 px-4 font-semibold">Label Bahasa Indonesia</th>
                    <th className="py-3 px-4 font-semibold">Encoding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {SCHEMA_CONFIG.activeFeatures.map((key) => {
                    const meta = FEATURE_METADATA[key]
                    return (
                      <tr key={key} className="hover:bg-primary-container/40 transition-colors duration-100">
                        <td className="py-2.5 px-4 num-mono font-semibold text-primary-active whitespace-nowrap">
                          {meta.key}
                        </td>
                        <td className="py-2.5 px-4 text-ink">{meta.labelId}</td>
                        <td className="py-2.5 px-4 num-mono text-[13px] text-ink-secondary whitespace-nowrap">
                          {meta.encodingSummary}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Evaluasi 3 Model */}
          <section id="metode" className="scroll-mt-24 flex flex-col gap-4 pt-6 border-t border-border">
            <h2 className="font-headline text-[22px] font-semibold text-ink">
              Hasil evaluasi 3 algoritma pada data uji (45.895 baris)
            </h2>
            <p className="text-[15px] leading-[24px] text-ink-secondary">
              Ketiga kandidat dituning menggunakan 5-Fold Stratified CV dengan metrik{' '}
              <span className="num-mono text-[13px] text-ink">roc_auc</span>. Model tunggal{' '}
              <strong className="font-semibold text-ink">HistGradientBoosting</strong> dipilih
              berdasarkan ROC-AUC OOF tertinggi (<span className="num-mono">0.8050</span>) dan
              kualitas kalibrasi probabilitas yang baik (Brier{' '}
              <span className="num-mono">0.1068</span>, ECE{' '}
              <span className="num-mono">0.0061</span>) untuk mendukung What-If Simulation.
            </p>

            <div className="bg-surface border border-border rounded-md overflow-x-auto shadow-[var(--shadow-subtle)]">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-surface-low border-b border-border text-ink-secondary">
                    <th className="py-3 px-3 font-semibold">Model</th>
                    <th className="py-3 px-2 font-semibold text-right">Ambang</th>
                    <th className="py-3 px-2 font-semibold text-right">ROC-AUC</th>
                    <th className="py-3 px-2 font-semibold text-right">PR-AUC</th>
                    <th className="py-3 px-2 font-semibold text-right">Akurasi</th>
                    <th className="py-3 px-2 font-semibold text-right">Recall</th>
                    <th className="py-3 px-2 font-semibold text-right">Precision</th>
                    <th className="py-3 px-2.5 font-semibold text-right">F1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border num-mono">
                  {EVALUATED_MODELS.map((m) => (
                    <tr
                      key={m.name}
                      className={m.selected ? 'bg-primary-container/45' : ''}
                    >
                      <td className="py-3 px-3 font-body whitespace-nowrap">
                        <span className="font-semibold text-[13px] text-ink block">
                          {m.name}
                          {m.selected && (
                            <span className="ml-1.5 num-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-primary text-white">
                              terpilih
                            </span>
                          )}
                        </span>
                        <span className="text-[11.5px] text-ink-secondary">
                          {m.representation}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right text-ink-secondary">{m.threshold}</td>
                      <td className="py-3 px-2 text-right font-semibold text-primary-active">
                        {m.rocAuc}
                      </td>
                      <td className="py-3 px-2 text-right text-ink">{m.prAuc}</td>
                      <td className="py-3 px-2 text-right text-ink">{m.accuracy}</td>
                      <td className="py-3 px-2 text-right text-ink">{m.recall}</td>
                      <td className="py-3 px-2 text-right text-ink">{m.precision}</td>
                      <td className="py-3 px-2.5 text-right text-ink">{m.f1}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. What-If & Explainable AI */}
          <section id="whatif-xai" className="scroll-mt-24 flex flex-col gap-4 pt-6 border-t border-border">
            <h2 className="font-headline text-[22px] font-semibold text-ink">
              Simulasi What-If dan Explainable AI
            </h2>
            <p className="text-[15px] leading-[24px] text-ink-secondary">
              <strong className="font-semibold text-ink">What-If Simulation</strong> menjalankan
              model HistGradientBoosting yang sama terhadap vektor baseline dan skenario
              alternatif (mengubah indikator gaya hidup seperti BMI, aktivitas fisik, konsumsi
              buah, dan konsumsi sayuran) untuk mengamati sensitivitas probabilitas terkalibrasi.
            </p>
            <p className="text-[15px] leading-[24px] text-ink-secondary">
              <strong className="font-semibold text-ink">Explainable AI (XAI)</strong> menyajikan
              Permutation Importance global (penurunan ROC-AUC pada 15.000 sampel data uji)
              secara terpisah dari kontribusi lokal setiap jawaban terhadap estimasi individual.
            </p>
          </section>

          {/* 6. Keterbatasan Dataset & Sistem */}
          <section id="keterbatasan" className="scroll-mt-24 flex flex-col gap-4 pt-6 border-t border-border">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-warning" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="font-headline text-[22px] font-semibold text-ink">
                Keterbatasan dataset dan sistem
              </h2>
            </div>

            <ol className="flex flex-col gap-3">
              {MANDATORY_LIMITATIONS.map((text, idx) => (
                <li
                  key={idx}
                  className="bg-surface border border-border rounded-md px-4 py-3.5 flex items-start gap-3 text-[14px] leading-[22px] text-ink"
                >
                  <span className="num-mono text-[13px] font-semibold text-primary shrink-0 mt-0.5">
                    0{idx + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <DisclaimerNotice variant="warning" title="Penggunaan yang bertanggung jawab">
              Gunakan GlucoSense semata-mata sebagai sarana edukasi dan evaluasi akademik
              pembelajaran mesin. Untuk pemeriksaan atau penanganan kondisi medis, selalu rujuk
              ke dokter atau fasilitas layanan kesehatan resmi.
            </DisclaimerNotice>
          </section>
        </div>
      </div>
    </div>
  )
}
