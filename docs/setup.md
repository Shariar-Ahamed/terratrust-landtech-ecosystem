# 🛠️ TerraTrust: Local Environment & Setup Guide

This guide walks you through setting up and running **TerraTrust: LandTech Ecosystem** locally on Windows PowerShell.

---

## 1. System Prerequisites
- **Node.js**: v18+ or v24+ (`node -v`) — Pre-installed and ready (`v24.14.0`).
- **Python**: 3.10+ or 3.12+ (`python --version`) — Pre-installed (`Python 3.12.10`).
- **Git**: Installed and configured.
- **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017`) or MongoDB Atlas URI. *(Note: An in-memory demo fallback ensures the app runs smoothly even when MongoDB is offline).*
- **Tesseract OCR (Optional for Live Bangla OCR)**:
  - Download Windows installer from UB-Mannheim: [https://github.com/UB-Mannheim/tesseract/wiki](https://github.com/UB-Mannheim/tesseract/wiki)
  - During installation, expand **Additional language data** and check **Bengali (`ben`)**.
  - Add `C:\Program Files\Tesseract-OCR` to your Windows System `PATH`.
  - Verify in PowerShell: `tesseract --version` and `tesseract --list-langs` (ensure both `eng` and `ben` appear).
  - *Honest Detection Policy:* If Tesseract or `ben.traineddata` is not detected on the machine, TerraTrust does **NOT** crash or fabricate fake output; it safely reports `OCR_UNAVAILABLE` with setup instructions and processes image preprocessing via OpenCV.

---

## 2. Backend Setup (FastAPI + Python 3.12)

### Step A: Initialize Virtual Environment
Open Windows PowerShell in the project root:
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### Step B: Install Python Dependencies
```powershell
pip install -r requirements.txt
```

### Step C: Environment Variables Configuration
Ensure `.env` exists in `backend/` or root (copy from `.env.example`):
```powershell
# In E:\GitLab\terratrust-landtech-ecosystem
Copy-Item .env.example backend\.env
```
Key configuration parameters:
- `MONGODB_URI`: `mongodb://localhost:27017` (or MongoDB Atlas connection string)
- `MONGODB_DB_NAME`: `terratrust`
- `ALLOWED_ORIGINS`: `http://localhost:5173,http://127.0.0.1:5173`

### Step D: Run Backend Development Server
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Interactive Swagger UI: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Health Check: [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health)

### Step E: Run Automated Backend Tests
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\backend
pytest -v
```

---

## 3. Frontend Setup (React 18 + Vite + Tailwind CSS)

### Step A: Install Dependencies
Open a second PowerShell terminal:
```powershell
cd E:\GitLab\terratrust-landtech-ecosystem\frontend
npm install
```

### Step B: Run Development Server
```powershell
npm run dev
```
- Open in browser: [http://localhost:5173/](http://localhost:5173/)

### Step C: Run Frontend Production Build & Tests
```powershell
npm run build
npm test
```

---

## 4. Prototype & Compliance Notice
- **100% Synthetic Data:** All land parcels, khatians, and names are fictitious.
- **File Limits:** 15 MB maximum file upload with MIME type enforcement.
- **Printed Watermarks:** All exported certificates clearly display `DEMO PROTOTYPE ONLY • NOT A LEGAL DOCUMENT`.
