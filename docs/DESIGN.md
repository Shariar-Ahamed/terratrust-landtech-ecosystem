# 🎨 UI/UX DESIGN SYSTEM & VISUAL GUIDELINES

**Design Philosophy:** Official Bangladesh E-Governance Standard  
**Aesthetic Theme:** Light Green & White National Portal Identity (স্মার্ট বাংলাদেশ - ভূমি সেবা)  
**Objective:** Create an authentic, ultra-crisp, trustworthy government web application that looks like a live production portal under the Ministry of Land (ভূমি মন্ত্রণালয়) — completely avoiding generic AI template styles.

---

## 1. Color Palette Tokens

The color scheme is rooted in the national identity of Bangladesh, combining deep emerald and forest greens with clean, breathable whites, crisp borders, and subtle gold accents:

```css
:root {
  /* Government Greens */
  --gov-primary: #006a4e;        /* Bangladesh National Flag Deep Green */
  --gov-primary-hover: #00523c;  /* Darker shade for active/hover */
  --gov-primary-light: #e8f5e9;  /* Soft mint background tint */
  --gov-secondary: #0d5c3a;      /* Deep Forest Green header & accents */
  --gov-accent-green: #2e7d32;   /* Success / Verified Badge Green */
  
  /* Backgrounds & Neutrals */
  --gov-bg-page: #f6faf7;        /* Ultra-light sage/mint tint page bg */
  --gov-bg-card: #ffffff;        /* Pure Crisp White card surfaces */
  --gov-bg-alt: #edf5ef;         /* Alternate row & section light bg */
  
  /* Text & Typography */
  --gov-text-title: #0f291e;     /* Deep dark green-black for primary titles */
  --gov-text-body: #2d3748;      /* Neutral slate body text */
  --gov-text-muted: #5a6a60;     /* Muted secondary labels */
  
  /* Status & Security Accents */
  --gov-gold: #c59b27;           /* Golden Seal / Official Emblem accent */
  --gov-gold-light: #fef9e7;     /* Light gold background for notice boxes */
  --gov-danger: #c5221f;         /* Red alert for Tampered/Forged Deed warning */
  --gov-danger-light: #fde8e8;   /* Light red background for tamper alert */
  --gov-warning: #d97706;        /* Orange for pending verification */
  
  /* Borders & Shadows */
  --gov-border: #d0e1d4;         /* Soft natural green border */
  --gov-border-focus: #006a4e;   /* Sharp green outline on input focus */
  --gov-shadow-sm: 0 1px 3px rgba(0, 50, 25, 0.06);
  --gov-shadow-md: 0 4px 12px rgba(0, 50, 25, 0.08);
  --gov-shadow-lg: 0 10px 25px rgba(0, 50, 25, 0.12);
}
```

---

## 2. Typography & Bilingual Interface

- **Bangla Font Family:** `'SolaimanLipi'`, `'Hind Siliguri'`, `'Noto Sans Bengali'`, sans-serif.
- **English Font Family:** `'Inter'`, system-ui, -apple-system, sans-serif.
- **Header Elements:**
  - Official Top Banner: `গণপ্রজাতন্ত্রী বাংলাদেশ সরকার | ভূমি মন্ত্রণালয়` (13px, uppercase, subtle gold/white).
  - Main Brand: **TerraTrust** | **টেরাট্রাস্ট - স্মার্ট ভূমি সেবা ইকোসিস্টেম**.
  - Dual Language Toggle: Instant Bangla (বাংলা) ↔ English (EN) switch.

---

## 3. Structural Layout & Components

### 3.1 Official Government Top Banner
- Features the Bangladesh Government Seal emblem, Ministry tagline, hotline `১৬১২২` (National Land Service Hotline), and Helpdesk shortcut.

### 3.2 Main Navigation Bar
- Crisp white bar with deep green text, active indicator pill (`#e8f5e9` with `#006a4e` bold text):
  1. **হোম (Overview & Ecosystem Dashboard)**
  2. **খতিয়ান ডিজিটাইজেশন [P1] (OCR Studio)**
  3. **দলিল ও স্বত্ব প্রতিপাদন [P2] (Tamper-Proof Verification & QR)**
  4. **স্মার্ট ই-নামজারি [P4] (Sub-Registry ➔ AC Land Pipeline)**
  5. **অডিট লেজার (Immutable Ledger Chain)**
  6. **নাগরিক ট্র্যাকিং (Citizen Status Tracker)**

### 3.3 Interactive Visual Components
1. **P1 OCR Studio:**
   - Left side: High-contrast document viewport showing scanned Porcha with bounding-box overlays.
   - Right side: Clean, structured government data form with automatic confidence badges (`৯৮% নির্ভুলতা`).
2. **P2 Cryptographic Verification Station:**
   - Real-time QR Code preview.
   - **Tamper Simulation Playground:** An interactive sandbox where judges can click "Simulate Deed Tampering" to change a plot area or owner name, immediately turning the badge from **🟢 বৈধ ও অপরিবর্তিত (Verified Hash)** to **🔴 জাল দলিল শনাক্ত (Tampered Hash Mismatch)**.
3. **P4 e-Mutation Workflow Stepper:**
   - 4-step responsive stepper connecting Sub-Registry directly to AC Land:
     - `১. সাব-রেজিস্ট্রিতে নিবন্ধন সম্পন্ন` ➔ `২. তহশিলদার তদন্ত ও প্রস্তাব` ➔ `৩. এসি ল্যান্ড শুনানি ও আদেশ` ➔ `৪. নামজারি খতিয়ান ও DCR জারি`.
   - Actionable buttons to simulate officer approvals in real time.

---

## 4. Key Design Rules to Avoid "AI Template" Look
1. **No generic dark mode neon gradients** or floating purple/pink cyber shapes.
2. **Authentic Bangladesh Land terminology:** Use exact terms (খতিয়ান, পর্চা, মৌজা, জে.এল. নম্বর, দাগ নম্বর, হিস্যা, নামজারি, খারিজ, ডিসিআর, তৌজি, খাস জমি, সাব-রেজিস্ট্রি).
3. **Official Seals & Badges:** Official-looking badge seals, verified stamps, and print-ready e-Khatian layout mimicking actual Ministry forms.
4. **Real-world responsiveness:** Fluid CSS Grid and Flexbox with zero broken wrappers on standard 1080p, laptop, and mobile screens.
