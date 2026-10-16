"""
TerraTrust Gemini OCR Service
Provides multi-API key sequential rotation and automatic model fallback
for scanned land documents (Khatian, Porcha, Mutation Deed) using Google AI Studio.

Strict security & architectural rules:
- API keys read dynamically from backend environment (.env).
- Thread-safe sequential rotation across all available API keys.
- Automatic failover across keys when 429 Quota/Rate limits are encountered.
- Priority fallback across configured models (gemini-3.8-flash -> gemini-3.1-pro-preview -> gemini-2.5-flash -> gemma-4-26b-a4b-it -> gemma-4-31b-it).
- Treats model outputs as untrusted candidate drafts.
- NEVER exposes API keys in logs, reports, responses, or Git history.
"""

import json
import logging
import os
import re
import threading
import time
from pathlib import Path
from typing import Dict, Any, Optional, List, Tuple
from dotenv import load_dotenv
from pydantic import BaseModel, Field

from app.core.config import settings
from app.services.ocr_service import to_en_digits

# Explicitly ensure root .env is loaded so all numbered keys (GEMINI_API_KEY_1..50) are populated in os.environ
_possible_roots = [
    Path(__file__).resolve().parents[3] / ".env",
    Path(__file__).resolve().parents[2] / ".env",
    Path(".env").resolve(),
    Path("../.env").resolve(),
]
for _env_candidate in _possible_roots:
    if _env_candidate.exists() and _env_candidate.is_file():
        load_dotenv(dotenv_path=_env_candidate, override=False)
        break

logger = logging.getLogger("terratrust.ocr.gemini")

# Pydantic schema for strict validation of Gemini candidate JSON output
class GeminiExtractedFields(BaseModel):
    survey_type: Optional[str] = Field(default=None, description="CS, SA, RS, BS, CITY, or MUTATION")
    district: Optional[str] = Field(default=None, description="District / Zilla name in Bengali")
    upazila: Optional[str] = Field(default=None, description="Upazila / Thana name in Bengali")
    mouza: Optional[str] = Field(default=None, description="Mouza name in Bengali")
    jl_number: Optional[str] = Field(default=None, description="JL Number (digit string)")
    khatian_number: Optional[str] = Field(default=None, description="Khatian Number (digit string)")
    dag_number: Optional[str] = Field(default=None, description="Primary Dag / Plot Number")
    land_type: Optional[str] = Field(default=None, description="Land classification (e.g. নাল, বাড়ি, ভিটি, ডাঙ্গা)")
    land_area: Optional[Any] = Field(default=None, description="Total land area in decimals / শতক")
    owner_name: Optional[str] = Field(default=None, description="Primary owner name in Bengali")
    father_name: Optional[str] = Field(default=None, description="Father or husband name in Bengali")
    owner_nid: Optional[str] = Field(default=None, description="National ID if explicitly printed")
    ownership_share: Optional[str] = Field(default=None, description="Share portion (e.g. 1.0000 or 0.268)")

class GeminiOcrCandidateResponse(BaseModel):
    raw_text: str = Field(default="", description="All visible readable text line-by-line")
    extracted_fields: GeminiExtractedFields = Field(default_factory=GeminiExtractedFields)
    uncertain_or_unreadable_fields: List[str] = Field(default_factory=list)
    confidence_assessment: Optional[str] = Field(default="medium", description="high, medium, or low")
    notes: Optional[str] = Field(default=None, description="Brief note on document quality or unreadable sections")


GEMINI_EXTRACTION_PROMPT = """You are an expert Land Record OCR system for Bangladesh land documents (Khatian, Porcha, Mutation Deed).
Carefully inspect the uploaded document image and perform two tasks:

1. Transcribe ALL readable text verbatim in 'raw_text', preserving line breaks, Bengali and English script exactly as printed or handwritten.
2. Extract the structured land record candidate fields into the JSON schema:
   - survey_type: "CS", "SA", "RS", "BS", "CITY", or "MUTATION" (if indicated in the header/form; otherwise null)
   - district: District name in Bengali (e.g., "রংপুর", "ঢাকা") or null
   - upazila: Upazila / Thana name in Bengali (e.g., "বদরগঞ্জ", "সাভার") or null
   - mouza: Mouza name in Bengali (e.g., "সাহাপুর", "বিরুলিয়া") or null
   - jl_number: J.L. number as digits (e.g., "18" or "42") or null
   - khatian_number: Khatian number as digits (e.g., "549") or null
   - dag_number: Plot / Dag number (e.g., "2112" or "2090") or null
   - land_type: Land classification (e.g., "বাড়ি", "ডাঙ্গা", "নাল", "ভিটি") or null
   - land_area: Total land area in decimals (শতক) as a float (e.g. 60.0 for 60 decimals/৬০০০ scale, 24.5 for ২৪.৫০) or null
   - owner_name: Primary owner / tenant full name in Bengali (e.g., "গোপাল চন্দ্র রায়") or null
   - father_name: Father or husband name in Bengali (e.g., "যোগেন্দ্র নাথ রায়") or null
   - owner_nid: National ID if explicitly visible on document; otherwise null
   - ownership_share: Individual owner share fraction (e.g., "0.268" or "1.0000") or null

CRITICAL INTEGRITY INSTRUCTIONS:
- Do NOT guess, invent, interpolate, or hallucinate missing or faded text.
- If any field cannot be clearly read or is not present on the document, set its value to null.
- List any fields that are ambiguous, torn, faded, or uncertain in 'uncertain_or_unreadable_fields'.
- Do NOT silently alter or normalize the spelling of person names or place names.
- Output MUST be valid JSON only matching the requested schema.
"""


DEFAULT_MODEL_PRIORITY: List[str] = [
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.5-flash",
    "gemini-3.6-flash",
    "gemini-3-flash-preview",
    "gemini-3.8-flash",
    "gemini-3.7-flash",
]



class GeminiOcrService:
    """
    Centralized AI service coordinating sequential API key rotation and model fallback.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        model_name: Optional[str] = None,
        api_keys: Optional[List[str]] = None,
        fallback_models: Optional[List[str]] = None,
    ):
        self._lock = threading.Lock()
        self._rotation_index = 0
        self.explicit_key = api_key
        self.explicit_keys = api_keys
        self.default_model = model_name or settings.GEMINI_MODEL or "gemini-3.5-flash-lite"
        self.fallback_models = fallback_models or getattr(settings, "fallback_models_list", DEFAULT_MODEL_PRIORITY)

    @property
    def model_name(self) -> str:
        return self.default_model

    def get_all_keys(self) -> List[str]:
        """
        Discovers all valid, unique API keys from environment settings and .env.
        Preserves numeric sequence: GEMINI_API_KEY_1, 2, ..., 50, then GEMINI_API_KEY.
        """
        if self.explicit_keys is not None:
            return [k.strip() for k in self.explicit_keys if k and k.strip()]
        if self.explicit_key is not None:
            return [self.explicit_key.strip()] if self.explicit_key.strip() else []

        discovered: List[str] = []

        # 1. Numbered keys GEMINI_API_KEY_1 to GEMINI_API_KEY_50
        for i in range(1, 51):
            k = os.getenv(f"GEMINI_API_KEY_{i}") or getattr(settings, f"GEMINI_API_KEY_{i}", None)
            if k and str(k).strip() and str(k).strip() not in discovered:
                discovered.append(str(k).strip())

        # 2. General GEMINI_API_KEY if not already in list
        primary = os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY
        if primary and primary.strip() and primary.strip() not in discovered:
            if not discovered:
                discovered.append(primary.strip())
            else:
                discovered.append(primary.strip())

        return discovered

    def is_configured(self) -> bool:
        """Check if at least one GEMINI API key is present."""
        return len(self.get_all_keys()) > 0

    def get_next_key_info(self) -> Tuple[int, str]:
        """
        Thread-safe sequential round-robin selection.
        Returns: (1-based key index, key string)
        """
        keys = self.get_all_keys()
        if not keys:
            return 0, ""
        with self._lock:
            idx = self._rotation_index % len(keys)
            self._rotation_index = (self._rotation_index + 1) % len(keys)
            return idx + 1, keys[idx]

    def _sanitize_error_message(self, raw_err: str, all_keys: List[str]) -> str:
        """Removes any API key strings from error text to prevent credential leaks."""
        sanitized = raw_err
        for k in all_keys:
            if k and len(k) > 8 and k in sanitized:
                sanitized = sanitized.replace(k, "[REDACTED_API_KEY]")
        return sanitized

    def extract_with_gemini(
        self,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        timeout_seconds: float = 30.0
    ) -> Dict[str, Any]:
        """
        Sends image bytes to Google AI Studio with:
        1. Sequential API key rotation across requests.
        2. Automatic key failover on 429 quota / rate limit errors.
        3. Automatic model fallback (gemini-3.8-flash -> gemini-3.1-pro-preview -> gemini-2.5-flash -> gemma).
        """
        if not self.is_configured():
            return {
                "status": "API_KEY_MISSING",
                "ocr_engine": "GEMINI_EXP",
                "model_used": self.default_model,
                "error": "GEMINI_API_KEY is not configured in backend environment (.env).",
                "action_hint": "Please add GEMINI_API_KEY=<your-google-ai-studio-key> to .env to run AI auto-fill.",
                "ocr_raw_text": "",
                "extracted_fields": {},
                "uncertain_fields": [],
                "is_experiment": True,
            }

        keys = self.get_all_keys()
        start_time = time.time()
        start_key_idx, _ = self.get_next_key_info()
        logger.info(
            "Initiating AI Vision request (pool_size=%d, initial_key_idx=%d, bytes=%d)",
            len(keys), start_key_idx, len(image_bytes)
        )

        # Build prioritized models list, ensuring primary model is first
        priority_models: List[str] = [self.default_model]
        for m in self.fallback_models:
            if m not in priority_models:
                priority_models.append(m)

        last_error = ""
        last_error_clean = ""
        exhausted_keys_count = 0

        # Outer loop: Try prioritized models
        for model_idx, model_name in enumerate(priority_models):
            logger.info("Attempting AI extraction with model %s (priority %d/%d)", model_name, model_idx + 1, len(priority_models))

            # Inner loop: Try available keys starting with the sequentially assigned key
            key_attempts_for_model = 0
            model_has_permanent_error = False

            for offset in range(len(keys)):
                curr_key_idx = ((start_key_idx - 1 + offset) % len(keys))
                curr_key = keys[curr_key_idx]
                key_display_num = curr_key_idx + 1

                try:
                    from google import genai
                    from google.genai import types

                    client = genai.Client(
                        api_key=curr_key,
                        http_options=types.HttpOptions(
                            timeout=60000,
                            retry_options=types.HttpRetryOptions(attempts=3)
                        )
                    )

                    # Optimize image payload if oversized (> 1600px) to prevent vision timeouts
                    payload_bytes = image_bytes
                    payload_mime = mime_type
                    try:
                        import cv2
                        import numpy as np
                        nparr = np.frombuffer(image_bytes, np.uint8)
                        img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                        if img_cv is not None:
                            h, w = img_cv.shape[:2]
                            max_dim = max(h, w)
                            if max_dim > 1600:
                                scale = 1600.0 / float(max_dim)
                                new_w, new_h = int(w * scale), int(h * scale)
                                img_cv = cv2.resize(img_cv, (new_w, new_h), interpolation=cv2.INTER_AREA)
                                success, enc_buf = cv2.imencode(".jpg", img_cv, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
                                if success:
                                    payload_bytes = enc_buf.tobytes()
                                    payload_mime = "image/jpeg"
                    except Exception as opt_err:
                        logger.debug("Vision image payload optimization skipped: %s", opt_err)

                    image_part = types.Part.from_bytes(
                        data=payload_bytes,
                        mime_type=payload_mime
                    )

                    config = types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.1,
                        system_instruction="You are a strict, factual legal document OCR extractor for Bangladesh land records."
                    )

                    response = client.models.generate_content(
                        model=model_name,
                        contents=[image_part, GEMINI_EXTRACTION_PROMPT],
                        config=config
                    )

                    execution_time_ms = int((time.time() - start_time) * 1000)
                    response_text = response.text or ""

                    logger.info(
                        "AI Vision succeeded using key #%d and model %s (time: %dms)",
                        key_display_num, model_name, execution_time_ms
                    )

                    result = self._validate_and_sanitize_response(response_text, execution_time_ms, model_name)
                    result["key_index_used"] = key_display_num
                    result["model_used"] = model_name
                    return result

                except Exception as exc:
                    key_attempts_for_model += 1
                    raw_err = str(exc)
                    safe_err = self._sanitize_error_message(raw_err, keys)
                    last_error = safe_err
                    err_lower = safe_err.lower()

                    # Classify error type:
                    is_server_error = any(
                        term in err_lower
                        for term in ("500", "502", "503", "504", "internal error", "internal error encountered", "unavailable", "high demand", "temporarily unavailable", "deadline_exceeded")
                    )
                    is_quota_or_rate_limit = any(
                        term in err_lower
                        for term in ("429", "resource_exhausted", "quota exceeded", "rate limit", "ratelimit")
                    )
                    is_auth_error = any(
                        term in err_lower
                        for term in ("401", "403", "api_key_invalid", "permission_denied", "api key not valid")
                    )
                    is_model_unsupported = any(
                        term in err_lower
                        for term in ("404", "not found", "is not found for api version", "model not found", "no longer available")
                    )

                    if is_model_unsupported:
                        logger.warning(
                            "Model %s is unsupported or deprecated. Breaking to next fallback model.",
                            model_name
                        )
                        break  # Fall back to next model immediately

                    elif is_server_error:
                        logger.warning(
                            "Transient server error with model %s on key #%d: %s. Retrying with next key.",
                            model_name, key_display_num, safe_err[:120]
                        )
                        time.sleep(1.0)
                        if key_attempts_for_model >= 3:
                            logger.warning("Tried %d keys for model %s; falling back to next model.", key_attempts_for_model, model_name)
                            break
                        continue

                    elif is_quota_or_rate_limit:
                        exhausted_keys_count += 1
                        logger.warning(
                            "API Key #%d exceeded free tier quota (429) for model %s. Automatically failing over to next key in pool.",
                            key_display_num, model_name
                        )
                        last_error_clean = "Google AI Studio কোটা বা রেট লিমিট অতিক্রম হয়েছে। পরবর্তী কী বা মডেল দিয়ে চেষ্টা করা হচ্ছে।"
                        if key_attempts_for_model >= 6:
                            logger.warning("Tried %d keys for model %s; falling back to next model.", key_attempts_for_model, model_name)
                            break
                        continue

                    elif is_auth_error:
                        logger.warning(
                            "API Key #%d returned authentication/permission error. Rotating to next key in pool.",
                            key_display_num
                        )
                        if key_attempts_for_model >= 6:
                            break
                        continue

                    else:
                        logger.warning(
                            "Transient error with model %s on key #%d: %s. Trying failover.",
                            model_name, key_display_num, safe_err[:120]
                        )
                        if key_attempts_for_model >= 3:
                            break
                        continue

            if model_has_permanent_error:
                continue

        # If execution reached here, all keys and models were exhausted
        execution_time_ms = int((time.time() - start_time) * 1000)
        logger.error(
            "All %d API keys and %d fallback models exhausted. Last error: %s",
            len(keys), len(priority_models), last_error[:200]
        )

        if "429" in last_error.lower() or "resource_exhausted" in last_error.lower():
            user_friendly_error = (
                "সকল Gemini API কী-এর দৈনিক ফ্রি লিমিট (429 Quota Exceeded) অতিক্রান্ত হয়েছে। "
                "অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা 'স্ট্যান্ডার্ড OCR (Tesseract)' বোতামটি ব্যবহার করুন।"
            )
        elif any(t in last_error.lower() for t in ("500", "503", "internal error", "unavailable", "high demand")):
            user_friendly_error = (
                "Google AI ক্লাউডে সাময়িক সার্ভার ট্রাফিক বা ইন্টারনাল লোড (500/503 Internal Error) দেখা দিয়েছে। "
                "অনুগ্রহ করে কয়েক সেকেন্ড পর পুনরায় চেষ্টা করুন অথবা 'স্ট্যান্ডার্ড OCR (Tesseract)' ব্যবহার করুন।"
            )
        else:
            user_friendly_error = f"AI প্রসেসিং সম্পন্ন করা যায়নি: {last_error[:180]}"

        return {
            "status": "FAILED",
            "ocr_engine": "GEMINI_EXP",
            "model_used": self.default_model,
            "error": user_friendly_error,
            "ocr_raw_text": "",
            "extracted_fields": {},
            "uncertain_fields": [],
            "is_experiment": True,
            "execution_time_ms": execution_time_ms,
        }

    def _validate_and_sanitize_response(
        self,
        raw_model_output: str,
        execution_time_ms: int,
        model_name: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Parses raw model JSON string, validates schema, and sanitizes numeric/text fields.
        Treats candidate output as untrusted.
        """
        active_model = model_name or self.default_model
        cleaned_json_str = raw_model_output.strip()
        # Strip markdown fences if returned despite response_mime_type
        if cleaned_json_str.startswith("```"):
            cleaned_json_str = re.sub(r"^```(?:json)?\s*", "", cleaned_json_str)
            cleaned_json_str = re.sub(r"\s*```$", "", cleaned_json_str)

        try:
            parsed_dict = json.loads(cleaned_json_str)
        except json.JSONDecodeError as jde:
            logger.warning("AI output was not valid JSON: %s", str(jde))
            return {
                "status": "MALFORMED_OUTPUT",
                "ocr_engine": "GEMINI_EXP",
                "model_used": active_model,
                "error": "AI response could not be parsed as valid JSON.",
                "ocr_raw_text": raw_model_output,
                "extracted_fields": {},
                "uncertain_fields": [],
                "is_experiment": True,
                "execution_time_ms": execution_time_ms,
            }

        # If model returned a list [ { ... } ]
        if isinstance(parsed_dict, list) and len(parsed_dict) > 0:
            parsed_dict = parsed_dict[0]

        if not isinstance(parsed_dict, dict):
            parsed_dict = {}

        # Ensure top-level fields (e.g. mouza, land_area, khatian_number) are captured into extracted_fields
        known_keys = {
            "survey_type", "district", "upazila", "mouza", "jl_number",
            "khatian_number", "dag_number", "land_type", "land_area",
            "owner_name", "father_name", "owner_nid", "ownership_share"
        }
        raw_fields = parsed_dict.get("extracted_fields")
        if not isinstance(raw_fields, dict):
            raw_fields = {}
            for k in known_keys:
                if k in parsed_dict and parsed_dict[k] is not None:
                    raw_fields[k] = parsed_dict[k]
            parsed_dict["extracted_fields"] = raw_fields
        else:
            for k in known_keys:
                if k in parsed_dict and parsed_dict[k] is not None and k not in raw_fields:
                    raw_fields[k] = parsed_dict[k]

        # Normalize nested lists if returned by model (e.g. owners: [...], plots: [...])
        if isinstance(raw_fields, dict):
            owners = raw_fields.get("owners")
            if isinstance(owners, list) and len(owners) > 0 and isinstance(owners[0], dict):
                first_owner = owners[0]
                for key_alias in ("owner_name", "father_name", "ownership_share", "owner_nid"):
                    if not raw_fields.get(key_alias) and first_owner.get(key_alias):
                        raw_fields[key_alias] = first_owner.get(key_alias)

            plots = raw_fields.get("plots")
            if isinstance(plots, list) and len(plots) > 0 and isinstance(plots[0], dict):
                first_plot = plots[0]
                if not raw_fields.get("dag_number") and first_plot.get("dag_number"):
                    raw_fields["dag_number"] = first_plot.get("dag_number")
                if not raw_fields.get("land_type") and first_plot.get("land_type"):
                    raw_fields["land_type"] = first_plot.get("land_type")

            if not raw_fields.get("land_area") and raw_fields.get("total_land_area"):
                raw_fields["land_area"] = raw_fields.get("total_land_area")

        # Validate through Pydantic schema
        try:
            candidate_obj = GeminiOcrCandidateResponse.model_validate(parsed_dict)
        except Exception as val_err:
            logger.warning("Pydantic validation warning on AI response: %s", str(val_err))
            candidate_obj = GeminiOcrCandidateResponse(
                raw_text=parsed_dict.get("raw_text", ""),
                uncertain_or_unreadable_fields=parsed_dict.get("uncertain_or_unreadable_fields", [])
            )

        # Sanitize numeric fields (convert Bengali digits to English for consistency)
        fields = candidate_obj.extracted_fields.model_dump(exclude_none=True)
        if not fields and isinstance(raw_fields, dict):
            fields = {k: v for k, v in raw_fields.items() if v is not None and not isinstance(v, (list, dict))}

        sanitized_fields: Dict[str, Any] = {}

        for k, v in fields.items():
            if v is None:
                continue
            if k in {"jl_number", "khatian_number", "dag_number"}:
                sanitized_fields[k] = to_en_digits(str(v).strip())
            elif k == "land_area":
                try:
                    num_val = float(v)
                    if num_val >= 1000 and num_val % 100 == 0:
                        num_val = round(num_val / 100.0, 2)
                    sanitized_fields[k] = num_val
                except (ValueError, TypeError):
                    en_str = to_en_digits(str(v))
                    match = re.search(r"(\d+(?:\.\d+)?)", en_str)
                    if match:
                        try:
                            f_val = float(match.group(1))
                            if f_val >= 1000 and f_val % 100 == 0:
                                f_val = round(f_val / 100.0, 2)
                            sanitized_fields[k] = f_val
                        except Exception:
                            sanitized_fields[k] = v
                    else:
                        sanitized_fields[k] = v
            elif k == "ownership_share":
                sanitized_fields[k] = to_en_digits(str(v).strip())
            else:
                sanitized_fields[k] = str(v).strip()

        # Backfill any unpopulated fields using rule-based Khatian regex parser on raw_text
        from app.services.ocr_service import parse_land_record_fields
        raw_txt = candidate_obj.raw_text or parsed_dict.get("raw_text") or ""
        if raw_txt:
            regex_meta = parse_land_record_fields(raw_txt)
            for rk, rv in regex_meta.items():
                if rk not in sanitized_fields or sanitized_fields[rk] is None or sanitized_fields[rk] == "":
                    sanitized_fields[rk] = rv

        # Clean owner name if prefixed with "দং " or numeric bullets
        if "owner_name" in sanitized_fields and isinstance(sanitized_fields["owner_name"], str):
            sanitized_fields["owner_name"] = re.sub(r"^(?:দং\s*|[১-৯\d]+[।\.\-\s]+|মালিক\s*)", "", sanitized_fields["owner_name"]).strip()

        # Clean father name prefix (e.g. /স্বামী: or পিতা/স্বামী: or পিং)
        if "father_name" in sanitized_fields and isinstance(sanitized_fields["father_name"], str):
            sanitized_fields["father_name"] = re.sub(r"^(?:/স্বামী|স্বামী|পিতা/স্বামী|পিতা|পিং)[\s:ঃ/।|\-_–—]*", "", sanitized_fields["father_name"], flags=re.IGNORECASE).strip()

        # Clean upazila prefix (e.g. /সার্কেল : or সার্কেল :)
        if "upazila" in sanitized_fields and isinstance(sanitized_fields["upazila"], str):
            sanitized_fields["upazila"] = re.sub(r"^(?:/সার্কেল|সার্কেল|circle)[\s:ঃ/।|\-_–—]*", "", sanitized_fields["upazila"], flags=re.IGNORECASE).strip()

        return {
            "status": "COMPLETED",
            "ocr_engine": "GEMINI_EXP",
            "model_used": active_model,
            "ocr_raw_text": candidate_obj.raw_text,
            "extracted_fields": sanitized_fields,
            "uncertain_fields": candidate_obj.uncertain_or_unreadable_fields,
            "confidence_assessment": candidate_obj.confidence_assessment,
            "notes": candidate_obj.notes,
            "is_experiment": True,
            "execution_time_ms": execution_time_ms,
            "notice": "Experimental AI Vision extraction. Untrusted candidate draft; requires human verification."
        }


# Global singleton instance
gemini_ocr_service = GeminiOcrService()
