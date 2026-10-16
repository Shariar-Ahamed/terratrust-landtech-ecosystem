"""
TerraTrust OCR & Image Preprocessing Service
Integrates OpenCV for image normalization and Tesseract OCR for bilingual (Bengali + English)
text extraction from scanned land records (Khatians, Porchas, and Deeds).
"""

import os
# Prevent OpenMP thread exhaustion/hangs inside Linux container environments
os.environ["OMP_THREAD_LIMIT"] = "1"
os.environ["OMP_WAIT_POLICY"] = "passive"

import re
import shutil
import logging
from typing import Dict, Any, Optional, Tuple, List
import numpy as np
import cv2
import pytesseract
from app.core.config import settings

logger = logging.getLogger(__name__)

# Bengali to English digit translation table
BN_TO_EN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")


def to_en_digits(text: str) -> str:
    """Convert Bengali numerals to English numerals."""
    if not text:
        return text
    return text.translate(BN_TO_EN_DIGITS)


def configure_tesseract_cmd() -> Optional[str]:
    """Configure and return the Tesseract executable path if found."""
    import os
    from pathlib import Path

    # If backend/tessdata exists with ben.traineddata, auto-set TESSDATA_PREFIX if not already explicitly configured
    local_tessdata = Path(__file__).resolve().parent.parent.parent / "tessdata"
    if local_tessdata.exists() and (local_tessdata / "ben.traineddata").exists():
        # Check if default system tessdata already has ben; if not, use our bundled tessdata
        default_sys_tessdata = Path(r"C:\Program Files\Tesseract-OCR\tessdata")
        if not (default_sys_tessdata / "ben.traineddata").exists() and "TESSDATA_PREFIX" not in os.environ:
            os.environ["TESSDATA_PREFIX"] = str(local_tessdata)

    # 1. Explicit path in settings
    if settings.TESSERACT_CMD and shutil.which(settings.TESSERACT_CMD):
        pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD
        return settings.TESSERACT_CMD

    # 2. Check local backend/bin directory (for Linux/Render static binary)
    local_bin = Path(__file__).resolve().parent.parent.parent / "bin" / "tesseract"
    if local_bin.exists():
        pytesseract.pytesseract.tesseract_cmd = str(local_bin)
        return str(local_bin)

    # 3. Check system PATH
    system_path = shutil.which("tesseract")
    if system_path:
        pytesseract.pytesseract.tesseract_cmd = system_path
        return system_path

    # 4. Common Windows install locations
    common_windows_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ]
    for p in common_windows_paths:
        if shutil.which(p):
            pytesseract.pytesseract.tesseract_cmd = p
            return p

    return None



def get_tesseract_status() -> Dict[str, Any]:
    """Inspect the host environment for Tesseract OCR binary and language packs."""
    cmd_path = configure_tesseract_cmd()
    if not cmd_path:
        return {
            "tesseract_available": False,
            "executable_path": None,
            "version": None,
            "bengali_language_pack": False,
            "english_language_pack": False,
            "installed_languages": [],
            "opencv_available": True,
            "detail": "Tesseract binary not found in system PATH or configured locations."
        }

    try:
        version_str = str(pytesseract.get_tesseract_version())
        installed_langs: List[str] = pytesseract.get_languages(config="")
        has_ben = "ben" in installed_langs
        has_eng = "eng" in installed_langs

        return {
            "tesseract_available": True,
            "executable_path": cmd_path,
            "version": version_str,
            "bengali_language_pack": has_ben,
            "english_language_pack": has_eng,
            "installed_languages": installed_langs,
            "opencv_available": True,
            "detail": "Tesseract OCR engine ready." if (has_ben and has_eng) else (
                "Tesseract is installed, but Bengali language pack ('ben') is missing."
                if not has_ben else "Tesseract is installed, but English language pack ('eng') is missing."
            )
        }
    except Exception as e:
        logger.warning(f"Error inspecting Tesseract engine: {e}")
        return {
            "tesseract_available": False,
            "executable_path": cmd_path,
            "version": None,
            "bengali_language_pack": False,
            "english_language_pack": False,
            "installed_languages": [],
            "opencv_available": True,
            "detail": f"Tesseract error: {str(e)}"
        }


def preprocess_image_bytes(image_bytes: bytes) -> Tuple[np.ndarray, Dict[str, Any]]:
    """
    Decode and preprocess uploaded document image with OpenCV.
    Applies grayscale conversion, Gaussian noise smoothing, and Otsu binarization.
    """
    if not image_bytes or len(image_bytes) == 0:
        raise ValueError("Uploaded image payload is empty (0 bytes).")

    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Unable to decode image. File may be corrupted or in an unsupported encoding.")

    orig_h, orig_w = img.shape[:2]
    channels = img.shape[2] if len(img.shape) > 2 else 1

    if orig_h < 10 or orig_w < 10:
        raise ValueError(f"Image dimensions ({orig_w}x{orig_h}) are too small for OCR processing.")

    # High-resolution normalization: scale large scans down to max 1500px to ensure fast processing on cloud containers
    max_dim = max(orig_h, orig_w)
    if max_dim > 1500:
        scale = 1500.0 / float(max_dim)
        new_w, new_h = int(orig_w * scale), int(orig_h * scale)
        img = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_AREA)

    # 1. Grayscale Conversion
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 2. Gaussian Blur Noise Reduction
    blurred = cv2.GaussianBlur(gray, (3, 3), 0)

    # 3. Otsu Thresholding (Adaptive Binarization for documents)
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    preprocessing_meta = {
        "original_dimensions": [orig_w, orig_h],
        "processed_dimensions": [thresh.shape[1], thresh.shape[0]],
        "channels": channels,
        "pipeline_steps": [
            "cv2.COLOR_BGR2GRAY",
            "cv2.GaussianBlur(kernel=3x3)",
            "cv2.threshold(THRESH_BINARY + THRESH_OTSU)"
        ]
    }

    return thresh, preprocessing_meta


def extract_text_and_confidence(
    image: np.ndarray,
    lang: str = "ben+eng"
) -> Tuple[str, float, Dict[str, Any]]:
    """
    Execute real Tesseract OCR on preprocessed image matrix.
    Computes genuine word-level confidence estimate instead of fabricated scores.
    """
    configure_tesseract_cmd()

    # Determine optimal language configuration based on what is available
    status = get_tesseract_status()
    if not status["tesseract_available"]:
        raise RuntimeError("Tesseract OCR binary is not installed on the system.")

    installed = status["installed_languages"]
    active_langs = []
    if "ben" in installed and "ben" in lang:
        active_langs.append("ben")
    if "eng" in installed and "eng" in lang:
        active_langs.append("eng")

    if not active_langs:
        # Fallback to whatever is installed
        active_langs = [installed[0]] if installed else ["eng"]

    final_lang = "+".join(active_langs)

    # 1. Text extraction (with 35s timeout to guarantee responsiveness)
    try:
        raw_text = pytesseract.image_to_string(image, lang=final_lang, config="--psm 6", timeout=35)
    except RuntimeError as te:
        logger.warning(f"Tesseract text extraction timeout/error: {te}")
        raw_text = ""

    # 2. Confidence computation using word data
    try:
        data = pytesseract.image_to_data(image, lang=final_lang, output_type=pytesseract.Output.DICT, timeout=25)
    except Exception as data_err:
        logger.warning(f"Could not compute word confidence: {data_err}")
        data = {"conf": []}
    conf_values = []
    for c in data.get("conf", []):
        try:
            val = float(c)
            # Tesseract uses -1 for spaces and layout metadata
            if val >= 0:
                conf_values.append(val)
        except (ValueError, TypeError):
            continue

    if conf_values:
        avg_confidence = round((sum(conf_values) / len(conf_values)) / 100.0, 2)
    else:
        avg_confidence = 0.0

    meta = {
        "engine": "Tesseract OCR",
        "tesseract_version": status.get("version"),
        "languages_configured": lang,
        "languages_used": final_lang,
        "total_words_evaluated": len(conf_values),
        "raw_character_count": len(raw_text)
    }

    return raw_text.strip(), avg_confidence, meta


def parse_land_record_fields(text: str) -> Dict[str, Any]:
    """
    Extract structured land record fields from raw OCR output using robust pattern heuristics.
    Handles both modern digital porchas and historical scanned khatians (CS, SA, RS, BS).
    Never invents missing fields: absent fields are returned as None or omitted.
    """
    if not text:
        return {}

    fields: Dict[str, Any] = {}

    # 1. Survey Type Detection
    survey_patterns = [
        (r"\b(BS|বিএস|বাংলাদেশ\s*সার্ভে)\b", "BS"),
        (r"\b(RS|আরএস|রেভিনিউ\s*সার্ভে)\b", "RS"),
        (r"\b(SA|এসএ|স্টেট\s*একুইজিশন)\b", "SA"),
        (r"\b(CS|সিএস|ক্যাডাস্ট্রাল\s*সার্ভে)\b", "CS"),
        (r"\b(CITY|সিটি\s*জরিপ)\b", "CITY")
    ]
    for pattern, s_type in survey_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            fields["survey_type"] = s_type
            break
    if "survey_type" not in fields:
        # Default fallback to RS if form 5462 or general revision is referenced
        if re.search(r"৫৪৬২|জরিপ", text):
            fields["survey_type"] = "RS"

    # 2. Khatian Number (Supports both precomposed য় and decomposed য + nukta with hyphens)
    khatian_match = re.search(
        r"(?:খতি[য়য\u09bc\s]*া?ন|Khatian)(?:[\s\.\-_]*নং)?[\s:ঃ£\-_–—=\.]*([০-৯\d]+)",
        text,
        re.IGNORECASE
    )
    if khatian_match:
        fields["khatian_number"] = to_en_digits(khatian_match.group(1).strip())

    # 3. District / Zilla (Bounded so it stops before Thana/Upazila/Mouza)
    district_match = re.search(
        r"(?:জেলা|District)[\s:ঃ£\-_–—]*([^\n,।ঃ|]+?)(?=\s*(?:থানা|উপজেলা|মৌজা|জে[\s,]*এল|$|\|))",
        text,
        re.IGNORECASE
    )
    if district_match:
        dist_val = district_match.group(1).strip(" -:ঃ£।|")
        if len(dist_val) > 1:
            fields["district"] = dist_val

    # 4. Upazila / Thana (Bounded so it stops before Mouza/JL)
    upazila_match = re.search(
        r"(?:উপজেলা|থানা|Upazila|Thana)[\s:ঃ£\-_–—]*([^\n,।ঃ|]+?)(?=\s*(?:মৌজা|জে[\s,\.]*এল|জেলা|$|\|))",
        text,
        re.IGNORECASE
    )
    if upazila_match:
        upa_val = upazila_match.group(1).strip(" -:ঃ£।|/")
        upa_val = re.sub(r"^(?:/সার্কেল|সার্কেল|circle)[\s:ঃ/।|\-_–—]*", "", upa_val, flags=re.IGNORECASE).strip()
        if len(upa_val) > 1:
            fields["upazila"] = upa_val

    # 5. Mouza (Bounded so it stops before JL / Re Sa, handles জে.এল with dot)
    mouza_match = re.search(
        r"(?:মৌজা|Mouza)[\s:ঃ£\-_–—]*([^\n,।ঃ|]+?)(?=\s*(?:জে[\s,\.]*এল|রে[\s\.:]*সা|খতি[য়য\u09bc\s]*া?ন|$|\|))",
        text,
        re.IGNORECASE
    )
    if mouza_match:
        mouza_val = mouza_match.group(1).strip(" -:ঃ£।|")
        if len(mouza_val) > 1:
            fields["mouza"] = mouza_val

    # 6. JL Number (Handles জে.এল, জে, এল and hyphens)
    jl_match = re.search(
        r"(?:জে[\s,\.]*এল[\.\s]*|J[\.\s,]*L)(?:[\s\.\-_]*নং)?[\s:ঃ£\-_–—]*([০-৯\d]+)",
        text,
        re.IGNORECASE
    )
    if jl_match:
        fields["jl_number"] = to_en_digits(jl_match.group(1).strip())

    # 7. Dag / Plot Number (Header check + Tabular row pattern fallback + Multi-dag extraction)
    dags_found = []
    all_dags = re.findall(r"([০-৯\d]{3,5})\s*(?:[\|I\s]+)?(?:বাড়ী|বাড়ি|ডাঙ্গা|নাল|ভিটি|পুকুর)", text)
    for d in all_dags:
        ed = to_en_digits(d)
        if ed not in dags_found:
            dags_found.append(ed)

    dag_match = re.search(
        r"(?:দাগ(?:[\s\.\-_]*নং)?|Plot|Dag\s*(?:No\.?)?)[\s:ঃ£\-_–—]*([০-৯\d]+)",
        text,
        re.IGNORECASE
    )
    if dag_match:
        primary_dag = to_en_digits(dag_match.group(1).strip())
        fields["dag_number"] = primary_dag
        if primary_dag not in dags_found:
            dags_found.insert(0, primary_dag)
    elif dags_found:
        fields["dag_number"] = dags_found[0]
    else:
        row_dag = re.search(r"[০-৯\d,.]+\s+([০-৯\d]{3,5})\s+[\u0980-\u09ff]", text)
        if row_dag:
            found_dag = to_en_digits(row_dag.group(1).strip())
            fields["dag_number"] = found_dag
            dags_found.append(found_dag)

    if dags_found:
        fields["dag_numbers"] = dags_found

    # 8. Land Area (decimals / acres / total area)
    area_match = re.search(
        r"(?:মোট\s*জমি|জমির\s*পরিমাণ|পরিমাণ|Area)[\s:ঃ=3\-_–—]+([০-৯\d\.,]+)",
        text,
        re.IGNORECASE
    )
    if area_match:
        try:
            raw_num_str = to_en_digits(area_match.group(1).replace(",", ".").strip())
            num_val = float(raw_num_str)
            # 6-digit e-Porcha format (e.g. 040000 = 4.00 decimals)
            if len(raw_num_str) == 6 and num_val >= 10000 and "." not in raw_num_str:
                num_val = round(num_val / 10000.0, 2)
            # Bengali settlement khatians use 4-digit padded notation for hundredths (e.g. 6000 = 60.00 decimals)
            elif num_val >= 1000 and "." not in raw_num_str:
                num_val = round(num_val / 100.0, 2)
            if 0 < num_val <= 50000:
                fields["land_area"] = num_val
        except ValueError:
            pass

    # 9. Land Type
    land_type_patterns = [
        (r"(?:বাড়ি|বাড়ি\s*ভিটা|Homestead|বাড়ী)", "বাড়ি"),
        (r"(?:ডাঙ্গা|Danga)", "ডাঙ্গা"),
        (r"(?:ভিটি|বাস্তু|বাস্তুভিটা|Viti)", "ভিটি"),
        (r"(?:বাণিজ্যিক|Commercial)", "বাণিজ্যিক"),
        (r"(?:পুকুর|Pond|Doba|ডোবা)", "পুকুর"),
        (r"(?:নাল|Nal)", "নাল"),
    ]
    for pattern, l_type in land_type_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            fields["land_type"] = l_type
            break

    # 10. Owner & Co-Owners (Prioritize person names ending in common Bangladeshi surnames)
    father_val = None
    fm = re.search(r"(?:পিতা/স্বামী|স্বামীর\s*নাম|পিতা|পিং|স্বামী)[\s\-_–—:ঃ/]*([^\n|০-৯\d,।]+?)(?=\s*(?:তাং|মাতা|জাতীয়|সাং|গ্রাম|দং|$))", text)
    if fm:
        cand_father = fm.group(1).strip(" -:।|/")
        cand_father = re.sub(r"^(?:/স্বামী|স্বামী|পিতা/স্বামী|পিতা|পিং)[\s:ঃ/।|\-_–—]*", "", cand_father, flags=re.IGNORECASE).strip()
        if len(cand_father) >= 3 and not any(h in cand_father for h in ["মালিক", "অকৃষি", "প্রজা"]):
            father_val = cand_father
            fields["father_name"] = cand_father

    # Extract all co-owners from table rows
    co_owners: List[Dict[str, Any]] = []
    seen_names = set()
    owner_line_pattern = re.compile(
        r"(?:^|[|\s]+)(?:[a-zA-Z\d০-৯\.\-_।]*\s*)?"
        r"([\u0981-\u09fa\s]{2,25}\s+(?:রায়|রায়|হোসেন|আলী|আহমেদ|মিয়া|মিয়া|ইসলাম|উদ্দিন|খাতুন|বেগম|চৌধুরী|মন্ডল|সরকার|দাস|ঘোষ|সিংহ|খান))"
        r"[\s:।\-_–—|]*([০-৯\d\.,]+)?"
    )
    for line in text.split("\n"):
        if any(h in line for h in ["পিং", "পিতা", "সাং", "মালিক,", "অকৃষি", "প্রজা", "ইজারাদার", "নাম ও ঠিকানা"]):
            continue
        m = owner_line_pattern.search(line)
        if m:
            raw_name = m.group(1).strip(" -:।|")
            raw_name = re.sub(r"^[^\u0985-\u09fa]+", "", raw_name).strip()
            if len(raw_name) >= 3 and raw_name not in seen_names and not any(h in raw_name for h in ["অকৃষি", "প্রজা"]):
                seen_names.add(raw_name)
                share_val = 1.0
                if m.group(2):
                    try:
                        s_str = to_en_digits(m.group(2).replace(",", ".").strip())
                        s_num = float(s_str)
                        if 0 < s_num <= 1.0:
                            share_val = s_num
                    except ValueError:
                        pass
                co_owners.append({
                    "name": raw_name,
                    "share": share_val,
                    "relation": "দং" if len(co_owners) == 0 else "শরিক",
                    "father_name": father_val
                })

    if co_owners:
        fields["co_owners"] = co_owners
        fields["owner_name"] = co_owners[0]["name"]
        fields["ownership_share"] = str(co_owners[0]["share"])
    else:
        # Fallback to single owner regex
        name_m = re.search(
            r"([\u0981-\u09fa\s]{3,35}\s+(?:রায়|রায়|হোসেন|আলী|আহমেদ|মিয়া|মিয়া|ইসলাম|উদ্দিন|খাতুন|বেগম|চৌধুরী|মন্ডল|সরকার|দাস|ঘোষ|সিংহ|খান))(?:\s|[০-৯\d]|$)",
            text
        )
        if name_m and not any(h in name_m.group(1) for h in ["মালিক", "অকৃষি", "প্রজা", "ইজারাদার"]):
            fields["owner_name"] = name_m.group(1).strip(" -:।")
            fields["co_owners"] = [{
                "name": fields["owner_name"],
                "share": 1.0,
                "relation": "মালিক",
                "father_name": father_val
            }]
        else:
            owner_match = re.search(
                r"(?:মালিক(?:ের\s*নাম)?|দখলকার|Owner)[\s:ঃ£\-_–—]*([^\n|০-৯\d,]+)",
                text,
                re.IGNORECASE
            )
            if owner_match:
                cand = owner_match.group(1).strip(" -:।")
                if not any(h in cand for h in ["অকৃষি", "প্রজা", "ইজারাদার", "নাম ও ঠিকানা"]):
                    if len(cand) > 1:
                        fields["owner_name"] = cand
                        fields["co_owners"] = [{
                            "name": cand,
                            "share": 1.0,
                            "relation": "মালিক",
                            "father_name": father_val
                        }]

    # 11. Owner NID
    nid_match = re.search(r"(?:NID|এনআইডি|জাতীয়\s*পরিচয়পত্র)[\s:]*([A-Za-z0-9\-]+)", text, re.IGNORECASE)
    if nid_match:
        fields["owner_nid"] = nid_match.group(1).strip()

    return fields
