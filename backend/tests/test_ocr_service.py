import pytest
import numpy as np
from unittest.mock import patch
from app.services.ocr_service import (
    preprocess_image_bytes,
    parse_land_record_fields,
    extract_text_and_confidence,
    get_tesseract_status,
    to_en_digits
)


def test_to_en_digits():
    """Verify Bengali digit conversion to standard numerals."""
    assert to_en_digits("১২৩৪৫৬৭৮৯০") == "1234567890"
    assert to_en_digits("দাগ নং ৫০২") == "দাগ নং 502"
    assert to_en_digits("123") == "123"
    assert to_en_digits("") == ""


def test_preprocess_image_bytes_valid(sample_png_bytes):
    """Verify OpenCV transforms image into single-channel binarized matrix."""
    thresh, meta = preprocess_image_bytes(sample_png_bytes)
    assert isinstance(thresh, np.ndarray)
    assert len(thresh.shape) == 2  # Grayscale / binarized has 2 dimensions
    assert meta["original_dimensions"] == [200, 100]
    assert "cv2.COLOR_BGR2GRAY" in meta["pipeline_steps"][0]
    assert "cv2.threshold" in meta["pipeline_steps"][2]


def test_preprocess_image_bytes_empty():
    """Verify empty byte payload raises ValueError."""
    with pytest.raises(ValueError, match="empty"):
        preprocess_image_bytes(b"")


def test_preprocess_image_bytes_corrupt():
    """Verify corrupted image bytes raise ValueError."""
    with pytest.raises(ValueError, match="Unable to decode"):
        preprocess_image_bytes(b"NOT_AN_IMAGE_PAYLOAD_RANDOM_DATA")


def test_preprocess_image_bytes_too_small():
    """Verify image dimensions below 10x10 are rejected."""
    import io
    from PIL import Image
    tiny_img = Image.new("RGB", (5, 5), color=(255, 255, 255))
    buf = io.BytesIO()
    tiny_img.save(buf, format="PNG")

    with pytest.raises(ValueError, match="too small"):
        preprocess_image_bytes(buf.getvalue())


def test_parse_land_record_fields_bengali_rs():
    """Verify field extraction from authentic Bengali RS Khatian text."""
    sample_text = (
        "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার\n"
        "রেভিনিউ সার্ভে (RS) খতিয়ান\n"
        "জেলা: ঢাকা | উপজেলা: সাভার\n"
        "মৌজা: বিরুলিয়া | জে.এল. নং: ৪২\n"
        "খতিয়ান নং: ৫১২ | দাগ নং: ৫০২\n"
        "জমির শ্রেণী: নাল\n"
        "জমির পরিমাণ: ২৪.৫০ শতক\n"
        "মালিকের নাম: মোঃ রফিকুল ইসলাম\n"
        "জাতীয় পরিচয়পত্র: SYNTH-NID-1980010101"
    )
    fields = parse_land_record_fields(sample_text)
    assert fields["survey_type"] == "RS"
    assert fields["district"] == "ঢাকা"
    assert fields["upazila"] == "সাভার"
    assert fields["mouza"] == "বিরুলিয়া"
    assert fields["jl_number"] == "42"
    assert fields["khatian_number"] == "512"
    assert fields["dag_number"] == "502"
    assert fields["land_type"] == "নাল"
    assert fields["land_area"] == 24.50
    assert fields["owner_name"] == "মোঃ রফিকুল ইসলাম"
    assert fields["owner_nid"] == "SYNTH-NID-1980010101"


def test_parse_land_record_fields_never_invents_missing():
    """Verify absent fields are omitted, not fabricated."""
    minimal_text = "দাগ নং: ৮১৯"
    fields = parse_land_record_fields(minimal_text)
    assert fields["dag_number"] == "819"
    assert "khatian_number" not in fields
    assert "owner_name" not in fields
    assert "survey_type" not in fields
    assert "land_area" not in fields


def test_parse_land_record_fields_empty():
    """Verify empty string returns empty dictionary."""
    assert parse_land_record_fields("") == {}


@patch("app.services.ocr_service.get_tesseract_status")
@patch("pytesseract.image_to_string")
@patch("pytesseract.image_to_data")
def test_extract_text_and_confidence(mock_data, mock_string, mock_status):
    """Verify real confidence calculation from word confidences."""
    mock_status.return_value = {
        "tesseract_available": True,
        "installed_languages": ["ben", "eng"],
        "version": "5.3.4"
    }
    mock_string.return_value = "খতিয়ান নং ৫১২"
    # Word confidences: 85 and 95 (and layout -1)
    mock_data.return_value = {"conf": [85, 95, -1]}

    dummy_img = np.zeros((50, 50), dtype=np.uint8)
    text, conf, meta = extract_text_and_confidence(dummy_img, lang="ben+eng")

    assert text == "খতিয়ান নং ৫১২"
    assert conf == 0.90  # (85 + 95) / 2 / 100 = 0.90
    assert meta["languages_used"] == "ben+eng"
    assert meta["total_words_evaluated"] == 2
