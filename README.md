<div align="center">

# 🏛️ TerraTrust: LandTech Innovation Ecosystem
### স্মার্ট ভূমি ব্যবস্থাপনা ও ক্রিপ্টোগ্রাফিক সুরক্ষা প্ল্যাটফর্ম
**Intelligent Land Governance, AI-Powered Digitization & Trustless Verification**

[![Vercel Deployment](https://img.shields.io/badge/Frontend-Vercel%20Live-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://terratrust-gov-bd.vercel.app)
[![Render Backend](https://img.shields.io/badge/Backend-Render%20Cloud-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://terratrust-backend-xg63.onrender.com/docs)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20Cloud-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Google Gemini AI](https://img.shields.io/badge/Google%20Gemini-Vision%20OCR-8E75C2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Tesseract OCR](https://img.shields.io/badge/Tesseract-Bengali%20OCR-5C6BC0?style=for-the-badge)](https://github.com/tesseract-ocr/tesseract)

<p align="center">
  <a href="https://wakatime.com/badge/user/c7433bc5-6f12-4c97-baea-430790fa608c/project/e60d2091-c2dd-4324-832b-5cb527a3b5f7">
    <img src="https://wakatime.com/badge/user/c7433bc5-6f12-4c97-baea-430790fa608c/project/e60d2091-c2dd-4324-832b-5cb527a3b5f7.svg" alt="Wakatime Coding Activity" />
  </a>
</p>

---

**Developed for DIU LandTech Innovation Hackathon 2026**  
Addressing National Land Administration Challenges: **Problem Statements P1, P2, and P4**

[🌐 Live Production Portal](https://terratrust-gov-bd.vercel.app) • [📖 API Swagger Docs](https://terratrust-backend-xg63.onrender.com/docs) • [📁 GitLab Repository](https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem) • [⏱️ WakaTime Project Track](https://wakatime.com/badge/user/c7433bc5-6f12-4c97-baea-430790fa608c/project/e60d2091-c2dd-4324-832b-5cb527a3b5f7)

</div>

---

## 📌 Executive Summary

**TerraTrust** is an enterprise-grade civic technology ecosystem developed to transform Bangladesh's land governance into a transparent, paperless, and tamper-proof infrastructure. Built in strict alignment with the operational standards of the **Ministry of Land (গণপ্রজাতন্ত্রী বাংলাদেশ সরকার - ভূমি মন্ত্রণালয়)**, TerraTrust integrates:

1. **AI & Computer Vision (P1):** Automated historical survey khatian digitization (CS, SA, RS, BS) using dual-engine OCR (Tesseract + 28-key rotated Google Gemini Vision AI) with Human-in-the-Loop review.
2. **Zero-Trust Cryptography (P2):** SHA-256 immutable document fingerprinting, verifiable QR code generation, and an interactive real-time tamper-detection sandbox.
3. **Smart e-Mutation State Machine (P4):** An end-to-end 6-stage lifecycle connecting Citizens, Union Tahsildars, and AC (Land) Magistrates, culminating in automated DCR (Duplicate Carbon Receipt) certificate issuance.
4. **Immutable Audit Ledger:** Blockchain-inspired sequential hash-chaining preserving non-repudiation and transparency across all administrative transactions.

---

## 🎯 Alignment with Hackathon Problem Statements

| Problem Statement | Hackathon Challenge | TerraTrust Solution Implementation |
| :--- | :--- | :--- |
| **📜 P1: Historical Record Digitization** | Complex handwritten/aged Bangla survey records (CS, SA, RS, BS) causing manual data entry delays and transcription errors. | **Dual-Engine OCR Pipeline:** OpenCV image preprocessing, Tesseract Bangla OCR, and Google Gemini Vision AI with multi-key fallback rotation (28 active keys). Includes human-in-the-loop field correction and single-click persistence to MongoDB. |
| **🛡️ P2: Deed & Ownership Verification** | Proliferation of forged physical deeds, counterfeit seals, duplicate sales, and lack of real-time validation. | **Cryptographic Hash Ledger & Verifiable QR:** Every registered deed generates a SHA-256 fingerprint. Citizens and officers can scan QR codes or inspect payloads; an interactive sandbox simulates field tampering and immediately alerts mismatch. |
| **🔄 P4: Smart e-Mutation & Registry Workflow** | Opaque mutation lifecycles, fragmented communication between Union Land Offices and AC Land benches, and paper-based DCR delays. | **6-Stage Automated State Machine:** Strict Role-Based Access Control (RBAC) connecting Citizen submission, Tahsildar field inquiry reporting, and AC Land judicial orders with instant digital DCR certificate creation. |

---

## 👥 Real-World Role Architecture (RBAC)

TerraTrust implements strict enterprise security with dedicated role-based portals reflecting the statutory hierarchy of Bangladesh Land Administration:

```mermaid
graph TD
    C[1. Citizen Portal - File Mutation and Verify Deeds] -->|Online Submission| T[2. Tahsildar Desk - Field Inquiry and Digitization]
    T -->|Forward Verified Report| A[3. AC Land Bench - Judicial Review and DCR Approval]
    A -->|Cryptographic State Seal| L[(Immutable State Ledger - SHA-256 Chained Blocks)]
    Au[4. Auditor Console - Tamper Detection and Ledger Audit] -->|Read-Only Verification| L
    Ad[5. System Admin - Infrastructure and Governance] -->|Platform Oversight| C
```

### Role Responsibilities & Operational Scope
- **1. Citizen (নাগরিক):** Submit e-Mutation applications, track real-time status across benches, verify registered deeds using QR/SHA-256 hash, and download approved DCR certificates.
- **2. Tahsildar (তহশিলদার):** Digitize historical survey records (P1) with Dual OCR, conduct on-ground plot boundary inquiries, record possession notes, and forward reports to AC Land.
- **3. AC Land (সহকারী কমিশনার - ভূমি):** Review Tahsildar inquiry dockets, conduct judicial hearings, issue final approval/rejection orders, and release digitally sealed DCR certificates.
- **4. Auditor (নিরীক্ষক):** Monitor blockchain-inspired cryptographic hash chains, detect unauthorized modifications, and verify tamper-free consensus across all records.
- **5. System Admin (অ্যাডমিন):** Manage API health, oversee 28-key Gemini rotation pool, monitor database connectivity, and enforce platform RBAC policies.

### 1-Click Interactive Persona Switcher (For Evaluation)
For live demonstrations and hackathon judges, the UI includes a **Dynamic Persona Switcher** in the top navigation bar. With a single click, judges can switch roles to experience:
- **Citizen Mode:** Clean, isolated view showing only personal land holdings, active applications, and deed verification tools (all administrative back-office routes are protected with `RoleGuard`).
- **Tahsildar Mode:** Active field inquiry desk, OCR digitization workbench, and report forwarding.
- **AC Land Mode:** Judicial docket, hearing management, approval actions, and DCR release.
- **Auditor Mode:** Cryptographic ledger inspector and live tamper simulation sandbox.
- **System Admin Mode:** Full infrastructure health, database connection monitoring, and system metrics.

---

## 🔄 Smart e-Mutation Lifecycle (Module P4)

The e-Mutation engine operates as a strictly verified finite state machine:

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Application submitted with Deed and NID
    SUBMITTED --> IN_REVIEW: Tahsildar initiates field inquiry
    IN_REVIEW --> NEEDS_CORRECTION: Discrepancy detected in boundary or deed
    NEEDS_CORRECTION --> IN_REVIEW: Citizen submits updated correction
    IN_REVIEW --> APPROVED: AC Land approves case
    IN_REVIEW --> REJECTED: AC Land rejects application
    APPROVED --> DCR_ISSUED: Treasury fee verified and DCR generated
    DCR_ISSUED --> [*]
```

1. **Submission:** Citizen enters registered deed number, target khatian, mouza, dag, and transferred land volume.
2. **Inquiry:** Union Land Assistant Officer (Tahsildar) conducts field inspection, records on-ground possession notes, and forwards case to the Upazila bench.
3. **Judicial Hearing & Order:** AC Land magistrate reviews the inquiry report and records official judicial verdict.
4. **DCR & Khatian Generation:** Upon approval, a new Jamabhag Khatian is created, and an authentic digital DCR certificate with QR code and magistrate seal is generated for instant printing.

---

## 🧠 AI & Computer Vision Digitization Pipeline (Module P1)

```
[Scanned Bangla Khatian (JPG/PNG/PDF)]
                  │
                  ▼
   [OpenCV Preprocessing Engine]
   • Grayscale & Noise Reduction (Gaussian Blur)
   • Adaptive Thresholding (Otsu Binarization)
   • Deskewing & Contrast Normalization
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
 [Tesseract Bangla OCR]   [Google Gemini Vision AI]
 • Bengali Traineddata    • 28-Key Intelligent Rotator
 • Bounding Box Mapping   • Multi-Model Cascade Fallback
        │                   │
        └─────────┬─────────┘
                  ▼
     [OCR Field Normalizer & Parser]
     • Bengali Numeral Normalization (১,২,৩ ➔ 1,2,3)
     • Schema Extraction: District, Upazila, Mouza, JL, Khatian, Dag, Area
     • Confidence Scoring & Anomaly Flagging
                  │
                  ▼
     [Human-in-the-Loop Review Screen]
     • Side-by-side Image & Extracted Form
     • Real-time Validation & User Correction
                  │
                  ▼
     [MongoDB Atlas Persistence & Cryptographic Hash]
```

### 28-Key Intelligent Gemini API Key Rotation
To guarantee 100% uptime and prevent Google AI Studio HTTP 429 quota exhaustion during high-concurrency evaluation:
- The backend maintains an active pool of **28 rotated Gemini API keys**.
- An automatic round-robin with exponential backoff transparently switches to the next healthy key if a rate limit or quota breach occurs.
- Fallback model cascading: `gemini-3.5-flash-lite` ➔ `gemini-flash-lite-latest` ➔ `gemini-3.5-flash` ➔ `gemini-3.8-flash`.

---

## 🔐 Zero-Trust Deed Verification & Tamper Sandbox (Module P2)

- **Cryptographic Fingerprint:** Every land deed and khatian generates a canonical SHA-256 hash snapshot:
  $$\text{Hash} = \text{SHA-256}(\text{DeedNumber} \parallel \text{OwnerNID} \parallel \text{Mouza} \parallel \text{Dag} \parallel \text{Area} \parallel \text{Timestamp})$$
- **Verifiable QR Codes:** Printed on official DCRs and deeds, containing tamper-evident verification URLs.
- **Interactive Tamper Sandbox:** Users and auditors can edit deed parameters on-the-fly (e.g., changing land volume from 12.00 to 120.00 Decimals). The system dynamically recalculates the digest, compares it with the immutable state ledger, and displays an instant **TAMPER DETECTED / HASH MISMATCH** security warning.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, TailwindCSS, Lucide Icons, Canvas Confetti |
| **Backend API** | Python 3.10+, FastAPI, Pydantic v2, PyJWT, Uvicorn (ASGI) |
| **Computer Vision & AI** | OpenCV (Python), Tesseract OCR (Bengali + English), Google Gemini Vision SDK |
| **Database & Cache** | MongoDB Atlas (Cloud Cluster) with high-availability in-memory test fallback |
| **Security & Auth** | SHA-256 Merkle Chaining, HS256 JWT, RBAC Guards, Helmet HTTP headers |
| **DevOps & Cloud** | Vercel (Frontend CI/CD), Render (Backend Cloud Container), Git / GitLab |

---

## 📂 Project Structure

```
terratrust-landtech-ecosystem/
├── backend/                        # FastAPI Application Core
│   ├── app/
│   │   ├── core/                   # Configuration, security & JWT
│   │   ├── db/                     # MongoDB Atlas connector & seed data
│   │   ├── models/                 # Pydantic validation schemas
│   │   ├── routers/                # REST API route controllers
│   │   │   ├── auth.py             # User authentication & role tokens
│   │   │   ├── records.py          # Land records & Khatians (P1)
│   │   │   ├── ocr.py              # Tesseract & Gemini AI OCR endpoints
│   │   │   ├── mutations.py        # 6-Stage e-Mutation workflow (P4)
│   │   │   ├── verify.py           # Cryptographic hash verification (P2)
│   │   │   └── health.py           # Database & system telemetry
│   │   └── services/               # Gemini AI rotation & OCR services
│   ├── tests/                      # Pytest backend test suite
│   ├── requirements.txt            # Python dependencies
│   └── bin/                        # Platform binaries (Tesseract)
├── frontend/                       # Vite + React 19 Frontend
│   ├── src/
│   │   ├── components/             # Reusable UI primitives, Navbar, Sidebar
│   │   ├── features/               # Domain feature modules
│   │   │   ├── auth/               # AuthContext & role protection
│   │   │   ├── dashboard/          # Tailored role dashboards & metrics
│   │   │   ├── digitization/       # P1: OCR scan & review workbench
│   │   │   ├── verification/       # P2: Deed verify & tamper sandbox
│   │   │   ├── mutation/           # P4: 6-stage e-Mutation & DCR print
│   │   │   ├── ledger/             # Cryptographic audit ledger
│   │   │   └── profile/            # Citizen verified identity & holdings
│   │   ├── services/               # REST API client & error handling
│   │   ├── data/                   # Initial clean state & schema definitions
│   │   └── i18n/                   # Bilingual localization (Bangla & English)
│   ├── tests/                      # Frontend unit tests (17 passing)
│   ├── package.json
│   └── vite.config.ts
├── sample-data/                    # Sample deed images & benchmark records
├── docs/                           # Architectural specs & testing guides
├── .env.example                    # Environment template
└── README.md                       # Comprehensive documentation
```

---

## 🚀 Local Installation & Setup

### Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **Python:** v3.10 or higher
- **Git** installed
- *(Optional)* **Tesseract OCR** with `ben.traineddata` for local offline OCR

### 1. Clone the Repository
```bash
git clone https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem.git
cd terratrust-landtech-ecosystem
```

### 2. Configure Environment Variables
Copy the example environment file and configure your credentials:
```bash
cp .env.example .env
```
*(Open `.env` and verify your MongoDB URI and Gemini API Key).*

### 3. Backend Setup (FastAPI)
```bash
cd backend
python -m venv .venv

# On Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies:
pip install -r requirements.txt

# Start FastAPI development server:
uvicorn app.main:app --reload --port 8000
```
*API Swagger Documentation will be live at: [http://localhost:8000/docs](http://localhost:8000/docs)*

### 4. Frontend Setup (React + Vite)
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*Frontend application will be accessible at: [http://localhost:5173](http://localhost:5173)*

---

## 🧪 Testing & Verification

### Frontend Test Suite
The frontend includes 17 automated unit tests validating OCR field normalization, Bengali numeral conversion, RBAC permission guards, and payload validation:
```bash
cd frontend
npm test -- --run
```
```text
✔ normalizeBanglaDigits converts Bengali numerals to English digits
✔ sanitizeFieldValue preserves valid 0 and decimal values
✔ mapOcrFieldsToForm correctly maps real backend extracted_fields schema
✔ canPersistRecord requires USER_CONFIRMED local review status
✔ canPersistRecord enforces RBAC role restrictions
✔ validateCandidateFields detects missing critical fields
✔ canConfirmReview requires checklist verification and user acknowledgment
ℹ tests 17 | pass 17 | fail 0
```

### Production Build Validation
```bash
cd frontend
npm run build
```
*(Compiles cleanly with 0 TypeScript or linting errors).*

---

## 🌐 Live Deployments & Endpoints

| Resource | Service Provider | URL | Status |
| :--- | :--- | :--- | :--- |
| **Frontend Portal** | Vercel Edge Network | [terratrust-gov-bd.vercel.app](https://terratrust-gov-bd.vercel.app) | 🟢 Active |
| **Backend API Gateway** | Render Cloud Container | [terratrust-backend-xg63.onrender.com](https://terratrust-backend-xg63.onrender.com) | 🟢 Active |
| **Interactive API Docs** | Swagger UI | [terratrust-backend-xg63.onrender.com/docs](https://terratrust-backend-xg63.onrender.com/docs) | 🟢 Active |
| **Cloud Database** | MongoDB Atlas Cluster | Replica Set Cloud Database | 🟢 Connected |

---

## 📜 Key API Endpoints Specification

| Method | Endpoint | Description | Role Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/ocr/process` | Tesseract Bangla OCR extraction on image | Officer, Admin |
| `POST` | `/api/v1/ocr/gemini-extract` | Multi-key rotated Gemini Vision AI digitization | Officer, Admin |
| `GET` | `/api/v1/records` | Query digitized survey records (Khatians) | All Roles |
| `POST` | `/api/v1/records` | Persist human-reviewed Khatian to database | Officer, Admin |
| `GET` | `/api/v1/mutations` | List role-scoped mutation applications | All Roles |
| `POST` | `/api/v1/mutations` | Submit fresh e-Mutation application | Citizen, Admin |
| `PUT` | `/api/v1/mutations/{id}/state` | Advance 6-stage lifecycle (Review/Approve) | Tahsildar, AC Land |
| `GET` | `/api/v1/verify/deed/{id}` | Validate cryptographic deed hash & history | All Roles |
| `GET` | `/api/v1/health` | Comprehensive infrastructure & DB telemetry | Public |

---

## 🔒 Security & Data Integrity Highlights

- **Bilingual Unicode Integrity:** Preserves complex conjunct Bengali orthography (যুক্তবর্ণ) without encoding corruption during OCR and database transactions.
- **Zero Data Loss Guarantee:** Strict validation prevents overwriting existing khatian records without user confirmation.
- **Audit Non-Repudiation:** Every state transition in the e-Mutation workflow records the actor's system ID, IP, cryptographic hash snapshot, and timestamp.
- **Client-Side Role Guards:** Protected frontend routes prevent unauthorized access to judicial and digitization benches.

---

## 👨‍💻 Team & Hackathon Submission

**Developed with dedication for the DIU LandTech Innovation Hackathon 2026.**  
Special thanks to the mentors, organizers, and the Ministry of Land for inspiring digital innovation in public service.

<div align="center">
  <sub>TerraTrust — Securing the Foundation of Land Ownership through Innovation.</sub>
</div>