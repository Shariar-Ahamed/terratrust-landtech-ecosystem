# 🧠 TerraTrust: Project Memory & Continuous Context

**Project Name:** TerraTrust — LandTech Ecosystem (টেরাট্রাস্ট ল্যান্ডটেক ইকোসিস্টেম)  
**Tagline:** *“Smarter Land • Safer Future”* (স্মার্ট ভূমি • নিরাপদ ভবিষ্যৎ)  
**Primary Event:** LandTech Innovation Hackathon 2026 (ল্যান্ডটেক ইনোভেশন হ্যাকাথন ২০২৬)  
**Organized By:** Department of CSE & CSE-TECH, Daffodil International University (Supported by Department of Law, DIU)  
**Workspace Root:** `E:\GitLab\terratrust-landtech-ecosystem`  
**Last Updated:** October 2026  

---

## 1. Project Background & Motivation
In Bangladesh, land disputes constitute an estimated **70%+ of all civil litigations** across district courts. The root causes stem from:
1. **Disconnected Government Offices:** Sub-Registry offices (under the Ministry of Law, handling Deed Registration) and AC Land offices (under the Ministry of Land, handling Mutation/Namjari & Record of Rights) operate in traditional administrative silos with zero real-time data synchronization.
2. **Conflicting Survey Generations:** Discrepancies and historical misalignments across survey eras:
   - **CS** (Cadastral Survey — 1888–1940, British era baseline)
   - **SA** (State Acquisition Survey — 1956–1963, East Pakistan era)
   - **RS** (Revisional Survey — 1962–1985)
   - **BS / City Survey** (Bangladesh Survey / Dhaka City Survey — 1990s to present)
3. **Forged Deeds & Double Selling:** Paper-based documents and physical stamp papers are vulnerable to counterfeiting, altered plot numbers/shares, and fraudulent transfers to multiple buyers.
4. **Lack of Instant Cryptographic Verification:** Citizens, registry officials, and AC Land officers lack immediate, transparent tools to verify whether a physical or scanned deed has been altered after registration.

**TerraTrust** is designed as a modern, trustworthy civic-technology software ecosystem that bridges these gaps.

---

## 2. Core Hackathon Scope & Strategy
Guided by the hackathon principle: *"A narrow project that works beats a broad one that demos"*, TerraTrust focuses deeply on an end-to-end integrated three-pillar pipeline under the official track **"Digital Land Records, Verification & Digitization"**:

```
┌─────────────────────────────────┐      ┌──────────────────────────────────┐      ┌─────────────────────────────────┐
│ P1: Record Digitization         │ ───▶ │ P2: Document Verification        │ ───▶ │ P4: Smart e-Mutation            │
│ • OpenCV Image Preprocessing    │      │ • SHA-256 File & Payload Hash    │      │ • Sub-Registry ➔ AC Land Link   │
│ • Tesseract Bangla/English OCR  │      │ • Tamper Detection & Alerts      │      │ • 6-Stage State Machine         │
│ • Structured Field Extraction   │      │ • Verifiable Internal QR Code    │      │ • Role-Based Review Workspace   │
│ • Human-in-the-Loop Review      │      │ • Audit Trail & Comparison       │      │ • Printable Digital Certificate │
└─────────────────────────────────┘      └──────────────────────────────────┘      └─────────────────────────────────┘
```

- **P1 — Historical Land Record Digitization:** Uploads scanned/photographed Khatians and Deeds, cleans them via OpenCV, extracts text using Tesseract OCR (`ben` + `eng`), extracts structured candidate fields (Record ID, Mouza, Khatian No, Dag No, Land Area, Unit), and provides side-by-side human review and correction.
- **P2 — Document & Record Verification:** Computes deterministic SHA-256 document and payload hashes, provides QR codes for internal prototype lookup, compares extracted data against synthetic reference records, and displays clear visual indicators for file integrity vs. data consistency. *(Strict policy: Never claims to establish legal ownership).*
- **P4 — Simulated e-Mutation Workflow:** Simulates the complete lifecycle of a land mutation application (`Draft` ➔ `Submitted` ➔ `In Review` ➔ `Needs Correction` ➔ `Approved` / `Rejected`), maintaining transparent reviewer logs, timeline history, and downloadable summary sheets.

*(Extensibility: Future modules P3 Fraud Detection and P5 Citizen Pre-Purchase Check can easily attach without refactoring existing services).*

---

## 3. Technology Stack & Core Decisions

| Layer | Selected Technology | Architectural Rationale |
|---|---|---|
| **Frontend** | React 18 + TypeScript + Vite | Ultra-fast build times, strict typing, responsive SPA architecture. |
| **Styling** | Tailwind CSS (Bangladesh Civic-Tech Theme) | Fast loading, zero runtime CSS overhead, precise custom color palette (`#176B45`, `#F6F9F6`, `#DCE6DE`). |
| **Icons & UI** | Lucide React | Clean, minimalist, professional icons without decorative or generic AI clutter. |
| **Backend** | Python 3.12 + FastAPI + Pydantic v2 | High asynchronous throughput, native Python CV/OCR support, automated OpenAPI docs. |
| **Database** | MongoDB with PyMongo (Local / Atlas) | Flexible document storage for documents, OCR payloads, land records, and mutation state records. |
| **Image & OCR** | OpenCV + Tesseract OCR (`ben`, `eng`) | Standard computer vision pipeline; honest fallback if Tesseract binaries are absent. |
| **Data Compliance**| 100% Synthetic Dummy Records | Full adherence to LandTech 2026 Rulebook Section 8 (Zero PII, no scraping). |

---

## 4. Key Rules & Behavioral Boundaries
1. **Zero Real Citizen Data:** Under no circumstance shall real NIDs, phone numbers, personal names, or actual parcels be recorded or displayed.
2. **Honesty Over Fabrication:** If OCR dependencies or MongoDB connections are absent, the system explicitly reports their status and displays clear setup guides. Fake success scores or simulated random numbers are strictly forbidden.
3. **No Legal Ownership Claims:** File hashes and internal QR checks confirm data integrity against known reference files only—not legal ownership.
4. **Git Policy:** No git commits or git pushes without explicit user confirmation.

---

## 5. Repository Roadmap Reference
- `docs/RULES.md` — Complete hackathon rules, deadlines, team requirements.
- `docs/PRD.md` — Product Requirements Document.
- `docs/ARCHITECTURE.md` — Full system architecture and component designs.
- `docs/TECH_STACK.md` — Detailed tooling and package matrix.
- `docs/DESIGN.md` — Government-inspired UI/UX color system and typography.
- `docs/SYNTHETIC_DATA_SPEC.md` — Fictitious survey and persona data specifications.
- `docs/api.md` & `docs/API_SPEC.md` — Versioned REST API documentation.
- `docs/setup.md` — Local installation and running instructions.
- `docs/TASKS.md` — Phased execution task tracker.
