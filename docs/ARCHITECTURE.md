# 🏗️ SYSTEM ARCHITECTURE & TECHNICAL SPECIFICATION

**Project:** TerraTrust LandTech Ecosystem  
**Target Architecture:** Full-Stack Modular Service Architecture  
**Primary Components:** FastAPI Backend + React/Vite Frontend + Immutable Hash Ledger + Synthetic Land Data Store  

---

## 1. High-Level Architecture Diagram

```mermaid
graph TD
    subgraph ClientLayer ["Client Layer (React + Vite)"]
        UI_Portal["Bangladesh Govt Style Web Portal"]
        M1_UI["P1: Khatian Digitization Studio"]
        M2_UI["P2: Cryptographic Verification & QR Scanner"]
        M3_UI["P4: Smart e-Mutation Workflow Tracker"]
        UI_Portal --> M1_UI
        UI_Portal --> M2_UI
        UI_Portal --> M3_UI
    end

    subgraph APILayer ["FastAPI Gateway & Logic Layer"]
        Router["FastAPI Application Router"]
        OCR_Engine["Bangla OCR & Layout Extractor"]
        Crypto_Engine["Cryptographic Hasher & QR Engine (SHA-256)"]
        Workflow_Engine["Smart e-Mutation State Machine"]
        Router --> OCR_Engine
        Router --> Crypto_Engine
        Router --> Workflow_Engine
    end

    subgraph DataLayer ["Data & Ledger Storage"]
        Ledger["Immutable Audit Hash Ledger (Blockchain-Style Chain)"]
        RecordDB["Synthetic Land Database (CS/SA/RS/BS & Deeds)"]
        WorkflowDB["Mutation Cases & Status Store"]
    end

    ClientLayer -- "REST API / JSON" --> APILayer
    Crypto_Engine --> Ledger
    Workflow_Engine --> RecordDB
    Workflow_Engine --> WorkflowDB
    OCR_Engine --> RecordDB
```

---

## 2. Core Subsystems

### 2.1 Historical Record Digitization Engine [P1]
- **Ingestion:** Receives multi-part file uploads (PNG, JPEG, PDF) or pre-configured synthetic historical records.
- **Processing:** Normalizes image contrast, applies segmentation heuristics, and runs text recognition for Bangla characters and numerals (`০-৯`).
- **Data Normalization:** Maps recognized tokens into canonical Khatian schema (`district`, `upazila`, `mouza`, `jl_no`, `khatian_no`, `dag_no`, `land_type`, `area_decimal`, `owners`).

### 2.2 Cryptographic Verification & Tamper-Detection Engine [P2]
- **Deterministic Canonicalization:** Converts deed/khatian payloads into a sorted, deterministic JSON string before hashing to prevent whitespace discrepancies.
- **Hash Algorithm:** Standard SHA-256 producing 64-character hexadecimal digests.
- **Verification Routine:**
  ```python
  def verify_integrity(original_hash: str, current_payload: dict) -> bool:
      computed_hash = hashlib.sha256(canonical_json(current_payload).encode()).hexdigest()
      return computed_hash == original_hash
  ```
- **QR Code Encoding:** Generates verifiable SVG/PNG QR payloads pointing to direct digital verification endpoints containing signed proofs.
- **Immutable Ledger:** Each transaction is linked to the previous block via `previous_hash`, ensuring an unbroken chain of custody.

### 2.3 Smart e-Mutation State Machine [P4]
- **State Transition Flow:**
  ```
  [1. DRAFT / REGISTERED] ──(Sub-Registry Validation)──▶ [2. TAHSILDAR_INVESTIGATION]
                                                                  │
                                                        (Field Report Filed)
                                                                  ▼
  [4. MUTATION_COMPLETE] ◀──(AC Land Order & DCR)─── [3. AC_LAND_HEARING]
  ```
- **Automated Validation Checks:**
  1. Title Verification: Confirms seller is registered in the active RS/BS Khatian.
  2. Share Integrity: Verifies seller's transferred share does not exceed unencumbered balance.
  3. Khas/Acquisition Check: Cross-references plot against government reserved/khas land flags.

---

## 3. Data Models & Schemas

### 3.1 Khatian Model (Synthetic Record)
```json
{
  "khatian_id": "KH-DH-2026-9041",
  "survey_type": "RS",
  "district": "ঢাকা",
  "upazila": "সাভার",
  "mouza": "বিরুলিয়া",
  "jl_number": "42",
  "khatian_number": "1482",
  "dag_number": "502",
  "land_category": "ভিটি",
  "total_area_decimal": 24.50,
  "owners": [
    {
      "name": "আব্দুল করিম",
      "father_name": "মরহুম রমিজ উদ্দিন",
      "share_portion": 0.5000,
      "owned_area_decimal": 12.25
    },
    {
      "name": "আমেনা বেগম",
      "husband_name": "আব্দুল করিম",
      "share_portion": 0.5000,
      "owned_area_decimal": 12.25
    }
  ],
  "cryptographic_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "status": "ACTIVE"
}
```

### 3.2 Deed Model (Synthetic Transaction)
```json
{
  "deed_number": "DEED-2026-SR-8841",
  "sub_registry_office": "সাভার সাব-রেজিস্ট্রি অফিস",
  "registration_date": "2026-10-11",
  "seller": {
    "name": "আব্দুল করিম",
    "synthetic_nid": "DUMMY-NID-19802611",
    "khatian_reference": "KH-DH-2026-9041",
    "transferred_share": 0.2500,
    "transferred_area_decimal": 6.125
  },
  "buyer": {
    "name": "মোঃ শফিকুল ইসলাম",
    "synthetic_nid": "DUMMY-NID-19922688"
  },
  "plot_details": {
    "mouza": "বিরুলিয়া",
    "dag_number": "502",
    "deed_value_bdt": 1850000
  },
  "deed_hash": "9f83c6051888229f64fd617b2f0f8a29928288b8e05f6e80b2d6a59b5840b2f5",
  "qr_payload_url": "/api/verify/DEED-2026-SR-8841"
}
```

---

## 4. REST API Endpoint Blueprint

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/khatians` | List synthetic khatians with filters (survey, mouza, dag) |
| `GET` | `/api/khatians/{id}` | Get specific khatian details and ledger proof |
| `POST` | `/api/ocr/digitize` | Ingest scanned document, run OCR and return structured fields |
| `POST` | `/api/deeds/register` | Register deed at Sub-Registry, compute hash, auto-trigger e-Mutation |
| `POST` | `/api/verify/deed` | Cryptographic tamper check (detects modifications in deed payload) |
| `GET` | `/api/ledger/blocks` | Retrieve immutable audit hash chain |
| `GET` | `/api/mutation/cases` | List e-Mutation applications with workflow stage |
| `POST` | `/api/mutation/{case_id}/advance` | Advance e-Mutation workflow (Tahsildar ➔ Hearing ➔ Approval) |
| `GET` | `/api/mutation/track/{tracking_no}` | Public citizen tracking endpoint |
