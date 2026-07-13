from contextlib import asynccontextmanager
from pathlib import Path
import sys

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field


BASE_DIR = Path(__file__).resolve().parent
SERVER_DIR = BASE_DIR.parent
MODELS_DIR = BASE_DIR / "models"

if str(BASE_DIR) not in sys.path:
    sys.path.append(str(BASE_DIR))

from utils.preprocessing import preprocess_resume_text  # noqa: E402
from utils.recommendations import recommendations_for_role  # noqa: E402
from utils.role_mapping import (  # noqa: E402
    build_top_predictions,
    find_job_role_details,
    find_missing_skills,
)


class PredictionRequest(BaseModel):
    skills: list[str] = Field(
        default_factory=list,
        description="User's current skills.",
        examples=[["Python", "SQL", "Power BI"]],
    )
    projects: list[str] = Field(
        default_factory=list,
        description="Projects completed by the user.",
        examples=[["Stock Price Prediction"]],
    )
    experience: str = Field(
        default="",
        description="User's experience summary.",
        examples=["Internship"],
    )
    education: str = Field(
        default="",
        description="User's education background.",
        examples=["B.Tech CSE Data Science"],
    )
    certifications: list[str] = Field(
        default_factory=list,
        description="Certifications completed by the user.",
        examples=[["IBM Python"]],
    )


class PredictionResponse(BaseModel):
    predicted_role: str
    confidence: float
    top_predictions: list[dict]
    required_skills: list[str]
    missing_skills: list[str]
    recommended_certifications: list[str]
    recommended_projects: list[str]
    education_requirement: str | None
    experience_required: int | None


def resolve_dataset_path(file_name: str) -> Path:
    for folder_name in ("datasets", "Datasets"):
        dataset_path = SERVER_DIR / folder_name / file_name
        if dataset_path.exists():
            return dataset_path
    raise FileNotFoundError(f"Could not find {file_name} in server/datasets.")


def load_artifacts() -> dict:
    artifact_paths = {
        "model": MODELS_DIR / "career_model.pkl",
        "vectorizer": MODELS_DIR / "tfidf_vectorizer.pkl",
        "label_encoder": MODELS_DIR / "label_encoder.pkl",
    }

    missing = [str(path) for path in artifact_paths.values() if not path.exists()]
    if missing:
        raise FileNotFoundError(f"Missing model artifacts: {missing}")

    return {
        "model": joblib.load(artifact_paths["model"]),
        "vectorizer": joblib.load(artifact_paths["vectorizer"]),
        "label_encoder": joblib.load(artifact_paths["label_encoder"]),
    }


def load_job_roles() -> pd.DataFrame:
    job_roles_path = resolve_dataset_path("job_roles.csv")
    return pd.read_csv(job_roles_path)


@asynccontextmanager
async def lifespan(app: FastAPI):
    artifacts = load_artifacts()
    app.state.model = artifacts["model"]
    app.state.vectorizer = artifacts["vectorizer"]
    app.state.label_encoder = artifacts["label_encoder"]
    app.state.job_roles = load_job_roles()
    yield


app = FastAPI(
    title="Career Recommendation ML API",
    description="Predicts a career role from profile details and recommends missing skills.",
    version="1.0.0",
    lifespan=lifespan,
)


def build_resume_like_text(payload: PredictionRequest) -> str:
    sections = [
        ("skills", payload.skills),
        ("projects", payload.projects),
        ("experience", [payload.experience]),
        ("education", [payload.education]),
        ("certifications", payload.certifications),
    ]

    lines = []
    for heading, values in sections:
        lines.append(heading)
        cleaned_values = [str(value).strip() for value in values if str(value).strip()]
        if cleaned_values:
            lines.extend([f"- {value}" for value in cleaned_values])
        else:
            lines.append("- ")
    return "\n".join(lines)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}


@app.post(
    "/predict",
    response_model=PredictionResponse,
    tags=["Prediction"],
    summary="Predict a career role and missing skills",
)
def predict(payload: PredictionRequest, request: Request) -> PredictionResponse:
    try:
        resume_like_text = build_resume_like_text(payload)
        cleaned_text = preprocess_resume_text(resume_like_text)
        features = request.app.state.vectorizer.transform([cleaned_text])

        top_predictions = build_top_predictions(
            request.app.state.model,
            features,
            request.app.state.label_encoder,
            request.app.state.job_roles,
        )
        best_prediction = top_predictions[0]
        predicted_role = best_prediction["role"]
        confidence = best_prediction["confidence"]

        role_details = find_job_role_details(
            request.app.state.job_roles,
            predicted_role,
        )
        missing_skills = find_missing_skills(
            role_details["required_skills"],
            payload.skills,
        )
        recommendations = recommendations_for_role(predicted_role)

        return PredictionResponse(
            predicted_role=predicted_role,
            confidence=confidence,
            top_predictions=top_predictions,
            required_skills=role_details["required_skills"],
            missing_skills=missing_skills,
            recommended_certifications=recommendations["certifications"],
            recommended_projects=recommendations["projects"],
            education_requirement=role_details["education_requirement"],
            experience_required=role_details["experience_required"],
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {exc}",
        ) from exc
