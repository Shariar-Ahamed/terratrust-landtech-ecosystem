# 🛠️ TerraTrust: Technology Stack & Dependency Matrix

**System:** TerraTrust — LandTech Ecosystem  
**Event:** LandTech Innovation Hackathon 2026  
**Core Principles:** Production-grade performance, maintainable code, honest capability reporting, authentic civic-tech aesthetics.

---

## 1. Complete Technology Matrix

| Layer | Technology | Version | Purpose & Description |
|---|---|---|---|
| **Frontend Framework** | React | 18.3+ | Component-driven Single Page Application (SPA). |
| **Language (Frontend)** | TypeScript | 5.5+ | Strict type safety across UI models, API responses, and state. |
| **Build Tool & Dev Server**| Vite | 5.4+ | Lightning-fast Hot Module Replacement (HMR) and optimized build bundles. |
| **Styling & Design System**| Tailwind CSS | 3.4+ | High-performance CSS utility framework configured with custom Bangladesh Civic-Tech palette. |
| **Vector Icons** | Lucide React | Latest | Clean, accessible vector icons (Shield, Landmark, FileText, CheckCircle, AlertTriangle). |
| **QR Code Engine** | qrcode.react | Latest | Canvas/SVG QR code generation for document verification links. |
| **Routing** | React Router DOM | 6.26+ | Client-side declarative routing (`/`, `/digitize`, `/verify`, `/mutation`). |
| **Backend Framework** | FastAPI | 0.115+ | High-performance asynchronous REST API framework with automated OpenAPI Swagger UI. |
| **ASGI Server** | Uvicorn | Standard | Asynchronous server gateway interface for FastAPI. |
| **Language (Backend)** | Python | 3.12+ | Pre-installed Python environment on Windows system. |
| **Data Validation** | Pydantic v2 | 2.9+ | Data parsing, type enforcement, and request/response serialization. |
| **Computer Vision** | OpenCV (`opencv-python-headless`) | 4.10+ | Document image grayscale, deskewing, thresholding, and noise filtering. |
| **OCR Engine** | Tesseract OCR + `pytesseract` | 5.3+ | Bengali (`ben`) and English (`eng`) optical character recognition with honest availability detection. |
| **Image Processing** | Pillow (PIL) | 10.4+ | Image reading, thumbnail generation, and metadata inspection. |
| **Database** | MongoDB + PyMongo | 4.8+ | Document-oriented database for records, applications, and audit logs. |
| **Cryptography** | Python Standard `hashlib` | Built-in | Cryptographic SHA-256 deterministic digests for document integrity. |
| **Backend Testing** | Pytest + FastAPI TestClient | 8.3+ | Automated unit tests, security edge-case tests, and route validation. |
| **Frontend Testing** | Vitest + React Testing Library | 2.1+ | Unit and integration testing for UI components and localization. |

---

## 2. Dependency Manifest Specifications

### Frontend (`frontend/package.json`)
```json
{
  "name": "terratrust-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "clsx": "^2.1.1",
    "lucide-react": "^0.453.0",
    "qrcode.react": "^4.0.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2",
    "tailwind-merge": "^2.5.4"
  },
  "devDependencies": {
    "@types/react": "^18.3.10",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.2",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.13",
    "typescript": "^5.6.2",
    "vite": "^5.4.8",
    "vitest": "^2.1.2"
  }
}
```

### Backend (`backend/requirements.txt`)
```text
fastapi>=0.115.0
uvicorn[standard]>=0.31.0
pydantic>=2.9.2
pydantic-settings>=2.5.2
pymongo>=4.8.0
python-multipart>=0.0.12
pillow>=10.4.0
opencv-python-headless>=4.10.0.84
pytesseract>=0.3.10
pytest>=8.3.3
httpx>=0.27.2
```

---

## 3. Execution Commands (PowerShell)

### Backend:
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend:
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\frontend
npm install
npm run dev
```
- Frontend Dev URL: `http://localhost:5173/`
- Backend API Docs: `http://127.0.0.1:8000/docs`
