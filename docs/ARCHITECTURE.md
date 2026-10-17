# 🏛️ TerraTrust: System Architecture & Design Specification

**System:** TerraTrust — LandTech Ecosystem  
**Target Event:** LandTech Innovation Hackathon 2026  
**Pattern:** Modular Service-Oriented Monolith (FastAPI + React SPA) with MongoDB Persistence  

---

## 1. High-Level System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend Layer (React 18 + Vite + Tailwind CSS)"]
        UI_Dash["Civic-Tech Dashboard"]
        UI_P1["P1 Digitization Studio"]
        UI_P2["P2 Verification Station"]
        UI_P4["P4 e-Mutation Workflow"]
        State["i18n & Shared State"]
    end

    subgraph API_Gateway ["Backend REST API (Python 3.12 + FastAPI)"]
        Health_Route["/api/v1/health"]
        Doc_Route["/api/v1/documents"]
        OCR_Route["/api/v1/ocr"]
        Verify_Route["/api/v1/verifications"]
        Mutation_Route["/api/v1/mutations"]
    end

    subgraph Processing_Engines ["Core Engines"]
        CV_Engine["OpenCV Image Preprocessor (Deskew, Denoise, Contrast)"]
        OCR_Engine["Tesseract OCR Pipeline (ben + eng)"]
        Crypto_Engine["SHA-256 Hasher & QR Generator"]
        State_Machine["6-Stage Mutation State Machine"]
    end

    subgraph Data_Layer ["Persistence Layer"]
        Mongo_DB[("MongoDB Database")]
        Demo_Fallback[("Local Seed Memory Fallback")]
        Upload_Store["Local Uploads Directory (Secure Storage)"]
    end

    Client -->|REST API over HTTP| API_Gateway
    API_Gateway --> Processing_Engines
    API_Gateway --> Data_Layer
    Processing_Engines --> Upload_Store
```

---

## 2. Component Breakdown

### 2.1 Frontend Architecture (`frontend/`)
The frontend is a single-page application built on Vite, React 18, and TypeScript with Tailwind CSS configured with custom Bangladesh civic-tech color tokens.

```
frontend/
├── public/
│   ├── favicon.ico
│   └── locales/             # Static translations (en.json, bn.json)
├── src/
│   ├── assets/              # SVG logos and icons
│   ├── components/
│   │   ├── common/          # Button, Badge, Modal, Alert, FormInput
│   │   ├── layout/          # Header, Sidebar, Footer, Breadcrumbs
│   │   └── ui/              # Table, Card, Tabs, Stepper
│   ├── features/
│   │   ├── dashboard/       # Metric cards, recent activity, system health
│   │   ├── digitization/    # File uploader, image preview, OCR field editor
│   │   ├── verification/    # Hash check, QR code inspector, audit log
│   │   └── mutation/        # Application wizard, officer review, tracker
│   ├── hooks/               # useLanguage, useApi, useToast
│   ├── services/            # Typed API client services
│   ├── types/               # TypeScript interfaces matching backend Pydantic models
│   ├── App.tsx              # Root router & layout wrapper
│   ├── index.css            # Tailwind directives and CSS variables
│   └── main.tsx             # Application bootstrap
├── package.json
├── tailwind.config.js       # Bangladesh civic-tech color palette
├── tsconfig.json
└── vite.config.ts
```

### 2.2 Backend Architecture (`backend/`)
The backend is structured into clear layers using FastAPI, Pydantic v2, and PyMongo:

```
backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── health.py        # System health and dependency checks
│   │       ├── documents.py     # Document upload and retrieval
│   │       ├── ocr.py           # OCR processing and field extraction
│   │       ├── records.py       # Sample land records CRUD
│   │       ├── verification.py  # Hash checking and record comparison
│   │       └── mutation.py      # e-Mutation application state machine
│   ├── core/
│   │   ├── config.py        # Environment variables and settings
│   │   ├── security.py      # File validation, MIME detection, hashing
│   │   └── errors.py        # Custom exception handlers
│   ├── db/
│   │   ├── mongo.py         # MongoDB connection & collection helpers
│   │   └── seed_data.py     # Deterministic synthetic seed data
│   ├── models/              # Pydantic data schemas (Request & Response)
│   │   ├── document.py
│   │   ├── record.py
│   │   ├── verification.py
│   │   └── mutation.py
│   ├── services/
│   │   ├── ocr_service.py       # OpenCV preprocessing + Tesseract OCR
│   │   ├── crypto_service.py    # SHA-256 calculation & QR generation
│   │   └── mutation_service.py  # Status machine transitions & validation
│   └── main.py              # FastAPI application factory & CORS configuration
├── data/                    # Storage for demo documents and seed files
├── tests/
│   ├── test_health.py
│   ├── test_crypto.py
│   ├── test_ocr.py
│   └── test_mutation.py
└── requirements.txt
```

### 2.3 Role-Based Access Control (RBAC) Architecture
The system integrates an authorization framework enforcing 5 distinct user roles via header/token claims (`X-User-Role`):

| Role Identifier | Role Name | Permissions & Endpoint Scope |
|---|---|---|
| `CITIZEN` | সাধারণ নাগরিক / জমির মালিক | • `POST /api/v1/ocr/upload` (Ingest & run OCR)<br>• `GET /api/v1/records/{id}` (View public land records)<br>• `POST /api/v1/verifications/verify` (Verify deed hash)<br>• `POST /api/v1/mutations/apply` (Submit e-Mutation application)<br>• `GET /api/v1/mutations/track/{id}` (Track status & print DCR) |
| `LAND_OFFICER` | মাঠ কর্মকর্তা / ভূমি কর্মকর্তা | • `GET /api/v1/mutations/inbox` (Review assigned applications)<br>• `POST /api/v1/mutations/{id}/field-report` (Submit inquiry report)<br>• `POST /api/v1/mutations/{id}/request-correction` (Flag missing data)<br>• `POST /api/v1/deeds/seal-hash` (Cryptographic deed sealing) |
| `APPROVING_OFFICER` | অনুমোদনকারী কর্মকর্তা / এসি ল্যান্ড | • `GET /api/v1/mutations/hearing-list` (Evaluate applications)<br>• `POST /api/v1/mutations/{id}/approve` (Approve mutation & seal new khatian)<br>• `POST /api/v1/mutations/{id}/reject` (Reject application with legal grounds)<br>• `POST /api/v1/mutations/{id}/issue-dcr` (Issue DCR receipt & seal) |
| `AUDITOR` | নিরাপত্তা ও কমপ্লায়েন্স অডিটর | • `GET /api/v1/ledger/blocks` (Inspect cryptographic hash stream)<br>• `GET /api/v1/ledger/verify-chain` (Validate mathematical block consensus)<br>• `GET /api/v1/ledger/tamper-alerts` (Monitor intrusion & mismatch events) |
| `SYSTEM_ADMIN` | সিস্টেম অ্যাডমিনিস্ট্রেটর | • `GET /api/v1/admin/users` (User & role assignment management)<br>• `POST /api/v1/admin/seed-database` (Deterministic demo data reset)<br>• `GET /api/v1/admin/system-health` (Resource metrics & OCR diagnostics) |

---

## 3. Data Flow Pipelines

### 3.1 P1 Digitization Pipeline
1. **Upload:** Citizen/Officer uploads document scan (`.pdf`, `.jpg`, `.png`).
2. **Validation:** Backend verifies file size (<15MB), extension, and MIME type.
3. **Preprocessing:** OpenCV loads image, performs grayscale conversion, bilateral filtering (noise removal), and Otsu thresholding.
4. **Extraction:**
   - If Tesseract is available with Bengali language data (`ben`), extracts text.
   - If Tesseract is unavailable, reports explicit `status: "OCR_UNAVAILABLE"` and returns pre-curated structured candidate fields with `confidence: 0.0` to prevent fabrication.
5. **Human Review:** Operator edits candidate fields in the UI and clicks "Confirm". The confirmed record is persisted into MongoDB `land_records`.

### 3.2 P2 Verification Pipeline
1. **Hash Generation:** SHA-256 digest is generated from document binary bytes and normalized JSON fields.
2. **Registry Lookup:** System searches MongoDB for registered reference records matching the computed hash or Record ID.
3. **Multi-Factor Evaluation:**
   - File Integrity: Does file hash match reference hash? (Yes ➔ `HASH_VERIFIED`; No ➔ `TAMPER_DETECTED`).
   - Field Consistency: Do extracted Mouza, Khatian, Dag numbers match the canonical ledger?
4. **Audit Trail Logging:** All verification attempts (passed/failed) are appended to the immutable `audit_logs` collection.

### 3.3 P4 e-Mutation Workflow Pipeline
1. **Application Submission:** User submits application linking a deed to a target khatian.
2. **State Machine Progression:**
   - `DRAFT` ➔ `SUBMITTED` ➔ `IN_REVIEW` (Land Officer inspection) ➔ `NEEDS_CORRECTION` / `APPROVED` (AC Land signature) ➔ `REJECTED`.
3. **Audit & Certificate:** On approval, an updated digital khatian view is generated with an official prototype disclaimer.

---

## 4. Extensibility for Future Modules (P3 & P5)
- **P3 (Fraud & Double Selling Detection):** Can query the `land_records` and `mutation_applications` collections to detect whether the same Mouza + Dag number is pledged in simultaneous pending applications.
- **P5 (Citizen Pre-Purchase Verification):** Can expose an open public endpoint querying deed history, pending litigation flags, and khas/acquisition tags from `land_records`.
