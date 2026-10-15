# TerraTrust OCR Setup & Installation Guide

This guide details the setup and configuration of the real **Bengali and English Optical Character Recognition (OCR)** engine for the TerraTrust LandTech Ecosystem.

---

## 1. Overview & Architecture

TerraTrust uses a hybrid pipeline for digitizing historical land records (CS, SA, RS, BS Khatians and Deeds):
1. **Image Ingestion & Validation:** Validates format (JPG, JPEG, PNG), MIME type, and maximum file size (10 MB).
2. **OpenCV Preprocessing:**
   - Color to Grayscale conversion (`cv2.cvtColor`).
   - Gaussian smoothing to reduce film grain and paper artifacts.
   - Otsu's adaptive binarization (`cv2.threshold` with `THRESH_BINARY + THRESH_OTSU`) for high-contrast character edges.
3. **Pytesseract Execution:** Invokes the native Tesseract OCR engine with bilingual language models (`ben+eng`).
4. **Confidence Computation:** Computes word-level OCR confidence directly from Tesseract data output.
5. **Pattern Extraction:** Parses canonical Bangladeshi land registry fields (Survey Type, Khatian No, Dag No, Mouza, Area, Owner) without fabricating missing values.
6. **Graceful Demo Fallback:** Explicit synthetic sample profiles remain available for presentation or environments lacking Tesseract binaries.

---

## 2. Local Development Environment Setup

### A. Windows Installation
1. **Download Tesseract Installer:**
   - Download the official Windows 64-bit installer from the UB-Mannheim repository:
     `https://github.com/UB-Mannheim/tesseract/wiki`
2. **Select Bengali Language Data during Installation:**
   - During setup, in the **"Choose Components"** step, expand **"Additional script data"** and check **"Bengali script"**.
   - Expand **"Additional language data"** and check **"Bengali"** (`ben`).
3. **Configure System PATH or `.env`:**
   - Default install path is usually: `C:\Program Files\Tesseract-OCR\tesseract.exe`
   - Add `C:\Program Files\Tesseract-OCR` to your Windows Environment `PATH`, **OR**
   - In your `backend/.env` file, specify:
     ```env
     TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
     ```
4. **Verify Installation:**
   ```powershell
   tesseract --version
   tesseract --list-langs
   ```
   Ensure `ben` and `eng` appear in the language list.

---

### B. Ubuntu / Debian Linux Installation
```bash
sudo apt update
sudo apt install -y tesseract-ocr tesseract-ocr-ben tesseract-ocr-eng libgl1

# Verify
tesseract --version
tesseract --list-langs
```

---

### C. macOS Installation (Homebrew)
```bash
brew install tesseract
brew install tesseract-lang

# Verify
tesseract --version
tesseract --list-langs
```

---

## 3. Production & Cloud Deployment (Docker / Render)

When containerizing or deploying on cloud platforms (e.g., Render, Railway, AWS ECS), include Tesseract system dependencies in your `Dockerfile`:

```dockerfile
FROM python:3.12-slim

# Install system dependencies, Tesseract OCR, and Bengali language pack
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-ben \
    tesseract-ocr-eng \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 4. API Endpoints

### 1. `GET /api/v1/ocr/status`
Returns real-time diagnostics of the host environment:
```json
{
  "service": "TerraTrust OCR Engine",
  "supported_languages": ["ben", "eng"],
  "supported_formats": ["JPG", "JPEG", "PNG"],
  "max_file_size_bytes": 10485760,
  "engine_status": {
    "tesseract_available": true,
    "executable_path": "/usr/bin/tesseract",
    "version": "5.3.4",
    "bengali_language_pack": true,
    "english_language_pack": true,
    "installed_languages": ["ben", "eng", "osd"],
    "opencv_available": true,
    "detail": "Tesseract OCR engine ready."
  }
}
```

### 2. `POST /api/v1/ocr/process`
* **Content-Type:** `multipart/form-data`
* **Form Parameters:**
  * `file`: (Optional) Scanned land record image (`.jpg`, `.jpeg`, `.png`, max 10MB).
  * `sample_key`: (Optional) Demo preset key (`rs_savar`, `cs_savar`, `bs_gazipur`).
  * `use_synthetic_fallback`: (Optional, bool) Explicit fallback if Tesseract is not installed on the server.
