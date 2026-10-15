/**
 * TerraTrust LandTech Ecosystem — OCR Field Mapping and Normalization Utility
 * Maps structured backend OCR extracted_fields to candidate form fields.
 * Strictly respects backend responses without inventing synthetic data.
 */

export interface CandidateCoOwner {
  name: string;
  share: string;
  relation?: string;
  father_name?: string;
  nid?: string;
}

export interface CandidateFormData {
  record_id: string;
  survey_type: string;
  district: string;
  upazila: string;
  mouza: string;
  jl_number: string;
  khatian_number: string;
  dag_number: string;
  land_type: string;
  land_area: string;
  owner_name: string;
  father_name: string;
  owner_nid: string;
  ownership_share: string;
  co_owners?: CandidateCoOwner[];
  dag_numbers?: string[];
}

export const INITIAL_CANDIDATE_FORM: CandidateFormData = {
  record_id: '',
  survey_type: 'RS',
  district: '',
  upazila: '',
  mouza: '',
  jl_number: '',
  khatian_number: '',
  dag_number: '',
  land_type: 'নাল',
  land_area: '',
  owner_name: '',
  father_name: '',
  owner_nid: '',
  ownership_share: '1.0000',
  co_owners: [],
  dag_numbers: [],
};

export type CandidateScalarKey =
  | 'record_id'
  | 'survey_type'
  | 'district'
  | 'upazila'
  | 'mouza'
  | 'jl_number'
  | 'khatian_number'
  | 'dag_number'
  | 'land_type'
  | 'land_area'
  | 'owner_name'
  | 'father_name'
  | 'owner_nid'
  | 'ownership_share';

export type AutoFilledFieldMap = Record<CandidateScalarKey, boolean>;

export const CANDIDATE_SCALAR_KEYS: CandidateScalarKey[] = [
  'record_id',
  'survey_type',
  'district',
  'upazila',
  'mouza',
  'jl_number',
  'khatian_number',
  'dag_number',
  'land_type',
  'land_area',
  'owner_name',
  'father_name',
  'owner_nid',
  'ownership_share',
];

export interface OcrFieldMappingResult {
  formData: CandidateFormData;
  autoFilledFields: AutoFilledFieldMap;
  populatedCount: number;
  totalFieldsCount: number;
  hasExtractedFields: boolean;
}

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Converts Bengali numerals (০-৯) to standard English digits (0-9).
 * Preserves decimal points, dashes, and any non-Bengali characters.
 * Safe for null, undefined, numbers, and strings.
 */
export function normalizeBanglaDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value).trim();
  if (!str) return '';
  return str.replace(/[০-৯]/g, (char) => BENGALI_DIGITS[char] ?? char);
}

/**
 * Known backend key variations and aliases for defensive extraction.
 */
const FIELD_ALIASES: Record<CandidateScalarKey, string[]> = {
  record_id: ['record_id', 'recordId', 'id', 'rec_id'],
  survey_type: ['survey_type', 'surveyType', 'survey', 'survey_era'],
  district: ['district', 'zilla', 'district_name', 'dist'],
  upazila: ['upazila', 'thana', 'upazila_name'],
  mouza: ['mouza', 'mouza_name', 'mouzaName'],
  jl_number: ['jl_number', 'jl_no', 'jlNo', 'jl', 'j_l_no'],
  khatian_number: ['khatian_number', 'khatian_no', 'khatianNo', 'khatian', 'khatiyan_number', 'khatiyan_no'],
  dag_number: ['dag_number', 'dag_no', 'dagNo', 'dag', 'plot_number', 'plot_no'],
  land_type: ['land_type', 'landType', 'land_class', 'classification', 'jomi_shreni'],
  land_area: ['land_area', 'landArea', 'area', 'total_area', 'amount_of_land'],
  owner_name: ['owner_name', 'ownerName', 'name', 'owner', 'proprietor'],
  father_name: ['father_name', 'fatherName', 'father', 'husband_name', 'pita', 'shami', 'husband'],
  owner_nid: ['owner_nid', 'ownerNid', 'nid', 'national_id', 'owner_nid_no'],
  ownership_share: ['ownership_share', 'share', 'hissya'],
};

/**
 * Numeric field list where Bengali digit normalization is safe and appropriate.
 * Text fields (owner_name, mouza, district, upazila, land_type) are NOT normalized to protect Bengali words.
 */
const NUMERIC_FIELDS: Set<CandidateScalarKey> = new Set([
  'khatian_number',
  'dag_number',
  'jl_number',
  'land_area',
  'owner_nid',
]);

/**
 * Safely looks up a value from raw OCR dictionary by checking primary key and known aliases.
 */
function findRawValue(obj: Record<string, any>, fieldKey: CandidateScalarKey): any {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return undefined;

  const aliases = FIELD_ALIASES[fieldKey] || [fieldKey];
  for (const alias of aliases) {
    if (Object.prototype.hasOwnProperty.call(obj, alias)) {
      const val = obj[alias];
      if (val !== undefined && val !== null) {
        return val;
      }
    }
  }
  return undefined;
}

/**
 * Validates and formats an extracted value according to its field requirements.
 * Returns null if the value is missing, empty string, or invalid type.
 * Explicitly preserves valid values like 0 or 0.0.
 */
export function sanitizeFieldValue(
  fieldKey: CandidateScalarKey,
  rawValue: any
): string | null {
  if (rawValue === undefined || rawValue === null) return null;

  // Reject unexpected complex types safely
  if (typeof rawValue === 'boolean' || Array.isArray(rawValue) || (typeof rawValue === 'object' && rawValue !== null)) {
    return null;
  }

  // Handle numbers (preserve 0 and valid decimals)
  if (typeof rawValue === 'number') {
    if (Number.isNaN(rawValue)) return null;
    return String(rawValue);
  }

  // Handle strings
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (!trimmed) return null;

    if (NUMERIC_FIELDS.has(fieldKey)) {
      const normalized = normalizeBanglaDigits(trimmed);
      return normalized || null;
    }

    if (fieldKey === 'survey_type') {
      const upper = trimmed.toUpperCase();
      const validSurveys = ['CS', 'SA', 'RS', 'BS', 'CITY', 'MUTATION'];
      if (validSurveys.includes(upper)) return upper;
      // Match Bengali survey keywords if present
      if (trimmed.includes('নামজারি') || trimmed.includes('মিউটেশন')) return 'MUTATION';
      if (trimmed.includes('বিএস') || trimmed.includes('বাংলাদেশ')) return 'BS';
      if (trimmed.includes('আরএস') || trimmed.includes('রেভিনিউ')) return 'RS';
      if (trimmed.includes('এসএ') || trimmed.includes('স্টেট')) return 'SA';
      if (trimmed.includes('সিএস') || trimmed.includes('ক্যাডাস্ট্রাল')) return 'CS';
      return upper;
    }

    if (fieldKey === 'upazila') {
      return trimmed.replace(/^(?:\/সার্কেল|সার্কেল|\/circle|circle)[\s:ঃ/।|\-_–—]*/i, '').trim() || null;
    }

    if (fieldKey === 'father_name') {
      return trimmed.replace(/^(?:\/স্বামী|স্বামী|পিতা\/স্বামী|পিতা|পিং)[\s:ঃ/।|\-_–—]*/i, '').trim() || null;
    }

    // Normal text field: keep original Bengali or English text intact
    return trimmed;
  }

  // Fallback for any other primitive
  const str = String(rawValue).trim();
  return str || null;
}

/**
 * Maps backend OCR extracted_fields safely to CandidateFormData.
 * - Updates only fields that have valid extracted values.
 * - Preserves existing user-entered values for fields that are missing or empty in OCR response.
 * - Tracks which fields were auto-filled vs which require manual user entry.
 * - Does not invent demo data for absent fields.
 */
export function mapOcrFieldsToForm(
  extractedFields: Record<string, any> | null | undefined,
  currentFormData: CandidateFormData = INITIAL_CANDIDATE_FORM
): OcrFieldMappingResult {
  const allFieldKeys = CANDIDATE_SCALAR_KEYS;

  const initialAutoFilled: AutoFilledFieldMap = {
    record_id: false,
    survey_type: false,
    district: false,
    upazila: false,
    mouza: false,
    jl_number: false,
    khatian_number: false,
    dag_number: false,
    land_type: false,
    land_area: false,
    owner_name: false,
    father_name: false,
    owner_nid: false,
    ownership_share: false,
  };

  if (!extractedFields || typeof extractedFields !== 'object' || Array.isArray(extractedFields)) {
    return {
      formData: { ...currentFormData },
      autoFilledFields: initialAutoFilled,
      populatedCount: 0,
      totalFieldsCount: allFieldKeys.length,
      hasExtractedFields: false,
    };
  }

  const updatedForm: CandidateFormData = { ...currentFormData };
  const autoFilledFields: AutoFilledFieldMap = { ...initialAutoFilled };
  let populatedCount = 0;

  for (const key of allFieldKeys) {
    const rawVal = findRawValue(extractedFields, key);
    const sanitizedVal = sanitizeFieldValue(key, rawVal);

    if (sanitizedVal !== null) {
      (updatedForm as any)[key] = sanitizedVal;
      autoFilledFields[key] = true;
      populatedCount++;
    }
    // If sanitizedVal is null, updatedForm[key] remains currentFormData[key] (preserved)
  }

  // Multi-Owner Joint Khatian mapping
  const rawOwners = Array.isArray(extractedFields.co_owners) && extractedFields.co_owners.length > 0
    ? extractedFields.co_owners
    : Array.isArray(extractedFields.owners) && extractedFields.owners.length > 0
    ? extractedFields.owners
    : null;

  if (rawOwners) {
    updatedForm.co_owners = rawOwners.map((co: any) => ({
      name: String(co.name || co.owner_name || ''),
      share: String(co.share !== undefined ? co.share : co.ownership_share !== undefined ? co.ownership_share : '1.0'),
      relation: co.relation ? String(co.relation) : 'শরিক',
      father_name: co.father_name ? String(co.father_name) : '',
      nid: co.nid || co.owner_nid ? String(co.nid || co.owner_nid) : '',
    }));
  } else if (updatedForm.owner_name && (!updatedForm.co_owners || updatedForm.co_owners.length === 0)) {
    updatedForm.co_owners = [{
      name: updatedForm.owner_name,
      share: updatedForm.ownership_share || '1.0000',
      relation: 'মালিক',
      father_name: updatedForm.father_name || '',
      nid: updatedForm.owner_nid || '',
    }];
  }

  // Multi-Plot / Multi-Dag mapping
  const rawPlots = Array.isArray(extractedFields.dag_numbers) && extractedFields.dag_numbers.length > 0
    ? extractedFields.dag_numbers
    : Array.isArray(extractedFields.plots) && extractedFields.plots.length > 0
    ? extractedFields.plots.map((p: any) => p.dag_number).filter(Boolean)
    : null;

  if (rawPlots) {
    updatedForm.dag_numbers = rawPlots.map(String);
  } else if (updatedForm.dag_number && (!updatedForm.dag_numbers || updatedForm.dag_numbers.length === 0)) {
    updatedForm.dag_numbers = [updatedForm.dag_number];
  }

  return {
    formData: updatedForm,
    autoFilledFields,
    populatedCount,
    totalFieldsCount: allFieldKeys.length,
    hasExtractedFields: populatedCount > 0,
  };
}
