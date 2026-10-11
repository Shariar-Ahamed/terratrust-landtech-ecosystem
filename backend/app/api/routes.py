from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from app.core.crypto_engine import CryptoEngine, ledger_instance
from app.services.ocr_service import OCRService
from app.services.mutation_service import MutationService
from app.models.schemas import (
    TamperVerifyRequest,
    DeedRegisterRequest,
    MutationAdvanceRequest,
    OCRDigitizeRequest
)

router = APIRouter(prefix="/api")

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "TerraTrust LandTech Backend API",
        "jurisdiction": "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার - ভূমি মন্ত্রণালয়",
        "ledger_blocks": len(ledger_instance.chain),
        "ledger_valid": ledger_instance.is_chain_valid()
    }

# --- P1: Historical Record Digitization ---
@router.get("/ocr/templates")
def get_ocr_templates():
    return {"templates": OCRService.get_available_templates()}

@router.post("/ocr/digitize")
def digitize_record(req: OCRDigitizeRequest):
    return OCRService.parse_document(req.template_id)

# --- P2: Cryptographic Verification & Tamper Detection ---
@router.get("/khatians")
def list_khatians():
    return {"khatians": MutationService.get_all_khatians()}

@router.get("/deeds")
def list_deeds():
    return {"deeds": MutationService.get_all_deeds()}

@router.post("/verify/deed")
def verify_deed_integrity(req: TamperVerifyRequest):
    deeds = MutationService.get_all_deeds()
    target_deed = next((d for d in deeds if d["deed_number"] == req.deed_number), None)
    
    if not target_deed:
        raise HTTPException(status_code=404, detail=f"দলিল নম্বর '{req.deed_number}' সিস্টেমে পাওয়া যায়নি।")
    
    original_hash = target_deed["deed_hash"]
    is_valid, computed_hash, tampered_fields = CryptoEngine.verify_payload_integrity(original_hash, req.payload)
    
    return {
        "deed_number": req.deed_number,
        "is_valid": is_valid,
        "status_label": "VERIFIED_AUTHENTIC" if is_valid else "TAMPERED_FORGED",
        "original_ledger_hash": original_hash,
        "computed_hash": computed_hash,
        "tampered_fields": tampered_fields,
        "message": (
            "✅ দলিল ক্রিপ্টোগ্রাফিকভাবে সুরক্ষিত ও অপরিবর্তিত।" 
            if is_valid else 
            "⚠️ জালিয়াতি শনাক্ত! মূল রেকর্ডের সাথে ক্রিপ্টোগ্রাফিক হ্যাশ মিলেনি।"
        )
    }

@router.get("/ledger/chain")
def get_ledger_chain():
    return {
        "total_blocks": len(ledger_instance.chain),
        "is_tamper_free": ledger_instance.is_chain_valid(),
        "chain": ledger_instance.get_all_blocks()
    }

# --- P4: Smart e-Mutation & Registry Workflow ---
@router.get("/mutation/cases")
def list_mutation_cases():
    return {"cases": MutationService.get_all_mutation_cases()}

@router.get("/mutation/track/{identifier}")
def track_mutation_case(identifier: str):
    case = MutationService.get_case_by_id_or_tracking(identifier)
    if not case:
        raise HTTPException(status_code=404, detail=f"ট্র্যাকিং বা কেস নম্বর '{identifier}' পাওয়া যায়নি।")
    return {"case": case}

@router.post("/deeds/register")
def register_deed(req: DeedRegisterRequest):
    result = MutationService.register_deed_and_trigger_mutation(req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

@router.post("/mutation/{case_id}/advance")
def advance_mutation_case(case_id: str, req: MutationAdvanceRequest):
    result = MutationService.advance_mutation_stage(case_id, req.officer_comments)
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result
