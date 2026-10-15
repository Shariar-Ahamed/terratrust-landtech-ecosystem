"""
TerraTrust Gemini OCR Service (Experimental)
Provides isolated Google AI Studio Gemini API text and candidate field extraction
from scanned land documents (Khatian, Porcha, Deed) without modifying existing
OpenCV + Tesseract pipeline.

Strictly preserves security rules:
- GEMINI_API_KEY read exclusively from backend environment settings.
- Never logs API keys or raw document PII.
- Treats model outputs as untrusted candidate drafts (read-only experiment).
"""

import json
import logging
import os
import re
import time
from typing import Dict, Any, Optional, List, Tuple
from pydantic import BaseModel, Field

from app.core.config import settings
from app.services.ocr_service import to_en_digits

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


class GeminiOcrService:
    """
    Isolated service to interact with Google AI Studio Gemini API for experimental OCR.
    """

    def __init__(self, api_key: Optional[str] = None, model_name: Optional[str] = None):
        # Read API key strictly from environment settings unless explicitly injected (e.g., in unit tests)
        self.api_key = api_key if api_key is not None else settings.GEMINI_API_KEY
        self.model_name = model_name or settings.GEMINI_MODEL or "gemini-3.8-flash"

    def is_configured(self) -> bool:
        """Check if GEMINI_API_KEY is present and non-empty."""
        return bool(self.api_key and self.api_key.strip())

    def extract_with_gemini(
        self,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        timeout_seconds: float = 30.0
    ) -> Dict[str, Any]:
        """
        Sends image bytes to Gemini Vision API and returns parsed candidate data.
        Does not persist anything to database or audit ledger.
        Uses exponential backoff for transient failures (e.g. 503/500/network timeout) on the configured key.
        """
        if not self.is_configured():
            return {
                "status": "API_KEY_MISSING",
                "ocr_engine": "GEMINI_EXP",
                "model_used": self.model_name,
                "error": "GEMINI_API_KEY is not configured in backend environment (.env).",
                "action_hint": "Please add GEMINI_API_KEY=<your-google-ai-studio-key> to backend/.env to run this experiment.",
                "ocr_raw_text": "",
                "extracted_fields": {},
                "uncertain_fields": [],
                "is_experiment": True,
            }

        start_time = time.time()
        logger.info("Initiating Gemini OCR experiment request (model=%s, bytes=%d)", self.model_name, len(image_bytes))

        effective_key = (self.api_key or "").strip()
        max_transient_retries = 2
        last_error = ""

        for attempt in range(max_transient_retries + 1):
            try:
                from google import genai
                from google.genai import types

                client = genai.Client(api_key=effective_key)

                # Prepare image part
                image_part = types.Part.from_bytes(
                    data=image_bytes,
                    mime_type=mime_type
                )

                # Request structured JSON response
                config = types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1,
                    system_instruction="You are a strict, factual legal document OCR extractor for Bangladesh land records."
                )

                response = client.models.generate_content(
                    model=self.model_name,
                    contents=[image_part, GEMINI_EXTRACTION_PROMPT],
                    config=config
                )

                execution_time_ms = int((time.time() - start_time) * 1000)

                # Parse and validate response
                response_text = response.text or ""
                return self._validate_and_sanitize_response(response_text, execution_time_ms)

            except Exception as exc:
                err_msg = str(exc)
                if effective_key and effective_key in err_msg:
                    err_msg = err_msg.replace(effective_key, "[REDACTED_API_KEY]")
                last_error = err_msg

                # Retry strictly on transient errors (500, 503, connection dropped, network timeout)
                err_lower = err_msg.lower()
                is_transient = any(code in err_lower for code in ("503", "500", "unavailable", "timed out", "timeout", "connection reset", "broken pipe"))
                if is_transient and attempt < max_transient_retries:
                    delay = 1.0 * (2 ** attempt)
                    logger.warning("Transient Gemini API error on attempt %d/%d; retrying in %.1fs: %s", attempt + 1, max_transient_retries + 1, delay, err_msg)
                    time.sleep(delay)
                    continue
                else:
                    break

        execution_time_ms = int((time.time() - start_time) * 1000)
        logger.error("Gemini OCR experiment failed: %s", last_error)
        return {
            "status": "FAILED",
            "ocr_engine": "GEMINI_EXP",
            "model_used": self.model_name,
            "error": f"Gemini API execution error: {last_error}",
            "ocr_raw_text": "",
            "extracted_fields": {},
            "uncertain_fields": [],
            "is_experiment": True,
            "execution_time_ms": execution_time_ms,
        }

    def _validate_and_sanitize_response(
        self,
        raw_model_output: str,
        execution_time_ms: int
    ) -> Dict[str, Any]:
        """
        Parses raw model JSON string, validates schema, and sanitizes numeric/text fields.
        Treats candidate output as untrusted.
        """
        cleaned_json_str = raw_model_output.strip()
        # Strip markdown fences if returned despite response_mime_type
        if cleaned_json_str.startswith("```"):
            cleaned_json_str = re.sub(r"^```(?:json)?\s*", "", cleaned_json_str)
            cleaned_json_str = re.sub(r"\s*```$", "", cleaned_json_str)

        try:
            parsed_dict = json.loads(cleaned_json_str)
        except json.JSONDecodeError as jde:
            logger.warning("Gemini output was not valid JSON: %s", str(jde))
            return {
                "status": "MALFORMED_OUTPUT",
                "ocr_engine": "GEMINI_EXP",
                "model_used": self.model_name,
                "error": "Gemini response could not be parsed as valid JSON.",
                "ocr_raw_text": raw_model_output,
                "extracted_fields": {},
                "uncertain_fields": [],
                "is_experiment": True,
                "execution_time_ms": execution_time_ms,
            }

        # Normalize nested lists if returned by model (e.g. owners: [...], plots: [...])
        raw_fields = parsed_dict.get("extracted_fields", {})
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
            logger.warning("Pydantic validation warning on Gemini response: %s", str(val_err))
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

        return {
            "status": "COMPLETED",
            "ocr_engine": "GEMINI_EXP",
            "model_used": self.model_name,
            "ocr_raw_text": candidate_obj.raw_text,
            "extracted_fields": sanitized_fields,
            "uncertain_fields": candidate_obj.uncertain_or_unreadable_fields,
            "confidence_assessment": candidate_obj.confidence_assessment,
            "notes": candidate_obj.notes,
            "is_experiment": True,
            "execution_time_ms": execution_time_ms,
            "notice": "Experimental Gemini Vision extraction. Untrusted candidate draft; requires human verification."
        }


# Global singleton instance
gemini_ocr_service = GeminiOcrService()
