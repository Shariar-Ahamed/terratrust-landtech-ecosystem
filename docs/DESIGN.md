# 🎨 TerraTrust: Bangladesh Civic-Tech UI/UX Design System

**Target Aesthetic:** Credible, professional, Bangladesh-inspired Civic Technology platform.  
**Inspiration:** Contemporary e-governance standards, official Land Ministry portals (with clean modern refinement), and accessible public service dashboards.  
**Strict Prohibition:** No generic AI-generated dark neon themes, floating blobs, random gradients, emojis as UI icons, or fabricated statistics.

---

## 1. Color Palette & Design Tokens

TerraTrust uses a restrained, high-contrast, Bangladesh-inspired palette centered on forest green, soft mint, clean white, and neutral slate.

```css
:root {
  /* Primary Green Palette */
  --color-primary: #176B45;        /* Deep Forest Green (Action buttons, active tabs, header accent) */
  --color-primary-hover: #125638;  /* Darkened Green for hover states */
  --color-primary-light: #E8F4EC;  /* Soft Mint Tint (Badges, active item backgrounds) */
  --color-primary-dark: #0F3F29;   /* Deep Evergreen for emphasized text */

  /* Surface & Background */
  --color-page-bg: #F6F9F6;        /* Subtle Off-White/Sage Page Canvas */
  --color-surface: #FFFFFF;        /* Pure White Cards and Form Containers */
  --color-surface-hover: #F0F4F1;  /* Subtle card/row hover tint */
  --color-border: #DCE6DE;         /* Muted Slate-Green Borders */
  --color-border-focus: #176B45;   /* Focus outline ring */

  /* Typography Colors */
  --color-text: #24332A;           /* Deep Charcoal-Slate (Maximum readability) */
  --color-muted: #66736A;          /* Neutral Muted Green-Grey (Subtitles, labels, helpers) */

  /* Status Colors (Used Sparingly & Deliberately) */
  --color-success: #1E824C;        /* Verified, Approved, Consistent */
  --color-success-bg: #EAF5ED;
  --color-warning: #B25E00;        /* In Review, Needs Correction, Pending */
  --color-warning-bg: #FEF7EE;
  --color-danger: #C0392B;         /* Tampered, Rejected, Security Alert */
  --color-danger-bg: #FDEDEB;
  --color-info: #1F618D;           /* Informational notices, draft status */
  --color-info-bg: #EBF5FB;
}
```

---

## 2. Typography & Bilingual Localization

TerraTrust provides first-class bilingual support for **Bangla (বাংলা)** and **English**:

### 2.1 Font Stack
- **Bangla Primary:** `'Hind Siliguri'`, `'Noto Sans Bengali'`, `'Kalpurush'`, system-ui, sans-serif.
- **Latin/English:** `'Inter'`, system-ui, -apple-system, BlinkMacSystemFont, sans-serif.
- **Line Heights:** Generous line heights (`1.6` for body text, `1.3` for headings) to prevent Bangla vowel marks (হ্রস্ব-ই কার, দীর্ঘ-ঈ কার, য-ফলা) from clipping.

### 2.2 Authentic LandTech Terminology
| English Term | Standard Bengali (বাংলা) | UI Usage |
|---|---|---|
| Land Record | ভূমি রেকর্ড | Section headers, table columns |
| Khatian Number | খতিয়ান নম্বর | Identification badges |
| Dag / Plot Number | দাগ নম্বর | Parcel identifiers |
| Mouza & J.L. No | মৌজা ও জে.এল. নং | Geographical hierarchy |
| Ownership Share | অংশ / হিস্যা | Share calculations (e.g. ০.৫০০০) |
| Digitization | ডিজিটাইজেশন | P1 Module title |
| Verification | নথি যাচাইকরণ | P2 Module title |
| Mutation | নামজারি | P4 Module title |
| Status: Approved | অনুমোদিত | State badges |
| Status: In Review | তদন্তাধীন / পর্যালোচনায় | State badges |
| Status: Tampered | জাল / পরিবর্তিত | Alert banners |

---

## 3. Information Architecture & Layout Conventions

1. **Top Civic Header:**
   - Left: Platform Name (TerraTrust) + Tagline ("Smarter Land • Safer Future") + Bengali Subtitle ("ডিজিটাল ভূমি সেবা ইকোসিস্টেম").
   - Center/Right: Prototype Disclaimer Badge ("গবেষণা প্রোটোটাইপ • কৃত্রিম নমুনা ডেটা"), Language Switcher (`EN` / `বাং`), System Status Indicator (API Connected / Offline).
2. **Left Navigation Sidebar (Desktop):**
   - Dashboard (ড্যাশবোর্ড)
   - Record Digitization (রেকর্ড ডিজিটাইজেশন [P1])
   - Document Verification (নথি যাচাইকরণ [P2])
   - e-Mutation Workflow (ই-নামজারি কর্মপ্রবাহ [P4])
   - Audit Ledger (অডিট লেজার)
   - Documentation & Setup (ডকুমেন্টেশন)
3. **Structured Working Areas:**
   - Clear Breadcrumbs (`হোম / ডিজিটাইজেশন / নতুন নথি আপলোড`).
   - Action-oriented page headers with concise instructions.
   - Side-by-side verification and inspection layouts (left: document scan preview; right: extracted editable form fields).
4. **Mandatory Prototype Watermark on Generated Documents:**
   - Any generated printable DCR, Khatian, or Mutation certificate features an unambiguous watermark:
     `DEMO PROTOTYPE ONLY • NOT AN OFFICIAL GOVERNMENT DOCUMENT`

---

## 4. Anti-Pattern Checklist (What TerraTrust Avoids)
- ❌ **No glowing neon cards or cyber-punk aesthetics.**
- ❌ **No fake government logos or seals that deceive citizens into believing this is an official ministry portal.**
- ❌ **No emoji icons in place of professional SVG vector icons.**
- ❌ **No empty filler lorem-ipsum paragraphs.**
- ❌ **No fake statistics presented as real national land data.**
