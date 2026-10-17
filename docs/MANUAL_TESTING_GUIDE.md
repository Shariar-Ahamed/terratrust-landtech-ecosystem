# 🧪 TerraTrust: Manual Testing Guide & Live Demo Script

This document provides a structured walkthrough for testing **TerraTrust** end-to-end, as well as a verbatim 5-minute presentation script for the LandTech 2026 judging panel.

---

## 1. Test Scenarios & Verification Matrix

### Test Case 1: Backend Health & Dependency Check
1. Start backend server: `python -m uvicorn app.main:app --port 8000 --reload`
2. Send request to `GET /api/v1/health`
3. **Expected Result:** Status `200 OK`, JSON response displays `"status": "healthy"`, database connection status, and honest OCR availability reporting (`tesseract_installed: false/true`).

### Test Case 2: Document Ingestion & Validation [P1]
1. Navigate to `/digitize` on the frontend.
2. Attempt to upload an invalid file (e.g. `.exe` or a file > 15MB).
3. **Expected Result:** Immediate validation error banner preventing upload.
4. Upload an approved synthetic sample (`sample-data/synthetic_rs_khatian_birulia.png`).
5. **Expected Result:** Document uploaded successfully, SHA-256 hash computed, OpenCV image preview rendered.

### Test Case 3: OCR Processing & Human Review [P1]
1. Click **"Run OCR Processing"** on the uploaded sample.
2. **Expected Result:**
   - Raw extracted Bangla text displayed in Left Panel.
   - Candidate structured fields (মৌজা, খতিয়ান নং, দাগ নং, জমির পরিমাণ) auto-populated in Right Form.
3. Edit the Khatian Number field (simulate correcting a typo) and click **"Confirm & Save Record"**.
4. **Expected Result:** Status updates to `CONFIRMED_BY_USER`, record saved to database.

### Test Case 4: Cryptographic Verification & Tamper Detection [P2]
1. Navigate to `/verify`.
2. Select a verified sample record (`DEMO-LR-0001`).
3. Click **"Verify Document Integrity"**.
4. **Expected Result:** Green badge appears: `FILE_INTEGRITY_MATCH` and `SAMPLE_RECORD_CONSISTENT`.
5. In the interactive Sandbox, change one digit of the Dag Number (e.g. `205` ➔ `206`).
6. Click **"Test Payload Integrity"**.
7. **Expected Result:** Instant Red Alert: `TAMPER_DETECTED: Hash Mismatch Detected!`. Audit log records the event.

### Test Case 5: Simulated e-Mutation Lifecycle [P4]
1. Navigate to `/mutation`.
2. Click **"New Mutation Application"**, fill in synthetic applicant data (`মোঃ রফিকুল ইসলাম`), and attach verified deed reference.
3. Submit application. **Expected Result:** Tracking ID generated (`TT-MUT-2026-0091`), state initialized to `SUBMITTED`.
4. Switch role to **Land Officer**, add field inspection note, and advance state to `IN_REVIEW`.
5. Switch role to **AC Land**, click **"Approve Mutation"**.
6. **Expected Result:** State updates to `APPROVED`, updated digital khatian preview becomes available, printable DCR sheet can be opened with the prototype watermark.

---

## 2. 5-Minute Live Judging Presentation Script

### Minute 1: The Problem in Bangladesh Context
> *"সম্মানিত বিচারকমণ্ডলী, বাংলাদেশে দেওয়ানি মামলার ৭০ শতাংশের বেশি ভূমি সংক্রান্ত বিরোধ। এর মূল কারণ: সাব-রেজিস্ট্রি অফিসে দলিল নিবন্ধন আর এসি ল্যান্ড অফিসে নামজারির মধ্যে কোনো সমন্বয় নেই। ফলে একটি দলিলের ফটোকপি পরিবর্তন করে একই জমি বারবার বিক্রি করা যায়।"*

### Minute 2: Introducing TerraTrust & P1 Digitization
> *"এই সংকট সমাধানে আমরা তৈরি করেছি TerraTrust — Smarter Land, Safer Future। প্রথমে P1 মডিউলে: আমরা স্ক্যান করা খতিয়ান ও পর্চা আপলোড করছি। ব্যাকএন্ডে OpenCV ইমেজ ক্লিন করে এবং Tesseract বাংলা OCR দিয়ে খতিয়ান, দাগ ও মৌজা এক্সট্রাক্ট করে। হিউম্যান-ইন-দ্য-লুপ ইন্টারফেসে কর্মকর্তা ভুল সংশোধন করে নিশ্চিত করতে পারেন।"*

### Minute 3: P2 Cryptographic Verification & Tamper Detection
> *"দ্বিতীয়ত P2 মডিউলে: আমাদের সিস্টেম প্রতিটি দলিলের জন্য ক্রিপ্টোগ্রাফিক SHA-256 হ্যাশ এবং ভেরিফিকেশন কিউআর কোড তৈরি করে। দেখুন—যখনই দলিলে একটি সংখ্যাও পরিবর্তন করা হয়, সাথে সাথে সিস্টেম লাল সতর্কবার্তা দেয়: 'জাল বা পরিবর্তিত দলিল শনাক্ত হয়েছে'।"*

### Minute 4: P4 Smart e-Mutation Pipeline
> *"তৃতীয়ত P4 মডিউলে: দলিল নিবন্ধনের সাথে সাথেই স্বয়ংক্রিয়ভাবে একটি ই-নামজারি আবেদন সৃষ্টি হয়। ভূমি কর্মকর্তার তদন্ত থেকে শুরু করে এসি ল্যান্ডের অনুমোদন পর্যন্ত পুরো ৬-ধাপের কর্মপ্রবাহ এখানে সম্পূর্ণ স্বচ্ছ ও ট্র্যাকেবল।"*

### Minute 5: Compliance, Extensibility & Conclusion
> *"আমাদের প্রজেক্ট ১০০% হ্যাকাথন রুলবুক সেকশন ৮ কমপ্লায়েন্ট—এখানে কোনো আসল নাগরিকের ডাটা ব্যবহার করা হয়নি। ভবিষ্যতে আমরা P3 ফ্রড ডিটেকশন ও P5 সিটিজেন প্রি-পারচেজ ভেরিফিকেশন যুক্ত করার মতো মডিউলার আর্কিটেকচার রেখেছি। ধন্যবাদ!"*
