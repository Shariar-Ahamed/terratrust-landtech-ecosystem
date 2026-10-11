# 📡 API SPECIFICATION & DATA CONTRACTS

**Backend Base URL:** `http://localhost:8000/api`  
**Protocol:** RESTful over HTTP/JSON  
**Authentication:** Header-based Role Simulating (`X-User-Role: citizen | officer | admin`)  

---

## 1. P1: Historical Record Digitization Endpoints

### 1.1 Ingest & Digitization
- **POST** `/ocr/digitize`
  - **Description:** Accepts a scanned image or selects a synthetic sample to extract Bangla text & structured fields.
  - **Request Body (Multipart Form or JSON):**
    ```json
    {
      "sample_id": "RS_SAVAR_502", 
      "survey_type_hint": "RS"
    }
    ```
  - **Response (200 OK):**
    ```json
    {
      "status": "success",
      "extracted_data": {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_no": "42",
        "khatian_no": "1482",
        "dag_no": "502",
        "land_category": "ভিটি",
        "total_area_decimal": 24.5,
        "confidence_score": 0.98,
        "owners": [
          {"name": "আব্দুল করিম", "share": 0.5},
          {"name": "আমেনা বেগম", "share": 0.5}
        ]
      },
      "bounding_boxes": [
        {"field": "khatian_no", "box": [120, 45, 80, 25]},
        {"field": "dag_no", "box": [210, 45, 60, 25]}
      ]
    }
    ```

---

## 2. P2: Cryptographic Verification Endpoints

### 2.1 Verify Document Integrity (Tamper Detection)
- **POST** `/verify/deed`
  - **Description:** Compares payload against ledger hash; triggers tamper alert if mismatched.
  - **Request Body:**
    ```json
    {
      "deed_number": "DEED-2026-SR-8841",
      "payload": {
        "seller_name": "আব্দুল করিম",
        "buyer_name": "মোঃ শফিকুল ইসলাম",
        "transferred_area_decimal": 6.125,
        "dag_number": "502"
      }
    }
    ```
  - **Response (200 OK):**
    ```json
    {
      "is_valid": true,
      "computed_hash": "9f83c6051888229f64fd617b2f0f8a29928288b8e05f6e80b2d6a59b5840b2f5",
      "ledger_hash": "9f83c6051888229f64fd617b2f0f8a29928288b8e05f6e80b2d6a59b5840b2f5",
      "status_label": "VERIFIED_AUTHENTIC",
      "tampered_fields": []
    }
    ```

### 2.2 Get Immutable Audit Ledger
- **GET** `/ledger/chain`
  - **Response (200 OK):**
    ```json
    {
      "total_blocks": 5,
      "chain": [
        {
          "block_index": 1,
          "timestamp": "2026-10-11T08:00:00Z",
          "action": "DEED_REGISTERED",
          "deed_id": "DEED-2026-SR-8841",
          "current_hash": "9f83c60518...",
          "previous_hash": "0000000000..."
        }
      ]
    }
    ```

---

## 3. P4: Smart e-Mutation Workflow Endpoints

### 3.1 List e-Mutation Cases
- **GET** `/mutation/cases`
  - **Query Params:** `?stage=TAHSILDAR_REVIEW&district=ঢাকা`

### 3.2 Advance Workflow Stage
- **POST** `/mutation/{case_id}/advance`
  - **Request Body:**
    ```json
    {
      "next_stage": "HEARING_NOTICE",
      "officer_notes": "সরেজমিন তদন্তে দাগ ও সীমানা সঠিক পাওয়া গেছে।",
      "action_by": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা"
    }
    ```

### 3.3 Public Citizen Tracking
- **GET** `/mutation/track/{tracking_number}`
  - **Response (200 OK):**
    ```json
    {
      "tracking_number": "MUT-2026-DH-7712",
      "current_stage": "APPROVED_MUTATED",
      "current_stage_bangla": "নামজারি খতিয়ান ও DCR প্রস্তুত",
      "timeline": [
        {"stage": "SUBMITTED", "timestamp": "2026-10-01", "completed": true},
        {"stage": "TAHSILDAR_REVIEW", "timestamp": "2026-10-04", "completed": true},
        {"stage": "HEARING", "timestamp": "2026-10-08", "completed": true},
        {"stage": "APPROVED_MUTATED", "timestamp": "2026-10-11", "completed": true}
      ],
      "generated_khatian_id": "KH-MUT-2026-0041"
    }
    ```
