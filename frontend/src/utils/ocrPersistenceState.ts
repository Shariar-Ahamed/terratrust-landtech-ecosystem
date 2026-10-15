import type { CandidateFormData } from './ocrFieldMapper';
import type { LandRecordCreatePayload } from '../types';
import type { LocalReviewStatus } from './ocrReviewState';

export type PersistenceStatus = 'IDLE' | 'SAVING' | 'SUCCESS' | 'ERROR';

export interface PersistenceState {
  status: PersistenceStatus;
  recordId?: string;
  auditBlockId?: string;
  currentHash?: string;
  previousHash?: string;
  timestamp?: string;
  errorMessage?: string;
}

export const INITIAL_PERSISTENCE_STATE: PersistenceState = {
  status: 'IDLE',
};

export const AUTHORIZED_REGISTRY_ROLES = new Set([
  'LAND_OFFICER',
  'APPROVING_OFFICER',
  'SYSTEM_ADMIN',
  'TAHSILDAR',
  'AC_LAND',
  'ADMIN',
]);

/**
 * Checks whether a user can initiate saving to MongoDB and audit ledger.
 */
export function canPersistRecord(
  localReviewStatus: LocalReviewStatus,
  persistenceStatus: PersistenceStatus,
  userRole: string
): { canPersist: boolean; reason?: string } {
  if (localReviewStatus !== 'USER_CONFIRMED') {
    return {
      canPersist: false,
      reason: 'Human review confirmation (USER_CONFIRMED) is required before database persistence.',
    };
  }

  if (persistenceStatus === 'SAVING') {
    return {
      canPersist: false,
      reason: 'A save operation is already in progress. Duplicate submissions are locked.',
    };
  }

  const roleUpper = (userRole || '').trim().toUpperCase();
  if (!AUTHORIZED_REGISTRY_ROLES.has(roleUpper)) {
    return {
      canPersist: false,
      reason: `Unauthorized role (${userRole}). Only LAND_OFFICER, APPROVING_OFFICER, or SYSTEM_ADMIN can persist records.`,
    };
  }

  return { canPersist: true };
}

/**
 * Safely constructs and validates the LandRecordCreatePayload.
 */
export function buildLandRecordCreatePayload(
  formData: CandidateFormData,
  options: {
    docHash?: string | null;
    confidenceScore?: number | null;
    reviewStatus?: string;
  } = {}
): LandRecordCreatePayload {
  const areaNum = Number(formData.land_area);
  if (isNaN(areaNum) || areaNum <= 0) {
    throw new Error('Land area must be a positive number greater than 0.');
  }

  if (!formData.mouza || !formData.mouza.trim()) {
    throw new Error('Mouza is required.');
  }

  if (!formData.khatian_number || !formData.khatian_number.trim()) {
    throw new Error('Khatian number is required.');
  }

  if (!formData.dag_number || !formData.dag_number.trim()) {
    throw new Error('Dag number is required.');
  }

  if (!formData.owner_name || !formData.owner_name.trim()) {
    throw new Error('Owner name is required.');
  }

  return {
    record_id: formData.record_id?.trim() || undefined,
    survey_type: (formData.survey_type || 'RS').trim().toUpperCase(),
    district: (formData.district || 'ঢাকা').trim(),
    upazila: (formData.upazila || 'সাভার').trim(),
    mouza: formData.mouza.trim(),
    jl_number: String(formData.jl_number || '').trim(),
    khatian_number: String(formData.khatian_number).trim(),
    dag_number: String(formData.dag_number).trim(),
    land_type: (formData.land_type || 'নাল').trim(),
    land_area: areaNum,
    unit: 'decimal',
    owner_name: formData.owner_name.trim(),
    owner_nid: (formData.owner_nid || 'SYNTH-NID-1980010101').trim(),
    status: 'CANONICAL',
    review_status: options.reviewStatus || 'USER_CONFIRMED',
    source_doc_hash: options.docHash || undefined,
    ocr_confidence: options.confidenceScore ?? undefined,
  };
}

export type PersistenceEvent =
  | { type: 'START_SAVE' }
  | {
      type: 'SAVE_SUCCESS';
      recordId: string;
      auditBlockId: string;
      currentHash: string;
      previousHash: string;
      timestamp: string;
    }
  | { type: 'SAVE_FAILURE'; errorMessage: string }
  | { type: 'RETRY' }
  | { type: 'RESET' };

/**
 * Pure state reducer for MongoDB persistence lifecycle.
 */
export function reducePersistenceState(
  state: PersistenceState,
  event: PersistenceEvent
): PersistenceState {
  switch (event.type) {
    case 'START_SAVE':
      if (state.status === 'SAVING') {
        return state; // Duplicate save locked
      }
      return {
        ...state,
        status: 'SAVING',
        errorMessage: undefined,
      };

    case 'SAVE_SUCCESS':
      return {
        status: 'SUCCESS',
        recordId: event.recordId,
        auditBlockId: event.auditBlockId,
        currentHash: event.currentHash,
        previousHash: event.previousHash,
        timestamp: event.timestamp,
        errorMessage: undefined,
      };

    case 'SAVE_FAILURE':
      return {
        ...state,
        status: 'ERROR',
        errorMessage: event.errorMessage,
      };

    case 'RETRY':
      return {
        ...state,
        status: 'SAVING',
        errorMessage: undefined,
      };

    case 'RESET':
      return INITIAL_PERSISTENCE_STATE;

    default:
      return state;
  }
}
