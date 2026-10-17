import type { LandRecord, RegisteredDeed, MutationApplication, AuditLogEntry, SystemHealth } from '../types';

export const initialLandRecords: LandRecord[] = [
  {
    record_id: 'DEMO-LR-0001',
    survey_type: 'RS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '42',
    khatian_number: '512',
    dag_number: '205',
    land_type: 'নাল',
    land_area: {
      value: 24.50,
      unit: 'decimal'
    },
    ownership_share: '1.0000',
    owners: [
      {
        name: 'মোঃ রফিকুল ইসলাম',
        father_name: 'মরহুম আব্দুল জলিল',
        nid: 'SYNTH-NID-1980010101',
        share: '1.0000'
      }
    ],
    previous_khatian_ref: 'SA-240',
    sha256_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    verification_status: 'VERIFIED',
    last_updated: '2026-10-11T10:00:00Z',
    review_status: 'REVIEWED_AND_CONFIRMED'
  },
  {
    record_id: 'DEMO-LR-0002',
    survey_type: 'CS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '42',
    khatian_number: '102',
    dag_number: '205',
    land_type: 'নাল',
    land_area: {
      value: 48.00,
      unit: 'decimal'
    },
    ownership_share: '16 আনা',
    owners: [
      {
        name: 'করিম বক্স মণ্ডল',
        father_name: 'রহিম বক্স মণ্ডল',
        nid: 'SYNTH-NID-1920000001',
        share: '16 আনা'
      }
    ],
    previous_khatian_ref: 'ঐতিহাসিক মূল রেকর্ড (CS Baseline)',
    sha256_hash: '4a5b6c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef0123',
    verification_status: 'VERIFIED',
    last_updated: '2026-10-11T10:00:00Z',
    review_status: 'REVIEWED_AND_CONFIRMED'
  },
  {
    record_id: 'DEMO-LR-0003',
    survey_type: 'SA',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '42',
    khatian_number: '240',
    dag_number: '205',
    land_type: 'নাল',
    land_area: {
      value: 48.00,
      unit: 'decimal'
    },
    ownership_share: '1.0000',
    owners: [
      {
        name: 'আব্দুল জলিল',
        father_name: 'করিম বক্স মণ্ডল',
        nid: 'SYNTH-NID-1955000002',
        share: '0.5000'
      },
      {
        name: 'আনোয়ার হোসেন',
        father_name: 'করিম বক্স মণ্ডল',
        nid: 'SYNTH-NID-1958000003',
        share: '0.5000'
      }
    ],
    previous_khatian_ref: 'CS-102',
    sha256_hash: '7b8c9d0e1f23456789abcdef0123456789abcdef0123456789abcdef01234567',
    verification_status: 'VERIFIED',
    last_updated: '2026-10-11T10:00:00Z',
    review_status: 'REVIEWED_AND_CONFIRMED'
  },
  {
    record_id: 'DEMO-LR-0004',
    survey_type: 'BS',
    district: 'গাজীপুর',
    upazila: 'কালিয়াকৈর',
    mouza: 'চন্দ্রা',
    jl_number: '77',
    khatian_number: '3304',
    dag_number: '819',
    land_type: 'ভিটি',
    land_area: {
      value: 15.00,
      unit: 'decimal'
    },
    ownership_share: '1.0000',
    owners: [
      {
        name: 'মোছাঃ শাহিদা বেগম',
        father_name: 'বজলুর রহমান',
        nid: 'SYNTH-NID-1985020202',
        share: '1.0000'
      }
    ],
    previous_khatian_ref: 'RS-1482',
    sha256_hash: '8c9d0e1f2a3456789abcdef0123456789abcdef0123456789abcdef012345678',
    verification_status: 'VERIFIED',
    last_updated: '2026-10-11T10:00:00Z',
    review_status: 'REVIEWED_AND_CONFIRMED'
  },
  {
    record_id: 'DEMO-LR-0005',
    survey_type: 'RS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '42',
    khatian_number: '812',
    dag_number: '315',
    land_type: 'বাড়ি',
    land_area: {
      value: 12.00,
      unit: 'decimal'
    },
    ownership_share: '1.0000',
    owners: [
      {
        name: 'মোছাঃ ফারহানা ইসলাম',
        father_name: 'মোঃ খোরশেদ আলম',
        nid: 'SYNTH-NID-1985010203',
        share: '1.0000'
      }
    ],
    previous_khatian_ref: 'SA-510',
    sha256_hash: '9a8b7c6d5e4f3a2b1c09876543210fedcba9876543210abcdef0123456789bb',
    verification_status: 'VERIFIED',
    last_updated: '2026-10-11T10:00:00Z',
    review_status: 'REVIEWED_AND_CONFIRMED'
  }
];

export const initialDeeds: RegisteredDeed[] = [
  {
    deed_number: 'DEED-2026-4401',
    sub_registry_office: 'সাভার সাব-রেজিস্ট্রি অফিস, ঢাকা',
    registration_date: '2026-09-15',
    seller: {
      name: 'মোঃ রফিকুল ইসলাম',
      nid: 'SYNTH-NID-1980010101',
      address: 'গ্রাম: বিরুলিয়া, সাভার, ঢাকা'
    },
    buyer: {
      name: 'তানভীর আহমেদ',
      nid: 'SYNTH-NID-1992050505',
      address: 'মিরপুর, ঢাকা'
    },
    plot_details: {
      district: 'ঢাকা',
      upazila: 'সাভার',
      mouza: 'বিরুলিয়া',
      jl_number: '42',
      khatian_number: '512',
      dag_number: '205',
      transferred_area: 12.00,
      unit: 'decimal'
    },
    deed_value_bdt: 2400000,
    sha256_hash: 'c5d6e7f8a90123456789abcdef0123456789abcdef0123456789abcdef012345',
    mutation_initiated: true
  },
  {
    deed_number: 'DEED-2026-8812',
    sub_registry_office: 'কালিয়াকৈর সাব-রেজিস্ট্রি অফিস, গাজীপুর',
    registration_date: '2026-08-20',
    seller: {
      name: 'মোছাঃ শাহিদা বেগম',
      nid: 'SYNTH-NID-1985020202',
      address: 'চন্দ্রা, কালিয়াকৈর, গাজীপুর'
    },
    buyer: {
      name: 'মোছাঃ নাজনীন আক্তার',
      nid: 'SYNTH-NID-1995070707',
      address: 'উত্তরা, ঢাকা'
    },
    plot_details: {
      district: 'গাজীপুর',
      upazila: 'কালিয়াকৈর',
      mouza: 'চন্দ্রা',
      jl_number: '77',
      khatian_number: '3304',
      dag_number: '819',
      transferred_area: 7.50,
      unit: 'decimal'
    },
    deed_value_bdt: 1850000,
    sha256_hash: 'f1e2d3c4b5a60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
    mutation_initiated: true
  }
];

export const initialMutations: MutationApplication[] = [
  {
    application_id: 'MUT-2026-0091',
    tracking_number: 'TT-MUT-2026-0091',
    applicant_name: 'মোছাঃ ফারহানা ইসলাম',
    applicant_nid: 'SYNTH-NID-1985010203',
    applicant_role: 'CITIZEN',
    deed_number: 'DEED-2026-4401',
    target_khatian_number: '512',
    dag_number: '205',
    mouza: 'বিরুলিয়া (সাভার)',
    proposed_area: 12.0,
    unit: 'decimal',
    status: 'APPROVED',
    submitted_at: '2026-10-17T08:00:00Z',
    payment_status: 'PAID',
    payment_amount: 1150.0,
    payment_method: 'বিকাশ (bKash)',
    payment_txn_id: 'TXN-EKPAY-2026-771920',
    payment_date: '2026-10-17T11:00:00Z',
    reviewer_comments: 'আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920',
    timeline: [
      {
        stage: 'SUBMITTED',
        timestamp: '2026-10-17T08:00:00Z',
        actor_role: 'CITIZEN',
        note: 'নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।'
      },
      {
        stage: 'IN_REVIEW',
        timestamp: '2026-10-17T09:30:00Z',
        actor_role: 'LAND_OFFICER',
        note: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।'
      },
      {
        stage: 'AWAITING_PAYMENT',
        timestamp: '2026-10-17T10:15:00Z',
        actor_role: 'APPROVING_OFFICER',
        note: 'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।'
      },
      {
        stage: 'APPROVED',
        timestamp: '2026-10-17T11:00:00Z',
        actor_role: 'CITIZEN',
        note: 'আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920'
      }
    ]
  },
  {
    application_id: 'MUT-2026-0092',
    tracking_number: 'TT-MUT-2026-0092',
    applicant_name: 'মোছাঃ শাহিদা বেগম',
    applicant_nid: 'SYNTH-NID-1985020202',
    applicant_role: 'CITIZEN',
    deed_number: 'DEED-2026-8812',
    target_khatian_number: '3304',
    dag_number: '819',
    mouza: 'চন্দ্রা (কালিয়াকৈর)',
    proposed_area: 7.5,
    unit: 'decimal',
    status: 'APPROVED',
    submitted_at: '2026-10-16T10:00:00Z',
    payment_status: 'PAID',
    payment_amount: 1150.0,
    payment_method: 'বিকাশ (bKash)',
    payment_txn_id: 'TXN-EKPAY-2026-894120',
    payment_date: '2026-10-16T14:30:00Z',
    reviewer_comments: 'আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন।',
    timeline: [
      {
        stage: 'SUBMITTED',
        timestamp: '2026-10-16T10:00:00Z',
        actor_role: 'CITIZEN',
        note: 'নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।'
      },
      {
        stage: 'IN_REVIEW',
        timestamp: '2026-10-16T12:00:00Z',
        actor_role: 'LAND_OFFICER',
        note: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা সরেজমিন তদন্ত সম্পন্ন করেছেন।'
      },
      {
        stage: 'APPROVED',
        timestamp: '2026-10-16T14:30:00Z',
        actor_role: 'CITIZEN',
        note: 'আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন।'
      }
    ]
  },
  {
    application_id: 'MUT-2026-0094',
    tracking_number: 'TT-MUT-2026-0094',
    applicant_name: 'MD Shariar Ahamed Ripon',
    applicant_nid: 'SYNTH-NID-1985010203',
    applicant_role: 'CITIZEN',
    deed_number: 'DEED-2026-4401',
    target_khatian_number: '512',
    dag_number: '205',
    mouza: 'Birulia',
    proposed_area: 12.0,
    unit: 'decimal',
    status: 'APPROVED',
    submitted_at: '2026-10-17T09:40:44.064570+00:00',
    payment_status: 'PAID',
    payment_amount: 1150.0,
    payment_method: 'bKash',
    payment_txn_id: 'TXN-INSTANT-360720',
    payment_date: '2026-10-17T09:45:41.358Z',
    reviewer_comments: 'Applicant successfully paid BDT 1,150 government DCR fee via bKash. Transaction ID: TXN-INSTANT-360720',
    timeline: [
      {
        stage: 'SUBMITTED',
        timestamp: '2026-10-17T09:40:44.064570+00:00',
        actor_role: 'CITIZEN',
        note: 'আবেদন দাখিল করা হয়েছে। দলিল রেফারেন্স: DEED-2026-4401'
      },
      {
        stage: 'APPROVED',
        timestamp: '2026-10-17T09:45:42.318095+00:00',
        actor_role: 'CITIZEN',
        note: 'Applicant successfully paid BDT 1,150 government DCR fee via bKash. Transaction ID: TXN-INSTANT-360720'
      }
    ]
  },
  {
    application_id: 'MUT-2026-0095',
    tracking_number: 'TT-MUT-2026-0095',
    applicant_name: 'Arif Hasan Rakib',
    applicant_nid: 'SYNTH-NID-1985010203',
    applicant_role: 'CITIZEN',
    deed_number: 'DEED-2026-4401',
    target_khatian_number: '512',
    dag_number: '205',
    mouza: 'Birulia',
    proposed_area: 12.0,
    unit: 'decimal',
    status: 'APPROVED',
    submitted_at: '2026-10-17T09:46:45.426991+00:00',
    payment_status: 'PAID',
    payment_amount: 1150.0,
    payment_method: 'Sonali Bank e-Challan',
    payment_txn_id: 'ECH-ACLAND-347297',
    payment_date: '2026-10-17T09:47:29.969Z',
    reviewer_comments: 'AC Land verified offline treasury challan deposit of BDT 1,150, granted final approval, and released DCR certificate. Challan No: ECH-ACLAND-347297',
    timeline: [
      {
        stage: 'SUBMITTED',
        timestamp: '2026-10-17T09:46:45.426991+00:00',
        actor_role: 'CITIZEN',
        note: 'আবেদন দাখিল করা হয়েছে। দলিল রেফারেন্স: DEED-2026-4401'
      },
      {
        stage: 'APPROVED',
        timestamp: '2026-10-17T09:47:30.929390+00:00',
        actor_role: 'APPROVING_OFFICER',
        note: 'AC Land verified offline treasury challan deposit of BDT 1,150, granted final approval, and released DCR certificate. Challan No: ECH-ACLAND-347297'
      }
    ]
  },
  {
    application_id: 'MUT-2026-0096',
    tracking_number: 'TT-MUT-2026-0096',
    applicant_name: 'Monir',
    applicant_nid: 'SYNTH-NID-1985010203',
    applicant_role: 'CITIZEN',
    deed_number: 'DEED-2026-4401',
    target_khatian_number: '512',
    dag_number: '205',
    mouza: 'Birulia',
    proposed_area: 12.0,
    unit: 'decimal',
    status: 'APPROVED',
    submitted_at: '2026-10-17T12:41:03.253527+00:00',
    payment_status: 'PAID',
    payment_amount: 1150.0,
    payment_method: 'Sonali Bank e-Challan',
    payment_txn_id: 'ECH-ACLAND-251666',
    payment_date: '2026-10-17T12:41:14.128Z',
    reviewer_comments: 'AC Land verified offline treasury challan deposit of BDT 1,150, granted final approval, and released DCR certificate. Challan No: ECH-ACLAND-251666',
    timeline: [
      {
        stage: 'SUBMITTED',
        timestamp: '2026-10-17T12:41:03.253527+00:00',
        actor_role: 'CITIZEN',
        note: 'আবেদন দাখিল করা হয়েছে। দলিল রেফারেন্স: DEED-2026-4401'
      },
      {
        stage: 'APPROVED',
        timestamp: '2026-10-17T12:41:15.091154+00:00',
        actor_role: 'APPROVING_OFFICER',
        note: 'AC Land verified offline treasury challan deposit of BDT 1,150, granted final approval, and released DCR certificate. Challan No: ECH-ACLAND-251666'
      }
    ]
  }
];

export const initialAuditLogs: AuditLogEntry[] = [
  {
    record_id: 'AUD-2026-00141',
    action: 'Historical Khatian 512 OCR Verification',
    actor: 'USR-DEMO-004',
    role: 'Digitization Officer',
    timestamp: '2026-10-11 09:30:45',
    result: 'Success',
    previous_hash: '0000000000000000000000000000000000000000000000000000000000000000',
    current_hash: '8b2fa41c8802d7e9b0123456789abcdef0123456789abcdef0123456789a91c',
    integrity_status: 'Hash check passed',
    // Compatibility fields
    log_id: 'LOG-8801',
    action_type: 'OCR_EXTRACTION',
    reference_id: 'DEMO-LR-0001',
    actor_role: 'AUDITOR',
    details: 'আরএস খতিয়ান 512 সফলভাবে ওসিআর প্রক্রিয়াকরণ ও ফিল্ড নিষ্কাশন সম্পন্ন।',
    sha256_snapshot: '8b2fa41c8802d7e9b0123456789abcdef0123456789abcdef0123456789a91c'
  },
  {
    record_id: 'AUD-2026-00142',
    action: 'Land record updated',
    actor: 'USR-DEMO-008',
    role: 'Demo Officer',
    timestamp: '2026-10-11 10:42:18',
    result: 'Success',
    previous_hash: '8b2fa41c8802d7e9b0123456789abcdef0123456789abcdef0123456789a91c',
    current_hash: '3d71e2c20491ba4f76543210fedcba9876543210fedcba9876543210fedc204',
    integrity_status: 'Hash check passed',
    // Compatibility fields
    log_id: 'LOG-8802',
    action_type: 'VERIFICATION_CHECK',
    reference_id: 'DEED-2026-4401',
    actor_role: 'AC_LAND',
    details: 'সাভার সাব-রেজিস্ট্রি দলিল নং 4401 এর ডিজিটাল হ্যাশ যাচাইকরণ: অক্ষত (Match)।',
    sha256_snapshot: '3d71e2c20491ba4f76543210fedcba9876543210fedcba9876543210fedc204'
  }
];

export const defaultSystemHealth: SystemHealth = {
  status: 'healthy',
  backend_connected: true,
  database: {
    engine: 'MongoDB',
    connected: true
  },
  ocr_engine: {
    tesseract_installed: false,
    bengali_language_pack: false,
    opencv_available: true,
    status: 'OPENCV_READY_TESSERACT_OPTIONAL'
  }
};
