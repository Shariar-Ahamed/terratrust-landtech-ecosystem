import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeBanglaDigits,
  sanitizeFieldValue,
  mapOcrFieldsToForm,
  INITIAL_CANDIDATE_FORM,
} from './ocrFieldMapper.ts';

test('normalizeBanglaDigits converts Bengali numerals to English digits', () => {
  assert.strictEqual(normalizeBanglaDigits('০১২৩৪৫৬৭৮৯'), '0123456789');
  assert.strictEqual(normalizeBanglaDigits('খতিয়ান ৫১২'), 'খতিয়ান 512');
  assert.strictEqual(normalizeBanglaDigits('২৪.৫০'), '24.50');
  assert.strictEqual(normalizeBanglaDigits('100'), '100');
  assert.strictEqual(normalizeBanglaDigits('০'), '0');
  assert.strictEqual(normalizeBanglaDigits(0), '0');
  assert.strictEqual(normalizeBanglaDigits(null), '');
  assert.strictEqual(normalizeBanglaDigits(undefined), '');
  assert.strictEqual(normalizeBanglaDigits('   '), '');
});

test('sanitizeFieldValue preserves valid 0 and decimal values', () => {
  assert.strictEqual(sanitizeFieldValue('land_area', 0), '0');
  assert.strictEqual(sanitizeFieldValue('land_area', 0.0), '0');
  assert.strictEqual(sanitizeFieldValue('land_area', '০'), '0');
  assert.strictEqual(sanitizeFieldValue('land_area', '০.০০'), '0.00');
  assert.strictEqual(sanitizeFieldValue('land_area', 24.5), '24.5');
  assert.strictEqual(sanitizeFieldValue('land_area', '২৪.৫'), '24.5');
});

test('sanitizeFieldValue treats null, undefined, empty strings and unexpected types safely', () => {
  assert.strictEqual(sanitizeFieldValue('khatian_number', null), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', undefined), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', ''), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', '   '), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', true), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', false), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', { num: 123 }), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', [1, 2, 3]), null);
  assert.strictEqual(sanitizeFieldValue('khatian_number', NaN), null);
});

test('sanitizeFieldValue preserves Bengali text for owner_name and mouza without corruption', () => {
  const ownerName = 'মোঃ রফিকুল ইসলাম';
  assert.strictEqual(sanitizeFieldValue('owner_name', ownerName), ownerName);

  const mouza = 'বিরুলিয়া';
  assert.strictEqual(sanitizeFieldValue('mouza', mouza), mouza);

  const district = 'ঢাকা';
  assert.strictEqual(sanitizeFieldValue('district', district), district);
});

test('mapOcrFieldsToForm correctly maps real backend extracted_fields schema', () => {
  const backendExtracted = {
    record_id: 'REC-RS-AUTO-1422',
    survey_type: 'RS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '৪২',
    khatian_number: '৫১২',
    dag_number: '৫০২',
    land_type: 'নাল',
    land_area: 24.5,
    owner_name: 'মোঃ রফিকুল ইসলাম',
    owner_nid: '১৯৮০০১০১০১',
  };

  const initialForm = {
    record_id: '',
    survey_type: '',
    district: '',
    upazila: '',
    mouza: '',
    jl_number: '',
    khatian_number: '',
    dag_number: '',
    land_type: '',
    land_area: '',
    owner_name: '',
    owner_nid: '',
    ownership_share: '1.0000',
  };

  const result = mapOcrFieldsToForm(backendExtracted, initialForm);

  assert.strictEqual(result.hasExtractedFields, true);
  assert.strictEqual(result.populatedCount, 12);
  assert.strictEqual(result.formData.record_id, 'REC-RS-AUTO-1422');
  assert.strictEqual(result.formData.survey_type, 'RS');
  assert.strictEqual(result.formData.district, 'ঢাকা');
  assert.strictEqual(result.formData.upazila, 'সাভার');
  assert.strictEqual(result.formData.mouza, 'বিরুলিয়া');
  assert.strictEqual(result.formData.jl_number, '42'); // Bengali converted to English digits
  assert.strictEqual(result.formData.khatian_number, '512'); // Bengali converted to English digits
  assert.strictEqual(result.formData.dag_number, '502'); // Bengali converted to English digits
  assert.strictEqual(result.formData.land_type, 'নাল');
  assert.strictEqual(result.formData.land_area, '24.5');
  assert.strictEqual(result.formData.owner_name, 'মোঃ রফিকুল ইসলাম');
  assert.strictEqual(result.formData.owner_nid, '1980010101');
  assert.strictEqual(result.autoFilledFields.khatian_number, true);
  assert.strictEqual(result.autoFilledFields.ownership_share, false); // not in OCR response, kept original
});

test('mapOcrFieldsToForm preserves existing user-entered values when OCR fields are missing', () => {
  const partialOcr = {
    khatian_number: '৭৮৯',
    dag_number: '১০২',
  };

  const existingUserForm = {
    record_id: 'MANUAL-REC-1',
    survey_type: 'CS',
    district: 'কুমিল্লা',
    upazila: 'চৌদ্দগ্রাম',
    mouza: 'জগন্নাথপুর',
    jl_number: '15',
    khatian_number: '',
    dag_number: '',
    land_type: 'ভিটি',
    land_area: '10.0',
    owner_name: 'আব্দুল করিম',
    owner_nid: '1234567890',
    ownership_share: '0.5000',
  };

  const result = mapOcrFieldsToForm(partialOcr, existingUserForm);

  assert.strictEqual(result.hasExtractedFields, true);
  assert.strictEqual(result.populatedCount, 2);
  // Auto-filled by OCR
  assert.strictEqual(result.formData.khatian_number, '789');
  assert.strictEqual(result.formData.dag_number, '102');
  assert.strictEqual(result.autoFilledFields.khatian_number, true);
  assert.strictEqual(result.autoFilledFields.dag_number, true);

  // Preserved from existing user input
  assert.strictEqual(result.formData.record_id, 'MANUAL-REC-1');
  assert.strictEqual(result.formData.survey_type, 'CS');
  assert.strictEqual(result.formData.district, 'কুমিল্লা');
  assert.strictEqual(result.formData.upazila, 'চৌদ্দগ্রাম');
  assert.strictEqual(result.formData.mouza, 'জগন্নাথপুর');
  assert.strictEqual(result.formData.jl_number, '15');
  assert.strictEqual(result.formData.land_type, 'ভিটি');
  assert.strictEqual(result.formData.land_area, '10.0');
  assert.strictEqual(result.formData.owner_name, 'আব্দুল করিম');
  assert.strictEqual(result.formData.owner_nid, '1234567890');
  assert.strictEqual(result.autoFilledFields.owner_name, false);
});

test('mapOcrFieldsToForm handles empty responses, null, and OCR failure gracefully', () => {
  const existingForm = { ...INITIAL_CANDIDATE_FORM, khatian_number: '999' };

  // Null input
  const resNull = mapOcrFieldsToForm(null, existingForm);
  assert.strictEqual(resNull.hasExtractedFields, false);
  assert.strictEqual(resNull.populatedCount, 0);
  assert.strictEqual(resNull.formData.khatian_number, '999');

  // Empty object
  const resEmpty = mapOcrFieldsToForm({}, existingForm);
  assert.strictEqual(resEmpty.hasExtractedFields, false);
  assert.strictEqual(resEmpty.populatedCount, 0);
  assert.strictEqual(resEmpty.formData.khatian_number, '999');

  // Undefined
  const resUndef = mapOcrFieldsToForm(undefined, existingForm);
  assert.strictEqual(resUndef.hasExtractedFields, false);
  assert.strictEqual(resUndef.populatedCount, 0);
});

test('mapOcrFieldsToForm resolves key aliases correctly', () => {
  const aliasedResponse = {
    rec_id: 'REC-CS-99',
    survey_era: 'CS',
    zilla: 'সিলেট',
    thana: 'গোলাপগঞ্জ',
    mouza_name: 'ভাদেশ্বর',
    jl_no: '২১',
    khatian_no: '৫৫',
    plot_no: '৮৮',
    jomi_shreni: 'বাড়ি',
    area: '15.2',
    name: 'করিম উল্লাহ',
    nid: '987654321',
  };

  const result = mapOcrFieldsToForm(aliasedResponse, INITIAL_CANDIDATE_FORM);

  assert.strictEqual(result.formData.record_id, 'REC-CS-99');
  assert.strictEqual(result.formData.survey_type, 'CS');
  assert.strictEqual(result.formData.district, 'সিলেট');
  assert.strictEqual(result.formData.upazila, 'গোলাপগঞ্জ');
  assert.strictEqual(result.formData.mouza, 'ভাদেশ্বর');
  assert.strictEqual(result.formData.jl_number, '21');
  assert.strictEqual(result.formData.khatian_number, '55');
  assert.strictEqual(result.formData.dag_number, '88');
  assert.strictEqual(result.formData.land_type, 'বাড়ি');
  assert.strictEqual(result.formData.land_area, '15.2');
  assert.strictEqual(result.formData.owner_name, 'করিম উল্লাহ');
  assert.strictEqual(result.formData.owner_nid, '987654321');
});
