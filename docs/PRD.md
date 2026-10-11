# 📄 PRODUCT REQUIREMENT DOCUMENT (PRD)

**Product Name:** TerraTrust LandTech Ecosystem (টেরাট্রাস্ট ল্যান্ডটেক ইকোসিস্টেম)  
**Target Domain:** Smart Land Governance, Verification, and e-Mutation in Bangladesh  
**Release Target:** LandTech Innovation Hackathon 2026 (Preliminary & Final Round)  

---

## 1. Executive Summary
TerraTrust is a next-generation Land Tech software ecosystem designed to eliminate paper-based forgery, accelerate land record digitization, and unify Sub-Registry deed transactions with Assistant Commissioner (Land) e-Mutation workflows.

The system targets three interdependent challenges:
1. **P1 — Historical Record Digitization:** Transforming scanned, legacy Bangla Khatians (CS, SA, RS, BS) into structured, queryable digital records.
2. **P2 — Deed & Ownership Verification:** Imbuing land deeds and khatians with cryptographic fingerprints (SHA-256), tamper-alert indicators, and verifiable QR codes.
3. **P4 — Smart e-Mutation & Registry Workflow:** Bridging the traditional divide between deed registration (Sub-Registry) and mutation (AC Land) with an automated, trackable digital pipeline.

---

## 2. User Personas & Use Cases

### Persona 1: General Citizen & Land Buyer (মোঃ রফিকুল ইসলাম - ক্রেতা)
- **Goal:** Wants to verify whether a seller's deed and khatian are genuine before purchasing land, and wants their post-purchase mutation done automatically without bureaucratic delays or bribes.
- **Pain Points:** Fear of buying disputed/forged land; multiple visits to AC Land and Sub-Registry offices; weeks of uncertainty.

### Persona 2: Sub-Registry Officer (সাব-রেজিস্ট্রার)
- **Goal:** Verify that the seller actually owns the stated share (হিস্যা) in the latest RS/BS Khatian before approving registration.
- **Pain Points:** Lack of real-time link with AC Land database; relying on easily forged physical stamp paper copies.

### Persona 3: Assistant Commissioner of Land / AC Land (সহকারী কমিশনার - ভূমি)
- **Goal:** Automatically receive verified deed data upon registration; review surveyor/tahsildar reports; approve or reject mutation with automated share deduction.
- **Pain Points:** Backlog of manual mutation petitions; difficulty checking historical chain of title across CS/SA/RS.

---

## 3. Functional Requirements

### 3.1 Module 1: Historical Record Digitizer & OCR Studio [P1]
- **FR-1.1 Document Ingestion:** Allow users to upload scanned images or PDFs of Khatians/Porchas (or pick from pre-curated synthetic templates: CS, SA, RS, BS).
- **FR-1.2 Bangla OCR Engine:** Process handwritten/printed Bangla text from documents and extract bounding-box annotations.
- **FR-1.3 Field Extraction & Structuring:** Automatically isolate key fields:
  - Survey Type (`CS`, `SA`, `RS`, `BS / City Survey`)
  - Location: District (জেলা), Upazila/Thana (উপজেলা), Mouza (মৌজা), J.L. No (জে.এল. নং)
  - Records: Khatian No (খতিয়ান নং), Dag No (দাগ নং)
  - Ownership: Owner Name (মালিকের নাম), Father/Husband Name, Ownership Share (অংশ/হিস্যা, e.g. `০.৫০০০` or `১৬ আনা`)
  - Land Classification: Land Type (জমির শ্রেণী - নাল, ভিটি, ধানী, বাড়ি) & Area (শতক / একর)
- **FR-1.4 Human-in-the-Loop Validation:** Provide a side-by-side view where an operator can inspect extracted fields against the original document scan, make edits, and save to the structured database.

### 3.2 Module 2: Cryptographic Verification & Tamper Detection [P2]
- **FR-2.1 Digital Fingerprint Generation:** Compute deterministic SHA-256 hashes of complete deed data payloads (including buyer, seller, plot coordinates, shares, registration date).
- **FR-2.2 Verifiable QR Code Generator:** Embed a tamper-resistant cryptographic verification payload into a standard QR code suitable for printing onto deed covers or khatian certificates.
- **FR-2.3 Live Tamper Detection Engine:** Interactive simulation where modifying even 1 character in the deed payload immediately breaks hash consensus and triggers an emphatic visual alert:
  - 🟢 **VALID / VERIFIED:** "দলিল ক্রিপ্টোগ্রাফিকভাবে সুরক্ষিত ও অপরিবর্তিত (Verified Authenticity)"
  - 🔴 **TAMPERED / FORGED:** "সতর্কবার্তা: অননুমোদিত পরিবর্তন বা জাল দলিল শনাক্ত হয়েছে! (Hash Mismatch Detected)"
- **FR-2.4 Immutable Audit Ledger:** Maintain a linear hash-chained audit log recording every creation, update, and transfer event.

### 3.3 Module 3: Smart e-Mutation & Registry Pipeline [P4]
- **FR-3.1 Automated Deed-to-Mutation Trigger:** Once a deed is registered at the Sub-Registry module, it automatically spawns an e-Mutation application into the AC Land workflow.
- **FR-3.2 Share & Title Cross-Check:** Check if the seller's registered share matches the remaining unencumbered share in the seller's active Khatian.
- **FR-3.3 4-Stage Workflow State Machine:**
  1. `SUBMITTED`: Deed completed at Sub-Registry; e-Mutation ticket generated.
  2. `TAHSILDAR_REVIEW`: Union Land Officer (তহশিলদার) field report & boundary inquiry.
  3. `HEARING_NOTICE`: Notice generated for interested parties / AC Land order.
  4. `APPROVED_MUTATED`: New digital Khatian generated for buyer, old Khatian updated/deducted, DCR fee receipt issued.
- **FR-3.4 Application Tracking:** Provide a public/citizen tracking interface where entering the Tracking Number displays real-time progress, stage timestamps, and printable digital DCR/Khatian.

---

## 4. Non-Functional Requirements
- **NFR-1 Security & Privacy Compliance:** Zero collection of real personally identifiable information (PII). All records use realistic synthetic Bangladeshi personas.
- **NFR-2 Performance:** OCR parsing & extraction under 3 seconds; cryptographic verification in under 200 milliseconds.
- **NFR-3 Accessibility & Localization:** Dual language support (Bangla primary, English secondary); high-contrast government color palette compliant with WCAG AA standards.
- **NFR-4 Responsiveness:** Fluid layouts functioning seamlessly on desktop monitors, tablets, and mobile devices.
