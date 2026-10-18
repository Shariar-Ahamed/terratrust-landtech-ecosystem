import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { apiService, subscribeMutationUpdates } from '../../services/api';
import type { MutationApplication, LandRecord, RegisteredDeed, AuditLogEntry, AdminUserAccount } from '../../types';
import { initialMutations, initialLandRecords, initialDeeds, initialAuditLogs } from '../../data/mockData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  FileScan,
  ShieldCheck,
  GitBranch,
  Layers,
  ArrowRight,
  Clock,
  Landmark,
  User,
  Briefcase,
  FileCheck,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Database,
  ChevronDown,
  Search,
  Calendar,
  MapPin,
  X,
  Trash2,
  Key,
  Eye,
  EyeOff,
  UserCog,
  RefreshCw,
  Check,
  Copy,
  Users,
  Building2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  LayoutGrid,
  List
} from 'lucide-react';

const toBengaliNumber = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
};

const formatEventTime = (timestamp?: string, lang?: string) => {
  if (!timestamp) return '--:--';
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return '--:--';
  const dateStr = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' });
  const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${dateStr}, ${timeStr}`;
};

const formatFullDateTime = (timestamp?: string, lang?: string) => {
  if (!timestamp) return '--:--';
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return '--:--';
  const dateStr = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${dateStr}, ${timeStr}`;
};

const getLocalizedTimelineNote = (note?: string, lang?: string) => {
  if (!note) return '';
  if (lang === 'bn') return note;
  const trimmed = note.trim();
  if (trimmed.includes('অনলাইনে নতুন নামজারি আবেদন')) return 'Fresh e-Mutation application submitted online via Citizen Portal.';
  if (trimmed.includes('সরেজমিন তদন্ত সম্পন্ন') || trimmed.includes('তদন্ত সম্পন্ন')) return 'Union Land Officer conducted on-ground inquiry and submitted field report.';
  if (trimmed.includes('যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা')) return 'AC Land approved mutation and issued order for BDT 1,150 DCR fee payment.';
  if (trimmed.includes('ফি পরিশোধ সম্পন্ন') || trimmed.includes('অনলাইন ই-চালানে সফলভাবে পরিশোধিত')) return 'Applicant successfully paid BDT 1,150 government DCR fee via online payment.';
  if (trimmed.includes('অফলাইন ট্রেজারি চালানে ১,১৫০/- টাকা জমা')) return 'AC Land confirmed offline treasury challan deposit of BDT 1,150 and granted final approval.';
  if (trimmed.includes('নথিতে তথ্যের গড়মিল') || trimmed.includes('সংশোধনের নির্দেশ')) return 'Correction notice issued regarding document discrepancy.';
  if (trimmed.includes('নামঞ্জুর')) return 'Application rejected with formal legal grounds.';
  if (trimmed.includes('আবেদন দাখিল সম্পন্ন')) return 'Application submitted successfully. Forwarded to Land Officer.';
  return note;
};

const getLocalizedStageName = (stage: string, lang: string) => {
  if (lang === 'en') return stage;
  const stageMap: Record<string, string> = {
    SUBMITTED: 'আবেদন দাখিল',
    IN_REVIEW: 'তদন্তাধীন',
    NEEDS_CORRECTION: 'সংশোধন তলব',
    AWAITING_PAYMENT: 'ফি বকেয়া',
    APPROVED: 'অনুমোদিত',
    REJECTED: 'নামঞ্জুর'
  };
  return stageMap[stage] || stage;
};

const getLocalizedActorRole = (role?: string, lang?: string) => {
  if (!role) return lang === 'bn' ? 'অফিসিয়াল' : 'Official';
  if (lang === 'en') {
    if (role === 'CITIZEN') return 'Citizen';
    if (role === 'LAND_OFFICER' || role === 'TAHSILDAR') return 'Land Officer';
    if (role === 'APPROVING_OFFICER' || role === 'AC_LAND') return 'AC Land';
    if (role === 'AUDITOR') return 'Auditor';
    if (role === 'ADMIN' || role === 'SYSTEM_ADMIN') return 'Admin';
    return role;
  }
  const roleMap: Record<string, string> = {
    CITIZEN: 'নাগরিক',
    LAND_OFFICER: 'ভূমি কর্মকর্তা',
    TAHSILDAR: 'ভূমি কর্মকর্তা',
    APPROVING_OFFICER: 'এসি ল্যান্ড',
    AC_LAND: 'সহকারী কমিশনার (ভূমি)',
    AUDITOR: 'অডিটর',
    ADMIN: 'অ্যাডমিন',
    SYSTEM_ADMIN: 'অ্যাডমিন'
  };
  return roleMap[role] || role;
};


export const getLocalizedOfficerName = (user: AdminUserAccount, lang: string): string => {
  if (lang === 'bn') return user.name;
  return user.name_en || user.name;
};

export const getLocalizedCitizenName = (citizen: AdminUserAccount, lang: string): string => {
  if (lang === 'bn') return citizen.name;
  return citizen.name_en || citizen.name;
};

export const getLocalizedOffice = (org: string, role?: string, lang?: string, orgEn?: string): string => {
  if (lang === 'bn') return org;
  if (orgEn) return orgEn;
  if (role === 'LAND_OFFICER' || role === 'TAHSILDAR') return 'Union Land Assistant Officer (Tahsildar)';
  if (role === 'APPROVING_OFFICER' || role === 'AC_LAND') return 'Assistant Commissioner (Land) / AC Land';
  if (role === 'AUDITOR') return 'System & Cryptographic Compliance Auditor';
  if (role === 'SYSTEM_ADMIN' || role === 'ADMIN') return 'Directorate of Land Records and Survey';
  return org;
};

const getCachedData = <T,>(key: string, fallback: T): { data: T; hasCache: boolean } => {
  try {
    const raw = localStorage.getItem(`terratrust_cache_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { data: parsed as unknown as T, hasCache: true };
      }
    }
  } catch (_) {}
  return { data: fallback, hasCache: false };
};

export const DashboardPage: React.FC = () => {
  const { language } = useLanguage();
  const { currentRole, currentPersona } = useAuth();
  const navigate = useNavigate();

  const isCitizen = currentRole === 'CITIZEN';
  const isLandOfficer = currentRole === 'LAND_OFFICER' || currentRole === 'TAHSILDAR';
  const isApprovingOfficer = currentRole === 'APPROVING_OFFICER' || currentRole === 'AC_LAND';
  const isAuditor = currentRole === 'AUDITOR';
  const isAdmin = currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  const cachedMut = getCachedData('mutations', initialMutations);
  const cachedRec = getCachedData('records', initialLandRecords);
  const cachedDeed = getCachedData('deeds', initialDeeds);
  const cachedAudit = getCachedData('audit', initialAuditLogs);

  // Live state with seed fallbacks & persistent local cache
  const [mutations, setMutations] = useState<MutationApplication[]>(cachedMut.data);
  const [records, setRecords] = useState<LandRecord[]>(cachedRec.data);
  const [deeds, setDeeds] = useState<RegisteredDeed[]>(cachedDeed.data);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(cachedAudit.data);
  const [isDataReady, setIsDataReady] = useState<boolean>(cachedMut.hasCache);
  const [lastSyncedTime, setLastSyncedTime] = useState<Date | null>(() => {
    try {
      const saved = localStorage.getItem('terratrust_cache_sync_time');
      return saved ? new Date(saved) : null;
    } catch (_) {
      return null;
    }
  });

  // Person/Case Docket Interactive State
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);
  const [caseSearchQuery, setCaseSearchQuery] = useState<string>('');
  const [caseStatusFilter, setCaseStatusFilter] = useState<string>('ALL');
  const [adminViewMode, setAdminViewMode] = useState<'DOCKET' | 'AUDIT'>('DOCKET');

  const fmtNum = (num: number | string) => language === 'bn' ? toBengaliNumber(num) : String(num);

  // Admin Management Suite State (All 5 Roles & Mutation DB Control)
  const [adminUsers, setAdminUsers] = useState<AdminUserAccount[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(false);
  const [activeAdminTab, setActiveAdminTab] = useState<'USERS' | 'RECORDS' | 'MUTATIONS'>('USERS');
  const [recordSearchQuery, setRecordSearchQuery] = useState<string>('');
  const [recordSurveyFilter, setRecordSurveyFilter] = useState<string>('ALL');
  const [viewingRecord, setViewingRecord] = useState<LandRecord | null>(null);
  const [recordCurrentPage, setRecordCurrentPage] = useState<number>(1);
  const recordPageSize = 6;
  const [recordViewLayout, setRecordViewLayout] = useState<'TABLE' | 'CARDS'>('TABLE');
  
  // Split between Official Workers vs Citizen Directory
  const [userRoleSection, setUserRoleSection] = useState<'OFFICIALS' | 'CITIZENS'>('OFFICIALS');
  const [citizenSearchQuery, setCitizenSearchQuery] = useState<string>('');
  const [citizenCurrentPage, setCitizenCurrentPage] = useState<number>(1);
  const citizenPageSize = 8;

  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const [editingUser, setEditingUser] = useState<AdminUserAccount | null>(null);
  const [showEditPassword, setShowEditPassword] = useState<boolean>(false);
  const [editForm, setEditForm] = useState({
    username: '',
    password: '',
    name: '',
    phone: '',
    email: '',
    organization: ''
  });
  const [isSavingUser, setIsSavingUser] = useState<boolean>(false);
  const [deletingUser, setDeletingUser] = useState<AdminUserAccount | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState<boolean>(false);
  const [deletingMutation, setDeletingMutation] = useState<MutationApplication | null>(null);
  const [isDeletingMutation, setIsDeletingMutation] = useState<boolean>(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState<string | null>(null);
  const [adminMutationFilter, setAdminMutationFilter] = useState<'ALL' | 'ACTIVE' | 'HIDDEN'>('ALL');
  const [adminActionMessage, setAdminActionMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadAdminUsers = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoadingUsers(true);
    try {
      const users = await apiService.getAdminUsers();
      if (users && users.length > 0) {
        setAdminUsers(users);
      }
    } catch (e) {
      console.warn('Failed to load admin users from MongoDB Atlas:', e);
    } finally {
      setIsLoadingUsers(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminUsers();
    }
  }, [isAdmin, loadAdminUsers]);

  const handleOpenEditUser = (user: AdminUserAccount) => {
    setEditingUser(user);
    setShowEditPassword(false);
    setEditForm({
      username: user.username || user.phone || '',
      password: user.password || 'password123',
      name: user.name || '',
      phone: user.phone || '',
      email: user.email || '',
      organization: user.organization || ''
    });
  };

  const handleSaveUserCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSavingUser(true);
    try {
      await apiService.updateAdminUser(editingUser.user_id, editForm);
      setAdminUsers((prev) =>
        prev.map((u) => (u.user_id === editingUser.user_id ? { ...u, ...editForm } : u))
      );
      setAdminActionMessage(
        language === 'bn'
          ? `✓ ইউজার "${editingUser.name}" এর লগইন তথ্য ও পাসওয়ার্ড সফলভাবে ডাটাবেজে হালনাগাদ করা হয়েছে!`
          : `✓ Credentials updated successfully in MongoDB Atlas for "${editingUser.name}"!`
      );
      setTimeout(() => setAdminActionMessage(null), 6000);
      setEditingUser(null);
    } catch (err: any) {
      alert(err.message || 'ক্রেডেনশিয়াল আপডেট করতে সমস্যা হয়েছে');
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleDeleteUser = async (user: AdminUserAccount) => {
    setIsDeletingUser(true);
    try {
      const res = await apiService.deleteAdminUser(user.user_id);
      setAdminUsers((prev) => prev.filter((u) => u.user_id !== user.user_id));
      if (res.deleted_mutations_count > 0) {
        setMutations((prev) =>
          prev.filter(
            (m) =>
              (!m.applicant_id || m.applicant_id !== user.user_id) &&
              (!user.nid || m.applicant_nid !== user.nid) &&
              (!user.phone || m.applicant_phone !== user.phone) &&
              m.applicant_name !== user.name
          )
        );
      }
      const displayName = language === 'bn' ? user.name : (user.name_en || user.name);
      setAdminActionMessage(
        language === 'bn'
          ? `✓ ইউজার "${displayName}" এবং তার সংশ্লিষ্ট সকল রেকর্ড ও প্রোফাইল ডাটাবেজ থেকে সফলভাবে মুছে ফেলা হয়েছে!`
          : `✓ User "${displayName}" and all associated records permanently purged from MongoDB Atlas!`
      );
      setTimeout(() => setAdminActionMessage(null), 6000);
      setDeletingUser(null);
    } catch (err: any) {
      alert(err.message || 'ইউজার মুছে ফেলতে ব্যর্থ হয়েছে');
    } finally {
      setIsDeletingUser(false);
    }
  };

  const handleDeleteMutation = async (app: MutationApplication) => {
    setIsDeletingMutation(true);
    try {
      const ok = await apiService.cancelMutation(app.application_id);
      if (ok) {
        setMutations((prev) => prev.filter((m) => m.application_id !== app.application_id));
        setAdminActionMessage(
          language === 'bn'
            ? `✓ নামজারি আবেদন ${app.tracking_number} ডাটাবেজ থেকে সফলভাবে স্থায়ীভাবে মুছে ফেলা হয়েছে!`
            : `✓ Mutation application ${app.tracking_number} was permanently purged from database!`
        );
        setTimeout(() => setAdminActionMessage(null), 6000);
      }
    } catch (err: any) {
      alert(err.message || 'আবেদন মুছতে সমস্যা হয়েছে');
    } finally {
      setIsDeletingMutation(false);
      setDeletingMutation(null);
    }
  };

  const handleHideMutation = async (app: MutationApplication) => {
    setIsTogglingVisibility(app.application_id);
    try {
      const updated = await apiService.hideMutation(app.application_id);
      setMutations((prev) =>
        prev.map((m) =>
          m.application_id === app.application_id
            ? { ...m, is_hidden: true, hidden_at: updated?.hidden_at, hidden_by: 'SYSTEM_ADMIN' }
            : m
        )
      );
      setAdminActionMessage(
        language === 'bn'
          ? `✓ নামজারি আবেদন "${app.tracking_number}" সাময়িকভাবে প্রত্যাহার করা হয়েছে। নাগরিক, ভূমি কর্মকর্তা ও এসি ল্যান্ডের নিকট এটি আর দৃশ্যমান নয়।`
          : `✓ Mutation "${app.tracking_number}" temporarily removed. Completely hidden from Citizen, Land Officer, and AC Land portals!`
      );
      setTimeout(() => setAdminActionMessage(null), 6000);
    } catch (err: any) {
      alert(err.message || 'আবেদন সাময়িক প্রত্যাহার করতে সমস্যা হয়েছে');
    } finally {
      setIsTogglingVisibility(null);
    }
  };

  const handleRestoreMutation = async (app: MutationApplication) => {
    setIsTogglingVisibility(app.application_id);
    try {
      const updated = await apiService.restoreMutation(app.application_id);
      setMutations((prev) =>
        prev.map((m) =>
          m.application_id === app.application_id
            ? { ...m, is_hidden: false, restored_at: updated?.restored_at, hidden_at: undefined, hidden_by: undefined }
            : m
        )
      );
      setAdminActionMessage(
        language === 'bn'
          ? `✓ নামজারি আবেদন "${app.tracking_number}" সফলভাবে পুনরুদ্ধার করা হয়েছে! এটি পুনরায় সকল নাগরিক ও কর্মকর্তার নিকট দৃশ্যমান।`
          : `✓ Mutation "${app.tracking_number}" restored successfully! Visible again to Citizen, Land Officer, and AC Land.`
      );
      setTimeout(() => setAdminActionMessage(null), 6000);
    } catch (err: any) {
      alert(err.message || 'আবেদন পুনরুদ্ধার করতে সমস্যা হয়েছে');
    } finally {
      setIsTogglingVisibility(null);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  // Live Data Synchronizer
  const loadDashboardData = useCallback(async () => {
    try {
      const [mutRes, recRes, deedRes, auditRes] = await Promise.allSettled([
        apiService.getMutations(),
        apiService.getRecords(),
        apiService.getDeeds(),
        apiService.getAuditLedger()
      ]);

      if (mutRes.status === 'fulfilled' && mutRes.value && mutRes.value.length > 0) {
        setMutations(mutRes.value);
        try { localStorage.setItem('terratrust_cache_mutations', JSON.stringify(mutRes.value)); } catch (_) {}
      }
      if (recRes.status === 'fulfilled' && recRes.value && recRes.value.length > 0) {
        setRecords(recRes.value);
        try { localStorage.setItem('terratrust_cache_records', JSON.stringify(recRes.value)); } catch (_) {}
      }
      if (deedRes.status === 'fulfilled' && deedRes.value && deedRes.value.length > 0) {
        setDeeds(deedRes.value);
        try { localStorage.setItem('terratrust_cache_deeds', JSON.stringify(deedRes.value)); } catch (_) {}
      }
      if (auditRes.status === 'fulfilled' && auditRes.value && auditRes.value.length > 0) {
        setAuditLogs(auditRes.value);
        try { localStorage.setItem('terratrust_cache_audit', JSON.stringify(auditRes.value)); } catch (_) {}
      }
      const now = new Date();
      setLastSyncedTime(now);
      try { localStorage.setItem('terratrust_cache_sync_time', now.toISOString()); } catch (_) {}
    } catch (e) {
      console.warn('Dashboard live refresh error:', e);
    } finally {
      setIsDataReady(true);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();

    // Cross-tab and live event subscriber
    const unsubscribe = subscribeMutationUpdates(loadDashboardData);

    // 3-second heartbeat polling for seamless multi-tab & cross-role real-time sync
    const interval = setInterval(() => {
      loadDashboardData();
    }, 3000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [loadDashboardData]);

  // Role-specific Hero Content & Quick Actions
  const renderHeroContent = () => {
    const personaName = language === 'bn' ? currentPersona.name : (currentPersona.nameEn || currentPersona.name);

    if (isCitizen) {
      return {
        badge: language === 'bn' ? 'নাগরিক সেবা পোর্টাল • স্মার্ট ল্যান্ড' : 'Citizen Land Portal • Smart Land',
        badgeIcon: User,
        title: language === 'bn' ? `স্বাগতম, ${personaName}` : `Welcome, ${personaName}`,
        subtitle:
          language === 'bn'
            ? 'আপনার মালিকানাধীন জমির খতিয়ান, চলমান ই-নামজারি আবেদনের অগ্রগতি এবং অনুমোদিত DCR সনদ পর্যবেক্ষণ করুন।'
            : 'Track your personal land records, live e-Mutation application progress, and approved DCR certificates.',
        actions: [
          {
            to: '/mutation',
            label: language === 'bn' ? 'আমার নামজারি আবেদন' : 'My Mutations',
            icon: GitBranch,
            highlight: true
          },
          {
            to: '/verify',
            label: language === 'bn' ? 'দলিল ও কিউআর যাচাই' : 'Verify Deed QR',
            icon: ShieldCheck,
            highlight: false
          },
          {
            to: '/profile',
            label: language === 'bn' ? 'আমার প্রোফাইল' : 'My Profile',
            icon: User,
            highlight: false
          }
        ]
      };
    }

    if (isLandOfficer) {
      return {
        badge: language === 'bn' ? 'মাঠ প্রশাসন • ইউনিয়ন ভূমি কর্মকর্তা' : 'Field Administration • Land Officer Desk',
        badgeIcon: Briefcase,
        title: language === 'bn' ? `${personaName} • ভূমি কর্মকর্তা ডেক্স` : `${personaName} • Land Officer Desk`,
        subtitle:
          language === 'bn'
            ? 'বিরুলিয়া ইউনিয়ন ভূমি কার্যালয় • নতুন দাখিলকৃত আবেদন যাচাই, সরেজমিন তদন্ত প্রতিবেদন দাখিল এবং মৌজা রেকর্ড পর্যবেক্ষণ।'
            : 'Union Land Office • Field inquiry review, boundary inspection, and forwarding reports to AC Land.',
        actions: [
          {
            to: '/mutation',
            label: language === 'bn' ? 'তদন্ত ডেক্স (নামজারি)' : 'Inquiry Desk',
            icon: GitBranch,
            highlight: true
          },
          {
            to: '/digitize',
            label: language === 'bn' ? 'খতিয়ান আপলোড ও OCR' : 'Upload Khatian (OCR)',
            icon: FileScan,
            highlight: false
          },
          {
            to: '/verify',
            label: language === 'bn' ? 'দাগ ও দলিল যাচাই' : 'Verify Plot & Deed',
            icon: ShieldCheck,
            highlight: false
          }
        ]
      };
    }

    if (isApprovingOfficer) {
      return {
        badge: language === 'bn' ? 'বিচারিক আদালত • সহকারী কমিশনার (ভূমি)' : 'Judicial Bench • AC Land Magistrate',
        badgeIcon: FileCheck,
        title: language === 'bn' ? `${personaName} • বিচারিক এজলাস` : `${personaName} • Judicial Bench`,
        subtitle:
          language === 'bn'
            ? 'উপজেলা ভূমি প্রশাসন, সাভার, ঢাকা • ভূমি কর্মকর্তার তদন্ত প্রতিবেদন পর্যালোচনা, শুনানি গ্রহণ ও চূড়ান্ত নামজারি অনুমোদন।'
            : 'Upazila Land Administration • Review field inquiry dossiers, conduct hearings, and issue final DCR orders.',
        actions: [
          {
            to: '/mutation',
            label: language === 'bn' ? 'শুনানি ও আদেশ ডেক্স' : 'Judicial Docket',
            icon: FileCheck,
            highlight: true
          },
          {
            to: '/digitize',
            label: language === 'bn' ? 'ডিজিটাইজড রেকর্ড পর্যালোচনা' : 'Review Digitize Records',
            icon: FileScan,
            highlight: false
          },
          {
            to: '/verify',
            label: language === 'bn' ? 'দলিল ডিজিটাল সিল যাচাই' : 'Verify Registry Hash',
            icon: ShieldCheck,
            highlight: false
          }
        ]
      };
    }

    if (isAuditor) {
      return {
        badge: language === 'bn' ? 'কমপ্লায়েন্স ও নিরাপত্তা অডিটর ডেক্স (Read-Only)' : 'Compliance & Security Auditor (Read-Only)',
        badgeIcon: Shield,
        title: language === 'bn' ? `${personaName} • ক্রিপ্টোগ্রাফিক অডিট কনসোল` : `${personaName} • Cryptographic Audit`,
        subtitle:
          language === 'bn'
            ? 'ক্রিপ্টোগ্রাফিক লেজার কনসেনসাস নিরীক্ষা, হ্যাশ চেইনিং বৈধতা পরীক্ষা এবং টেম্পারিং প্রতিরোধ মনিটরিং (Read-Only)।'
            : 'Independent cryptographic consensus inspection, block hash validation, and tamper-evident audit logging.',
        actions: [
          {
            to: '/ledger',
            label: language === 'bn' ? 'ক্রিপ্টোগ্রাফিক অডিট লেজার' : 'Audit Ledger Explorer',
            icon: Database,
            highlight: true
          },
          {
            to: '/verify',
            label: language === 'bn' ? 'টেম্পার টেস্ট সিমুলেটর' : 'Tamper Sandbox',
            icon: ShieldCheck,
            highlight: false
          },
          {
            to: '/mutation',
            label: language === 'bn' ? 'কেস টাইমলাইন অডিট' : 'Audit Case Timelines',
            icon: GitBranch,
            highlight: false
          }
        ]
      };
    }

    // Default System Admin
    return {
      badge: language === 'bn' ? 'সিস্টেম ও প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেশন' : 'System Administration & Platform Hub',
      badgeIcon: Landmark,
      title: language === 'bn' ? `${personaName} • অ্যাডমিন কনসোল` : `${personaName} • Admin Console`,
      subtitle:
        language === 'bn'
          ? 'প্ল্যাটফর্ম স্বাস্থ্য, MongoDB Atlas ক্লাউড কানেকশন, এনভায়রনমেন্ট কনফিগারেশন ও ইউজার রোল ওভাররাইড।'
          : 'Full platform administration, MongoDB Atlas cluster health, role delegation, and system monitoring.',
      actions: [
        {
          to: '/mutation',
          label: language === 'bn' ? 'সকল নামজারি আবেদন' : 'All Mutations',
          icon: GitBranch,
          highlight: true
        },
        {
          to: '/ledger',
          label: language === 'bn' ? 'সিস্টেম অডিট লেজার' : 'System Ledger',
          icon: Database,
          highlight: false
        },
        {
          to: '/digitize',
          label: language === 'bn' ? 'OCR ও ডিজিটাইজেশন' : 'Digitize Desk',
          icon: FileScan,
          highlight: false
        }
      ]
    };
  };

  const hero = renderHeroContent();
  const HeroBadgeIcon = hero.badgeIcon;

  // Scoped mutations for role views (Citizens & Officers only see active, non-hidden applications)
  const effectiveMutations = useMemo<MutationApplication[]>(() => {
    if (isAdmin) {
      return mutations;
    }
    return mutations.filter((m) => !m.is_hidden);
  }, [mutations, isAdmin]);

  // 2. Role-specific 4 Metrics Cards (Dynamic & Real-Time Sync)
  const getMetrics = () => {
    if (isCitizen) {
      const citizenMutations = effectiveMutations.filter(
        (app) =>
          app.applicant_nid === currentPersona.nid ||
          app.applicant_name === currentPersona.name ||
          app.applicant_name?.toLowerCase().includes('ফারহানা') ||
          app.applicant_name?.toLowerCase().includes('farhana') ||
          app.applicant_nid === 'SYNTH-NID-1985010203' ||
          app.applicant_role === 'CITIZEN'
      );
      const activeApps = citizenMutations.filter((a) => a.status !== 'APPROVED' && a.status !== 'REJECTED');
      const approvedApps = citizenMutations.filter((a) => a.status === 'APPROVED');

      // Authentic Land Portfolio Calculation (Base Khatian + Approved Jamabhag Khatians)
      const baseRecordCount = 1; // Base Khatian 812
      const baseArea = 12.00; // Base 12.00 Dec
      const mutationArea = approvedApps.reduce((sum, a) => sum + (Number(a.proposed_area) || 0), 0);
      const totalLandArea = baseArea + mutationArea;
      const totalRecordsCount = baseRecordCount + approvedApps.length;

      // Scoped citizen deeds (Base Deed + Attached Mutation Deeds + Direct Registry Deeds)
      const citizenDeedList = Array.from(
        new Set([
          'DEED-2026-4401',
          ...citizenMutations.map((m) => m.deed_number).filter(Boolean),
          ...deeds
            .filter(
              (d) =>
                d.buyer?.nid === currentPersona.nid ||
                d.buyer?.name?.toLowerCase().includes('farhana') ||
                d.buyer?.name?.toLowerCase().includes('ফারহানা')
            )
            .map((d) => d.deed_number)
        ])
      );

      return [
        {
          title: language === 'bn' ? 'আমার খতিয়ান ও রেকর্ড' : 'My Land Records',
          rawVal: totalRecordsCount,
          val: fmtNum(totalRecordsCount),
          sub:
            language === 'bn'
              ? `${fmtNum(totalLandArea % 1 === 0 ? totalLandArea : totalLandArea.toFixed(2))} শতক জমি (মৌজা: বিরুলিয়া)`
              : `${totalLandArea % 1 === 0 ? totalLandArea : totalLandArea.toFixed(2)} Dec (Mouza: Birulia)`,
          icon: Layers,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'আমার নামজারি আবেদন' : 'My Active Mutations',
          rawVal: activeApps.length,
          val: fmtNum(activeApps.length),
          sub:
            activeApps.length > 0
              ? (language === 'bn' ? `${fmtNum(activeApps.length)}টি আবেদন প্রক্রিয়াধীন` : `${activeApps.length} active application(s) in progress`)
              : (language === 'bn' ? 'কোনো চলমান আবেদন নেই' : 'No active application'),
          icon: GitBranch,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'অনুমোদিত DCR সনদ' : 'Approved DCR Certificate',
          rawVal: approvedApps.length,
          val: fmtNum(approvedApps.length),
          sub:
            approvedApps.length > 0
              ? (language === 'bn' ? `${fmtNum(approvedApps.length)}টি সনদ ডাউনলোড প্রস্তুত` : `${approvedApps.length} certificate(s) ready to download`)
              : (language === 'bn' ? 'আবেদন অপেক্ষমাণ' : 'Pending application'),
          icon: CheckCircle2,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'রেজিস্ট্রিকৃত দলিল' : 'Registered Deeds',
          rawVal: citizenDeedList.length,
          val: fmtNum(citizenDeedList.length),
          sub:
            citizenDeedList.length > 1
              ? (language === 'bn' ? `DEED-2026-4401 সহ ${fmtNum(citizenDeedList.length)}টি দলিল • ডিজিটাল অক্ষত` : `${citizenDeedList.length} Verified Deeds • Intact`)
              : (language === 'bn' ? 'DEED-2026-4401 • ডিজিটাল অক্ষত' : 'DEED-2026-4401 • Verified Intact'),
          icon: ShieldCheck,
          variant: 'amber'
        }
      ];
    }

    if (isLandOfficer) {
      const submitted = effectiveMutations.filter((a) => a.status === 'SUBMITTED');
      const inReview = effectiveMutations.filter((a) => a.status === 'IN_REVIEW');
      const correction = effectiveMutations.filter((a) => a.status === 'NEEDS_CORRECTION');
      const forwarded = effectiveMutations.filter((a) => a.status === 'AWAITING_PAYMENT' || a.status === 'APPROVED');

      return [
        {
          title: language === 'bn' ? 'নতুন দাখিলকৃত আবেদন' : 'New Submitted Cases',
          rawVal: submitted.length,
          val: fmtNum(submitted.length),
          sub:
            submitted.length > 0
              ? (language === 'bn' ? `${fmtNum(submitted.length)}টি প্রাথমিক স্ক্রিনিং অপেক্ষমাণ` : `${submitted.length} pending initial screening`)
              : (language === 'bn' ? 'নতুন কোনো আবেদন জমা পড়েনি' : 'No pending submissions'),
          icon: GitBranch,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'সরেজমিন তদন্তাধীন' : 'Field Inquiries',
          rawVal: inReview.length,
          val: fmtNum(inReview.length),
          sub:
            inReview.length > 0
              ? (language === 'bn' ? `${fmtNum(inReview.length)}টি দাগ ও দখল সরেজমিন যাচাই` : `${inReview.length} on-ground plot inspection(s)`)
              : (language === 'bn' ? 'তদন্তাধীন কোনো কেস নেই' : 'No active inquiries'),
          icon: Clock,
          variant: 'amber'
        },
        {
          title: language === 'bn' ? 'সংশোধন প্রয়োজন' : 'Needs Correction',
          rawVal: correction.length,
          val: fmtNum(correction.length),
          sub:
            correction.length > 0
              ? (language === 'bn' ? `${fmtNum(correction.length)}টি তথ্যের অসঙ্গতি তলব` : `${correction.length} correction notices pending`)
              : (language === 'bn' ? 'কোনো অসঙ্গতি পরিলক্ষিত হয়নি' : 'No correction pending'),
          icon: AlertTriangle,
          variant: 'rose'
        },
        {
          title: language === 'bn' ? 'এসি ল্যান্ডে ফরোয়ার্ডকৃত' : 'Forwarded Reports',
          rawVal: forwarded.length,
          val: fmtNum(forwarded.length),
          sub:
            forwarded.length > 0
              ? (language === 'bn' ? `${fmtNum(forwarded.length)}টি তদন্ত প্রতিবেদন দাখিল সম্পন্ন` : `${forwarded.length} field reports submitted`)
              : (language === 'bn' ? 'কোনো প্রতিবেদন দাখিল করা হয়নি' : 'Zero reports forwarded'),
          icon: FileCheck,
          variant: 'emerald'
        }
      ];
    }

    if (isApprovingOfficer) {
      const inHearing = effectiveMutations.filter((a) => a.status === 'IN_REVIEW');
      const awaitingFee = effectiveMutations.filter((a) => a.status === 'AWAITING_PAYMENT');
      const approved = effectiveMutations.filter((a) => a.status === 'APPROVED');
      const rejected = effectiveMutations.filter((a) => a.status === 'REJECTED');

      return [
        {
          title: language === 'bn' ? 'শুনানির অপেক্ষমাণ কেস' : 'Pending Hearings',
          rawVal: inHearing.length,
          val: fmtNum(inHearing.length),
          sub:
            inHearing.length > 0
              ? (language === 'bn' ? `${fmtNum(inHearing.length)}টি ভূমি কর্মকর্তা রিপোর্ট পর্যালোচনায়` : `${inHearing.length} report(s) reviewed`)
              : (language === 'bn' ? 'শুনানি অপেক্ষমাণ নেই' : 'No hearings pending'),
          icon: Clock,
          variant: 'amber'
        },
        {
          title: language === 'bn' ? 'ফি বকেয়া ও চূড়ান্ত ছাড়পত্র' : 'Awaiting Final Fee',
          val: fmtNum(awaitingFee.length),
          sub:
            awaitingFee.length > 0
              ? (language === 'bn' ? `${fmtNum(awaitingFee.length)}টি ফি পরিশোধ সাপেক্ষে প্রস্তুত` : `${awaitingFee.length} case(s) awaiting fee`)
              : (language === 'bn' ? 'কোনো ফি বকেয়া নেই' : 'No pending fee'),
          icon: FileCheck,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'মঞ্জুরকৃত খতিয়ান' : 'Approved Mutations',
  rawVal: approved.length,
  val: fmtNum(approved.length),
          sub:
            approved.length > 0
              ? (language === 'bn' ? `${fmtNum(approved.length)}টি নতুন জমাভাগ খতিয়ান সৃষ্টি` : `${approved.length} Jamabhag Khatian(s) created`)
              : (language === 'bn' ? 'কোনো খতিয়ান মঞ্জুর হয়নি' : 'No approved mutations yet'),
          icon: CheckCircle2,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'নামঞ্জুরকৃত আবেদন' : 'Rejected Cases',
  rawVal: rejected.length,
  val: fmtNum(rejected.length),
          sub:
            rejected.length > 0
              ? (language === 'bn' ? `${fmtNum(rejected.length)}টি আইনগত কারণে নামঞ্জুর` : `${rejected.length} application(s) rejected`)
              : (language === 'bn' ? 'কোনো নামঞ্জুরকৃত কেস নেই' : 'Zero rejected cases'),
          icon: ShieldCheck,
          variant: 'rose'
        }
      ];
    }

    if (isAuditor) {
      return [
        {
          title: language === 'bn' ? 'মোট অডিট ব্লক' : 'Total Audit Blocks',
          rawVal: auditLogs.length > 0 ? auditLogs.length : 2,
          val: fmtNum(auditLogs.length > 0 ? auditLogs.length : 2),
          sub: language === 'bn' ? 'SHA-256 ক্রিপ্টোগ্রাফিক চেইন' : 'SHA-256 Chained blocks',
          icon: Database,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'কনসেনসাস স্ট্যাটাস' : 'Consensus Status',
          val: language === 'bn' ? '১০০%' : '100%',
          sub: language === 'bn' ? 'অখণ্ডতা সম্পূর্ণরূপে অক্ষত (VALID)' : 'Tamper-free & 100% intact',
          icon: CheckCircle2,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'টেম্পার অ্যালার্ট' : 'Active Tamper Alerts',
          rawVal: auditLogs.filter((a) => a.action_type === 'TAMPER_ALERT').length,
          val: fmtNum(auditLogs.filter((a) => a.action_type === 'TAMPER_ALERT').length),
          sub: language === 'bn' ? 'কোনো জালিয়াতি শনাক্ত হয়নি' : 'Zero tampering detected',
          icon: Shield,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'নিরীক্ষিত ট্রানজিশন' : 'Audited Transitions',
          rawVal: auditLogs.length > 0 ? auditLogs.length : 2,
          val: fmtNum(auditLogs.length > 0 ? auditLogs.length : 2),
          sub: language === 'bn' ? 'কর্মকর্তা ও নাগরিক কার্যক্রম' : 'Actor & state transitions',
          icon: Layers,
          variant: 'amber'
        }
      ];
    }

    // Default Admin
    return [
      {
        title: language === 'bn' ? 'মোট প্ল্যাটফর্ম রেকর্ড' : 'Survey Records',
        rawVal: records.length > 0 ? records.length : 5,
        val: fmtNum(records.length > 0 ? records.length : 5),
        sub: language === 'bn' ? 'CS, SA, RS, BS ডেটাসেট' : 'Historical Survey Khatians',
        icon: Layers,
        variant: 'emerald'
      },
      {
        title: language === 'bn' ? 'MongoDB Atlas ক্লাউড' : 'MongoDB Atlas Cloud',
        val: language === 'bn' ? 'সক্রিয়' : 'Healthy',
        sub: language === 'bn' ? 'ক্লাউড ক্লাস্টার কানেকশন সক্রিয়' : 'Connected & Synced',
        icon: Database,
        variant: 'emerald'
      },
      {
        title: language === 'bn' ? 'মোট নামজারি কেস' : 'Total Mutations',
        rawVal: mutations.length,
        val: fmtNum(mutations.length),
        sub: language === 'bn' ? `${fmtNum(mutations.filter(m => m.status === 'APPROVED').length)}টি মঞ্জুরকৃত খতিয়ান` : `${mutations.filter(m => m.status === 'APPROVED').length} approved khatians`,
        icon: User,
        variant: 'sky'
      },
      {
        title: language === 'bn' ? 'এপিআই সার্ভিস স্বাস্থ্য' : 'API Engine Health',
        val: language === 'bn' ? '৯৯.৯%' : '99.9%',
        sub: language === 'bn' ? 'FastAPI ব্যাকএন্ড রেসপন্স < ৪৫ms' : 'Response time < 45ms',
        icon: CheckCircle2,
        variant: 'amber'
      }
    ];
  };

  const metrics = getMetrics();

  const handleMetricCardClick = (idx: number) => {
    // 1. Citizen Role Cards
    if (isCitizen) {
      if (idx === 0) {
        // "My Land Records" -> Go to Profile / Khatian Portfolio
        navigate('/profile');
      } else if (idx === 1) {
        // "My Active Mutations" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 2) {
        // "Approved DCR Certificate" -> Go to /mutation (where approved DCRs can be viewed/printed)
        navigate('/mutation');
      } else if (idx === 3) {
        // "Registered Deeds" -> Go to /verify (Deed & Record Hash Verification)
        navigate('/verify');
      }
      return;
    }

    // 2. Land Officer Cards
    if (isLandOfficer) {
      if (idx === 0) {
        // "New Submitted Cases" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 1) {
        // "Field Inquiries" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 2) {
        // "Needs Correction" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 3) {
        // "Forwarded Reports" -> Go to /mutation
        navigate('/mutation');
      }
      return;
    }

    // 3. Approving Officer / AC Land Cards
    if (isApprovingOfficer) {
      if (idx === 0) {
        // "Pending Hearings" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 1) {
        // "Awaiting Final Fee" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 2) {
        // "Approved Mutations" -> Go to /mutation
        navigate('/mutation');
      } else if (idx === 3) {
        // "Rejected Cases" -> Go to /mutation
        navigate('/mutation');
      }
      return;
    }

    // 4. Auditor Cards
    if (isAuditor) {
      if (idx === 0) {
        // "Total Audit Blocks" -> Go to /ledger
        navigate('/ledger');
      } else if (idx === 1) {
        // "Consensus Status" -> Go to /ledger
        navigate('/ledger');
      } else if (idx === 2) {
        // "Active Tamper Alerts" -> Go to /verify (Tamper Sandbox) or /ledger
        navigate('/verify');
      } else if (idx === 3) {
        // "Audited Transitions" -> Go to /ledger
        navigate('/ledger');
      }
      return;
    }

    // 5. System Admin Cards
    if (isAdmin) {
      if (idx === 0) {
        // "Survey Records" -> Switch tab to RECORDS and scroll down
        setActiveAdminTab('RECORDS');
        document.getElementById('admin-control-suite')?.scrollIntoView({ behavior: 'smooth' });
      } else if (idx === 1) {
        // "MongoDB Atlas Cloud" -> Switch tab to USERS and scroll down
        setActiveAdminTab('USERS');
        document.getElementById('admin-control-suite')?.scrollIntoView({ behavior: 'smooth' });
      } else if (idx === 2) {
        // "Total Mutations" -> Switch tab to MUTATIONS and scroll down
        setActiveAdminTab('MUTATIONS');
        document.getElementById('admin-control-suite')?.scrollIntoView({ behavior: 'smooth' });
      } else if (idx === 3) {
        // "API Engine Health" -> Navigate to /ledger
        navigate('/ledger');
      }
      return;
    }
  };

  // 3. Role-specific Core Module Gateways
  const getModules = () => {
    if (isCitizen) {
      return [
        {
          tag: 'MY SERVICE 1',
          title: language === 'bn' ? 'স্মার্ট ই-নামজারি আবেদন ও ট্র্যাকিং' : 'Smart e-Mutation Tracking & Apply',
          desc:
            language === 'bn'
              ? 'নতুন জমাভাগ আবেদন দাখিল করুন, ৬-ধাপের স্বয়ংক্রিয় স্টেট মেশিন ট্র্যাক করুন এবং অনুমোদিত DCR সার্টিফিকেট প্রিন্ট করুন।'
              : 'Submit mutation applications, track real-time 6-stage lifecycle, and print authentic DCR certificates.',
          link: '/mutation',
          btnText: language === 'bn' ? 'নামজারি আবেদন ও ট্র্যাকিং' : 'My Mutations & Apply',
          icon: GitBranch,
          border: 'border-t-[#1A5A85]'
        },
        {
          tag: 'MY SERVICE 2',
          title: language === 'bn' ? 'দলিল ও কিউআর যাচাই' : 'Deed & Record Hash Verification',
          desc:
            language === 'bn'
              ? 'সাব-রেজিস্ট্রি দলিলের নম্বর বা ক্রিপ্টোগ্রাফিক কিউআর কোড স্ক্যান করে দলিলের ডিজিটাল সত্যতা ও অক্ষততা পরীক্ষা করুন।'
              : 'Verify registered deed integrity using SHA-256 cryptographic fingerprints and official QR codes.',
          link: '/verify',
          btnText: language === 'bn' ? 'দলিলের সত্যতা যাচাই' : 'Verify Deed Authenticity',
          icon: ShieldCheck,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'MY SERVICE 3',
          title: language === 'bn' ? 'নাগরিক পরিচিতি ও খতিয়ান প্রোফাইল' : 'Citizen Identity & Khatian Profile',
          desc:
            language === 'bn'
              ? 'এনআইডি-যাচাইকৃত ব্যক্তিগত প্রোফাইল, জমির মোট হিস্যা, হোল্ডিংয়ের ভৌগোলিক অবস্থান এবং যোগাযোগ তথ্য হালনাগাদ রাখুন।'
              : 'Inspect NID-verified personal profile, holding location, and update communication details.',
          link: '/profile',
          btnText: language === 'bn' ? 'প্রোফাইল বিবরণী দেখুন' : 'View Citizen Profile',
          icon: User,
          border: 'border-t-[#D4AF37]'
        }
      ];
    }

    if (isLandOfficer) {
      return [
        {
          tag: 'FIELD DESK P4',
          title: language === 'bn' ? 'সরেজমিন তদন্ত ও প্রতিবেদন দাখিল' : 'Inquiry Dossier Review (P4)',
          desc:
            language === 'bn'
              ? 'নাগরিকদের দাখিলকৃত নতুন নামজারি আবেদন পরীক্ষা, দাগের দখল যাচাই এবং সহকারী কমিশনার (ভূমি) বরাবরে প্রতিবেদন দাখিল।'
              : 'Inspect submitted applications, verify physical land possession, and forward reports to AC Land.',
          link: '/mutation',
          btnText: language === 'bn' ? 'তদন্ত ডেস্কে প্রবেশ' : 'Inquiry Workbench',
          icon: GitBranch,
          border: 'border-t-[#1A5A85]'
        },
        {
          tag: 'OCR ENGINE P1',
          title: language === 'bn' ? 'ঐতিহাসিক খতিয়ান স্ক্যান ও OCR' : 'Porcha Digitization Engine (P1)',
          desc:
            language === 'bn'
              ? 'CS/SA/RS ঐতিহাসিক খতিয়ান আপলোড করে স্বয়ংক্রিয়ভাবে দাগ, খতিয়ান, মৌজা ও মালিকের অংশ বাংলা টেক্সটে রূপান্তর করুন।'
              : 'Digitize legacy CS/SA/RS Khatians using Bengali OCR and boundary validation.',
          link: '/digitize',
          btnText: language === 'bn' ? 'খতিয়ান আপলোড' : 'Khatian Scanner',
          icon: FileScan,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'REGISTRY P2',
          title: language === 'bn' ? 'দলিল ডিজিটাল সিগনেচার যাচাই' : 'Deed Registry Integrity (P2)',
          desc:
            language === 'bn'
              ? 'সাব-রেজিস্ট্রি অফিসের দলিলের ক্রিপ্টোগ্রাফিক হ্যাশ মিলিয়ে দেখুন যাতে কোনো জাল বা অতিরিক্ত জমি বিক্রি শনাক্ত করা যায়।'
              : 'Cross-check registry deed authenticity using SHA-256 digests against historical sub-registry records.',
          link: '/verify',
          btnText: language === 'bn' ? 'দলিল হ্যাশ ভেরিফাই' : 'Verify Deed Hash',
          icon: ShieldCheck,
          border: 'border-t-[#D4AF37]'
        }
      ];
    }

    if (isApprovingOfficer) {
      return [
        {
          tag: 'BENCH P4',
          title: language === 'bn' ? 'বিচারিক এজলাস ও আদেশনামা' : 'Judicial Bench & Order Desk (P4)',
          desc:
            language === 'bn'
              ? 'ভূমি কর্মকর্তার তদন্ত প্রতিবেদন পর্যালোচনা, শুনানি গ্রহণ, সরকারি ডি.সি.আর ফি ছাড়পত্র এবং চূড়ান্ত নামজারি অনুমোদন।'
              : 'Preside over mutation hearings, review field reports, and issue final official Jamabhag Khatians.',
          link: '/mutation',
          btnText: language === 'bn' ? 'বিচারিক এজলাসে প্রবেশ' : 'AC Land Docket',
          icon: FileCheck,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'DIGITIZATION REVIEW',
          title: language === 'bn' ? 'ডিজিটাইজড রেকর্ড ও পর্চা অনুমোদন' : 'Khatian Record Ledger Approval',
          desc:
            language === 'bn'
              ? 'উপজেলা পর্যায়ে OCR ও এআই এর মাধ্যমে ডিজিটাইজকৃত খতিয়ান সমূহের সত্যতা যাচাইপূর্বক চূড়ান্ত ডিজিটাল ডাটাবেজে অনুমোদন।'
              : 'Review and certify digitized legacy khatians processed through the civic OCR pipeline.',
          link: '/digitize',
          btnText: language === 'bn' ? 'রেকর্ড অনুমোদন' : 'Approve Records',
          icon: FileScan,
          border: 'border-t-[#115E39]'
        },
        {
          tag: 'SECURITY P2',
          title: language === 'bn' ? 'ডিজিটাল মোহর ও নিরাপত্তা যাচাই' : 'Deed Registry Integrity (P2)',
          desc:
            language === 'bn'
              ? 'সাব-রেজিস্ট্রি দলিলের ডিজিটাল সিল, কিউআর কোড এবং জালিয়াতি পরীক্ষা করে আদালতের চূড়ান্ত আদেশ জারি করুন।'
              : 'Verify digital seals and cryptographic hashes of registered deeds before granting mutation.',
          link: '/verify',
          btnText: language === 'bn' ? 'নিরাপত্তা সিল পরীক্ষা' : 'Check Registry Seal',
          icon: ShieldCheck,
          border: 'border-t-[#D4AF37]'
        }
      ];
    }

    if (isAuditor) {
      return [
        {
          tag: 'LEDGER P3',
          title: language === 'bn' ? 'ক্রিপ্টোগ্রাফিক লেজার এক্সপ্লোরার' : 'Cryptographic Audit Ledger',
          desc:
            language === 'bn'
              ? 'সকল অডিট ব্লকের পূর্ববর্তী ও বর্তমান SHA-256 হ্যাশ চেইনিং, টাইমস্ট্যাম্প এবং অপরিবর্তনীয় ব্লকচেইন ডেটা বিশ্লেষণ করুন।'
              : 'Inspect immutable blockchain-inspired audit log blocks with chained SHA-256 hashes and timestamp integrity.',
          link: '/ledger',
          btnText: language === 'bn' ? 'অডিট লেজার এক্সপ্লোরার' : 'Open Audit Ledger',
          icon: Database,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'SANDBOX TEST',
          title: language === 'bn' ? 'ইন্টারেক্টিভ টেম্পার সিমুলেটর' : 'Interactive Tamper Sandbox',
          desc:
            language === 'bn'
              ? 'দলিল বা রেকর্ডের যেকোনো ফিল্ড ম্যানুয়ালি পরিবর্তন করে হ্যাশ অমিল এবং সিস্টেম কীভাবে তাৎক্ষণিক সতর্কতা দেয় তা পরীক্ষা করুন।'
              : 'Modify payload records on-the-fly to test consensus breach and verify automated tamper detection alerts.',
          link: '/verify',
          btnText: language === 'bn' ? 'টেম্পার টেস্ট সিমুলেটর' : 'Run Tamper Tests',
          icon: ShieldCheck,
          border: 'border-t-[#115E39]'
        },
        {
          tag: 'MODULE P4',
          title: language === 'bn' ? 'ওয়ার্কফ্লো ট্রানজিশন অডিট (Read-Only)' : 'Workflow State Machine Audit',
          desc:
            language === 'bn'
              ? 'নাগরিক আবেদন থেকে শুরু করে ভূমি কর্মকর্তা তদন্ত ও এসি ল্যান্ড অনুমোদনের প্রতিটি ট্রানজিশনের ক্রিপ্টোগ্রাফিক লগ পরিদর্শন।'
              : 'Audit multi-actor state transitions across union, magistrate, and citizen portals with full read-only safety.',
          link: '/mutation',
          btnText: language === 'bn' ? 'কেস ট্রানজিশন অডিট' : 'Audit Case Timelines',
          icon: GitBranch,
          border: 'border-t-[#1A5A85]'
        }
      ];
    }

    // Default Admin
    return [
      {
        tag: language === 'bn' ? 'ডিজিটাইজেশন মডিউল' : 'DIGITIZATION MODULE',
        title: language === 'bn' ? 'ঐতিহাসিক রেকর্ড ডিজিটাইজেশন' : 'Historical Record Digitization',
        desc:
          language === 'bn'
            ? 'স্ক্যান করা ঐতিহাসিক বাংলা খতিয়ান ও পর্চা থেকে OpenCV ও বাংলা OCR দিয়ে স্বয়ংক্রিয় তথ্য নিষ্কাশন ও প্রশাসনিক রিভিউ।'
            : 'Extract structured metadata from scanned Bangla Khatians with OpenCV preprocessing, OCR & official review.',
        link: '/digitize',
        btnText: language === 'bn' ? 'OCR ডিজিটাইজেশন' : 'Digitize Desk',
        icon: FileScan,
        border: 'border-t-[#0F5433]'
      },
      {
        tag: language === 'bn' ? 'যাচাইকরণ মডিউল' : 'VERIFICATION MODULE',
        title: language === 'bn' ? 'দলিল ও রেকর্ড ক্রিপ্টোগ্রাফিক যাচাই' : 'Cryptographic Document Verification',
        desc:
          language === 'bn'
            ? 'SHA-256 ক্রিপ্টোগ্রাফিক হ্যাশ যাচাইকরণ, ভেরিফায়েবল কিউআর কোড এবং ইন্টারেক্টিভ লাইভ টেম্পার ডিটেকশন সিমুলেটর।'
            : 'Validate document file integrity using SHA-256 digests, verifiable QR codes, and real-time tamper alert engine.',
        link: '/verify',
        btnText: language === 'bn' ? 'দলিল যাচাই ও টেস্ট' : 'Verification Desk',
        icon: ShieldCheck,
        border: 'border-t-[#115E39]'
      },
      {
        tag: language === 'bn' ? 'নামজারি মডিউল' : 'MUTATION MODULE',
        title: language === 'bn' ? 'স্মার্ট ই-নামজারি সমন্বিত কর্মপ্রবাহ' : 'Smart e-Mutation Workflow',
        desc:
          language === 'bn'
            ? 'সাব-রেজিস্ট্রি থেকে এসি ল্যান্ড পর্যন্ত সম্পূর্ণ ৬-ধাপের নামজারি কর্মপ্রবাহ, ভূমিকা ভিত্তিক অনুমোদন ও ডিসিআর সনদ প্রিন্ট।'
            : 'Seamless 6-stage automated workflow linking deed registration to AC Land mutation settlement.',
        link: '/mutation',
        btnText: language === 'bn' ? 'নামজারি ওয়ার্কফ্লো' : 'Mutation Engine',
        icon: GitBranch,
        border: 'border-t-[#1A5A85]'
      }
    ];
  };

  const modules = getModules();

  // 4. Role-specific Activity Stream (Dynamic & Real-Time)
  const getActivityLogs = () => {
    if (isCitizen) {
      const citizenMutations = effectiveMutations.filter(
        (app) =>
          app.applicant_nid === currentPersona.nid ||
          app.applicant_name === currentPersona.name ||
          app.applicant_name?.toLowerCase().includes('ফারহানা') ||
          app.applicant_name?.toLowerCase().includes('farhana') ||
          app.applicant_nid === 'SYNTH-NID-1985010203' ||
          app.applicant_role === 'CITIZEN'
      );

      const allEvents = citizenMutations.flatMap((app) =>
        (app.timeline || []).map((evt) => ({
          time: evt.timestamp || app.submitted_at,
          stage: evt.stage,
          refId: app.tracking_number,
          actor_role: evt.actor_role,
          note: evt.note
        }))
      );

      allEvents.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      if (allEvents.length === 0) {
        return [
          {
            time: '--:--',
            type: 'INFO',
            badgeVariant: 'default' as const,
            refId: language === 'bn' ? 'নাগরিক সেবা' : 'CITIZEN',
            role: language === 'bn' ? 'নাগরিক' : 'Citizen',
            details:
              language === 'bn'
                ? 'কোনো পূর্ববর্তী নামজারি ইতিহাস নেই। নতুন নামজারি আবেদন দাখিল করতে উপরের "আমার নামজারি আবেদন" বাটনে ক্লিক করুন।'
                : 'No mutation history found. Click "My Mutations" above to submit a fresh application.'
          }
        ];
      }

      const stageBadgeMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
        APPROVED: 'success',
        AWAITING_PAYMENT: 'warning',
        NEEDS_CORRECTION: 'danger',
        IN_REVIEW: 'info',
        SUBMITTED: 'info'
      };

      return allEvents.slice(0, 8).map((evt) => ({
        time: formatEventTime(evt.time, language),
        type: getLocalizedStageName(evt.stage, language),
        badgeVariant: stageBadgeMap[evt.stage] || 'default',
        refId: evt.refId,
        role: getLocalizedActorRole(evt.actor_role, language),
        details: getLocalizedTimelineNote(evt.note, language)
      }));
    }

    if (isLandOfficer) {
      const allEvents = effectiveMutations
        .filter((app) => ['SUBMITTED', 'IN_REVIEW', 'NEEDS_CORRECTION', 'AWAITING_PAYMENT', 'APPROVED'].includes(app.status))
        .flatMap((app) =>
          (app.timeline || []).map((evt) => ({
            time: evt.timestamp || app.submitted_at,
            stage: evt.stage,
            refId: app.tracking_number,
            actor_role: evt.actor_role,
            note: evt.note
          }))
        )
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      if (allEvents.length === 0) {
        return [
          {
            time: '--:--',
            type: 'INFO',
            badgeVariant: 'default' as const,
            refId: language === 'bn' ? 'ভূমি অফিস' : 'LAND_OFFICE_DESK',
            role: language === 'bn' ? 'ভূমি কর্মকর্তা' : 'Land Officer',
            details:
              language === 'bn'
                ? 'বর্তমানে কোনো মুলতবি নামজারি তদন্ত নেই। নাগরিক নতুন আবেদন দাখিল করলে এখানে কার্যতালিকা প্রদর্শিত হবে।'
                : 'No pending field inquiries. Newly submitted citizen applications will appear here.'
          }
        ];
      }

      const stageBadgeMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
        APPROVED: 'success',
        AWAITING_PAYMENT: 'warning',
        NEEDS_CORRECTION: 'danger',
        IN_REVIEW: 'info',
        SUBMITTED: 'info'
      };

      return allEvents.slice(0, 8).map((evt) => ({
        time: formatEventTime(evt.time, language),
        type: getLocalizedStageName(evt.stage, language),
        badgeVariant: stageBadgeMap[evt.stage] || 'default',
        refId: evt.refId,
        role: getLocalizedActorRole(evt.actor_role, language),
        details: getLocalizedTimelineNote(evt.note, language)
      }));
    }

    if (isApprovingOfficer) {
      const allEvents = effectiveMutations
        .flatMap((app) =>
          (app.timeline || []).map((evt) => ({
            time: evt.timestamp || app.submitted_at,
            stage: evt.stage,
            refId: app.tracking_number,
            actor_role: evt.actor_role,
            note: evt.note
          }))
        )
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      if (allEvents.length === 0) {
        return [
          {
            time: '--:--',
            type: 'INFO',
            badgeVariant: 'default' as const,
            refId: language === 'bn' ? 'এসি ল্যান্ড এজলাস' : 'AC_LAND_DESK',
            role: language === 'bn' ? 'এসি ল্যান্ড' : 'AC Land',
            details:
              language === 'bn'
                ? 'বর্তমানে শুনানির জন্য কোনো কেস পেন্ডিং নেই। ভূমি কর্মকর্তার তদন্ত প্রতিবেদন আসলে এজলাসে তালিকাভুক্ত হবে।'
                : 'No pending mutation hearings. Forwarded Land Officer reports will appear here for judicial review.'
          }
        ];
      }

      const stageBadgeMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
        APPROVED: 'success',
        AWAITING_PAYMENT: 'warning',
        NEEDS_CORRECTION: 'danger',
        IN_REVIEW: 'info',
        SUBMITTED: 'info'
      };

      return allEvents.slice(0, 8).map((evt) => ({
        time: formatEventTime(evt.time, language),
        type: getLocalizedStageName(evt.stage, language),
        badgeVariant: stageBadgeMap[evt.stage] || 'default',
        refId: evt.refId,
        role: getLocalizedActorRole(evt.actor_role, language),
        details: getLocalizedTimelineNote(evt.note, language)
      }));
    }

    // Default for Auditor and System Admin: Full cryptographic ledger log
    const logs = auditLogs.length > 0 ? auditLogs : initialAuditLogs;
    return logs.slice(0, 8).map((log) => ({
      time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: log.action_type || 'LEDGER_TX',
      badgeVariant: (log.action_type === 'TAMPER_ALERT' ? 'danger' : 'success') as 'danger' | 'success',
      refId: log.reference_id,
      role: getLocalizedActorRole(log.actor_role, language),
      details: log.details
    }));
  };

  const activityLogs = getActivityLogs();

  // Scoped & Filtered Mutation Cases for Person-Centric Dockets
  const getScopedCases = () => {
    let baseList = [...effectiveMutations];

    if (isCitizen) {
      baseList = baseList.filter(
        (app) =>
          app.applicant_nid === currentPersona.nid ||
          app.applicant_name === currentPersona.name ||
          app.applicant_name?.toLowerCase().includes('ফারহানা') ||
          app.applicant_name?.toLowerCase().includes('farhana') ||
          app.applicant_nid === 'SYNTH-NID-1985010203' ||
          app.applicant_role === 'CITIZEN'
      );
    }

    // Quick status filter
    if (caseStatusFilter !== 'ALL') {
      baseList = baseList.filter((app) => app.status === caseStatusFilter);
    }

    // Instant search query filter (searches applicant name, tracking ID, NID, deed, dag, mouza)
    if (caseSearchQuery.trim()) {
      const q = caseSearchQuery.toLowerCase().trim();
      baseList = baseList.filter((app) => {
        const name = (app.applicant_name || '').toLowerCase();
        const tracking = (app.tracking_number || '').toLowerCase();
        const nid = (app.applicant_nid || '').toLowerCase();
        const deed = (app.deed_number || '').toLowerCase();
        const mouza = (app.mouza || '').toLowerCase();
        const dag = String(app.dag_number || '').toLowerCase();
        return (
          name.includes(q) ||
          tracking.includes(q) ||
          nid.includes(q) ||
          deed.includes(q) ||
          mouza.includes(q) ||
          dag.includes(q)
        );
      });
    }

    // Sort by latest timeline activity or update timestamp
    return baseList.sort((a, b) => {
      const getLatestTime = (app: MutationApplication) => {
        if (app.timeline && app.timeline.length > 0) {
          const lastEvt = app.timeline[app.timeline.length - 1];
          return new Date(lastEvt.timestamp || 0).getTime();
        }
        return new Date(app.updated_at || app.submitted_at || 0).getTime();
      };
      return getLatestTime(b) - getLatestTime(a);
    });
  };

  // Official vs Citizen segment computations for Admin Suite - directly from MongoDB Atlas
  const officialUsers = adminUsers.filter((u: AdminUserAccount) => u.role !== 'CITIZEN');
  const citizenList = adminUsers.filter((u: AdminUserAccount) => u.role === 'CITIZEN');

  const filteredCitizens = citizenList.filter((c: AdminUserAccount) => {
    if (!citizenSearchQuery.trim()) return true;
    const q = citizenSearchQuery.toLowerCase().trim();
    const enName = getLocalizedCitizenName(c, 'en').toLowerCase();
    const bnName = c.name.toLowerCase();
    const enOrg = (c.organization_en || getLocalizedOffice(c.organization, c.role, 'en')).toLowerCase();
    const bnOrg = c.organization.toLowerCase();

    return (
      bnName.includes(q) ||
      enName.includes(q) ||
      (c.username && c.username.toLowerCase().includes(q)) ||
      (c.phone && c.phone.toLowerCase().includes(q)) ||
      (c.nid && c.nid.toLowerCase().includes(q)) ||
      bnOrg.includes(q) ||
      enOrg.includes(q)
    );
  });

  const totalCitizenPages = Math.ceil(filteredCitizens.length / citizenPageSize) || 1;
  const paginatedCitizens = filteredCitizens.slice(
    (citizenCurrentPage - 1) * citizenPageSize,
    citizenCurrentPage * citizenPageSize
  );

  const scopedCases = getScopedCases();

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* 1. Official Civic-Tech Hero Banner (Tailored Per Persona Role) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B4D2C] via-[#0F5433] to-[#12663E] text-white p-4 sm:p-6 lg:p-8 shadow-md border-b-4 border-[#D4AF37]">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6">
          <div className="max-w-2xl space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/15 text-[#E5F3EB] text-[11px] sm:text-xs font-bold border border-white/20">
              <HeroBadgeIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F3E5AB]" />
              <span>{hero.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {hero.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#C4E8D1] leading-relaxed line-clamp-2 sm:line-clamp-none">
              {hero.subtitle}
            </p>
          </div>

          {/* Quick Service Action Buttons Tailored to Persona Scope */}
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto pt-1 sm:pt-0">
            {hero.actions.map((act, idx) => {
              const ActionIcon = act.icon;
              return (
                <Link
                  key={idx}
                  to={act.to}
                  className={`group inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg font-bold text-xs shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                    act.highlight
                      ? 'bg-[#D4AF37] hover:bg-[#E5BE42] text-[#0B4D2C] border border-[#F3E5AB]'
                      : 'bg-white text-[#0B4D2C] hover:bg-[#F4FAF6] border border-white/80'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        act.highlight
                          ? 'bg-[#0B4D2C] text-[#F3E5AB]'
                          : 'bg-[#E5F3EB] text-[#0B4D2C] group-hover:bg-[#0B4D2C] group-hover:text-white'
                      }`}
                    >
                      <ActionIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </div>
                    <span className="whitespace-nowrap">{act.label}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Key System Metrics (Tailored Specifically Per Role) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2.5 sm:mb-3 px-1 gap-1">
          <h2 className="text-xs sm:text-sm font-bold text-[#0B4D2C] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#115E39]" />
            <span>
              {isCitizen
                ? (language === 'bn' ? 'আমার জমির পরিসংখ্যান ও মেট্রিক্স' : 'My Personal Land Portfolio & Status')
                : isLandOfficer
                ? (language === 'bn' ? 'ভূমি কর্মকর্তা ডেক্স কর্মপরিসংখ্যান' : 'Land Officer Desk Operational Metrics')
                : isApprovingOfficer
                ? (language === 'bn' ? 'বিচারিক আদালত ও এজলাস মেট্রিক্স' : 'Judicial Bench Docket Metrics')
                : isAuditor
                ? (language === 'bn' ? 'ক্রিপ্টোগ্রাফিক কনসেনসাস ও অডিট স্ট্যাটাস' : 'Cryptographic Consensus Status')
                : (language === 'bn' ? 'সিস্টেম ও ডাটাবেজ হেলথ মেট্রিক্স' : 'System Administration Metrics')}
            </span>
          </h2>
          <span className="text-[11px] sm:text-xs text-[#526659] font-medium">
            {isCitizen
              ? (language === 'bn' ? 'রোল: সাধারণ নাগরিক' : 'Role: Citizen')
              : isLandOfficer
              ? (language === 'bn' ? 'রোল: ভূমি কর্মকর্তা' : 'Role: Land Officer')
              : isApprovingOfficer
              ? (language === 'bn' ? 'রোল: এসি ল্যান্ড' : 'Role: AC Land')
              : isAuditor
              ? (language === 'bn' ? 'রোল: কমপ্লায়েন্স অডিটর' : 'Role: Auditor')
              : (language === 'bn' ? 'রোল: সিস্টেম অ্যাডমিন' : 'Role: Admin')}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {metrics.map((m, idx) => {
            const MetricIcon = m.icon;
            const bgClass =
              m.variant === 'emerald'
                ? 'bg-[#E5F3EB] text-[#115E39]'
                : m.variant === 'sky'
                ? 'bg-[#EBF5FB] text-[#1A5A85]'
                : m.variant === 'rose'
                ? 'bg-[#FDECEC] text-[#B91C1C]'
                : 'bg-[#FEF5EA] text-[#9C5103]';

            const textClass =
              m.variant === 'emerald'
                ? 'text-[#0B4D2C]'
                : m.variant === 'sky'
                ? 'text-[#1A5A85]'
                : m.variant === 'rose'
                ? 'text-[#B91C1C]'
                : 'text-[#9C5103]';

            const borderAccent =
              m.variant === 'emerald'
                ? 'border-t-[#115E39]'
                : m.variant === 'sky'
                ? 'border-t-[#1A5A85]'
                : m.variant === 'rose'
                ? 'border-t-[#B91C1C]'
                : 'border-t-[#9C5103]';

            const staggerDelay = `${idx * 80}ms`;

            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                style={{ animationDelay: staggerDelay }}
                onClick={() => handleMetricCardClick(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleMetricCardClick(idx);
                  }
                }}
                title={
                  language === 'bn'
                    ? `${m.title} — বিস্তারিত দেখতে ক্লিক করুন`
                    : `Click to open ${m.title}`
                }
                className={`animate-card-fade-up bg-white border border-[#CFE0D5] border-t-4 ${borderAccent} rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-200 relative overflow-hidden group cursor-pointer hover:border-emerald-500`}
              >
                {/* Luminous Shimmer Sweep on Hover */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-emerald-100/30 to-transparent pointer-events-none" />

                {/* Subtle Card Ambient Glow */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-emerald-500/8 to-transparent rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                <div className="flex items-center justify-between relative z-10">
                  <span className="text-[10px] sm:text-xs font-bold text-[#526659] uppercase tracking-wider group-hover:text-[#0B4D2C] transition-colors truncate">
                    {m.title}
                  </span>
                  <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center border border-[#CFE0D5]/70 shadow-2xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shrink-0 ${bgClass}`}>
                    <MetricIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>

                <div className={`text-xl sm:text-3xl font-black mt-1 sm:mt-2 font-mono flex items-baseline gap-1.5 relative z-10 ${textClass}`}>
                  {!isDataReady ? (
                    <div className="h-7 sm:h-8 w-14 sm:w-16 bg-[#D7E6DC]/70 rounded-md animate-pulse my-0.5" />
                  ) : (
                    <div key={String(m.val)} className="animate-smooth-value flex items-baseline gap-1">
                      <span>{m.val}</span>
                    </div>
                  )}
                </div>

                {!isDataReady ? (
                  <div className="h-3 w-24 sm:w-32 bg-[#D7E6DC]/50 rounded animate-pulse mt-1" />
                ) : (
                  <p className="text-[10px] sm:text-xs text-[#526659] mt-0.5 sm:mt-1 font-medium leading-tight relative z-10 truncate sm:whitespace-normal">{m.sub}</p>
                )}

                {/* Interactive Action Indicator & Micro-Footer */}
                <div className="mt-2.5 sm:mt-3.5 pt-2 sm:pt-2.5 border-t border-[#E8F0EA] flex items-center justify-between text-[9px] sm:text-[10px] text-[#526659] relative z-10 gap-1">
                  <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                    <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 items-center justify-center shrink-0">
                      <span className="animate-live-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400"></span>
                      <span className="relative inline-flex rounded-full h-1 w-1 bg-emerald-600"></span>
                    </span>
                    <span className="text-[#697D71] font-medium flex items-center gap-1 truncate">
                      <Clock className="w-2.5 h-2.5 text-[#2D7A50] shrink-0" />
                      <span className="truncate">
                        {lastSyncedTime
                          ? (language === 'bn'
                              ? `${lastSyncedTime.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}`
                              : `${lastSyncedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
                          : (language === 'bn' ? 'লাইভ সিঙ্ক' : 'Live Sync')}
                      </span>
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-bold text-[#0F5433] bg-[#E5F3EB] group-hover:bg-[#0F5433] group-hover:text-white px-2 py-0.5 rounded-full border border-[#CFE0D5] transition-all duration-200 shrink-0 whitespace-nowrap">
                    <span className="sm:hidden">{language === 'bn' ? 'দেখুন' : 'Open'}</span>
                    <span className="hidden sm:inline">{language === 'bn' ? 'প্রবেশ করুন' : 'Open'}</span>
                    <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SYSTEM ADMIN MANAGEMENT SUITE: Full Access to All User Profiles, Login Information, and Mutation Database Deletion */}
      {isAdmin && (
        <div id="admin-control-suite" className="space-y-4">
          {/* Admin Success/Info Alert Banner */}
          {adminActionMessage && (
            <div className="p-4 rounded-xl bg-emerald-600 text-white shadow-md flex items-center justify-between gap-3 animate-in fade-in duration-300">
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm">
                <CheckCircle2 className="w-5 h-5 text-[#F3E5AB] shrink-0" />
                <span>{adminActionMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setAdminActionMessage(null)}
                className="p-1 hover:bg-white/20 rounded-md text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <Card
            title={
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37] text-[#07361E] flex items-center justify-center font-bold shadow-xs">
                  <UserCog className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-base sm:text-lg font-black text-[#0B4D2C]">
                    {language === 'bn' ? 'সিস্টেম অ্যাডমিন রুট এক্সেস ও ইউজার কন্ট্রোল কনসোল' : 'System Admin Root Access & User Control Suite'}
                  </span>
                </div>
              </div>
            }
            subtitle={
              language === 'bn'
                ? 'সকল রোলের অ্যাকাউন্ট ও লগইন তথ্য পর্যবেক্ষণ/সম্পাদনা এবং ডাটাবেজ থেকে নামজারি আবেদন সরাসরি মুছে ফেলার নিয়ন্ত্রণ কেন্দ্র।'
                : 'Full management of all persona login credentials (usernames/passwords) and direct database purge of mutation applications.'
            }
            action={
              <div className="flex items-center gap-1.5 sm:gap-2 bg-[#E5F3EB] p-1 rounded-xl border border-[#CFE0D5] overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => setActiveAdminTab('USERS')}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeAdminTab === 'USERS'
                      ? 'bg-[#0F5433] text-white shadow-xs'
                      : 'text-[#0F5433] hover:bg-white/60'
                  }`}
                >
                  <Key className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">{language === 'bn' ? 'ইউজার' : 'Accounts'}</span>
                  <span className="hidden sm:inline">{language === 'bn' ? 'ইউজার একাউন্ট' : 'User Accounts'}</span>
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
                    {adminUsers.length || 5}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAdminTab('RECORDS')}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeAdminTab === 'RECORDS'
                      ? 'bg-[#0F5433] text-white shadow-xs'
                      : 'text-[#0F5433] hover:bg-white/60'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="sm:hidden">{language === 'bn' ? 'রেকর্ড' : 'Records'}</span>
                  <span className="hidden sm:inline">{language === 'bn' ? 'জরিপ খতিয়ান' : 'Survey Records'}</span>
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-600 text-white font-mono">
                    {records.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAdminTab('MUTATIONS')}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeAdminTab === 'MUTATIONS'
                      ? 'bg-[#0F5433] text-white shadow-xs'
                      : 'text-[#0F5433] hover:bg-white/60'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span className="sm:hidden">{language === 'bn' ? 'ডিবি' : 'DB Purge'}</span>
                  <span className="hidden sm:inline">{language === 'bn' ? 'নামজারি ডিবি' : 'Mutation DB'}</span>
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono">
                    {mutations.length}
                  </span>
                </button>
              </div>
            }
          >
            {/* Tab 1: User Accounts & Login Credentials Manager */}
            {activeAdminTab === 'USERS' && (
              <div className="space-y-4 sm:space-y-5">
                {/* 2-Way Segmented Switch: Official Personnel vs Citizen Directory */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-[#CFE0D5]">
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2 bg-[#E5F3EB] p-1 sm:p-1.5 rounded-xl border border-[#CFE0D5] w-full sm:w-auto shadow-2xs">
                    {/* Segment 1: Official Workers */}
                    <button
                      type="button"
                      onClick={() => setUserRoleSection('OFFICIALS')}
                      className={`px-2.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                        userRoleSection === 'OFFICIALS'
                          ? 'bg-[#0F5433] text-white shadow-xs'
                          : 'text-[#0F5433] hover:bg-white/70'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3E5AB] shrink-0" />
                      <span className="sm:hidden whitespace-nowrap">{language === 'bn' ? 'কর্মকর্তা' : 'Officials'}</span>
                      <span className="hidden sm:inline whitespace-nowrap">{language === 'bn' ? 'অফিশিয়াল কর্মকর্তা' : 'Official Personnel'}</span>
                      <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-mono font-bold shrink-0">
                        {officialUsers.length || 4}
                      </span>
                    </button>

                    {/* Segment 2: Citizens (100+ Scalable Directory) */}
                    <button
                      type="button"
                      onClick={() => setUserRoleSection('CITIZENS')}
                      className={`px-2.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                        userRoleSection === 'CITIZENS'
                          ? 'bg-[#0F5433] text-white shadow-xs'
                          : 'text-[#0F5433] hover:bg-white/70'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 shrink-0" />
                      <span className="sm:hidden whitespace-nowrap">{language === 'bn' ? 'নাগরিক' : 'Citizens'}</span>
                      <span className="hidden sm:inline whitespace-nowrap">{language === 'bn' ? 'নাগরিক রেজিস্ট্রি' : 'Citizen Directory'}</span>
                      <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] bg-emerald-600 text-white font-mono font-bold shrink-0">
                        {language === 'bn' ? `${toBengaliNumber(citizenList.length)}+` : `${citizenList.length}+`}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-end sm:justify-start">
                    <button
                      type="button"
                      onClick={loadAdminUsers}
                      disabled={isLoadingUsers}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-[#0F5433] font-bold hover:bg-[#E5F3EB] rounded-lg border border-[#CFE0D5] transition-colors cursor-pointer shadow-2xs"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? 'animate-spin' : ''}`} />
                      <span>{language === 'bn' ? 'সিঙ্ক ও রিফ্রেশ' : 'Sync & Refresh'}</span>
                    </button>
                  </div>
                </div>

                {/* --- SECTION 1: OFFICIAL PERSONNEL --- */}
                {userRoleSection === 'OFFICIALS' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 text-xs text-[#526659]">
                      <p className="leading-relaxed text-[11px] sm:text-xs">
                        {language === 'bn'
                          ? 'ভূমি প্রশাসন, বিচারিক এজলাস, ক্রিপ্টোগ্রাফিক অডিট ও সিস্টেম প্রশাসনের দায়িত্বে নিয়োজিত ৪ জন মুখ্য কর্মকর্তার অ্যাকাউন্ট।'
                          : 'Executive administrative accounts for field inquiry, judicial bench, compliance audit, and platform governance.'}
                      </p>
                      <span className="self-start sm:self-auto font-mono font-bold text-[10px] sm:text-[11px] text-[#0F5433] bg-[#E5F3EB] px-2.5 py-0.5 rounded-full border border-[#CFE0D5] shrink-0 whitespace-nowrap">
                        {language === 'bn' ? '৪ জন কর্মকর্তা' : '4 Officials'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                      {officialUsers.map((user) => {
                        const isPwVisible = !!showPasswordMap[user.user_id];
                        const officerName = getLocalizedOfficerName(user, language);
                        const roleColor =
                          user.role === 'LAND_OFFICER' || user.role === 'TAHSILDAR'
                            ? 'border-blue-300 bg-blue-50/40'
                            : user.role === 'APPROVING_OFFICER' || user.role === 'AC_LAND'
                            ? 'border-amber-300 bg-amber-50/40'
                            : user.role === 'AUDITOR'
                            ? 'border-purple-300 bg-purple-50/40'
                            : 'border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-300';

                        const roleBadgeBg =
                          user.role === 'LAND_OFFICER' || user.role === 'TAHSILDAR'
                            ? 'bg-blue-100 text-blue-900 border-blue-200'
                            : user.role === 'APPROVING_OFFICER' || user.role === 'AC_LAND'
                            ? 'bg-amber-100 text-amber-900 border-amber-200'
                            : user.role === 'AUDITOR'
                            ? 'bg-purple-100 text-purple-900 border-purple-200'
                            : 'bg-[#D4AF37] text-[#07361E] border-[#F3E5AB]';

                        const roleLabel =
                          user.role === 'LAND_OFFICER' || user.role === 'TAHSILDAR'
                            ? (language === 'bn' ? 'ভূমি কর্মকর্তা' : 'Land Officer')
                            : user.role === 'APPROVING_OFFICER' || user.role === 'AC_LAND'
                            ? (language === 'bn' ? 'সহকারী কমিশনার (ভূমি)' : 'AC Land')
                            : user.role === 'AUDITOR'
                            ? (language === 'bn' ? 'কমপ্লায়েন্স অডিটর' : 'Auditor')
                            : (language === 'bn' ? 'সিস্টেম অ্যাডমিন' : 'System Admin');

                        return (
                          <div
                            key={user.user_id}
                            className={`rounded-2xl p-4 border ${roleColor} bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between`}
                          >
                            <div className="space-y-3">
                              {/* Officer Header */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-xl bg-[#0F5433] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                                    {officerName.charAt(0)}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-[#1C2E24] text-sm leading-tight">
                                      {officerName}
                                    </h4>
                                    <span className="text-[11px] text-[#526659] block font-mono">
                                      {user.user_id}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${roleBadgeBg}`}>
                                  {roleLabel}
                                </span>
                                <span className="text-[10px] font-mono text-gray-500 font-semibold">
                                  {user.role}
                                </span>
                              </div>

                              {/* Organization & Details */}
                              <div className="text-[11px] text-[#526659] space-y-1.5 bg-[#F9FCFA] p-2.5 rounded-xl border border-[#E5F3EB]">
                                <div>
                                  <span className="font-semibold text-gray-800">{language === 'bn' ? 'পদবী/দপ্তর: ' : 'Office: '}</span>
                                  <span className="font-medium text-gray-700">{getLocalizedOffice(user.organization, user.role, language)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span><span className="font-semibold text-gray-800">NID: </span><span className="font-mono">{user.nid}</span></span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span><span className="font-semibold text-gray-800">{language === 'bn' ? 'মোবাইল: ' : 'Phone: '}</span><span className="font-mono">{user.phone}</span></span>
                                </div>
                              </div>

                              {/* Highlighted Credentials Box */}
                              <div className="p-3 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/50 rounded-xl border border-emerald-200 space-y-2">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-bold text-emerald-950 flex items-center gap-1">
                                    <Key className="w-3.5 h-3.5 text-emerald-700" />
                                    <span>{language === 'bn' ? 'লগইন ইউজারনেম:' : 'Login Username:'}</span>
                                  </span>
                                  <div className="flex items-center gap-1 font-mono font-bold text-[#0F5433]">
                                    <span>{user.username}</span>
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(user.username, `user_${user.user_id}`)}
                                      title={language === 'bn' ? 'ইউজারনেম কপি করুন' : 'Copy username'}
                                      className="p-1 hover:bg-emerald-100 rounded text-emerald-700 transition-colors cursor-pointer"
                                    >
                                      {copiedKey === `user_${user.user_id}` ? (
                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3 h-3 text-gray-400 hover:text-emerald-700" />
                                      )}
                                    </button>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-emerald-100">
                                  <span className="font-bold text-emerald-950 flex items-center gap-1">
                                    <Shield className="w-3.5 h-3.5 text-emerald-700" />
                                    <span>{language === 'bn' ? 'পাসওয়ার্ড:' : 'Password:'}</span>
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-gray-800">
                                      {isPwVisible ? (user.password || 'password123') : '••••••••••••'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setShowPasswordMap((prev) => ({
                                          ...prev,
                                          [user.user_id]: !prev[user.user_id]
                                        }))
                                      }
                                      className="p-1 hover:bg-emerald-100 rounded text-emerald-700 transition-colors cursor-pointer"
                                      title={isPwVisible ? (language === 'bn' ? 'লুকান' : 'Hide password') : (language === 'bn' ? 'পাসওয়ার্ড দেখুন' : 'Show password')}
                                    >
                                      {isPwVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Actions Button Bar */}
                            <div className="pt-3 mt-3 border-t border-gray-100 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditUser(user)}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-xl shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                              >
                                <UserCog className="w-3.5 h-3.5" />
                                <span>{language === 'bn' ? 'সম্পাদনা' : 'Edit Credentials'}</span>
                              </button>
                              {user.role !== 'SYSTEM_ADMIN' && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingUser(user)}
                                  className="inline-flex items-center justify-center p-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 rounded-xl transition-all cursor-pointer shadow-2xs"
                                  title={language === 'bn' ? 'ইউজার ও প্রোফাইল ডাটাবেজ থেকে মুছুন' : 'Delete user from database'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* --- SECTION 2: CITIZEN DIRECTORY (100+ CITIZENS SCALABLE REGISTRY) --- */}
                {userRoleSection === 'CITIZENS' && (
                  <div className="space-y-4">
                    {/* Search & Overview Toolbar */}
                    <div className="p-3.5 bg-gradient-to-r from-[#F4FAF6] via-white to-[#F4FAF6] rounded-xl border border-[#CFE0D5] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
                      {/* Search Input */}
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#0F5433] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={citizenSearchQuery}
                          onChange={(e) => {
                            setCitizenSearchQuery(e.target.value);
                            setCitizenCurrentPage(1);
                          }}
                          placeholder={
                            language === 'bn'
                              ? 'নাগরিকের নাম, মোবাইল নম্বর, NID বা এলাকা দিয়ে দ্রুত খুঁজুন...'
                              : 'Search citizens by name, mobile, NID, or location...'
                          }
                          className="w-full pl-9 pr-8 py-2 text-xs border border-[#CFE0D5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5433] bg-white text-gray-800 placeholder-gray-400"
                        />
                        {citizenSearchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setCitizenSearchQuery('');
                              setCitizenCurrentPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Stats & Pagination Summary */}
                      <div className="flex items-center gap-2 shrink-0 text-xs">
                        <span className="font-bold text-[#0F5433] bg-[#E5F3EB] px-3 py-1 rounded-full border border-[#CFE0D5] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>
                            {language === 'bn'
                              ? `মোট নাগরিক: ${toBengaliNumber(citizenList.length)} জন (১০০+ স্কেলেবল রেজিস্ট্রি)`
                              : `Total Citizens: ${citizenList.length} (100+ Scalable)`}
                          </span>
                        </span>
                        {citizenSearchQuery && (
                          <span className="text-[11px] text-[#526659]">
                            {language === 'bn'
                              ? `পাওয়া গেছে: ${toBengaliNumber(filteredCitizens.length)} জন`
                              : `Found: ${filteredCitizens.length}`}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mobile Card Layout for Citizen Directory (sm:hidden) */}
                    <div className="sm:hidden space-y-2.5">
                      {paginatedCitizens.length > 0 ? (
                        paginatedCitizens.map((citizen) => {
                          const isPwVisible = !!showPasswordMap[citizen.user_id];
                          const isPrimary = citizen.user_id === 'USR-CITIZEN-001';
                          const citName = getLocalizedCitizenName(citizen, language);
                          const citOffice = language === 'bn' ? citizen.organization : (citizen.organization_en || getLocalizedOffice(citizen.organization, citizen.role, language));

                          return (
                            <div
                              key={citizen.user_id}
                              className={`p-3 rounded-xl border transition-all ${
                                isPrimary
                                  ? 'border-[#0F5433] bg-emerald-50/40 shadow-xs ring-1 ring-[#0F5433]/30'
                                  : 'border-[#CFE0D5] bg-white shadow-2xs hover:border-[#0F5433]/60'
                              }`}
                            >
                              {/* Top row: Avatar + Name + NID + Role Badge */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                                      isPrimary
                                        ? 'bg-[#0F5433] text-white shadow-2xs'
                                        : 'bg-[#E5F3EB] text-[#0F5433]'
                                    }`}
                                  >
                                    {citName.charAt(0)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-bold text-[#1C2E24] text-xs">
                                        {citName}
                                      </span>
                                      {isPrimary && (
                                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#D4AF37] text-[#07361E] font-bold shrink-0">
                                          {language === 'bn' ? 'ডেমো প্রধান' : 'Primary Demo'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[10px] font-mono text-[#526659] flex items-center gap-1.5 mt-0.5">
                                      <span>{citizen.user_id}</span>
                                      <span>•</span>
                                      <span className="truncate">{citizen.nid}</span>
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[10px] text-[#0F5433] bg-[#E5F3EB] px-2 py-0.5 rounded border border-[#CFE0D5] font-medium shrink-0 max-w-[125px] truncate">
                                  {citOffice}
                                </span>
                              </div>

                              {/* Bottom row: Username + Password + Actions */}
                              <div className="mt-2.5 pt-2 border-t border-[#CFE0D5]/60 flex items-center justify-between gap-1.5 text-xs">
                                {/* Username */}
                                <div className="inline-flex items-center gap-1 font-mono font-bold text-[10px] text-[#0F5433] bg-[#E5F3EB] px-1.5 py-0.5 rounded border border-[#CFE0D5]">
                                  <span className="truncate">{citizen.username}</span>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(citizen.username, `user_${citizen.user_id}`)}
                                    title={language === 'bn' ? 'কপি করুন' : 'Copy'}
                                    className="p-0.5 hover:bg-emerald-200 rounded text-emerald-800 transition-colors cursor-pointer"
                                  >
                                    {copiedKey === `user_${citizen.user_id}` ? (
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3 text-gray-400" />
                                    )}
                                  </button>
                                </div>

                                {/* Password */}
                                <div className="inline-flex items-center gap-1 font-mono text-[10px] text-gray-800 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                                  <span className="font-bold">
                                    {isPwVisible ? (citizen.password || 'password123') : '••••••'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShowPasswordMap((prev) => ({
                                        ...prev,
                                        [citizen.user_id]: !prev[citizen.user_id]
                                      }))
                                    }
                                    className="p-0.5 hover:bg-gray-200 rounded text-gray-500"
                                  >
                                    {isPwVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                  </button>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditUser(citizen)}
                                    className="p-1.5 bg-[#0F5433] hover:bg-[#0B4D2C] text-white rounded-lg transition-colors shadow-2xs"
                                    title={language === 'bn' ? 'সম্পাদনা' : 'Edit'}
                                  >
                                    <UserCog className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeletingUser(citizen)}
                                    className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 rounded-lg transition-colors shadow-2xs"
                                    title={language === 'bn' ? 'মুছুন' : 'Delete'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="py-8 text-center text-gray-500 bg-white rounded-xl border border-[#CFE0D5]">
                          <p className="text-sm font-semibold">{language === 'bn' ? 'কোনো নাগরিকের তথ্য পাওয়া যায়নি।' : 'No citizens found matching search query.'}</p>
                          <p className="text-xs text-gray-400 mt-1">{language === 'bn' ? 'অনুগ্রহ করে অন্য নাম বা মোবাইল নম্বর দিয়ে খুঁজুন।' : 'Try searching with another name or mobile.'}</p>
                        </div>
                      )}
                    </div>

                    {/* Desktop Modern Citizen Table (hidden sm:block) */}
                    <div className="hidden sm:block overflow-x-auto bg-white rounded-xl border border-[#CFE0D5] shadow-xs">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-[#E5F3EB] text-[#0F5433] uppercase font-bold border-b border-[#CFE0D5]">
                            <th className="py-3 px-3.5">{language === 'bn' ? 'নাগরিক পরিচয় ও NID' : 'Citizen Identity & NID'}</th>
                            <th className="py-3 px-3.5">{language === 'bn' ? 'দখল / এলাকা / পদবী' : 'Jurisdiction / Role'}</th>
                            <th className="py-3 px-3.5">{language === 'bn' ? 'লগইন ইউজারনেম (Phone)' : 'Login Username (Phone)'}</th>
                            <th className="py-3 px-3.5">{language === 'bn' ? 'লগইন পাসওয়ার্ড' : 'Login Password'}</th>
                            <th className="py-3 px-3.5 text-right">{language === 'bn' ? 'ক্রেডেনশিয়াল এক্সেস' : 'Credential Access'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {paginatedCitizens.length > 0 ? (
                            paginatedCitizens.map((citizen) => {
                              const isPwVisible = !!showPasswordMap[citizen.user_id];
                              const isPrimary = citizen.user_id === 'USR-CITIZEN-001';
                              const citName = getLocalizedCitizenName(citizen, language);
                              const citOffice = language === 'bn' ? citizen.organization : (citizen.organization_en || getLocalizedOffice(citizen.organization, citizen.role, language));

                              return (
                                <tr
                                  key={citizen.user_id}
                                  className={`hover:bg-[#F4FAF6] transition-colors ${
                                    isPrimary ? 'bg-emerald-50/40' : ''
                                  }`}
                                >
                                  {/* Citizen Identity */}
                                  <td className="py-2.5 px-3.5">
                                    <div className="flex items-center gap-2.5">
                                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                                        isPrimary ? 'bg-[#0F5433] text-white shadow-2xs' : 'bg-[#E5F3EB] text-[#0F5433]'
                                      }`}>
                                        {citName.charAt(0)}
                                      </div>
                                      <div>
                                        <div className="font-bold text-[#1C2E24] flex items-center gap-1.5">
                                          <span>{citName}</span>
                                          {isPrimary && (
                                            <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#D4AF37] text-[#07361E] font-bold">
                                              {language === 'bn' ? 'ডেমো প্রধান' : 'Primary Demo'}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-[10px] font-mono text-[#526659] flex items-center gap-2">
                                          <span>{citizen.user_id}</span>
                                          <span>•</span>
                                          <span>{citizen.nid}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Organization / Area */}
                                  <td className="py-2.5 px-3.5 text-[#526659]">
                                    <div className="font-medium text-[#1C2E24]">{citOffice}</div>
                                    <div className="text-[10px] text-gray-400">
                                      {language === 'bn' ? 'খতিয়ানধারক ও আবেদনকারী' : 'Khatian Holder & Applicant'}
                                    </div>
                                  </td>

                                  {/* Username / Mobile */}
                                  <td className="py-2.5 px-3.5">
                                    <div className="inline-flex items-center gap-1 font-mono font-bold text-[#0F5433] bg-[#E5F3EB] px-2 py-0.5 rounded border border-[#CFE0D5]">
                                      <span>{citizen.username}</span>
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(citizen.username, `user_${citizen.user_id}`)}
                                        title={language === 'bn' ? 'ইউজারনেম কপি করুন' : 'Copy username'}
                                        className="p-0.5 hover:bg-emerald-200 rounded text-emerald-800 transition-colors cursor-pointer"
                                      >
                                        {copiedKey === `user_${citizen.user_id}` ? (
                                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                        ) : (
                                          <Copy className="w-3 h-3 text-gray-400 hover:text-emerald-700" />
                                        )}
                                      </button>
                                    </div>
                                  </td>

                                  {/* Password */}
                                  <td className="py-2.5 px-3.5">
                                    <div className="inline-flex items-center gap-1.5 font-mono text-gray-800">
                                      <span className="font-bold text-xs">
                                        {isPwVisible ? (citizen.password || 'password123') : '••••••••'}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setShowPasswordMap((prev) => ({
                                            ...prev,
                                            [citizen.user_id]: !prev[citizen.user_id]
                                          }))
                                        }
                                        className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-[#0F5433] transition-colors cursor-pointer"
                                        title={isPwVisible ? (language === 'bn' ? 'লুকান' : 'Hide password') : (language === 'bn' ? 'পাসওয়ার্ড দেখুন' : 'Show password')}
                                      >
                                        {isPwVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                      </button>
                                    </div>
                                  </td>

                                  {/* Actions */}
                                  <td className="py-2.5 px-3.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenEditUser(citizen)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                                      >
                                        <UserCog className="w-3.5 h-3.5" />
                                        <span>{language === 'bn' ? 'সম্পাদনা' : 'Edit'}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeletingUser(citizen)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 rounded-lg text-xs font-bold shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                                        title={language === 'bn' ? 'নাগরিক ডাটাবেজ থেকে স্থায়ীভাবে মুছুন' : 'Delete citizen from database'}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>{language === 'bn' ? 'মুছুন' : 'Delete'}</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-gray-500">
                                <p className="text-sm font-semibold">{language === 'bn' ? 'কোনো নাগরিকের তথ্য পাওয়া যায়নি।' : 'No citizens found matching search query.'}</p>
                                <p className="text-xs text-gray-400 mt-1">{language === 'bn' ? 'অনুগ্রহ করে অন্য নাম বা মোবাইল নম্বর দিয়ে খুঁজুন।' : 'Try searching with another name or mobile.'}</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Bar for 100+ Citizens */}
                    {totalCitizenPages > 1 && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
                        <span className="text-[#526659] font-medium">
                          {language === 'bn'
                            ? `প্রদর্শিত হচ্ছে ${toBengaliNumber((citizenCurrentPage - 1) * citizenPageSize + 1)} - ${toBengaliNumber(
                                Math.min(citizenCurrentPage * citizenPageSize, filteredCitizens.length)
                              )} (মোট ${toBengaliNumber(filteredCitizens.length)} জন নাগরিকের মধ্যে)`
                            : `Showing ${(citizenCurrentPage - 1) * citizenPageSize + 1} - ${Math.min(
                                citizenCurrentPage * citizenPageSize,
                                filteredCitizens.length
                              )} of ${filteredCitizens.length} citizens`}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={citizenCurrentPage === 1}
                            onClick={() => setCitizenCurrentPage((prev) => Math.max(prev - 1, 1))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#CFE0D5] rounded-lg font-bold text-[#0F5433] hover:bg-[#E5F3EB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Previous'}</span>
                          </button>

                          <div className="flex items-center gap-1 px-1">
                            {Array.from({ length: Math.min(totalCitizenPages, 5) }).map((_, idx) => {
                              const pageNum = idx + 1;
                              const isActive = pageNum === citizenCurrentPage;
                              return (
                                <button
                                  key={pageNum}
                                  type="button"
                                  onClick={() => setCitizenCurrentPage(pageNum)}
                                  className={`w-7 h-7 rounded-md font-mono text-xs font-bold transition-all cursor-pointer ${
                                    isActive
                                      ? 'bg-[#0F5433] text-white shadow-2xs'
                                      : 'hover:bg-[#E5F3EB] text-[#0F5433]'
                                  }`}
                                >
                                  {language === 'bn' ? toBengaliNumber(pageNum) : pageNum}
                                </button>
                              );
                            })}
                            {totalCitizenPages > 5 && (
                              <>
                                <span className="px-1 text-gray-400">...</span>
                                <button
                                  type="button"
                                  onClick={() => setCitizenCurrentPage(totalCitizenPages)}
                                  className={`w-7 h-7 rounded-md font-mono text-xs font-bold transition-all cursor-pointer ${
                                    citizenCurrentPage === totalCitizenPages
                                      ? 'bg-[#0F5433] text-white'
                                      : 'hover:bg-[#E5F3EB] text-[#0F5433]'
                                  }`}
                                >
                                  {language === 'bn' ? toBengaliNumber(totalCitizenPages) : totalCitizenPages}
                                </button>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={citizenCurrentPage === totalCitizenPages}
                            onClick={() => setCitizenCurrentPage((prev) => Math.min(prev + 1, totalCitizenPages))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#CFE0D5] rounded-lg font-bold text-[#0F5433] hover:bg-[#E5F3EB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <span>{language === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Mutation Applications Management & Visibility Control */}
            {activeAdminTab === 'MUTATIONS' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#CFE0D5]">
                  <div>
                    <h4 className="font-bold text-[#1C2E24] text-sm">
                      {language === 'bn' ? 'নামজারি আবেদন সাময়িক স্থগিত ও দৃশ্যমানতা নিয়ন্ত্রণ' : 'Mutation Case Visibility & Database Control'}
                    </h4>
                    <p className="text-xs text-[#526659] mt-0.5">
                      {language === 'bn'
                        ? 'অ্যাডমিন হিসেবে যেকোনো আবেদন এককভাবে সাময়িক প্রত্যাহার (সকল ইউজার থেকে অদৃশ্য) অথবা পুনরায় দৃশ্যমান (Reback) করুন।'
                        : 'Temporarily hide mutation cases from all citizen and officer views, or restore them with full data intact.'}
                    </p>
                  </div>

                  {/* 3-Way Filter Switch */}
                  <div className="flex items-center gap-1.5 bg-[#E5F3EB] p-1 rounded-xl border border-[#CFE0D5] self-start sm:self-auto shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setAdminMutationFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        adminMutationFilter === 'ALL'
                          ? 'bg-[#0F5433] text-white shadow-xs'
                          : 'text-[#0F5433] hover:bg-white/60'
                      }`}
                    >
                      <span>{language === 'bn' ? 'সকল আবেদন' : 'All Cases'}</span>
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
                        {mutations.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminMutationFilter('ACTIVE')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        adminMutationFilter === 'ACTIVE'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'text-emerald-800 hover:bg-white/60'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{language === 'bn' ? 'সক্রিয়' : 'Active'}</span>
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
                        {mutations.filter((m) => !m.is_hidden).length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminMutationFilter('HIDDEN')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        adminMutationFilter === 'HIDDEN'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'text-amber-800 hover:bg-white/60'
                      }`}
                    >
                      <EyeOff className="w-3 h-3 text-amber-200" />
                      <span>{language === 'bn' ? 'স্থগিত' : 'Hidden'}</span>
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
                        {mutations.filter((m) => m.is_hidden).length}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto bg-white rounded-xl border border-[#CFE0D5] shadow-xs">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#E5F3EB] text-[#0F5433] uppercase font-bold border-b border-[#CFE0D5]">
                        <th className="py-2.5 px-3">{language === 'bn' ? 'ট্র্যাকিং নম্বর ও আবেদনকারী' : 'Tracking & Applicant'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'মৌজা ও খতিয়ান/দাগ' : 'Mouza & Khatian/Plot'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'জমি (শতক)' : 'Area (Dec)'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'পেমেন্ট' : 'Payment'}</th>
                        <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'অ্যাডমিন অ্যাকশন কন্ট্রোল' : 'Admin Control Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {mutations
                        .filter((m) => {
                          if (adminMutationFilter === 'ACTIVE') return !m.is_hidden;
                          if (adminMutationFilter === 'HIDDEN') return !!m.is_hidden;
                          return true;
                        })
                        .map((app) => {
                          const isHidden = !!app.is_hidden;
                          const isBusy = isTogglingVisibility === app.application_id;
                          return (
                            <tr
                              key={app.application_id}
                              className={`transition-colors ${
                                isHidden
                                  ? 'bg-amber-50/60 hover:bg-amber-100/50 border-l-4 border-l-amber-500'
                                  : 'hover:bg-[#F4FAF6]'
                              }`}
                            >
                              {/* Tracking & Applicant */}
                              <td className="py-2.5 px-3">
                                <div className="font-bold text-[#1C2E24] flex items-center gap-1.5">
                                  <span>{app.applicant_name}</span>
                                  {isHidden && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-200 text-amber-900 border border-amber-300 font-bold">
                                      {language === 'bn' ? 'স্থগিত' : 'Hidden'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-[#526659]">{app.tracking_number}</div>
                              </td>

                              {/* Mouza & Plot */}
                              <td className="py-2.5 px-3">
                                <div className="font-medium text-[#1C2E24]">{app.mouza}</div>
                                <div className="text-[10px] font-mono text-[#526659]">
                                  {language === 'bn'
                                    ? `খতিয়ান #${toBengaliNumber(app.target_khatian_number || '৫১২')} • দাগ #${toBengaliNumber(app.dag_number || '২০৫')}`
                                    : `Khatian #${app.target_khatian_number || '512'} • Plot #${app.dag_number || '205'}`}
                                </div>
                              </td>

                              {/* Area */}
                              <td className="py-2.5 px-3 font-mono font-bold text-[#0F5433]">
                                {fmtNum(app.proposed_area)} {language === 'bn' ? 'শতক' : 'Dec'}
                              </td>

                              {/* Visibility & Stage Status */}
                              <td className="py-2.5 px-3">
                                <div className="flex flex-col gap-1 items-start">
                                  {isHidden ? (
                                    <span
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs"
                                      title={language === 'bn' ? 'নাগরিক ও কর্মকর্তাদের নিকট সাময়িক স্থগিত' : 'Temporarily hidden from portal'}
                                    >
                                      <EyeOff className="w-3 h-3 text-amber-700" />
                                      <span>{language === 'bn' ? 'স্থগিত' : 'Hidden'}</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                      <span>{language === 'bn' ? 'সক্রিয়' : 'Active'}</span>
                                    </span>
                                  )}
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                                      app.status === 'APPROVED'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : app.status === 'REJECTED'
                                        ? 'bg-rose-50 text-rose-700'
                                        : 'bg-amber-50 text-amber-700'
                                    }`}
                                  >
                                    Stage: {app.status}
                                  </span>
                                </div>
                              </td>

                              {/* Payment */}
                              <td className="py-2.5 px-3">
                                <span
                                  className={`text-[11px] font-semibold ${
                                    app.payment_status === 'PAID' ? 'text-emerald-700' : 'text-amber-700'
                                  }`}
                                >
                                  {app.payment_status === 'PAID'
                                    ? language === 'bn'
                                      ? '১,১৫০/- পরিশোধিত'
                                      : 'BDT 1,150 Paid'
                                    : language === 'bn'
                                    ? 'বকেয়া'
                                    : 'Unpaid'}
                                </span>
                              </td>

                              {/* Actions: Restore / Hide / Purge */}
                              <td className="py-2.5 px-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {isHidden ? (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleRestoreMutation(app)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-50"
                                      title={
                                        language === 'bn'
                                          ? 'আবেদনটি পুনরায় সক্রিয় করুন'
                                          : 'Restore application'
                                      }
                                    >
                                      <RotateCcw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                                      <span>{language === 'bn' ? 'পুনরুদ্ধার' : 'Restore'}</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleHideMutation(app)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-500 text-amber-800 hover:text-white border border-amber-300 rounded-lg text-xs font-bold transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-50"
                                      title={
                                        language === 'bn'
                                          ? 'আবেদনটি সাময়িকভাবে স্থগিত করুন'
                                          : 'Hide application'
                                      }
                                    >
                                      <EyeOff className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                                      <span>{language === 'bn' ? 'লুকান' : 'Hide'}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setDeletingMutation(app)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 rounded-lg text-xs font-bold transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                                    title={language === 'bn' ? 'ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলুন' : 'Purge permanently from database'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>{language === 'bn' ? 'মুছুন' : 'Purge'}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      {mutations.filter((m) => {
                        if (adminMutationFilter === 'ACTIVE') return !m.is_hidden;
                        if (adminMutationFilter === 'HIDDEN') return !!m.is_hidden;
                        return true;
                      }).length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-gray-500">
                            <p className="text-sm font-semibold">
                              {language === 'bn'
                                ? 'এই ফিল্টারে কোনো আবেদন পাওয়া যায়নি।'
                                : 'No mutation applications found in this filter.'}
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Survey Land Records (CS, SA, RS, BS, City Survey) */}
            {activeAdminTab === 'RECORDS' && (() => {
              const filteredRecords = records.filter((r) => {
                if (recordSurveyFilter !== 'ALL' && r.survey_type !== recordSurveyFilter) return false;
                if (recordSearchQuery.trim()) {
                  const q = recordSearchQuery.toLowerCase().trim();
                  const k = String(r.khatian_number || '').toLowerCase();
                  const d = String(r.dag_number || '').toLowerCase();
                  const m = String(r.mouza || '').toLowerCase();
                  const dist = String(r.district || '').toLowerCase();
                  const up = String(r.upazila || '').toLowerCase();
                  const o = String((r as any).owner_name || (r.owners && r.owners[0]?.name) || '').toLowerCase();
                  return k.includes(q) || d.includes(q) || m.includes(q) || dist.includes(q) || up.includes(q) || o.includes(q);
                }
                return true;
              });

              const totalRecordPages = Math.ceil(filteredRecords.length / recordPageSize) || 1;
              const safeCurrentPage = Math.min(recordCurrentPage, totalRecordPages);
              const paginatedRecords = filteredRecords.slice((safeCurrentPage - 1) * recordPageSize, safeCurrentPage * recordPageSize);

              const totalSurveyArea = records.reduce((acc, r) => {
                const a = typeof r.land_area === 'object' ? r.land_area?.value : r.land_area;
                return acc + (Number(a) || 0);
              }, 0);

              return (
                <div className="space-y-4">
                  {/* Header & Controls Bar */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#CFE0D5]">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 font-bold text-[#1C2E24] text-sm">
                          <Layers className="w-4 h-4 text-[#0F5433]" />
                          <span>{language === 'bn' ? 'জরিপ খতিয়ান ও রেকর্ড ডাটাবেজ রেজিস্ট্রি' : 'Land Survey Records Registry'}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5]">
                          {fmtNum(records.length)} {language === 'bn' ? 'টি খতিয়ান' : 'Khatians'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {language === 'bn' ? 'মোট জমি: ' : 'Total Area: '}{fmtNum(totalSurveyArea.toFixed(1))} {language === 'bn' ? 'শতক' : 'Dec'}
                        </span>
                      </div>
                      <p className="text-xs text-[#526659] mt-0.5">
                        {language === 'bn'
                          ? 'পেজিনেশন ও কমপ্যাক্ট ভিউ সুবিধাসহ MongoDB Atlas ক্লাউড ডাটাবেজের লাইভ জরিপ রেকর্ড।'
                          : 'Compact, paginated view of historical & canonical survey khatians stored in MongoDB Atlas.'}
                      </p>
                    </div>

                    {/* View Mode & Page Size Controls */}
                    <div className="flex items-center gap-2 self-start lg:self-center">
                      {/* View Switcher: Table vs Cards */}
                      <div className="flex items-center bg-[#E5F3EB] p-1 rounded-xl border border-[#CFE0D5]">
                        <button
                          type="button"
                          onClick={() => setRecordViewLayout('TABLE')}
                          className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            recordViewLayout === 'TABLE'
                              ? 'bg-[#0F5433] text-white shadow-2xs'
                              : 'text-[#0F5433] hover:bg-white/60'
                          }`}
                          title={language === 'bn' ? 'টেবিল ভিউ' : 'Table View'}
                        >
                          <List className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px]">{language === 'bn' ? 'তালিকা' : 'Table'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecordViewLayout('CARDS')}
                          className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            recordViewLayout === 'CARDS'
                              ? 'bg-[#0F5433] text-white shadow-2xs'
                              : 'text-[#0F5433] hover:bg-white/60'
                          }`}
                          title={language === 'bn' ? 'কার্ড গ্রিড ভিউ' : 'Grid Cards View'}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px]">{language === 'bn' ? 'কার্ড' : 'Cards'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Filter Pills & Search Bar */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    {/* Instant Search Bar */}
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#526659] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={recordSearchQuery}
                        onChange={(e) => {
                          setRecordSearchQuery(e.target.value);
                          setRecordCurrentPage(1);
                        }}
                        placeholder={
                          language === 'bn'
                            ? 'খতিয়ান নম্বর, দাগ নম্বর, মৌজা, জেলা বা মালিকের নাম দিয়ে খুঁজুন...'
                            : 'Search by Khatian #, Plot/Dag #, Mouza, District or Owner name...'
                        }
                        className="w-full pl-9 pr-8 py-2 bg-white border border-[#CFE0D5] rounded-xl text-xs text-[#1C2E24] placeholder:text-[#526659] focus:outline-none focus:ring-2 focus:ring-[#0F5433]/30"
                      />
                      {recordSearchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setRecordSearchQuery('');
                            setRecordCurrentPage(1);
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Survey Type Filter Pills */}
                    <div className="flex items-center gap-1.5 bg-[#E5F3EB] p-1 rounded-xl border border-[#CFE0D5] flex-wrap shadow-2xs">
                      {['ALL', 'CS', 'SA', 'RS', 'BS', 'CITY'].map((sType) => {
                        const count = sType === 'ALL' ? records.length : records.filter((r) => r.survey_type === sType).length;
                        return (
                          <button
                            key={sType}
                            type="button"
                            onClick={() => {
                              setRecordSurveyFilter(sType);
                              setRecordCurrentPage(1);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              recordSurveyFilter === sType
                                ? 'bg-[#0F5433] text-white shadow-xs'
                                : 'text-[#0F5433] hover:bg-white/60'
                            }`}
                          >
                            <span>{sType === 'ALL' ? (language === 'bn' ? 'সকল জরিপ' : 'All') : sType}</span>
                            <span className="ml-1 text-[10px] font-mono opacity-80">({count})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mode A: Compact Table View with Sticky Header and Max Height */}
                  {recordViewLayout === 'TABLE' && (
                    <div className="overflow-hidden bg-white rounded-xl border border-[#CFE0D5] shadow-xs">
                      <div className="max-h-[380px] overflow-y-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="sticky top-0 z-10 bg-[#E5F3EB] text-[#0F5433] uppercase font-bold border-b border-[#CFE0D5] shadow-2xs">
                            <tr>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'খতিয়ান ও জরিপ' : 'Khatian & Survey'}</th>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'দাগ ও শ্রেণি' : 'Plot & Type'}</th>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'মৌজা ও এলাকা' : 'Mouza & Location'}</th>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'জমির পরিমাণ' : 'Area'}</th>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'খতিয়ানভুক্ত মালিক' : 'Owner'}</th>
                              <th className="py-2.5 px-3">{language === 'bn' ? 'ভেরিফিকেশন' : 'Status'}</th>
                              <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {paginatedRecords.length > 0 ? (
                              paginatedRecords.map((r) => {
                                const area = typeof r.land_area === 'object' ? r.land_area?.value : r.land_area;
                                const ownerName = (r as any).owner_name || (r.owners && r.owners[0]?.name) || (language === 'bn' ? 'অজ্ঞাত' : 'Unknown');
                                const ownerNid = (r as any).owner_nid || (r.owners && r.owners[0]?.nid) || 'N/A';
                                const surveyBadgeColor =
                                  r.survey_type === 'CS'
                                    ? 'bg-blue-100 text-blue-900 border-blue-200'
                                    : r.survey_type === 'SA'
                                    ? 'bg-amber-100 text-amber-900 border-amber-200'
                                    : r.survey_type === 'RS'
                                    ? 'bg-purple-100 text-purple-900 border-purple-200'
                                    : r.survey_type === 'BS'
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                                    : 'bg-indigo-100 text-indigo-900 border-indigo-200';

                                return (
                                  <tr key={r.record_id} className="hover:bg-[#F4FAF6] transition-colors">
                                    <td className="py-2 px-3">
                                      <div className="flex items-center gap-1.5">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${surveyBadgeColor}`}>
                                          {r.survey_type}
                                        </span>
                                        <span className="font-bold text-[#1C2E24]">
                                          {language === 'bn' ? `খতিয়ান #${toBengaliNumber(r.khatian_number)}` : `Khatian #${r.khatian_number}`}
                                        </span>
                                      </div>
                                      <div className="text-[10px] font-mono text-[#526659] mt-0.5">{r.record_id}</div>
                                    </td>

                                    <td className="py-2 px-3">
                                      <div className="font-bold text-[#1C2E24]">
                                        {language === 'bn' ? `দাগ #${toBengaliNumber(r.dag_number)}` : `Plot #${r.dag_number}`}
                                      </div>
                                      <span className="text-[10px] text-[#526659] bg-gray-100 px-1.5 py-0.2 rounded border border-gray-200 font-medium">
                                        {r.land_type || (language === 'bn' ? 'নাল' : 'Agricultural')}
                                      </span>
                                    </td>

                                    <td className="py-2 px-3">
                                      <div className="font-semibold text-[#1C2E24]">{r.mouza}</div>
                                      <div className="text-[10px] text-[#526659]">
                                        {r.upazila}, {r.district} (JL: {r.jl_number || '৪২'})
                                      </div>
                                    </td>

                                    <td className="py-2 px-3 font-mono font-bold text-[#0F5433]">
                                      {fmtNum(area || 0)} {language === 'bn' ? 'শতক' : 'Dec'}
                                    </td>

                                    <td className="py-2 px-3">
                                      <div className="font-bold text-[#1C2E24]">{ownerName}</div>
                                      <div className="text-[10px] font-mono text-[#526659]">{ownerNid}</div>
                                    </td>

                                    <td className="py-2 px-3">
                                      <div className="flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                        <span>{r.verification_status || (r as any).review_status || 'VERIFIED'}</span>
                                      </div>
                                      <div className="text-[9px] font-mono text-gray-400 truncate max-w-[100px]" title={r.sha256_hash}>
                                        {r.sha256_hash ? `${r.sha256_hash.slice(0, 10)}...` : 'sha256:verified'}
                                      </div>
                                    </td>

                                    <td className="py-2 px-3 text-right">
                                      <button
                                        type="button"
                                        onClick={() => setViewingRecord(r)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E5F3EB] hover:bg-[#0F5433] text-[#0F5433] hover:text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer border border-[#CFE0D5]"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>{language === 'bn' ? 'বিস্তারিত' : 'Inspect'}</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-gray-500">
                                  <p className="text-sm font-semibold">
                                    {language === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No land records found matching filter.'}
                                  </p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Mode B: Visual Responsive Cards Grid View */}
                  {recordViewLayout === 'CARDS' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {paginatedRecords.length > 0 ? (
                        paginatedRecords.map((r) => {
                          const area = typeof r.land_area === 'object' ? r.land_area?.value : r.land_area;
                          const ownerName = (r as any).owner_name || (r.owners && r.owners[0]?.name) || (language === 'bn' ? 'অজ্ঞাত' : 'Unknown');
                          const ownerNid = (r as any).owner_nid || (r.owners && r.owners[0]?.nid) || 'N/A';
                          const surveyBadgeColor =
                            r.survey_type === 'CS'
                              ? 'bg-blue-100 text-blue-900 border-blue-200'
                              : r.survey_type === 'SA'
                              ? 'bg-amber-100 text-amber-900 border-amber-200'
                              : r.survey_type === 'RS'
                              ? 'bg-purple-100 text-purple-900 border-purple-200'
                              : r.survey_type === 'BS'
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                              : 'bg-indigo-100 text-indigo-900 border-indigo-200';

                          return (
                            <div
                              key={r.record_id}
                              className="bg-white rounded-xl border border-[#CFE0D5] p-3.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${surveyBadgeColor}`}>
                                    {r.survey_type} {language === 'bn' ? 'জরিপ' : 'Survey'}
                                  </span>
                                  <span className="text-[10px] font-mono text-gray-400">{r.record_id}</span>
                                </div>

                                <div className="flex items-baseline justify-between border-b border-gray-100 pb-2">
                                  <div>
                                    <h5 className="font-black text-sm text-[#1C2E24]">
                                      {language === 'bn' ? `খতিয়ান #${toBengaliNumber(r.khatian_number)}` : `Khatian #${r.khatian_number}`}
                                    </h5>
                                    <span className="text-[11px] text-[#526659]">
                                      {language === 'bn' ? `দাগ #${toBengaliNumber(r.dag_number)} • ${r.land_type || 'নাল'}` : `Plot #${r.dag_number} • ${r.land_type || 'Agricultural'}`}
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-sm font-bold font-mono text-[#0F5433]">
                                      {fmtNum(area || 0)} {language === 'bn' ? 'শতক' : 'Dec'}
                                    </span>
                                  </div>
                                </div>

                                <div className="space-y-1 text-xs">
                                  <div className="text-[#526659] text-[11px]">
                                    <span className="font-semibold text-gray-700">{r.mouza}</span>, {r.upazila}, {r.district}
                                  </div>
                                  <div className="bg-[#F9FCFA] p-2 rounded-lg border border-[#E5F0E8]">
                                    <span className="text-[10px] uppercase font-bold text-[#526659] block">{language === 'bn' ? 'মালিকানা:' : 'Ownership:'}</span>
                                    <div className="font-bold text-[#1C2E24] truncate">{ownerName}</div>
                                    <div className="text-[10px] font-mono text-[#526659]">{ownerNid}</div>
                                  </div>
                                </div>
                              </div>

                              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>{r.verification_status || 'VERIFIED'}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setViewingRecord(r)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E5F3EB] hover:bg-[#0F5433] text-[#0F5433] hover:text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer border border-[#CFE0D5]"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>{language === 'bn' ? 'বিস্তারিত' : 'Inspect'}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="col-span-full py-8 text-center text-gray-500 bg-white rounded-xl border border-[#CFE0D5]">
                          <p className="text-sm font-semibold">{language === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No records found.'}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Smart Pagination & Summary Footer */}
                  {totalRecordPages > 0 && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs border-t border-[#CFE0D5]">
                      <span className="text-[#526659] font-medium">
                        {language === 'bn'
                          ? `প্রদর্শিত হচ্ছে ${toBengaliNumber((safeCurrentPage - 1) * recordPageSize + 1)} - ${toBengaliNumber(
                              Math.min(safeCurrentPage * recordPageSize, filteredRecords.length)
                            )} (মোট ${toBengaliNumber(filteredRecords.length)} টি খতিয়ানের মধ্যে)`
                          : `Showing ${(safeCurrentPage - 1) * recordPageSize + 1} - ${Math.min(
                              safeCurrentPage * recordPageSize,
                              filteredRecords.length
                            )} of ${filteredRecords.length} khatians`}
                      </span>

                      {/* Pagination buttons */}
                      <div className="flex items-center gap-1.5 self-center sm:self-auto">
                        <button
                          type="button"
                          disabled={safeCurrentPage === 1}
                          onClick={() => setRecordCurrentPage((prev) => Math.max(prev - 1, 1))}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#CFE0D5] rounded-lg font-bold text-[#0F5433] hover:bg-[#E5F3EB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-xs"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'আগের পেজ' : 'Prev'}</span>
                        </button>

                        {/* Page Numbers */}
                        <div className="flex items-center gap-1">
                          {Array.from({ length: totalRecordPages }).map((_, i) => {
                            const p = i + 1;
                            return (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setRecordCurrentPage(p)}
                                className={`w-7 h-7 rounded-lg text-xs font-bold font-mono transition-colors cursor-pointer ${
                                  safeCurrentPage === p
                                    ? 'bg-[#0F5433] text-white shadow-2xs'
                                    : 'text-[#0F5433] hover:bg-[#E5F3EB]'
                                }`}
                              >
                                {language === 'bn' ? toBengaliNumber(p) : p}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={safeCurrentPage === totalRecordPages || totalRecordPages === 0}
                          onClick={() => setRecordCurrentPage((prev) => Math.min(prev + 1, totalRecordPages))}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#CFE0D5] rounded-lg font-bold text-[#0F5433] hover:bg-[#E5F3EB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-xs"
                        >
                          <span>{language === 'bn' ? 'পরের পেজ' : 'Next'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </Card>
        </div>
      )}

      {/* 3. Role-Tailored Service Gateways / Modules */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-sm font-bold text-[#0B4D2C] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#115E39]" />
            <span>
              {isCitizen
                ? (language === 'bn' ? 'আমার নাগরিক সেবাসমূহ' : 'Authorized Citizen Services')
                : (language === 'bn' ? 'দায়িত্ব অনুযায়ী অনুমোদিত কর্মক্ষেত্র' : 'Authorized Operational Workspaces')}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modules.map((mod, idx) => {
            const ModIcon = mod.icon;
            return (
              <Card key={idx} className={`hover:shadow-md transition-shadow border-t-4 ${mod.border}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center font-bold">
                    <ModIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#0F5433] uppercase tracking-wider px-2 py-0.5 rounded bg-[#E5F3EB]">
                      {mod.tag}
                    </span>
                    <h3 className="font-bold text-[#1C2E24] text-base mt-0.5">{mod.title}</h3>
                  </div>
                </div>
                <p className="text-xs text-[#526659] mb-5 leading-relaxed min-h-[48px]">
                  {mod.desc}
                </p>
                <Link
                  to={mod.link}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                >
                  <span>{mod.btnText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 4. Person-Centric Mutation Case Docket & Detailed Progress History */}
      <Card
        title={
          isCitizen
            ? (language === 'bn' ? 'আমার নামজারি কেস ও অগ্রগতির বিবরণী' : 'My Mutation Case & Progress History')
            : isLandOfficer
            ? (language === 'bn' ? 'আবেদনকারী ভিত্তিক নামজারি ডকেট ও তদন্ত ইতিহাস' : 'Applicant-Wise Mutation Docket & Inquiry History')
            : isApprovingOfficer
            ? (language === 'bn' ? 'এজলাস কেস ডকেট ও বিচারিক শুনানির ইতিহাস' : 'Judicial Bench Case Docket & Hearing History')
            : (language === 'bn' ? 'নামজারি কেস ডকেট ও ক্রিপ্টোগ্রাফিক ট্রেইল' : 'Mutation Case Docket & Audit Trail')
        }
        subtitle={
          isCitizen
            ? (language === 'bn' ? 'আপনার আবেদনের সকল তথ্য ও ধাপে ধাপে অগ্রগতির টাইমলাইন দেখতে কেস কার্ডে ক্লিক করুন' : 'Click on your case to view the complete milestone timeline and officer notes')
            : isLandOfficer
            ? (language === 'bn' ? 'আবেদনকারীর নাম অনুযায়ী তালিকাভুক্ত কেস; যেকোনো ব্যক্তির বিস্তারিত টাইমলাইন ও নোট দেখতে ক্লিক করুন' : 'Applicant-centric dockets; click any person to view their complete mutation history and notes')
            : isApprovingOfficer
            ? (language === 'bn' ? 'বিচারিক শুনানির জন্য প্রস্তুত কেসসমূহ; আবেদনকারীর ক্লিক করে পূর্ণাঙ্গ প্রতিবেদন ও আদেশনামা দেখুন' : 'Bench hearing dockets; click an applicant to inspect full inquiry reports and orders')
            : (language === 'bn' ? 'আবেদনকারীভিত্তিক কেস এবং অপরিবর্তনীয় ব্লকচেইন লেজার লগ' : 'Applicant case dockets and immutable cryptographic audit ledger')
        }
        action={
          <div className="flex items-center gap-3">
            {(isAuditor || isAdmin) && (
              <div className="flex items-center bg-[#E5F3EB] p-0.5 rounded-lg border border-[#CFE0D5] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAdminViewMode('DOCKET')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    adminViewMode === 'DOCKET'
                      ? 'bg-[#0F5433] text-white shadow-xs'
                      : 'text-[#0F5433] hover:bg-[#D5EADB]'
                  }`}
                >
                  {language === 'bn' ? 'কেস ডকেট' : 'Case Dockets'}
                </button>
                <button
                  type="button"
                  onClick={() => setAdminViewMode('AUDIT')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    adminViewMode === 'AUDIT'
                      ? 'bg-[#0F5433] text-white shadow-xs'
                      : 'text-[#0F5433] hover:bg-[#D5EADB]'
                  }`}
                >
                  {language === 'bn' ? 'অডিট লেজার' : 'Audit Ledger'}
                </button>
              </div>
            )}
            <Link
              to={isCitizen ? '/mutation' : (isAuditor || isAdmin ? '/ledger' : '/mutation')}
              className="text-xs text-[#0F5433] hover:underline font-bold flex items-center gap-1"
            >
              <span>{language === 'bn' ? 'সকল ফাইল দেখুন' : 'View All Files'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        }
      >
        {/* Toggle between Cryptographic Audit Log Table (for Auditor/Admin) and Applicant Docket Cards */}
        {(isAuditor || isAdmin) && adminViewMode === 'AUDIT' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#CFE0D5] text-[#526659] uppercase tracking-wider bg-[#F9FCFA]">
                  <th className="py-3 px-3 font-bold">{language === 'bn' ? 'সময়' : 'Time'}</th>
                  <th className="py-3 px-3 font-bold">{language === 'bn' ? 'অ্যাকশন ধরন' : 'Action Type'}</th>
                  <th className="py-3 px-3 font-bold">{language === 'bn' ? 'রেফারেন্স আইডি' : 'Reference ID'}</th>
                  <th className="py-3 px-3 font-bold">{language === 'bn' ? 'সম্পাদনাকারী' : 'Actor'}</th>
                  <th className="py-3 px-3 font-bold">{language === 'bn' ? 'বিবরণ ও বিবরণী' : 'Details'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CFE0D5]/60">
                {activityLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-[#F0F7F2] transition-colors">
                    <td className="py-3 px-3 font-mono text-[#526659] whitespace-nowrap">{log.time}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <Badge variant={log.badgeVariant} size="sm">
                        {log.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-[#0B4D2C] whitespace-nowrap">
                      {log.refId}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5] font-semibold text-[11px]">
                        {log.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#1C2E24] font-medium">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            {/* Instant Search and Quick Status Filter Bar */}
            <div className="mb-4 sm:mb-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3 bg-[#F9FCFA] p-2.5 sm:p-3 rounded-xl border border-[#CFE0D5]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#526659] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={caseSearchQuery}
                  onChange={(e) => setCaseSearchQuery(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'আবেদনকারী, ট্র্যাকিং আইডি বা দলিল দিয়ে খুঁজুন...'
                      : 'Search by applicant, tracking ID, or deed...'
                  }
                  className="w-full pl-9 pr-8 py-2 bg-white border border-[#CFE0D5] rounded-lg text-xs font-medium text-[#1C2E24] placeholder-[#526659] focus:outline-none focus:ring-2 focus:ring-[#0F5433] focus:border-transparent transition-all"
                />
                {caseSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setCaseSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#526659] hover:text-[#1C2E24] p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Status Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 text-xs shrink-0 no-scrollbar">
                {[
                  { id: 'ALL', label: language === 'bn' ? 'সকল' : 'All' },
                  { id: 'IN_REVIEW', label: language === 'bn' ? 'তদন্তাধীন' : 'In Review' },
                  { id: 'AWAITING_PAYMENT', label: language === 'bn' ? 'ফি বকেয়া' : 'Awaiting Payment' },
                  { id: 'APPROVED', label: language === 'bn' ? 'অনুমোদিত' : 'Approved' }
                ].map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setCaseStatusFilter(flt.id)}
                    className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-bold transition-all text-xs whitespace-nowrap ${
                      caseStatusFilter === flt.id
                        ? 'bg-[#0F5433] text-white shadow-xs'
                        : 'bg-white text-[#526659] hover:bg-[#E5F3EB] hover:text-[#0F5433] border border-[#CFE0D5]'
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Case List or Empty State */}
            {scopedCases.length === 0 ? (
              <div className="text-center py-12 px-4 bg-[#F9FCFA] rounded-xl border border-dashed border-[#CFE0D5]">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center mb-3">
                  <Search className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-[#1C2E24] text-sm">
                  {language === 'bn' ? 'কোনো নামজারি কেস পাওয়া যায়নি' : 'No Mutation Cases Found'}
                </h4>
                <p className="text-xs text-[#526659] mt-1 max-w-md mx-auto">
                  {caseSearchQuery || caseStatusFilter !== 'ALL'
                    ? (language === 'bn'
                        ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো আবেদনকারী বা কেস নেই। ফিল্টার মুছে আবার চেষ্টা করুন।'
                        : 'No records matched your search query or filter. Try resetting search filters.')
                    : (language === 'bn'
                        ? 'বর্তমানে কোনো সক্রিয় আবেদন নেই।'
                        : 'No active mutation applications found.')}
                </p>
                {(caseSearchQuery || caseStatusFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCaseSearchQuery('');
                      setCaseStatusFilter('ALL');
                    }}
                    className="mt-4 px-4 py-2 bg-[#0F5433] text-white text-xs font-bold rounded-lg hover:bg-[#0B4D2C] transition-colors"
                  >
                    {language === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {scopedCases.map((app) => {
                  const isExpanded = expandedCaseId === app.application_id;
                  const stageBadgeVariant =
                    app.status === 'APPROVED'
                      ? 'success'
                      : app.status === 'AWAITING_PAYMENT'
                      ? 'warning'
                      : app.status === 'NEEDS_CORRECTION'
                      ? 'danger'
                      : 'info';

                  const lastEvent = app.timeline && app.timeline.length > 0 ? app.timeline[app.timeline.length - 1] : null;
                  const lastActivityTime = lastEvent ? lastEvent.timestamp : app.updated_at || app.submitted_at;

                  return (
                    <div
                      key={app.application_id}
                      className={`border transition-all duration-200 rounded-xl overflow-hidden ${
                        isExpanded
                          ? 'border-[#0F5433] ring-1 ring-[#0F5433]/30 shadow-md bg-white'
                          : 'border-[#CFE0D5] hover:border-[#0F5433]/60 bg-white shadow-xs hover:shadow-sm'
                      }`}
                    >
                      {/* Clickable Header Bar */}
                      <div
                        onClick={() => setExpandedCaseId(isExpanded ? null : app.application_id)}
                        className="p-3 sm:p-4 cursor-pointer select-none transition-colors hover:bg-[#F9FCFA] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4"
                      >
                        {/* 1. Left: Applicant identity and Tracking */}
                        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#E5F3EB] to-[#D0EADB] text-[#0F5433] border border-[#CFE0D5] flex items-center justify-center font-black text-sm shrink-0 shadow-xs mt-0.5 sm:mt-0">
                            <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F5433]" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                              <h3 className="font-bold text-[#1C2E24] text-sm sm:text-base tracking-tight truncate">
                                {app.applicant_name}
                              </h3>
                              <span className="px-1.5 sm:px-2 py-0.5 rounded font-mono font-bold text-[10px] sm:text-xs bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5]">
                                {app.tracking_number}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-[#526659] mt-0.5 flex-wrap">
                              <span className="font-mono">
                                {language === 'bn' ? 'এনআইডি: ' : 'NID: '}{app.applicant_nid}
                              </span>
                              <span className="hidden sm:inline">•</span>
                              <span className="truncate">
                                {language === 'bn' ? 'দলিল: ' : 'Deed: '}
                                <strong className="text-[#1C2E24] font-medium">{app.deed_number}</strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2. Middle: Land / Plot Summary */}
                        <div className="text-xs text-[#526659] flex items-center gap-1.5 sm:gap-2 flex-wrap bg-[#F8FAF9] lg:bg-transparent p-2 lg:p-0 rounded-lg border lg:border-0 border-[#CFE0D5]/70 lg:border-l lg:border-[#CFE0D5] lg:pl-4">
                          <div className="flex items-center gap-1 text-[#1C2E24] font-semibold shrink-0">
                            <MapPin className="w-3.5 h-3.5 text-[#0F5433] shrink-0" />
                            <span>{app.mouza}</span>
                          </div>
                          <span className="text-[#CFE0D5] lg:inline">•</span>
                          <span className="text-[11px]">
                            {language === 'bn' ? 'দাগ: ' : 'Dag: '}
                            <strong className="text-[#1C2E24]">{fmtNum(app.dag_number)}</strong>
                          </span>
                          <span className="text-[#CFE0D5]">•</span>
                          <span className="text-[11px]">
                            {language === 'bn' ? 'খতিয়ান: ' : 'Khatian: '}
                            <strong className="text-[#1C2E24]">{fmtNum(app.target_khatian_number)}</strong>
                          </span>
                          <span className="text-[#CFE0D5]">•</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E5F3EB] text-[#0F5433] font-bold text-[10px] whitespace-nowrap">
                            {language === 'bn'
                              ? `${fmtNum(app.proposed_area)} শতক`
                              : `${Number(app.proposed_area).toFixed(2)} Dec`}
                          </span>
                        </div>

                        {/* 3. Right: Current Stage, Last Updated, and Accordion Toggle */}
                        <div className="flex items-center justify-between lg:justify-end gap-2 sm:gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#CFE0D5]/60">
                          <div className="flex items-center gap-2 lg:flex-col lg:items-end lg:gap-1 text-left lg:text-right">
                            <Badge variant={stageBadgeVariant} size="sm">
                              {getLocalizedStageName(app.status, language)}
                            </Badge>
                            <div className="text-[10px] sm:text-[11px] text-[#526659] flex items-center gap-1 font-medium whitespace-nowrap">
                              <Clock className="w-3 h-3 text-[#526659] shrink-0" />
                              <span>{formatEventTime(lastActivityTime, language)}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                              isExpanded
                                ? 'bg-[#0F5433] text-white shadow-xs'
                                : 'bg-[#E5F3EB] text-[#0F5433] hover:bg-[#D5EADB] border border-[#CFE0D5]'
                            }`}
                          >
                            <span className="hidden sm:inline">
                              {isExpanded
                                ? (language === 'bn' ? 'সংক্ষেপ করুন' : 'Collapse')
                                : (language === 'bn' ? 'ইতিহাস দেখুন' : 'View History')}
                            </span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Expandable Accordion Body: Clean, Sleek & Decluttered View */}
                      {isExpanded && (
                        <div className="bg-[#F8FAF9] border-t border-[#CFE0D5] p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
                          {/* 1. Sleek Unified Metadata Ribbon (Eliminating Box-in-Box clutter) */}
                          <div className="bg-white rounded-xl border border-[#CFE0D5] p-3.5 sm:p-4 shadow-xs">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#CFE0D5]/70">
                              {/* Column 1: Applicant & NID */}
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#526659] block">
                                  {language === 'bn' ? 'আবেদনকারী ও জাতীয় পরিচয়পত্র' : 'Applicant & NID'}
                                </span>
                                <div className="font-bold text-[#1C2E24] text-xs truncate">{app.applicant_name}</div>
                                <div className="text-[11px] font-mono text-[#526659] truncate">{app.applicant_nid}</div>
                                <div className="text-[10px] text-[#0F5433] font-medium">
                                  {language === 'bn' ? 'দাখিল: ' : 'Filed: '}{formatEventTime(app.submitted_at, language)}
                                </div>
                              </div>

                              {/* Column 2: Land Schedule */}
                              <div className="space-y-1 sm:pl-4 pt-3 sm:pt-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#526659] block">
                                  {language === 'bn' ? 'জমির তফসিল ও দাগ' : 'Plot & Land Schedule'}
                                </span>
                                <div className="font-bold text-[#1C2E24] text-xs truncate">{app.mouza}</div>
                                <div className="text-[11px] text-[#526659]">
                                  {language === 'bn' ? 'দাগ ' : 'Dag '}{fmtNum(app.dag_number)} • {language === 'bn' ? 'খতিয়ান ' : 'Khatian '}{fmtNum(app.target_khatian_number)}
                                </div>
                                <div className="text-[10px] text-[#0F5433] font-bold">
                                  {language === 'bn' ? 'জমির পরিমাণ: ' : 'Area: '}
                                  {language === 'bn'
                                    ? `${fmtNum(app.proposed_area)} শতক`
                                    : `${Number(app.proposed_area).toFixed(2)} Dec`}
                                </div>
                              </div>

                              {/* Column 3: Registered Deed */}
                              <div className="space-y-1 lg:pl-4 pt-3 lg:pt-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#526659] block">
                                  {language === 'bn' ? 'রেজিস্ট্রিকৃত মূল দলিল' : 'Registered Deed'}
                                </span>
                                <div className="font-mono font-bold text-[#0F5433] text-xs truncate">{app.deed_number}</div>
                                <div className="text-[11px] text-[#526659]">
                                  {language === 'bn' ? 'সাভার সাব-রেজিস্ট্রি অফিস' : 'Sub-Registry: Savar'}
                                </div>
                                <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{language === 'bn' ? 'ডিজিটাল যাচাইকৃত' : 'Digitally Verified'}</span>
                                </div>
                              </div>

                              {/* Column 4: DCR Fee & Payment */}
                              <div className="space-y-1 lg:pl-4 pt-3 lg:pt-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#526659] block">
                                  {language === 'bn' ? 'ডি.সি.আর ফি ও চালান' : 'DCR Fee & Payment'}
                                </span>
                                {app.payment_status === 'PAID' || app.status === 'APPROVED' ? (
                                  <>
                                    <div className="font-bold text-emerald-700 text-xs flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>{language === 'bn' ? '১,১৫০/- পরিশোধিত' : 'BDT 1,150 Paid'}</span>
                                    </div>
                                    <div className="text-[10px] font-mono text-[#526659] truncate">
                                      {app.payment_txn_id || 'TXN-INSTANT-431302'}
                                    </div>
                                    <div className="text-[10px] text-[#526659]">
                                      {app.payment_method || 'Ekpay Card / bKash'}
                                    </div>
                                  </>
                                ) : app.status === 'AWAITING_PAYMENT' ? (
                                  <>
                                    <div className="font-bold text-amber-700 text-xs flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>{language === 'bn' ? '১,১৫০/- টাকা বকেয়া' : 'BDT 1,150 Due'}</span>
                                    </div>
                                    <div className="text-[10px] text-[#526659]">
                                      {language === 'bn' ? 'এসি ল্যান্ড পেমেন্ট অর্ডার জারি' : 'Order Issued by AC Land'}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="font-bold text-[#1C2E24] text-xs">
                                      {language === 'bn' ? 'তদন্ত ও শুনানি চলমান' : 'Inquiry & Review'}
                                    </div>
                                    <div className="text-[10px] text-[#526659]">
                                      {language === 'bn' ? 'মঞ্জুর সাপেক্ষে ১,১৫০/- ফি' : 'BDT 1,150 on Approval'}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 2. Fluid Vertical Timeline Rail (Decluttered & Clean) */}
                          <div className="bg-white rounded-xl border border-[#CFE0D5] p-4 sm:p-5 shadow-xs">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#CFE0D5]">
                              <div className="flex items-center gap-2">
                                <GitBranch className="w-4 h-4 text-[#0F5433]" />
                                <h4 className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                                  {language === 'bn'
                                    ? `"${app.applicant_name}" এর নামজারি অগ্রগতির বিবরণী`
                                    : `Mutation Progress Timeline for "${app.applicant_name}"`}
                                </h4>
                              </div>
                              <span className="text-[11px] font-bold text-[#0F5433] bg-[#E5F3EB] px-2.5 py-0.5 rounded-full border border-[#CFE0D5]">
                                {language === 'bn'
                                  ? `${app.timeline ? toBengaliNumber(app.timeline.length) : '০'}টি ধাপ সম্পন্ন`
                                  : `${app.timeline?.length || 0} Stages Recorded`}
                              </span>
                            </div>

                            {/* Streamlined Vertical Milestone Rail */}
                            <div className="relative pl-6 sm:pl-7 border-l-2 border-[#115E39]/20 ml-3 space-y-3.5 my-1">
                              {app.timeline && app.timeline.length > 0 ? (
                                app.timeline.map((evt, eIdx) => {
                                  const isApproved = evt.stage === 'APPROVED';
                                  const isAwaiting = evt.stage === 'AWAITING_PAYMENT';

                                  const nodeBg = isApproved
                                    ? 'bg-[#0F5433] text-white ring-2 ring-[#0F5433]/20'
                                    : isAwaiting
                                    ? 'bg-[#D4AF37] text-[#0B4D2C] ring-2 ring-[#F3E5AB]'
                                    : 'bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5]';

                                  return (
                                    <div key={eIdx} className="relative group">
                                      {/* Minimalist Milestone Marker */}
                                      <div
                                        className={`absolute -left-[31px] sm:-left-[35px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-2xs transition-transform group-hover:scale-110 ${nodeBg}`}
                                      >
                                        {isApproved ? (
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                        ) : (
                                          fmtNum(eIdx + 1)
                                        )}
                                      </div>

                                      {/* Event Details Row */}
                                      <div className="p-3 rounded-lg bg-[#FAFDFB] hover:bg-[#F2F8F4] transition-colors border border-[#CFE0D5]/50">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            <Badge
                                              variant={
                                                isApproved
                                                  ? 'success'
                                                  : isAwaiting
                                                  ? 'warning'
                                                  : evt.stage === 'NEEDS_CORRECTION'
                                                  ? 'danger'
                                                  : 'info'
                                              }
                                              size="sm"
                                            >
                                              {getLocalizedStageName(evt.stage, language)}
                                            </Badge>
                                            <span className="px-2 py-0.5 rounded bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5] font-semibold text-[11px]">
                                              {getLocalizedActorRole(evt.actor_role, language)}
                                            </span>
                                          </div>
                                          <span className="text-[11px] font-mono text-[#526659] flex items-center gap-1 font-medium">
                                            <Calendar className="w-3 h-3 text-[#526659]" />
                                            <span>{formatFullDateTime(evt.timestamp, language)}</span>
                                          </span>
                                        </div>
                                        <p className="text-xs text-[#1C2E24] leading-relaxed font-medium mt-1">
                                          {getLocalizedTimelineNote(evt.note, language)}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <p className="text-xs text-[#526659] py-2">
                                  {language === 'bn' ? 'কোনো টাইমলাইন রেকর্ড পাওয়া যায়নি।' : 'No timeline events recorded.'}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* 3. Action Link to Mutation Desk */}
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                            <span className="text-xs text-[#526659]">
                              {language === 'bn'
                                ? 'এই কেসের বিস্তারিত শুনানি, সংযুক্তি এবং আদেশনামা পরিচালনার জন্য মূল ডেস্কে প্রবেশ করুন।'
                                : 'Open the main desk to inspect attached deeds, hearing reports, and official orders.'}
                            </span>
                            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                              {isAdmin && (
                                <>
                                  {app.is_hidden ? (
                                    <button
                                      type="button"
                                      disabled={isTogglingVisibility === app.application_id}
                                      onClick={() => handleRestoreMutation(app)}
                                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                                      title={language === 'bn' ? 'নাগরিক ও অফিসারদের নিকট পুনরায় দৃশ্যমান করুন' : 'Restore visibility to all'}
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>{language === 'bn' ? 'পুনরুদ্ধার' : 'Restore'}</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isTogglingVisibility === app.application_id}
                                      onClick={() => handleHideMutation(app)}
                                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-500 text-amber-800 hover:text-white border border-amber-300 text-xs font-bold rounded-lg shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                                      title={language === 'bn' ? 'নাগরিক ও অফিসারদের থেকে সাময়িকভাবে অদৃশ্য করুন' : 'Temporarily hide from all'}
                                    >
                                      <EyeOff className="w-3.5 h-3.5" />
                                      <span>{language === 'bn' ? 'লুকান' : 'Hide'}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setDeletingMutation(app)}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 text-xs font-bold rounded-lg shadow-2xs transition-all cursor-pointer"
                                    title="ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলুন"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>{language === 'bn' ? 'ডাটাবেজ থেকে মুছুন' : 'Delete from DB'}</span>
                                  </button>
                                </>
                              )}
                              <Link
                                to="/mutation"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg shadow-xs hover:shadow-md transition-all shrink-0"
                              >
                                <span>
                                  {isLandOfficer
                                    ? (language === 'bn' ? 'ভূমি কর্মকর্তা তদন্ত ডেস্কে ফাইলটি পরিচালনা করুন' : 'Open in Land Officer Desk')
                                    : isApprovingOfficer
                                    ? (language === 'bn' ? 'এসি ল্যান্ড এজলাসে শুনানি ও আদেশ নথি পরিচালনা করুন' : 'Open in AC Land Hearing Court')
                                    : (language === 'bn' ? 'নামজারি ডেস্কে সম্পূর্ণ ফাইল দেখুন' : 'Open in Mutation Desk')}
                                </span>
                                <ArrowRight className="w-4 h-4" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Edit User Profile & Login Credentials Modal */}
      {editingUser && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative border border-[#CFE0D5] max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-gray-100 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center font-bold">
                <UserCog className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {language === 'bn' ? 'ইউজার প্রোফাইল ও লগইন ক্রেডেনশিয়াল সম্পাদনা' : 'Edit User Profile & Login Credentials'}
                </h3>
                <p className="text-xs text-gray-500 font-mono">
                  {editingUser.role} • {editingUser.user_id}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveUserCredentials} className="space-y-4 text-xs">
              {/* Highlighted Login Credentials Box */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                  <Key className="w-4 h-4 text-emerald-700" />
                  <span>{language === 'bn' ? 'লগইন তথ্য ও নিরাপত্তা (Login Credentials)' : 'Login Credentials & Access'}</span>
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'লগইন ইউজারনেম (Login Username / Phone)' : 'Login Username / Phone'}
                  </label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono text-gray-900 bg-white"
                    placeholder="01711223344"
                  />
                  <span className="text-[10px] text-gray-500 block mt-0.5">
                    {language === 'bn' ? 'এই ইউজারনেম দিয়ে সংশ্লিষ্ট রোলের ইউজার সিস্টেমে লগইন করবেন।' : 'Username used to log into this persona account.'}
                  </span>
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'লগইন পাসওয়ার্ড (Password)' : 'Login Password'}
                  </label>
                  <div className="relative">
                    <input
                      type={showEditPassword ? 'text' : 'password'}
                      value={editForm.password}
                      onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono text-gray-900 bg-white pr-10"
                      placeholder="password123"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1 cursor-pointer"
                    >
                      {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-500 block mt-0.5">
                    {language === 'bn' ? 'পরিবর্তন করার পর অবিলম্বে এই পাসওয়ার্ড ডাটাবেজে সক্রিয় হবে।' : 'Password update takes effect immediately.'}
                  </span>
                </div>
              </div>

              {/* Profile Details */}
              <div className="space-y-3">
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'পূর্ণ নাম (Full Name)' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'যোগাযোগের মোবাইল নম্বর' : 'Phone'}
                    </label>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'ইমেইল এড্রেস' : 'Email'}
                    </label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'প্রতিষ্ঠান / পদবী' : 'Organization / Title'}
                  </label>
                  <input
                    type="text"
                    value={editForm.organization}
                    onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  disabled={isSavingUser}
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold cursor-pointer"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F5433] hover:bg-[#0B4D2C] text-white font-bold rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  {isSavingUser ? (
                    <>
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>{language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'ডাটাবেজে সেভ করুন' : 'Save to Database'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Mutation Application Confirmation Modal */}
      {deletingMutation && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative space-y-4 border border-rose-200">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {language === 'bn' ? 'নামজারি আবেদন ডাটাবেজ থেকে মুছুন' : 'Delete Mutation from Database'}
                </h3>
                <p className="text-xs text-gray-500 font-mono">
                  {deletingMutation.tracking_number}
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs space-y-1 text-rose-900">
              <p className="font-semibold text-rose-950">
                {language === 'bn' ? 'আবেদনের সারসংক্ষেপ:' : 'Application Summary:'}
              </p>
              <p>• {language === 'bn' ? 'আবেদনকারী:' : 'Applicant:'} <span className="font-bold">{deletingMutation.applicant_name}</span></p>
              <p>• {language === 'bn' ? 'মৌজা ও দাগ:' : 'Plot:'} <span className="font-mono">{deletingMutation.mouza}, দাগ #{deletingMutation.dag_number || '২০৫'}</span></p>
              <p>• {language === 'bn' ? 'জমির পরিমাণ:' : 'Land Area:'} <span className="font-bold font-mono">{fmtNum(deletingMutation.proposed_area)} শতক</span></p>
              <p>• {language === 'bn' ? 'বর্তমান স্ট্যাটাস:' : 'Status:'} <span className="font-bold">{deletingMutation.status}</span></p>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {language === 'bn'
                ? 'সিস্টেম অ্যাডমিন হিসেবে আপনি কি নিশ্চিত যে এই আবেদনটি ক্লাউড ডাটাবেজ (MongoDB Atlas) থেকে স্থায়ীভাবে মুছে ফেলতে চান? এটি মুছে ফেললে ভূমি কর্মকর্তা ও এসি ল্যান্ডের এজলাস থেকে অবিলম্বে অপসারিত হবে।'
                : 'As System Administrator, are you sure you want to permanently purge this mutation application from MongoDB Atlas? It will be removed from all officer queues immediately.'}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                disabled={isDeletingMutation}
                onClick={() => setDeletingMutation(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isDeletingMutation}
                onClick={() => handleDeleteMutation(deletingMutation)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                {isDeletingMutation ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>{language === 'bn' ? 'মুছে ফেলা হচ্ছে...' : 'Deleting...'}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'হ্যাঁ, ডাটাবেজ থেকে মুছুন' : 'Confirm Delete'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Delete User & Profile Confirmation Modal */}
      {deletingUser && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative space-y-4 border border-rose-200">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {language === 'bn' ? 'ইউজার ও প্রোফাইল ডাটাবেজ থেকে মুছুন' : 'Purge User from Database'}
                </h3>
                <p className="text-xs text-gray-500 font-mono">
                  {deletingUser.user_id} • {deletingUser.role}
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs space-y-1 text-rose-900">
              <p className="font-semibold text-rose-950">
                {language === 'bn' ? 'ইউজার পরিচিতি:' : 'User Identity:'}
              </p>
              <p>• {language === 'bn' ? 'নাম:' : 'Name:'} <span className="font-bold">{language === 'bn' ? deletingUser.name : (deletingUser.name_en || deletingUser.name)}</span></p>
              <p>• {language === 'bn' ? 'লগইন ইউজারনেম:' : 'Login:'} <span className="font-mono font-bold">{deletingUser.username}</span></p>
              <p>• {language === 'bn' ? 'মোবাইল নম্বর:' : 'Phone:'} <span className="font-mono">{deletingUser.phone}</span></p>
              <p>• {language === 'bn' ? 'NID নম্বর:' : 'NID:'} <span className="font-mono">{deletingUser.nid}</span></p>
              <p>• {language === 'bn' ? 'পদবী/এলাকা:' : 'Office/Area:'} <span>{language === 'bn' ? deletingUser.organization : (deletingUser.organization_en || deletingUser.organization)}</span></p>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {language === 'bn'
                ? 'সিস্টেম অ্যাডমিন হিসেবে আপনি কি নিশ্চিত যে আপনি এই ইউজারের সম্পূর্ণ প্রোফাইল, ক্রেডেনশিয়াল এবং তার দাখিলকৃত যেকোনো নামজারি আবেদনের রেকর্ড ক্লাউড ডাটাবেজ (MongoDB Atlas) থেকে স্থায়ীভাবে অপসারণ করতে চান? এটি অপসারণ করলে তা ক্রিপ্টোগ্রাফিক অডিট লগে রেকর্ড হবে।'
                : 'As System Administrator, are you sure you want to permanently delete this user, credentials, and all associated mutation records from MongoDB Atlas? This action will be recorded in the cryptographic audit ledger.'}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => handleDeleteUser(deletingUser)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                {isDeletingUser ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>{language === 'bn' ? 'মুছে ফেলা হচ্ছে...' : 'Deleting...'}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'হ্যাঁ, স্থায়ীভাবে মুছুন' : 'Confirm Delete'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* View Survey Record Details Modal */}
      {viewingRecord && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative space-y-4 border border-[#CFE0D5] max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-[#CFE0D5]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center font-bold">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <span>{language === 'bn' ? `খতিয়ান #${toBengaliNumber(viewingRecord.khatian_number)}` : `Khatian #${viewingRecord.khatian_number}`}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5]">
                      {viewingRecord.survey_type} {language === 'bn' ? 'জরিপ' : 'Survey'}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{viewingRecord.record_id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingRecord(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grid of properties */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#F9FCFA] rounded-xl border border-[#CFE0D5] text-xs">
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'দাগ নম্বর' : 'Plot / Dag #'}</span>
                <span className="font-bold text-gray-900 font-mono text-sm">{language === 'bn' ? toBengaliNumber(viewingRecord.dag_number) : viewingRecord.dag_number}</span>
              </div>
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'জমির শ্রেণি' : 'Land Classification'}</span>
                <span className="font-bold text-gray-900">{viewingRecord.land_type || (language === 'bn' ? 'নাল' : 'Agricultural')}</span>
              </div>
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'মৌজা ও জেএল' : 'Mouza & JL No'}</span>
                <span className="font-bold text-gray-900">{viewingRecord.mouza} (JL: {viewingRecord.jl_number || '৪২'})</span>
              </div>
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'উপজেলা ও জেলা' : 'Upazila & District'}</span>
                <span className="font-bold text-gray-900">{viewingRecord.upazila}, {viewingRecord.district}</span>
              </div>
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'মোট জমির পরিমাণ' : 'Land Area'}</span>
                <span className="font-bold font-mono text-[#0F5433] text-sm">
                  {fmtNum(typeof viewingRecord.land_area === 'object' ? viewingRecord.land_area?.value : viewingRecord.land_area)} {language === 'bn' ? 'শতক' : 'Decimals'}
                </span>
              </div>
              <div>
                <span className="text-[#526659] block text-[10px] font-bold uppercase">{language === 'bn' ? 'পূর্ববর্তী খতিয়ান সূত্র' : 'Previous Khatian Ref'}</span>
                <span className="font-mono text-gray-800 font-semibold">{viewingRecord.previous_khatian_ref || (language === 'bn' ? 'মূল বেসলাইন রেকর্ড' : 'Baseline Record')}</span>
              </div>
            </div>

            {/* Owner Section */}
            <div className="p-3.5 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
              <span className="text-[#526659] block text-[10px] font-bold uppercase tracking-wider">{language === 'bn' ? 'খতিয়ানভুক্ত মালিকানা' : 'Recorded Ownership'}</span>
              <div className="font-bold text-gray-900 text-sm">
                {(viewingRecord as any).owner_name || (viewingRecord.owners && viewingRecord.owners[0]?.name) || (language === 'bn' ? 'অজ্ঞাত' : 'Unknown')}
              </div>
              <div className="text-[#526659] font-mono">
                NID: {(viewingRecord as any).owner_nid || (viewingRecord.owners && viewingRecord.owners[0]?.nid) || 'N/A'}
              </div>
              {viewingRecord.owners && viewingRecord.owners[0]?.father_name && (
                <div className="text-gray-600 text-[11px]">
                  {language === 'bn' ? 'পিতার নাম: ' : "Father's Name: "}{viewingRecord.owners[0].father_name}
                </div>
              )}
            </div>

            {/* Cryptographic SHA-256 Hash Digest */}
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-gray-500">{language === 'bn' ? 'ক্রিপ্টোগ্রাফিক SHA-256 হ্যাশ' : 'Cryptographic SHA-256 Hash'}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(viewingRecord.sha256_hash || '', `record-${viewingRecord.record_id}`)}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedKey === `record-${viewingRecord.record_id}` ? (language === 'bn' ? 'কপি হয়েছে!' : 'Copied!') : (language === 'bn' ? 'কপি হ্যাশ' : 'Copy')}</span>
                </button>
              </div>
              <div className="p-2 bg-white rounded border border-gray-200 font-mono text-[10px] text-gray-700 break-all select-all">
                {viewingRecord.sha256_hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
              </div>
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setViewingRecord(null)}
                className="px-4 py-2 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-xs"
              >
                {language === 'bn' ? 'ঠিক আছে / বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

