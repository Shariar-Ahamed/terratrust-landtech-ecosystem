# 📊 TerraTrust: Synthetic Land Records & Data Compliance Specification

**Compliance Authority:** LandTech Innovation Hackathon 2026 Rulebook (Section 8 — Data, Privacy & Security Rules)  
**Strict Mandate:** ZERO real citizen personal data (no real names, real NIDs, real phone numbers, or actual land parcel records).  
**Approach:** 100% Synthetic, authentic-looking dummy records reflecting Bangladesh land registry patterns.

---

## 1. Survey Generations Covered

| Survey Type | Period | Description | Bangla Term |
|---|---|---|---|
| **CS** | 1888–1940 | Cadastral Survey (British India era baseline) | সিএস (ক্যাডাস্ট্রাল সার্ভে) |
| **SA** | 1956–1963 | State Acquisition Survey (East Pakistan era) | এসএ (স্টেট অ্যাকুইজিশন) |
| **RS** | 1962–1985 | Revisional Survey (Ground verification & update) | আরএস (রিভিশনাল সার্ভে) |
| **BS / City** | 1990–Present | Bangladesh Survey / Dhaka City Survey (Modern) | বিএস / সিটি জরিপ |

---

## 2. Synthetic Geographical Hierarchy

To make demonstrations feel authentic without exposing actual citizen parcels, TerraTrust uses standardized synthetic locations:

- **District 1 (ঢাকা - Dhaka):**
  - Upazila: সাভার (Savar) | Mouza: বিরুলিয়া (Birulia) | J.L. No: 42
  - Upazila: মিরপুর (Mirpur) | Mouza: পাইকপাড়া (Paikpara) | J.L. No: 18
- **District 2 (গাজীপুর - Gazipur):**
  - Upazila: কালিয়াকৈর (Kaliakair) | Mouza: চন্দ্রা (Chandra) | J.L. No: 77
  - Upazila: জয়দেবপুর (Joydebpur) | Mouza: সালনা (Salna) | J.L. No: 31
- **District 3 (সিলেট - Sylhet):**
  - Upazila: সিলেট সদর (Sylhet Sadar) | Mouza: কুমারগাঁও (Kumargaon) | J.L. No: 12

---

## 3. Land Units & Ownership Share Conventions
1. **Area Units:**
   - একর (Acre) & শতক/ডেসিমেল (Decimal / Shotok).
   - Standard conversion: `১ একর = ১০০ শতক`.
2. **Share Systems:**
   - **Modern Decimal Share:** Normalized to `১.০০০০` (1.0000 = 100% plot ownership).
   - **Historical Anna System:** 16 Annas = Full Plot (`১৬ আনা = ১.০০০০ অংশ`).
   - *Example:* Two heirs owning 8 Annas each = `০.৫০০০` share = 25 decimals out of a 50-decimal plot.

---

## 4. Fictitious Personas (Strictly Synthetic)
All names, NIDs, and phone numbers are generated using synthetic prefix conventions:
- **Synthetic NID Standard:** `SYNTH-NID-XXXXXXXXXX`
- **Fictitious Personas:**
  - `মোঃ রফিকুল ইসলাম` (Dummy NID: `SYNTH-NID-1980010101` | Role: Applicant / Buyer)
  - `মোছাঃ শাহিদা বেগম` (Dummy NID: `SYNTH-NID-1985020202` | Role: Seller)
  - `আব্দুল মান্নান খান` (Dummy NID: `SYNTH-NID-1972030303` | Role: Union Land Officer)
  - `ফারহানা আক্তার` (Dummy NID: `SYNTH-NID-1994040404` | Role: Assistant Commissioner of Land)

---

## 5. Seed Dataset Inventory Structure

The backend seeds MongoDB (`land_records`, `documents`, `mutation_applications`) with:
1. **Historical Khatians (12+ Records):** Linked lineages showing land progression (e.g., CS Khatian 102 ➔ SA Khatian 240 ➔ RS Khatian 512 ➔ BS Khatian 1024).
2. **Transfer Deeds (8+ Records):** Synthetic deeds with SHA-256 digests, plot boundaries (উত্তর, দক্ষিণ, পূর্ব, পশ্চিম), and registration office stamps.
3. **Simulated e-Mutation Applications (6+ Records):** Covering all lifecycle stages (`SUBMITTED`, `IN_REVIEW`, `NEEDS_CORRECTION`, `APPROVED`, `REJECTED`) for instant live review demonstrations.
