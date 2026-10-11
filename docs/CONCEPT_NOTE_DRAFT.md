# 📑 HACKATHON ROUND 1: CONCEPT NOTE (DRAFT)

**Event:** LandTech Innovation Hackathon 2026  
**Track:** Digital Land Records, Verification & Digitization  
**Project Name:** TerraTrust LandTech Ecosystem (টেরাট্রাস্ট)  
**Selected Problem Statements:** P1 (Record Digitization) + P2 (Deed Verification) + P4 (Smart e-Mutation)  
**Institution:** Daffodil International University (DIU)  

---

## 1. Selected Problem Statement & Bangladesh Context
In Bangladesh, over 70% of pending civil court cases are land disputes, locking millions of citizens in multi-decade legal battles. These disputes originate primarily from:
1. **Disconnected Administrative Silos:** Deed registration occurs at Sub-Registry Offices (Ministry of Law), while mutation (Namjari) occurs at Assistant Commissioner (Land) Offices (Ministry of Land) with zero live synchronization.
2. **Conflicting Historical Survey Generations:** Discrepancies between CS (1888-1940), SA (1956-1963), RS (1962-1985), and BS (1990s-present) records are frequently exploited using forged paper deeds.
3. **Double Selling & Altered Documents:** Fraudsters sell the same parcel of land to multiple buyers before any mutation record is reflected.

**TerraTrust** bridges this gap by creating an interconnected digital trust ecosystem where historical records are digitized via Bangla OCR, deeds are secured with cryptographic hashes, and registration instantly triggers automated e-Mutation workflows.

---

## 2. Proposed Solution Mechanism
Our solution operates as an integrated three-layer pipeline:
1. **Digitization Layer [P1]:** Scanned historical Khatians (CS/SA/RS/BS) are processed using a specialized Bangla OCR and layout parsing engine to extract structured parcels, shares, and ownership entities.
2. **Cryptographic Verification Layer [P2]:** Every registered deed and updated khatian generates a deterministic SHA-256 fingerprint anchored to a verifiable QR code and an immutable linear audit ledger. Tampering with any field immediately flags a cryptographic mismatch.
3. **Smart Workflow Layer [P4]:** Sub-Registry deed completion automatically transmits a cryptographically verified packet to the AC Land e-Mutation queue. The system cross-verifies seller ownership shares, runs survey checks, and advances through Tahsildar investigation, hearing notices, and final digital Khatian issuance with minimal manual bottleneck.

---

## 3. System Architecture & Tech Stack
- **Frontend Portal:** React 18 + Vite, custom Bangladesh E-Governance CSS design system (Light Green `#006a4e` & White), bilingual interface (Bangla/English), responsive across all devices.
- **Backend Services:** Python 3.12 + FastAPI (Asynchronous microservices, Pydantic v2 schemas, automated Swagger documentation).
- **OCR Engine:** PyTesseract / EasyOCR with OpenCV binarization and image contrast filtering.
- **Security & Integrity:** Standard SHA-256 canonical hashing, cryptographic block ledger, QR code encoding.
- **Database:** SQLite with SQLAlchemy ORM + seed synthetic dataset.
- **Compliance:** 100% synthetic, non-PII Bangladeshi land records conforming strictly to Rulebook Section 8.

---

## 4. Key Features & Demonstrable Value
- **Bangla OCR Studio:** Side-by-side original scan viewer and structured field extractor with confidence scoring.
- **Tamper-Detection Sandbox:** Live judge interactive demo proving how changing a single digit in deed records triggers an immediate "⛔ Forged Deed Detected" alert.
- **4-Stage e-Mutation Pipeline:** Automated status advancement from Sub-Registry submission to DCR fee collection and new digital khatian generation.
- **Public Citizen Tracking:** Simple tracking number lookup for transparent, real-time application visibility.
- **Print-Ready e-Khatian & DCR Receipts:** Authentic layout conforming to official Bangladesh Ministry of Land forms.

---

## 5. Plan for Nationwide Implementation
1. **Pilot Phase (Month 1–3):** Deploy in 2 pilot Upazilas (e.g., Savar, Dhaka & Kaliakair, Gazipur) linking 1 Sub-Registry office directly to 1 AC Land office.
2. **Integration Phase (Month 4–8):** Integrate with the national Land Service Gateway (`land.gov.bd`) and National NID Verification API.
3. **Scale Phase (Month 9–18):** Rollout across all 64 districts, 495 Upazilas, and 5,000+ Union Land Offices.

---

## 6. Team & Mentor Details
- **Team Name:** TerraTrust Team
- **Team Leader (Student 1):** DIU CSE Student
- **Team Member (Student 2):** DIU CSE Student
- **Faculty Mentor:** DIU Faculty (Assigned by DIU CSE Department)
- **Industry Mentor:** Industry Expert (Assigned by Organizers)
- **Code Repository:** `https://gitlab.com/Shariar-Ahamed/terratrust-landtech-ecosystem`
