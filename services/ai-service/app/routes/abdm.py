"""
ABDM (Ayushman Bharat Digital Mission) Integration Service
Handles: ABHA creation, ABHA verification, Health Records linking
NHA API Base: https://healthidsbx.abdm.gov.in/api

NOTE: For production, register at https://sandbox.abdm.gov.in
      and get client_id + client_secret
"""
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional
import httpx
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

ABDM_BASE_URL = "https://healthidsbx.abdm.gov.in/api"  # Sandbox
ABDM_GATEWAY_URL = "https://dev.abdm.gov.in/gateway"


class ABHALookupRequest(BaseModel):
    mobile: str  # Indian mobile number (10 digits)
    name: Optional[str] = None
    dateOfBirth: Optional[str] = None


class ABHAVerifyRequest(BaseModel):
    abhaId: str  # 14-digit ABHA number or @abdm handle
    otp: str


class ABHACreateRequest(BaseModel):
    aadhaarNumber: str  # 12-digit Aadhaar
    mobile: str
    name: str
    dateOfBirth: str  # YYYY-MM-DD
    gender: str  # M, F, O


class PatientHealthRecordRequest(BaseModel):
    abhaId: str
    consentArtifactId: Optional[str] = None


# ── Mock ABHA patient data for demo ─────────────────────────────────────────
DEMO_ABHA_PATIENTS = {
    "91-1234-5678-9012": {
        "abhaId": "91-1234-5678-9012",
        "abhaAddress": "rajesh.gupta@abdm",
        "name": "Rajesh Kumar Gupta",
        "dateOfBirth": "1975-06-15",
        "gender": "M",
        "mobile": "9845123456",
        "email": "rajesh.gupta@gmail.com",
        "address": {
            "line": "42, Linking Road",
            "district": "Mumbai Suburban",
            "state": "Maharashtra",
            "pinCode": "400050",
        },
        "kycVerified": True,
        "pmjayId": "AB-MH-123456789",
        "healthRecordCount": 12,
        "linkedFacilities": ["Apollo Hospitals", "Fortis Healthcare"],
    },
    "91-9876-5432-1098": {
        "abhaId": "91-9876-5432-1098",
        "abhaAddress": "priya.sharma@abdm",
        "name": "Priya Sharma",
        "dateOfBirth": "1990-03-22",
        "gender": "F",
        "mobile": "7654321098",
        "address": {
            "line": "15, MG Road",
            "district": "Bengaluru Urban",
            "state": "Karnataka",
            "pinCode": "560001",
        },
        "kycVerified": True,
        "pmjayId": None,
        "healthRecordCount": 3,
        "linkedFacilities": [],
    },
}


@router.post("/abdm/abha/lookup")
async def lookup_abha_by_mobile(request: ABHALookupRequest):
    """
    Look up patient's ABHA ID using mobile number.
    In production: calls NHA /v1/search/searchByMobile
    """
    # Demo mode - return matching patient
    for patient in DEMO_ABHA_PATIENTS.values():
        if patient["mobile"] == request.mobile.replace("+91", ""):
            return {
                "found": True,
                "abhaId": patient["abhaId"],
                "abhaAddress": patient["abhaAddress"],
                "name": patient["name"],
                "mobile": patient["mobile"],
                "kycVerified": patient["kycVerified"],
            }

    return {"found": False, "message": "No ABHA record found for this mobile number"}


@router.get("/abdm/abha/{abha_id}")
async def get_abha_profile(abha_id: str):
    """
    Get full ABHA profile.
    In production: calls NHA /v1/profile/account with bearer token
    """
    if abha_id in DEMO_ABHA_PATIENTS:
        return DEMO_ABHA_PATIENTS[abha_id]

    raise HTTPException(status_code=404, detail=f"ABHA ID {abha_id} not found")


@router.post("/abdm/abha/generate-otp")
async def generate_abha_otp(body: dict):
    """
    Generate OTP for ABHA verification.
    In production: calls NHA /v1/auth/init
    """
    abha_id = body.get("abhaId")
    if not abha_id:
        raise HTTPException(status_code=400, detail="abhaId is required")

    # Demo: always succeed
    return {
        "txnId": f"TXN-DEMO-{abha_id[-4:]}",
        "message": "OTP sent to registered mobile (Demo: use 123456)",
        "hint": "OTP valid for 10 minutes",
    }


@router.post("/abdm/abha/verify-otp")
async def verify_abha_otp(request: ABHAVerifyRequest):
    """
    Verify OTP and return ABHA token for health record access.
    In production: calls NHA /v1/auth/confirmWithMobileOTP
    """
    # Demo: accept OTP 123456
    if request.otp != "123456" and request.otp != "000000":
        raise HTTPException(status_code=400, detail="Invalid OTP")

    patient = DEMO_ABHA_PATIENTS.get(request.abhaId)
    if not patient:
        raise HTTPException(status_code=404, detail="ABHA ID not found")

    return {
        "verified": True,
        "token": f"ABHA_TOKEN_DEMO_{request.abhaId[-4:]}",
        "expiresIn": 300,  # 5 minutes
        "profile": patient,
    }


@router.get("/abdm/abha/{abha_id}/health-records")
async def get_health_records(abha_id: str, token: str = Header(None, alias="X-ABHA-Token")):
    """
    Fetch linked health records for a patient.
    In production: requires consent and calls HIU (Health Information User) APIs
    """
    patient = DEMO_ABHA_PATIENTS.get(abha_id)
    if not patient:
        raise HTTPException(status_code=404, detail="ABHA ID not found")

    # Demo health records structure
    return {
        "abhaId": abha_id,
        "records": [
            {
                "type": "DiagnosticReport",
                "facility": "Apollo Hospitals",
                "date": "2025-12-15",
                "description": "CBC with Differential",
                "hipId": "apollo-hospitals-mum",
            },
            {
                "type": "Prescription",
                "facility": "Apollo Hospitals",
                "date": "2025-12-15",
                "description": "OPD Prescription - Cardiology",
                "hipId": "apollo-hospitals-mum",
            },
            {
                "type": "DischargeSummary",
                "facility": "Fortis Healthcare",
                "date": "2025-08-10",
                "description": "IPD Discharge - Cardiac Surgery",
                "hipId": "fortis-mum",
            },
        ],
        "consent": {
            "required": True,
            "patientConsentGiven": False,
            "message": "Patient consent required to access health records",
        },
    }


@router.get("/abdm/pmjay/eligibility/{beneficiary_id}")
async def check_pmjay_eligibility(beneficiary_id: str):
    """
    Check PMJAY/Ayushman Bharat eligibility.
    In production: calls PMJAY eligibility API
    """
    # Demo check
    if beneficiary_id.startswith("AB-"):
        return {
            "eligible": True,
            "beneficiaryId": beneficiary_id,
            "schemeName": "Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
            "sumInsured": 500000,  # ₹5 Lakh sum insured
            "familyMembers": 4,
            "cardStatus": "Active",
            "validTill": "2026-03-31",
            "empanelledPackages": 1949,  # Healthcare packages covered
            "state": "Maharashtra",
            "ura": "MH-URA-001",
        }

    return {
        "eligible": False,
        "message": "Beneficiary not found in PMJAY database",
    }


@router.get("/abdm/cghs/eligibility")
async def check_cghs_eligibility(employee_id: str, department: str = None):
    """
    Check CGHS (Central Government Health Scheme) eligibility.
    """
    # Demo
    if employee_id.startswith("CG"):
        return {
            "eligible": True,
            "employeeId": employee_id,
            "schemeName": "Central Government Health Scheme (CGHS)",
            "category": "CS(MA) Rules",
            "city": "Mumbai",
            "dispensary": "CGHS Wellness Centre, Bandra",
            "entitledWard": "Private",
            "referralRequired": True,
        }

    return {"eligible": False, "message": "Not found in CGHS records"}


@router.get("/abdm/rohini/verify/{rohini_code}")
async def verify_rohini_code(rohini_code: str):
    """
    Verify a hospital's ROHINI (Rajiv Gandhi Swasthya Bima Yojana) code.
    Used for cashless claim eligibility.
    """
    # Demo - ROHINI codes follow a specific format
    if len(rohini_code) == 9 and rohini_code.isdigit():
        return {
            "valid": True,
            "rohiniCode": rohini_code,
            "hospitalName": "Apollo Multispeciality Hospital",
            "city": "Mumbai",
            "state": "Maharashtra",
            "cashlessEnabled": True,
            "empanelledInsurers": ["Star Health", "HDFC ERGO", "ICICI Lombard", "Bajaj Allianz", "Niva Bupa"],
        }

    return {"valid": False, "message": "Invalid ROHINI code"}
