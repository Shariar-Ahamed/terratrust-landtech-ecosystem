from datetime import datetime
from typing import Optional, Dict, Any
from fastapi import APIRouter, UploadFile, File, Form
from app.core.security import calculate_sha256

router = APIRouter(prefix="/ocr", tags=["Optical Character Recognition (OCR)"])

SAMPLE_OCR_PROFILES = {
    "rs_savar": {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "512",
        "dag_number": "502",
        "land_type": "নাল",
        "land_area": 24.5,
        "owner_name": "মোঃ রফিকুল ইসলাম",
        "owner_nid": "SYNTH-NID-1980010101",
        "confidence": 0.92,
        "raw_text": "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার\nরেভিনিউ সার্ভে (RS) খতিয়ান\nজেলা: ঢাকা | উপজেলা: সাভার\nমৌজা: বিরুলিয়া | খতিয়ান: ৫১২\nদাগ নং: ৫০২ | জমির পরিমাণ: ২৪.৫০ শতক\nমালিক: মোঃ রফিকুল ইসলাম"
    },
    "cs_savar": {
        "survey_type": "CS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "102",
        "dag_number": "105",
        "land_type": "নাল",
        "land_area": 35.0,
        "owner_name": "মরহুম আব্দুল জলিল",
        "owner_nid": "SYNTH-NID-1910010101",
        "confidence": 0.88,
        "raw_text": "ক্যাডাস্ট্রাল সার্ভে (CS) খতিয়ান\nজেলা: ঢাকা | সাভার\nখতিয়ান নং ১০২ | দাগ নং ১০৫\nমালিক: মরহুম আব্দুল জলিল"
    },
    "bs_gazipur": {
        "survey_type": "BS",
        "district": "গাজীপুর",
        "upazila": "কালিয়াকৈর",
        "mouza": "চন্দ্রা",
        "jl_number": "18",
        "khatian_number": "3304",
        "dag_number": "819",
        "land_type": "বাণিজ্যিক",
        "land_area": 50.0,
        "owner_name": "ফারহানা সুলতানা",
        "owner_nid": "SYNTH-NID-1992030303",
        "confidence": 0.95,
        "raw_text": "বাংলাদেশ সার্ভে (BS) খতিয়ান\nজেলা: গাজীপুর | উপজেলা: কালিয়াকৈর\nমৌজা: চন্দ্রা | খতিয়ান নং ৩৩০৪ | দাগ ৮১৯\nজমির শ্রেণী: বাণিজ্যিক"
    }
}

@router.post("/process")
async def process_document_ocr(
    sample_key: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    profile = SAMPLE_OCR_PROFILES.get(sample_key, SAMPLE_OCR_PROFILES["rs_savar"])
    
    file_bytes = b""
    if file:
        file_bytes = await file.read()
    
    doc_hash = calculate_sha256(file_bytes) if file_bytes else calculate_sha256(f"SAMPLE-{sample_key}".encode())

    return {
        "status": "COMPLETED",
        "sample_key": sample_key or "rs_savar",
        "sha256_hash": doc_hash,
        "confidence_score": profile["confidence"],
        "ocr_raw_text": profile["raw_text"],
        "extracted_fields": {
            "record_id": f"REC-{profile['survey_type']}-AUTO-{datetime.now().strftime('%M%S')}",
            "survey_type": profile["survey_type"],
            "district": profile["district"],
            "upazila": profile["upazila"],
            "mouza": profile["mouza"],
            "jl_number": profile["jl_number"],
            "khatian_number": profile["khatian_number"],
            "dag_number": profile["dag_number"],
            "land_type": profile["land_type"],
            "land_area": profile["land_area"],
            "owner_name": profile["owner_name"],
            "owner_nid": profile["owner_nid"]
        },
        "review_status": "NEEDS_REVIEW"
    }
