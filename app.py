from pathlib import Path
from typing import Any, Literal, Optional
import json
import uvicorn
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict


BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
OUTPUTS_DIR = BASE_DIR / "outputs"
FIGURES_DIR = OUTPUTS_DIR / "figures"
MODEL_DIR = OUTPUTS_DIR / "models"
METADATA_PATH = MODEL_DIR / "model_metadata.json"
SUMMARY_PATH = OUTPUTS_DIR / "final_project_summary.json"

FEATURES = [
    "Age",
    "gender",
    "ethnicity",
    "education_level",
    "income_level",
    "employment_status",
    "smoking_status",
    "alcohol_consumption_per_week",
    "physical_activity_minutes_per_week",
    "diet_score",
    "sleep_hours_per_day",
    "screen_time_hours_per_day",
    "family_history_diabetes",
    "hypertension_history",
    "cardiovascular_history",
    "bmi",
    "waist_to_hip_ratio",
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "cholesterol_total",
    "hdl_cholesterol",
    "ldl_cholesterol",
    "triglycerides",
    "glucose_fasting",
    "glucose_postprandial",
    "insulin_level",
    "hba1c",
    "pulse_pressure",
    "cholesterol_ratio",
    "glucose_gap",
]


class PatientData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    Age: int = Field(..., ge=1, le=120)
    gender: Literal["Female", "Male", "Other"]
    ethnicity: Literal["Asian", "Black", "Hispanic", "Other", "White"]
    education_level: Literal["Graduate", "Highschool", "No formal", "Postgraduate"]
    income_level: Literal["High", "Low", "Lower-Middle", "Middle", "Upper-Middle"]
    employment_status: Literal["Employed", "Retired", "Student", "Unemployed"]
    smoking_status: Literal["Current", "Former", "Never"]
    alcohol_consumption_per_week: int = Field(..., ge=0, le=60)
    physical_activity_minutes_per_week: int = Field(..., ge=0, le=1000)
    diet_score: float = Field(..., ge=0, le=10)
    sleep_hours_per_day: float = Field(..., ge=0, le=16)
    screen_time_hours_per_day: float = Field(..., ge=0, le=24)
    family_history_diabetes: int = Field(..., ge=0, le=1)
    hypertension_history: int = Field(..., ge=0, le=1)
    cardiovascular_history: int = Field(..., ge=0, le=1)
    bmi: float = Field(..., ge=10, le=70)
    waist_to_hip_ratio: float = Field(..., ge=0.4, le=1.5)
    systolic_bp: int = Field(..., ge=70, le=240)
    diastolic_bp: int = Field(..., ge=40, le=160)
    heart_rate: int = Field(..., ge=35, le=180)
    cholesterol_total: int = Field(..., ge=80, le=400)
    hdl_cholesterol: int = Field(..., ge=10, le=120)
    ldl_cholesterol: int = Field(..., ge=20, le=300)
    triglycerides: int = Field(..., ge=20, le=600)
    glucose_fasting: int = Field(..., ge=50, le=350)
    glucose_postprandial: int = Field(..., ge=60, le=500)
    insulin_level: float = Field(..., ge=0, le=80)
    hba1c: float = Field(..., ge=3, le=14)


     


app = FastAPI(title="AI Health Risk Prediction")
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")
app.mount("/figures", StaticFiles(directory=FIGURES_DIR), name="figures")

_models: Optional[dict[str, Any]] = None
_model_error: Optional[str] = None


def model_dump_compat(model: BaseModel) -> dict[str, Any]:
    if hasattr(model, "model_dump"):
        return model.model_dump()
    return model.dict()


def load_json(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {}
    return json.loads(path.read_text())


def load_models() -> dict[str, Any]:
    global _models, _model_error

    if _models is not None:
        return _models
    if _model_error is not None:
        raise HTTPException(status_code=503, detail=_model_error)

    try:
        _models = {
            "health": joblib.load(MODEL_DIR / "best_health_score_model.pkl"),
            "severity": joblib.load(MODEL_DIR / "best_severity_model.pkl"),
            "label_encoder": joblib.load(MODEL_DIR / "severity_label_encoder.pkl"),
        }
        cluster_path = MODEL_DIR / "patient_cluster_model.pkl"
        if cluster_path.exists():
            _models["cluster"] = joblib.load(cluster_path)
        return _models
    except Exception as exc:
        _model_error = (
            "Model files could not be loaded. Run `pip install -r requirements.txt` "
            f"and make sure the files exist in {MODEL_DIR}. Details: {exc}"
        )
        raise HTTPException(status_code=503, detail=_model_error) from exc


def prepare_features(patient: PatientData) -> pd.DataFrame:
    row = model_dump_compat(patient)
    row["pulse_pressure"] = row["systolic_bp"] - row["diastolic_bp"]
    row["cholesterol_ratio"] = round(row["cholesterol_total"] / max(row["hdl_cholesterol"], 1), 2)
    row["glucose_gap"] = row["glucose_postprandial"] - row["glucose_fasting"]
    return pd.DataFrame([row])[FEATURES]


def health_status(score: float) -> str:
    if score >= 80:
        return "Healthy"
    if score >= 60:
        return "Moderate"
    return "Risky"


def risk_factors(patient: PatientData) -> list[str]:
    factors = []
    if patient.glucose_fasting >= 126:
        factors.append("High fasting glucose")
    if patient.hba1c >= 6.5:
        factors.append("High HbA1c")
    if patient.bmi >= 30:
        factors.append("High BMI")
    if patient.systolic_bp >= 140 or patient.diastolic_bp >= 90:
        factors.append("High blood pressure")
    if patient.physical_activity_minutes_per_week < 150:
        factors.append("Low exercise")
    if patient.sleep_hours_per_day < 6:
        factors.append("Low sleep")
    if patient.diet_score < 5:
        factors.append("Low diet score")
    if patient.smoking_status == "Current":
        factors.append("Active smoker")
    return factors


@app.get("/")
def home() -> FileResponse:
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/api/health")
def api_health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/project-summary")
def project_summary() -> dict[str, Any]:
    summary = load_json(SUMMARY_PATH)
    metadata = load_json(METADATA_PATH)
    merged = {**summary, **metadata}
    merged["fastapi_file"] = str(BASE_DIR / "app.py")
    return merged


@app.post("/predict")
def predict_health_risk(patient: PatientData) -> dict[str, Any]:
    models = load_models()
    patient_df = prepare_features(patient)

    score = float(np.clip(models["health"].predict(patient_df)[0], 0, 100).round(2))
    severity_code = int(models["severity"].predict(patient_df)[0])
    severity_label = str(models["label_encoder"].inverse_transform([severity_code])[0])

    response = {
        "health_score": score,
        "health_status": health_status(score),
        "severity_prediction": severity_label,
        "risk_factors": risk_factors(patient),
    }

    cluster_model = models.get("cluster")
    if cluster_model is not None:
        response["patient_cluster"] = int(cluster_model.predict(patient_df)[0])

    return response
if __name__ == "__main__":
    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )