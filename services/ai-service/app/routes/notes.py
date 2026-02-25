"""FastAPI routes for Clinical Notes AI operations."""
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

router = APIRouter()


class AnalyzeNotesRequest(BaseModel):
    notes: str
    procedureCodes: list[str]
    diagnosisCodes: list[str]
    payerId: str


class StructureNoteRequest(BaseModel):
    transcript: list[dict]
    specialty: str
    noteType: str
    patientContext: dict | None = None


class AppealLetterRequest(BaseModel):
    denialReason: str
    procedureCodes: list[str]
    diagnosisCodes: list[str]
    appealReason: str
    additionalInfo: str = ""


@router.post("/analyze-notes")
async def analyze_notes(request: Request, body: AnalyzeNotesRequest):
    engine = request.app.state.ai_engine
    result = await engine.analyze_clinical_notes(
        notes=body.notes,
        procedure_codes=body.procedureCodes,
        diagnosis_codes=body.diagnosisCodes,
        payer_id=body.payerId,
    )
    return result


@router.post("/structure-note")
async def structure_note(request: Request, body: StructureNoteRequest):
    engine = request.app.state.ai_engine
    result = await engine.structure_clinical_note(
        transcript=body.transcript,
        specialty=body.specialty,
        note_type=body.noteType,
        patient_context=body.patientContext,
    )
    return result


@router.post("/appeal-letter")
async def generate_appeal_letter(request: Request, body: AppealLetterRequest):
    engine = request.app.state.ai_engine
    letter = await engine.generate_appeal_letter(
        denial_reason=body.denialReason,
        procedure_codes=body.procedureCodes,
        diagnosis_codes=body.diagnosisCodes,
        appeal_reason=body.appealReason,
        additional_info=body.additionalInfo,
    )
    return {"appealLetter": letter}
