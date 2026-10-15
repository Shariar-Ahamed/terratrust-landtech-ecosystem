import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPersistRecord,
  buildLandRecordCreatePayload,
  reducePersistenceState,
  INITIAL_PERSISTENCE_STATE
} from './ocrPersistenceState.ts';

test('canPersistRecord requires USER_CONFIRMED local review status', () => {
  assert.equal(canPersistRecord('NEEDS_REVIEW', 'IDLE', 'LAND_OFFICER').canPersist, false);
  assert.equal(canPersistRecord('IN_REVIEW', 'IDLE', 'LAND_OFFICER').canPersist, false);
  assert.equal(canPersistRecord('USER_CONFIRMED', 'IDLE', 'LAND_OFFICER').canPersist, true);
});

test('canPersistRecord enforces RBAC role restrictions', () => {
  // CITIZEN and AUDITOR are rejected
  const citizenCheck = canPersistRecord('USER_CONFIRMED', 'IDLE', 'CITIZEN');
  assert.equal(citizenCheck.canPersist, false);
  assert.match(citizenCheck.reason, /Unauthorized role/);

  const auditorCheck = canPersistRecord('USER_CONFIRMED', 'IDLE', 'AUDITOR');
  assert.equal(auditorCheck.canPersist, false);

  // Authorized roles are permitted
  assert.equal(canPersistRecord('USER_CONFIRMED', 'IDLE', 'LAND_OFFICER').canPersist, true);
  assert.equal(canPersistRecord('USER_CONFIRMED', 'IDLE', 'APPROVING_OFFICER').canPersist, true);
  assert.equal(canPersistRecord('USER_CONFIRMED', 'IDLE', 'SYSTEM_ADMIN').canPersist, true);
});

test('canPersistRecord prevents duplicate saves while saving is in progress', () => {
  const savingCheck = canPersistRecord('USER_CONFIRMED', 'SAVING', 'LAND_OFFICER');
  assert.equal(savingCheck.canPersist, false);
  assert.match(savingCheck.reason, /already in progress/);
});

test('buildLandRecordCreatePayload validates required fields and numbers', () => {
  const validForm = {
    record_id: 'REC-RS-1',
    survey_type: 'RS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া',
    jl_number: '42',
    khatian_number: '512',
    dag_number: '502',
    land_type: 'নাল',
    land_area: 24.5,
    owner_name: 'মোঃ রফিক',
    owner_nid: 'SYNTH-NID-1980010101',
    ownership_share: '1.0'
  };

  const payload = buildLandRecordCreatePayload(validForm, {
    docHash: 'a1b2c3d4',
    confidenceScore: 0.95
  });

  assert.equal(payload.record_id, 'REC-RS-1');
  assert.equal(payload.survey_type, 'RS');
  assert.equal(payload.land_area, 24.5);
  assert.equal(payload.source_doc_hash, 'a1b2c3d4');
  assert.equal(payload.ocr_confidence, 0.95);
  assert.equal(payload.review_status, 'USER_CONFIRMED');

  // Throws on zero or negative land area
  assert.throws(() => {
    buildLandRecordCreatePayload({ ...validForm, land_area: 0 });
  }, /Land area must be a positive number/);

  // Throws on missing required khatian
  assert.throws(() => {
    buildLandRecordCreatePayload({ ...validForm, khatian_number: '' });
  }, /Khatian number is required/);
});

test('reducePersistenceState manages full persistence lifecycle transitions and retry', () => {
  let state = INITIAL_PERSISTENCE_STATE;
  assert.equal(state.status, 'IDLE');

  // Start Save
  state = reducePersistenceState(state, { type: 'START_SAVE' });
  assert.equal(state.status, 'SAVING');

  // Duplicate START_SAVE is ignored while SAVING
  state = reducePersistenceState(state, { type: 'START_SAVE' });
  assert.equal(state.status, 'SAVING');

  // Failure
  state = reducePersistenceState(state, {
    type: 'SAVE_FAILURE',
    errorMessage: 'Database connection timeout'
  });
  assert.equal(state.status, 'ERROR');
  assert.equal(state.errorMessage, 'Database connection timeout');

  // Retry
  state = reducePersistenceState(state, { type: 'RETRY' });
  assert.equal(state.status, 'SAVING');
  assert.equal(state.errorMessage, undefined);

  // Success
  state = reducePersistenceState(state, {
    type: 'SAVE_SUCCESS',
    recordId: 'REC-RS-2026-0001',
    auditBlockId: 'AUD-2026-00005',
    currentHash: '3d71a8f4c2049e6b1a5d8f3c7e0b2a4d6f8e0c2a4b6d8f0e2a4c6e8f0a2b4c6e',
    previousHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    timestamp: '2026-10-15 10:00:00'
  });
  assert.equal(state.status, 'SUCCESS');
  assert.equal(state.recordId, 'REC-RS-2026-0001');
  assert.equal(state.auditBlockId, 'AUD-2026-00005');
  assert.equal(state.currentHash.length, 64);

  // Reset
  state = reducePersistenceState(state, { type: 'RESET' });
  assert.equal(state.status, 'IDLE');
  assert.equal(state.recordId, undefined);
});
