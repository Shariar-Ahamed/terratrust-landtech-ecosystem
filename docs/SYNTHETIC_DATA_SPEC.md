# 📊 SYNTHETIC LAND RECORDS DATA SPECIFICATION

**Compliance Authority:** LandTech 2026 Rulebook (Section 8 — Data, Privacy & Security Rules)  
**Strict Prohibition:** NO real citizen data (real NIDs, real names, real phone numbers, real land parcels).  
**Approach:** 100% Synthetic, authentic-looking dummy records reflecting Bangladesh land registry patterns.

---

## 1. Survey Generations Covered

| Survey Type | Period | Description | Bangla Term |
|---|---|---|---|
| **CS** | 1888–1940 | Cadastral Survey (British India era baseline) | সিএস (ক্যাডাস্ট্রাল সার্ভে) |
| **SA** | 1956–1963 | State Acquisition Survey (East Pakistan era) | এসএ (স্টেট অ্যাকুইজিশন) |
| **RS** | 1962–1985 | Revisional Survey (Ground verification) | আরএস (রিভিশনাল সার্ভে) |
| **BS / City** | 1990–Present | Bangladesh Survey / Dhaka City Survey | বিএস / সিটি জরিপ |

---

## 2. Geographical Hierarchy (Synthetic Locations)

To make demonstrations feel completely realistic without exposing actual citizen parcels:
- **District 1 (ঢাকা):**
  - Upazila: সাভার | Mouza: বিরুলিয়া (J.L. No: 42)
  - Upazila: মিরপুর | Mouza: পাইকপাড়া (J.L. No: 18)
- **District 2 (গাজীপুর):**
  - Upazila: কালিয়াকৈর | Mouza: চন্দ্রা (J.L. No: 77)
  - Upazila: জয়দেবপুর | Mouza: সালনা (J.L. No: 31)
- **District 3 (সিলেট):**
  - Upazila: সিলেট সদর | Mouza: কুমারগাঁও (J.L. No: 12)

---

## 3. Land Measurement & Share Systems
1. **Area Units:**
   - একর (Acre) & শতক/ডেসিমেল (Decimal / Shotok).
   - `১ একর = ১০০ শতক`.
2. **Share Systems:**
   - **Modern Decimal Share:** Total ownership normalized to `১.০০০০` (1.0000).
   - **Historical Anna-Ganda System:** Total ownership represented as ১৬ আনা (16 Annas = 1 Full Plot).
   - *Example:* ২ জন অংশীদার প্রত্যেকের ৮ আনা = `০.৫০০০` অংশ = ৫০ শতকের জমিতে ২৫ শতক।

---

## 4. Synthetic Personas (Strictly Fictitious)
All names, NID numbers, and addresses are strictly synthetic and generated according to a mock standard:
- **Prefix Standard for Dummy NIDs:** `SYNTH-NID-XXXXXXXXXX` (Clearly marked synthetic).
- **Fictitious Personas:**
  - `মোঃ রফিকুল ইসলাম (কাল্পনিক NID: SYNTH-NID-1980010101)`
  - `মোছাঃ শাহিদা বেগম (কাল্পনিক NID: SYNTH-NID-1985020202)`
  - `আব্দুল মান্নান খান (কাল্পনিক NID: SYNTH-NID-1972030303)`
  - `ফারহানা আক্তার (কাল্পনিক NID: SYNTH-NID-1994040404)`

---

## 5. Seed Dataset Inventory

Our synthetic database seed (`backend/data/seed_records.json`) will contain:
1. **12+ Synthetic Khatians:** Covering CS, SA, RS, and BS survey generations with connected lineages (e.g., CS Khatian 102 ➔ SA Khatian 240 ➔ RS Khatian 512).
2. **8+ Synthetic Deeds:** Registered deeds with complete seller, buyer, plot, boundary (চৌহদ্দি), and registration office stamps.
3. **6+ Pre-Configured e-Mutation Cases:** Covering each stage of the workflow (`SUBMITTED`, `TAHSILDAR_REVIEW`, `HEARING_NOTICE`, `MUTATED_COMPLETED`) to enable seamless live demonstrations.
