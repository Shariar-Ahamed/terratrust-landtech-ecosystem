/**
 * TerraTrust LandTech Ecosystem — Human-in-the-Loop Review State & Validation Module
 * Manages Step 5 review workflow, validation flags, checklist verification, and confirmation gating.
 */

import {
  type CandidateFormData,
  type AutoFilledFieldMap,
  type CandidateScalarKey,
  CANDIDATE_SCALAR_KEYS,
} from './ocrFieldMapper.ts';

export type LocalReviewStatus = 'PENDING_OCR' | 'NEEDS_REVIEW' | 'IN_REVIEW' | 'USER_CONFIRMED';

export type ReviewChecklistKey =
  | 'survey_type'
  | 'khatian_number'
  | 'dag_number'
  | 'mouza'
  | 'jl_number'
  | 'land_area'
  | 'owner_name'
  | 'owner_nid';

export type ReviewChecklist = Record<ReviewChecklistKey, boolean>;

export const INITIAL_REVIEW_CHECKLIST: ReviewChecklist = {
  survey_type: false,
  khatian_number: false,
  dag_number: false,
  mouza: false,
  jl_number: false,
  land_area: false,
  owner_name: false,
  owner_nid: false,
};

export interface FieldValidationFlag {
  field: CandidateScalarKey;
  severity: 'warning' | 'error';
  messageBn: string;
  messageEn: string;
}

export interface FieldModificationState {
  isModified: boolean;
  origin: 'OCR' | 'MANUAL' | 'EMPTY';
  originalValue: string;
  currentValue: string;
}

export type FieldModificationMap = Record<CandidateScalarKey, FieldModificationState>;

/**
 * Validates candidate fields for missing, empty, or suspicious values.
 * Flags fields that warrant human reviewer inspection.
 */
export function validateCandidateFields(
  formData: CandidateFormData
): FieldValidationFlag[] {
  const flags: FieldValidationFlag[] = [];

  // 1. Survey Type Check
  if (!formData.survey_type || !formData.survey_type.trim()) {
    flags.push({
      field: 'survey_type',
      severity: 'error',
      messageBn: 'জরিপ প্রজন্ম (Survey Type) নির্বাচন করা হয়নি।',
      messageEn: 'Survey Era is missing.',
    });
  }

  // 2. Khatian Number Check
  const khatian = (formData.khatian_number || '').trim();
  if (!khatian) {
    flags.push({
      field: 'khatian_number',
      severity: 'error',
      messageBn: 'খতিয়ান নম্বর অনুপস্থিত। মূল স্ক্যান দেখে ইনপুট দিন।',
      messageEn: 'Khatian number is missing.',
    });
  } else if (!/^\d+$/.test(khatian)) {
    flags.push({
      field: 'khatian_number',
      severity: 'warning',
      messageBn: 'খতিয়ান নম্বরে সন্দেহজনক অ-সংখ্যাযুক্ত অক্ষর থাকতে পারে।',
      messageEn: 'Khatian number contains non-numeric characters.',
    });
  }

  // 3. Dag Number Check
  const dag = (formData.dag_number || '').trim();
  if (!dag) {
    flags.push({
      field: 'dag_number',
      severity: 'error',
      messageBn: 'দাগ নম্বর অনুপস্থিত। মূল স্ক্যান দেখে ইনপুট দিন।',
      messageEn: 'Dag number is missing.',
    });
  } else if (!/^\d+$/.test(dag)) {
    flags.push({
      field: 'dag_number',
      severity: 'warning',
      messageBn: 'দাগ নম্বরে সন্দেহজনক অ-সংখ্যাযুক্ত অক্ষর থাকতে পারে।',
      messageEn: 'Dag number contains non-numeric characters.',
    });
  }

  // 4. Mouza Check
  const mouza = (formData.mouza || '').trim();
  if (!mouza) {
    flags.push({
      field: 'mouza',
      severity: 'error',
      messageBn: 'মৌজার নাম অনুপস্থিত।',
      messageEn: 'Mouza name is missing.',
    });
  }

  // 5. JL Number Check
  const jl = (formData.jl_number || '').trim();
  if (!jl) {
    flags.push({
      field: 'jl_number',
      severity: 'warning',
      messageBn: 'জে.এল. নম্বর পাওয়া যায়নি (যদি নথিতে উল্লেখ থাকে, ম্যানুয়ালি লিখুন)।',
      messageEn: 'J.L. number is missing.',
    });
  }

  // 6. Land Area Check
  const areaStr = (formData.land_area || '').trim();
  if (!areaStr) {
    flags.push({
      field: 'land_area',
      severity: 'error',
      messageBn: 'জমির পরিমাণ অনুপস্থিত।',
      messageEn: 'Land area is missing.',
    });
  } else {
    const areaNum = parseFloat(areaStr);
    if (isNaN(areaNum)) {
      flags.push({
        field: 'land_area',
        severity: 'error',
        messageBn: 'জমির পরিমাণ সঠিক সংখ্যা নয়।',
        messageEn: 'Land area is not a valid number.',
      });
    } else if (areaNum <= 0) {
      flags.push({
        field: 'land_area',
        severity: 'warning',
        messageBn: 'জমির পরিমাণ শূন্য (০) বা ঋণাত্মক; যাচাই প্রয়োজন।',
        messageEn: 'Land area is zero or negative; inspection needed.',
      });
    } else if (areaNum > 5000) {
      flags.push({
        field: 'land_area',
        severity: 'warning',
        messageBn: 'জমির পরিমাণ অস্বাভাবিকভাবে বেশি (>৫০০০ শতক); মূল স্ক্যানের সাথে মিলান।',
        messageEn: 'Land area is unusually large (>5000 decimals).',
      });
    }
  }

  // 7. Owner Name Check
  const ownerName = (formData.owner_name || '').trim();
  if (!ownerName) {
    flags.push({
      field: 'owner_name',
      severity: 'error',
      messageBn: 'মালিকের নাম পাওয়া যায়নি। মূল স্ক্যান দেখে পূরণ করুন।',
      messageEn: 'Owner name is missing.',
    });
  }

  // 8. Owner NID Check
  const nid = (formData.owner_nid || '').trim();
  if (!nid) {
    flags.push({
      field: 'owner_nid',
      severity: 'warning',
      messageBn: 'মালিকের এনআইডি অনুপস্থিত (ঐতিহাসিক রেকর্ডে প্রযোজ্য নাও হতে পারে)।',
      messageEn: 'Owner NID is missing (may not apply to historical deeds).',
    });
  } else if (nid.length < 10 || nid.length > 17) {
    flags.push({
      field: 'owner_nid',
      severity: 'warning',
      messageBn: 'এনআইডি নম্বরের দৈর্ঘ্য স্বাভাবিকের চেয়ে ভিন্ন (১০ থেকে ১৭ ডিজিট প্রত্যাশিত)।',
      messageEn: 'NID length is atypical (expected 10 to 17 digits).',
    });
  }

  return flags;
}

/**
 * Computes modification status by comparing current values to the original snapshot at OCR time.
 */
export function computeFieldModifications(
  currentFormData: CandidateFormData,
  originalExtractedFormData: CandidateFormData | null,
  autoFilledMap: AutoFilledFieldMap
): {
  modificationMap: FieldModificationMap;
  modifiedCount: number;
} {
  const allKeys = CANDIDATE_SCALAR_KEYS;
  const modificationMap = {} as FieldModificationMap;
  let modifiedCount = 0;

  for (const key of allKeys) {
    const isAutoFilled = Boolean(autoFilledMap[key]);
    const rawOrig = originalExtractedFormData ? (originalExtractedFormData as any)[key] : '';
    const rawCurr = (currentFormData as any)[key] || '';
    const originalVal = typeof rawOrig === 'string' ? rawOrig : String(rawOrig || '');
    const currentVal = typeof rawCurr === 'string' ? rawCurr : String(rawCurr || '');

    let origin: 'OCR' | 'MANUAL' | 'EMPTY' = 'EMPTY';
    if (isAutoFilled) {
      origin = 'OCR';
    } else if (currentVal.trim() !== '') {
      origin = 'MANUAL';
    }

    // A field is modified if it originally came from OCR and was changed,
    // or if the user entered/changed a value relative to the original snapshot
    const isModified = Boolean(originalExtractedFormData && originalVal !== currentVal);

    if (isModified) {
      modifiedCount++;
    }

    modificationMap[key] = {
      isModified,
      origin,
      originalValue: originalVal,
      currentValue: currentVal,
    };
  }

  return { modificationMap, modifiedCount };
}

/**
 * Checks if the review workflow conditions are met to transition to USER_CONFIRMED.
 * Requirements:
 * 1. User has checked the explicit review acknowledgment statement.
 * 2. Critical checklist items (survey type, khatian, dag, mouza, land area, owner name) are verified.
 */
export function canConfirmReview(
  checklist: ReviewChecklist,
  acknowledged: boolean
): {
  canConfirm: boolean;
  missingChecks: ReviewChecklistKey[];
} {
  const criticalKeys: ReviewChecklistKey[] = [
    'survey_type',
    'khatian_number',
    'dag_number',
    'mouza',
    'land_area',
    'owner_name',
  ];

  const missingChecks: ReviewChecklistKey[] = criticalKeys.filter(
    (key) => !checklist[key]
  );

  const canConfirm = acknowledged && missingChecks.length === 0;

  return { canConfirm, missingChecks };
}
