# 📋 TerraTrust: Phased Implementation Task Tracker

**System:** TerraTrust — LandTech Ecosystem  
**Target Completion:** LandTech Innovation Hackathon 2026 (DIU)  
**Status Legend:**
- 🟢 `[DONE]` — Implemented, verified, and active
- 🟡 `[IN PROGRESS]` — Currently being built
- ⚪ `[TODO]` — Planned in upcoming phase

---

## Stage 1: Workspace Inspection & Architectural Alignment
- [x] 🟢 **Task 1.1:** Inspect workspace, git status, tools, and python/node runtime versions.
- [x] 🟢 **Task 1.2:** Review Hackathon PDF, announcement email, master prompt, and rough plan.
- [x] 🟢 **Task 1.3:** Author comprehensive documentation suite in `docs/` (`MEMORY.md`, `RULES.md`, `PRD.md`, `ARCHITECTURE.md`, `TECH_STACK.md`, `DESIGN.md`, `SYNTHETIC_DATA_SPEC.md`, `api.md`, `setup.md`, etc.).

---

## Stage 2: Foundation Setup & Health Check
- [ ] ⚪ **Task 2.1:** Create root project files (`.gitignore`, `.env.example`, `README.md`, `LICENSE`).
- [ ] ⚪ **Task 2.2:** Initialize Backend directory structure (`backend/app/...`, `backend/requirements.txt`).
- [ ] ⚪ **Task 2.3:** Implement `/api/v1/health` and `/api/v1/ocr/status` endpoints with honest dependency reporting.
- [ ] ⚪ **Task 2.4:** Initialize Frontend (`frontend/package.json`, Vite, TypeScript, Tailwind CSS configuration with Bangladesh civic-tech tokens).

---

## Stage 3: Core UI Framework & Navigation
- [ ] ⚪ **Task 3.1:** Build Civic-Tech Layout (Header with prototype disclaimer, Sidebar navigation, Footer).
- [ ] ⚪ **Task 3.2:** Implement Bilingual Localization engine (English & বাংলা) with authentic LandTech terms.
- [ ] ⚪ **Task 3.3:** Build Executive Civic-Tech Dashboard connected to live backend health & record counts.

---

## Stage 4: P1 — Historical Record Digitization Studio
- [ ] ⚪ **Task 4.1:** Build file ingestion API with size (<15MB), extension, and MIME validation (`/api/v1/documents`).
- [ ] ⚪ **Task 4.2:** Build OpenCV image preprocessing pipeline (grayscale, denoise, Otsu thresholding, deskew).
- [ ] ⚪ **Task 4.3:** Build Tesseract OCR service (Bengali `ben` + English `eng`) with honest fallback status.
- [ ] ⚪ **Task 4.4:** Implement candidate field extraction (Mouza, Khatian No, Dag No, Survey Type, Land Area).
- [ ] ⚪ **Task 4.5:** Build Frontend Digitization Studio with side-by-side document preview, editable candidate fields, and human confirmation workflow.

---

## Stage 5: P2 — Document & Record Verification Station
- [ ] ⚪ **Task 5.1:** Implement SHA-256 binary and payload hashing service (`/api/v1/verifications`).
- [ ] ⚪ **Task 5.2:** Build SVG/Canvas QR Code generation resolving to safe internal prototype records.
- [ ] ⚪ **Task 5.3:** Build multi-factor verification engine (File Hash match + Canonical metadata field comparison).
- [ ] ⚪ **Task 5.4:** Implement interactive Tamper Detection sandbox with visual alerts (Verified vs. Tampered).
- [ ] ⚪ **Task 5.5:** Maintain chronological verification audit log with timestamps and reviewer remarks.

---

## Stage 6: P4 — Simulated e-Mutation Workflow Pipeline
- [ ] ⚪ **Task 6.1:** Build 6-stage e-Mutation state machine (`DRAFT`, `SUBMITTED`, `IN_REVIEW`, `NEEDS_CORRECTION`, `APPROVED`, `REJECTED`).
- [ ] ⚪ **Task 6.2:** Implement mutation API routes (`/api/v1/mutations`, `/api/v1/mutations/{id}/status`).
- [ ] ⚪ **Task 6.3:** Build Citizen Application submission wizard with required document checklist.
- [ ] ⚪ **Task 6.4:** Build Officer Review workspace (Land Officer field inquiry notes, AC Land final approval).
- [ ] ⚪ **Task 6.5:** Build Public Tracking interface and printable digital certificate with prototype disclaimer watermark.

---

## Stage 7: Persistence Layer & Synthetic Seed Engine
- [ ] ⚪ **Task 7.1:** Build MongoDB connection manager (`backend/app/db/mongo.py`) supporting environment configuration.
- [ ] ⚪ **Task 7.2:** Implement rich synthetic seed dataset (12+ Khatians across CS/SA/RS/BS, 8+ deeds, 6+ mutations).
- [ ] ⚪ **Task 7.3:** Implement graceful fallback when MongoDB is unreachable to ensure zero runtime demo crashes.

---

## Stage 8: Quality Assurance, Automated Tests & CI/CD
- [ ] ⚪ **Task 8.1:** Write Pytest backend tests covering health, hashing, OCR fallback, and mutation state transitions.
- [ ] ⚪ **Task 8.2:** Write Vitest frontend tests covering translations, role transitions, and form validation.
- [ ] ⚪ **Task 8.3:** Create GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- [ ] ⚪ **Task 8.4:** Execute tests and verify clean build (`npm run build` and `pytest`).

---

## Stage 9: Final Documentation & Presentation Deliverables
- [ ] ⚪ **Task 9.1:** Draft Concept Note (PDF layout complying with LandTech 2026 4-page rule).
- [ ] ⚪ **Task 9.2:** Create 3-minute video presentation script and pitch deck outline.
- [ ] ⚪ **Task 9.3:** Produce concluding "TERRATRUST IMPLEMENTATION REPORT".
