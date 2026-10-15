import hashlib
from unittest.mock import patch


def test_ocr_status_endpoint(client):
    """Verify diagnostic endpoint returns honest engine status."""
    res = client.get("/api/v1/ocr/status")
    assert res.status_code == 200
    data = res.json()
    assert data["service"] == "TerraTrust OCR Engine"
    assert "supported_languages" in data
    assert "supported_formats" in data
    assert "JPG" in data["supported_formats"]
    assert "PNG" in data["supported_formats"]
    assert "engine_status" in data
    assert "preprocessing_pipeline" in data


def test_health_endpoint_includes_ocr(client):
    """Verify health endpoint reports real OCR diagnostic."""
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert "ocr_engine" in data
    assert "tesseract_available" in data["ocr_engine"]
    assert "opencv_available" in data["ocr_engine"]


def test_synthetic_sample_mode_explicit(client):
    """Verify demo mode returns synthetic profile explicitly marked as demo."""
    res = client.post("/api/v1/ocr/process", data={"sample_key": "rs_savar"})
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "COMPLETED"
    assert data["ocr_mode"] == "SYNTHETIC_SAMPLE"
    assert data["is_synthetic"] is True
    assert data["sample_key"] == "rs_savar"
    assert "extracted_fields" in data
    assert data["extracted_fields"]["khatian_number"] == "512"
    assert data["review_status"] == "NEEDS_REVIEW"
    assert "notice" in data


def test_valid_png_upload_with_mocked_ocr(client, sample_png_bytes):
    """Verify real OCR workflow on valid PNG with mocked engine execution."""
    expected_hash = hashlib.sha256(sample_png_bytes).hexdigest()

    with patch("app.routers.ocr.get_tesseract_status") as mock_status, \
         patch("app.routers.ocr.extract_text_and_confidence") as mock_extract:
        mock_status.return_value = {
            "tesseract_available": True,
            "bengali_language_pack": True,
            "english_language_pack": True,
            "installed_languages": ["ben", "eng"]
        }
        mock_extract.return_value = (
            "রেভিনিউ সার্ভে (RS) খতিয়ান নং ৫১২ দাগ নং ৫০২ মৌজা বিরুলিয়া",
            0.88,
            {"engine": "Tesseract OCR", "languages_used": "ben+eng"}
        )

        files = {"file": ("test_khatian.png", sample_png_bytes, "image/png")}
        res = client.post("/api/v1/ocr/process", files=files)

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "COMPLETED"
        assert data["ocr_mode"] == "REAL_OCR"
        assert data["is_synthetic"] is False
        assert data["sha256_hash"] == expected_hash
        assert data["confidence_score"] == 0.88
        assert "খতিয়ান নং ৫১২" in data["ocr_raw_text"]
        assert data["extracted_fields"]["survey_type"] == "RS"
        assert data["extracted_fields"]["khatian_number"] == "512"
        assert data["extracted_fields"]["dag_number"] == "502"
        assert data["review_status"] == "NEEDS_REVIEW"
        assert "preprocessing" in data
        assert data["preprocessing"]["pipeline_steps"] is not None


def test_valid_jpeg_upload_with_mocked_ocr(client, sample_jpeg_bytes):
    """Verify real OCR workflow on valid JPEG format."""
    with patch("app.routers.ocr.get_tesseract_status") as mock_status, \
         patch("app.routers.ocr.extract_text_and_confidence") as mock_extract:
        mock_status.return_value = {
            "tesseract_available": True,
            "bengali_language_pack": True,
            "english_language_pack": True,
            "installed_languages": ["ben", "eng"]
        }
        mock_extract.return_value = (
            "বাংলাদেশ সার্ভে (BS) খতিয়ান নং ৩৩০৪ দাগ নং ৮১৯",
            0.94,
            {"engine": "Tesseract OCR", "languages_used": "ben+eng"}
        )

        files = {"file": ("deed.jpg", sample_jpeg_bytes, "image/jpeg")}
        res = client.post("/api/v1/ocr/process", files=files)

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "COMPLETED"
        assert data["ocr_mode"] == "REAL_OCR"
        assert data["extracted_fields"]["survey_type"] == "BS"
        assert data["extracted_fields"]["khatian_number"] == "3304"


def test_invalid_file_extension(client):
    """Verify rejection of unsupported extensions (e.g., .pdf, .txt, .exe)."""
    files = {"file": ("khatian.pdf", b"%PDF-1.4 dummy", "application/pdf")}
    res = client.post("/api/v1/ocr/process", files=files)
    assert res.status_code == 400
    assert "Unsupported file format" in res.json()["detail"]


def test_invalid_mime_type(client, sample_png_bytes):
    """Verify rejection of invalid MIME types."""
    files = {"file": ("khatian.png", sample_png_bytes, "text/plain")}
    res = client.post("/api/v1/ocr/process", files=files)
    assert res.status_code == 400
    assert "Invalid MIME content type" in res.json()["detail"]


def test_empty_file_upload(client):
    """Verify rejection of 0-byte file payload."""
    files = {"file": ("empty.png", b"", "image/png")}
    res = client.post("/api/v1/ocr/process", files=files)
    assert res.status_code == 400
    assert "empty" in res.json()["detail"]


def test_corrupt_image_upload(client):
    """Verify rejection of unreadable image data with a valid extension."""
    files = {"file": ("corrupt.jpg", b"THIS_IS_NOT_A_VALID_JPEG_IMAGE", "image/jpeg")}
    res = client.post("/api/v1/ocr/process", files=files)
    assert res.status_code == 400
    assert "Unable to decode image" in res.json()["detail"]


def test_unavailable_tesseract_graceful_handling(client, sample_png_bytes):
    """Verify honest reporting and graceful handling when Tesseract is not installed."""
    expected_hash = hashlib.sha256(sample_png_bytes).hexdigest()

    with patch("app.routers.ocr.get_tesseract_status") as mock_status:
        mock_status.return_value = {
            "tesseract_available": False,
            "bengali_language_pack": False,
            "english_language_pack": False,
            "installed_languages": [],
            "detail": "Tesseract binary not found."
        }

        files = {"file": ("doc.png", sample_png_bytes, "image/png")}
        res = client.post("/api/v1/ocr/process", files=files)

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "DEPENDENCY_UNAVAILABLE"
        assert data["ocr_mode"] == "REAL_OCR_ATTEMPTED"
        assert data["is_synthetic"] is False
        assert data["sha256_hash"] == expected_hash
        assert data["confidence_score"] == 0.0
        assert data["ocr_raw_text"] == ""
        assert data["extracted_fields"] == {}
        assert data["review_status"] == "NEEDS_REVIEW"
        assert "error" in data


def test_unavailable_tesseract_with_synthetic_fallback(client, sample_png_bytes):
    """Verify explicit synthetic fallback when requested under missing engine."""
    with patch("app.routers.ocr.get_tesseract_status") as mock_status:
        mock_status.return_value = {
            "tesseract_available": False,
            "bengali_language_pack": False,
            "english_language_pack": False,
            "installed_languages": []
        }

        files = {"file": ("doc.png", sample_png_bytes, "image/png")}
        res = client.post(
            "/api/v1/ocr/process",
            files=files,
            data={"use_synthetic_fallback": "true", "sample_key": "bs_gazipur"}
        )

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "COMPLETED"
        assert data["ocr_mode"] == "SYNTHETIC_FALLBACK"
        assert data["is_synthetic"] is True
        assert data["sample_key"] == "bs_gazipur"
        assert data["extracted_fields"]["survey_type"] == "BS"
