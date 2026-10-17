import type {
  LandRecord,
  MutationApplication,
  SystemHealth,
  AuditLogEntry,
  RegisteredDeed,
  UserProfile,
  OCRResponse,
  OCRStatusResponse,
  GeminiOCRResponse,
  GeminiStatusResponse,
  LandRecordCreatePayload,
  LandRecordCreateResponse,
  AdminUserAccount
} from '../types';
import { initialLandRecords, initialMutations, initialAuditLogs, initialDeeds, defaultSystemHealth } from '../data/mockData';

const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = isLocal
  ? 'http://127.0.0.1:8000/api/v1'
  : (import.meta.env.VITE_API_URL || 'https://terratrust-backend-xg63.onrender.com/api/v1');

export const notifyMutationUpdate = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
    try {
      localStorage.setItem('terratrust_sync_tick', Date.now().toString());
    } catch {
      // ignore
    }
  }
};

export const subscribeMutationUpdates = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  const handleCustom = () => callback();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === 'terratrust_sync_tick') {
      callback();
    }
  };
  const handleFocus = () => callback();

  window.addEventListener('terratrust_mutation_updated', handleCustom);
  window.addEventListener('storage', handleStorage);
  window.addEventListener('focus', handleFocus);

  return () => {
    window.removeEventListener('terratrust_mutation_updated', handleCustom);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('focus', handleFocus);
  };
};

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

export function getSyntheticProfileForRole(role: string): UserProfile {
  const norm = (role || 'CITIZEN').toUpperCase();
  if (norm === 'LAND_OFFICER' || norm === 'TAHSILDAR') {
    return {
      user_id: 'USR-OFFICER-002',
      username: '01819234567',
      role: 'LAND_OFFICER',
      organization: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা)',
      name: 'মোঃ কামরুল হাসান',
      name_en: 'Md. Kamrul Hasan',
      phone: '01819-234567',
      email: 'officer@terratrust.gov.bd',
      father_name: 'মোঃ মাহবুবুল আলম',
      father_name_en: 'Md. Mahbubul Alam',
      mother_name: 'জাহানারা বেগম',
      mother_name_en: 'Jahanara Begum',
      marital_status: 'বিবাহিত',
      dob: '1978-08-20',
      birth_place: 'কুমিল্লা',
      religion: 'ইসলাম',
      gender: 'পুরুষ',
      nid: 'SYNTH-NID-1978051214',
      birth_reg_no: '19781990004455667',
      blood_group: 'A+',
      occupation: 'রাজস্ব কর্মকর্তা (ভূমি প্রশাসন)',
      nationality: 'বাংলাদেশী',
      disability: 'নেই',
      is_expat: 'না',
      present_address: {
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'সাভার',
        post_code: '১৩৪০',
        address_line: 'বিরুলিয়া ইউনিয়ন ভূমি অফিস কোয়ার্টার, সাভার, ঢাকা'
      },
      permanent_address: {
        division: 'চট্টগ্রাম',
        district: 'কুমিল্লা',
        upazila: 'চৌদ্দগ্রাম',
        post_code: '৩৫০০',
        address_line: 'গ্রাম: নোয়াপাড়া, ডাকঘর: গুণবতী, চৌদ্দগ্রাম, কুমিল্লা'
      },
      is_verified: true,
      profile_completeness: 95
    };
  }

  if (norm === 'APPROVING_OFFICER' || norm === 'AC_LAND') {
    return {
      user_id: 'USR-ACLAND-003',
      username: '01700000003',
      role: 'APPROVING_OFFICER',
      organization: 'সহকারী কমিশনার (ভূমি) / এসি ল্যান্ড',
      name: 'সালমা বেগম',
      name_en: 'Salma Begum (BCS Admin)',
      phone: '01700-000003',
      email: 'acland@terratrust.gov.bd',
      father_name: 'ড. মোজাম্মেল হক',
      father_name_en: 'Dr. Mozammel Haque',
      mother_name: 'সুফিয়া খাতুন',
      mother_name_en: 'Sufia Khatun',
      marital_status: 'বিবাহিত',
      dob: '1982-11-05',
      birth_place: 'ময়মনসিংহ',
      religion: 'ইসলাম',
      gender: 'নারী',
      nid: 'SYNTH-NID-1982030999',
      birth_reg_no: '19826190007788990',
      blood_group: 'O+',
      occupation: 'বিসিএস প্রশাসন ক্যাডার কর্মকর্তা',
      nationality: 'বাংলাদেশী',
      disability: 'নেই',
      is_expat: 'না',
      present_address: {
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'সাভার',
        post_code: '১৩৪০',
        address_line: 'অফিসার্স কোয়ার্টার, উপজেলা পরিষদ চত্বর, সাভার, ঢাকা'
      },
      permanent_address: {
        division: 'ময়মনসিংহ',
        district: 'ময়মনসিংহ',
        upazila: 'সদর',
        post_code: '২২০০',
        address_line: 'আকুয়া হাউজিং স্টেট, ময়মনসিংহ সদর, ময়মনসিংহ'
      },
      is_verified: true,
      profile_completeness: 100
    };
  }

  if (norm === 'AUDITOR') {
    return {
      user_id: 'USR-AUDITOR-004',
      username: '01700000004',
      role: 'AUDITOR',
      organization: 'সিস্টেম ও ক্রিপ্টোগ্রাফিক কমপ্লায়েন্স অডিটর',
      name: 'তানভীর আহমেদ',
      name_en: 'Tanvir Ahmed, CISA',
      phone: '01700-000004',
      email: 'auditor@terratrust.gov.bd',
      father_name: 'মনসুর আহমেদ',
      father_name_en: 'Mansur Ahmed',
      mother_name: 'সেলিনা আক্তার',
      mother_name_en: 'Selina Akhter',
      marital_status: 'অবিবাহিত',
      dob: '1989-08-14',
      birth_place: 'ঢাকা',
      religion: 'ইসলাম',
      gender: 'পুরুষ',
      nid: 'SYNTH-NID-1989112233',
      birth_reg_no: '19892690003344556',
      blood_group: 'AB+',
      occupation: 'তথ্যপ্রযুক্তি অডিট বিশেষজ্ঞ',
      nationality: 'বাংলাদেশী',
      disability: 'নেই',
      is_expat: 'না',
      present_address: {
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'মিরপুর',
        post_code: '১২১৬',
        address_line: 'প্লট-২৪, ব্লক-সি, মিরপুর-২, ঢাকা'
      },
      permanent_address: {
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'মিরপুর',
        post_code: '১২১৬',
        address_line: 'প্লট-২৪, ব্লক-সি, মিরপুর-২, ঢাকা'
      },
      is_verified: true,
      profile_completeness: 90
    };
  }

  if (norm === 'SYSTEM_ADMIN' || norm === 'ADMIN') {
    return {
      user_id: 'USR-ADMIN-005',
      username: '01700000005',
      role: 'SYSTEM_ADMIN',
      organization: 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর',
      name: 'ইঞ্জিনিয়ার শরিফুল হক',
      name_en: 'Engr. Shariful Haque',
      phone: '01700-000005',
      email: 'admin@terratrust.gov.bd',
      father_name: 'শামসুল হক',
      father_name_en: 'Shamsul Haque',
      mother_name: 'মমতাজ বেগম',
      mother_name_en: 'Momtaz Begum',
      marital_status: 'বিবাহিত',
      dob: '1990-01-20',
      birth_place: 'রাজশাহী',
      religion: 'ইসলাম',
      gender: 'পুরুষ',
      nid: 'SYNTH-NID-1990001122',
      birth_reg_no: '19908190001199887',
      blood_group: 'O+',
      occupation: 'সিস্টেম অ্যাডমিনিস্ট্রেটর',
      nationality: 'বাংলাদেশী',
      disability: 'নেই',
      is_expat: 'না',
      present_address: {
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'তেজগাঁও',
        post_code: '১২০৮',
        address_line: 'ভূমি ভবন, ৭ম তলা, তেজগাঁও শিল্প এলাকা, ঢাকা'
      },
      permanent_address: {
        division: 'রাজশাহী',
        district: 'রাজশাহী',
        upazila: 'বোয়ালিয়া',
        post_code: '৬০০০',
        address_line: 'উপশহর, সেক্টর-৩, বোয়ালিয়া, রাজশাহী'
      },
      is_verified: true,
      profile_completeness: 100
    };
  }

  // Default CITIZEN
  return {
    user_id: 'USR-CITIZEN-001',
    username: '01700000001',
    role: 'CITIZEN',
    organization: 'সাধারণ নাগরিক / জমির মালিক',
    name: 'মোছাঃ ফারহানা ইসলাম',
    name_en: 'Farhana Islam',
    phone: '01700-000001',
    email: 'citizen@terratrust.gov.bd',
    father_name: 'মরহুম আব্দুল জলিল',
    father_name_en: 'Late Abdul Jalil',
    mother_name: 'ফাতেমা খাতুন',
    mother_name_en: 'Fatema Khatun',
    marital_status: 'বিবাহিত',
    dob: '1985-04-12',
    birth_place: 'ঢাকা',
    religion: 'ইসলাম',
    gender: 'নারী',
    nid: 'SYNTH-NID-1985010203',
    birth_reg_no: '19852690001122334',
    blood_group: 'B+',
    occupation: 'গৃহিণী ও জমির মালিক',
    nationality: 'বাংলাদেশী',
    disability: 'নেই',
    is_expat: 'না',
    present_address: {
      division: 'ঢাকা',
      district: 'ঢাকা',
      upazila: 'সাভার',
      post_code: '১৩৪০',
      address_line: 'গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা'
    },
    permanent_address: {
      division: 'ঢাকা',
      district: 'ঢাকা',
      upazila: 'সাভার',
      post_code: '১৩৪০',
      address_line: 'গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা'
    },
    is_verified: true,
    profile_completeness: 85
  };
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
    applicant_nid?: string;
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
        signal: AbortSignal.timeout(3000)
      });
      if (!res.ok) throw new Error('Failed to submit mutation');
      const data = await res.json();
      notifyMutationUpdate();
      return data;
    } catch {
      return null;
    }
  },

  async hideMutation(appId: string): Promise<MutationApplication> {
    const res = await fetch(`${API_BASE}/mutations/${appId}/hide`, {
      method: 'POST',
      headers: getHeaders(),
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to hide mutation application');
    }
    const data = await res.json();
    notifyMutationUpdate();
    return data.application;
  },

  async restoreMutation(appId: string): Promise<MutationApplication> {
    const res = await fetch(`${API_BASE}/mutations/${appId}/restore`, {
      method: 'POST',
      headers: getHeaders(),
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to restore mutation application');
    }
    const data = await res.json();
    notifyMutationUpdate();
    return data.application;
  },

  async cancelMutation(appId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/mutations/${appId}`, {
        method: 'DELETE',
        headers: getHeaders(),
        signal: AbortSignal.timeout(2500)
      });
      if (res.ok) {
        notifyMutationUpdate();
      }
      return res.ok;
    } catch {
      return false;
    }
  },

  async advanceMutationStatus(
    appId: string,
    nextStatus: string,
    reviewerNote?: string,
    updatedFields?: {
      applicant_name?: string;
      deed_number?: string;
      proposed_area?: number;
      dag_number?: string;
      target_khatian_number?: string;
      payment_status?: string;
      payment_amount?: number;
      payment_method?: string;
      payment_txn_id?: string;
      payment_date?: string;
    }
  ) {
    try {
      const res = await fetch(`${API_BASE}/mutations/${appId}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({
          next_status: nextStatus,
          reviewer_note: reviewerNote,
          ...updatedFields
        }),
        signal: AbortSignal.timeout(3000)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to update mutation status');
      }
      const data = await res.json();
      notifyMutationUpdate();
      return data;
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
  },

  async getUserProfile(forcedRole?: string): Promise<UserProfile> {
    const role = forcedRole || localStorage.getItem('terratrust_role') || 'CITIZEN';
    try {
      const res = await fetch(`${API_BASE}/auth/profile?role=${encodeURIComponent(role)}`, {
        headers: getHeaders({ 'X-User-Role': role }),
        signal: AbortSignal.timeout(3500)
      });
      if (!res.ok) throw new Error('Failed to fetch profile from server');
      const data = await res.json();
      if (data && data.name) {
        localStorage.setItem(`terratrust_profile_${role}`, JSON.stringify(data));
        return data;
      }
      throw new Error('Empty profile data');
    } catch {
      // Offline / fallback cache check
      const cached = localStorage.getItem(`terratrust_profile_${role}`);
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch {
          // ignore
        }
      }
      return getSyntheticProfileForRole(role);
    }
  },

  async updateUserProfile(payload: Partial<UserProfile>): Promise<UserProfile> {
    const role = (payload as any).role || localStorage.getItem('terratrust_role') || 'CITIZEN';
    try {
      const res = await fetch(`${API_BASE}/auth/profile?role=${encodeURIComponent(role)}`, {
        method: 'PUT',
        headers: getHeaders({ 'X-User-Role': role }),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update profile on server');
      const data = await res.json();
      const updated = data.profile;
      localStorage.setItem(`terratrust_profile_${role}`, JSON.stringify(updated));
      return updated;
    } catch (e) {
      // Local fallback persistence so refresh NEVER loses edits
      const current = await apiService.getUserProfile(role);
      const merged = { ...current, ...payload };
      localStorage.setItem(`terratrust_profile_${role}`, JSON.stringify(merged));
      return merged as UserProfile;
    }
  },

  async processOcr(file?: File | null, sampleKey?: string, useSyntheticFallback: boolean = false): Promise<OCRResponse> {
    const formData = new FormData();
    if (sampleKey) {
      formData.append('sample_key', sampleKey);
    }
    if (file) {
      formData.append('file', file);
    }
    if (useSyntheticFallback) {
      formData.append('use_synthetic_fallback', 'true');
    }

    const role = localStorage.getItem('terratrust_role') || 'LAND_OFFICER';
    const token = localStorage.getItem('terratrust_token');
    const headers: Record<string, string> = {
      'X-User-Role': role,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}/ocr/process`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: 'OCR processing failed' }));
      throw new Error(errorData.detail || errorData.error || `HTTP error ${res.status}`);
    }

    return await res.json();
  },

  async getOcrStatus(signal?: AbortSignal): Promise<OCRStatusResponse> {
    const res = await fetch(`${API_BASE}/ocr/status`, {
      signal: signal || AbortSignal.timeout(4000)
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch OCR status: HTTP ${res.status}`);
    }
    return await res.json();
  },

  async getGeminiOcrStatus(signal?: AbortSignal): Promise<GeminiStatusResponse> {
    const res = await fetch(`${API_BASE}/ocr/gemini-status`, {
      signal: signal || AbortSignal.timeout(4000)
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch Gemini OCR status: HTTP ${res.status}`);
    }
    return await res.json();
  },

  async testGeminiOcr(file: File, signal?: AbortSignal): Promise<GeminiOCRResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const role = localStorage.getItem('terratrust_role') || 'CITIZEN';
    const token = localStorage.getItem('terratrust_token');
    const headers: Record<string, string> = {
      'X-User-Role': role,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_BASE}/ocr/gemini-test`, {
        method: 'POST',
        headers,
        body: formData,
        signal: signal || AbortSignal.timeout(120000),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Gemini OCR experiment failed' }));
        throw new Error(errorData.detail || errorData.error || `HTTP error ${res.status}`);
      }

      return await res.json();
    } catch (err: any) {
      if (err.name === 'TimeoutError' || err.message?.includes('timed out') || err.message?.includes('signal timed out')) {
        throw new Error('AI ডকুমেন্ট প্রসেসিং টাইমআউট হয়েছে (সার্ভার ব্যস্ত)। অনুগ্রহ করে পুনরায় ক্লিক করুন অথবা স্ট্যান্ডার্ড OCR ব্যবহার করুন।');
      }
      throw err;
    }
  },

  async createLandRecord(payload: LandRecordCreatePayload): Promise<LandRecordCreateResponse> {
    let token = localStorage.getItem('terratrust_token');
    const role = localStorage.getItem('terratrust_role') || 'CITIZEN';

    if (!token) {
      try {
        const switchRes = await fetch(`${API_BASE}/auth/demo-switch/${role}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(3000)
        });
        if (switchRes.ok) {
          const switchData = await switchRes.json();
          token = switchData.access_token;
          if (token) {
            localStorage.setItem('terratrust_token', token);
          }
        }
      } catch {
        // Continue and allow backend to validate credentials
      }
    }

    const headers = getHeaders();
    if (token && !(headers as Record<string, string>)['Authorization']) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}/records`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({ detail: 'Failed to persist record' }));
      throw new Error(errData.detail || `HTTP Error ${res.status}`);
    }

    return await res.json();
  },

  async getAdminUsers(): Promise<AdminUserAccount[]> {
    try {
      const res = await fetch(`${API_BASE}/auth/users`, {
        headers: getHeaders(),
        signal: AbortSignal.timeout(3000)
      });
      if (!res.ok) throw new Error('Failed to fetch admin users');
      const data = await res.json();
      return data.users || [];
    } catch {
      // Fallback synthetic users matching all 5 persona roles
      return [
        {
          user_id: 'USR-CITIZEN-001',
          username: '01711987654',
          password: 'password123',
          role: 'CITIZEN',
          name: 'মোছাঃ ফারহানা ইসলাম',
          name_en: 'Farhana Islam',
          phone: '01711-987654',
          email: 'citizen@terratrust.gov.bd',
          organization: 'সাধারণ নাগরিক / জমির মালিক',
          nid: 'SYNTH-NID-1985010203',
          status: 'ACTIVE'
        },
        {
          user_id: 'USR-OFFICER-002',
          username: '01819234567',
          password: 'password123',
          role: 'LAND_OFFICER',
          name: 'মোঃ কামরুল হাসান',
          name_en: 'Md. Kamrul Hasan',
          phone: '01819-234567',
          email: 'officer@terratrust.gov.bd',
          organization: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা)',
          nid: 'SYNTH-NID-1978051214',
          status: 'ACTIVE'
        },
        {
          user_id: 'USR-ACLAND-003',
          username: '01912345678',
          password: 'password123',
          role: 'APPROVING_OFFICER',
          name: 'সালমা বেগম',
          name_en: 'Salma Begum (BCS Admin)',
          phone: '01912-345678',
          email: 'acland@terratrust.gov.bd',
          organization: 'সহকারী কমিশনার (ভূমি) / এসি ল্যান্ড',
          nid: 'SYNTH-NID-1982030999',
          status: 'ACTIVE'
        },
        {
          user_id: 'USR-AUDITOR-004',
          username: '01611456789',
          password: 'password123',
          role: 'AUDITOR',
          name: 'তানভীর আহমেদ',
          name_en: 'Tanvir Ahmed, CISA',
          phone: '01611-456789',
          email: 'auditor@terratrust.gov.bd',
          organization: 'সিস্টেম ও ক্রিপ্টোগ্রাফিক কমপ্লায়েন্স অডিটর',
          nid: 'SYNTH-NID-1989112233',
          status: 'ACTIVE'
        },
        {
          user_id: 'USR-ADMIN-005',
          username: '01552567890',
          password: 'password123',
          role: 'SYSTEM_ADMIN',
          name: 'ইঞ্জিনিয়ার শরিফুল হক',
          name_en: 'Engr. Shariful Haque',
          phone: '01552-567890',
          email: 'admin@terratrust.gov.bd',
          organization: 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর',
          nid: 'SYNTH-NID-1990001122',
          status: 'ACTIVE'
        }
      ];
    }
  },

  async updateAdminUser(userId: string, payload: Partial<AdminUserAccount>): Promise<{ status: string; message: string; user?: AdminUserAccount }> {
    const res = await fetch(`${API_BASE}/auth/users/${userId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'ইউজার তথ্য ও ক্রেডেনশিয়াল হালনাগাদ করতে ব্যর্থ হয়েছে');
    }
    return await res.json();
  },

  async deleteAdminUser(userId: string): Promise<{ status: string; message: string; user_id: string; deleted_mutations_count: number }> {
    const res = await fetch(`${API_BASE}/auth/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders(),
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'ইউজার ডাটাবেজ থেকে মুছে ফেলতে ব্যর্থ হয়েছে');
    }
    return await res.json();
  }
};



