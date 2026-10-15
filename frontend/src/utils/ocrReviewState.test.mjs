import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCandidateFields,
  computeFieldModifications,
  canConfirmReview,
  INITIAL_REVIEW_CHECKLIST,
} from './ocrReviewState.ts';
import { INITIAL_CANDIDATE_FORM } from './ocrFieldMapper.ts';

test('validateCandidateFields detects missing critical fields', () => {
  const emptyForm = { ...INITIAL_CANDIDATE_FORM };
  const flags = validateCandidateFields(emptyForm);

  const flaggedFields = flags.map((f) => f.field);
  assert.ok(flaggedFields.includes('khatian_number'));
  assert.ok(flaggedFields.includes('dag_number'));
  assert.ok(flaggedFields.includes('mouza'));
  assert.ok(flaggedFields.includes('land_area'));
  assert.ok(flaggedFields.includes('owner_name'));
});

test('validateCandidateFields flags suspicious values for manual review', () => {
  const suspiciousForm = {
    ...INITIAL_CANDIDATE_FORM,
    survey_type: 'RS',
    khatian_number: '512A?', // Non-numeric
    dag_number: '502',
    mouza: 'বিরুলিয়া',
    land_area: '0', // Zero area
    owner_name: 'মোঃ রফিকুল ইসলাম',
    owner_nid: '123', // Too short NID
  };

  const flags = validateCandidateFields(suspiciousForm);
  const khatianFlag = flags.find((f) => f.field === 'khatian_number');
  assert.ok(khatianFlag && khatianFlag.severity === 'warning');

  const areaFlag = flags.find((f) => f.field === 'land_area');
  assert.ok(areaFlag && areaFlag.severity === 'warning');

  const nidFlag = flags.find((f) => f.field === 'owner_nid');
  assert.ok(nidFlag && nidFlag.severity === 'warning');
});

test('computeFieldModifications tracks user manual corrections against original OCR values', () => {
  const originalSnapshot = {
    ...INITIAL_CANDIDATE_FORM,
    khatian_number: '512',
    dag_number: '502',
    owner_name: 'মোঃ রফিক',
  };

  const currentForm = {
    ...originalSnapshot,
    khatian_number: '513', // User corrected khatian
    owner_name: 'মোঃ রফিকুল ইসলাম', // User corrected name
  };

  const autoFilledMap = {
    record_id: false,
    survey_type: false,
    district: false,
    upazila: false,
    mouza: false,
    jl_number: false,
    khatian_number: true,
    dag_number: true,
    land_type: false,
    land_area: false,
    owner_name: true,
    father_name: false,
    owner_nid: false,
    ownership_share: false,
  };

  const { modificationMap, modifiedCount } = computeFieldModifications(
    currentForm,
    originalSnapshot,
    autoFilledMap
  );

  assert.strictEqual(modifiedCount, 2);
  assert.strictEqual(modificationMap.khatian_number.isModified, true);
  assert.strictEqual(modificationMap.khatian_number.origin, 'OCR');
  assert.strictEqual(modificationMap.khatian_number.originalValue, '512');
  assert.strictEqual(modificationMap.khatian_number.currentValue, '513');

  assert.strictEqual(modificationMap.dag_number.isModified, false);
  assert.strictEqual(modificationMap.dag_number.origin, 'OCR');

  assert.strictEqual(modificationMap.owner_name.isModified, true);
  assert.strictEqual(modificationMap.owner_name.originalValue, 'মোঃ রফিক');
  assert.strictEqual(modificationMap.owner_name.currentValue, 'মোঃ রফিকুল ইসলাম');
});

test('canConfirmReview requires both critical checklist verification and explicit user acknowledgment', () => {
  // Scenario 1: Initial state (nothing checked, not acknowledged)
  const initial = canConfirmReview(INITIAL_REVIEW_CHECKLIST, false);
  assert.strictEqual(initial.canConfirm, false);
  assert.ok(initial.missingChecks.length > 0);

  // Scenario 2: All items checked, but acknowledgment not checked
  const allChecked = {
    survey_type: true,
    khatian_number: true,
    dag_number: true,
    mouza: true,
    jl_number: true,
    land_area: true,
    owner_name: true,
    owner_nid: true,
  };
  const withoutAck = canConfirmReview(allChecked, false);
  assert.strictEqual(withoutAck.canConfirm, false);
  assert.strictEqual(withoutAck.missingChecks.length, 0);

  // Scenario 3: Acknowledged, but khatian_number not checked
  const partialChecked = {
    ...allChecked,
    khatian_number: false,
  };
  const partialWithAck = canConfirmReview(partialChecked, true);
  assert.strictEqual(partialWithAck.canConfirm, false);
  assert.deepStrictEqual(partialWithAck.missingChecks, ['khatian_number']);

  // Scenario 4: All critical items checked AND acknowledged
  const complete = canConfirmReview(allChecked, true);
  assert.strictEqual(complete.canConfirm, true);
  assert.strictEqual(complete.missingChecks.length, 0);
});
