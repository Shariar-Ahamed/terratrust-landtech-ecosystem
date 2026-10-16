#!/usr/bin/env bash
set -e

echo "=== TerraTrust Backend Build Started ==="

# 1. Install Python requirements
echo "Installing Python dependencies..."
pip install -r requirements.txt

# 2. Setup static Tesseract OCR binary for Linux x86_64 on Render
mkdir -p bin
if [ ! -f "bin/tesseract" ] || [ ! -s "bin/tesseract" ]; then
  echo "Downloading static Tesseract Linux x86_64 binary..."
  curl -L -o bin/tesseract https://github.com/DanielMYT/tesseract-static/releases/latest/download/tesseract.x86_64
  chmod +x bin/tesseract
fi

echo "=== TerraTrust Backend Build Completed ==="
