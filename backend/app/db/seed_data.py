"""
TerraTrust Enriched Seed Data
Adheres strictly to Hackathon Rulebook Section 8: Zero PII, 100% Synthetic Data.
Civic Bangladesh Land Administration (CS, SA, RS, BS, City Surveys & Mutations)
"""

INITIAL_USERS = [
    {
        "user_id": "USR-CITIZEN-001",
        "username": "citizen_farhana",
        "email": "citizen@terratrust.gov.bd",
        "password": "password123",
        "name": "মোছাঃ ফারহানা ইসলাম",
        "role": "CITIZEN",
        "nid": "SYNTH-NID-1985010203",
        "organization": "সাধারণ নাগরিক / জমির মালিক",
        "phone": "01700-000001"
    },
    {
        "user_id": "USR-OFFICER-002",
        "username": "officer_kamrul",
        "email": "officer@terratrust.gov.bd",
        "password": "password123",
        "name": "মোঃ কামরুল হাসান",
        "role": "LAND_OFFICER",
        "nid": "SYNTH-NID-1978051214",
        "organization": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (তহশিলদার), সাভার",
        "phone": "01700-000002"
    },
    {
        "user_id": "USR-ACLAND-003",
        "username": "acland_salma",
        "email": "acland@terratrust.gov.bd",
        "password": "password123",
        "name": "সালমা বেগম",
        "role": "APPROVING_OFFICER",
        "nid": "SYNTH-NID-1982030999",
        "organization": "সহকারী কমিশনার (ভূমি), সাভার সার্কেল",
        "phone": "01700-000003"
    },
    {
        "user_id": "USR-AUDITOR-004",
        "username": "auditor_tanvir",
        "email": "auditor@terratrust.gov.bd",
        "password": "password123",
        "name": "তানভীর আহমেদ",
        "role": "AUDITOR",
        "nid": "SYNTH-NID-1989112233",
        "organization": "সিস্টেম ও ক্রিপ্টোগ্রাফিক কমপ্লায়েন্স অডিটর",
        "phone": "01700-000004"
    },
    {
        "user_id": "USR-ADMIN-005",
        "username": "admin_system",
        "email": "admin@terratrust.gov.bd",
        "password": "password123",
        "name": "সিস্টেম অ্যাডমিনিস্ট্রেটর",
        "role": "SYSTEM_ADMIN",
        "nid": "SYNTH-NID-1990001122",
        "organization": "ভূমি রেকর্ড ও জরিপ অধিদপ্তর",
        "phone": "01700-000005"
    }
]

INITIAL_LAND_RECORDS = [
    {
        "record_id": "REC-CS-1888-0012",
        "survey_type": "CS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "102",
        "dag_number": "105",
        "land_type": "নাল",
        "land_area": 35.0,
        "unit": "decimal",
        "owner_name": "মরহুম আব্দুল জলিল",
        "owner_nid": "SYNTH-NID-1910010101",
        "status": "HISTORICAL",
        "extracted_date": "1888-04-12",
        "review_status": "CONFIRMED"
    },
    {
        "record_id": "REC-SA-1956-0418",
        "survey_type": "SA",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "314",
        "dag_number": "308",
        "land_type": "ভিটি",
        "land_area": 18.25,
        "unit": "decimal",
        "owner_name": "আব্দুল জলিল ও ওয়ারিশগণ",
        "owner_nid": "SYNTH-NID-1935020202",
        "status": "HISTORICAL",
        "extracted_date": "1956-11-03",
        "review_status": "CONFIRMED"
    },
    {
        "record_id": "REC-RS-1962-1482",
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "512",
        "dag_number": "502",
        "land_type": "নাল",
        "land_area": 24.5,
        "unit": "decimal",
        "owner_name": "মোঃ রফিকুল ইসলাম",
        "owner_nid": "SYNTH-NID-1980010101",
        "status": "CANONICAL",
        "extracted_date": "1962-08-20",
        "review_status": "CONFIRMED"
    },
    {
        "record_id": "REC-BS-2015-3304",
        "survey_type": "BS",
        "district": "গাজীপুর",
        "upazila": "কালিয়াকৈর",
        "mouza": "চন্দ্রা",
        "jl_number": "18",
        "khatian_number": "3304",
        "dag_number": "819",
        "land_type": "বাণিজ্যিক",
        "land_area": 50.0,
        "unit": "decimal",
        "owner_name": "ফারহানা সুলতানা",
        "owner_nid": "SYNTH-NID-1992030303",
        "status": "CANONICAL",
        "extracted_date": "2015-02-14",
        "review_status": "CONFIRMED"
    },
    {
        "record_id": "REC-CITY-2020-0901",
        "survey_type": "CITY",
        "district": "ঢাকা",
        "upazila": "মিরপুর",
        "mouza": "পাইকপাড়া",
        "jl_number": "10",
        "khatian_number": "901",
        "dag_number": "1240",
        "land_type": "বাস্তুভিটা",
        "land_area": 8.75,
        "unit": "decimal",
        "owner_name": "তানভীর আহমেদ",
        "owner_nid": "SYNTH-NID-1989112233",
        "status": "CANONICAL",
        "extracted_date": "2020-01-10",
        "review_status": "CONFIRMED"
    },
    {
        "record_id": "REC-RS-1964-0782",
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "বাড্ডা",
        "mouza": "বাড্ডা",
        "jl_number": "15",
        "khatian_number": "782",
        "dag_number": "312",
        "land_type": "নাল",
        "land_area": 16.0,
        "unit": "decimal",
        "owner_name": "বজলুর রহমান",
        "owner_nid": "SYNTH-NID-1940050505",
        "status": "CANONICAL",
        "extracted_date": "1964-06-18",
        "review_status": "CONFIRMED"
    }
]

INITIAL_DEEDS = [
    {
        "deed_number": "DEED-2026-8841",
        "registration_date": "2026-03-15",
        "sub_registry_office": "সাভার সাব-রেজিস্ট্রি অফিস, ঢাকা",
        "deed_type": "সাব-কবলা (Sale Deed)",
        "seller": {
            "name": "মোঃ রফিকুল ইসলাম",
            "nid": "SYNTH-NID-1980010101"
        },
        "buyer": {
            "name": "ফারহানা ইসলাম",
            "nid": "SYNTH-NID-1985010203"
        },
        "plot_details": {
            "district": "ঢাকা",
            "upazila": "সাভার",
            "mouza": "বিরুলিয়া",
            "jl_number": "42",
            "khatian_number": "512",
            "dag_number": "502",
            "transferred_area": 10.5
        },
        "sha256_hash": "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
        "status": "VERIFIED"
    },
    {
        "deed_number": "DEED-2026-4401",
        "registration_date": "2026-04-02",
        "sub_registry_office": "কালিয়াকৈর সাব-রেজিস্ট্রি অফিস, গাজীপুর",
        "deed_type": "দানপত্র (Gift Deed)",
        "seller": {
            "name": "ফারহানা সুলতানা",
            "nid": "SYNTH-NID-1992030303"
        },
        "buyer": {
            "name": "আহমেদ জুবায়ের",
            "nid": "SYNTH-NID-1995040404"
        },
        "plot_details": {
            "district": "গাজীপুর",
            "upazila": "কালিয়াকৈর",
            "mouza": "চন্দ্রা",
            "jl_number": "18",
            "khatian_number": "3304",
            "dag_number": "819",
            "transferred_area": 15.0
        },
        "sha256_hash": "f0e1d2c3b4a5968778695a4b3c2d1e0f0fedcba9876543210fedcba987654321",
        "status": "VERIFIED"
    },
    {
        "deed_number": "DEED-2026-9022",
        "registration_date": "2026-05-18",
        "sub_registry_office": "মিরপুর সাব-রেজিস্ট্রি অফিস, ঢাকা",
        "deed_type": "হেবা দলিল (Heba Deed)",
        "seller": {
            "name": "কাজী আব্দুল মতিন",
            "nid": "SYNTH-NID-1960010101"
        },
        "buyer": {
            "name": "তানভীর আহমেদ",
            "nid": "SYNTH-NID-1989112233"
        },
        "plot_details": {
            "district": "ঢাকা",
            "upazila": "মিরপুর",
            "mouza": "পাইকপাড়া",
            "jl_number": "10",
            "khatian_number": "901",
            "dag_number": "1240",
            "transferred_area": 5.25
        },
        "sha256_hash": "c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3",
        "status": "VERIFIED"
    },
    {
        "deed_number": "DEED-2026-FRAUD-101",
        "registration_date": "2026-06-01",
        "sub_registry_office": "সাভার সাব-রেজিস্ট্রি অফিস, ঢাকা (জাল সনদ)",
        "deed_type": "ভুয়া বিক্রয় দলিল (Forged Deed)",
        "seller": {
            "name": "অজ্ঞাত ভুয়া ব্যক্তি",
            "nid": "SYNTH-NID-0000000000"
        },
        "buyer": {
            "name": "জালিয়াতি চক্র",
            "nid": "SYNTH-NID-9999999999"
        },
        "plot_details": {
            "district": "ঢাকা",
            "upazila": "সাভার",
            "mouza": "বিরুলিয়া",
            "jl_number": "42",
            "khatian_number": "512",
            "dag_number": "502",
            "transferred_area": 30.0
        },
        "sha256_hash": "0000badbadbadbadbadbadbadbadbadbadbadbadbadbadbadbadbadbadbad0000",
        "status": "TAMPERED_ALERT"
    }
]

INITIAL_MUTATIONS = [
    {
        "application_id": "MUT-2026-0091",
        "tracking_number": "TT-MUT-2026-0091",
        "applicant_name": "ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-8841",
        "target_khatian_number": "512",
        "dag_number": "502",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 10.5,
        "status": "IN_REVIEW",
        "submitted_at": "2026-10-10T09:30:00Z",
        "reviewer_comments": "তহশিলদার তদন্ত চলছে। সরজমিন দখল যাচাই প্রক্রিয়াধীন।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-10T09:30:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদন দাখিল করা হয়েছে এবং সিন্থেটিক দলিল DEED-2026-8841 সংযুক্ত করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-11T11:15:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "বিরুলিয়া ইউনিয়ন ভূমি অফিসে নথিপত্র পর্যালোচনা শুরু হয়েছে: দখল অক্ষত।"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0084",
        "tracking_number": "TT-MUT-2026-0084",
        "applicant_name": "আহমেদ জুবায়ের",
        "applicant_nid": "SYNTH-NID-1995040404",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4401",
        "target_khatian_number": "3304",
        "dag_number": "819",
        "mouza": "চন্দ্রা (কালিয়াকৈর)",
        "proposed_area": 15.0,
        "status": "APPROVED",
        "submitted_at": "2026-10-08T14:20:00Z",
        "reviewer_comments": "সকল শর্ত পূরণ সাপেক্ষে নামজারি অনুমোদিত। নতুন জমাভাগ খতিয়ান নং 4102/বিরুলিয়া বরাদ্দকৃত।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-08T14:20:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদন দাখিল সম্পন্ন।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-09T10:00:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "মাঠ তদন্তে কোনো আপত্তি পাওয়া যায়নি।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-10T16:45:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "এসি ল্যান্ড কর্তৃক চূড়ান্ত অনুমোদন ও ডিসিআর প্রদানের আদেশ।"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0095",
        "tracking_number": "TT-MUT-2026-0095",
        "applicant_name": "তানভীর আহমেদ",
        "applicant_nid": "SYNTH-NID-1989112233",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-9022",
        "target_khatian_number": "901",
        "dag_number": "1240",
        "mouza": "পাইকপাড়া (মিরপুর)",
        "proposed_area": 5.25,
        "status": "SUBMITTED",
        "submitted_at": "2026-10-11T16:00:00Z",
        "reviewer_comments": "নতুন আবেদন দাখিল সম্পন্ন। তহশিলদার তদন্তের জন্য অপেক্ষমাণ।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-11T16:00:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নামজারি আবেদন দাখিল করা হয়েছে।"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0072",
        "tracking_number": "TT-MUT-2026-0072",
        "applicant_name": "আব্দুল জলিল ও ওয়ারিশগণ",
        "applicant_nid": "SYNTH-NID-1935020202",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-8841",
        "target_khatian_number": "314",
        "dag_number": "308",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 12.0,
        "status": "NEEDS_CORRECTION",
        "submitted_at": "2026-10-05T11:00:00Z",
        "reviewer_comments": "ওয়ারিশ সনদে নামের বানানে অসঙ্গতি পরিলক্ষিত হওয়ায় সংশোধনের নির্দেশ প্রদান করা হলো।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-05T11:00:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "NEEDS_CORRECTION",
                "timestamp": "2026-10-07T14:30:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক সংশোধনের আদেশ জারি।"
            }
        ]
    }
]

INITIAL_AUDIT_LOGS = [
    {
        "record_id": "AUD-2026-00001",
        "action": "Genesis block established",
        "actor": "USR-ADMIN-001",
        "role": "System Architect",
        "timestamp": "2026-10-11 08:00:00",
        "result": "Success",
        "previous_hash": "0000000000000000000000000000000000000000000000000000000000000000",
        "current_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "integrity_status": "Consensus Verified",
        "details": "TerraTrust ecosystem cryptographic state initialized."
    },
    {
        "record_id": "AUD-2026-00142",
        "action": "Land record updated",
        "actor": "USR-DEMO-008",
        "role": "Demo Officer",
        "timestamp": "2026-10-11 10:42:18",
        "result": "Success",
        "previous_hash": "8b2f9a1c0d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9a1c",
        "current_hash": "3d71a8f4c2049e6b1a5d8f3c7e0b2a4d6f8e0c2a4b6d8f0e2a4c6e8f0a2b4c6e",
        "integrity_status": "Hash check passed",
        "details": "Candidate fields for Khatian 512 confirmed by reviewer."
    },
    {
        "record_id": "AUD-2026-00143",
        "action": "Mutation approved & DCR clearance issued",
        "actor": "USR-ACLAND-003",
        "role": "Approving Officer",
        "timestamp": "2026-10-11 11:20:00",
        "result": "Success",
        "previous_hash": "3d71a8f4c2049e6b1a5d8f3c7e0b2a4d6f8e0c2a4b6d8f0e2a4c6e8f0a2b4c6e",
        "current_hash": "a4f8b2c1d9e0f3a5b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0",
        "integrity_status": "Consensus Verified",
        "details": "Mutation MUT-2026-0084 approved. New khatian 4102 established."
    },
    {
        "record_id": "AUD-2026-00144",
        "action": "Tamper simulation alert",
        "actor": "USR-SIM-001",
        "role": "Security Sandbox",
        "timestamp": "2026-10-11 11:55:04",
        "result": "Tamper Alert",
        "previous_hash": "a4f8b2c1d9e0f3a5b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0",
        "current_hash": "e9a8b7c6d5e4f3a2b1c09876543210fedcba9876543210abcdef0123456789aa",
        "integrity_status": "Consensus Breach Detected",
        "details": "Simulated plot area alteration on DEED-2026-FRAUD-101."
    }
]
