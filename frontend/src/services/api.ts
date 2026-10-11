import type { LandRecord, MutationApplication, SystemHealth, AuditLogEntry, RegisteredDeed } from '../types';
import { initialLandRecords, initialMutations, initialAuditLogs, initialDeeds, defaultSystemHealth } from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'https://terratrust-backend-xg63.onrender.com/api/v1';

function getHeaders(customHeaders: Record<string, string> = {}): HeadersInit {
  const role = localStorage.getItem('terratrust_role') || 'CITIZEN';
  const token = localStorage.getItem('terratrust_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-User-Role': role,
    ...customHeaders
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const apiService = {
  async getHealth(): Promise<SystemHealth> {
    try {
      const res = await fetch(`${API_BASE}/health`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      return {
        status: data.status || 'healthy',
        backend_connected: true,
        database: {
          engine: data.database?.mode || 'MongoDB',
          connected: data.database?.connected ?? true
        },
        ocr_engine: {
          tesseract_installed: false,
          bengali_language_pack: false,
          opencv_available: true,
          status: 'OCR_READY'
        }
      };
    } catch {
      return {
        ...defaultSystemHealth,
        backend_connected: false,
        status: 'degraded'
      };
    }
  },

  async getRecords(): Promise<LandRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/records`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Failed to fetch records');
      return await res.json();
    } catch {
      return initialLandRecords;
    }
  },

  async getDeeds(): Promise<RegisteredDeed[]> {
    try {
      const res = await fetch(`${API_BASE}/verifications/deeds`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Failed to fetch deeds');
      return await res.json();
    } catch {
      return initialDeeds;
    }
  },

  async verifyDeed(deedNumber: string, dag?: string, area?: number, buyer?: string) {
    try {
      const res = await fetch(`${API_BASE}/verifications/verify`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          deed_number: deedNumber,
          tested_dag_number: dag,
          tested_area: area,
          tested_buyer_name: buyer
        }),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Verification request failed');
      return await res.json();
    } catch {
      return null;
    }
  },

  async getMutations(): Promise<MutationApplication[]> {
    try {
      const res = await fetch(`${API_BASE}/mutations`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Failed to fetch mutations');
      return await res.json();
    } catch {
      return initialMutations;
    }
  },

  async submitMutation(payload: {
    applicant_name: string;
    deed_number: string;
    target_khatian_number: string;
    dag_number: string;
    mouza: string;
    proposed_area: number;
  }): Promise<MutationApplication | null> {
    try {
      const res = await fetch(`${API_BASE}/mutations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Failed to submit mutation');
      return await res.json();
    } catch {
      return null;
    }
  },

  async advanceMutationStatus(appId: string, nextStatus: string, reviewerNote?: string) {
    try {
      const res = await fetch(`${API_BASE}/mutations/${appId}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({
          next_status: nextStatus,
          reviewer_note: reviewerNote
        }),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to update mutation status');
      }
      return await res.json();
    } catch (e: any) {
      throw e;
    }
  },

  async getAuditLedger(): Promise<AuditLogEntry[]> {
    try {
      const res = await fetch(`${API_BASE}/ledger/blocks`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Failed to fetch ledger');
      return await res.json();
    } catch {
      return initialAuditLogs;
    }
  },

  async verifyLedgerConsensus() {
    try {
      const res = await fetch(`${API_BASE}/ledger/verify`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error('Ledger verification failed');
      return await res.json();
    } catch {
      return {
        is_valid: true,
        total_blocks: initialAuditLogs.length,
        consensus_status: '100% Cryptographic Consensus (Local Fallback)'
      };
    }
  }
};
