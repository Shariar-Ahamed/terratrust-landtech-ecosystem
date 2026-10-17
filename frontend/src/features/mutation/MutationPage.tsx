import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { apiService } from '../../services/api';
import { initialMutations } from '../../data/mockData';
import type { MutationApplication, MutationStage, UserRole } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { CivicLoader } from '../../components/common/CivicLoader';
import {
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Printer,
  Send,
  X,
  Shield,
  FileCheck,
  Briefcase,
  User,
  GitBranch
} from 'lucide-react';

const getLocalizedApplicantName = (name?: string, lang?: string) => {
  if (!name) return '';
  if (lang === 'bn') return name;
  const nameMap: Record<string, string> = {
    'মোছাঃ ফারহানা ইসলাম': 'Farhana Islam',
    'ফারহানা ইসলাম': 'Farhana Islam',
    'তানভীর আহমেদ': 'Tanvir Ahmed',
    'মোঃ কামরুল হাসান': 'Md. Kamrul Hasan',
    'সালমা বেগম': 'Salma Begum',
    'আহমেদ জুবায়ের': 'Ahmed Zubayer',
    'আহমেদ জুবায়ের': 'Ahmed Zubayer',
    'মোছাঃ নাজনীন আক্তার': 'Nazneen Akhter',
    'গোপাল চন্দ্র রায়': 'Gopal Chandra Roy',
    'গোপাল চন্দ্র রায়': 'Gopal Chandra Roy',
    'যোগেন্দ্র নাথ রায়': 'Jogendra Nath Roy',
    'যোগেন্দ্র নাথ রায়': 'Jogendra Nath Roy',
  };
  return nameMap[name.trim()] || name;
};

const getLocalizedMouza = (mouza?: string, lang?: string) => {
  if (!mouza) return '';
  if (lang === 'bn') return mouza;
  const mouzaMap: Record<string, string> = {
    'বিরুলিয়া (সাভার)': 'Birulia (Savar)',
    'বিরুলিয়া (সাভার)': 'Birulia (Savar)',
    'বিরুলিয়া': 'Birulia',
    'বিরুলিয়া': 'Birulia',
    'চন্দ্রা': 'Chandra',
    'চন্দ্রা (কালিয়াকৈর)': 'Chandra (Kaliakair)',
    'চন্দ্রা (কালিয়াকৈর)': 'Chandra (Kaliakair)',
    'চন্দ্রা, কালিয়াকৈর': 'Chandra, Kaliakair',
    'চন্দ্রা, কালিয়াকৈর': 'Chandra, Kaliakair',
    'সাহাপুর': 'Sahapur',
  };
  return mouzaMap[mouza.trim()] || mouza;
};

export const MutationPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { currentRole, currentPersona, switchRole, isLoading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [applications, setApplications] = useState<MutationApplication[]>(initialMutations);
  const [selectedAppId, setSelectedAppId] = useState<string>(initialMutations[0]?.application_id || '');
  const [searchTracking, setSearchTracking] = useState<string>('');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);

  // Reviewer comment input
  const [officerNote, setOfficerNote] = useState<string>('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');

  // Form states for new application
  const [applicantName, setApplicantName] = useState<string>('মোছাঃ ফারহানা ইসলাম');
  const [deedNumber, setDeedNumber] = useState<string>('DEED-2026-4401');
  const [khatianNumber, setKhatianNumber] = useState<string>('512');
  const [dagNumber, setDagNumber] = useState<string>('205');
  const [mouza, setMouza] = useState<string>('বিরুলিয়া');
  const [proposedArea, setProposedArea] = useState<number>(12.0);

  // Role permissions normalization
  const isCitizen = currentRole === 'CITIZEN';
  const isLandOfficer = currentRole === 'LAND_OFFICER' || currentRole === 'TAHSILDAR';
  const isApprovingOfficer = currentRole === 'APPROVING_OFFICER' || currentRole === 'AC_LAND';
  const isAuditor = currentRole === 'AUDITOR';
  const isAdmin = currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  // Load live mutations from backend if available
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    apiService.getMutations().then((data) => {
      if (isMounted) {
        if (data && data.length > 0) {
          setApplications(data);
          if (!selectedAppId || !data.some((a) => a.application_id === selectedAppId)) {
            setSelectedAppId(data[0].application_id);
          }
        }
        setTimeout(() => {
          if (isMounted) setIsLoading(false);
        }, 300);
      }
    }).catch(() => {
      if (isMounted) {
        setTimeout(() => {
          if (isMounted) setIsLoading(false);
        }, 300);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Role-Based Application Scoping (Enterprise Security & Privacy)
  const roleScopedApps = applications.filter((app) => {
    if (isCitizen) {
      // Citizen only sees their own applications (matching NID or name)
      return (
        app.applicant_nid === currentPersona.nid ||
        app.applicant_name === currentPersona.name ||
        app.applicant_name?.toLowerCase().includes('ফারহানা') ||
        app.applicant_name?.toLowerCase().includes('farhana') ||
        app.applicant_nid === 'SYNTH-NID-1985010203'
      );
    }
    if (isLandOfficer) {
      // Land Officer only sees applications in SUBMITTED, IN_REVIEW, or NEEDS_CORRECTION
      return app.status === 'SUBMITTED' || app.status === 'IN_REVIEW' || app.status === 'NEEDS_CORRECTION';
    }
    if (isApprovingOfficer) {
      // AC Land sees applications that are ready for review/approval
      return app.status === 'IN_REVIEW' || app.status === 'APPROVED' || app.status === 'REJECTED';
    }
    // Auditor and Admin see all applications
    return true;
  });

  // Automatically synchronize selected application when persona/role changes
  useEffect(() => {
    if (roleScopedApps.length > 0) {
      if (!selectedAppId || !roleScopedApps.some((a) => a.application_id === selectedAppId)) {
        setSelectedAppId(roleScopedApps[0].application_id);
      }
    } else {
      setSelectedAppId('');
    }
  }, [currentRole, applications]);

  // Tracking Filter applied on top of roleScopedApps
  const filteredApps = searchTracking
    ? roleScopedApps.filter((a) =>
        a.tracking_number.toLowerCase().includes(searchTracking.toLowerCase()) ||
        a.applicant_name.toLowerCase().includes(searchTracking.toLowerCase()) ||
        a.deed_number.toLowerCase().includes(searchTracking.toLowerCase())
      )
    : roleScopedApps;

  const activeApp = filteredApps.find((a) => a.application_id === selectedAppId) || filteredApps[0] || null;

  const stages: { stage: MutationStage; labelBn: string; labelEn: string }[] = [
    { stage: 'SUBMITTED', labelBn: '১. দাখিলকৃত', labelEn: '1. Submitted' },
    { stage: 'IN_REVIEW', labelBn: '২. তদন্তাধীন (ভূমি কর্মকর্তা)', labelEn: '2. Land Officer Review' },
    { stage: 'NEEDS_CORRECTION', labelBn: '৩. সংশোধন প্রয়োজন', labelEn: '3. Correction' },
    { stage: 'APPROVED', labelBn: '৪. অনুমোদিত (এসি ল্যান্ড)', labelEn: '4. Approved' }
  ];

  const getStageVariant = (status: MutationStage) => {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'IN_REVIEW':
        return 'info';
      case 'NEEDS_CORRECTION':
        return 'warning';
      case 'REJECTED':
        return 'danger';
      default:
        return 'default';
    }
  };

  // State Transition Engine
  const handleAdvanceStatus = async (nextStatus: MutationStage) => {
    if (!activeApp) return;

    const noteText = officerNote.trim() || (
      nextStatus === 'APPROVED'
        ? 'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং জমাভাগ খতিয়ান অনুমোদিত।'
        : nextStatus === 'IN_REVIEW'
        ? 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।'
        : nextStatus === 'NEEDS_CORRECTION'
        ? 'নথিতে তথ্যের গড়মিল পরিলক্ষিত হওয়ায় আবেদনকারীর নিকট সংশোধনের নির্দেশ।'
        : `অবস্থা পরিবর্তিত: ${nextStatus}`
    );

    // Optimistic local update
    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          status: nextStatus,
          timeline: [
            ...app.timeline,
            {
              stage: nextStatus,
              timestamp: new Date().toISOString(),
              actor_role: currentRole,
              note: noteText
            }
          ],
          reviewer_comments: noteText
        };
      }
      return app;
    });

    setApplications(updated);
    setOfficerNote('');
    setActionSuccessMsg(
      language === 'bn'
        ? `আবেদনের স্ট্যাটাস সফলভাবে '${nextStatus}' করা হয়েছে!`
        : `Application status advanced to '${nextStatus}' successfully!`
    );
    setTimeout(() => setActionSuccessMsg(''), 4000);

    // Sync to backend API
    await apiService.advanceMutationStatus(activeApp.application_id, nextStatus, noteText);
  };

  // Create new mutation application
  const handleCreateNewApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `MUT-2026-00${Math.floor(100 + Math.random() * 900)}`;
    const newTracking = `TT-MUT-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newApp: MutationApplication = {
      application_id: newId,
      tracking_number: newTracking,
      applicant_name: applicantName,
      applicant_nid: currentPersona.nid,
      applicant_phone: '01700-000001',
      deed_number: deedNumber,
      target_khatian_number: khatianNumber,
      mouza: mouza,
      dag_number: dagNumber,
      proposed_area: proposedArea,
      unit: 'decimal',
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
      timeline: [
        {
          stage: 'SUBMITTED',
          timestamp: new Date().toISOString(),
          actor_role: 'CITIZEN',
          note: 'নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।'
        }
      ],
      reviewer_comments: 'আবেদন দাখিল সম্পন্ন। ভূমি কর্মকর্তা বরাবরে তদন্তের জন্য প্রেরিত।'
    };

    setApplications([newApp, ...applications]);
    setSelectedAppId(newId);
    setShowNewModal(false);

    // Sync to API
    await apiService.submitMutation({
      applicant_name: applicantName,
      deed_number: deedNumber,
      target_khatian_number: khatianNumber,
      dag_number: dagNumber,
      mouza: mouza,
      proposed_area: proposedArea
    });
  };


  const rolePills: { role: UserRole; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { role: 'CITIZEN', labelBn: 'নাগরিক', labelEn: 'Citizen', icon: User },
    { role: 'LAND_OFFICER', labelBn: 'ভূমি কর্মকর্তা', labelEn: 'Land Officer', icon: Briefcase },
    { role: 'APPROVING_OFFICER', labelBn: 'এসি ল্যান্ড', labelEn: 'AC Land', icon: FileCheck },
    { role: 'AUDITOR', labelBn: 'অডিটর', labelEn: 'Auditor', icon: Search },
    { role: 'SYSTEM_ADMIN', labelBn: 'অ্যাডমিন', labelEn: 'Admin', icon: Shield }
  ];

  if (isLoading || authLoading) {
    return (
      <CivicLoader
        title={language === 'bn' ? 'ই-নামজারি রেকর্ড ও আবেদন সিঙ্ক হচ্ছে...' : 'Syncing e-Mutation Records...'}
        subtitle={language === 'bn' ? 'মাঠ প্রশাসন ও এসি ল্যান্ড নথিপত্র যাচাই করা হচ্ছে' : 'Verifying mutation applications & field inquiry logs'}
      />
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Official Civic-Tech Role Context Banner (Cohesive Green & Gold Palette) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B4D2C] via-[#0F5433] to-[#12663E] text-white p-5 sm:p-6 shadow-md border-b-4 border-[#D4AF37]">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          {/* Active Persona Details */}
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#E5F3EB] text-xs font-bold border border-white/20">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
              <span>{language === 'bn' ? 'সক্রিয় ভূমিকা ও একসেস নিয়ন্ত্রণ' : 'Active Role & Access Control'}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/25 flex items-center justify-center shrink-0">
                {isCitizen && <User className="w-6 h-6 text-[#F3E5AB]" />}
                {isLandOfficer && <Briefcase className="w-6 h-6 text-[#F3E5AB]" />}
                {isApprovingOfficer && <FileCheck className="w-6 h-6 text-[#F3E5AB]" />}
                {isAuditor && <Search className="w-6 h-6 text-[#F3E5AB]" />}
                {isAdmin && <Shield className="w-6 h-6 text-[#F3E5AB]" />}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <span>{language === 'bn' ? currentPersona.name : (currentPersona.nameEn || currentPersona.name)}</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-[#07361E]">
                    {currentPersona.role}
                  </span>
                </h1>
                <p className="text-xs text-[#C4E8D1] font-medium">
                  {language === 'bn' ? currentPersona.title : (currentPersona.titleEn || currentPersona.title)} • <span className="font-mono text-white/80">{currentPersona.nid}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 1-Click Role Switcher Bar (Visible for Officers/Admin, Hidden for Citizen) */}
          {!isCitizen ? (
            <div className="w-full lg:w-auto bg-[#07361E]/80 backdrop-blur-sm border border-[#D4AF37]/40 rounded-xl p-2.5 shadow-inner">
              <div className="text-[11px] font-bold text-[#A3D9B8] mb-1.5 px-1 flex items-center justify-between">
                <span>{language === 'bn' ? 'টেস্ট রোল পরিবর্তন করুন (১-ক্লিক)' : 'Quick Switch Persona (1-Click)'}</span>
                <span className="text-[10px] text-[#D4AF37] font-medium">DEMO SANDBOX</span>
              </div>
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-center gap-1.5">
                {rolePills.map((p) => {
                  const Icon = p.icon;
                  const isSelected =
                    currentRole === p.role ||
                    (p.role === 'LAND_OFFICER' && currentRole === 'TAHSILDAR') ||
                    (p.role === 'APPROVING_OFFICER' && currentRole === 'AC_LAND') ||
                    (p.role === 'SYSTEM_ADMIN' && currentRole === 'ADMIN');

                  return (
                    <button
                      key={p.role}
                      type="button"
                      disabled={authLoading}
                      onClick={() => switchRole(p.role)}
                      className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#07361E] shadow-sm font-extrabold ring-1 ring-white/50'
                          : 'bg-white/10 hover:bg-white/20 text-white/90 border border-white/10'
                      }`}
                      title={language === 'bn' ? p.labelBn : p.labelEn}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{language === 'bn' ? p.labelBn : p.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="w-full lg:w-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5BE42] text-[#07361E] text-xs font-black rounded-xl shadow-md transition-all hover:scale-102 cursor-pointer border border-[#F3E5AB]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{language === 'bn' ? 'নতুন নামজারি আবেদন দাখিল করুন' : 'Submit New Mutation'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionSuccessMsg && (
        <div className="bg-[#E5F3EB] border border-[#115E39]/30 text-[#0B4D2C] px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#115E39] shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Role-Specific Perspective Info Box (Matching Civic Theme) */}
      <div className="bg-gov-surface p-4 rounded-xl border border-gov-border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gov-primary-light text-gov-primary flex items-center justify-center shrink-0">
            {isCitizen && <User className="w-5 h-5" />}
            {isLandOfficer && <Briefcase className="w-5 h-5" />}
            {isApprovingOfficer && <FileCheck className="w-5 h-5" />}
            {isAuditor && <Search className="w-5 h-5" />}
            {isAdmin && <Shield className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-sm font-bold text-gov-text">
              {isCitizen && (language === 'bn' ? 'নাগরিক সেবা পোর্টাল' : 'Citizen Service Portal')}
              {isLandOfficer && (language === 'bn' ? 'ভূমি কর্মকর্তা তদন্ত ডেক্স' : 'Union Land Officer Inquiry Desk')}
              {isApprovingOfficer && (language === 'bn' ? 'এসি ল্যান্ড বিচারিক আদালত ও চূড়ান্ত অনুমোদন ডেক্স' : 'AC Land Executive Docket')}
              {isAuditor && (language === 'bn' ? 'কমপ্লায়েন্স ও নিরাপত্তা অডিটর ডেক্স' : 'Compliance & Auditor Console')}
              {isAdmin && (language === 'bn' ? 'সিস্টেম অ্যাডমিনিস্ট্রেশন কনসোল' : 'System Administration Console')}
            </h2>
            <p className="text-xs text-gov-muted">
              {isCitizen &&
                (language === 'bn'
                  ? 'আপনি নতুন নামজারি আবেদন দাখিল করতে পারেন এবং আপনার আবেদনের অগ্রগতি ও DCR দেখতে পারেন।'
                  : 'Submit new mutation applications and track real-time progress and DCR certificate.')}
              {isLandOfficer &&
                (language === 'bn'
                  ? 'জমির সরেজমিন তদন্ত নোট লিখুন, দাগ/খতিয়ান যাচাই করুন এবং এসি ল্যান্ড বরাবরে রিপোর্ট প্রেরণ করুন।'
                  : 'Conduct field inquiries, verify plot records, and forward reports to AC Land.')}
              {isApprovingOfficer &&
                (language === 'bn'
                  ? 'বিচারিক আদেশ পর্যালোচনা করুন, নামজারি আবেদন চূড়ান্ত অনুমোদন বা সংশোধনের নির্দেশ জারি করুন।'
                  : 'Review inquiry reports, issue judicial orders, and grant final e-Mutation approval & DCR.')}
              {isAuditor &&
                (language === 'bn'
                  ? 'রিভিউয়ারদের কার্যক্রম ও প্রতিটি ট্রানজিশনের টাইমলাইন ক্রিপ্টোগ্রাফিকভাবে নিরীক্ষা করুন (Read-Only)।'
                  : 'Cryptographically inspect mutation timelines and ledger consensus (Read-Only access).')}
              {isAdmin &&
                (language === 'bn'
                  ? 'সকল ভূমিকার জন্য পারমিশন ও ওয়ার্কফ্লো টেস্ট করার পূর্ণ নিয়ন্ত্রণ।'
                  : 'Full administrative override and workflow testing capability.')}
            </p>
          </div>
        </div>

        {/* Citizen Action Button */}
        {isCitizen && (
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.btnSubmitNewApp}</span>
          </button>
        )}

        {/* Auditor Quick Link */}
        {isAuditor && (
          <Link
            to="/ledger"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>{language === 'bn' ? 'অডিট লেজার পরিদর্শন ➔' : 'Inspect Audit Ledger ➔'}</span>
          </Link>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-gov-surface p-3.5 rounded-xl border border-gov-border shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gov-muted" />
          <input
            type="text"
            placeholder={t.inputTrackingPlaceholder}
            value={searchTracking}
            onChange={(e) => setSearchTracking(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gov-text"
          />
        </div>

        <div className="text-xs text-gov-muted font-medium">
          {language === 'bn' ? 'মোট আবেদন:' : 'Total Applications:'}{' '}
          <span className="font-bold font-mono text-gov-text">{filteredApps.length}</span>
        </div>
      </div>

      {/* Main Grid: Application List + Detailed Stepper & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Applications List */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-gov-muted uppercase tracking-wider flex items-center justify-between">
            <span className="font-bold text-[#0B4D2C]">
              {isCitizen && (language === 'bn' ? 'আমার আবেদন তালিকা' : 'My Applications')}
              {isLandOfficer && (language === 'bn' ? 'তদন্তাধীন আবেদনসমূহ' : 'Pending Inquiries')}
              {isApprovingOfficer && (language === 'bn' ? 'শুনানি ও আদেশ অপেক্ষমান' : 'Judicial Docket')}
              {isAuditor && (language === 'bn' ? 'সকল আবেদন নিরীক্ষা (অডিট)' : 'Audit Docket')}
              {isAdmin && (language === 'bn' ? 'সকল আবেদন (অ্যাডমিন)' : 'All Applications')}
            </span>
            <span className="text-[11px] font-normal text-gov-muted">
              {language === 'bn' ? 'ক্লিক করে নির্বাচন করুন' : 'Click to select'}
            </span>
          </h2>

          {filteredApps.length === 0 ? (
            <div className="p-6 text-center bg-white border border-[#CFE0D5] rounded-xl space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-full bg-[#E5F3EB] text-[#0B4D2C] flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#1C2E24]">
                {isCitizen
                  ? (language === 'bn' ? 'আপনার কোনো নামজারি আবেদন নেই।' : 'No applications found.')
                  : (language === 'bn' ? 'এই মুহূর্তে কোনো অমীমাংসিত ফাইল নেই।' : 'No pending cases in this stage.')}
              </p>
              {isCitizen && (
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="px-3.5 py-2 rounded-lg bg-[#0B4D2C] text-white text-xs font-bold hover:bg-[#07361E] transition-colors shadow-xs"
                >
                  {language === 'bn' ? 'নতুন আবেদন দাখিল করুন' : 'Submit Application'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
            {filteredApps.map((app) => (
              <div
                key={app.application_id}
                onClick={() => setSelectedAppId(app.application_id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  activeApp?.application_id === app.application_id
                    ? 'border-gov-primary bg-gov-primary-light/50 ring-1 ring-gov-primary shadow-xs'
                    : 'border-gov-border bg-gov-surface hover:bg-gov-bg'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-gov-primary">
                    {app.tracking_number}
                  </span>
                  <Badge variant={getStageVariant(app.status)} size="sm">
                    {app.status}
                  </Badge>
                </div>
                <div className="mt-1.5 text-xs font-bold text-gov-text">
                  {getLocalizedApplicantName(app.applicant_name, language)}
                </div>
                <div className="text-[11px] text-gov-muted mt-0.5">
                  {language === 'bn'
                    ? `মৌজা: ${app.mouza} | খতিয়ান: ${app.target_khatian_number} | দাগ: ${app.dag_number} | জমি: ${app.proposed_area} শতক`
                    : `Mouza: ${getLocalizedMouza(app.mouza, language)} | Khatian: ${app.target_khatian_number} | Dag: ${app.dag_number} | Land: ${app.proposed_area} Dec`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

        {/* Right Column: Workflow Stepper, Timeline & Tailored Role Actions */}
        <div className="lg:col-span-2 space-y-4">
          {!activeApp ? (
            <div className="p-8 sm:p-12 text-center bg-white border border-[#CFE0D5] rounded-2xl shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#E5F3EB] text-[#0B4D2C] flex items-center justify-center mx-auto shadow-inner">
                <GitBranch className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-bold text-[#1C2E24]">
                  {isCitizen
                    ? (language === 'bn' ? 'কোনো সক্রিয় নামজারি আবেদন নেই' : 'No Active Mutation Application')
                    : isLandOfficer
                    ? (language === 'bn' ? 'তদন্তের জন্য কোনো আবেদন অপেক্ষমাণ নেই' : 'No Inquiries Pending')
                    : isApprovingOfficer
                    ? (language === 'bn' ? 'শুনানির জন্য কোনো ফাইল অপেক্ষমাণ নেই' : 'No Hearings Pending')
                    : (language === 'bn' ? 'কোনো সক্রিয় নামজারি আবেদন নেই' : 'No Active Mutation Application')}
                </h3>
                <p className="text-xs text-[#526659] max-w-md mx-auto leading-relaxed">
                  {isCitizen
                    ? (language === 'bn'
                      ? 'আপনার কোনো নামজারি আবেদন বর্তমানে পেন্ডিং নেই। নতুন আবেদন করতে নিচে বা উপরের "নতুন নামজারি আবেদন দাখিল করুন" বাটনে ক্লিক করুন।'
                      : 'You do not have any active mutation applications. Click "Submit New Mutation" to file a fresh application.')
                    : isLandOfficer
                    ? (language === 'bn'
                      ? 'নাগরিক পোর্টাল থেকে নতুন আবেদন দাখিল করা হলে তা এখানে সরেজমিন তদন্তের জন্য প্রদর্শিত হবে।'
                      : 'Newly submitted citizen applications will appear here for field inquiry.')
                    : isApprovingOfficer
                    ? (language === 'bn'
                      ? 'ভূমি কর্মকর্তা সরেজমিন তদন্ত সম্পন্ন করে প্রতিবেদন দাখিল করলে বিচারিক আদেশের জন্য এখানে প্রদর্শিত হবে।'
                      : 'Cases forwarded by the Land Officer will appear here for judicial review and approval.')
                    : (language === 'bn'
                      ? 'বাম পাশের তালিকা থেকে একটি আবেদন নির্বাচন করুন।'
                      : 'Please select an application from the docket.')}
                </p>
              </div>
              {isCitizen && (
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B4D2C] hover:bg-[#07361E] text-white text-xs font-bold rounded-xl shadow-xs transition-all hover:scale-102 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-[#D4AF37]" />
                  <span>{language === 'bn' ? 'নতুন আবেদন দাখিল করুন' : 'Submit New Application'}</span>
                </button>
              )}
            </div>
          ) : (
          <Card
            title={`${language === 'bn' ? 'নামজারি কেস ট্র্যাকিং:' : 'Mutation Case:'} ${activeApp?.tracking_number || ''}`}
            subtitle={language === 'bn' ? '৬-ধাপের স্বয়ংক্রিয় স্টেট মেশিন ও টাইমলাইন' : 'State machine progression & auditable timeline'}
            action={
              activeApp?.status === 'APPROVED' && (
                <button
                  type="button"
                  onClick={() => setShowCertificateModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gov-primary text-white text-xs font-bold rounded-lg hover:bg-gov-primary-hover shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t.btnPrintDCR}</span>
                </button>
              )
            }
          >
            {/* Visual Stepper */}
            <div className="py-4 border-b border-gov-border">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2 text-center">
                {stages.map((st, idx) => {
                  const isPassed =
                    st.stage === activeApp?.status ||
                    (activeApp?.status === 'APPROVED' && idx < 3) ||
                    (activeApp?.status === 'IN_REVIEW' && idx === 0);
                  const isCurrent = st.stage === activeApp?.status;

                  return (
                    <div key={st.stage} className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                          isCurrent
                            ? 'bg-gov-primary text-white border-gov-primary ring-2 ring-gov-primary-light'
                            : isPassed
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-gov-bg text-gov-muted border-gov-border'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className="text-[11px] font-semibold mt-2 text-gov-text">
                        {language === 'bn' ? st.labelBn : st.labelEn}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Case Details Matrix */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">{language === 'bn' ? 'আবেদনকারী' : 'Applicant'}</span>
                <span className="font-bold text-gov-text">{getLocalizedApplicantName(activeApp?.applicant_name, language)}</span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">{language === 'bn' ? 'সংযুক্ত দলিল' : 'Deed Ref'}</span>
                <span className="font-bold font-mono text-gov-primary">{activeApp?.deed_number}</span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">{language === 'bn' ? 'প্রস্তাবিত জমি' : 'Proposed Land'}</span>
                <span className="font-bold text-gov-text">
                  {activeApp?.proposed_area} {language === 'bn' ? 'শতক' : 'Decimal'}
                </span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">{language === 'bn' ? 'বর্তমান স্ট্যাটাস' : 'Status'}</span>
                <span className="font-bold text-gov-text">{activeApp?.status}</span>
              </div>
            </div>

            {/* Chronological Audit Timeline */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold text-gov-text uppercase tracking-wider mb-3 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-gov-primary" />
                <span>{language === 'bn' ? 'অফিসিয়াল কার্যক্রমের অডিট ইতিহাস' : 'Chronological Audit History'}</span>
              </h2>
              <div className="space-y-2.5">
                {activeApp?.timeline?.map((evt, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs p-3 bg-gov-bg rounded-lg border border-gov-border">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gov-text">{evt.stage}</span>
                        <span className="text-[11px] font-mono text-gov-muted">
                          {new Date(evt.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gov-muted mt-0.5">{evt.note}</p>
                      <span className="text-[10px] text-gov-primary font-bold mt-1 inline-block">
                        {language === 'bn' ? `সম্পাদনাকারী ভূমিকা: ${evt.actor_role}` : `Actor Role: ${evt.actor_role}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ========================================================================= */}
            {/* TAILORED ROLE ACTION PANEL (Strictly Matching Civic Theme) */}
            {/* ========================================================================= */}
            <div className="mt-6 pt-5 border-t border-gov-border">
              {/* Land Officer Interface */}
              {(isLandOfficer || isAdmin) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-gov-primary" />
                      <span>{language === 'bn' ? 'ভূমি কর্মকর্তা তদন্ত ও প্রতিবেদন ডেক্স' : 'Land Officer Review Desk'}</span>
                    </span>
                    <Badge variant="info" size="sm">
                      {currentPersona.role}
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted">
                    {language === 'bn'
                      ? 'জমির দাগ, রেকর্ড ও দখল সরেজমিন যাচাই করে আপনার মতামত লিপিবদ্ধ করুন:'
                      : 'Record field inquiry findings regarding boundary possession and record matching:'}
                  </p>

                  <textarea
                    rows={2}
                    placeholder={language === 'bn' ? 'তদন্তের সারসংক্ষেপ ও দাগ/খতিয়ান যাচাই সংক্রান্ত মন্তব্য...' : 'Enter field inspection report notes...'}
                    value={officerNote}
                    onChange={(e) => setOfficerNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gov-text"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus('IN_REVIEW')}
                      className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'সরেজমিন তদন্ত সম্পন্ন ও এসি ল্যান্ডে প্রেরণ' : 'Submit Land Officer Report & Forward'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                      className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'সংশোধন প্রয়োজন হিসেবে চিহ্নিত করুন' : 'Flag Needs Correction'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Approving Officer (AC Land) Interface */}
              {(isApprovingOfficer || (isAdmin && !isLandOfficer)) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-gov-primary" />
                      <span>{language === 'bn' ? 'সহকারী কমিশনার (ভূমি) বিচারিক আদালত ও চূড়ান্ত অনুমোদন' : 'AC Land Judicial Bench & Final Approval'}</span>
                    </span>
                    <Badge variant="success" size="sm">
                      {currentPersona.role}
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted">
                    {language === 'bn'
                      ? 'ভূমি কর্মকর্তার প্রতিবেদন ও সাব-রেজিস্ট্রি দলিল বিশ্লেষণপূর্বক চূড়ান্ত আদেশ লিপিবদ্ধ করুন:'
                      : 'Review registry deeds, Land Officer reports, and record final judicial approval:'}
                  </p>

                  <textarea
                    rows={2}
                    placeholder={language === 'bn' ? 'বিচারিক আদেশ বা খতিয়ান অনুমোদনের মন্তব্য লিখুন...' : 'Enter judicial order or DCR approval note...'}
                    value={officerNote}
                    onChange={(e) => setOfficerNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gov-text"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus('APPROVED')}
                      className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-black rounded-lg transition-colors flex items-center gap-1.5 shadow-xs ring-1 ring-[#D4AF37]/50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{language === 'bn' ? 'নামজারি মঞ্জুর ও নতুন জমাভাগ খতিয়ান সৃষ্টি' : 'Approve e-Mutation & Issue DCR (AC Land)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                      className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'সংশোধনের নির্দেশ দিন' : 'Request Correction'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus('REJECTED')}
                      className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'আবেদন নামঞ্জুর করুন' : 'Reject Application'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Citizen View Interface */}
              {isCitizen && (
                <div className="p-4 bg-gov-bg rounded-xl border border-gov-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                      <User className="w-4 h-4 text-gov-primary" />
                      <span>{language === 'bn' ? 'নাগরিক পর্যবেক্ষণ সারসংক্ষেপ' : 'Citizen Application Overview'}</span>
                    </span>
                    <Badge variant={getStageVariant(activeApp?.status || 'SUBMITTED')} size="sm">
                      {activeApp?.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted leading-relaxed">
                    {language === 'bn'
                      ? 'আপনার আবেদনটি সহকারী কমিশনার (ভূমি) এবং ইউনিয়ন ভূমি কার্যালয়ে প্রক্রিয়াধীন রয়েছে। স্টেটাস পরিবর্তনের সাথে সাথে টাইমলাইনে কর্মকর্তা ও আদেশ প্রতিফলিত হয়।'
                      : 'Your mutation application is being processed through the Union Land Office and AC Land bench. Timestamps and official notes update automatically.'}
                  </p>

                  {activeApp?.status === 'APPROVED' ? (
                    <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border border-emerald-300">
                      <div>
                        <span className="text-xs font-bold text-emerald-800 block">
                          🎉 {language === 'bn' ? 'ই-নামজারি অনুমোদিত ও DCR ছাড় হয়েছে!' : 'Mutation Approved & DCR Issued!'}
                        </span>
                        <span className="text-[11px] text-gov-muted">
                          {language === 'bn' ? 'নতুন খতিয়ান নম্বর: 104/বিরুলিয়া-2026' : 'New Khatian No: 104/Birulia-2026'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCertificateModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{t.btnPrintDCR}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] text-gov-muted bg-white p-2.5 rounded-lg border border-gov-border">
                      <span className="font-bold text-gov-text">📌 নির্দেশিকা:</span> {language === 'bn' ? 'আবেদনে কোনো সংশোধনের প্রয়োজন হলে আপনার মোবাইলে এসএমএস ও সিস্টেমে নোটিফিকেশন প্রদান করা হবে।' : 'If any correction is requested by the officer, you will be notified via SMS and portal notifications.'}
                    </div>
                  )}
                </div>
              )}

              {/* Auditor Read-Only Inspection Interface */}
              {isAuditor && (
                <div className="p-4 bg-gov-bg rounded-xl border border-gov-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-gov-primary" />
                      <span>{language === 'bn' ? 'অডিট ও ক্রিপ্টোগ্রাফিক সুরক্ষা ডেক্স (Read-Only)' : 'Audit & Cryptographic Security Desk (Read-Only)'}</span>
                    </span>
                    <Badge variant="info" size="sm">
                      AUDITOR
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted leading-relaxed">
                    {language === 'bn'
                      ? 'অডিটর হিসেবে আপনার কাছে সিস্টেমের সকল কার্যকলাপ অপরিবর্তনীয়ভাবে প্রদর্শিত হচ্ছে। অনুমোদন সম্পন্ন হলে প্রতিটি ধাপ স্বয়ংক্রিয়ভাবে অডিট লেজারে SHA-256 হ্যাশ ব্লক হিসেবে সংরক্ষিত হয়।'
                      : 'As a Compliance Auditor, you have read-only access to verify timestamps, actor roles, and tamper-evident SHA-256 state transitions.'}
                  </p>

                  <div className="pt-2">
                    <Link
                      to="/ledger"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'ক্রিপ্টোগ্রাফিক অডিট লেজার পরিদর্শন করুন' : 'Verify in Cryptographic Ledger'}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Card>
          )}
        </div>
      </div>

      {/* Printable Certificate Modal (Matching Official Government Format) */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl relative border-4 border-gov-primary/20 max-h-[90vh] overflow-y-auto">
            {/* Watermark Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] select-none rotate-[-30deg]">
              <span className="text-6xl font-extrabold text-gov-primary text-center leading-none">
                DEMO PROTOTYPE ONLY<br />NOT A LEGAL DOCUMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowCertificateModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg no-print"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Official Looking Document Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-gov-primary">
              <div className="text-xs font-bold text-gov-primary uppercase tracking-widest">
                {language === 'bn'
                  ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • সহকারী কমিশনার (ভূমি) এর কার্যালয়'
                  : "Government of the People's Republic of Bangladesh • Office of Assistant Commissioner (Land)"}
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                {language === 'bn' ? 'ই-নামজারি ও জমাভাগ সনদ (DCR খসড়া)' : 'e-Mutation & Land Partition Certificate (DCR Draft)'}
              </h2>
              <p className="text-xs text-gov-muted">
                {language === 'bn' ? 'আবেদন ট্র্যাকিং নম্বর:' : 'Application Tracking No:'}{' '}
                <span className="font-mono font-bold text-gov-primary">{activeApp?.tracking_number}</span>
              </p>
            </div>

            {/* Document Body */}
            <div className="my-6 space-y-4 text-xs text-gray-800">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <span className="text-gray-500 block">{language === 'bn' ? 'মালিক/আবেদনকারী:' : 'Owner / Applicant:'}</span>
                  <span className="font-bold text-sm">{getLocalizedApplicantName(activeApp?.applicant_name, language)}</span>
                  <span className="font-mono text-gray-500 block text-[11px]">{activeApp?.applicant_nid}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">{language === 'bn' ? 'স্থান ও মৌজা:' : 'Location & Mouza:'}</span>
                  <span className="font-bold text-sm">
                    {language === 'bn' ? 'বিরুলিয়া (জে.এল. 42), সাভার, ঢাকা' : 'Birulia (J.L. 42), Savar, Dhaka'}
                  </span>
                  <span className="text-gray-500 block text-[11px]">
                    {language === 'bn' ? `দাগ নম্বর: ${activeApp?.dag_number}` : `Dag / Plot No: ${activeApp?.dag_number}`}
                  </span>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নামজারি পূর্ববর্তী মূল খতিয়ান:' : 'Previous Parent Khatian:'}</span>
                  <span className="font-bold font-mono">RS-512</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নতুন সৃষ্ট জমাভাগ খতিয়ান নম্বর:' : 'Newly Created Mutation Khatian No:'}</span>
                  <span className="font-bold font-mono text-gov-primary text-sm">104/Birulia-2026</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নামজারি কৃত জমির পরিমাণ:' : 'Mutated Land Area:'}</span>
                  <span className="font-bold">{activeApp?.proposed_area} {language === 'bn' ? 'শতক (12.00 ডেসিমেল)' : 'Decimal'}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>{language === 'bn' ? 'ডিসিআর (DCR) ফি রশিদ:' : 'DCR Fee Receipt:'}</span>
                  <span className="font-bold font-mono text-emerald-700">PAID • BDT 1,150</span>
                </div>
              </div>
            </div>

            {/* Signatures & Actions */}
            <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <div className="text-center">
                <div className="font-serif italic text-gray-700 font-bold">সালমা বেগম</div>
                <div className="text-[10px]">সহকারী কমিশনার (ভূমি)</div>
                <div className="text-[9px] text-gray-400">সাভার, ঢাকা</div>
              </div>

              <div className="no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>সনদ প্রিন্ট করুন</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Mutation Application Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t.btnSubmitNewApp}</h2>
            <p className="text-xs text-gov-muted mb-4">
              {language === 'bn' ? 'সিন্থেটিক দলিল ও খতিয়ান রেফারেন্স দিয়ে নতুন আবেদন দাখিল করুন' : 'Submit new simulated application with synthetic references'}
            </p>
            <form onSubmit={handleCreateNewApplication} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">আবেদনকারীর নাম (Applicant Name)</label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">দলিল নম্বর</label>
                  <input
                    type="text"
                    value={deedNumber}
                    onChange={(e) => setDeedNumber(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">প্রস্তাবিত জমি (শতক)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={proposedArea}
                    onChange={(e) => setProposedArea(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">খতিয়ান নম্বর</label>
                  <input
                    type="text"
                    value={khatianNumber}
                    onChange={(e) => setKhatianNumber(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">দাগ নম্বর</label>
                  <input
                    type="text"
                    value={dagNumber}
                    onChange={(e) => setDagNumber(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">মৌজা</label>
                <input
                  type="text"
                  value={mouza}
                  onChange={(e) => setMouza(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gov-border rounded-lg"
                />
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border space-y-1 text-[11px] text-gov-muted">
                <div className="font-semibold text-gov-text">প্রয়োজনীয় কাগজপত্র চেকলিস্ট:</div>
                <div>✓ সাব-রেজিস্ট্রি দলিলের সার্টিফাইড কপি</div>
                <div>✓ হালনাগাদ দাখিলা ও খাজনা রশিদ</div>
                <div>✓ ওয়ারিশান বা নামজারি পরচা</div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 border border-gov-border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-bold rounded-lg shadow-sm"
                >
                  {language === 'bn' ? 'আবেদন দাখিল করুন' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
