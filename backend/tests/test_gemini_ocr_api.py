import json
from unittest.mock import patch, MagicMock
from app.services.gemini_ocr_service import GeminiOcrService
from app.db.mongodb import db_manager


def test_gemini_status_endpoint_never_leaks_key(client):
    """Verify gemini-status returns engine metadata without exposing secret keys."""
    res = client.get("/api/v1/ocr/gemini-status")
    assert res.status_code == 200
    data = res.json()
    assert data["service"] == "TerraTrust Gemini OCR Experiment"
    assert "configured" in data
    assert "model" in data
    assert "api_key" not in data
    assert "AIza" not in str(data)
    from app.core.config import settings
    if settings.GEMINI_API_KEY:
        assert settings.GEMINI_API_KEY not in str(data)


def test_gemini_ocr_missing_file_rejected(client):
    """Verify POST without file is rejected with 400."""
    res = client.post("/api/v1/ocr/gemini-test")
    assert res.status_code == 400
    assert "No document file was uploaded" in res.json()["detail"]


def test_gemini_ocr_invalid_file_extension(client):
    """Verify non-image files are rejected with 400."""
    res = client.post(
        "/api/v1/ocr/gemini-test",
        files={"file": ("document.txt", b"plain text", "text/plain")}
    )
    assert res.status_code == 400
    assert "Unsupported file format" in res.json()["detail"]


def test_gemini_ocr_missing_api_key_returns_clear_error(client, sample_png_bytes):
    """Verify clear error response when GEMINI_API_KEY is not configured."""
    with patch("app.routers.ocr.gemini_ocr_service.is_configured", return_value=False):
        res = client.post(
            "/api/v1/ocr/gemini-test",
            files={"file": ("khatian.png", sample_png_bytes, "image/png")}
        )
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "API_KEY_MISSING"
        assert "GEMINI_API_KEY is not configured" in data["error"]
        assert data["is_experiment"] is True


def test_gemini_ocr_mocked_success(client, sample_png_bytes):
    """Verify candidate extraction with mocked Google AI Studio response."""
    mock_payload = {
        "raw_text": "বাংলাদেশ ফরম নং ৫৪৬২\nখতিয়ান নং ৫৪৯\nদাগ নং ২১১২\nমৌজা সাহাপুর\nমালিক: গোপাল চন্দ্র রায়\nপিতা: যোগেন্দ্র নাথ রায়\nমোট জমি: ৬০ শতক",
        "extracted_fields": {
            "survey_type": "RS",
            "district": "রংপুর",
            "upazila": "বদরগঞ্জ",
            "mouza": "সাহাপুর",
            "jl_number": "১৮",
            "khatian_number": "৫৪৯",
            "dag_number": "২১১২",
            "land_type": "বাড়ি",
            "land_area": 60.0,
            "owner_name": "গোপাল চন্দ্র রায়",
            "father_name": "যোগেন্দ্র নাথ রায়",
            "owner_nid": None,
            "ownership_share": "০.২৬৮"
        },
        "uncertain_or_unreadable_fields": ["owner_nid"],
        "confidence_assessment": "high",
        "notes": "Clear settlement stamp visible"
    }

    mock_response = MagicMock()
    mock_response.text = json.dumps(mock_payload)

    with patch("app.routers.ocr.gemini_ocr_service.is_configured", return_value=True), \
         patch("google.genai.Client") as mock_client_cls:
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_cls.return_value = mock_client

        res = client.post(
            "/api/v1/ocr/gemini-test",
            files={"file": ("demo.png", sample_png_bytes, "image/png")}
        )

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "COMPLETED"
        assert data["is_experiment"] is True
        assert data["ocr_engine"] == "GEMINI_EXP"
        assert "sha256_hash" in data

        fields = data["extracted_fields"]
        assert fields["survey_type"] == "RS"
        assert fields["district"] == "রংপুর"
        assert fields["khatian_number"] == "549"  # Normalized to English digits
        assert fields["dag_number"] == "2112"
        assert fields["jl_number"] == "18"
        assert fields["owner_name"] == "গোপাল চন্দ্র রায়"
        assert fields["father_name"] == "যোগেন্দ্র নাথ রায়"
        assert fields["land_area"] == 60.0
        assert fields["ownership_share"] == "0.268"
        assert "owner_nid" in data["uncertain_fields"]


def test_gemini_ocr_handles_malformed_json(client, sample_png_bytes):
    """Verify service safely handles broken non-JSON model output."""
    mock_response = MagicMock()
    mock_response.text = "This is plain unstructured text without JSON."

    with patch("app.routers.ocr.gemini_ocr_service.is_configured", return_value=True), \
         patch("google.genai.Client") as mock_client_cls:
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_cls.return_value = mock_client

        res = client.post(
            "/api/v1/ocr/gemini-test",
            files={"file": ("demo.png", sample_png_bytes, "image/png")}
        )

        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "MALFORMED_OUTPUT"
        assert data["is_experiment"] is True
        assert "could not be parsed as valid JSON" in data["error"]


def test_gemini_ocr_handles_api_exception_safely(client, sample_png_bytes):
    """Verify API exceptions do not leak credentials and report clean error status."""
    fake_key = "AIza" + "SyFakeSecretKey12345"
    test_service = GeminiOcrService(api_key=fake_key)

    with patch("google.genai.Client") as mock_client_cls:
        mock_client_cls.side_effect = RuntimeError(f"Connection refused at https://generativelanguage.googleapis.com?key={fake_key}")

        result = test_service.extract_with_gemini(sample_png_bytes)
        assert result["status"] == "FAILED"
        assert result["is_experiment"] is True
        # Ensure the secret key was sanitized out of the error message
        assert fake_key not in result["error"]
        assert "[REDACTED_API_KEY]" in result["error"]


def test_gemini_ocr_is_strictly_read_only(client, sample_png_bytes):
    """Verify that running the Gemini experiment creates 0 database records and 0 audit entries."""
    records_col = db_manager.get_collection("land_records")
    audit_col = db_manager.get_collection("audit_logs")

    initial_record_count = records_col.count_documents({}) if records_col is not None else 0
    initial_audit_count = audit_col.count_documents({}) if audit_col is not None else 0

    mock_payload = {
        "raw_text": "রেকর্ড নং ১",
        "extracted_fields": {
            "survey_type": "RS",
            "khatian_number": "999",
            "dag_number": "888",
            "owner_name": "টেস্ট মালিক"
        },
        "uncertain_or_unreadable_fields": []
    }
    mock_response = MagicMock()
    mock_response.text = json.dumps(mock_payload)

    with patch("app.routers.ocr.gemini_ocr_service.is_configured", return_value=True), \
         patch("google.genai.Client") as mock_client_cls:
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_cls.return_value = mock_client

        res = client.post(
            "/api/v1/ocr/gemini-test",
            files={"file": ("test.png", sample_png_bytes, "image/png")}
        )
        assert res.status_code == 200

    # Counts must be completely unchanged
    after_record_count = records_col.count_documents({}) if records_col is not None else 0
    after_audit_count = audit_col.count_documents({}) if audit_col is not None else 0

    assert after_record_count == initial_record_count
    assert after_audit_count == initial_audit_count


def test_sequential_key_rotation_and_wraparound():
    """Verify that requests rotate sequentially across keys and wrap around."""
    keys = ["KEY_ALPHA", "KEY_BETA", "KEY_GAMMA"]
    service = GeminiOcrService(api_keys=keys)

    idx1, key1 = service.get_next_key_info()
    idx2, key2 = service.get_next_key_info()
    idx3, key3 = service.get_next_key_info()
    idx4, key4 = service.get_next_key_info()

    assert (idx1, key1) == (1, "KEY_ALPHA")
    assert (idx2, key2) == (2, "KEY_BETA")
    assert (idx3, key3) == (3, "KEY_GAMMA")
    # Wraps around
    assert (idx4, key4) == (1, "KEY_ALPHA")


def test_quota_429_failover_to_next_key(sample_png_bytes):
    """Verify that when Key 1 hits 429 Resource Exhausted, the service fails over to Key 2."""
    keys = ["EXHAUSTED_KEY_1", "FRESH_KEY_2"]
    service = GeminiOcrService(api_keys=keys)

    call_keys = []

    def fake_generate_content(*args, **kwargs):
        # Inspect which client/key was used
        current_client_key = getattr(fake_generate_content, "current_key", "")
        call_keys.append(current_client_key)
        if current_client_key == "EXHAUSTED_KEY_1":
            raise RuntimeError("429 RESOURCE_EXHAUSTED. Quota exceeded for metric free_tier_requests")
        # Second key succeeds
        mock_resp = MagicMock()
        mock_resp.text = json.dumps({"raw_text": "সফল", "extracted_fields": {"khatian_number": "123"}})
        return mock_resp

    with patch("google.genai.Client") as mock_client_cls:
        def client_factory(api_key=None, **kwargs):
            client_inst = MagicMock()
            fake_generate_content.current_key = api_key
            client_inst.models.generate_content.side_effect = fake_generate_content
            return client_inst

        mock_client_cls.side_effect = client_factory

        res = service.extract_with_gemini(sample_png_bytes)

        assert res["status"] == "COMPLETED"
        assert res["key_index_used"] == 2
        assert res["extracted_fields"]["khatian_number"] == "123"
        assert "EXHAUSTED_KEY_1" in call_keys
        assert "FRESH_KEY_2" in call_keys


def test_model_fallback_when_primary_model_fails(sample_png_bytes):
    """Verify that when primary model fails, service falls back to next priority model."""
    service = GeminiOcrService(
        api_keys=["VALID_KEY_1"],
        model_name="gemini-3.8-flash",
        fallback_models=["gemini-3.8-flash", "gemini-3.1-pro-preview", "gemini-2.5-flash"]
    )

    models_called = []

    def fake_generate_content(*args, **kwargs):
        model_used = kwargs.get("model", "")
        models_called.append(model_used)
        if model_used == "gemini-3.8-flash":
            raise RuntimeError("404 Model gemini-3.8-flash is not found or overloaded")
        # Fallback model succeeds
        mock_resp = MagicMock()
        mock_resp.text = json.dumps({"raw_text": "ফলব্যাক সফল", "extracted_fields": {"khatian_number": "456"}})
        return mock_resp

    with patch("google.genai.Client") as mock_client_cls:
        mock_client = MagicMock()
        mock_client.models.generate_content.side_effect = fake_generate_content
        mock_client_cls.return_value = mock_client

        res = service.extract_with_gemini(sample_png_bytes)

        assert res["status"] == "COMPLETED"
        assert res["model_used"] == "gemini-3.1-pro-preview"
        assert res["extracted_fields"]["khatian_number"] == "456"
        assert models_called == ["gemini-3.8-flash", "gemini-3.1-pro-preview"]


def test_concurrent_rotation_thread_safety():
    """Verify thread-safe round-robin under 30 concurrent threads."""
    import concurrent.futures
    keys = [f"KEY_{i}" for i in range(1, 11)]
    service = GeminiOcrService(api_keys=keys)

    def fetch_key():
        return service.get_next_key_info()

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        results = list(executor.map(lambda _: fetch_key(), range(30)))

    # All returned indices must be within 1..10
    indices = [r[0] for r in results]
    assert all(1 <= idx <= 10 for idx in indices)
    assert len(results) == 30

