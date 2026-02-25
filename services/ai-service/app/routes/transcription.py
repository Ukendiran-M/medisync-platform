"""FastAPI routes for Audio Transcription."""
from fastapi import APIRouter, UploadFile, File, Form, Request

router = APIRouter()


@router.post("/transcribe")
async def transcribe_audio(
    request: Request,
    audio: UploadFile = File(...),
    specialty: str = Form(default="primary_care"),
):
    engine = request.app.state.ai_engine
    audio_data = await audio.read()
    result = await engine.transcribe_audio(audio_data, specialty)
    return result
