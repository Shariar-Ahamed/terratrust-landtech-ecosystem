# 📄 TerraTrust: Product Requirement Document (PRD)

**Product Name:** TerraTrust — LandTech Ecosystem (টেরাট্রাস্ট ল্যান্ডটেক ইকোসিস্টেম)  
**Tagline:** *Smarter Land • Safer Future* (স্মার্ট ভূমি • নিরাপদ ভবিষ্যৎ)  
**Target Domain:** Civic Technology & Smart Land Administration in Bangladesh  
**Release Target:** LandTech Innovation Hackathon 2026  

---

## 1. Executive Summary
TerraTrust is a modular civic-technology web application engineered to address foundational vulnerabilities in Bangladeshi land records management: paper forgery, unverified historical records, disparate registries, and disconnected mutation procedures.

By bridging document digitization (P1), cryptographic verification (P2), and simulated e-mutation (P4), TerraTrust delivers a verifiable, end-to-end prototype designed to inspire nationwide e-governance modernization.

---

## 2. User Roles & Access Control Matrix (RBAC)

The TerraTrust ecosystem enforces structured Role-Based Access Control (RBAC) across five defined user roles:

| # | System Role | পদবী / ভূমিকা | কার্যপরিধি ও দায়িত্ব (Responsibilities & Scope) | অ্যাক্সেস অনুমতি (Permissions & Actions) |
|---|---|---|---|---|
| **1** | **`CITIZEN`** | সাধারণ নাগরিক ও জমির মালিক | নিজের জমির তথ্য, আবেদন ও history দেখতে পারবে | • খতিয়ান/পর্চা আপলোড ও বাংলা OCR এক্সট্রাকশন<br>• দলিলের SHA-256 হ্যাশ যাচাই ও জাল দলিল পরীক্ষা<br>• নতুন ই-নামজারি আবেদন দাখিল (`apply`)<br>• ট্র্যাকিং আইডি দিয়ে লাইভ অগ্রগতি ও হিস্ট্রি দেখা<br>• অনুমোদিত DCR রশিদ ও খতিয়ান সনদ প্রিন্ট |
| **2** | **`LAND_OFFICER`** | মাঠ কর্মকর্তা / ভূমি কর্মকর্তা / সাব-রেজিস্ট্রার | নির্ধারিত আবেদন ও নথি যাচাই করতে পারবে | • অ্যাসাইনকৃত নামজারি আবেদন ও দলিলপত্র পর্যালোচনা<br>• সরেজমিন তদন্ত ও মাঠ প্রতিবেদন (Field Report) দাখিল<br>• তথ্যের অমিল থাকলে সংশোধন তলব (`Needs Correction`)<br>• রেজিস্ট্রিকৃত দলিলের ক্রিপ্টোগ্রাফিক ফিঙ্গারপ্রিন্ট সিল |
| **3** | **`APPROVING_OFFICER`** | অনুমোদনকারী কর্মকর্তা / এসি ল্যান্ড (AC Land) | অনুমোদিত দায়িত্ব অনুযায়ী আবেদন approve/reject করতে পারবে | • নামজারি শুনানির পর্যবেক্ষণ ও তদন্ত রিপোর্ট মূল্যায়ন<br>• আবেদন চূড়ান্ত মঞ্জুর (`Approved`) বা খারিজ (`Rejected`)<br>• নতুন জমাভাগ খতিয়ান নম্বর ইস্যু ও রেকর্ড সিল<br>• ডিসিআর ফি আদায় ও ডিজিটাল খতিয়ান প্রত্যয়ন |
| **4** | **`AUDITOR`** | সিস্টেম ও সিকিউরিটি অডিটর | Cryptographic Audit Ledger ও hash verification দেখতে পারবে | • ক্রিপ্টোগ্রাফিক অডিট লেজার ব্লকস্ট্রিম তদারকি<br>• Previous Hash ও Current Hash চেইনিং ভেরিফিকেশন<br>• ডেটাবেজে কোনো অবৈধ হস্তক্ষেপ হলে Tamper Alert সনাক্তকরণ |
| **5** | **`SYSTEM_ADMIN`** | সিস্টেম অ্যাডমিনিস্ট্রেটর | User, role ও system configuration পরিচালনা করতে পারবে | • ব্যবহারকারী ও তাদের ভূমিকা (Role Management) নির্ধারণ<br>• সিস্টেম কনফিগারেশন, এপিআই রেট-লিমিট ও লগ মনিটরিং<br>• ডেটাবেজ সিডিং, ব্যাকআপ ও প্ল্যাটফর্ম ইন্টিগ্রিটি নিয়ন্ত্রণ |

---

### 2.1 Role-Based User Journeys

#### Journey 1: `CITIZEN`
1. নাগরিক নিজের পুরনো সিএস/আরএস খতিয়ান আপলোড করে OCR দিয়ে ডেটা এক্সট্রাক্ট করে নির্ভুলতা নিশ্চিত করে।
2. সাব-রেজিস্ট্রি থেকে জমি কেনার পর দলিল নম্বর ও হ্যাশ দিয়ে যাচাই করে দেখে দলিলটি অক্ষত ও বৈধ।
3. সিটিজেন পোর্টালে ই-নামজারি আবেদন দাখিল করে ট্র্যাকিং আইডি সংগ্রহ করে অগ্রগতি পর্যবেক্ষণ করে।
4. নামজারি অনুমোদিত হলে কিউআর কোডসহ সরকারি ডিসিআর সনদ ডাউনলোড ও প্রিন্ট করে।

#### Journey 2: `LAND_OFFICER`
1. অফিসিয়াল ইনবক্সে জমা হওয়া নতুন আবেদনসমূহ পর্যালোচনা করে।
2. সরেজমিন জমি পরিমাপ, দখল ও সাবেক রেকর্ডের সাথে মিল যাচাই করে মাঠ প্রতিবেদন তৈরি করে।
3. কোনো গরমিল থাকলে সংশোধনের জন্য ফেরত পাঠায় বা এসি ল্যান্ডের বিবেচনার জন্য ফরোয়ার্ড করে।

#### Journey 3: `APPROVING_OFFICER`
1. ইউনিয়ন ভূমি সহকারী কর্মকর্তার রিপোর্ট পর্যালোচনা করে নামজারি শুনানির সিদ্ধান্ত নেয়।
2. আবেদন চূড়ান্ত অনুমোদন (`Approved`) করে সিস্টেমে নতুন জমাভাগ খতিয়ান সৃষ্টি করে।

#### Journey 4: `AUDITOR`
1. যে কোনো পরিবর্তনের পর ক্রিপ্টোগ্রাফিক অডিট লেজারে গিয়ে ব্লক ইন্টিগ্রিটি (`Hash check passed`) চেক করে।
2. কোনো রেকর্ডে অমিল থাকলে তাৎক্ষণিক অডিট নোটিফিকেশন পায়।

#### Journey 5: `SYSTEM_ADMIN`
1. কর্মকর্তা ও নাগরিকদের ভূমিকা বরাদ্দ করে, ডাটাবেজ হেলথ নিরীক্ষা করে এবং সিস্টেমের সার্বিক নিরাপত্তা নিশ্চিত করে।

---

## 3. Functional Requirements

### 3.1 Module A: Central Civic-Tech Dashboard
- **FR-D.1:** Real-time summary metrics calculated directly from persisted demo database records:
  - Total Digitized Records (ডিজিটাইজড রেকর্ড)
  - Documents Verified & Integrity Status (যাচাইকৃত নথি)
  - Active e-Mutation Applications (চলমান নামজারি আবেদন)
  - Pending Review Tasks (পর্যালোচনাধীন কাজ)
- **FR-D.2:** Clear visual banner marking the platform as an experimental civic-tech prototype using synthetic demo data.
- **FR-D.3:** Direct navigation to Digitization, Verification, and Mutation modules.

### 3.2 Module B: Historical Land Record Digitization [P1]
- **FR-P1.1 Ingestion:** File upload supporting `.pdf`, `.jpg`, `.jpeg`, and `.png` formats with a 15 MB file size limit and MIME-type validation.
- **FR-P1.2 Computer Vision Preprocessing:** Grayscale conversion, Otsu thresholding, noise reduction, and deskewing via OpenCV.
- **FR-P1.3 OCR Engine:** Tesseract OCR pipeline processing Bengali (`ben`) and English (`eng`) scripts with explicit fallback when system binaries are not present.
- **FR-P1.4 Field Structuring:** Automatic extraction of candidate fields:
  - Record ID (রেকর্ড আইডি)
  - Mouza & J.L. No (মৌজা ও জে.এল. নং)
  - Khatian Number (খতিয়ান নং)
  - Dag / Plot Number (দাগ নং)
  - Survey Type (`CS`, `SA`, `RS`, `BS / City Survey`)
  - Land Area & Measurement Unit (জমির পরিমাণ ও একক - শতক/একর)
- **FR-P1.5 Human-in-the-Loop Review:** Side-by-side view presenting the uploaded document scan and editable candidate fields. The user can correct OCR extraction inaccuracies and submit as `Reviewed & Confirmed`.
- **FR-P1.6 Distinction of Data State:** Unprocessed OCR text is distinctly separated from user-confirmed digital records.

### 3.3 Module C: Document & Record Verification [P2]
- **FR-P2.1 Document Hashing:** Deterministic SHA-256 calculation on uploaded files and document payloads.
- **FR-P2.2 Reference Integrity Check:** Compares the computed SHA-256 hash against pre-registered synthetic reference records.
- **FR-P2.3 Prototype QR Code:** Generates safe, internal SVG/Canvas QR codes linking to prototype verification summaries (never pointing to external live systems).
- **FR-P2.4 Sample Consistency Check:** Compares extracted metadata (Mouza, Dag, Khatian, Owner) against canonical reference records, highlighting field mismatches.
- **FR-P2.5 Honest Outcome Reporting:** Displays distinct results:
  - `FILE_INTEGRITY_MATCH` / `FILE_TAMPERED`
  - `SAMPLE_RECORD_CONSISTENT` / `FIELD_MISMATCH`
  - Explicit disclaimer: *"Hash matching validates file integrity against known digital copies; it does not confer legal ownership."*
- **FR-P2.6 Audit Trail:** Chronological immutable log of verification timestamps, inspector roles, and remarks.

### 3.4 Module D: Simulated e-Mutation Workflow [P4]
- **FR-P4.1 Application Creation:** Citizens/officers can create synthetic mutation applications with applicant name, deed number, khatian reference, transfer area, and required document checklist.
- **FR-P4.2 6-Stage State Machine:**
  1. `DRAFT` (খসড়া)
  2. `SUBMITTED` (দাখিলকৃত)
  3. `IN_REVIEW` (তদন্তাধীন / পর্যালোচনায়)
  4. `NEEDS_CORRECTION` (সংশোধন প্রয়োজন)
  5. `APPROVED` (অনুমোদিত)
  6. `REJECTED` (বাতিলকৃত)
- **FR-P4.3 Role-Based Actions:** Simulated Officer roles (Citizen, Land Officer, AC Land Officer) with role-guarded state transitions.
- **FR-P4.4 Application Tracking:** Public tracking screen where entering an Application ID reveals current stage, reviewer timeline, and audit logs.
- **FR-P4.5 Digital Certificate / DCR:** Printable summary certificate with a prominent watermark: `DEMO PROTOTYPE ONLY • NOT A LEGAL DOCUMENT`.

---

## 4. Non-Functional Requirements (NFR)
- **NFR-1 Privacy & Compliance:** 100% compliant with LandTech 2026 Section 8 rules (Zero PII, no scraping).
- **NFR-2 Performance:** Initial page load under 1.5 seconds; API health and verification endpoints response under 200ms; OCR processing under 5s.
- **NFR-3 Accessibility & Design:** High-contrast government color palette (WCAG AA), accessible form labels, keyboard navigation, and responsive layouts across mobile (360px+), tablet, and desktop viewports.
- **NFR-4 Localization:** Complete bilingual support (English and বাংলা Unicode) with standard Bangladeshi LandTech vocabulary.
- **NFR-5 Extensibility:** Modular folder structure allowing future modules (P3, P5) without re-architecting existing features.
