# 🚀 TerraTrust: Future Features & Nationwide Expansion Roadmap

**System:** TerraTrust — LandTech Ecosystem  
**Scope:** Post-Hackathon Expansion & Future Problem Statements (P3, P5, Nationwide Integration)  

---

## 1. Problem Statement 3: Fraud & Double-Selling Detection [P3]

### Objective
Prevent bad actors from selling the same land parcel multiple times to different buyers, or attempting rapid suspicious transactions before mutation is recorded.

### Architecture Integration
Because TerraTrust stores structured land records (`land_records`) and active applications (`mutation_applications`) in MongoDB, the P3 module will be implemented as an analytical service:
- **Duplicate Transfer Detection Engine:** When a new deed or mutation is initiated, the engine queries for uncompleted mutations or active deeds for that specific `(mouza, khatian_number, dag_number)`.
- **Rapid Transfer Velocity Alert:** Flags any plot transferred more than twice within a 6-month timeframe for enhanced surveyor inspection.
- **Ownership Share Balance Verifier:** Ensures total sold shares do not exceed the original seller's verified share (`১.০০০০` or `১৬ আনা`).

```
Target Endpoint: POST /api/v1/fraud/check-transfer
Target UI Feature: Fraud Risk Badge & Discrepancy Breakdown modal
```

---

## 2. Problem Statement 5: Citizen Pre-Purchase Verification [P5]

### Objective
A public "Check Before You Buy" (কেনার আগে যাচাই করুন) portal allowing ordinary citizens to search and evaluate any land plot prior to signing an agreement or paying earnest money.

### Architecture Integration
- **Public Search Service:** Allows searching by District, Upazila, Mouza, and Dag Number.
- **Land Health Card (জমির স্বাস্থ্য সনদ):**
  - Chain of Title history (CS ➔ SA ➔ RS ➔ BS progression).
  - Encumbrance & Pending Dispute status.
  - Khas (Government Owned) / Forest / Waterbody / Acquisition restriction status.
- **Printable Buyer Advisory Report:** Generates a structured checklist of recommended documents to collect from the seller.

```
Target Endpoint: GET /api/v1/public/parcels/search?district=...&mouza=...&dag=...
Target UI Feature: Dedicated Public Search Portal (`/citizen-check`)
```

---

## 3. Nationwide Rollout & Enterprise Production Blueprint

### Phase 1: Upazila Level Field Pilot (6 Months)
- Deploy TerraTrust in 2 pilot Upazilas (e.g. Savar and Kaliakair).
- Dual-run alongside existing manual paper processes to measure time savings and error reduction.

### Phase 2: Interoperability with Bangladesh National Portal (Months 7–12)
- Connect with National ID (NID) verification APIs for authenticated citizen identity.
- Establish secure webhook endpoints with Sub-Registry offices and the Ministry of Land e-Mutation service (`mutation.land.gov.bd`).

### Phase 3: High Availability & Data Security
- Transition MongoDB to dedicated government cloud (e.g., Bangladesh National Data Center / BNDA compliance).
- Implement role-based access control (RBAC) with hardware security key (FIDO2) authentication for Land Officers.
