# 📡 TerraTrust: REST API Specification (v1)

**Base URL:** `/api/v1`  
**Protocol:** HTTP/1.1 REST (JSON)  
**Interactive Docs:** Swagger UI available at `/docs`, ReDoc at `/redoc`  
**Role-Based Access Control (RBAC):** Request authorization is governed by the `X-User-Role` header:
- `CITIZEN`: Land searches, OCR ingestion, deed verification, application submission & tracking
- `LAND_OFFICER`: Application inbox, field investigation reports, correction requests, deed sealing
- `APPROVING_OFFICER`: Evaluation, mutation approval/rejection, new khatian allocation, DCR issuance
- `AUDITOR`: Immutable audit ledger block inspection, hash consensus verification, tamper alerts
- `SYSTEM_ADMIN`: Platform configuration, user/role management, seed database resets

---

## 1. System Health & Environment Status

### `GET /api/v1/health`
Checks backend server status, database connectivity, and environment parameters.

**Response `200 OK`:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-10-11T13:00:00Z",
  "database": {
    "engine": "MongoDB",
    "connected": true,
    "database_name": "terratrust"
  },
  "ocr_engine": {
    "tesseract_installed": false,
    "bengali_language_pack": false,
    "opencv_available": true,
    "status": "OCR_DEPENDENCY_REQUIRED"
  }
}
```

---

## 2. Document Ingestion & Storage [P1]

### `POST /api/v1/documents`
Uploads a scanned land document (PDF, PNG, JPG). Validates size (max 15MB) and MIME type.

**Form Data:**
- `file`: Binary file stream
- `document_type`: `KHATIAN` | `DEED` | `PORCHA`
- `survey_type`: `CS` | `SA` | `RS` | `BS` (optional)

**Response `201 Created`:**
```json
{
  "document_id": "DOC-2026-0001",
  "filename": "rs_khatian_birulia_42.png",
  "content_type": "image/png",
  "file_size_bytes": 1420580,
  "sha256_hash": "a1b2c3d4e5f6...32bytes",
  "upload_timestamp": "2026-10-11T13:01:00Z",
  "preview_url": "/api/v1/documents/DOC-2026-0001/preview"
}
```

### `GET /api/v1/documents/{id}`
Retrieves document metadata by ID.

---

## 3. Optical Character Recognition (OCR) [P1]

### `POST /api/v1/documents/{id}/ocr`
Executes OpenCV image preprocessing and Tesseract OCR parsing.

**Response `200 OK`:**
```json
{
  "document_id": "DOC-2026-0001",
  "status": "COMPLETED",
  "ocr_raw_text": "বাংলাদেশ ফরম নং ১০৭\nখতিয়ান নং ৫১২\nমৌজা: বিরুলিয়া...",
  "extracted_fields": {
    "mouza": "বিরুলিয়া",
    "jl_number": "42",
    "khatian_number": "512",
    "dag_number": "205",
    "survey_type": "RS",
    "land_area": 12.5,
    "unit": "decimal",
    "owner_name": "মোঃ রফিকুল ইসলাম"
  },
  "confidence_score": 0.88,
  "review_status": "NEEDS_REVIEW"
}
```

---

## 4. Land Records Registry

### `GET /api/v1/records/{id}`
Returns a canonical structured digital land record.

### `PATCH /api/v1/records/{id}`
Updates human-verified corrections to an extracted record.

---

## 5. Cryptographic Verification & Tamper Detection [P2]

### `POST /api/v1/verifications`
Evaluates a document's SHA-256 fingerprint and metadata consistency against canonical records.

**Request Body:**
```json
{
  "document_id": "DOC-2026-0001",
  "sha256_hash": "a1b2c3d4e5f6...",
  "candidate_fields": {
    "khatian_number": "512",
    "dag_number": "205",
    "mouza": "বিরুলিয়া"
  }
}
```

**Response `200 OK`:**
```json
{
  "verification_id": "VER-2026-8812",
  "timestamp": "2026-10-11T13:02:00Z",
  "file_integrity": {
    "status": "MATCH",
    "computed_hash": "a1b2c3d4...",
    "reference_hash": "a1b2c3d4...",
    "is_tampered": false
  },
  "record_consistency": {
    "status": "CONSISTENT",
    "matched_fields": ["mouza", "khatian_number", "dag_number"],
    "discrepancies": []
  },
  "qr_payload": "https://terratrust.diu.edu.bd/verify?ref=VER-2026-8812",
  "disclaimer": "This cryptographic verification confirms digital file integrity against internal synthetic reference copies. It does not confer legal ownership."
}
```

---

## 6. Simulated e-Mutation Workflow [P4]

### `POST /api/v1/mutations`
Submits a simulated mutation application.

**Request Body:**
```json
{
  "applicant_name": "মোঃ রফিকুল ইসলাম",
  "applicant_nid": "SYNTH-NID-1980010101",
  "deed_number": "DEED-2026-4401",
  "target_khatian_number": "512",
  "mouza": "বিরুলিয়া",
  "proposed_area": 12.5,
  "unit": "decimal"
}
```

**Response `201 Created`:**
```json
{
  "application_id": "MUT-2026-0091",
  "tracking_number": "TT-MUT-2026-0091",
  "status": "SUBMITTED",
  "submitted_at": "2026-10-11T13:03:00Z",
  "timeline": [
    {
      "stage": "SUBMITTED",
      "timestamp": "2026-10-11T13:03:00Z",
      "actor_role": "CITIZEN",
      "note": "Application submitted with attached deed and porcha."
    }
  ]
}
```

### `PATCH /api/v1/mutations/{id}/status`
Transitions application state with role authentication.

**Request Body:**
```json
{
  "next_status": "IN_REVIEW",
  "actor_role": "LAND_OFFICER",
  "reviewer_note": "Union Land Office boundary verification in progress."
}
```
