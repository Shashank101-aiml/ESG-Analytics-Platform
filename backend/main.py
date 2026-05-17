"""
ESG Risk Prediction API
FastAPI backend with Random Forest + Gradient Boosting models
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import pickle
import numpy as np
import pandas as pd

app = FastAPI(title="ESG Risk Prediction API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load models on startup ──────────────────────────────────────────────────
with open("models.pkl", "rb") as f:
    bundle = pickle.load(f)

rf_model   = bundle["rf"]
gb_model   = bundle["gb"]
encoders   = bundle["encoders"]
meta       = bundle["meta"]
companies  = pd.DataFrame(meta["companies"])


# ── Helpers ─────────────────────────────────────────────────────────────────
RISK_COLORS = {
    "Negligible": "#22c55e",
    "Low":        "#84cc16",
    "Medium":     "#f59e0b",
    "High":       "#ef4444",
    "Severe":     "#7c3aed",
}

def encode_features(row: dict) -> np.ndarray:
    num = [
        row["total_esg"],
        row["env_score"],
        row["gov_score"],
        row["social_score"],
        row["controversy_score"],
    ]
    cat = []
    for col, key in [
        ("Sector",            "sector"),
        ("Industry",          "industry"),
        ("Controversy Level", "controversy_level"),
    ]:
        le = encoders[col]
        val = row.get(key, "Unknown")
        if val not in le.classes_:
            val = le.classes_[0]          # fallback to first known class
        cat.append(le.transform([val])[0])
    return np.array([num + cat])


def predict_both(features: np.ndarray) -> dict:
    le = encoders["ESG Risk Level"]

    rf_proba  = rf_model.predict_proba(features)[0]
    rf_pred   = le.classes_[np.argmax(rf_proba)]
    rf_conf   = float(np.max(rf_proba))

    gb_proba  = gb_model.predict_proba(features)[0]
    gb_pred   = le.classes_[np.argmax(gb_proba)]
    gb_conf   = float(np.max(gb_proba))

    return {
        "random_forest": {
            "prediction": rf_pred,
            "confidence": round(rf_conf * 100, 1),
            "color":      RISK_COLORS.get(rf_pred, "#6b7280"),
            "probabilities": {
                cls: round(float(p) * 100, 1)
                for cls, p in zip(le.classes_, rf_proba)
            },
        },
        "gradient_boosting": {
            "prediction": gb_pred,
            "confidence": round(gb_conf * 100, 1),
            "color":      RISK_COLORS.get(gb_pred, "#6b7280"),
            "probabilities": {
                cls: round(float(p) * 100, 1)
                for cls, p in zip(le.classes_, gb_proba)
            },
        },
        "ensemble_prediction": rf_pred if rf_pred == gb_pred else (
            rf_pred if rf_conf >= gb_conf else gb_pred
        ),
    }


# ── Schemas ─────────────────────────────────────────────────────────────────
class CompanyNameRequest(BaseModel):
    company_name: str
    model: Optional[str] = "both"   # "rf" | "gb" | "both"


class ManualInputRequest(BaseModel):
    total_esg: float
    env_score: float
    gov_score: float
    social_score: float
    controversy_score: float
    sector: Optional[str] = "Unknown"
    industry: Optional[str] = "Unknown"
    controversy_level: Optional[str] = "Unknown"


# ── Endpoints ────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "ok", "message": "ESG Risk Prediction API"}


@app.get("/meta")
def get_meta():
    return {
        "total_companies": len(companies),
        "model_accuracy": {
            "random_forest":     meta["rf_accuracy"],
            "gradient_boosting": meta["gb_accuracy"],
        },
        "risk_classes": meta["classes"],
        "features":     meta["feature_cols"],
        "sectors":      sorted(companies["Sector"].dropna().unique().tolist()),
        "controversy_levels": sorted(
            companies["Controversy Level"].dropna().unique().tolist()
        ),
    }


@app.get("/companies/search")
def search_companies(q: str, limit: int = 10):
    """Fuzzy search companies by name or symbol."""
    q_lower = q.lower()
    mask = (
        companies["Name"].str.lower().str.contains(q_lower, na=False) |
        companies["Symbol"].str.lower().str.contains(q_lower, na=False)
    )
    results = companies[mask].head(limit)
    return {
        "results": results[["Symbol", "Name", "Sector", "Industry", "ESG Risk Level"]].to_dict("records"),
        "count": int(mask.sum()),
    }


@app.post("/predict/by-name")
def predict_by_name(req: CompanyNameRequest):
    """Look up a company from the dataset by name and predict ESG risk."""
    q = req.company_name.lower()
    mask = (
        companies["Name"].str.lower().str.contains(q, na=False) |
        companies["Symbol"].str.lower().str.contains(q, na=False)
    )
    matches = companies[mask]

    if matches.empty:
        raise HTTPException(
            status_code=404,
            detail=f"Company '{req.company_name}' not found in dataset. "
                   "Try the /predict/manual endpoint with custom scores."
        )

    row = matches.iloc[0]

    def safe(val, default=0.0):
        try:
            v = float(val)
            return v if not np.isnan(v) else default
        except Exception:
            return default

    features_dict = {
        "total_esg":          safe(row["Total ESG Risk score"]),
        "env_score":          safe(row["Environment Risk Score"]),
        "gov_score":          safe(row["Governance Risk Score"]),
        "social_score":       safe(row["Social Risk Score"]),
        "controversy_score":  safe(row["Controversy Score"]),
        "sector":             str(row["Sector"]) if pd.notna(row["Sector"]) else "Unknown",
        "industry":           str(row["Industry"]) if pd.notna(row["Industry"]) else "Unknown",
        "controversy_level":  str(row["Controversy Level"]) if pd.notna(row["Controversy Level"]) else "Unknown",
    }

    features = encode_features(features_dict)
    predictions = predict_both(features)

    return {
        "company": {
            "name":              row["Name"],
            "symbol":            row["Symbol"],
            "sector":            features_dict["sector"],
            "industry":          features_dict["industry"],
            "actual_esg_level":  str(row["ESG Risk Level"]) if pd.notna(row["ESG Risk Level"]) else "Unknown",
        },
        "input_scores": {
            "total_esg":         features_dict["total_esg"],
            "environment":       features_dict["env_score"],
            "governance":        features_dict["gov_score"],
            "social":            features_dict["social_score"],
            "controversy":       features_dict["controversy_score"],
            "controversy_level": features_dict["controversy_level"],
        },
        "predictions": predictions,
    }


@app.post("/predict/manual")
def predict_manual(req: ManualInputRequest):
    """Predict ESG risk from manually entered scores."""
    features_dict = req.dict()
    features = encode_features(features_dict)
    predictions = predict_both(features)
    return {
        "input_scores": req.dict(),
        "predictions":  predictions,
    }


@app.get("/dataset/stats")
def dataset_stats():
    """Return distribution stats for the dataset."""
    risk_dist = companies["ESG Risk Level"].value_counts().to_dict()
    sector_dist = companies["Sector"].value_counts().head(10).to_dict()
    avg_scores = {
        "total_esg":    round(companies["Total ESG Risk score"].mean(), 2),
        "environment":  round(companies["Environment Risk Score"].mean(), 2),
        "governance":   round(companies["Governance Risk Score"].mean(), 2),
        "social":       round(companies["Social Risk Score"].mean(), 2),
    }
    return {
        "risk_distribution": risk_dist,
        "top_sectors":       sector_dist,
        "average_scores":    avg_scores,
        "model_performance": {
            "random_forest":     {"accuracy": meta["rf_accuracy"], "report": meta["rf_report"]},
            "gradient_boosting": {"accuracy": meta["gb_accuracy"], "report": meta["gb_report"]},
        },
    }