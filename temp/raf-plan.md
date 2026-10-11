# TerraTrust — A to Z Project Development Guideline

তোমাদের TerraTrust: LandTech Ecosystem প্রজেক্টের জন্য একদম শুরু থেকে gitlab repository, technology stack, coding structure, AI/OCR, database, security, testing, deployment, documentation ও hackathon presentation পর্যন্ত একটি পূর্ণাঙ্গ roadmap তৈরি করে দিচ্ছি।

আমার লক্ষ্য হবে এমনভাবে প্রজেক্টটি সাজানো, যাতে তুমি একা বা টিমের সঙ্গে ধাপে ধাপে কাজ করতে পারো এবং পরে নতুন Problem Statement (P) যোগ করলেও পুরো architecture পরিবর্তন করতে না হয়।

[竹市全國首創地政AI協審獲「2026臺灣AI卓越獎」 | 中央社訊息平台](https://images.openai.com/static-rsc-4/su47L3lvbmnbkYF61zGp86lqmWvTZOYQEUQyaodwX7uSjI0KubUn193NWovcoVBwzsEh_wKQHwGMrzHZvabRM01oLLjA2v4quoBJ3PuVQHHptzPzt-nN3BHQFUfX3rKnxpcRvSzkBkhys-6317s_hV5uXHc9AMU_QXxm-DKp3xw?purpose=inline)

[cna.com.tw](https://www.cna.com.tw/postwrite/chi/443098)

# TerraTrust

AI-Powered Land Digitization, Verification & Workflow Management

AI & OCR

Document Verification

e-Mutation Workflow

Modular Architecture

## 1. প্রথমে প্রজেক্টের মূল পরিকল্পনা

TerraTrust-কে একটি modular web platform হিসেবে তৈরি করবে। অর্থাৎ, একটি মূল application থাকবে, যার মধ্যে আলাদা আলাদা feature/module যোগ করা যাবে।

TerraTrust Web Application

Dashboard • Upload • Search • Results • Workflow

Backend API — FastAPI

Authentication • Validation • Business Logic • Module Routing

P1: Digitization

Document OCR & structured extraction

P2: Verification

Integrity checks & verification status

P4: e-Mutation

Application & workflow tracking

Future Modules

New P/features can be added

Data & Storage Layer

MongoDB • Document Storage • Audit Logs

এটি প্রস্তাবিত architecture—এখনো তৈরি বা deploy করা system নয়। সব module একসঙ্গে বানানোর বদলে প্রথমে একটি কার্যকর end-to-end feature তৈরি করাই হবে সঠিক পদ্ধতি।

## 2. কোন programming language ও technology ব্যবহার করবে?

তোমার current skillset, React/JavaScript শেখা, Python-based OCR/AI প্রয়োজন এবং hackathon-এর সময় মাথায় রেখে আমি এই stack recommend করছি।

[React Logo Vector PNG | Modern JavaScript UI Library Emblem  - freepng](https://images.openai.com/static-rsc-4/v_YRxkVgaIO4SDeoNvs8wqFWCUPPpZZsL5kVx_ktDQiKtZgMAHiSkxHMJjDkyVuTICNI24RF-lwOIJxaeydWu09nWdyQFsirfUWfJani7GSpYOfLBE-LNBdDDc_8acLBouV10tSEh5cWrc3WFWUieGkP2unLzBMX37Q6Sq2WqGs?purpose=inline)

Frontend — React + TypeScript

HTML • CSS • TypeScript • React • Tailwind CSS

Dashboard, document upload, OCR results, verification screen, workflow status ও responsive UI তৈরি করবে।

[File:Python logo 01.svg - Wikimedia Commons](https://images.openai.com/static-rsc-4/PKj8pJ_pyIpoVk8tPmVw9JXjFsIxXD_zbexpkBJXWsOinQK3-iANklC4wub2xURW0tZ_NVt2qu4sB-4c3msuO-qJpKXSOWWuyYVnwE9ZYy_x4yAB6h44vgW-K0w9Sm_WW9WoIKJgoLFR0gKLhWwDc_9kvJ16XxWoi_StOmGSfqQ?purpose=inline)

Backend — Python + FastAPI

Python • FastAPI • Pydantic • REST API

File processing, OCR pipeline, validation, authentication এবং business logic পরিচালনা করবে।

[Logo MongoDB – Logos PNG](https://images.openai.com/static-rsc-4/a19ypga5WwvHMY4sNFBK03GA31SNYlax23np-qg5GSy4ycllTW59SVq-6ADDFGmkfIZWRo1otdbH4vssFgXEoxTorahrD8ArOOS1W-dpjsMR5R4ssZ_Cj7oAPfxv7kKIujILDE2OxyWdMLouY8Cie3lbh0CDN0IYcJs6bAwlvHA?purpose=inline)

Database — MongoDB

User, document metadata, OCR output, application status এবং audit events রাখবে। প্রাথমিক prototype-এর জন্য sample data ব্যবহার করবে।

[Open Source Initiative :osi: (@osi@opensource.org) - OSI Mastodon](https://images.openai.com/static-rsc-4/fxbAqZD5n5r2OBCd4nPHCiC6wbv3lpJ97epHKcaq6WLVDdG2RwhPhm3RDDJFQZtRUAjvcKEjE2uENyHdZqm3FQKIyYIOjKI8SeTzrUyYnydrkO5AqrtCdqw32Vjmry3HQhHTTdCSbmNl8lq4Kbx6Mgj0sK1TokBFoOM9JsgCUuE?purpose=inline)

Image processing & OCR

OpenCV • Tesseract OCR • Bengali language data

স্ক্যান করা কাগজ পরিষ্কার করা, rotate/deskew করা, তারপর বাংলা ও ইংরেজি লেখা শনাক্ত করার চেষ্টা করবে।

[gitlab official Logo PNG Vector (EPS) Free Download](https://images.openai.com/static-rsc-4/j6DnFoGR1MfnOBr9lIK962EQdYyxmY8SyJ9-28a69vOkM2BzMHwDekYl2JG6WLr8JTUKKPjN98M-z-HFImt0j5nyukd1e120mDGQLqeLKnLZ8JVrrifApGVGwSFY2cM3RpPDf7Km3KmgvbycYPvr2t5PuRLGFKmpzE2a9ikOtUk?purpose=inline)

Version control & testing

Git • gitlab • Postman • Pytest • Vitest

Code collaboration, API testing, unit testing ও build verification।

### Recommended technology list

| কাজ               | Technology                                                           |
| ----------------- | -------------------------------------------------------------------- |
| Frontend          | React + TypeScript + Vite                                            |
| UI design         | Tailwind CSS + Lucide icons                                          |
| Routing           | React Router                                                         |
| API requests      | Fetch API বা Axios                                                   |
| Backend           | Python + FastAPI                                                     |
| Validation        | Pydantic                                                             |
| OCR preprocessing | OpenCV                                                               |
| OCR engine        | Tesseract OCR + Bengali language pack                                |
| AI assistance     | Gemini API, optional                                                 |
| Database          | MongoDB + PyMongo                                                    |
| File storage      | Local storage for development; private object storage for deployment |
| Authentication    | Secure session/cookie or JWT-based authentication                    |
| Frontend testing  | Vitest + React Testing Library                                       |
| Backend testing   | Pytest + FastAPI TestClient                                          |
| API documentation | FastAPI Swagger UI                                                   |
| API testing       | Postman                                                              |
| Version control   | Git + gitlab                                                         |
| CI                | gitlab Actions                                                       |
| Frontend hosting  | Vercel                                                               |
| Backend hosting   | A Python-compatible hosting platform                                 |
| Design            | Figma                                                                |
| Automation        | n8n, optional                                                        |

গুরুত্বপূর্ণ: React-এর সঙ্গে Python backend ব্যবহার করা সম্পূর্ণ স্বাভাবিক। React UI দেখাবে; Python OCR ও backend logic চালাবে। দুটির মধ্যে HTTP API দিয়ে যোগাযোগ হবে।

শুরুতেই blockchain, microservices, Kubernetes বা আলাদা AI model training যোগ করার প্রয়োজন নেই। এগুলো সময় বাড়াবে, কিন্তু প্রথম prototype-এর মূল কার্যকারিতা তৈরিতে অপরিহার্য নয়।

## 3. P1, P2 ও P4—কোন module কী করবে?

## P1 — Historical Record Digitization

প্রথমে এই module তৈরি করো

লক্ষ্য: স্ক্যান করা খতিয়ান, পর্চা বা নমুনা দলিল থেকে তথ্য বের করে structured digital record তৈরি করা।

Features

- PDF/image upload
- Image quality ও rotation correction
- Bengali/English OCR
- Extracted text থেকে field extraction
- Manual correction ও confirmation
- JSON বা table আকারে result দেখানো
- OCR confidence বা review-needed status

উদাহরণ field: sample record ID, মৌজা, খতিয়ান নম্বর, দাগ নম্বর, জমির পরিমাণ। এগুলো শুধু অনুমোদিত sample document-এ থাকা তথ্য অনুযায়ী ব্যবহার করবে।

## P2 — Document & Record Verification

P1-এর পর যোগ করো

লক্ষ্য: একটি document-এর integrity, internal consistency ও verification history দেখানো।

Features

- Unique document ID
- SHA-256 hash দিয়ে file integrity check
- QR code দিয়ে prototype record খুঁজে পাওয়া
- Sample record-এর সঙ্গে extracted field তুলনা
- Verification status ও audit history
- Reviewer-এর manual approval/rejection workflow

Hash মিললেই জমির মালিকানা সত্য প্রমাণ হয় না। QR code বা digital signature-ও একা legal ownership প্রমাণ করে না। Official record যাচাইয়ের সুযোগ না থাকলে status-কে “Prototype Check” বা “Sample Match” হিসেবে দেখাবে।

## P4 — Smart e-Mutation & Registry Workflow

পরবর্তী module

লক্ষ্য: একটি demo application-এর status এবং ধাপে ধাপে processing দেখানো।

Features

- Sample mutation application তৈরি
- Required document checklist
- Pending / In Review / Needs Correction / Approved / Rejected status
- Reviewer comments
- Timeline ও status history
- Dashboard-এ application progress

এটি simulated workflow হবে; সরকারি e-Mutation system-এ বাস্তব আবেদন জমা বা approval দেওয়ার দাবি করবে না।

এই তিনটি module একই user interface, authentication, database conventions এবং API structure ভাগ করে নিতে পারবে। ফলে পরে নতুন Problem Statement যোগ করলে নতুন module তৈরি করলেই হবে—পুরো app নতুন করে লেখার দরকার হবে না।

## 4. gitlab repository structure

Repository name হিসেবে তুমি যে `terratrust-landtech-ecosystem` ঠিক করেছ, তার জন্য শুরু থেকেই modular structure রাখো।

```
terratrust-landtech-ecosystem/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── features/
│   │   │   ├── digitization/
│   │   │   ├── verification/
│   │   │   ├── mutation/
│   │   │   └── dashboard/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── ocr/
│   │   │   ├── verification/
│   │   │   └── mutation/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── docs/
│   ├── architecture.md
│   ├── api.md
│   ├── setup.md
│   └── screenshots/
│
├── sample-data/
│   └── README.md
│
├── .gitlab/
│   └── workflows/
│       └── ci.yml
│
├── .gitignore
├── .env.example
├── README.md
└── LICENSE
```

এটি target structure। প্রথম দিনেই সব folder ও file বানাতে হবে না। প্রয়োজন অনুযায়ী তৈরি করবে। `sample-data/`-তে অনুমোদিত dummy data বা data ব্যবহারের নির্দেশনা রাখবে—বাস্তব ব্যক্তির জমির নথি নয়।

## 5. Database design — কী কী data রাখবে?

MongoDB ব্যবহার করলে data-কে আলাদা collection-এ ভাগ করা যায়। প্রথম version-এ এই collections যথেষ্ট।

| Collection              | কাজ                                           |
| ----------------------- | --------------------------------------------- |
| `users`                 | Demo users ও role                             |
| `documents`             | Document metadata, file reference, hash       |
| `ocr_results`           | Extracted text, structured fields, confidence |
| `land_records`          | Sample digital land records                   |
| `verification_checks`   | Check results, status, reviewer notes         |
| `mutation_applications` | Demo applications ও current status            |
| `audit_logs`            | গুরুত্বপূর্ণ action-এর history                |

উদাহরণ হিসেবে `land_records` document এমন হতে পারে:

```
{
  "record_id": "DEMO-LR-0001",
  "source_document_id": "DEMO-DOC-0001",
  "mouza": "Sample Mouza",
  "khatian_number": "DEMO-KH-101",
  "dag_number": "DEMO-DAG-205",
  "land_area": {
    "value": 12.5,
    "unit": "decimal"
  },
  "record_status": "sample",
  "review_status": "needs_review"
}
```

এগুলো সম্পূর্ণ কাল্পনিক sample values। বাস্তব রেকর্ডের মতো দেখানোর জন্যও কোনো ব্যক্তিগত তথ্য ব্যবহার করবে না।

Database design-এর নিয়ম:

- প্রতিটি record-এর unique ID থাকবে।
- File, extracted OCR result এবং final reviewed record আলাদা রাখবে।
- OCR output-কে verified data হিসেবে ধরে নেবে না।
- কে কখন কোন status পরিবর্তন করেছে, তার history রাখবে।
- Database password ও connection string কখনো gitlab-এ commit করবে না।

## 6. Backend API design

Frontend এবং backend-এর যোগাযোগ পরিষ্কার রাখতে শুরু থেকেই REST API convention নির্ধারণ করো।

| Method  | Endpoint                        | কাজ                                |
| ------- | ------------------------------- | ---------------------------------- |
| `GET`   | `/api/v1/health`                | Backend health check               |
| `POST`  | `/api/v1/documents`             | Sample document upload             |
| `GET`   | `/api/v1/documents/{id}`        | Document details                   |
| `POST`  | `/api/v1/documents/{id}/ocr`    | OCR processing শুরু                |
| `GET`   | `/api/v1/documents/{id}/ocr`    | OCR result দেখা                    |
| `GET`   | `/api/v1/records/{id}`          | Sample land record দেখা            |
| `POST`  | `/api/v1/verifications`         | Prototype verification চালানো      |
| `GET`   | `/api/v1/verifications/{id}`    | Verification result দেখা           |
| `POST`  | `/api/v1/mutations`             | Demo application তৈরি              |
| `GET`   | `/api/v1/mutations/{id}`        | Application status দেখা            |
| `PATCH` | `/api/v1/mutations/{id}/status` | অনুমোদিত role দিয়ে status পরিবর্তন |

এগুলো প্রস্তাবিত API contract, তৈরি করা live endpoints নয়। প্রতিটি endpoint-এ input validation, error response, authorization এবং test লিখবে। File upload-এর ক্ষেত্রে size/type limit এবং access control অবশ্যই রাখবে।

## 7. AI ও OCR pipeline কীভাবে কাজ করবে?

এটাই TerraTrust-এর সবচেয়ে গুরুত্বপূর্ণ technical অংশগুলোর একটি।

01

Document Upload

PDF / JPG / PNG

02

Image Preprocessing

OpenCV: deskew, denoise, crop

03

OCR Extraction

Tesseract Bengali + English

04

Field Structuring

Rules first; optional AI assistance

05

Validation

Required fields, format, consistency

06

Human Review

Correct errors and confirm

07

Save & Display

Structured sample record

### OCR বাস্তবে কীভাবে শুরু করবে?

1. প্রথমে একটি পরিষ্কার, অনুমোদিত Bengali sample document নাও।
2. OpenCV দিয়ে image-এর rotation, noise ও contrast ঠিক করো।
3. Tesseract-এর Bengali language data (`ben`) এবং প্রয়োজন হলে English (`eng`) ব্যবহার করো।
4. OCR output থেকে নিয়মভিত্তিক field extraction করো।
5. Gemini API ব্যবহার করলে শুধু extraction/structuring-এ সহায়তার জন্য ব্যবহার করো; AI-কে মালিকানা বা আইনি সত্য নির্ধারণ করতে দেবে না।
6. OCR text এবং corrected output পাশাপাশি দেখাও, যেন reviewer ভুল ধরতে পারে।
7. কিছু sample document দিয়ে field-level accuracy মাপো।

একটি গুরুত্বপূর্ণ বাস্তবতা: পুরোনো, হাতে লেখা বা নিম্নমানের বাংলা খতিয়ানে OCR ভুল হতে পারে। তাই “AI 100% accurate” দাবি না করে test results, failure cases এবং manual review দেখানো বেশি বিশ্বাসযোগ্য।

## 8. Security ও privacy

Land records সংবেদনশীল হতে পারে, তাই শুরু থেকেই নিরাপদ design রাখবে।

- কেবল synthetic data, আয়োজকের অনুমোদিত sample বা বৈধ public open data ব্যবহার করবে।
- সরকারি portal scrape করবে না এবং অনুমতি ছাড়া live system test করবে না।
- File extension-এর পাশাপাশি MIME type ও actual file content validate করবে।
- File size limit এবং processing timeout রাখবে।
- Private document-এ access control নিশ্চিত করবে।
- Password plain text-এ সংরক্ষণ করবে না।
- API keys backend environment variables-এ রাখবে।
- `.env` এবং private uploads Git-এ commit করবে না।
- Upload করা document ও OCR text-এর access সীমিত রাখবে।
- Audit log-এ action, timestamp ও relevant record ID রাখবে; অপ্রয়োজনীয় ব্যক্তিগত তথ্য নয়।

Verification screen-এ তিনটি ধারণা আলাদা রাখবে:

- File integrity: ফাইলটি আগের সংরক্ষিত ফাইলের সঙ্গে hash অনুযায়ী মেলে কি না।
- Data consistency: sample reference-এর সঙ্গে তথ্য মেলে কি না।
- Legal ownership verification: উপযুক্ত official authority/source ছাড়া এটি নিশ্চিত করা যাবে না।

## 9. Testing ও gitlab CI/CD

Hackathon-এর demo শুধু সুন্দর দেখালেই হবে না—মূল flow কাজ করছে কি না, সেটিও প্রমাণ করতে হবে।

| Test level          | কী পরীক্ষা করবে                                      |
| ------------------- | ---------------------------------------------------- |
| Unit testing        | Field validation, hash generation, status transition |
| API testing         | Upload, OCR, record retrieval, invalid requests      |
| Integration testing | React → FastAPI → database flow                      |
| OCR evaluation      | Known sample text বনাম extracted text                |
| Security checks     | Invalid file, oversized file, unauthorized access    |
| Build checks        | Frontend build ও backend tests                       |
| Manual testing      | Mobile/desktop UI এবং full demo flow                 |

### Local commands

Frontend:

```
cd frontend
npm install
npm run dev
npm run build
```

Backend:

```
cd backend
python -m venv .venv
```

Windows PowerShell:

```
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend test:

```
pytest
```

Frontend test:

```
npm run test
```

`npm run test` চালানোর আগে `package.json`-এ test script এবং সংশ্লিষ্ট testing packages configure করতে হবে।

### Git workflow

```
git checkout -b feature/document-upload
git add .
git commit -m "feat: add document upload flow"
git push -u origin feature/document-upload
```

এরপর gitlab Pull Request দিয়ে review করে `main` branch-এ merge করবে। gitlab Actions-এ frontend build, backend test ও basic lint checks চালাতে পারো।

## 10. Development roadmap — কোন কাজ আগে করবে?

সব feature একসঙ্গে শুরু করলে project অসম্পূর্ণ থাকার ঝুঁকি আছে। তাই এই sequence অনুসরণ করো।

Phase 1 — Planning & Setup

Day 1

- gitlab repository তৈরি
- README, `.gitignore`, `.env.example`
- React/Vite frontend ও FastAPI backend setup
- Figma-তে dashboard wireframe
- Sample data format নির্ধারণ

Phase 2 — Frontend UI

Days 2–3

- Dashboard ও navigation
- Document upload page
- OCR result preview
- Record details ও status badge
- Responsive layout

Phase 3 — Working P1 Prototype

Days 4–6

- FastAPI upload endpoint
- OpenCV preprocessing
- Bengali OCR integration
- Extracted fields display ও correction
- Database persistence

Phase 4 — P2 Verification

Days 7–8

- Document hash
- Sample record matching
- QR-based lookup
- Verification result ও audit trail

Phase 5 — P4 Workflow

Days 9–10

- Demo mutation application
- Status transitions
- Reviewer comments
- Timeline ও application tracking

Phase 6 — Testing & Presentation

Days 11–12

- Bug fixes ও API tests
- gitlab Actions
- Deployment
- README ও screenshots
- Demo script, pitch deck ও backup demo

এটি আনুমানিক ১২ দিনের পরিকল্পনা, নির্দিষ্ট deadline নয়। Team size, OCR accuracy এবং deployment সমস্যা অনুযায়ী সময় বাড়তে পারে। সময় কম হলে আগে P1-এর end-to-end flow সম্পূর্ণ করো, তারপর P2/P4 যোগ করো।

## 11. Deployment plan

[Vercel Logo PNG Vector (SVG) Free Download](https://images.openai.com/static-rsc-4/8TAj-zf1VCcSSsYlZU2FV-jgicMp4LL_P-wmFbyR9IoRDHWEr8znucI68J8OVBYnfpzuoVsHAQ5wQHWY9RfLOM8QGxEGWJfKfpya1kumRWPhhxAQdF-HG19aKEuZXcG5bTok40Pe5u1NVNM4gJ0hsxlLoP7r5m5EalRWYQSX2Ds?purpose=inline)

Frontend — Vercel

React app build করে deploy করবে। Production build local-এ সফল হওয়ার পর deploy করা ভালো।

[FastAPI Logo PNG Vector (SVG) Free Download](https://images.openai.com/static-rsc-4/3234HTtfzpYlSxRStZofhOPAbMcq24eqzXzCmLLM7WIVxLsZgXUEDAHX5FEZ6_pwX4f6_FFhefFmdZIf9HCiPALAISHFx3ad7X1_68DqY8SxTzcwx-svS4XGrPLCDSWT5g-kyGw2JwSjoIP_469N7hdrYI7MqKc-P4NvzXiUa8U?purpose=inline)

Backend — Python hosting

FastAPI app, প্রয়োজনীয় Python dependencies এবং Tesseract Bengali language data সমর্থন করে—এমন hosting বেছে নেবে। শুধু Python সমর্থন করলেই OCR dependencies পাওয়া যাবে, এমন নয়।

[MongoDB |  MACH Alliance](https://images.openai.com/static-rsc-4/e-iklIvqQwxpybFskVZYnEDrkbWTU2sFq3YBiDAAqrIJEl4USNmLn9PAjM8ZWCh3A2refCeLNoXQsmfTfa9tKFhPkt_D1qT3z86Fbkuz6551QiP3RJFJZbShSkviE6hkPkr5BRTwt96cjKkblsmQooxRl6eUWh52gvUUxzaxNxE?purpose=inline)

Database — MongoDB Atlas বা উপযুক্ত MongoDB host

Database credentials environment variables-এ রাখবে। Public access অপ্রয়োজনে চালু করবে না।

Deployment-এর সময় মনে রাখবে:

- Frontend-এর API URL environment variable থেকে নেবে।
- Backend-এ CORS শুধু প্রয়োজনীয় frontend origin-এর জন্য configure করবে।
- Production-এ debug mode বন্ধ রাখবে।
- Uploaded files-এর জন্য private storage ও retention policy নির্ধারণ করবে।
- Free hosting-এর sleep/CPU/memory limit OCR performance-এ প্রভাব ফেলতে পারে—আগে পরীক্ষা করবে।

## 12. Coding tools ও team collaboration

| Tool                | ব্যবহার                                     |
| ------------------- | ------------------------------------------- |
| VS Code             | মূল coding environment                      |
| Git + gitlab        | Version control ও collaboration             |
| gitlab Issues       | Feature ও bug tracking                      |
| gitlab Projects     | Task board                                  |
| Figma               | UI/UX design ও prototype                    |
| Postman             | API testing                                 |
| MongoDB Compass     | Database inspect করা                        |
| Swagger UI          | Backend API documentation                   |
| gitlab Actions      | Automated build ও tests                     |
| AI coding assistant | Boilerplate, debugging ও code review সহায়তা |

n8n তোমার জানা আছে, কিন্তু এই project-এর core workflow n8n-নির্ভর করার প্রয়োজন নেই। আগে React → FastAPI → OCR → database flow সরাসরি তৈরি করো। সময় থাকলে পরে notification বা demo automation-এ n8n যোগ করা যেতে পারে।

### Team-এ কাজ ভাগ করলে

- Member 1: React UI, dashboard, upload ও result display
- Member 2: FastAPI, OCR pipeline ও database
- Member 3: Verification logic, mutation workflow ও testing
- Member 4 (থাকলে): Integration, documentation, QA ও presentation

টিম ছোট হলে একজন একাধিক দায়িত্ব নিতে পারবে। API contract আগে ঠিক করে নিলে আলাদা branch-এ কাজ করা সহজ হবে।

## 13. README-তে কী কী থাকবে?

`README.md`-কে project-এর official documentation হিসেবে ধরবে।

1. Project title ও logo
2. Problem statement ও project motivation
3. Objectives ও proposed solution
4. Feature list — কোনটি implemented, কোনটি planned
5. Architecture diagram
6. Technology stack
7. Repository structure
8. Local installation ও run instructions
9. Environment variables-এর তালিকা—কোনো secret value নয়
10. API endpoints
11. Sample data policy ও limitations
12. Test instructions ও results
13. Deployment URL ও screenshots
14. Team members ও contributions
15. AI coding assistant/LLM ব্যবহার করলে তার disclosure
16. License ও acknowledgements

AI-generated code ব্যবহার করলে team কীভাবে তা review ও test করেছে, সেটিও সংক্ষেপে উল্লেখ করতে পারো। Hackathon-এর নির্দিষ্ট rules থাকলে সেগুলো অগ্রাধিকার দেবে।

## 14. Demo-তে বিচারকদের কী দেখাবে?

একটি ছোট কিন্তু কাজ করা scenario প্রস্তুত রাখো।

1. একটি synthetic land document upload করো।
2. OCR-এর মাধ্যমে text ও structured fields বের করো।
3. ভুল থাকলে manually correct করে sample record save করো।
4. Document hash ও sample matching দিয়ে verification screen দেখাও।
5. একটি demo mutation application তৈরি করে status পরিবর্তন দেখাও।
6. Audit history, test results এবং known limitations দেখাও।

যদি internet বা OCR demo-তে ব্যর্থ হয়, তাহলে preprocessed synthetic sample ও saved OCR output দিয়ে backup demonstration রাখবে। তবে backup output-কে live OCR result বলে উপস্থাপন করবে না।

## 15. আজ থেকেই কাজ শুরু করার checklist

## Initial setup checklist

0/8 complete

gitlab repository তৈরি

terratrust-landtech-ecosystem

README ও .gitignore যোগ করা

Secrets, virtual environments ও build outputs বাদ দাও

Frontend initialize করা

React + TypeScript + Vite + Tailwind CSS

Backend initialize করা

FastAPI + virtual environment + requirements.txt

Health endpoint তৈরি

GET /api/v1/health

Sample document ও field schema ঠিক করা

শুধু synthetic বা অনুমোদিত data

Dashboard ও upload UI তৈরি

প্রথমে static UI, তারপর API integration

OCR proof of concept

একটি Bengali sample document দিয়ে পরীক্ষা

&#x20;Copy checklist

## আমার final recommendation

TerraTrust-এর জন্য এই চারটি সিদ্ধান্ত এখনই স্থির রাখো:

- Repository: `terratrust-landtech-ecosystem`
- Frontend: React + TypeScript + Tailwind CSS
- Backend: Python + FastAPI
- First milestone: একটি synthetic Bengali land document upload করে OCR output-কে editable structured record হিসেবে দেখানো।

এখনই সব module বা AI feature তৈরি করতে যেও না। প্রথমে একটি feature upload থেকে result পর্যন্ত কাজ করাও। সেটি সফল হলে একই architecture ব্যবহার করে verification এবং mutation workflow যোগ করা অনেক সহজ হবে।