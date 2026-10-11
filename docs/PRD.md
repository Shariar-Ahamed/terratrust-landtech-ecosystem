# 📄 TerraTrust: Product Requirement Document (PRD)

**Product Name:** TerraTrust — LandTech Ecosystem (টেরাট্রাস্ট ল্যান্ডটেক ইকোসিস্টেম)  
**Tagline:** *Smarter Land • Safer Future* (স্মার্ট ভূমি • নিরাপদ ভবিষ্যৎ)  
**Target Domain:** Civic Technology & Smart Land Administration in Bangladesh  
**Release Target:** LandTech Innovation Hackathon 2026  

---

## 1. Executive Summary
TerraTrust is a modular civic-technology web application engineered to address foundational vulnerabilities in Bangladeshi land records management: paper forgery, unverified historical records, disparate registries, and disconnected mutation procedures.

By bridging document digitization (P1), cryptographic verification (P2), and simulated e-mutation (P4), TerraTrust delivers a verifiable, end-to-end prototype designed to inspire nationwide e-governance modernization.

---

## 2. Target Personas & User Journeys

### Persona A: Citizen / Land Buyer (নাগরিক / ক্রেতা)
- **Profile:** Wants to purchase a parcel of land in Savar, Dhaka.
- **Pain Points:** Fear of altered deeds, conflicting khatian numbers, double-selling, and lengthy manual visits to AC Land and Sub-Registry offices.
- **Need:** Ability to view transparent document hashes, examine extracted khatian details, and submit/track an e-mutation application with instant status updates.

### Persona B: Sub-Registry Officer (সাব-রেজিস্ট্রি কর্মকর্তা)
- **Profile:** Manages deed registration under the Ministry of Law.
- **Pain Points:** Lacks automated tools to verify physical khatian copies against digitized records before registering transfer deeds.
- **Need:** Document scanning, OCR parsing, SHA-256 hash comparison, and automatic handoff of deed data to the AC Land office.

### Persona C: Assistant Commissioner of Land / AC Land (সহকারী কমিশনার - ভূমি)
- **Profile:** Evaluates mutation (নামজারি) applications under the Ministry of Land.
- **Pain Points:** Overwhelming backlog of manual mutation petitions, delayed field reports from Union Land Officers (তহশিলদার), and no automated chain-of-title checks.
- **Need:** An integrated review workspace where applicant deed records, digitized khatians, and surveyor notes are reviewed with auditable status approvals.

---

## 3. Functional Requirements

### 3.1 Module A: Central Civic-Tech Dashboard
- **FR-D.1:** Real-time summary metrics calculated directly from persisted demo database records:
  - Total Digitized Records (ডিজিটাইজড রেকর্ড)
  - Documents Verified & Integrity Status (যাচাইকৃত নথি)
  - Active e-Mutation Applications (চলমান নামজারি আবেদন)
  - Pending Review Tasks (পর্যালোচনাধীন কাজ)
- **FR-D.2:** Clear visual banner marking the platform as an experimental civic-tech prototype using synthetic demo data.
- **FR-D.3:** Direct navigation to Digitization, Verification, and Mutation modules.

### 3.2 Module B: Historical Land Record Digitization [P1]
- **FR-P1.1 Ingestion:** File upload supporting `.pdf`, `.jpg`, `.jpeg`, and `.png` formats with a 15 MB file size limit and MIME-type validation.
- **FR-P1.2 Computer Vision Preprocessing:** Grayscale conversion, Otsu thresholding, noise reduction, and deskewing via OpenCV.
- **FR-P1.3 OCR Engine:** Tesseract OCR pipeline processing Bengali (`ben`) and English (`eng`) scripts with explicit fallback when system binaries are not present.
- **FR-P1.4 Field Structuring:** Automatic extraction of candidate fields:
  - Record ID (রেকর্ড আইডি)
  - Mouza & J.L. No (মৌজা ও জে.এল. নং)
  - Khatian Number (খতিয়ান নং)
  - Dag / Plot Number (দাগ নং)
  - Survey Type (`CS`, `SA`, `RS`, `BS / City Survey`)
  - Land Area & Measurement Unit (জমির পরিমাণ ও একক - শতক/একর)
- **FR-P1.5 Human-in-the-Loop Review:** Side-by-side view presenting the uploaded document scan and editable candidate fields. The user can correct OCR extraction inaccuracies and submit as `Reviewed & Confirmed`.
- **FR-P1.6 Distinction of Data State:** Unprocessed OCR text is distinctly separated from user-confirmed digital records.

### 3.3 Module C: Document & Record Verification [P2]
- **FR-P2.1 Document Hashing:** Deterministic SHA-256 calculation on uploaded files and document payloads.
- **FR-P2.2 Reference Integrity Check:** Compares the computed SHA-256 hash against pre-registered synthetic reference records.
- **FR-P2.3 Prototype QR Code:** Generates safe, internal SVG/Canvas QR codes linking to prototype verification summaries (never pointing to external live systems).
- **FR-P2.4 Sample Consistency Check:** Compares extracted metadata (Mouza, Dag, Khatian, Owner) against canonical reference records, highlighting field mismatches.
- **FR-P2.5 Honest Outcome Reporting:** Displays distinct results:
  - `FILE_INTEGRITY_MATCH` / `FILE_TAMPERED`
  - `SAMPLE_RECORD_CONSISTENT` / `FIELD_MISMATCH`
  - Explicit disclaimer: *"Hash matching validates file integrity against known digital copies; it does not confer legal ownership."*
- **FR-P2.6 Audit Trail:** Chronological immutable log of verification timestamps, inspector roles, and remarks.

### 3.4 Module D: Simulated e-Mutation Workflow [P4]
- **FR-P4.1 Application Creation:** Citizens/officers can create synthetic mutation applications with applicant name, deed number, khatian reference, transfer area, and required document checklist.
- **FR-P4.2 6-Stage State Machine:**
  1. `DRAFT` (খসড়া)
  2. `SUBMITTED` (দাখিলকৃত)
  3. `IN_REVIEW` (তদন্তাধীন / পর্যালোচনায়)
  4. `NEEDS_CORRECTION` (সংশোধন প্রয়োজন)
  5. `APPROVED` (অনুমোদিত)
  6. `REJECTED` (বাতিলকৃত)
- **FR-P4.3 Role-Based Actions:** Simulated Officer roles (Citizen, Tahsildar, AC Land Officer) with role-guarded state transitions.
- **FR-P4.4 Application Tracking:** Public tracking screen where entering an Application ID reveals current stage, reviewer timeline, and audit logs.
- **FR-P4.5 Digital Certificate / DCR:** Printable summary certificate with a prominent watermark: `DEMO PROTOTYPE ONLY • NOT A LEGAL DOCUMENT`.

---

## 4. Non-Functional Requirements (NFR)
- **NFR-1 Privacy & Compliance:** 100% compliant with LandTech 2026 Section 8 rules (Zero PII, no scraping).
- **NFR-2 Performance:** Initial page load under 1.5 seconds; API health and verification endpoints response under 200ms; OCR processing under 5s.
- **NFR-3 Accessibility & Design:** High-contrast government color palette (WCAG AA), accessible form labels, keyboard navigation, and responsive layouts across mobile (360px+), tablet, and desktop viewports.
- **NFR-4 Localization:** Complete bilingual support (English and বাংলা Unicode) with standard Bangladeshi LandTech vocabulary.
- **NFR-5 Extensibility:** Modular folder structure allowing future modules (P3, P5) without re-architecting existing features.
