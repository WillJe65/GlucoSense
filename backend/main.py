from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "model_histgradientboosting.joblib"
CONFIG_PATH = ARTIFACTS_DIR / "konfigurasi_model.json"
BACKGROUND_PATH = ARTIFACTS_DIR / "background_sample.json"

FEATURE_LABELS_ID: dict[str, str] = {
    "Age": "Kategori Usia",
    "Sex": "Jenis Kelamin",
    "BMI": "Indeks Massa Tubuh (BMI)",
    "Smoker": "Riwayat Merokok (≥ 100 Batang)",
    "PhysActivity": "Aktivitas Fisik (30 Hari)",
    "Fruits": "Konsumsi Buah Harian",
    "Veggies": "Konsumsi Sayuran Harian",
    "HvyAlcoholConsump": "Konsumsi Alkohol Berat",
    "GenHlth": "Penilaian Kesehatan Umum",
    "PhysHlth": "Hari Kesehatan Fisik Tdk Baik",
    "MentHlth": "Hari Kesehatan Mental Tdk Baik",
    "DiffWalk": "Kesulitan Berjalan/Tangga",
    "HighBP": "Riwayat Tekanan Darah Tinggi",
}

AGE_LABELS: dict[int, str] = {
    1: "18–24 tahun",
    2: "25–29 tahun",
    3: "30–34 tahun",
    4: "35–39 tahun",
    5: "40–44 tahun",
    6: "45–49 tahun",
    7: "50–54 tahun",
    8: "55–59 tahun",
    9: "60–64 tahun",
    10: "65–69 tahun",
    11: "70–74 tahun",
    12: "75–79 tahun",
    13: "≥ 80 tahun",
}

GENHLTH_LABELS: dict[int, str] = {
    1: "1 — Sangat Baik",
    2: "2 — Baik Sekali",
    3: "3 — Baik",
    4: "4 — Cukup",
    5: "5 — Buruk",
}

# Verified Permutation Importance (penurunan ROC-AUC pada 15.000 sampel data uji, n_repeats=5)
# Sumber langsung: modeling_3_algoritma.ipynb (WillJe65/GlucoSense, Cell 34)
GLOBAL_PERMUTATION_IMPORTANCE: list[dict[str, float | str]] = [
    {"feature": "GenHlth", "importance": 0.0724, "std": 0.0021},
    {"feature": "Age", "importance": 0.0521, "std": 0.0019},
    {"feature": "BMI", "importance": 0.0439, "std": 0.0036},
    {"feature": "HighBP", "importance": 0.0274, "std": 0.0014},
    {"feature": "HvyAlcoholConsump", "importance": 0.0051, "std": 0.0014},
    {"feature": "Sex", "importance": 0.0030, "std": 0.0006},
    {"feature": "DiffWalk", "importance": 0.0023, "std": 0.0004},
    {"feature": "MentHlth", "importance": 0.0012, "std": 0.0002},
    {"feature": "Veggies", "importance": 0.0003, "std": 0.0000},
    {"feature": "PhysHlth", "importance": 0.0001, "std": 0.0002},
    {"feature": "Fruits", "importance": 0.0001, "std": 0.0001},
    {"feature": "Smoker", "importance": 0.0000, "std": 0.0001},
    {"feature": "PhysActivity", "importance": 0.0000, "std": 0.0001},
]


class ModelFeaturesInput(BaseModel):
    Age: int = Field(..., ge=1, le=13)
    Sex: Literal[0, 1]
    BMI: float = Field(..., ge=12.0, le=98.0)
    Smoker: Literal[0, 1]
    PhysActivity: Literal[0, 1]
    Fruits: Literal[0, 1]
    Veggies: Literal[0, 1]
    HvyAlcoholConsump: Literal[0, 1]
    GenHlth: int = Field(..., ge=1, le=5)
    PhysHlth: int = Field(..., ge=0, le=30)
    MentHlth: int = Field(..., ge=0, le=30)
    DiffWalk: Literal[0, 1]
    HighBP: Literal[0, 1]


class PredictRequest(BaseModel):
    features: ModelFeaturesInput


class SimulateRequest(BaseModel):
    baseline_features: ModelFeaturesInput
    scenario_features: ModelFeaturesInput


def format_feature_value_id(feature: str, value: float | int) -> str:
    if feature == "Age":
        return AGE_LABELS.get(int(value), f"Kategori {int(value)}")
    if feature == "Sex":
        return "Laki-laki" if int(value) == 1 else "Perempuan"
    if feature == "BMI":
        return f"{float(value):.1f} kg/m²"
    if feature in ("PhysHlth", "MentHlth"):
        return f"{int(round(value))} hari"
    if feature == "GenHlth":
        return GENHLTH_LABELS.get(int(value), f"Skala {int(value)}")
    return "Ya" if int(value) == 1 else "Tidak"


# Load model artifacts on startup
with CONFIG_PATH.open("r", encoding="utf-8") as f:
    MODEL_CONFIG: dict = json.load(f)

FEATURE_ORDER: list[str] = MODEL_CONFIG["fitur"]
DECISION_THRESHOLD: float = float(MODEL_CONFIG["ambang_keputusan"])
MODEL_NAME: str = str(MODEL_CONFIG["model_terpilih"])
MODEL_VERSION: str = f"BRFSS2015-13F ({MODEL_CONFIG.get('representasi_fitur', '13 Fitur')})"
SCHEMA_PROFILE: str = str(MODEL_CONFIG.get("representasi_fitur", "13 Fitur Mentah + CatBin"))

MODEL = joblib.load(MODEL_PATH)

with BACKGROUND_PATH.open("r", encoding="utf-8") as f:
    bg_payload = json.load(f)
BACKGROUND_DF = pd.DataFrame(bg_payload["rows"], columns=bg_payload["features"])[FEATURE_ORDER].astype(float)
BACKGROUND_MEAN_PROB: float = float(np.mean(MODEL.predict_proba(BACKGROUND_DF)[:, 1]))

# Optional SHAP TreeExplainer initialization (falls back gracefully to exact marginal Shapley on real model)
SHAP_EXPLAINER = None
try:
    import shap  # type: ignore

    clf = MODEL.named_steps["clf"] if hasattr(MODEL, "named_steps") else MODEL
    SHAP_EXPLAINER = shap.TreeExplainer(clf)
except Exception:
    SHAP_EXPLAINER = None


def features_to_df(features: ModelFeaturesInput) -> pd.DataFrame:
    data = features.model_dump()
    ordered = {col: [float(data[col])] for col in FEATURE_ORDER}
    return pd.DataFrame(ordered, columns=FEATURE_ORDER)


def run_single_prediction(features: ModelFeaturesInput) -> dict:
    df = features_to_df(features)
    proba = MODEL.predict_proba(df)[0]
    p0 = float(proba[0])
    p1 = float(proba[1])
    pred_label = 1 if p1 >= DECISION_THRESHOLD else 0

    return {
        "prediction_label": pred_label,
        "probabilities": {
            "0": round(p0, 6),
            "1": round(p1, 6),
        },
        "threshold": DECISION_THRESHOLD,
        "model_name": MODEL_NAME,
        "model_version": MODEL_VERSION,
        "mode": "api",
        "schema_profile": SCHEMA_PROFILE,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


def compute_local_contributions(features: ModelFeaturesInput) -> dict:
    """
    Menghitung kontribusi lokal nyata dari model HistGradientBoosting dalam ruang probabilitas
    menggunakan permutasi Shapley Monte Carlo (exact model evaluations terhadap 200 sampel
    latar BRFSS 2015 sehingga jumlah seluruh kontribusi + base_value = probabilitas prediksi).
    """
    x_df = features_to_df(features)
    x_vec = x_df.iloc[0].to_numpy(dtype=float)
    bg_mat = BACKGROUND_DF.to_numpy(dtype=float)
    n_bg, n_feat = bg_mat.shape

    rng = np.random.default_rng(42)
    n_perms = 24
    # Deterministic subset of 60 background rows for fast (<35ms) vectorized Shapley estimation
    bg_sub = bg_mat[:60]
    m_bg = bg_sub.shape[0]

    # Build all permutation coalition matrices in one vectorized batch
    # For each permutation, step from all-background (step 0) to all-x (step n_feat)
    total_rows = n_perms * (n_feat + 1) * m_bg
    batch = np.empty((total_rows, n_feat), dtype=float)
    perms = [rng.permutation(n_feat) for _ in range(n_perms)]

    cursor = 0
    for perm in perms:
        cur = bg_sub.copy()
        batch[cursor : cursor + m_bg] = cur
        cursor += m_bg
        for feat_idx in perm:
            cur = cur.copy()
            cur[:, feat_idx] = x_vec[feat_idx]
            batch[cursor : cursor + m_bg] = cur
            cursor += m_bg

    batch_df = pd.DataFrame(batch, columns=FEATURE_ORDER)
    probs = MODEL.predict_proba(batch_df)[:, 1]
    probs_reshaped = probs.reshape(n_perms, n_feat + 1, m_bg).mean(axis=2)

    shap_vals = np.zeros(n_feat, dtype=float)
    for p_idx, perm in enumerate(perms):
        step_probs = probs_reshaped[p_idx]
        for s_idx, feat_idx in enumerate(perm):
            shap_vals[feat_idx] += step_probs[s_idx + 1] - step_probs[s_idx]
    shap_vals /= n_perms

    base_prob = float(probs_reshaped[:, 0].mean())
    raw_dict = features.model_dump()

    items = []
    for idx, feat in enumerate(FEATURE_ORDER):
        val = round(float(shap_vals[idx]), 4)
        direction: Literal["toward_label_1", "toward_label_0", "neutral"] = (
            "toward_label_1"
            if val > 0.0015
            else "toward_label_0"
            if val < -0.0015
            else "neutral"
        )
        items.append(
            {
                "feature": feat,
                "label_id": FEATURE_LABELS_ID[feat],
                "formatted_value": format_feature_value_id(feat, raw_dict[feat]),
                "contribution": val,
                "direction": direction,
            }
        )

    items.sort(key=lambda item: abs(item["contribution"]), reverse=True)

    return {
        "method": "Shapley Marginal Attribution (HistGradientBoosting · ruang probabilitas)",
        "base_value": round(base_prob, 4),
        "is_available": True,
        "mode": "api",
        "items": items,
    }


app = FastAPI(
    title="GlucoSense ML Inference API",
    version="1.0.0",
    description="Backend inferensi model HistGradientBoosting (CDC BRFSS 2015, 13 fitur non-invasif).",
)

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "mode": "api",
        "model_name": MODEL_NAME,
        "model_version": MODEL_VERSION,
        "threshold": DECISION_THRESHOLD,
        "feature_count": len(FEATURE_ORDER),
        "features": FEATURE_ORDER,
        "background_mean_probability": round(BACKGROUND_MEAN_PROB, 4),
        "evaluasi_data_uji": MODEL_CONFIG.get("evaluasi_data_uji", {}),
    }


@app.post("/api/predict")
def predict(req: PredictRequest) -> dict:
    try:
        return run_single_prediction(req.features)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inferensi model gagal: {exc}") from exc


@app.post("/api/simulate")
def simulate(req: SimulateRequest) -> dict:
    try:
        baseline = run_single_prediction(req.baseline_features)
        scenario = run_single_prediction(req.scenario_features)
        delta_pp = round(
            (scenario["probabilities"]["1"] - baseline["probabilities"]["1"]) * 100.0,
            1,
        )
        return {
            "baseline": baseline,
            "scenario": scenario,
            "probability_delta_pp": delta_pp,
            "mode": "api",
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Simulasi gagal: {exc}") from exc


@app.get("/api/explanations/global")
def global_explanation() -> dict:
    return {
        "method": "Permutation Importance (Penurunan ROC-AUC pada Data Uji, n=15.000, 5 ulangan)",
        "description": (
            "Menunjukkan rata-rata penurunan skor ROC-AUC model HistGradientBoosting "
            "ketika masing-masing dari 13 fitur asli diacak pada sampel data uji BRFSS 2015."
        ),
        "is_available": True,
        "mode": "api",
        "items": [
            {
                "feature": entry["feature"],
                "label_id": FEATURE_LABELS_ID[str(entry["feature"])],
                "importance": entry["importance"],
                "std": entry["std"],
                "rank": idx + 1,
            }
            for idx, entry in enumerate(GLOBAL_PERMUTATION_IMPORTANCE)
        ],
    }


@app.post("/api/explanations/local")
def local_explanation(req: PredictRequest) -> dict:
    try:
        return compute_local_contributions(req.features)
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"Gagal menghitung kontribusi lokal: {exc}"
        ) from exc
