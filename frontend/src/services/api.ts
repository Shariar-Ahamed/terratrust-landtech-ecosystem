import type { LandRecord, MutationApplication, SystemHealth } from '../types';
import { initialLandRecords, initialMutations, defaultSystemHealth } from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

export const apiService = {
  async getHealth(): Promise<SystemHealth> {
    try {
      const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      return {
        status: data.status || 'healthy',
        backend_connected: true,
        database: {
          engine: data.database?.engine || 'MongoDB',
          connected: data.database?.connected ?? true
        },
        ocr_engine: {
          tesseract_installed: data.ocr_engine?.tesseract_installed ?? false,
          bengali_language_pack: data.ocr_engine?.bengali_language_pack ?? false,
          opencv_available: data.ocr_engine?.opencv_available ?? true,
          status: data.ocr_engine?.status || 'OCR_STANDBY'
        }
      };
    } catch {
      // Graceful offline fallback
      return {
        ...defaultSystemHealth,
        backend_connected: false,
        status: 'degraded'
      };
    }
  },

  async getRecords(): Promise<LandRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/records`, { signal: AbortSignal.timeout(2000) });
      if (!res.ok) throw new Error('Failed to fetch records');
      return await res.json();
    } catch {
      return initialLandRecords;
    }
  },

  async getMutations(): Promise<MutationApplication[]> {
    try {
      const res = await fetch(`${API_BASE}/mutations`, { signal: AbortSignal.timeout(2000) });
      if (!res.ok) throw new Error('Failed to fetch mutations');
      return await res.json();
    } catch {
      return initialMutations;
    }
  }
};
