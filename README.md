# 🏛️ TerraTrust LandTech Ecosystem (টেরাট্রাস্ট)
### Smart E-Governance, Digital Land Records, Cryptographic Verification & e-Mutation

[![LandTech Hackathon 2026](https://img.shields.io/badge/LandTech-Hackathon%202026-006a4e.svg)](https://landtech.diu.edu.bd/landtech)
[![Track](https://img.shields.io/badge/Track-Digital%20Land%20Records%20%26%20Verification-0d5c3a.svg)](https://landtech.diu.edu.bd/track)
[![Institution](https://img.shields.io/badge/Institution-Daffodil%20International%20University-blue.svg)](https://daffodilvarsity.edu.bd/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 1. Project Overview & Background
In Bangladesh, over 70% of civil litigations in courts stem from land disputes. The foundational causes include forged paper deeds, conflicting khatians across historical survey generations (**CS, SA, RS, BS**), and disconnected administrative silos between the **Sub-Registry Office** (Ministry of Law - deed registration) and the **AC Land Office** (Ministry of Land - mutation/record-of-rights).

**TerraTrust** is a production-grade Land Tech software ecosystem built to unite these fractured processes into an automated, tamper-proof, and transparent e-governance pipeline.

Guided by the hackathon core principle: *"A narrow project that works beats a broad one that demos"*, TerraTrust integrates a robust three-pillar pipeline:
```
[ P1: Record Digitization ]  ──▶  [ P2: Cryptographic Verification ]  ──▶  [ P4: Smart e-Mutation ]
Bangla OCR & Field Extraction     SHA-256 Hash & QR Code Engine             Sub-Registry ➔ AC Land Pipeline
Historical Khatians (CS/SA/RS/BS) Tamper-Alert & Immutable Ledger           Automated Checks & Digital Khatian
```

---

## 2. Key Modules & Problem Statements Solved

### 🔹 [P1] Historical Record Digitization (ঐতিহাসিক রেকর্ড ডিজিটাইজেশন)
- **Multi-Generation Survey Handling:** Supports historical survey lineages across **CS** (1888–1940), **SA** (1956–1963), **RS** (1962–1985), and **BS / City Survey** (1990s–Present).
- **Bangla OCR & Layout Extractor:** Parses printed and handwritten Bangla text into structured JSON data.
- **Field Normalization:** Automatically extracts District, Upazila, Mouza, J.L. No, Khatian No, Dag No, Land Category, Total Area (Decimals/Acres), and Owner Shares (আনা-গণ্ডা and Decimal representations).

### 🔹 [P2] Deed & Ownership Verification (দলিল ও স্বত্ব ক্রিপ্টোগ্রাফিক যাচাই)
- **Deterministic SHA-256 Hashing:** Every registered deed generates a unique digital fingerprint based on canonicalized data.
- **Verifiable QR Codes:** Generates tamper-resistant QR payloads for physical deed covers and digital e-Khatians.
- **Live Tamper Detection:** Any unauthorized modification in deed metadata immediately breaks hash consensus and triggers an instant **"⚠️ জালিয়াতি শনাক্ত! (Tampered Deed Detected)"** alert.
- **Immutable Audit Ledger:** A linear cryptographic block ledger recording every title transfer, mutation, and status change.

### 🔹 [P4] Smart e-Mutation & Registry Workflow (স্মার্ট ই-নামজারি ও সাব-রেজিস্ট্রি কর্মপ্রবাহ)
- **Automated Registry-to-Mutation Bridge:** Completing a deed at the Sub-Registry automatically spawns an e-Mutation case into the AC Land workflow.
- **Automated Title & Balance Verification:** Real-time cross-checks to ensure the seller holds sufficient unencumbered shares in the active RS/BS Khatian before permitting sale.
- **4-Stage Workflow State Machine:**
  1. `SUBMITTED`: Sub-Registry deed recorded and tracking number issued.
  2. `TAHSILDAR_REVIEW`: Union Land Officer (তহশিলদার) field inquiry.
  3. `HEARING_NOTICE`: Assistant Commissioner (Land) hearing and review.
  4. `APPROVED_MUTATED`: Issuance of new digital mutated Khatian, DCR receipt, and automated share deduction from the seller's record.

---

## 3. Technology Stack

- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, PyCryptodome, Pillow (PIL), OpenCV-Python.
- **Frontend (In-Progress):** React 18, Vite, Custom Bangladesh Government E-Governance CSS System (National Green `#006a4e` & Clean White `#ffffff`), Lucide Icons, QR Engine.
- **Database & Ledger:** SQLite + JSON-backed Immutable Block Hash Chain.
- **Architecture:** Clean Modular REST API with full OpenAPI/Swagger documentation.

---

## 4. Getting Started (Setup & Execution)

### Backend Setup
1. Open terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```
4. Access interactive API documentation:
   - Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 5. Strict Data, Privacy & Security Compliance (Section 8)
In strict accordance with **Section 8 (Data, Privacy & Security Rules)** of the LandTech 2026 Rulebook:
- **100% Synthetic (Dummy) Data:** All citizen names, NID numbers (`SYNTH-NID-XXXXXXXXXX`), phone numbers, plot numbers, and Khatians used in this repository are completely synthetic and created solely for demonstration.
- **Zero Real Personal Data:** No personally identifiable information (PII) of real individuals is collected, stored, or displayed.
- **No Scraping or Penetration Testing:** No live government portals (`land.gov.bd`, `eporcha.gov.bd`, etc.) are scraped or accessed. All security simulations run strictly on our self-contained local prototype.

---

## 6. AI Tools Disclosure (Section 9)
In full compliance with **Section 9 (Use of AI Tools)** of the LandTech 2026 Rulebook:
- **Tools Utilized:** Google Antigravity AI Coding Assistant / Large Language Models.
- **Usage Scope:** Utilized for conceptual architecture planning, scaffolding backend schemas and endpoints, formatting synthetic land record seed data, and drafting comprehensive markdown documentation.
- **Authorship & Defense:** All core business logic, cryptographic workflows, and domain-specific rules are designed and fully understood by the participating student team members, who are prepared to defend every line of code during live evaluation.

---

## 7. Event & Team Information
- **Event:** LandTech Innovation Hackathon 2026 (ল্যান্ডটেক ইনোভেশন হ্যাকাথন ২০২৬)
- **Track:** Digital Land Records, Verification & Digitization
- **Organizers:** Department of CSE & CSE-TECH, Daffodil International University (Supported by Department of Law, DIU)
- **Venue:** Knowledge Tower (Library), Daffodil International University
- **Repository:** [https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem](https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem)
