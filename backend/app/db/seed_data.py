"""
TerraTrust Enriched Seed Data
Adheres strictly to Hackathon Rulebook Section 8: Zero PII, 100% Synthetic Data.
Civic Bangladesh Land Administration (CS, SA, RS, BS, City Surveys & Mutations)
"""

INITIAL_CORE_USERS = [
    {
        "user_id": "USR-CITIZEN-001",
        "username": "01711987654",
        "email": "citizen@terratrust.gov.bd",
        "password": "password123",
        "role": "CITIZEN",
        "organization": "সাধারণ নাগরিক / জমির মালিক (সাভার, ঢাকা)",
        "organization_en": "General Citizen / Landowner (Savar, Dhaka)",
        "name": "মোছাঃ ফারহানা ইসলাম",
        "name_en": "Farhana Islam",
        "phone": "01711-987654",
        "father_name": "মরহুম আব্দুল জলিল",
        "father_name_en": "Late Abdul Jalil",
        "mother_name": "ফাতেমা খাতুন",
        "mother_name_en": "Fatema Khatun",
        "marital_status": "বিবাহিত",
        "dob": "1985-04-12",
        "birth_place": "ঢাকা",
        "religion": "ইসলাম",
        "gender": "নারী",
        "nid": "SYNTH-NID-1985010203",
        "birth_reg_no": "19852690001122334",
        "blood_group": "B+",
        "occupation": "গৃহিণী ও জমির মালিক",
        "nationality": "বাংলাদেশী",
        "disability": "নেই",
        "is_expat": "না",
        "present_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা"
        },
        "permanent_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা"
        },
        "is_verified": True,
        "profile_completeness": 85
    },
    {
        "user_id": "USR-OFFICER-002",
        "username": "01819234567",
        "email": "officer@terratrust.gov.bd",
        "password": "password123",
        "role": "LAND_OFFICER",
        "organization": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (তহশিলদার)",
        "organization_en": "Union Land Assistant Officer (Tahsildar)",
        "name": "মোঃ কামরুল হাসান",
        "name_en": "Md. Kamrul Hasan",
        "phone": "01819-234567",
        "father_name": "মোঃ মাহবুবুল আলম",
        "father_name_en": "Md. Mahbubul Alam",
        "mother_name": "জাহানারা বেগম",
        "mother_name_en": "Jahanara Begum",
        "marital_status": "বিবাহিত",
        "dob": "1978-08-20",
        "birth_place": "কুমিল্লা",
        "religion": "ইসলাম",
        "gender": "পুরুষ",
        "nid": "SYNTH-NID-1978051214",
        "birth_reg_no": "19781990004455667",
        "blood_group": "A+",
        "occupation": "রাজস্ব কর্মকর্তা (ভূমি প্রশাসন)",
        "nationality": "বাংলাদেশী",
        "disability": "নেই",
        "is_expat": "না",
        "present_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "বিরুলিয়া ইউনিয়ন ভূমি অফিস কোয়ার্টার, সাভার, ঢাকা"
        },
        "permanent_address": {
            "division": "চট্টগ্রাম",
            "district": "কুমিল্লা",
            "upazila": "চৌদ্দগ্রাম",
            "post_code": "৩৫০০",
            "address_line": "গ্রাম: নোয়াপাড়া, ডাকঘর: গুণবতী, চৌদ্দগ্রাম, কুমিল্লা"
        },
        "is_verified": True,
        "profile_completeness": 95
    },
    {
        "user_id": "USR-ACLAND-003",
        "username": "01912345678",
        "email": "acland@terratrust.gov.bd",
        "password": "password123",
        "role": "APPROVING_OFFICER",
        "organization": "সহকারী কমিশনার (ভূমি) / এসি ল্যান্ড",
        "organization_en": "Assistant Commissioner (Land) / AC Land",
        "name": "সালমা বেগম",
        "name_en": "Salma Begum (BCS Admin)",
        "phone": "01912-345678",
        "father_name": "ড. মোজাম্মেল হক",
        "father_name_en": "Dr. Mozammel Haque",
        "mother_name": "সুফিয়া খাতুন",
        "mother_name_en": "Sufia Khatun",
        "marital_status": "বিবাহিত",
        "dob": "1982-11-05",
        "birth_place": "ময়মনসিংহ",
        "religion": "ইসলাম",
        "gender": "নারী",
        "nid": "SYNTH-NID-1982030999",
        "birth_reg_no": "19826190007788990",
        "blood_group": "O+",
        "occupation": "বিসিএস প্রশাসন ক্যাডার কর্মকর্তা",
        "nationality": "বাংলাদেশী",
        "disability": "নেই",
        "is_expat": "না",
        "present_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "অফিসার্স কোয়ার্টার, উপজেলা পরিষদ চত্বর, সাভার, ঢাকা"
        },
        "permanent_address": {
            "division": "ময়মনসিংহ",
            "district": "ময়মনসিংহ",
            "upazila": "সদর",
            "post_code": "২২০০",
            "address_line": "আকুয়া হাউজিং স্টেট, ময়মনসিংহ সদর, ময়মনসিংহ"
        },
        "is_verified": True,
        "profile_completeness": 100
    },
    {
        "user_id": "USR-AUDITOR-004",
        "username": "01611456789",
        "email": "auditor@terratrust.gov.bd",
        "password": "password123",
        "role": "AUDITOR",
        "organization": "সিস্টেম ও ক্রিপ্টোগ্রাফিক কমপ্লায়েন্স অডিটর",
        "organization_en": "System & Cryptographic Compliance Auditor",
        "name": "তানভীর আহমেদ",
        "name_en": "Tanvir Ahmed, CISA",
        "phone": "01611-456789",
        "father_name": "মনসুর আহমেদ",
        "father_name_en": "Mansur Ahmed",
        "mother_name": "সেলিনা আক্তার",
        "mother_name_en": "Selina Akhter",
        "marital_status": "অবিবাহিত",
        "dob": "1989-08-14",
        "birth_place": "ঢাকা",
        "religion": "ইসলাম",
        "gender": "পুরুষ",
        "nid": "SYNTH-NID-1989112233",
        "birth_reg_no": "19892690003344556",
        "blood_group": "AB+",
        "occupation": "তথ্যপ্রযুক্তি অডিট বিশেষজ্ঞ",
        "nationality": "বাংলাদেশী",
        "disability": "নেই",
        "is_expat": "না",
        "present_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "মিরপুর",
            "post_code": "১২১৬",
            "address_line": "প্লট-২৪, ব্লক-সি, মিরপুর-২, ঢাকা"
        },
        "permanent_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "মিরপুর",
            "post_code": "১২১৬",
            "address_line": "প্লট-২৪, ব্লক-সি, মিরপুর-২, ঢাকা"
        },
        "is_verified": True,
        "profile_completeness": 90
    },
    {
        "user_id": "USR-ADMIN-005",
        "username": "01552567890",
        "email": "admin@terratrust.gov.bd",
        "password": "password123",
        "role": "SYSTEM_ADMIN",
        "organization": "ভূমি রেকর্ড ও জরিপ অধিদপ্তর",
        "organization_en": "Directorate of Land Records and Survey",
        "name": "শহরিয়ার আহমেদ রিপন",
        "name_en": "Shariar Ahamed Ripon",
        "phone": "01552-567890",
        "father_name": "শামসুল হক",
        "father_name_en": "Shamsul Haque",
        "mother_name": "মমতাজ বেগম",
        "mother_name_en": "Momtaz Begum",
        "marital_status": "বিবাহিত",
        "dob": "1990-01-20",
        "birth_place": "রাজশাহী",
        "religion": "ইসলাম",
        "gender": "পুরুষ",
        "nid": "SYNTH-NID-1990001122",
        "birth_reg_no": "19908190001199887",
        "blood_group": "O+",
        "occupation": "সিস্টেম অ্যাডমিনিস্ট্রেটর",
        "nationality": "বাংলাদেশী",
        "disability": "নেই",
        "is_expat": "না",
        "present_address": {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "তেজগাঁও",
            "post_code": "১২০৮",
            "address_line": "ভূমি ভবন, ৭ম তলা, তেজগাঁও শিল্প এলাকা, ঢাকা"
        },
        "permanent_address": {
            "division": "রাজশাহী",
            "district": "রাজশাহী",
            "upazila": "বোয়ালিয়া",
            "post_code": "৬০০০",
            "address_line": "উপশহর, সেক্টর-৩, বোয়ালিয়া, রাজশাহী"
        },
        "is_verified": True,
        "profile_completeness": 100
    }
]

BANGLA_FIRST_NAMES = [
    'মোছাঃ ফারহানা', 'মোঃ রফিকুল', 'নুসরাত', 'মোঃ করিম উল্লাহ', 'তানজিলা',
    'মোঃ সাইদুর', 'আফরোজা', 'শফিকুল', 'নাজমুন', 'মোঃ আশরাফুল',
    'ফারজানা', 'কাজী এনামুল', 'সালমা', 'মোঃ জহিরুল', 'তাসলিমা',
    'মোঃ মহিউদ্দিন', 'রোকেয়া', 'আরিফ', 'শামীমা', 'মোঃ মনিরুল',
    'রওশন', 'সাইফুল', 'ফরিদা', 'মোঃ হারুনুর', 'শাহনাজ',
    'আনোয়ার', 'শিরিন', 'মোঃ বেলায়েত', 'মমতাজ', 'সোহেল',
    'নাসরিন', 'মোঃ জিল্লুর', 'পারভীন', 'মাহবুব', 'সাবিনা',
    'মোঃ লুৎফর', 'নাজমা', 'কামরুল', 'রাবেয়া', 'মোঃ আসাদুজ্জামান'
]

ENGLISH_FIRST_NAMES = [
    'Mosammat Farhana', 'Md. Rafiqul', 'Nusrat', 'Md. Karim Ullah', 'Tanjila',
    'Md. Saidur', 'Afroza', 'Shafiqul', 'Najmun', 'Md. Ashraful',
    'Farjana', 'Kazi Enamul', 'Salma', 'Md. Jahirul', 'Taslima',
    'Md. Mohiuddin', 'Rokeya', 'Arif', 'Shamima', 'Md. Monirul',
    'Rowshan', 'Saiful', 'Farida', 'Md. Harunur', 'Shahnaz',
    'Anwar', 'Shirin', 'Md. Belayet', 'Momtaz', 'Sohel',
    'Nasrin', 'Md. Zillur', 'Parvin', 'Mahbub', 'Sabina',
    'Md. Lutfor', 'Najma', 'Kamrul', 'Rabeya', 'Md. Asaduzzaman'
]

BANGLA_LAST_NAMES = [
    'ইসলাম', 'আহমেদ', 'রহমান', 'খাতুন', 'বেগম', 'চৌধুরী', 'খান', 'আলম', 'হোসেন', 'হক', 'মিয়া', 'শেখর'
]

ENGLISH_LAST_NAMES = [
    'Islam', 'Ahmed', 'Rahman', 'Khatun', 'Begum', 'Chowdhury', 'Khan', 'Alam', 'Hossain', 'Haque', 'Miah', 'Shekhar'
]

CITIZEN_UPAZILAS = ['সাভার, ঢাকা', 'ধামরাই, ঢাকা', 'কেরানীগঞ্জ, ঢাকা', 'দোহার, ঢাকা', 'নবাবগঞ্জ, ঢাকা', 'গাজীপুর সদর', 'কালিয়াকৈর, গাজীপুর', 'রূপগঞ্জ, নারায়ণগঞ্জ', 'সোনারগাঁও, নারায়ণগঞ্জ', 'মানিকগঞ্জ সদর']

CITIZEN_UPAZILAS_EN = ['Savar, Dhaka', 'Dhamrai, Dhaka', 'Keraniganj, Dhaka', 'Dohar, Dhaka', 'Nawabganj, Dhaka', 'Gazipur Sadar', 'Kaliakair, Gazipur', 'Rupganj, Narayanganj', 'Sonargaon, Narayanganj', 'Manikganj Sadar']

def generate_synthetic_citizens(count: int = 125) -> list:
    citizens = []
    for i in range(2, count + 1):
        fn_idx = (i * 7) % len(BANGLA_FIRST_NAMES)
        ln_idx = (i * 3) % len(BANGLA_LAST_NAMES)
        upz_idx = i % len(CITIZEN_UPAZILAS)
        fn_bn = BANGLA_FIRST_NAMES[fn_idx]
        ln_bn = BANGLA_LAST_NAMES[ln_idx]
        fn_en = ENGLISH_FIRST_NAMES[fn_idx]
        ln_en = ENGLISH_LAST_NAMES[ln_idx]
        upz_bn = CITIZEN_UPAZILAS[upz_idx]
        upz_en = CITIZEN_UPAZILAS_EN[upz_idx]
        num_str = str(10000000 + i * 837)[-8:]
        phone = f"017{num_str[:4]}-{num_str[4:]}"
        username = f"017{num_str}"
        nid = f"SYNTH-NID-19{70 + (i % 25)}{str(100000 + i * 47)[-6:]}"

        citizens.append({
            "user_id": f"USR-CITIZEN-{str(i).zfill(3)}",
            "username": username,
            "password": "password123",
            "role": "CITIZEN",
            "name": f"{fn_bn} {ln_bn}",
            "name_en": f"{fn_en} {ln_en}",
            "phone": phone,
            "email": f"citizen{i}@terratrust.gov.bd",
            "organization": f"সাধারণ নাগরিক / জমির মালিক ({upz_bn})",
            "organization_en": f"General Citizen / Landowner ({upz_en})",
            "nid": nid,
            "status": "ACTIVE",
            "is_verified": True
        })
    return citizens

INITIAL_USERS = INITIAL_CORE_USERS + generate_synthetic_citizens(125)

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
        "owner_name": "মোঃ একরামুল হক",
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
            "name": "মোঃ একরামুল হক",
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
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4401",
        "target_khatian_number": "512",
        "dag_number": "205",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 12.0,
        "status": "APPROVED",
        "submitted_at": "2026-10-17T08:00:00Z",
        "payment_status": "PAID",
        "payment_amount": 1150.0,
        "payment_method": "বিকাশ (bKash)",
        "payment_txn_id": "TXN-EKPAY-2026-771920",
        "payment_date": "2026-10-17T11:00:00Z",
        "reviewer_comments": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-17T08:00:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-17T09:30:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-17T10:15:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-17T11:00:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0092",
        "tracking_number": "TT-MUT-2026-0092",
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4402",
        "target_khatian_number": "512",
        "dag_number": "206",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 8.5,
        "status": "APPROVED",
        "submitted_at": "2026-10-17T07:15:00Z",
        "payment_status": "PAID",
        "payment_amount": 1150.0,
        "payment_method": "Ekpay Card",
        "payment_txn_id": "TXN-INSTANT-431302",
        "payment_date": "2026-10-17T12:31:00Z",
        "reviewer_comments": "আবেদনকারী নাগরিক কর্তৃক একপে কার্ডের মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-INSTANT-431302",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-17T07:15:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-17T08:45:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-17T10:15:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-17T12:31:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদনকারী নাগরিক কর্তৃক সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-INSTANT-431302"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0093",
        "tracking_number": "TT-MUT-2026-0093",
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4403",
        "target_khatian_number": "512",
        "dag_number": "207",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 15.0,
        "status": "APPROVED",
        "submitted_at": "2026-10-16T10:00:00Z",
        "payment_status": "PAID",
        "payment_amount": 1150.0,
        "payment_method": "বিকাশ (bKash)",
        "payment_txn_id": "TXN-EKPAY-2026-894120",
        "payment_date": "2026-10-16T14:30:00Z",
        "reviewer_comments": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-894120",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-16T10:00:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-16T12:00:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা সরেজমিন তদন্ত সম্পন্ন করেছেন।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-16T13:30:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-16T14:30:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-894120"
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
        "previous_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "current_hash": "3d71a8f4c2049e6b1a5d8f3c7e0b2a4d6f8e0c2a4b6d8f0e2a4c6e8f0a2b4c6e",
        "integrity_status": "Hash check passed",
        "details": "Candidate fields for Khatian 512 confirmed by reviewer."
    },
    {
        "record_id": "AUD-2026-00143",
        "action": "Deed verification & hash consensus check",
        "actor": "USR-ACLAND-003",
        "role": "Approving Officer",
        "timestamp": "2026-10-11 11:20:00",
        "result": "Success",
        "previous_hash": "3d71a8f4c2049e6b1a5d8f3c7e0b2a4d6f8e0c2a4b6d8f0e2a4c6e8f0a2b4c6e",
        "current_hash": "a4f8b2c1d9e0f3a5b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0",
        "integrity_status": "Consensus Verified",
        "details": "Deed DEED-2026-4401 cryptographic verification completed: intact."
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
