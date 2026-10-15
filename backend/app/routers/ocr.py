"""
TerraTrust OCR Router
Provides endpoints for bilingual (Bengali + English) land record text extraction,
OpenCV document normalization, and honest dependency diagnostic reporting.
"""

import os
from datetime import datetime
from typing import Optional, Dict, Any
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from app.core.security import calculate_sha256
from app.services.ocr_service import (
    get_tesseract_status,
    preprocess_image_bytes,
    extract_text_and_confidence,
    parse_land_record_fields
)
from app.services.gemini_ocr_service import gemini_ocr_service

router = APIRouter(prefix="/ocr", tags=["Optical Character Recognition (OCR)"])

# File upload restrictions
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/octet-stream"
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

# Preset synthetic sample profiles for explicit demo mode
SAMPLE_OCR_PROFILES: Dict[str, Dict[str, Any]] = {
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


@router.get("/status")
def get_ocr_status():
    """
    Honest diagnostic endpoint reporting actual Tesseract binary and language pack availability.
    """
    return {
        "service": "TerraTrust OCR Engine",
        "supported_languages": ["ben", "eng"],
        "supported_formats": ["JPG", "JPEG", "PNG"],
        "max_file_size_bytes": MAX_FILE_SIZE,
        "engine_status": get_tesseract_status(),
        "preprocessing_pipeline": [
            "cv2.COLOR_BGR2GRAY (Grayscale)",
            "cv2.GaussianBlur (Noise reduction)",
            "cv2.threshold(THRESH_BINARY + THRESH_OTSU) (Binarization)"
        ]
    }


@router.post("/process")
async def process_document_ocr(
    sample_key: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    use_synthetic_fallback: bool = Form(False)
):
    """
    Process land document OCR from uploaded JPG/JPEG/PNG image.
    Applies OpenCV preprocessing, runs Tesseract OCR (ben+eng), and returns extracted fields.
    Maintains compatibility with synthetic sample mode for demonstration.
    """
    # -------------------------------------------------------------------------
    # Mode 1: No file uploaded -> Explicit Synthetic Sample Fallback
    # -------------------------------------------------------------------------
    if not file or not file.filename:
        key = sample_key or "rs_savar"
        profile = SAMPLE_OCR_PROFILES.get(key, SAMPLE_OCR_PROFILES["rs_savar"])
        doc_hash = calculate_sha256(f"SAMPLE-{key}".encode())

        return {
            "status": "COMPLETED",
            "ocr_mode": "SYNTHETIC_SAMPLE",
            "is_synthetic": True,
            "sample_key": key,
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
            "review_status": "NEEDS_REVIEW",
            "notice": "Demo mode: Synthetic sample profile returned. Upload an image file for live OCR."
        }

    # -------------------------------------------------------------------------
    # Mode 2: Real File Uploaded -> Validate, Preprocess, Run OCR
    # -------------------------------------------------------------------------
    filename = (file.filename or "").lower()
    ext = os.path.splitext(filename)[1]

    # Validate file extension
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Only JPG, JPEG, and PNG images are supported."
        )

    # Validate MIME content type
    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid MIME content type '{content_type}'. Must be image/jpeg or image/png."
        )

    # Read binary payload
    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty (0 bytes)."
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size exceeds maximum limit of {MAX_FILE_SIZE // (1024 * 1024)}MB."
        )

    # Original file cryptographic hash
    doc_hash = calculate_sha256(file_bytes)

    # Image preprocessing with OpenCV
    try:
        preprocessed_img, prep_meta = preprocess_image_bytes(file_bytes)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    # Check Tesseract OCR engine availability
    tess_status = get_tesseract_status()
    if not tess_status["tesseract_available"]:
        if use_synthetic_fallback:
            profile = SAMPLE_OCR_PROFILES.get(sample_key, SAMPLE_OCR_PROFILES["rs_savar"])
            return {
                "status": "COMPLETED",
                "ocr_mode": "SYNTHETIC_FALLBACK",
                "is_synthetic": True,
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
                "review_status": "NEEDS_REVIEW",
                "notice": "Tesseract engine is not available on this host. Fallback synthetic profile invoked."
            }

        return {
            "status": "DEPENDENCY_UNAVAILABLE",
            "ocr_mode": "REAL_OCR_ATTEMPTED",
            "is_synthetic": False,
            "sample_key": None,
            "sha256_hash": doc_hash,
            "confidence_score": 0.0,
            "ocr_raw_text": "",
            "extracted_fields": {},
            "review_status": "NEEDS_REVIEW",
            "preprocessing": prep_meta,
            "error": "Tesseract OCR binary is not installed or not in system PATH.",
            "installation_guide": "Install Tesseract OCR with Bengali language pack ('ben+eng'). See docs/OCR_SETUP_GUIDE.md."
        }

    # Execute real OCR extraction
    try:
        raw_text, confidence_score, engine_meta = extract_text_and_confidence(
            preprocessed_img,
            lang="ben+eng"
        )
    except Exception as e:
        return {
            "status": "OCR_FAILED",
            "ocr_mode": "REAL_OCR_ATTEMPTED",
            "is_synthetic": False,
            "sample_key": None,
            "sha256_hash": doc_hash,
            "confidence_score": 0.0,
            "ocr_raw_text": "",
            "extracted_fields": {},
            "review_status": "NEEDS_REVIEW",
            "preprocessing": prep_meta,
            "error": f"OCR extraction error: {str(e)}"
        }

    # Parse genuine extracted fields from raw OCR output without inventing missing fields
    extracted_fields = parse_land_record_fields(raw_text)
    if extracted_fields.get("survey_type"):
        extracted_fields["record_id"] = f"REC-{extracted_fields['survey_type']}-AUTO-{datetime.now().strftime('%M%S')}"

    return {
        "status": "COMPLETED",
        "ocr_mode": "REAL_OCR",
        "is_synthetic": False,
        "sample_key": None,
        "sha256_hash": doc_hash,
        "confidence_score": confidence_score,
        "ocr_raw_text": raw_text,
        "extracted_fields": extracted_fields,
        "review_status": "NEEDS_REVIEW",
        "preprocessing": prep_meta,
        "engine_info": engine_meta
    }


# =============================================================================
# Isolated Gemini Vision API OCR Experiment (P1 Evaluation Track)
# =============================================================================

@router.get("/gemini-status")
def get_gemini_ocr_status():
    """
    Diagnostic endpoint reporting whether the Gemini API is configured,
    number of rotated keys in pool, and model priority list.
    Never exposes API key strings.
    """
    is_ready = gemini_ocr_service.is_configured()
    all_keys = gemini_ocr_service.get_all_keys()
    return {
        "service": "TerraTrust Gemini OCR Experiment",
        "configured": is_ready,
        "model": gemini_ocr_service.model_name,
        "total_keys_configured": len(all_keys),
        "models_priority": gemini_ocr_service.fallback_models,
        "status": "READY" if is_ready else "API_KEY_NOT_CONFIGURED",
        "notice": "Multi-key rotation and automatic model fallback enabled.",
        "configuration_hint": (
            "Set GEMINI_API_KEY in .env to run AI auto-fill."
            if not is_ready
            else f"AI engine ready with {len(all_keys)} rotated API key(s) and {len(gemini_ocr_service.fallback_models)} model(s)."
        )
    }


@router.post("/gemini-test")
async def test_gemini_ocr(
    file: Optional[UploadFile] = File(None)
):
    """
    Isolated Gemini OCR experiment endpoint.
    Accepts an uploaded Khatian or land record image, sends it to Google AI Studio Gemini Vision API,
    and returns raw extracted text and candidate fields for research/comparison.

    Strictly read-only:
    - Does NOT write to MongoDB land_records.
    - Does NOT create audit log entries.
    - Does NOT modify the existing Tesseract pipeline or switch engines.
    """
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No document file was uploaded. Please attach a JPG or PNG land record image."
        )

    filename = (file.filename or "").lower()
    ext = os.path.splitext(filename)[1]

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Only JPG, JPEG, and PNG images are supported."
        )

    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid MIME content type '{content_type}'. Must be image/jpeg or image/png."
        )

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty (0 bytes)."
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size exceeds maximum limit of {MAX_FILE_SIZE // (1024 * 1024)}MB."
        )

    doc_hash = calculate_sha256(file_bytes)

    # Execute isolated Gemini extraction
    gemini_result = gemini_ocr_service.extract_with_gemini(
        image_bytes=file_bytes,
        mime_type="image/png" if ext == ".png" else "image/jpeg"
    )

    gemini_result["sha256_hash"] = doc_hash
    gemini_result["filename"] = file.filename
    gemini_result["file_size_bytes"] = len(file_bytes)

    return gemini_result

