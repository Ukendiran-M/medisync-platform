from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from fastapi import Request

router = APIRouter(prefix="/coding", tags=["Medical Coding"])


class CodingRequest(BaseModel):
    text: str
    specialty: str = "primary_care"
    note_type: Optional[str] = "SOAP"


class CodeSuggestion(BaseModel):
    icd10: List[str]
    cpt: List[str]
    hcpcs: List[str]
    em_level: str
    confidence: float
    reasoning: str
    hcc_codes: Optional[List[str]] = []
    quality_measures: Optional[List[str]] = []


@router.post("/extract-codes", response_model=CodeSuggestion)
async def extract_medical_codes(request: Request, body: CodingRequest):
    """
    Extract ICD-10, CPT, and HCPCS codes from clinical text using Claude.
    Returns code suggestions with confidence and reasoning.
    """
    ai_engine = request.app.state.ai_engine
    try:
        result: Dict[str, Any] = await ai_engine.extract_medical_codes(body.text, body.specialty)
        return CodeSuggestion(
            icd10=result.get("icd10", []),
            cpt=result.get("cpt", []),
            hcpcs=result.get("hcpcs", []),
            em_level=result.get("emLevel", ""),
            confidence=result.get("confidence", 0.0),
            reasoning=result.get("reasoning", ""),
            hcc_codes=result.get("hccCodes", []),
            quality_measures=result.get("qualityMeasures", []),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class HCCRequest(BaseModel):
    diagnosis_codes: List[str]
    patient_age: int
    is_medicaid: bool = False


class HCCResult(BaseModel):
    raf_score: float
    hcc_categories: List[str]
    optimization_suggestions: List[str]


@router.post("/hcc-optimization", response_model=HCCResult)
async def hcc_optimization(body: HCCRequest):
    """
    Hierarchical Condition Category (HCC) RAF score optimization.
    Returns RAF score and HCC capture opportunities.
    """
    # RAF scoring heuristic based on ICD-10 categories
    hcc_map = {
        "E11": ("HCC 19 – Diabetes without complication", 0.118),
        "E13": ("HCC 17 – Diabetes with acute complications", 0.302),
        "I50": ("HCC 85 – Congestive Heart Failure", 0.368),
        "I48": ("HCC 96 – Ischemic Heart Disease", 0.279),
        "J44": ("HCC 111 – COPD", 0.335),
        "C": ("HCC 10/11 – Cancer", 0.512),
        "N18": ("HCC 136 – Chronic Kidney Disease Stage 4", 0.289),
        "F33": ("HCC 59 – Major Depression", 0.412),
    }

    matched_hccs = []
    raf_score = 0.0
    for code in body.diagnosis_codes:
        for prefix, (hcc_name, weight) in hcc_map.items():
            if code.startswith(prefix):
                matched_hccs.append(hcc_name)
                raf_score += weight
                break

    # Age adjustment
    age_factor = 1.0 + (max(0, body.patient_age - 65) * 0.01)
    raf_score = round(raf_score * age_factor, 3)

    suggestions = []
    if raf_score < 0.5:
        suggestions.append("Review for undocumented chronic conditions")
    if not any(c.startswith("E11") or c.startswith("E13") for c in body.diagnosis_codes):
        suggestions.append("Confirm if patient has diabetes — common HCC gap")

    return HCCResult(
        raf_score=raf_score,
        hcc_categories=matched_hccs,
        optimization_suggestions=suggestions or ["HCC capture appears complete for submitted codes."],
    )
