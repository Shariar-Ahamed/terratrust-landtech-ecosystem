# 🛠️ TECHNOLOGY STACK & DEPENDENCIES

**Project:** TerraTrust LandTech Ecosystem  
**Target:** LandTech Innovation Hackathon 2026 (DIU)  
**Philosophy:** Production-grade, lightweight, high performance, authentic government portal aesthetics.

---

## 1. Stack Overview

```
┌────────────────────────────────────────────────────────┐
│             Frontend: React 18 + Vite                  │
│   • Custom Vanilla CSS (Bangladesh Govt Theme)         │
│   • Lucide Icons • QR Code Generator & Scanner         │
│   • HTML5 Canvas Document Inspector • Print Engine     │
└───────────────────────────┬────────────────────────────┘
                            │ REST API (JSON)
┌───────────────────────────▼────────────────────────────┐
│            Backend: Python 3.12 + FastAPI              │
│   • Pydantic v2 Schemas • Uvicorn ASGI Server          │
│   • OpenCV & Pillow Image Pre-processing               │
│   • PyTesseract / EasyOCR Bangla Recognition           │
│   • Cryptographic SHA-256 Hasher & Ledger Engine       │
│   • Smart e-Mutation State Machine                     │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│              Data & Cryptographic Layer                │
│   • SQLite Database + SQLAlchemy Core                  │
│   • Linear Chained Hash Block Ledger (Immutable)       │
│   • 100% Synthetic Compliant Land Records Dataset      │
└────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Technologies & Libraries

| Package / Tool | Version | Role in Project | Rationale |
|---|---|---|---|
| **Node.js** | `v24+` | JavaScript Runtime | Pre-installed and ready. |
| **Vite** | `v5+` | Frontend Build Tool | Ultra-fast HMR and lightweight bundle size. |
| **React** | `v18.3+` | UI Component Framework | Declarative components, robust state management. |
| **Vanilla CSS** | Modern CSS3 | Custom Govt Design System | Avoids generic AI template look; full control over Bangladesh government color tokens. |
| **lucide-react** | `latest` | Vector Icons | Clean, pixel-perfect government icons (Shield, Seal, File, User, Alert). |
| **qrcode.react** | `latest` | QR Code Generator | Instant SVG/Canvas QR generation for deed verification. |
| **html5-qrcode** | `latest` | QR Code Scanner | Live browser camera scanning of deed QR codes. |
| **Google Fonts** | Hosted | Bengali & Latin Typography | `Hind Siliguri`, `Noto Sans Bengali`, and `Inter`. |

---

## 3. Backend Technologies & Libraries (Python)

| Library / Tool | Version | Role in Project | Rationale |
|---|---|---|---|
| **Python** | `3.12.10` | Core Language | Already installed on user system. |
| **FastAPI** | `0.115+` | Web API Framework | Fast, asynchronous, auto-generates Swagger/OpenAPI docs. |
| **Uvicorn** | `standard` | ASGI Production Server | High-performance asynchronous HTTP server. |
| **Pydantic** | `v2+` | Data Validation | Strict data validation for land records and deeds. |
| **OpenCV-Python** | `headless` | Computer Vision Pre-processing | Grayscale conversion, adaptive thresholding, deskewing old khatians. |
| **Pillow (PIL)** | `latest` | Image Handling | Resizing, cropping, and serving document previews. |
| **PyTesseract / EasyOCR** | `latest` | Bangla OCR Engine [P1] | Recognizes printed and handwritten Bangla characters & numerals (`০-৯`). |
| **hashlib** | Standard Lib | Cryptographic SHA-256 [P2] | Deterministic hashing of land deed data payloads. |
| **pycryptodome** | `latest` | Digital Signatures | Asymmetric signing and verification proofs. |
| **SQLAlchemy** | `2.0+` | ORM & DB Engine | Structured storage for records, applications, and blocks. |
| **SQLite3** | Standard Lib | Embedded Database | Zero setup required, completely portable and robust. |

---

## 4. Development & Running Scripts

- **Backend Start Command:**
  ```bash
  cd backend
  uvicorn app.main:app --reload --port 8000
  ```
- **Frontend Start Command:**
  ```bash
  cd frontend
  npm run dev
  ```
