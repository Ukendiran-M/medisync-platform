"""
Core AI Engine - Integrates Anthropic Claude + OpenAI for medical intelligence
"""
import json
import logging
from typing import Any

import anthropic
from openai import AsyncOpenAI

logger = logging.getLogger(__name__)

SPECIALTY_PROMPTS = {
    "oncology": "medical oncology discussing cancer treatment, chemotherapy, staging, tumor markers, RECIST criteria",
    "mental_health": "psychiatry discussing mental status exam, mood, affect, thought process, risk assessment, PHQ-9, GAD-7",
    "cardiology": "cardiology discussing chest pain, EKG findings, ejection fraction, cardiac catheterization, heart failure",
    "primary_care": "primary care discussing preventive health, chronic disease management, medication reconciliation",
    "orthopedics": "orthopedics discussing range of motion, joint assessment, fracture classification, surgical planning",
}


class AIEngine:
    def __init__(self, anthropic_key: str, openai_key: str):
        self.anthropic = anthropic.Anthropic(api_key=anthropic_key)
        self.openai = AsyncOpenAI(api_key=openai_key)
        self.model = "claude-3-5-sonnet-20241022"
        logger.info("AI Engine initialized with Claude 3.5 Sonnet + OpenAI Whisper")

    async def analyze_clinical_notes(
        self,
        notes: str,
        procedure_codes: list[str],
        diagnosis_codes: list[str],
        payer_id: str,
    ) -> dict[str, Any]:
        """Extract structured data from clinical notes and assess denial risk."""

        prompt = f"""You are a senior medical coding and billing expert with 20+ years of experience.

Analyze the following clinical notes and provide a comprehensive assessment:

## Clinical Notes:
{notes}

## Procedure Codes Being Requested: {', '.join(procedure_codes)}
## Diagnosis Codes: {', '.join(diagnosis_codes)}

Please provide a JSON response with:
{{
  "extractedData": {{
    "primaryDiagnosis": "main diagnosis found",
    "secondaryDiagnoses": ["list", "of", "secondary"],
    "keyFindings": ["important clinical findings"],
    "medicalNecessityStatement": "clear justification for procedure",
    "riskFactors": ["factors that might affect approval"],
    "recommendedAdditionalDocs": ["any missing documentation"],
    "diagnosisConfidence": 0.95,
    "procedureConfidence": 0.90
  }},
  "denialRiskScore": 0.25,
  "confidenceScore": 0.88,
  "recommendations": ["action items to improve approval chances"]
}}

Be specific and clinically accurate. Denial risk score: 0.0 = very low risk, 1.0 = very high risk."""

        response = self.anthropic.messages.create(
            model=self.model,
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}],
        )

        raw = response.content[0].text
        # Extract JSON from response
        try:
            start = raw.find("{")
            end = raw.rfind("}") + 1
            return json.loads(raw[start:end])
        except Exception:
            return {
                "extractedData": {"keyFindings": [], "medicalNecessityStatement": raw},
                "denialRiskScore": 0.5,
                "confidenceScore": 0.5,
                "recommendations": [],
            }

    async def generate_appeal_letter(
        self,
        denial_reason: str,
        procedure_codes: list[str],
        diagnosis_codes: list[str],
        appeal_reason: str,
        additional_info: str = "",
    ) -> str:
        """Generate a professional insurance appeal letter."""

        prompt = f"""You are an expert healthcare attorney and medical billing specialist.

Generate a professional, compelling insurance appeal letter for the following denied claim:

**Denial Reason:** {denial_reason}
**Procedure Codes:** {', '.join(procedure_codes)}
**Diagnosis Codes:** {', '.join(diagnosis_codes)}
**Our Appeal Basis:** {appeal_reason}
**Additional Information:** {additional_info}

Write a formal appeal letter that:
1. References the denial clearly
2. Cites relevant medical necessity guidelines
3. References peer-reviewed evidence when applicable
4. Requests reconsideration with urgency appropriate to the case
5. Includes a professional closing requesting a response within 30 days

Format as a formal business letter ready to send."""

        response = self.anthropic.messages.create(
            model=self.model,
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}],
        )
        return response.content[0].text

    async def structure_clinical_note(
        self,
        transcript: list[dict],
        specialty: str,
        note_type: str,
        patient_context: dict | None = None,
    ) -> dict[str, Any]:
        """Convert raw transcript into a structured clinical note."""

        # Format transcript
        formatted_transcript = "\n".join(
            [f"{seg.get('speaker', 'Unknown').upper()}: {seg.get('text', '')}"
             for seg in transcript]
        )

        context_str = ""
        if patient_context:
            context_str = f"\n\nPatient Context:\n{json.dumps(patient_context, indent=2)}"

        prompt = f"""You are an expert medical scribe for {specialty}.

Convert the following patient-provider conversation into a structured {note_type} clinical note.{context_str}

## Conversation Transcript:
{formatted_transcript}

Provide a JSON response:
{{
  "structuredNote": {{
    "chiefComplaint": "...",
    "historyOfPresentIllness": "...",
    "pastMedicalHistory": "...",
    "medications": "...",
    "allergies": "...",
    "reviewOfSystems": "...",
    "physicalExamination": "...",
    "assessment": "...",
    "plan": "...",
    "followUp": "..."
  }},
  "suggestedCodes": {{
    "icd10Primary": "X00.0",
    "icd10Secondary": ["Y00.0"],
    "cpt": ["99213"],
    "emLevel": "99213",
    "hcpcs": []
  }},
  "clinicalEntities": {{
    "medications": [{{"text": "...", "normalizedName": "...", "confidence": 0.95}}],
    "diagnoses": [{{"text": "...", "code": "...", "confidence": 0.90}}],
    "procedures": [],
    "symptoms": [],
    "labValues": [],
    "vitalSigns": {{}}
  }},
  "qualityScore": 0.92,
  "qualityIssues": []
}}

Use proper medical terminology. Be clinically accurate and complete."""

        response = self.anthropic.messages.create(
            model=self.model,
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )

        raw = response.content[0].text
        try:
            start = raw.find("{")
            end = raw.rfind("}") + 1
            return json.loads(raw[start:end])
        except Exception:
            return {
                "structuredNote": {"assessment": raw},
                "suggestedCodes": {"icd10Secondary": [], "cpt": [], "hcpcs": []},
                "clinicalEntities": {},
                "qualityScore": 0,
                "qualityIssues": [{"section": "all", "severity": "warning", "message": "Failed to parse structured note"}],
            }

    async def transcribe_audio(self, audio_data: bytes, specialty: str) -> dict[str, Any]:
        """Transcribe audio using OpenAI Whisper with medical vocabulary."""

        specialty_prompt = SPECIALTY_PROMPTS.get(specialty, "medical consultation")

        import io
        audio_file = io.BytesIO(audio_data)
        audio_file.name = "recording.webm"

        response = await self.openai.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            language="en",
            prompt=f"Medical {specialty_prompt}. Use proper medical terminology.",
            response_format="verbose_json",
            timestamp_granularities=["segment"],
        )

        segments = []
        for seg in (response.segments or []):
            segments.append({
                "speaker": "unknown",  # Diarization would need additional processing
                "text": seg.text.strip(),
                "confidence": 0.95,
                "startTime": seg.start,
                "endTime": seg.end,
            })

        return {"segments": segments, "fullText": response.text, "language": response.language}

    async def extract_medical_codes(self, text: str, specialty: str) -> dict[str, Any]:
        """Extract and suggest medical codes from clinical text."""

        prompt = f"""Extract medical billing codes from this {specialty} clinical text:

{text}

Return JSON:
{{
  "icd10": ["primary code", "secondary codes..."],
  "cpt": ["procedure codes..."],
  "hcpcs": ["supply codes..."],
  "emLevel": "99213",
  "confidence": 0.90,
  "reasoning": "brief explanation"
}}"""

        response = self.anthropic.messages.create(
            model=self.model,
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        )

        raw = response.content[0].text
        try:
            start = raw.find("{")
            end = raw.rfind("}") + 1
            return json.loads(raw[start:end])
        except Exception:
            return {"icd10": [], "cpt": [], "hcpcs": [], "emLevel": "", "confidence": 0}
