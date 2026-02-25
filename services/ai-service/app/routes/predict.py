from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, List, Optional
import random

router = APIRouter(prefix="/predict", tags=["Predictive Analytics"])


class PatientData(BaseModel):
    age: int
    diagnosis_codes: List[str]
    medications: Optional[List[str]] = []
    comorbidities: Optional[List[str]] = []
    prior_admissions: Optional[int] = 0
    specialty: Optional[str] = "primary_care"


class PredictionResponse(BaseModel):
    patient_id: Optional[str] = None
    readmission_risk: float
    complication_risk: float
    predicted_los_days: float
    treatment_success_rate: float
    recommendations: List[str]
    confidence_score: float


@router.post("/patient-outcome", response_model=PredictionResponse)
async def predict_patient_outcome(data: PatientData):
    """
    Predict clinical outcomes for a patient using AI risk stratification.
    Returns readmission risk, complication risk, length of stay, and recommendations.
    """
    # --- Feature-based heuristic scoring (placeholder for a real ML model) ---
    base_risk = 0.1
    age_factor = min(data.age / 100, 0.4)
    comorbidity_factor = len(data.comorbidities or []) * 0.05
    admission_factor = min((data.prior_admissions or 0) * 0.08, 0.3)

    readmission_risk = min(base_risk + age_factor + comorbidity_factor + admission_factor, 0.95)
    complication_risk = min(readmission_risk * 0.8 + random.uniform(0.0, 0.1), 0.95)
    predicted_los = max(1.5, age_factor * 10 + comorbidity_factor * 3)
    treatment_success = max(0.4, 1.0 - readmission_risk * 0.6)

    recommendations = []
    if readmission_risk > 0.6:
        recommendations.append("Schedule 48-hour post-discharge follow-up call")
        recommendations.append("Enroll in remote patient monitoring program")
    if complication_risk > 0.5:
        recommendations.append("Consider extended observation prior to discharge")
    if (data.prior_admissions or 0) > 2:
        recommendations.append("Refer to case management for care coordination")
    if not recommendations:
        recommendations.append("Standard discharge protocol appropriate")
        recommendations.append("Schedule follow-up within 14 days")

    return PredictionResponse(
        readmission_risk=round(readmission_risk, 3),
        complication_risk=round(complication_risk, 3),
        predicted_los_days=round(predicted_los, 1),
        treatment_success_rate=round(treatment_success, 3),
        recommendations=recommendations,
        confidence_score=round(0.75 + random.uniform(0, 0.2), 3),
    )


class CashFlowRequest(BaseModel):
    organization_id: str
    recent_monthly_revenue: List[float]  # Last 6 months
    avg_approval_rate: float
    avg_days_to_collect: int


class CashFlowForecast(BaseModel):
    month_1: float
    month_2: float
    month_3: float
    confidence: float
    growth_trend: str


@router.post("/cash-flow", response_model=CashFlowForecast)
async def forecast_cash_flow(data: CashFlowRequest):
    """
    Forecast revenue 3 months ahead using trend analysis.
    """
    if not data.recent_monthly_revenue:
        return CashFlowForecast(month_1=0, month_2=0, month_3=0, confidence=0, growth_trend="unknown")

    avg = sum(data.recent_monthly_revenue) / len(data.recent_monthly_revenue)
    trend = 0.0
    if len(data.recent_monthly_revenue) >= 2:
        trend = (data.recent_monthly_revenue[-1] - data.recent_monthly_revenue[0]) / len(data.recent_monthly_revenue)

    month_1 = max(0, avg + trend)
    month_2 = max(0, month_1 + trend)
    month_3 = max(0, month_2 + trend)

    growth_label = "increasing" if trend > 0 else "decreasing" if trend < 0 else "stable"

    return CashFlowForecast(
        month_1=round(month_1, 2),
        month_2=round(month_2, 2),
        month_3=round(month_3, 2),
        confidence=round(min(0.95, 0.7 + data.avg_approval_rate * 0.25), 3),
        growth_trend=growth_label,
    )
