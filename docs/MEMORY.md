# 🧠 PROJECT MEMORY & CONTINUOUS CONTEXT

**Project Name:** TerraTrust LandTech Ecosystem (টেরাট্রাস্ট ল্যান্ডটেক ইকোসিস্টেম)  
**Repository:** [GitLab Repository](https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem)  
**Last Updated:** October 2026  
**Primary Event:** LandTech Innovation Hackathon 2026 (ল্যান্ডটেক ইনোভেশন হ্যাকাথন ২০২৬)  
**Organized By:** Department of CSE & CSE-TECH, Daffodil International University (Supported by Department of Law, DIU)  

---

## 1. Project Background & Motivation
In Bangladesh, land disputes constitute an estimated 70%+ of all civil litigations in courts. The foundational causes stem from:
1. **Disconnected Government Offices:** Sub-Registry offices (under Ministry of Law - handles Deed registration) and AC Land offices (under Ministry of Land - handles Mutation/Namjari & Record of Rights) traditionally operate in departmental silos with zero real-time verification.
2. **Conflicting Survey Generations:** Discrepancies across historical survey records:
   - **CS** (Cadastral Survey - 1888-1940, British era)
   - **SA** (State Acquisition Survey - 1956-1963, Pakistan era)
   - **RS** (Revisional Survey - 1962-1985)
   - **BS / City Survey** (Bangladesh Survey - 1990s to present)
3. **Forged Deeds & Double Selling:** Physical paper deeds are easily altered or duplicated to sell the same plot multiple times to unsuspecting buyers.
4. **Lack of Cryptographic Verification:** Citizens and registry officers lack instantaneous tools to verify whether a physical or PDF deed has been tampered with.

**TerraTrust** is engineered to bridge these gaps into a cohesive, production-grade e-governance ecosystem for Bangladesh land administration.

---

## 2. Selected Hackathon Scope: Focused Trio (P1 + P2 + P4)
Guided by the hackathon core principle: *"A narrow project that works beats a broad one that demos"*, TerraTrust focuses deep on an integrated three-pillar pipeline:

```
[ P1: Record Digitization ]  ──▶  [ P2: Cryptographic Verification ]  ──▶  [ P4: Smart e-Mutation ]
Bangla OCR & Extraction           SHA-256 Hash Ledger & QR Code             Sub-Registry ➔ AC Land Pipeline
Historical Khatians (CS/SA/RS/BS) Tamper Detection Alert Engine             Automated Checks & Digital Khatian
```

- **P1 (Historical Record Digitization):** Converts scanned and handwritten/printed Bangla Khatians and deeds into structured JSON data.
- **P2 (Deed & Ownership Cryptographic Verification):** Issues tamper-proof SHA-256 digital signatures, verification QR codes, and immutable ledger verification with instant tamper alerts.
- **P4 (Smart e-Mutation & Registry Workflow):** Connects the deed registration at Sub-Registry directly to the Assistant Commissioner (Land) / AC Land office, automating ownership transfer checks and status tracking.

*(Future additions: P3 Fraud Detection and P5 Citizen Pre-Purchase Check will build directly on top of these three pillars).*

---

## 3. Core Tech Stack Decision
- **Backend:** Python 3.12 + FastAPI (Selected for native Bangla OCR/EasyOCR integration, cryptographic hashing algorithms, Pydantic data schemas, and high performance).
- **Frontend:** React 18 + Vite + Vanilla/Modern CSS Design System (Engineered with Bangladesh Government official portal aesthetics: Green & White theme, bilingual Bangla/English, responsive, highly accessible).
- **Storage & Ledger:** SQLite + JSON-based Cryptographic Audit Hash Chain (simulating tamper-proof distributed ledger).
- **Data Compliance:** 100% Synthetic / Dummy Bangladeshi land records conforming strictly to Hackathon Data & Privacy rules.

---

## 4. Key Artifacts & Reference Paths
- `temp/pdf/Invitation_to_Participate_in_LandTech_Innovation_Hackathon_2026.pdf` — Official Rulebook.
- `temp/pdf/mail.png` — Official hackathon announcement email & promotional poster.
- `docs/` — Permanent knowledge store:
  - `RULES.md` — Hackathon rules, dates, scoring constraints, security mandates.
  - `PRD.md` — Complete Product Requirement Document.
  - `ARCHITECTURE.md` — Technical system architecture, data models, APIs.
  - `DESIGN.md` — Government light green & white UI/UX design guidelines.
  - `TASKS.md` — Implementation roadmap and progress tracking.
  - `FUTURE_FEATURES.md` — Expansion plans for P3, P5, and nationwide deployment.
