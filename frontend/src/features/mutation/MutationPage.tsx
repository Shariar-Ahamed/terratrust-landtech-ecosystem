import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { apiService, subscribeMutationUpdates } from '../../services/api';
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
  FileText,
  Send,
  X,
  Shield,
  FileCheck,
  Briefcase,
  User,
  GitBranch,
  Trash2,
  FileEdit,
  CreditCard,
  Scale,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  History,
  Check,
  Landmark,
  MapPin,
  Sparkles,
  Compass,
  Eye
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

const toBengaliNumber = (num?: number | string | null): string => {
  if (num === undefined || num === null) return '';
  const str = String(num);
  const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/[0-9]/g, (d) => bengaliDigits[parseInt(d, 10)]);
};

const getLocalizedReviewerComments = (comment?: string, lang?: string): string => {
  if (!comment) return '';
  if (lang !== 'bn') return comment;

  let translated = comment;
  translated = translated.replace(/Applicant successfully paid BDT 1,150 government DCR fee via Ekpay Card/gi, 'আবেদনকারী একপে কার্ডের মাধ্যমে সরকারি ১,১৫০/- টাকা ডিসিআর ফি সফলভাবে পরিশোধ করেছেন');
  translated = translated.replace(/Applicant successfully paid BDT 1,150 government DCR fee via bKash/gi, 'আবেদনকারী বিকাশ অনলাইন গেটওয়ের মাধ্যমে সরকারি ১,১৫০/- টাকা ডিসিআর ফি সফলভাবে পরিশোধ করেছেন');
  translated = translated.replace(/Applicant successfully paid BDT 1,150 government DCR fee via Nagad/gi, 'আবেদনকারী নগদ অনলাইন গেটওয়ের মাধ্যমে সরকারি ১,১৫০/- টাকা ডিসিআর ফি সফলভাবে পরিশোধ করেছেন');
  translated = translated.replace(/Applicant successfully paid BDT 1,150 government DCR fee via online e-Challan/gi, 'আবেদনকারী অনলাইন ই-চালানের মাধ্যমে সরকারি ১,১৫০/- টাকা ডিসিআর ফি সফলভাবে পরিশোধ করেছেন');
  translated = translated.replace(/Applicant successfully paid BDT 1,150 government DCR fee/gi, 'আবেদনকারী সরকারি ১,১৫০/- টাকা ডিসিআর ফি সফলভাবে পরিশোধ করেছেন');
  translated = translated.replace(/Transaction ID:/gi, 'ট্রানজেকশন আইডি:');
  translated = translated.replace(/Approved and closed/gi, 'অনুমোদিত ও নিষ্পত্তিকৃত');
  translated = translated.replace(/Discrepancy detected in submitted documents/gi, 'দাখিলকৃত নথিপত্রে তথ্যের গড়মিল পরিলক্ষিত হয়েছে');

  return translated;
};


const getLocalizedTimelineNote = (note?: string, _stage?: string, lang?: string) => {
  if (!note) return '';
  if (lang === 'bn') return note;

  const trimmed = note.trim();

  const directMap: Record<string, string> = {
    'নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।':
      'Fresh e-Mutation application submitted online via Citizen Portal.',
    'আবেদন দাখিল সম্পন্ন। ভূমি কর্মকর্তা বরাবরে তদন্তের জন্য প্রেরিত।':
      'Application submitted successfully. Forwarded to Land Officer for inquiry.',
    'আবেদন দাখিল সম্পন্ন। প্রাথমিক যাচাইয়ের জন্য অপেক্ষমান।':
      'Application submitted successfully. Awaiting initial field verification.',
    'আবেদন দাখিল করা হয়েছে। দলিল ও খতিয়ানের কপি সংযুক্ত।':
      'Application submitted with attached registered deed and khatian copies.',
    'দলিল ও দাখিলাসহ আবেদন দাখিল।':
      'Application filed with registered deed and land tax dakhila receipt.',
    'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।':
      'Union Land Officer conducted on-ground inquiry and submitted field report.',
    'ভূমি কর্মকর্তা তদন্ত সম্পন্ন করেছেন: দখল ও সীমানা বিরোধ নেই।':
      'Land Officer completed field inquiry: On-ground possession confirmed, no boundary dispute.',
    'জমির সরেজমিন প্রতিবেদন দাখিল।':
      'On-ground field inspection report submitted by Land Officer.',
    'নথিতে তথ্যের গড়মিল পরিলক্ষিত হওয়ায় আবেদনকারীর নিকট সংশোধনের নির্দেশ।':
      'Discrepancy detected in submitted documents; correction requested from applicant.',
    'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।':
      'AC Land reviewed inquiry report, approved mutation, and issued order for BDT 1,150 DCR fee payment.',
    'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং জমাভাগ খতিয়ান অনুমোদিত।':
      'AC Land reviewed inquiry report, approved mutation, and authorized new Jamabhag Khatian.',
    'আবেদনকারী নাগরিক কর্তৃক ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি অনলাইন ই-চালানে সফলভাবে পরিশোধিত।':
      'Applicant successfully paid BDT 1,150 government DCR fee via online e-Challan.',
    'নামজারি খতিয়ান অনুমোদিত ও ডিসিআর ফি পরিশোধিত।':
      'Mutation khatian approved and DCR treasury fee payment verified.',
    'আবেদন নামঞ্জুর করা হয়েছে।':
      'Application rejected with legal grounds.'
  };

  if (directMap[trimmed]) return directMap[trimmed];

  if (trimmed.includes('ফি পরিশোধ') || trimmed.includes('DCR ফি') || trimmed.includes('পরিশোধ সম্পন্ন')) {
    return 'Government DCR treasury fee payment verified and settled.';
  }
  if (trimmed.includes('আবেদন দাখিল')) {
    if (trimmed.includes('দলিল রেফারেন্স')) {
      return trimmed.replace('আবেদন দাখিল করা হয়েছে। দলিল রেফারেন্স:', 'Application submitted. Deed Ref:');
    }
    return 'Fresh e-Mutation application submitted online via Citizen Portal.';
  }
  if (trimmed.includes('তদন্ত সম্পন্ন') || trimmed.includes('প্রতিবেদন দাখিল')) {
    return 'Land Officer completed field inquiry and forwarded report to AC Land.';
  }
  if (trimmed.includes('সংশোধন') || trimmed.includes('গড়মিল')) {
    return 'Discrepancy detected in documents. Correction requested from applicant.';
  }
  if (trimmed.includes('মঞ্জুর') || trimmed.includes('অনুমোদিত')) {
    return 'AC Land approved mutation docket and authorized digital DCR certificate.';
  }
  if (trimmed.includes('নামঞ্জুর') || trimmed.includes('বাতিল')) {
    return 'Application rejected by AC Land judicial bench.';
  }

  return note;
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
  const [showOrderSheetModal, setShowOrderSheetModal] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [isSubmittingApp, setIsSubmittingApp] = useState<boolean>(false);
  const [isCancellingApp, setIsCancellingApp] = useState<boolean>(false);

  // Correction Modal State
  const [showCorrectionModal, setShowCorrectionModal] = useState<boolean>(false);
  const [editApplicantName, setEditApplicantName] = useState<string>('');
  const [editDeedNumber, setEditDeedNumber] = useState<string>('');
  const [editProposedArea, setEditProposedArea] = useState<number>(12);
  const [editDagNumber, setEditDagNumber] = useState<string>('');
  const [editKhatianNumber, setEditKhatianNumber] = useState<string>('');
  const [editExplanation, setEditExplanation] = useState<string>('');
  const [isResubmittingCorrection, setIsResubmittingCorrection] = useState<boolean>(false);

  // DCR Treasury Payment Gateway State
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'echallan' | 'card'>('bkash');
  const [paymentPhone, setPaymentPhone] = useState<string>('');
  const [paymentPin, setPaymentPin] = useState<string>('');
  const [paymentOtp, setPaymentOtp] = useState<string>('');
  const [paymentCardNumber, setPaymentCardNumber] = useState<string>('');
  const [paymentCardExpiry, setPaymentCardExpiry] = useState<string>('');
  const [paymentCardCvv, setPaymentCardCvv] = useState<string>('');
  const [paymentChallanNo, setPaymentChallanNo] = useState<string>('');
  const [paymentError, setPaymentError] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);

  const openPaymentModal = () => {
    setPaymentPhone('');
    setPaymentOtp('');
    setPaymentPin('');
    setPaymentCardNumber('');
    setPaymentCardExpiry('');
    setPaymentCardCvv('');
    setPaymentChallanNo('');
    setPaymentError('');
    setShowPaymentModal(true);
  };

  // Reviewer comment input
  const [officerNote, setOfficerNote] = useState<string>('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');
  const [benchFilter, setBenchFilter] = useState<string>('ALL');
  const [acLandActiveTab, setAcLandActiveTab] = useState<'hearing' | 'register'>('hearing');
  const [benchPage, setBenchPage] = useState<number>(1);
  const [benchSearch, setBenchSearch] = useState<string>('');
  const [isAuditHistoryOpen, setIsAuditHistoryOpen] = useState<boolean>(false);
  const [isCitizenDossierOpen, setIsCitizenDossierOpen] = useState<boolean>(true);
  const [previewingDoc, setPreviewingDoc] = useState<{
    title: string;
    type: 'DEED' | 'DAKHILA' | 'PORCHA';
    filename: string;
    reference: string;
  } | null>(null);

  // Form states for new application (Comprehensive realistic e-Mutation)
  const [formActiveStep, setFormActiveStep] = useState<number>(1);
  const [applicantName, setApplicantName] = useState<string>(
    language === 'en' ? 'Farhana Islam' : 'মোছাঃ ফারহানা ইসলাম'
  );
  const [applicantPhone, setApplicantPhone] = useState<string>('01711-234567');
  const [applicantNid, setApplicantNid] = useState<string>('SYNTH-NID-1985010203');
  const [applicantFatherName, setApplicantFatherName] = useState<string>(
    language === 'en' ? 'Late Abdul Jalil' : 'মরহুম আব্দুল জলিল'
  );
  const [ownershipSource, setOwnershipSource] = useState<string>('PURCHASE');
  const [deedNumber, setDeedNumber] = useState<string>('DEED-2026-4401');
  const [deedDate, setDeedDate] = useState<string>('2024-03-15');
  const [subRegistryOffice, setSubRegistryOffice] = useState<string>(
    language === 'en' ? 'Savar Sub-Registry Office' : 'সাভার সাব-রেজিস্ট্রি অফিস'
  );
  const [sellerName, setSellerName] = useState<string>(
    language === 'en' ? 'Md. Ekramul Haque' : 'মোঃ একরামুল হক'
  );
  const [district, setDistrict] = useState<string>(language === 'en' ? 'Dhaka' : 'ঢাকা');
  const [upazila, setUpazila] = useState<string>(language === 'en' ? 'Savar' : 'সাভার');
  const [mouza, setMouza] = useState<string>(language === 'en' ? 'Birulia' : 'বিরুলিয়া');
  const [jlNumber, setJlNumber] = useState<string>('42');
  const [surveyType, setSurveyType] = useState<string>('RS');
  const [khatianNumber, setKhatianNumber] = useState<string>('512');
  const [dagNumber, setDagNumber] = useState<string>('205');
  const [landType, setLandType] = useState<string>(language === 'en' ? 'Agricultural (Nal)' : 'নাল');
  const [proposedArea, setProposedArea] = useState<number>(12.0);
  const [boundaries, setBoundaries] = useState<string>(
    language === 'en'
      ? 'North: 12ft Road, South: Rahim Uddin, East: Plot 206, West: Govt Canal'
      : 'উত্তরে: ১২ ফুট রাস্তা, দক্ষিণে: রহিম উদ্দিনের জমি, পূর্বে: ২০৬ দাগ, পশ্চিমে: সরকারি খাল'
  );

  const handleAutoFillRealisticData = () => {
    if (language === 'bn') {
      setApplicantName('মোছাঃ ফারহানা ইসলাম');
      setApplicantPhone('01711-234567');
      setApplicantNid('SYNTH-NID-1985010203');
      setApplicantFatherName('মরহুম আব্দুল জলিল');
      setOwnershipSource('PURCHASE');
      setDeedNumber('DEED-2026-4401');
      setDeedDate('2024-03-15');
      setSubRegistryOffice('সাভার সাব-রেজিস্ট্রি অফিস');
      setSellerName('মোঃ একরামুল হক');
      setDistrict('ঢাকা');
      setUpazila('সাভার');
      setMouza('বিরুলিয়া');
      setJlNumber('৪২');
      setSurveyType('RS');
      setKhatianNumber('৫১২');
      setDagNumber('২০৫');
      setLandType('নাল');
      setProposedArea(12.0);
      setBoundaries('উত্তরে: ১২ ফুট রাস্তা, দক্ষিণে: রহিম উদ্দিনের জমি, পূর্বে: ২০৬ দাগ, পশ্চিমে: সরকারি খাল');
    } else {
      setApplicantName('Farhana Islam');
      setApplicantPhone('01711-234567');
      setApplicantNid('SYNTH-NID-1985010203');
      setApplicantFatherName('Late Abdul Jalil');
      setOwnershipSource('PURCHASE');
      setDeedNumber('DEED-2026-4401');
      setDeedDate('2024-03-15');
      setSubRegistryOffice('Savar Sub-Registry Office');
      setSellerName('Md. Ekramul Haque');
      setDistrict('Dhaka');
      setUpazila('Savar');
      setMouza('Birulia');
      setJlNumber('42');
      setSurveyType('RS');
      setKhatianNumber('512');
      setDagNumber('205');
      setLandType('Agricultural (Nal)');
      setProposedArea(12.0);
      setBoundaries('North: 12ft Road, South: Rahim Uddin, East: Plot 206, West: Govt Canal');
    }
  };

  // Sync form defaults with active language
  useEffect(() => {
    if (language === 'en') {
      if (applicantName === 'মোছাঃ ফারহানা ইসলাম') setApplicantName('Farhana Islam');
      if (mouza === 'বিরুলিয়া') setMouza('Birulia');
    } else {
      if (applicantName === 'Farhana Islam') setApplicantName('মোছাঃ ফারহানা ইসলাম');
      if (mouza === 'Birulia') setMouza('বিরুলিয়া');
    }
  }, [language]);

  // Role permissions normalization
  const isCitizen = currentRole === 'CITIZEN';
  const isLandOfficer = currentRole === 'LAND_OFFICER' || currentRole === 'TAHSILDAR';
  const isApprovingOfficer = currentRole === 'APPROVING_OFFICER' || currentRole === 'AC_LAND';
  const isAuditor = currentRole === 'AUDITOR';
  const isAdmin = currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  // Load live mutations from backend with seamless real-time synchronization
  const fetchMutations = useCallback((silent = false) => {
    if (!silent) setIsLoading(true);
    apiService
      .getMutations()
      .then((data) => {
        if (data && data.length > 0) {
          const sorted = [...data].sort((a, b) => {
            const timeA = new Date(
              a.updated_at ||
              (a.timeline && a.timeline.length > 0 ? a.timeline[a.timeline.length - 1].timestamp : '') ||
              a.submitted_at ||
              0
            ).getTime();
            const timeB = new Date(
              b.updated_at ||
              (b.timeline && b.timeline.length > 0 ? b.timeline[b.timeline.length - 1].timestamp : '') ||
              b.submitted_at ||
              0
            ).getTime();
            return timeB - timeA;
          });
          setApplications(sorted);
          setSelectedAppId((prev) => (!prev || !sorted.some((a) => a.application_id === prev) ? sorted[0].application_id : prev));
        }
        if (!silent) {
          setTimeout(() => setIsLoading(false), 200);
        }
      })
      .catch(() => {
        if (!silent) {
          setTimeout(() => setIsLoading(false), 200);
        }
      });
  }, []);

  useEffect(() => {
    fetchMutations(false);
    const unsubscribe = subscribeMutationUpdates(() => fetchMutations(true));
    const interval = setInterval(() => fetchMutations(true), 3000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [fetchMutations]);

  // Role-Based Application Scoping (Enterprise Security & Privacy)
  const roleScopedApps = applications.filter((app) => {
    // Hidden applications removed by Admin are strictly invisible to Citizen, Land Officer, AC Land & Auditor
    if (app.is_hidden && !isAdmin) {
      return false;
    }
    if (isCitizen) {
      // Citizen sees their own applications (matching NID, persona name, synthetic citizen NID, or citizen role)
      return (
        app.applicant_nid === currentPersona.nid ||
        app.applicant_name === currentPersona.name ||
        app.applicant_name?.toLowerCase().includes('ফারহানা') ||
        app.applicant_name?.toLowerCase().includes('farhana') ||
        app.applicant_nid === 'SYNTH-NID-1985010203' ||
        app.applicant_role === 'CITIZEN'
      );
    }
    if (isLandOfficer) {
      // Land Officer sees applications in SUBMITTED, IN_REVIEW, NEEDS_CORRECTION, and AWAITING_PAYMENT
      return app.status === 'SUBMITTED' || app.status === 'IN_REVIEW' || app.status === 'NEEDS_CORRECTION' || app.status === 'AWAITING_PAYMENT';
    }
    if (isApprovingOfficer) {
      // AC Land sees all cases in their judicial docket: active hearings, correction requests, awaiting fee payment, approved and rejected
      return (
        app.status === 'IN_REVIEW' ||
        app.status === 'NEEDS_CORRECTION' ||
        app.status === 'AWAITING_PAYMENT' ||
        app.status === 'APPROVED' ||
        app.status === 'REJECTED'
      );
    }
    // Auditor and Admin see all applications
    return true;
  });

  // Helper to extract the latest activity timestamp for ordering
  const getAppActivityTimestamp = (app: MutationApplication): number => {
    if (app.updated_at) return new Date(app.updated_at).getTime();
    if (app.timeline && app.timeline.length > 0) {
      const last = app.timeline[app.timeline.length - 1];
      if (last.timestamp) return new Date(last.timestamp).getTime();
    }
    if (app.submitted_at) return new Date(app.submitted_at).getTime();
    return 0;
  };

  // Determine if a mutation case is pending action or completed for the active role
  const isCasePendingForRole = (status: string, role: string): boolean => {
    if (status === 'APPROVED' || status === 'REJECTED') return false; // Completed/Settled!
    if (role === 'CITIZEN') {
      return status === 'AWAITING_PAYMENT' || status === 'NEEDS_CORRECTION' || status === 'SUBMITTED';
    }
    if (role === 'LAND_OFFICER' || role === 'TAHSILDAR') {
      return status === 'SUBMITTED' || status === 'IN_REVIEW' || status === 'NEEDS_CORRECTION';
    }
    if (role === 'APPROVING_OFFICER' || role === 'AC_LAND') {
      return status === 'IN_REVIEW' || status === 'AWAITING_PAYMENT' || status === 'NEEDS_CORRECTION';
    }
    return true; // For admin/auditor, non-settled are pending
  };

  // Stable ordering across all roles:
  // 1. Pending/actionable cases are always at the TOP
  // 2. Completed/settled cases (APPROVED / REJECTED) are listed below in historical order
  // 3. Within each tier, order stably by newest activity timestamp
  // * Note: Clicking a card selects it without re-sorting or jumping the list under the user's cursor!
  const sortedRoleScopedApps = [...roleScopedApps].sort((a, b) => {
    const isPendingA = isCasePendingForRole(a.status, currentRole);
    const isPendingB = isCasePendingForRole(b.status, currentRole);

    if (isPendingA && !isPendingB) return -1;
    if (!isPendingA && isPendingB) return 1;

    return getAppActivityTimestamp(b) - getAppActivityTimestamp(a);
  });

  // Automatically synchronize selected application when persona/role changes
  useEffect(() => {
    if (sortedRoleScopedApps.length > 0) {
      // If no valid selection in current role scope, pick the first pending case (or first item)
      if (!selectedAppId || !sortedRoleScopedApps.some((a) => a.application_id === selectedAppId)) {
        setSelectedAppId(sortedRoleScopedApps[0].application_id);
      }
    } else {
      setSelectedAppId('');
    }
  }, [currentRole, applications]);

  // Tracking Filter applied on top of sortedRoleScopedApps
  const filteredApps = searchTracking
    ? sortedRoleScopedApps.filter((a) =>
        a.tracking_number.toLowerCase().includes(searchTracking.toLowerCase()) ||
        a.applicant_name.toLowerCase().includes(searchTracking.toLowerCase()) ||
        a.deed_number.toLowerCase().includes(searchTracking.toLowerCase())
      )
    : sortedRoleScopedApps;

  const activeApp = filteredApps.find((a) => a.application_id === selectedAppId) || filteredApps[0] || null;

  // AC Land Bench Register Stats & Scoped Filter
  const benchStats = {
    total: sortedRoleScopedApps.length,
    approved: sortedRoleScopedApps.filter((a) => a.status === 'APPROVED').length,
    awaitingPayment: sortedRoleScopedApps.filter((a) => a.status === 'AWAITING_PAYMENT').length,
    correction: sortedRoleScopedApps.filter((a) => a.status === 'NEEDS_CORRECTION').length,
    rejected: sortedRoleScopedApps.filter((a) => a.status === 'REJECTED').length,
  };

  const benchFilteredApps = sortedRoleScopedApps.filter((a) => {
    const matchesFilter = benchFilter === 'ALL' || a.status === benchFilter;
    const q = benchSearch.trim().toLowerCase();
    const matchesSearch = !q ||
      a.tracking_number.toLowerCase().includes(q) ||
      a.applicant_name.toLowerCase().includes(q) ||
      (a.deed_number && a.deed_number.toLowerCase().includes(q)) ||
      (a.mouza && a.mouza.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  const BENCH_PAGE_SIZE = 5;
  const totalBenchPages = Math.max(1, Math.ceil(benchFilteredApps.length / BENCH_PAGE_SIZE));
  const paginatedBenchApps = benchFilteredApps.slice(
    (benchPage - 1) * BENCH_PAGE_SIZE,
    benchPage * BENCH_PAGE_SIZE
  );

  // Authentic Bangladesh e-Mutation 4-Stage Progressive Workflow
  const workflowStages = [
    {
      step: 1,
      id: 'SUBMITTED',
      labelBn: '১. আবেদন দাখিল',
      labelEn: '1. Submission',
      roleBn: 'নাগরিক',
      roleEn: 'Citizen'
    },
    {
      step: 2,
      id: 'FIELD_INQUIRY',
      labelBn: '২. সরেজমিন তদন্ত',
      labelEn: '2. Field Inquiry',
      roleBn: 'ভূমি কর্মকর্তা',
      roleEn: 'Land Officer'
    },
    {
      step: 3,
      id: 'BENCH_REVIEW',
      labelBn: '৩. শুনানি ও এজলাস',
      labelEn: '3. Review & Hearing',
      roleBn: 'এসি ল্যান্ড',
      roleEn: 'AC Land'
    },
    {
      step: 4,
      id: 'APPROVED',
      labelBn: '৪. ফি ও চূড়ান্ত DCR',
      labelEn: '4. Fee & Final DCR',
      roleBn: 'ডিসিআর ও খতিয়ান',
      roleEn: 'DCR & Khatian'
    }
  ];

  const getStepState = (stepNumber: number) => {
    if (!activeApp) return { isPassed: false, isCurrent: false, isCorrection: false, isPaymentPending: false };

    if (activeApp.status === 'APPROVED') {
      return { isPassed: true, isCurrent: stepNumber === 4, isCorrection: false, isPaymentPending: false };
    }

    if (activeApp.status === 'AWAITING_PAYMENT') {
      // Step 1, 2, 3 are completed. Step 4 (DCR Fee payment) is active!
      if (stepNumber < 4) return { isPassed: true, isCurrent: false, isCorrection: false, isPaymentPending: false };
      if (stepNumber === 4) return { isPassed: false, isCurrent: true, isCorrection: false, isPaymentPending: true };
      return { isPassed: false, isCurrent: false, isCorrection: false, isPaymentPending: false };
    }

    if (activeApp.status === 'IN_REVIEW') {
      // Step 1 and Step 2 are completed. Step 3 (Review & Hearing by AC Land) is active!
      if (stepNumber < 3) return { isPassed: true, isCurrent: false, isCorrection: false, isPaymentPending: false };
      if (stepNumber === 3) return { isPassed: false, isCurrent: true, isCorrection: false, isPaymentPending: false };
      return { isPassed: false, isCurrent: false, isCorrection: false, isPaymentPending: false };
    }

    if (activeApp.status === 'SUBMITTED') {
      // Step 1 (Filing) is completed. Step 2 (Field Inquiry by Land Officer) is active!
      if (stepNumber === 1) return { isPassed: true, isCurrent: false, isCorrection: false, isPaymentPending: false };
      if (stepNumber === 2) return { isPassed: false, isCurrent: true, isCorrection: false, isPaymentPending: false };
      return { isPassed: false, isCurrent: false, isCorrection: false, isPaymentPending: false };
    }

    if (activeApp.status === 'NEEDS_CORRECTION') {
      // Step 1 is done. Step 2/3 is halted awaiting citizen correction!
      if (stepNumber === 1) return { isPassed: true, isCurrent: false, isCorrection: false, isPaymentPending: false };
      if (stepNumber === 2) return { isPassed: false, isCurrent: true, isCorrection: true, isPaymentPending: false };
      return { isPassed: false, isCurrent: false, isCorrection: false, isPaymentPending: false };
    }

    return { isPassed: false, isCurrent: stepNumber === 1, isCorrection: false, isPaymentPending: false };
  };

  const getStageVariant = (status: MutationStage) => {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'AWAITING_PAYMENT':
        return 'warning';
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
      nextStatus === 'AWAITING_PAYMENT'
        ? (language === 'bn'
            ? 'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং নাগরিকের নিকট ফি পরিশোধ ও ডাউনলোডের অনুমতি প্রেরণ।'
            : 'AC Land reviewed inquiry report, approved mutation, and sent fee payment & download notice to citizen.')
        : nextStatus === 'APPROVED'
        ? (language === 'bn'
            ? 'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং জমাভাগ খতিয়ান অনুমোদিত।'
            : 'AC Land reviewed inquiry report, approved mutation, and authorized new Jamabhag Khatian.')
        : nextStatus === 'IN_REVIEW'
        ? (language === 'bn'
            ? 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।'
            : 'Union Land Officer conducted on-ground inquiry and submitted field report.')
        : nextStatus === 'NEEDS_CORRECTION'
        ? (language === 'bn'
            ? 'নথিতে তথ্যের গড়মিল পরিলক্ষিত হওয়ায় আবেদনকারীর নিকট সংশোধনের নির্দেশ।'
            : 'Discrepancy detected in submitted documents; correction requested from applicant.')
        : nextStatus === 'SUBMITTED'
        ? (language === 'bn'
            ? 'আবেদনকারী নাগরিক কর্তৃক চাহিত তথ্য ও সংশোধিত দলিল সফলভাবে পুনঃদাখিল সম্পন্ন।'
            : 'Applicant successfully resubmitted corrected information and requested documents.')
        : (language === 'bn'
            ? `অবস্থা পরিবর্তিত: ${nextStatus}`
            : `Status updated to ${nextStatus}`)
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
      nextStatus === 'AWAITING_PAYMENT'
        ? (language === 'bn'
            ? '✓ নামজারি মঞ্জুর করা হয়েছে এবং নাগরিকের নিকট ফি পরিশোধ ও ডাউনলোডের অনুমতি পাঠানো হয়েছে!'
            : '✓ Mutation approved! Notice sent to citizen to pay statutory fee and download DCR.')
        : language === 'bn'
        ? `আবেদনের স্ট্যাটাস সফলভাবে '${nextStatus}' করা হয়েছে!`
        : `Application status advanced to '${nextStatus}' successfully!`
    );
    setTimeout(() => setActionSuccessMsg(''), 4000);

    // Sync to backend API
    await apiService.advanceMutationStatus(activeApp.application_id, nextStatus, noteText);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
  };

  // Dedicated Complete Payment Handler (Citizen DCR Checkout or AC Land Offline Challan)
  const handleCompletePayment = async (selectedMethod: string, customTxn?: string) => {
    if (!activeApp) return;
    setIsProcessingPayment(true);

    const generatedTxn = customTxn || `TXN-EKPAY-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentTimestamp = new Date().toISOString();
    const methodNameMap: Record<string, { bn: string; en: string }> = {
      bkash: { bn: 'বিকাশ (bKash)', en: 'bKash' },
      nagad: { bn: 'নগদ (Nagad)', en: 'Nagad' },
      echallan: { bn: 'সোনালী ব্যাংক ই-চালান', en: 'Sonali Bank e-Challan' },
      card: { bn: 'Ekpay ভিসা/মাস্টারকার্ড', en: 'Ekpay Card' }
    };

    const methodLabel = methodNameMap[selectedMethod]?.[language === 'bn' ? 'bn' : 'en'] || 'Online e-Challan';

    const noteText = (isApprovingOfficer || isLandOfficer || isAdmin) && selectedMethod === 'echallan'
      ? (language === 'bn'
          ? `সহকারী কমিশনার (ভূমি) কর্তৃক অফলাইন ট্রেজারি চালানে ১,১৫০/- টাকা জমা নিশ্চিতপূর্বক চূড়ান্ত অনুমোদন ও DCR ছাড়পত্র প্রদান। চালান নম্বর: ${generatedTxn}`
          : `AC Land verified offline treasury challan deposit of BDT 1,150, granted final approval, and released DCR certificate. Challan No: ${generatedTxn}`)
      : (language === 'bn'
          ? `আবেদনকারী নাগরিক কর্তৃক ${methodLabel}-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: ${generatedTxn}`
          : `Applicant successfully paid BDT 1,150 government DCR fee via ${methodLabel}. Transaction ID: ${generatedTxn}`);

    const paymentData = {
      payment_status: 'PAID',
      payment_amount: 1150,
      payment_method: methodLabel,
      payment_txn_id: generatedTxn,
      payment_date: paymentTimestamp
    };

    // Realistic civic processing animation delay
    await new Promise((r) => setTimeout(r, 900));

    // Optimistic local state update
    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          status: 'APPROVED' as MutationStage,
          ...paymentData,
          timeline: [
            ...app.timeline,
            {
              stage: 'APPROVED' as MutationStage,
              timestamp: paymentTimestamp,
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
    setIsProcessingPayment(false);
    setShowPaymentModal(false);
    setActionSuccessMsg(
      (isApprovingOfficer || isLandOfficer || isAdmin) && selectedMethod === 'echallan'
        ? (language === 'bn'
            ? `✓ অফলাইন ট্রেজারি চালান নিশ্চিত করে চূড়ান্ত অনুমোদন সম্পন্ন! সবার নিকট DCR ও খতিয়ান ডাউনলোড প্রস্তুত।`
            : `✓ Offline treasury challan confirmed & final approval granted! DCR & Khatian ready for download by all.`)
        : (language === 'bn'
            ? `✓ ১,১৫০/- টাকা সরকারি ফি সফলভাবে পরিশোধিত হয়েছে! ডিজিটাল DCR সনদ প্রস্তুত।`
            : `✓ Government fee of BDT 1,150 successfully paid! Digital DCR Certificate unlocked.`)
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);

    // Sync to backend API
    await apiService.advanceMutationStatus(
      activeApp.application_id,
      'APPROVED',
      noteText,
      paymentData
    );
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
  };

  // Dedicated Validation & Confirmation Handler
  const handleValidateAndPay = () => {
    setPaymentError('');

    if (paymentMethod === 'bkash') {
      const cleanPhone = paymentPhone.replace(/[\s-]/g, '');
      if (!cleanPhone) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে বিকাশ একাউন্ট নম্বর লিখুন (যেমন: 01700-000001)'
            : 'Please enter your bKash wallet number (e.g. 01700-000001)'
        );
        return;
      }
      if (cleanPhone.length < 11) {
        setPaymentError(
          language === 'bn'
            ? 'সঠিক ১১ সংখ্যার বিকাশ মোবাইল নম্বর লিখুন'
            : 'Please enter a valid 11-digit mobile number'
        );
        return;
      }
      if (!paymentOtp.trim() || paymentOtp.trim().length < 4) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে ৪ সংখ্যার ওটিপি (OTP) লিখুন'
            : 'Please enter the 4-digit verification OTP'
        );
        return;
      }
      if (!paymentPin.trim() || paymentPin.trim().length < 4) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে বিকাশ পিন নম্বর লিখুন'
            : 'Please enter your secret bKash PIN'
        );
        return;
      }
    } else if (paymentMethod === 'nagad') {
      const cleanPhone = paymentPhone.replace(/[\s-]/g, '');
      if (!cleanPhone) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে নগদ একাউন্ট নম্বর লিখুন (যেমন: 01700-000001)'
            : 'Please enter your Nagad wallet number (e.g. 01700-000001)'
        );
        return;
      }
      if (cleanPhone.length < 11) {
        setPaymentError(
          language === 'bn'
            ? 'সঠিক ১১ সংখ্যার নগদ মোবাইল নম্বর লিখুন'
            : 'Please enter a valid 11-digit mobile number'
        );
        return;
      }
      if (!paymentOtp.trim() || paymentOtp.trim().length < 4) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে ৪ সংখ্যার যাচাইকরণ ওটিপি লিখুন'
            : 'Please enter the 4-digit verification OTP'
        );
        return;
      }
      if (!paymentPin.trim() || paymentPin.trim().length < 4) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে নগদ পিন নম্বর লিখুন'
            : 'Please enter your secret Nagad PIN'
        );
        return;
      }
    } else if (paymentMethod === 'echallan') {
      if (!paymentChallanNo.trim()) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে সোনালী ব্যাংক ই-চালান নম্বর লিখুন (যেমন: ECH-2026-894120)'
            : 'Please enter Sonali Bank e-Challan number (e.g. ECH-2026-894120)'
        );
        return;
      }
    } else if (paymentMethod === 'card') {
      const cleanCard = paymentCardNumber.replace(/\D/g, '');
      if (!cleanCard || cleanCard.length < 12) {
        setPaymentError(
          language === 'bn'
            ? 'অনুগ্রহ করে সঠিক ১৬ সংখ্যার কার্ড নম্বর লিখুন'
            : 'Please enter a valid 16-digit card number'
        );
        return;
      }
      if (!paymentCardExpiry.trim() || !paymentCardExpiry.includes('/')) {
        setPaymentError(
          language === 'bn'
            ? 'কার্ডের মেয়াদ (MM/YY) সঠিকভাবে লিখুন'
            : 'Please enter valid card expiry (MM/YY)'
        );
        return;
      }
      if (!paymentCardCvv.trim() || paymentCardCvv.trim().length < 3) {
        setPaymentError(
          language === 'bn'
            ? 'কার্ডের ৩ সংখ্যার CVV কোড লিখুন'
            : 'Please enter 3-digit card CVV'
        );
        return;
      }
    }

    // All mandatory fields verified! Proceed to payment
    handleCompletePayment(paymentMethod);
  };

  // Instant Test Pay helper (prefills realistic demo data before payment)
  const handleInstantTestPay = () => {
    setPaymentError('');
    if (paymentMethod === 'bkash') {
      setPaymentPhone('01700-000001');
      setPaymentOtp('1234');
      setPaymentPin('9988');
    } else if (paymentMethod === 'nagad') {
      setPaymentPhone('01700-000001');
      setPaymentOtp('4321');
      setPaymentPin('8899');
    } else if (paymentMethod === 'echallan') {
      setPaymentChallanNo('ECH-2026-894120');
    } else if (paymentMethod === 'card') {
      setPaymentCardNumber('9876 5432 1098 4210');
      setPaymentCardExpiry('12/28');
      setPaymentCardCvv('789');
    }
    handleCompletePayment(paymentMethod, `TXN-INSTANT-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  // Open correction modal prefilled with current application data
  const handleOpenCorrectionModal = () => {
    if (!activeApp) return;
    setEditApplicantName(activeApp.applicant_name || '');
    setEditDeedNumber(activeApp.deed_number || '');
    setEditProposedArea(activeApp.proposed_area || 12);
    setEditDagNumber(activeApp.dag_number || '');
    setEditKhatianNumber(activeApp.target_khatian_number || '');
    setEditExplanation('');
    setShowCorrectionModal(true);
  };

  // Save corrections and resubmit application to Land Officer
  const handleResubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApp) return;
    setIsResubmittingCorrection(true);

    const noteText = editExplanation.trim()
      ? (language === 'bn'
          ? `নাগরিক কর্তৃক সংশোধন ও পুনঃদাখিল: ${editExplanation.trim()}`
          : `Citizen corrected & resubmitted: ${editExplanation.trim()}`)
      : (language === 'bn'
          ? 'আবেদনকারী নাগরিক কর্তৃক চাহিত তথ্য ও সংশোধিত দলিল সফলভাবে পুনঃদাখিল সম্পন্ন।'
          : 'Applicant successfully resubmitted corrected information and requested documents.');

    const updatedFields = {
      applicant_name: editApplicantName.trim() || activeApp.applicant_name,
      deed_number: editDeedNumber.trim() || activeApp.deed_number,
      proposed_area: Number(editProposedArea) || activeApp.proposed_area,
      dag_number: editDagNumber.trim() || activeApp.dag_number,
      target_khatian_number: editKhatianNumber.trim() || activeApp.target_khatian_number,
    };

    // Optimistic local update
    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          ...updatedFields,
          status: 'SUBMITTED' as MutationStage,
          timeline: [
            ...app.timeline,
            {
              stage: 'SUBMITTED' as MutationStage,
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
    setShowCorrectionModal(false);
    setIsResubmittingCorrection(false);

    setActionSuccessMsg(
      language === 'bn'
        ? 'আবেদনটি সফলভাবে সংশোধনপূর্বক পুনঃদাখিল করা হয়েছে!'
        : 'Application corrected and resubmitted to Land Officer successfully!'
    );
    setTimeout(() => setActionSuccessMsg(''), 4000);

    // Call backend API with updated fields
    try {
      await apiService.advanceMutationStatus(
        activeApp.application_id,
        'SUBMITTED',
        noteText,
        updatedFields
      );
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
    } catch (err) {
      console.error('Error persisting correction to backend:', err);
    }
  };

  // Create new mutation application with smooth feedback
  const handleCreateNewApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingApp(true);

    const newId = `MUT-2026-00${Math.floor(100 + Math.random() * 900)}`;
    const newTracking = `TT-MUT-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newApp: MutationApplication = {
      application_id: newId,
      tracking_number: newTracking,
      applicant_name: applicantName,
      applicant_nid: applicantNid || currentPersona.nid || 'SYNTH-NID-1985010203',
      applicant_phone: applicantPhone || '01711-234567',
      applicant_father_name: applicantFatherName,
      applicant_role: 'CITIZEN',
      ownership_source: ownershipSource,
      deed_number: deedNumber,
      deed_date: deedDate,
      sub_registry_office: subRegistryOffice,
      seller_name: sellerName,
      target_khatian_number: khatianNumber,
      mouza: mouza,
      dag_number: dagNumber,
      jl_number: jlNumber,
      district: district,
      upazila: upazila,
      survey_type: surveyType,
      land_type: landType,
      proposed_area: proposedArea,
      boundaries: boundaries,
      attached_docs: [
        'DEED_SCAN_2026_4401.pdf',
        'DAKHILA_1431_CLEARANCE.pdf',
        'PORCHA_RS_512.pdf'
      ],
      unit: 'decimal',
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
      timeline: [
        {
          stage: 'SUBMITTED',
          timestamp: new Date().toISOString(),
          actor_role: 'CITIZEN',
          note:
            language === 'bn'
              ? `নাগরিক পোর্টাল থেকে ${ownershipSource === 'PURCHASE' ? 'সাব-কবলা দলিল' : 'ওয়ারিশ'} মূলে নতুন নামজারি আবেদন দাখিল করা হয়েছে।`
              : `Fresh e-Mutation application submitted online via Citizen Portal under ${ownershipSource} basis.`
        }
      ],
      reviewer_comments:
        language === 'bn'
          ? 'আবেদন দাখিল সম্পন্ন। প্রাথমিক স্ক্রিনিং ও সহকারী কর্মকর্তা (ভূমি) বরাবরে তদন্তের জন্য প্রেরিত।'
          : 'Application submitted successfully. Forwarded to Land Officer for field inquiry.'
    };

    // Smooth civic loader delay for realistic feedback
    await new Promise((r) => setTimeout(r, 700));

    // Optimistic local state update
    setApplications((prev) => [newApp, ...prev.filter((a) => a.application_id !== newId)]);
    setSelectedAppId(newId);
    setIsSubmittingApp(false);
    setShowNewModal(false);

    setActionSuccessMsg(
      language === 'bn'
        ? `✓ আবেদন ${newTracking} সফলভাবে দাখিল করা হয়েছে এবং ট্র্যাকিং সক্রিয় রয়েছে!`
        : `✓ Application ${newTracking} submitted successfully and tracking is now active!`
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);

    // Sync to backend API
    try {
      const created = await apiService.submitMutation(newApp);
      if (created) {
        setApplications((prev) => [
          created,
          ...prev.filter((a) => a.application_id !== newId && a.application_id !== created.application_id)
        ]);
        setSelectedAppId(created.application_id);
      }
    } catch (err) {
      console.error('Error submitting mutation to backend:', err);
    }
  };

  // Cancel / Withdraw Application (removes from active docket and all officer queues)
  const handleCancelApplication = async () => {
    if (!activeApp) return;
    const targetId = activeApp.application_id;
    const targetTracking = activeApp.tracking_number;

    setIsCancellingApp(true);
    await apiService.cancelMutation(targetId);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));

    const remaining = applications.filter((a) => a.application_id !== targetId);
    setApplications(remaining);
    setSelectedAppId(remaining[0]?.application_id || '');
    setIsCancellingApp(false);
    setShowCancelModal(false);

    setActionSuccessMsg(
      language === 'bn'
        ? `আবেদন ${targetTracking} সফলভাবে প্রত্যাহার করা হয়েছে এবং সকল কর্মকর্তার ডেক্স থেকে মুছে ফেলা হয়েছে।`
        : `Application ${targetTracking} was successfully withdrawn and removed from all officer queues.`
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);
  };

  // System Admin Master Force Handlers
  const handleAdminForceApprove = async () => {
    if (!activeApp) return;
    const note = language === 'bn'
      ? 'সিস্টেম অ্যাডমিনিস্ট্রেটর কর্তৃক জরুরি প্রশাসনিক আদেশে সরাসরি নামজারি মঞ্জুর এবং ১,১৫০/- টাকা DCR ছাড়পত্র অনুমোদিত।'
      : 'System Administrator issued executive order granting final mutation approval and releasing DCR certificate.';

    const paymentData = {
      payment_status: 'PAID',
      payment_amount: 1150,
      payment_method: 'সরকারি কোষাগার (Admin Override)',
      payment_txn_id: `TXN-ADMIN-${Math.floor(100000 + Math.random() * 900000)}`,
      payment_date: new Date().toISOString()
    };

    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          status: 'APPROVED' as MutationStage,
          ...paymentData,
          timeline: [
            ...app.timeline,
            {
              stage: 'APPROVED' as MutationStage,
              timestamp: new Date().toISOString(),
              actor_role: 'SYSTEM_ADMIN' as UserRole,
              note
            }
          ],
          reviewer_comments: note
        };
      }
      return app;
    });

    setApplications(updated);
    setActionSuccessMsg(
      language === 'bn'
        ? `✓ [ADMIN OVERRIDE] আবেদন ${activeApp.tracking_number} সরাসরি অনুমোদন করা হয়েছে এবং নতুন খতিয়ান ও DCR সৃষ্টি হয়েছে!`
        : `✓ [ADMIN OVERRIDE] Application ${activeApp.tracking_number} was force-approved and DCR certificate released!`
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);

    await apiService.advanceMutationStatus(activeApp.application_id, 'APPROVED', note, paymentData);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
  };

  const handleAdminForceReject = async () => {
    if (!activeApp) return;
    const note = language === 'bn'
      ? 'সিস্টেম অ্যাডমিনিস্ট্রেটর কর্তৃক বিশেষ অডিট ও প্রশাসনিক তদন্তে ত্রুটির কারণে আবেদনটি নামঞ্জুর ও বাতিল করা হলো।'
      : 'System Administrator dismissed the application due to audit finding or administrative order.';

    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          status: 'REJECTED' as MutationStage,
          timeline: [
            ...app.timeline,
            {
              stage: 'REJECTED' as MutationStage,
              timestamp: new Date().toISOString(),
              actor_role: 'SYSTEM_ADMIN' as UserRole,
              note
            }
          ],
          reviewer_comments: note
        };
      }
      return app;
    });

    setApplications(updated);
    setActionSuccessMsg(
      language === 'bn'
        ? `⚠️ [ADMIN OVERRIDE] আবেদন ${activeApp.tracking_number} সরাসরি নামঞ্জুর করা হয়েছে!`
        : `⚠️ [ADMIN OVERRIDE] Application ${activeApp.tracking_number} was force-dismissed!`
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);

    await apiService.advanceMutationStatus(activeApp.application_id, 'REJECTED', note);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
  };

  const handleAdminReopenCase = async () => {
    if (!activeApp) return;
    const note = language === 'bn'
      ? 'সিস্টেম অ্যাডমিনিস্ট্রেটর কর্তৃক আবেদনটি পুনরায় তদন্ত ও বিচারিক শুনানির জন্য এজলাসে উন্মুক্ত করা হলো।'
      : 'System Administrator reopened the case and reassigned to active inquiry docket.';

    const updated = applications.map((app) => {
      if (app.application_id === activeApp.application_id) {
        return {
          ...app,
          status: 'IN_REVIEW' as MutationStage,
          timeline: [
            ...app.timeline,
            {
              stage: 'IN_REVIEW' as MutationStage,
              timestamp: new Date().toISOString(),
              actor_role: 'SYSTEM_ADMIN' as UserRole,
              note
            }
          ],
          reviewer_comments: note
        };
      }
      return app;
    });

    setApplications(updated);
    setActionSuccessMsg(
      language === 'bn'
        ? `✓ [ADMIN OVERRIDE] আবেদন ${activeApp.tracking_number} পুনর্বিবেচনার জন্য তদন্ত ও শুনানিতে ফেরত নেওয়া হয়েছে!`
        : `✓ [ADMIN OVERRIDE] Application ${activeApp.tracking_number} was reopened for inquiry!`
    );
    setTimeout(() => setActionSuccessMsg(''), 5000);

    await apiService.advanceMutationStatus(activeApp.application_id, 'IN_REVIEW', note);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('terratrust_mutation_updated'));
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

        {/* Citizen Service Status Badge */}
        {isCitizen && (
          <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gov-primary-light text-gov-primary text-xs font-bold border border-gov-primary/20 shrink-0">
            <span>{language === 'bn' ? 'অনলাইন আবেদন উইন্ডো সক্রিয়' : 'Digital Application Window Active'}</span>
          </div>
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

      {/* AC Land Executive Workflow Tabs */}
      {isApprovingOfficer && (
        <div className="flex items-center gap-2 border-b border-gov-border/80 pb-2">
          <button
            type="button"
            onClick={() => setAcLandActiveTab('hearing')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              acLandActiveTab === 'hearing'
                ? 'bg-gov-primary text-white shadow-xs'
                : 'bg-gov-surface hover:bg-gray-100 text-gov-muted border border-gov-border'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>{language === 'bn' ? 'বিচারিক কার্যক্রম ও শুনানি' : 'Bench Adjudication & Hearing'}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
              acLandActiveTab === 'hearing' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
            }`}>
              {filteredApps.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAcLandActiveTab('register');
              setBenchPage(1);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              acLandActiveTab === 'register'
                ? 'bg-gov-primary text-white shadow-xs'
                : 'bg-gov-surface hover:bg-gray-100 text-gov-muted border border-gov-border'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{language === 'bn' ? 'এজলাস নিষ্পত্তি রেজিস্টার ও আর্কাইভ' : 'Bench Orders & Disposition Register'}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
              acLandActiveTab === 'register' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {benchStats.total}
            </span>
          </button>
        </div>
      )}

      {(!isApprovingOfficer || acLandActiveTab === 'hearing') && (
        <>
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
              {isLandOfficer && (language === 'bn' ? 'তদন্ত ও প্রতিবেদন তালিকা' : 'Inquiries & Reports')}
              {isApprovingOfficer && (language === 'bn' ? 'শুনানি ও আদেশ অপেক্ষমান' : 'Judicial Docket')}
              {isAuditor && (language === 'bn' ? 'সকল আবেদন নিরীক্ষা (অডিট)' : 'Audit Docket')}
              {isAdmin && (language === 'bn' ? 'সকল আবেদন (অ্যাডমিন)' : 'All Applications')}
            </span>
            <span className="text-[11px] font-normal text-gov-muted">
              {language === 'bn' ? 'ক্লিক করে নির্বাচন করুন' : 'Click to select'}
            </span>
          </h2>

          {filteredApps.length === 0 ? (
            <div className="p-6 text-center bg-white border border-[#CFE0D5] rounded-xl space-y-2 shadow-xs">
              <div className="w-10 h-10 rounded-full bg-[#E5F3EB] text-[#0B4D2C] flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#1C2E24]">
                {isCitizen
                  ? (language === 'bn' ? 'আপনার কোনো নামজারি আবেদন নেই।' : 'No applications found.')
                  : (language === 'bn' ? 'এই মুহূর্তে কোনো অমীমাংসিত ফাইল নেই।' : 'No pending cases in this stage.')}
              </p>
              {isCitizen && (
                <p className="text-[11px] text-[#526659]">
                  {language === 'bn' ? 'নতুন আবেদন জমা দিতে উপরের বাটনে ক্লিক করুন।' : 'Use the top button to submit an application.'}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredApps.map((app, index) => {
                const isSelected = activeApp?.application_id === app.application_id;
                return (
                  <div
                    key={`${app.application_id}-${app.tracking_number}-${index}`}
                    onClick={() => setSelectedAppId(app.application_id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/50 shadow-xs'
                        : 'border-gov-border bg-gov-surface hover:bg-gov-bg'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-gov-primary">
                          {app.tracking_number}
                        </span>
                        {isCasePendingForRole(app.status, currentRole) && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                            {language === 'bn' ? 'অমীমাংসিত' : 'Pending'}
                          </span>
                        )}
                      </div>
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
                );
              })}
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
                      ? 'আপনার কোনো নামজারি আবেদন বর্তমানে বিবেচনাধীন নেই। নতুন আবেদন করতে উপরের "নতুন নামজারি আবেদন দাখিল করুন" বাটনে ক্লিক করুন।'
                      : 'You do not have any active mutation applications. Click "Submit New Mutation" above to file a fresh application.')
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

              {/* 3-Step Lifecycle Overview for Citizen */}
              {isCitizen && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto pt-2 text-left">
                  <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#CFE0D5]">
                    <div className="text-[10px] font-bold text-[#0B4D2C] uppercase tracking-wider">
                      {language === 'bn' ? 'ধাপ ১ • নাগরিক' : 'Stage 1 • Citizen'}
                    </div>
                    <div className="text-xs font-bold text-[#1C2E24] mt-1">
                      {language === 'bn' ? 'আবেদন দাখিল' : 'Application Filing'}
                    </div>
                    <p className="text-[11px] text-[#526659] mt-0.5">
                      {language === 'bn' ? 'দলিল ও খতিয়ান তথ্য এন্ট্রি' : 'Submit deed & khatian'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#CFE0D5]">
                    <div className="text-[10px] font-bold text-[#0B4D2C] uppercase tracking-wider">
                      {language === 'bn' ? 'ধাপ ২ • কর্মকর্তা' : 'Stage 2 • Officer'}
                    </div>
                    <div className="text-xs font-bold text-[#1C2E24] mt-1">
                      {language === 'bn' ? 'সরেজমিন তদন্ত' : 'Field Inquiry'}
                    </div>
                    <p className="text-[11px] text-[#526659] mt-0.5">
                      {language === 'bn' ? 'ভূমি কর্মকর্তা কর্তৃক দখল যাচাই' : 'Land Officer verification'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#CFE0D5]">
                    <div className="text-[10px] font-bold text-[#0B4D2C] uppercase tracking-wider">
                      {language === 'bn' ? 'ধাপ ৩ • আদালত' : 'Stage 3 • Court'}
                    </div>
                    <div className="text-xs font-bold text-[#1C2E24] mt-1">
                      {language === 'bn' ? 'চূড়ান্ত অনুমোদন ও DCR' : 'Approval & DCR'}
                    </div>
                    <p className="text-[11px] text-[#526659] mt-0.5">
                      {language === 'bn' ? 'এসি ল্যান্ডের বিচারিক সিল' : 'Magistrate order seal'}
                    </p>
                  </div>
                </div>
              )}

              {/* AC Land Bench History in Empty State */}
              {isApprovingOfficer && applications.length > 0 && (
                <div className="pt-4 text-left max-w-2xl mx-auto space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-gov-primary" />
                      <span>{language === 'bn' ? 'এসি ল্যান্ড বিচারিক এজলাস নিষ্পত্তির রেজিস্টার' : 'AC Land Bench Orders Register'}</span>
                    </span>
                    <span className="text-[11px] text-gov-muted">
                      {language === 'bn' ? 'কে কোন আদেশ পেলেন তার তালিকা' : 'Disposition & Case Order Log'}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {applications.slice(0, 5).map((item) => (
                      <div
                        key={item.application_id}
                        className="p-3 bg-white rounded-xl border border-gov-border shadow-2xs hover:bg-emerald-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-gov-text">
                              {getLocalizedApplicantName(item.applicant_name, language)}
                            </span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                              NID: {item.applicant_nid?.replace('SYNTH-NID-', '') || item.applicant_nid}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-gov-muted flex-wrap">
                            <span className="font-mono font-bold text-gov-primary bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {item.tracking_number}
                            </span>
                            <span>•</span>
                            <span>দলিল: {item.deed_number}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <Badge variant={getStageVariant(item.status)} size="sm">
                            {item.status === 'APPROVED'
                              ? (language === 'bn' ? 'অনুমোদিত' : 'APPROVED')
                              : item.status === 'AWAITING_PAYMENT'
                              ? (language === 'bn' ? 'ফি বকেয়া' : 'AWAITING PAYMENT')
                              : item.status === 'NEEDS_CORRECTION'
                              ? (language === 'bn' ? 'সংশোধন তলব' : 'CORRECTION')
                              : item.status === 'REJECTED'
                              ? (language === 'bn' ? 'নামঞ্জুর' : 'REJECTED')
                              : (language === 'bn' ? 'শুনানি অপেক্ষমাণ' : 'IN HEARING')}
                          </Badge>
                          <button
                            type="button"
                            onClick={() => setSelectedAppId(item.application_id)}
                            className="px-3 py-1 text-xs font-bold rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 shadow-2xs transition-colors cursor-pointer"
                          >
                            {language === 'bn' ? 'ফাইল দেখুন' : 'View File'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
          <Card
            title={`${language === 'bn' ? 'নামজারি কেস ট্র্যাকিং:' : 'Mutation Case:'} ${activeApp?.tracking_number || ''}`}
            subtitle={language === 'bn' ? '৬-ধাপের স্বয়ংক্রিয় স্টেট মেশিন ও টাইমলাইন' : 'State machine progression & auditable timeline'}
            action={
              activeApp?.status === 'APPROVED' ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowCertificateModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gov-primary text-white text-xs font-bold rounded-lg hover:bg-gov-primary-hover shadow-xs transition-colors cursor-pointer"
                    title={language === 'bn' ? 'DCR ও খতিয়ান সনদ ডাউনলোড/প্রিন্ট' : 'Download / Print DCR (PDF)'}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'DCR সনদ' : 'DCR PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOrderSheetModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-emerald-950 border border-emerald-300 text-xs font-bold rounded-lg hover:bg-emerald-50 shadow-2xs transition-colors cursor-pointer"
                    title={language === 'bn' ? 'সহকারী কমিশনার (ভূমি)-এর বিচারিক আদেশনামা' : 'Judicial Order Sheet by AC Land'}
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'bn' ? 'আদেশনামা' : 'Order Sheet'}</span>
                  </button>
                </div>
              ) : activeApp?.status === 'AWAITING_PAYMENT' ? (
                isCitizen ? (
                  <button
                    type="button"
                    onClick={() => openPaymentModal()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-700 to-gov-primary hover:from-emerald-800 hover:to-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-all border border-[#D4AF37]/60 animate-pulse cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{language === 'bn' ? '💳 ১,১৫০ ৳ ফি পরিশোধ' : '💳 Pay BDT 1,150 Fee'}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-900 border border-amber-300 text-xs font-bold rounded-lg">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    <span>{language === 'bn' ? 'ফি তলবকৃত (১,১৫০ ৳)' : 'Awaiting Citizen Fee (BDT 1,150)'}</span>
                  </span>
                )
              ) : null
            }
          >
            {/* Visual Stepper */}
            <div className="py-4 border-b border-gov-border">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2 text-center">
                {workflowStages.map((st) => {
                  const { isPassed, isCurrent, isCorrection, isPaymentPending } = getStepState(st.step);

                  return (
                    <div key={st.id} className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                          isCorrection
                            ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300 animate-pulse'
                            : isPaymentPending
                            ? 'bg-[#0B4D2C] text-[#D4AF37] border-[#D4AF37] ring-2 ring-[#D4AF37]/60 shadow-xs animate-pulse'
                            : isCurrent
                            ? 'bg-gov-primary text-white border-gov-primary ring-2 ring-gov-primary-light shadow-xs'
                            : isPassed
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                            : 'bg-gov-bg text-gov-muted border-gov-border'
                        }`}
                      >
                        {isPassed && !isCurrent ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        ) : isCorrection ? (
                          <AlertCircle className="w-4 h-4 text-white" />
                        ) : isPaymentPending ? (
                          <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                        ) : (
                          st.step
                        )}
                      </div>
                      <span className="text-[11px] font-bold mt-2 text-gov-text">
                        {language === 'bn' ? st.labelBn : st.labelEn}
                      </span>
                      <span className="text-[10px] text-gov-muted">
                        {isCorrection
                          ? (language === 'bn' ? '⚠️ সংশোধন তলব' : '⚠️ Action Needed')
                          : isPaymentPending
                          ? (language === 'bn' ? '💳 ফি তলব (১,১৫০ ৳)' : '💳 Fee Due: BDT 1,150')
                          : (language === 'bn' ? st.roleBn : st.roleEn)}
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

            {/* Citizen Submitted Dossier & Verification Docket (Visible across all roles: Land Officer, AC Land, Auditor, Admin, Citizen) */}
            <div className="mt-5 border border-[#CFE0D5] rounded-xl overflow-hidden bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setIsCitizenDossierOpen(!isCitizenDossierOpen)}
                className="w-full px-4 py-3 flex items-center justify-between bg-gradient-to-r from-[#F4FAF6] to-white hover:bg-[#E5F3EB]/40 transition-colors cursor-pointer text-left border-b border-[#CFE0D5]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center shrink-0">
                    <FileCheck className="w-4 h-4 text-[#0F5433]" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-gray-900 block">
                      {language === 'bn' ? 'নাগরিক কর্তৃক দাখিলকৃত পূর্ণাঙ্গ তথ্য ও জমির তফসিল' : 'Citizen Submitted Application Dossier & Land Schedule'}
                    </span>
                    <span className="text-[10px] text-[#526659]">
                      {language === 'bn' ? 'ভূমি কর্মকর্তা ও এসি ল্যান্ড কর্তৃক সরেজমিন ও রেকর্ডীয় যাচাইকরণ ডকেট' : 'Official verification docket for Land Officer inquiry & AC Land hearing'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-[#E5F3EB] text-[#0F5433] font-bold border border-[#CFE0D5]">
                    {language === 'bn' ? 'যাচাইযোগ্য নথি' : 'Verifiable Records'}
                  </span>
                  {isCitizenDossierOpen ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </div>
              </button>

              {isCitizenDossierOpen && (
                <div className="p-4 space-y-4 text-xs bg-[#FAFDFB]">
                  {/* Grid 1: Applicant Profile & Title Source (Balanced 5-Column Grid) */}
                  <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] space-y-2.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#E5F0E8]">
                      <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-[11px]">
                        <User className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? '১. আবেদনকারীর পরিচিতি ও মালিকানা অর্জনের সূত্র' : '1. Applicant Identity & Acquisition Source'}</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#0F5433] bg-[#E5F3EB] px-2 py-0.5 rounded-md border border-[#CFE0D5]">
                        {activeApp.ownership_source === 'PURCHASE'
                          ? (language === 'bn' ? 'ক্রয় (সাফ-কবলা)' : 'Purchase (Saf-Kabala)')
                          : activeApp.ownership_source === 'INHERITANCE'
                          ? (language === 'bn' ? 'ওয়ারিশ' : 'Inheritance')
                          : activeApp.ownership_source === 'GIFT_HEBA'
                          ? (language === 'bn' ? 'হেবা / দান' : 'Gift / Heba')
                          : activeApp.ownership_source === 'DECREE'
                          ? (language === 'bn' ? 'আদালতের ডিক্রি' : 'Court Decree')
                          : (language === 'bn' ? 'ক্রয় (সাফ-কবলা)' : 'Purchase (Saf-Kabala)')}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'আবেদনকারীর পূর্ণ নাম' : 'Applicant Full Name'}</span>
                        <span className="font-bold text-gray-900">{getLocalizedApplicantName(activeApp.applicant_name, language)}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'পিতা / স্বামীর নাম' : 'Father / Husband Name'}</span>
                        <span className="font-semibold text-gray-800">{activeApp.applicant_father_name || (language === 'bn' ? 'মরহুম আব্দুল জলিল' : 'Late Abdul Jalil')}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'জাতীয় পরিচয়পত্র (NID)' : 'National ID (NID)'}</span>
                        <span className="font-mono font-bold text-gray-800">{activeApp.applicant_nid}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}</span>
                        <span className="font-mono font-bold text-gray-800">{activeApp.applicant_phone || '01711-234567'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Grid 2: Registered Deed & Seller Information */}
                  <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] space-y-2">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#E5F0E8]">
                      <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-[11px]">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? '২. রেজিস্ট্রিকৃত দলিলের বিবরণ ও দাতা' : '2. Registered Deed & Seller Details'}</span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {language === 'bn' ? 'সাব-রেজিস্ট্রি সিলমোহরকৃত' : 'Sub-Registry Verified'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'মূল রেজিস্ট্রিকৃত দলিল নম্বর' : 'Registered Deed #'}</span>
                        <span className="font-mono font-bold text-[#0F5433]">{activeApp.deed_number}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'রেজিস্ট্রেশনের তারিখ' : 'Registration Date'}</span>
                        <span className="font-mono text-gray-800">{activeApp.deed_date || '2024-03-15'}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'সাব-রেজিস্ট্রি অফিস' : 'Sub-Registry Office'}</span>
                        <span className="font-semibold text-gray-800">{activeApp.sub_registry_office || (language === 'bn' ? 'সাভার সাব-রেজিস্ট্রি অফিস, ঢাকা' : 'Savar Sub-Registry Office')}</span>
                      </div>
                      <div>
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'দাতা / সাবেক মালিক' : 'Seller / Transferor'}</span>
                        <span className="font-bold text-gray-900">{activeApp.seller_name || (language === 'bn' ? 'মোঃ একরামুল হক' : 'Md. Ekramul Haque')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Grid 3: Land Schedule & Demarcated Boundaries */}
                  <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] space-y-2.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#E5F0E8]">
                      <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-[11px]">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? '৩. জমির পূর্ণাঙ্গ তফসিল ও চৌহদ্দি (সীমানা)' : '3. Land Schedule & Boundaries'}</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#0F5433] bg-[#E5F3EB] px-2 py-0.5 rounded border border-[#CFE0D5]">
                        {language === 'bn' ? 'সরেজমিন পরিদর্শন প্রযোজ্য' : 'Field Demarcation Active'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'জেলা / উপজেলা' : 'District / Upazila'}</span>
                        <span className="font-bold text-gray-800">{activeApp.district || (language === 'bn' ? 'ঢাকা' : 'Dhaka')} / {activeApp.upazila || (language === 'bn' ? 'সাভার' : 'Savar')}</span>
                      </div>
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'মৌজা ও জেএল' : 'Mouza & JL #'}</span>
                        <span className="font-bold text-gray-800">
                          {language === 'bn'
                            ? `${activeApp.mouza} (জেএল: ${activeApp.jl_number || '৪২'})`
                            : `${getLocalizedMouza(activeApp.mouza, language)} (JL: ${activeApp.jl_number || '42'})`}
                        </span>
                      </div>
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'জরিপ ও খতিয়ান' : 'Survey & Khatian'}</span>
                        <span className="font-mono font-bold text-[#0F5433]">{activeApp.survey_type || 'RS'}-{activeApp.target_khatian_number}</span>
                      </div>
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'দাগ নম্বর' : 'Plot / Dag #'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.dag_number}</span>
                      </div>
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'জমির শ্রেণি' : 'Land Class'}</span>
                        <span className="font-bold text-gray-800">
                          {language === 'bn'
                            ? (activeApp.land_type || 'নাল')
                            : (activeApp.land_type?.includes('Nal') || activeApp.land_type === 'নাল' ? 'Agricultural (Nal)' : activeApp.land_type || 'Agricultural')}
                        </span>
                      </div>
                      <div className="p-2 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[#526659] block text-[10px] font-medium">{language === 'bn' ? 'প্রস্তাবিত জমি' : 'Proposed Area'}</span>
                        <span className="font-mono font-black text-[#0F5433]">{activeApp.proposed_area} {language === 'bn' ? 'শতক' : 'Dec'}</span>
                      </div>
                    </div>

                    {/* Surveyor-Grade 4-Directional Boundary Demarcation */}
                    <div className="p-3 bg-[#F4FAF6] rounded-xl border border-[#CFE0D5] space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-[11px]">
                          <Compass className="w-3.5 h-3.5 text-[#0F5433]" />
                          <span>{language === 'bn' ? 'জমির ৪-দিকের সরেজমিন চৌহদ্দি (ভৌগোলিক সীমানা বিবরণ):' : '4-Directional Boundaries (Field Demarcation):'}</span>
                        </div>
                        <span className="text-[10px] font-medium text-[#526659]">
                          {language === 'bn' ? 'তদন্তে দখল যাচাই আবশ্যক' : 'Ground Verification Reqd'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                        <div className="p-2 bg-white rounded-lg border border-[#CFE0D5] flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0">⬆ N</span>
                          <div className="min-w-0">
                            <span className="text-[10px] text-[#526659] block font-medium">{language === 'bn' ? 'উত্তর সীমানা' : 'North Boundary'}</span>
                            <span className="font-semibold text-gray-900 truncate block text-[11px]">
                              {language === 'bn' ? '১২ ফুট রাস্তা' : '12ft Public Road'}
                            </span>
                          </div>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-[#CFE0D5] flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0">⬇ S</span>
                          <div className="min-w-0">
                            <span className="text-[10px] text-[#526659] block font-medium">{language === 'bn' ? 'দক্ষিণ সীমানা' : 'South Boundary'}</span>
                            <span className="font-semibold text-gray-900 truncate block text-[11px]">
                              {language === 'bn' ? 'রহিম উদ্দিনের জমি' : 'Rahim Uddin Land'}
                            </span>
                          </div>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-[#CFE0D5] flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0">➡ E</span>
                          <div className="min-w-0">
                            <span className="text-[10px] text-[#526659] block font-medium">{language === 'bn' ? 'পূর্ব সীমানা' : 'East Boundary'}</span>
                            <span className="font-semibold text-gray-900 truncate block text-[11px]">
                              {language === 'bn' ? '২০৬ দাগের জমি' : 'Plot 206 Border'}
                            </span>
                          </div>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-[#CFE0D5] flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0">⬅ W</span>
                          <div className="min-w-0">
                            <span className="text-[10px] text-[#526659] block font-medium">{language === 'bn' ? 'পশ্চিম সীমানা' : 'West Boundary'}</span>
                            <span className="font-semibold text-gray-900 truncate block text-[11px]">
                              {language === 'bn' ? 'সরকারি খাল' : 'Govt Canal'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Grid 4: Attached Verified Documents (Interactive Click to Inspect) */}
                  <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] space-y-2">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#E5F0E8]">
                      <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-[11px]">
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? '৪. নাগরিক কর্তৃক সংযুক্ত সরকারি প্রমাণক ও নথি' : '4. Citizen Attached Evidence & Documents'}</span>
                      </div>
                      <span className="text-[10px] text-[#526659] flex items-center gap-1 font-medium">
                        <Eye className="w-3 h-3 text-[#0F5433]" />
                        <span>{language === 'bn' ? 'নথি দেখতে ক্লিক করুন' : 'Click to inspect document'}</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* Document 1: Deed Scan */}
                      <div
                        onClick={() =>
                          setPreviewingDoc({
                            title: language === 'bn' ? 'রেজিস্ট্রিকৃত মূল দলিল' : 'Registered Deed Scan',
                            type: 'DEED',
                            filename: activeApp.deed_number.toUpperCase().startsWith('DEED-')
                              ? `${activeApp.deed_number}.pdf`
                              : `DEED-${activeApp.deed_number}.pdf`,
                            reference: activeApp.deed_number
                          })
                        }
                        className="p-2.5 bg-[#FAFDFB] hover:bg-emerald-50/60 border border-[#CFE0D5] hover:border-[#0F5433] rounded-xl flex items-center justify-between transition-all cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold text-[9px] shrink-0 group-hover:scale-105 transition-transform">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 text-[11px] truncate flex items-center gap-1">
                              <span>{language === 'bn' ? 'রেজিস্ট্রিকৃত মূল দলিল' : 'Registered Deed Scan'}</span>
                              <Eye className="w-3 h-3 text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <div className="text-[9px] font-mono text-[#526659] truncate">
                              {activeApp.deed_number.toUpperCase().startsWith('DEED-')
                                ? `${activeApp.deed_number}.pdf`
                                : `DEED-${activeApp.deed_number}.pdf`}
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                          {language === 'bn' ? '✓ সংযুক্ত' : '✓ Attached'}
                        </span>
                      </div>

                      {/* Document 2: Dakhila Receipt */}
                      <div
                        onClick={() =>
                          setPreviewingDoc({
                            title: language === 'bn' ? 'ভূমি উন্নয়ন কর দাখিলা' : 'Land Tax Dakhila',
                            type: 'DAKHILA',
                            filename: 'DAKHILA_1431_PAID.pdf',
                            reference: 'DAKHILA-1431-SAVAR'
                          })
                        }
                        className="p-2.5 bg-[#FAFDFB] hover:bg-emerald-50/60 border border-[#CFE0D5] hover:border-[#0F5433] rounded-xl flex items-center justify-between transition-all cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[9px] shrink-0 group-hover:scale-105 transition-transform">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 text-[11px] truncate flex items-center gap-1">
                              <span>{language === 'bn' ? 'ভূমি উন্নয়ন কর দাখিলা' : 'Land Tax Dakhila'}</span>
                              <Eye className="w-3 h-3 text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <div className="text-[9px] font-mono text-[#526659] truncate">DAKHILA_1431_PAID.pdf</div>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                          {language === 'bn' ? '✓ হালনাগাদ' : '✓ Cleared'}
                        </span>
                      </div>

                      {/* Document 3: Porcha Copy */}
                      <div
                        onClick={() =>
                          setPreviewingDoc({
                            title: language === 'bn' ? 'মূল জরিপ খতিয়ান / পর্চা' : 'Survey Khatian Copy',
                            type: 'PORCHA',
                            filename: `PORCHA_${activeApp.survey_type || 'RS'}_${activeApp.target_khatian_number}.pdf`,
                            reference: `KHATIAN-${activeApp.target_khatian_number}`
                          })
                        }
                        className="p-2.5 bg-[#FAFDFB] hover:bg-emerald-50/60 border border-[#CFE0D5] hover:border-[#0F5433] rounded-xl flex items-center justify-between transition-all cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[9px] shrink-0 group-hover:scale-105 transition-transform">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 text-[11px] truncate flex items-center gap-1">
                              <span>{language === 'bn' ? 'মূল জরিপ খতিয়ান / পর্চা' : 'Survey Khatian Copy'}</span>
                              <Eye className="w-3 h-3 text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <div className="text-[9px] font-mono text-[#526659] truncate">
                              PORCHA_{activeApp.survey_type || 'RS'}_{activeApp.target_khatian_number}.pdf
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                          {language === 'bn' ? '✓ রেকর্ডীয় মিল' : '✓ Matched'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chronological Audit Timeline (Collapsible Accordion) */}
            <div className="mt-5 border border-gov-border rounded-xl overflow-hidden bg-gov-bg/60">
              <button
                type="button"
                onClick={() => setIsAuditHistoryOpen(!isAuditHistoryOpen)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-gray-100/80 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gov-primary" />
                  <span className="text-xs font-bold text-gov-text uppercase tracking-wider">
                    {language === 'bn' ? 'অফিসিয়াল কার্যক্রমের অডিট ইতিহাস' : 'Chronological Audit History'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                    {activeApp?.timeline?.length || 0} {language === 'bn' ? 'টি ধাপ' : 'events'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gov-muted font-medium">
                  <span>{isAuditHistoryOpen ? (language === 'bn' ? 'সংকোচন করুন' : 'Collapse') : (language === 'bn' ? 'বিস্তারিত দেখুন' : 'Expand')}</span>
                  {isAuditHistoryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isAuditHistoryOpen && (
                <div className="p-3 pt-1 border-t border-gov-border space-y-2 bg-white">
                  {activeApp?.timeline?.map((evt, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs p-2.5 bg-gov-bg rounded-lg border border-gov-border/70">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                        ✓
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-gov-text">{evt.stage}</span>
                          <span className="text-[10px] font-mono text-gov-muted whitespace-nowrap">
                            {new Date(evt.timestamp).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}
                          </span>
                        </div>
                        <p className="text-gov-muted mt-0.5 text-[11px] leading-snug">
                          {getLocalizedTimelineNote(evt.note, evt.stage, language)}
                        </p>
                        <span className="text-[10px] text-gov-primary font-bold mt-1 inline-block">
                          {language === 'bn' ? `সম্পাদনাকারী ভূমিকা: ${evt.actor_role}` : `Actor Role: ${evt.actor_role}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ========================================================================= */}
            {/* TAILORED ROLE ACTION PANEL (Strictly Matching Civic Theme) */}
            {/* ========================================================================= */}
            <div className="mt-6 pt-5 border-t border-gov-border">
              {/* Officials & System Admin Panel */}
              {(isLandOfficer || isApprovingOfficer || isAdmin) && (
                activeApp.status === 'APPROVED' ? (
                  /* Single, Non-Duplicated Settlement & Official Documents Panel */
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          {language === 'bn'
                            ? 'নামজারি অনুমোদিত ও নিষ্পত্তি সম্পন্ন'
                            : 'Mutation Approved & Settled'}
                        </span>
                      </span>
                      <Badge variant="success" size="sm">
                        {language === 'bn' ? 'অনুমোদিত' : 'APPROVED'}
                      </Badge>
                    </div>
                    <p className="text-xs text-emerald-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'সহকারী কমিশনার (ভূমি) এজলাস কর্তৃক এই আবেদনটি চূড়ান্ত অনুমোদন লাভ করেছে, ১,১৫০/- টাকা সরকারি ফি পরিশোধিত হয়েছে এবং নতুন জমাভাগ খতিয়ান সৃষ্টি সম্পন্ন হয়েছে।'
                        : 'This mutation application has been granted final approval by AC Land, statutory fee is settled, and a new Jamabhag Khatian has been created.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowCertificateModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
                        title={language === 'bn' ? 'ডিজিটাল ডি.সি.আর ও জমাভাগ খতিয়ান সনদপত্র' : 'Digital DCR and Jamabhag Khatian Certificate'}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'DCR ও খতিয়ান সনদ (PDF)' : 'Download / Print DCR (PDF)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowOrderSheetModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-lg shadow-2xs cursor-pointer transition-colors"
                        title={language === 'bn' ? 'সহকারী কমিশনার (ভূমি) এর স্বাক্ষরিত চূড়ান্ত এজলাস আদেশনামা' : 'Signed judicial order sheet by Assistant Commissioner (Land)'}
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{language === 'bn' ? 'বিচারিক আদেশনামা (Order Sheet PDF)' : 'Judicial Order Sheet (PDF)'}</span>
                      </button>
                    </div>
                  </div>
                ) : activeApp.status === 'SUBMITTED' ? (
                  (isLandOfficer || isAdmin) ? (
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
                          className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'সরেজমিন তদন্ত সম্পন্ন ও এসি ল্যান্ডে প্রেরণ' : 'Submit Land Officer Report & Forward'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                          className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'সংশোধন প্রয়োজন হিসেবে চিহ্নিত করুন' : 'Flag Needs Correction'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gov-bg rounded-xl border border-gov-border space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-gov-muted" />
                          <span>{language === 'bn' ? 'ভূমি কর্মকর্তা তদন্তাধীন' : 'Awaiting Land Officer Inquiry'}</span>
                        </span>
                        <Badge variant="default" size="sm">SUBMITTED</Badge>
                      </div>
                      <p className="text-xs text-gov-muted">
                        {language === 'bn'
                          ? 'এই আবেদনটি বর্তমানে ইউনিয়ন ভূমি কর্মকর্তার সরেজমিন তদন্তাধীন রয়েছে। ভূমি কর্মকর্তা তদন্ত প্রতিবেদন দাখিল করার পর ফাইলটি বিচারিক শুনানির জন্য আপনার এজলাসে উন্মুক্ত হবে।'
                          : 'This case is currently pending on-ground investigation by the Union Land Officer. It will be available for judicial hearing once the inquiry report is submitted.'}
                      </p>
                    </div>
                  )
                ) : activeApp.status === 'IN_REVIEW' ? (
                  (isApprovingOfficer || isAdmin) ? (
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
                          onClick={() => {
                            handleAdvanceStatus('AWAITING_PAYMENT');
                          }}
                          className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-black rounded-lg transition-colors flex items-center gap-1.5 shadow-xs ring-1 ring-[#D4AF37]/50 cursor-pointer"
                          title={language === 'bn' ? 'নাগরিককে অনলাইনে ফি পরিশোধ ও ডাউনলোড করার অনুমতি নোটিশ পাঠান' : 'Send online fee payment & download notice to citizen'}
                        >
                          <Send className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'অনলাইন পেমেন্ট ও ডাউনলোড অনুমতি পাঠান (১,১৫০ ৳)' : 'Send Payment & Download Notice to Citizen (BDT 1,150)'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCompletePayment('echallan', `ECH-ACLAND-${Math.floor(100000 + Math.random() * 900000)}`)}
                          className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-400 text-xs font-bold rounded-lg shadow-2xs cursor-pointer transition-colors flex items-center gap-1.5"
                          title={language === 'bn' ? 'অফলাইন সরকারি চালান দাখিল নিশ্চিত করে অবিলম্বে চূড়ান্ত অনুমোদন ও সবার জন্য ডাউনলোড অপশন চালু করুন' : 'Confirm offline treasury challan deposit and instantly enable DCR download for all'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{language === 'bn' ? 'অফলাইন চালানে সরাসরি অনুমোদন (Confirm Offline Challan)' : 'Confirm Offline Treasury Challan Deposit'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                          className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'সংশোধনের নির্দেশ দিন' : 'Request Correction'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus('REJECTED')}
                          className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'আবেদন নামঞ্জুর করুন' : 'Reject Application'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{language === 'bn' ? 'সরেজমিন তদন্ত প্রতিবেদন দাখিল সম্পন্ন' : 'Field Inquiry Report Submitted & Forwarded'}</span>
                        </span>
                        <Badge variant="info" size="sm">
                          {language === 'bn' ? 'এসি ল্যান্ড বেঞ্চে প্রেরিত' : 'Forwarded to AC Land'}
                        </Badge>
                      </div>
                      <p className="text-xs text-emerald-900/80 leading-relaxed">
                        {language === 'bn'
                          ? 'এই আবেদনের সরেজমিন তদন্ত সম্পন্ন করে প্রতিবেদন সহকারী কমিশনার (ভূমি)-এর নিকট সফলভাবে প্রেরণ করা হয়েছে। ফাইলটি বর্তমানে এসি ল্যান্ড এজলাসে শুনানি ও চূড়ান্ত আদেশের অপেক্ষায় রয়েছে।'
                          : 'The field inquiry has been completed and forwarded to the Assistant Commissioner (Land). The case is currently awaiting judicial hearing and approval by AC Land.'}
                      </p>
                    </div>
                  )
                ) : activeApp.status === 'AWAITING_PAYMENT' ? (
                  (isApprovingOfficer || isAdmin) ? (
                    <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-300 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{language === 'bn' ? 'বিচারিক আদেশ: নামজারি মঞ্জুর • নাগরিকের ফি পরিশোধ ও ডাউনলোডের অপেক্ষায়' : 'Judicial Order: Approved • Awaiting Citizen Fee & Download'}</span>
                        </span>
                        <Badge variant="warning" size="sm">
                          {language === 'bn' ? 'ফি বকেয়া (১,১৫০ ৳)' : 'FEE PENDING (BDT 1,150)'}
                        </Badge>
                      </div>
                      <p className="text-xs text-emerald-950/80 leading-relaxed">
                        {language === 'bn'
                          ? 'আপনার এজলাস থেকে আবেদনকারী নাগরিককে অনলাইনে ফি পরিশোধ ও ডাউনলোড অনুমতি পাঠানো হয়েছে। নাগরিক ফি পরিশোধ সম্পন্ন করলেই উভয়ের নিকট খতিয়ান ও DCR ডাউনলোড অপশন উন্মুক্ত হবে। অথবা নাগরিক যদি সোনালী ব্যাংকে চালানের মাধ্যমে ফি জমা দিয়ে থাকে, তবে নিচের বাটনে ক্লিক করে সরাসরি অনুমোদন নিশ্চিত করতে পারেন।'
                          : 'Notice sent to citizen to deposit statutory fee. Once payment is completed, DCR certificate download option will unlock. Alternatively, confirm offline challan deposit below to immediately enable download.'}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => switchRole('CITIZEN')}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-700 to-gov-primary hover:from-emerald-800 hover:to-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors flex items-center gap-1.5 border border-[#D4AF37]/50"
                        >
                          <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'নাগরিক রোলে স্যুইচ করে ফি পরিশোধ পরীক্ষা করুন' : 'Switch to Citizen Role to Pay Fee'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCompletePayment('echallan', `ECH-ACLAND-${Math.floor(100000 + Math.random() * 900000)}`)}
                          className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-lg shadow-2xs cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'অফলাইন ট্রেজারি চালানে ফি প্রাপ্তি নিশ্চিত করুন' : 'Confirm Offline Treasury Challan Deposit'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-300 space-y-2">
                      <span className="text-xs font-bold text-emerald-900">
                        {language === 'bn' ? 'ফি বকেয়া • নাগরিকের পরিশোধের অপেক্ষায়' : 'Fee Pending • Awaiting Citizen Deposit'}
                      </span>
                    </div>
                  )
                ) : activeApp.status === 'NEEDS_CORRECTION' ? (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'bn' ? 'সংশোধনের নির্দেশ নাগরিকের নিকট প্রেরিত' : 'Correction Notice Sent to Applicant'}</span>
                      </span>
                      <Badge variant="warning" size="sm">
                        {language === 'bn' ? 'সংশোধন তলব' : 'NEEDS CORRECTION'}
                      </Badge>
                    </div>
                    <p className="text-xs text-amber-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'আবেদনে তথ্যের গড়মিল বা নথির অসম্পূর্ণতা থাকায় আবেদনকারী নাগরিককে সংশোধনের নির্দেশ দেওয়া হয়েছে। নাগরিক কর্তৃক সংশোধিত তথ্য ও দলিল পুনঃদাখিল করা হলে ফাইলটি পুনরায় সক্রিয় হবে।'
                        : 'Correction notice regarding record discrepancy has been sent to the applicant. Once resubmitted, the case will return to the active queue.'}
                    </p>
                    {activeApp.reviewer_comments && (
                      <div className="p-2.5 bg-white rounded-lg border border-amber-200 text-xs">
                        <span className="font-bold text-amber-900 block mb-0.5">{language === 'bn' ? '📌 প্রদত্ত মন্তব্য / আপত্তি:' : '📌 Recorded Officer Note:'}</span>
                        <p className="text-gov-text italic">"{activeApp.reviewer_comments}"</p>
                      </div>
                    )}
                  </div>
                ) : activeApp.status === 'REJECTED' ? (
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-300 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                        <X className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{language === 'bn' ? 'বিচারিক আদেশ: নামজারি আবেদন চূড়ান্ত নামঞ্জুর / বাতিলকৃত' : 'Judicial Order: Application Rejected / Dismissed'}</span>
                      </span>
                      <Badge variant="danger" size="sm">
                        {language === 'bn' ? 'নামঞ্জুরকৃত' : 'REJECTED'}
                      </Badge>
                    </div>
                    <p className="text-xs text-rose-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'এই নামজারি আবেদনটি সহকারী কমিশনার (ভূমি) এজলাস কর্তৃক চূড়ান্তভাবে নামঞ্জুর বা বাতিল করা হয়েছে। আদেশনামা ও কারণ স্থায়ী ক্রিপ্টোগ্রাফিক লেজারে লিপিবদ্ধ রয়েছে।'
                        : 'This mutation application has been formally dismissed by AC Land judicial bench. The decision and reason are permanently recorded on the audit ledger.'}
                    </p>
                    {activeApp.reviewer_comments && (
                      <div className="p-2.5 bg-white rounded-lg border border-rose-200 text-xs">
                        <span className="font-bold text-rose-900 block mb-0.5">{language === 'bn' ? '📌 নামঞ্জুরের কারণ:' : '📌 Reason for Dismissal:'}</span>
                        <p className="text-gov-text italic">"{activeApp.reviewer_comments}"</p>
                      </div>
                    )}
                  </div>
                ) : null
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
                      {activeApp?.status === 'AWAITING_PAYMENT' ? (language === 'bn' ? 'ফি বকেয়া' : 'FEE PENDING') : activeApp?.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted leading-relaxed">
                    {activeApp?.status === 'APPROVED'
                      ? (language === 'bn'
                          ? 'আপনার আবেদনটি সহকারী কমিশনার (ভূমি) কর্তৃক চূড়ান্ত মঞ্জুর হয়েছে, ট্রেজারি ফি পরিশোধিত এবং নতুন জমাভাগ খতিয়ান প্রস্তুত সম্পন্ন হয়েছে।'
                          : 'Your mutation has been granted final approval by AC Land, treasury fee is settled, and a new Jamabhag Khatian has been created.')
                      : activeApp?.status === 'AWAITING_PAYMENT'
                      ? (language === 'bn'
                          ? 'সহকারী কমিশনার (ভূমি) আবেদনটি অনুমোদন করেছেন। খতিয়ান ও DCR ছাড়ের জন্য নির্ধারিত সরকারি ফি জমা দিন।'
                          : 'Your application is approved subject to statutory fee settlement. Please pay the government fee.')
                      : activeApp?.status === 'NEEDS_CORRECTION'
                      ? (language === 'bn'
                          ? 'আবেদনের তথ্যে অসঙ্গতি থাকায় সংশ্লিষ্ট কর্মকর্তা সংশোধনের নির্দেশনা পাঠিয়েছেন।'
                          : 'Official inquiry requested corrections for your application.')
                      : (language === 'bn'
                          ? 'আপনার আবেদনটি সহকারী কমিশনার (ভূমি) এবং ইউনিয়ন ভূমি কার্যালয়ে প্রক্রিয়াধীন রয়েছে। স্টেটাস পরিবর্তনের সাথে সাথে টাইমলাইনে কর্মকর্তা ও আদেশ প্রতিফলিত হয়।'
                          : 'Your mutation application is being processed through the Union Land Office and AC Land bench. Timestamps and official notes update automatically.')}
                  </p>

                  {activeApp?.status === 'NEEDS_CORRECTION' ? (
                    <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>{language === 'bn' ? '⚠️ আবেদনে সংশোধন প্রয়োজন (জরুরি)' : '⚠️ Action Required: Needs Correction'}</span>
                        </span>
                        <Badge variant="warning" size="sm">
                          {language === 'bn' ? 'সংশোধন তলব' : 'Correction Requested'}
                        </Badge>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-amber-200 text-xs">
                        <span className="font-bold text-amber-900 block mb-1">
                          {language === 'bn' ? '📌 কর্মকর্তার পর্যবেক্ষণ / চাহিত সংশোধনী:' : '📌 Officer Objection / Requested Correction:'}
                        </span>
                        <p className="text-gov-text italic leading-relaxed">
                          "{activeApp?.reviewer_comments || activeApp?.timeline?.slice(-1)[0]?.note || (language === 'bn' ? 'জমির দাগ, সীমানা বা দলিলে তথ্যের অমিল থাকায় সংশোধনের নির্দেশ প্রদান করা হয়েছে।' : 'Discrepancy detected in submitted documents.')}"
                        </p>
                      </div>

                      <div className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <p className="text-[11px] text-amber-800 leading-normal">
                          {language === 'bn'
                            ? 'প্রয়োজনীয় ভুলত্রুটি সংশোধন করে নিচের বাটনে ক্লিক করে ফাইলটি পুনরায় কর্মকর্তার ডেস্কে জমা দিন।'
                            : 'After rectifying the discrepancies, click below to resubmit your case for verification.'}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleOpenCorrectionModal}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                          >
                            <FileEdit className="w-3.5 h-3.5" />
                            <span>{language === 'bn' ? 'সংশোধন ও পুনঃদাখিল করুন' : 'Edit & Resubmit Application'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowCancelModal(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-all cursor-pointer shadow-xs"
                            title={language === 'bn' ? 'আবেদনটি বাতিল ও প্রত্যাহার করুন' : 'Withdraw this application'}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            <span>{language === 'bn' ? 'প্রত্যাহার' : 'Withdraw'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : activeApp?.status === 'AWAITING_PAYMENT' ? (
                    <div className="p-4 bg-gradient-to-r from-emerald-50/90 via-white to-amber-50/50 rounded-xl border border-emerald-300 shadow-2xs space-y-3.5">
                      <div className="flex items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-2xs">
                            ✓
                          </div>
                          <div>
                            <span className="text-sm font-bold text-emerald-950 block">
                              🎉 {language === 'bn' ? 'নামজারি মঞ্জুর হয়েছে! সরকারি ফি পরিশোধ করুন' : 'Mutation Approved! Please Pay Government Fee'}
                            </span>
                            <span className="text-[11px] text-gov-muted block">
                              {language === 'bn' ? 'অনলাইন খতিয়ান ও অফিসিয়াল DCR ছাড়ের জন্য নির্ধারিত ফি ১,১৫০/- টাকা' : 'Official statutory DCR fee required: BDT 1,150'}
                            </span>
                          </div>
                        </div>
                        <Badge variant="warning" size="sm">
                          {language === 'bn' ? 'ফি বকেয়া' : 'Awaiting Payment'}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 bg-white rounded-lg border border-gov-border text-xs">
                        <div>
                          <span className="text-gov-muted block text-[10px]">{language === 'bn' ? 'খতিয়ান ডেলিভারি ফি' : 'Khatian Fee'}</span>
                          <span className="font-bold font-mono text-gray-800">{language === 'bn' ? '১০০.০০ ৳' : 'BDT 100.00'}</span>
                        </div>
                        <div>
                          <span className="text-gov-muted block text-[10px]">{language === 'bn' ? 'রেকর্ড সংশোধন ফি' : 'Mutation Fee'}</span>
                          <span className="font-bold font-mono text-gray-800">{language === 'bn' ? '১,০০০.০০ ৳' : 'BDT 1,000.00'}</span>
                        </div>
                        <div>
                          <span className="text-gov-muted block text-[10px]">{language === 'bn' ? 'নোটিশ ও সেবা চার্জ' : 'Service Charge'}</span>
                          <span className="font-bold font-mono text-gray-800">{language === 'bn' ? '৫০.০০ ৳' : 'BDT 50.00'}</span>
                        </div>
                        <div className="border-l pl-2 border-gov-border">
                          <span className="block text-[10px] font-bold text-emerald-800">{language === 'bn' ? 'মোট প্রদেয়' : 'Total Payable'}</span>
                          <span className="font-extrabold font-mono text-emerald-700 text-sm">{language === 'bn' ? '১,১৫০.০০ ৳' : 'BDT 1,150.00'}</span>
                        </div>
                      </div>

                      <div className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <p className="text-[11px] text-gov-muted leading-tight">
                          {language === 'bn'
                            ? 'বিকাশ, নগদ, সোনালী ব্যাংক ই-চালান অথবা যেকোনো কার্ডের মাধ্যমে সরকারি কোষাগারে সরাসরি ফি জমা দিন।'
                            : 'Pay statutory fee directly to the national land revenue treasury via bKash, Nagad, or e-Challan.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => openPaymentModal()}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-700 to-gov-primary hover:from-emerald-800 hover:to-gov-primary-hover text-white font-bold text-xs rounded-lg shadow-xs transition-all cursor-pointer shrink-0 border border-[#D4AF37]/40"
                        >
                          <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'সরকারি ফি পরিশোধ করুন (১,১৫০ ৳)' : 'Pay Statutory DCR Fee (BDT 1,150)'}</span>
                        </button>
                      </div>
                    </div>
                  ) : activeApp?.status === 'APPROVED' ? (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/40 border border-emerald-300 shadow-2xs space-y-3.5">
                      {/* Approved Header Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-emerald-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs sm:text-sm font-bold text-emerald-950 block">
                              {language === 'bn' ? '🎉 ই-নামজারি অনুমোদিত ও DCR ছাড় সম্পন্ন' : '🎉 Mutation Approved & DCR Issued'}
                            </span>
                            <span className="text-[11px] text-emerald-800/80 block">
                              {language === 'bn' ? 'সহকারী কমিশনার (ভূমি) আদালত কর্তৃক চূড়ান্ত মঞ্জুরিপ্রাপ্ত' : 'Final decree granted by Assistant Commissioner (Land)'}
                            </span>
                          </div>
                        </div>

                        <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-emerald-300 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                          <span>{language === 'bn' ? '১,১৫০ ৳ পরিশোধিত' : 'BDT 1,150 PAID'}</span>
                        </span>
                      </div>

                      {/* 3-Column Clean Particulars Matrix */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 bg-white rounded-lg border border-emerald-100/90 shadow-2xs">
                          <span className="text-[10px] uppercase tracking-wider text-gov-muted block font-semibold">
                            {language === 'bn' ? 'নতুন সৃজিত খতিয়ান' : 'New Mutation Khatian'}
                          </span>
                          <span className="font-mono font-bold text-gov-primary text-xs mt-0.5 block truncate">
                            104/বিরুলিয়া-2026
                          </span>
                        </div>

                        <div className="p-2.5 bg-white rounded-lg border border-emerald-100/90 shadow-2xs">
                          <span className="text-[10px] uppercase tracking-wider text-gov-muted block font-semibold">
                            {language === 'bn' ? 'ট্রেজারি ই-চালান আইডি' : 'Treasury Challan ID'}
                          </span>
                          <span className="font-mono font-bold text-gray-800 text-xs mt-0.5 block truncate" title={activeApp?.payment_txn_id || 'TXN-EKPAY-2026-894120'}>
                            {activeApp?.payment_txn_id || 'TXN-EKPAY-2026-894120'}
                          </span>
                        </div>

                        <div className="p-2.5 bg-white rounded-lg border border-emerald-100/90 shadow-2xs">
                          <span className="text-[10px] uppercase tracking-wider text-gov-muted block font-semibold">
                            {language === 'bn' ? 'অনুমোদিত জমির পরিমাণ' : 'Approved Land Area'}
                          </span>
                          <span className="font-bold text-gray-800 text-xs mt-0.5 block truncate">
                            {activeApp?.proposed_area} {language === 'bn' ? 'শতক' : 'Decimal'} {activeApp?.dag_number ? `(${language === 'bn' ? 'দাগ' : 'Plot'}: ${activeApp.dag_number})` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setShowCertificateModal(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                          title={language === 'bn' ? 'ডিজিটাল ডি.সি.আর ও জমাভাগ খতিয়ান সনদ' : 'Digital DCR and Jamabhag Khatian Certificate'}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'DCR ও খতিয়ান সনদ (PDF)' : 'Download DCR (PDF)'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowOrderSheetModal(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
                          title={language === 'bn' ? 'সহকারী কমিশনার (ভূমি)-এর বিচারিক আদেশনামা' : 'Judicial Order Sheet by AC Land'}
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{language === 'bn' ? 'বিচারিক আদেশনামা (PDF)' : 'Order Sheet (PDF)'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-white rounded-lg border border-gov-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="text-[11px] text-gov-muted max-w-sm">
                        <span className="font-bold text-gov-text">
                          {language === 'bn' ? '📌 নির্দেশিকা:' : '📌 Guidance:'}
                        </span>{' '}
                        {language === 'bn'
                          ? 'আবেদনে কোনো সংশোধনের প্রয়োজন হলে আপনার মোবাইলে এসএমএস ও সিস্টেমে নোটিফিকেশন প্রদান করা হবে।'
                          : 'If any correction is requested, you will be notified via SMS and portal notifications.'}
                      </div>

                      {/* Cancel / Withdraw Application Button for Citizen */}
                      <button
                        type="button"
                        onClick={() => setShowCancelModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0"
                        title={language === 'bn' ? 'আবেদনটি বাতিল ও প্রত্যাহার করুন' : 'Withdraw this application'}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                        <span>{language === 'bn' ? 'আবেদন প্রত্যাহার / বাতিল করুন' : 'Withdraw Application'}</span>
                      </button>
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

              {/* System Admin Master Override & Emergency Control Suite */}
              {isAdmin && activeApp && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#072415] via-[#0C3F24] to-[#072415] text-white border-2 border-[#D4AF37]/80 shadow-xl space-y-3.5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-36 h-36 bg-gradient-to-bl from-[#D4AF37]/15 to-transparent rounded-bl-full pointer-events-none" />

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-b border-white/15 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#D4AF37] text-[#07361E] flex items-center justify-center font-black shadow-md shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-black tracking-wide text-[#F3E5AB]">
                            {language === 'bn' ? 'সিস্টেম অ্যাডমিন মাস্টার এক্সেস কনসোল' : 'System Admin Master Control Suite'}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-red-600 font-mono font-bold tracking-wider shadow-2xs">
                            ROOT OVERRIDE
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-200/90 leading-tight mt-0.5">
                          {language === 'bn'
                            ? 'যেকোনো ধাপে থাকা আবেদনকে সরাসরি মাস্টার অনুমোদন, বাতিল, শুনানিতে পুনর্বিবেচনা বা ক্লাউড থেকে স্থায়ীভাবে ডিলিট করার ক্ষমতা।'
                            : 'Executive override authority to force-approve, dismiss, reopen, or permanently purge case from database.'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-black">
                      <Badge variant="warning" size="sm">
                        SYSTEM_ADMIN
                      </Badge>
                    </span>
                  </div>

                  {/* Master Action Grid */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {/* 1. Force Approve */}
                    {activeApp.status !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={handleAdminForceApprove}
                        className="px-3.5 py-2 bg-[#D4AF37] hover:bg-[#E5BE42] text-[#07361E] text-xs font-black rounded-xl shadow-md transition-all hover:scale-102 flex items-center gap-1.5 cursor-pointer border border-[#F3E5AB]"
                        title={language === 'bn' ? 'জরুরি প্রশাসনিক আদেশে সরাসরি নামজারি মঞ্জুর এবং DCR ছাড়পত্র প্রস্তুত করুন' : 'Bypass pending checks and immediately grant final approval'}
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#07361E]" />
                        <span>{language === 'bn' ? 'মাস্টার ফোর্স অনুমোদন (Force Approve)' : 'Force Approve Case'}</span>
                      </button>
                    )}

                    {/* 2. Force Dismiss */}
                    {activeApp.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={handleAdminForceReject}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                        title={language === 'bn' ? 'প্রশাসনিক সিদ্ধান্তে অবিলম্বে আবেদনটি নামঞ্জুর করুন' : 'Dismiss this application immediately'}
                      >
                        <X className="w-4 h-4" />
                        <span>{language === 'bn' ? 'মাস্টার নামঞ্জুর (Force Dismiss)' : 'Force Dismiss'}</span>
                      </button>
                    )}

                    {/* 3. Reopen / Rollback Case to Inquiry */}
                    {(activeApp.status === 'APPROVED' || activeApp.status === 'REJECTED' || activeApp.status === 'AWAITING_PAYMENT') && (
                      <button
                        type="button"
                        onClick={handleAdminReopenCase}
                        className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                        title={language === 'bn' ? 'আবেদনটিকে পুনরায় তদন্ত ও শুনানির ধাপে ফিরিয়ে আনুন' : 'Revert case status back to inquiry bench'}
                      >
                        <History className="w-4 h-4" />
                        <span>{language === 'bn' ? 'শুনানিতে পুনর্বিবেচনা (Reopen to Inquiry)' : 'Reopen to Inquiry'}</span>
                      </button>
                    )}

                    {/* 4. Direct Offline Treasury Challan Confirmation */}
                    {activeApp.status === 'AWAITING_PAYMENT' && (
                      <button
                        type="button"
                        onClick={() => handleCompletePayment('echallan', `ECH-ADMIN-${Math.floor(100000 + Math.random() * 900000)}`)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-[#F3E5AB]" />
                        <span>{language === 'bn' ? 'অ্যাডমিন চালান এন্ট্রি (Release DCR)' : 'Admin Challan Entry'}</span>
                      </button>
                    )}

                    {/* 5. Permanent Delete Application */}
                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="px-3.5 py-2 bg-red-950/90 hover:bg-red-900 text-red-200 border border-red-500/50 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer sm:ml-auto"
                      title={language === 'bn' ? 'ভুল বা টেস্ট আবেদনটি ক্লাউড ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলুন' : 'Permanently purge this record from MongoDB Atlas'}
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                      <span>{language === 'bn' ? 'স্থায়ীভাবে মুছুন (Permanent Purge)' : 'Purge Record'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Card>
          )}

          {/* Quick link banner to Bench Register if AC Land */}
          {isApprovingOfficer && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50/80 via-white to-gray-50 border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-xs font-bold text-gov-text">
                    {language === 'bn' ? 'এসি ল্যান্ড বিচারিক এজলাস নিষ্পত্তির রেজিস্টার' : 'AC Land Bench Orders & Disposition Register'}
                  </div>
                  <div className="text-[11px] text-gov-muted mt-0.5">
                    {language === 'bn'
                      ? `মোট ${benchStats.total}টি নিষ্পত্তিকৃত মামলার আদেশ ও সারসংক্ষেপ আর্কাইভে সংরক্ষিত আছে।`
                      : `${benchStats.total} total disposed cases & verdicts preserved in the judicial register.`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAcLandActiveTab('register');
                  setBenchPage(1);
                }}
                className="px-4 py-2 rounded-lg bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
              >
                <span>{language === 'bn' ? 'রেজিস্টার খুলুন' : 'Open Register'}</span>
                <span>→</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )}

      {/* AC Land Bench Orders Register (Dedicated Full-Width Archival View) */}
      {isApprovingOfficer && acLandActiveTab === 'register' && (
        <Card
          title={
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gov-primary" />
              <span>{language === 'bn' ? 'এসি ল্যান্ড বিচারিক এজলাস নিষ্পত্তির পূর্ণাঙ্গ রেজিস্টার ও সংরক্ষণাগার' : 'AC Land Bench Orders & Disposition Register'}</span>
            </div>
          }
          subtitle={
            language === 'bn'
              ? 'বিচারিক এজলাসে নিষ্পত্তি ও চূড়ান্ত সিদ্ধান্ত প্রাপ্ত সকল নামজারি মামলার তথ্যভাণ্ডার ও আদেশনামা'
              : 'Comprehensive archival register of all judicial verdicts and final disposition orders'
          }
          action={
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-gov-muted px-3 py-1 rounded-full bg-gray-100 border border-gray-200">
                {language === 'bn' ? `মোট মামলা: ${benchStats.total}` : `Total Cases: ${benchStats.total}`}
              </span>
              <span className="text-xs font-bold text-emerald-800 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300">
                {language === 'bn' ? `মঞ্জুরকৃত: ${benchStats.approved}` : `Approved: ${benchStats.approved}`}
              </span>
              {benchStats.awaitingPayment > 0 && (
                <span className="text-xs font-bold text-amber-900 px-3 py-1 rounded-full bg-amber-100 border border-amber-300">
                  {language === 'bn' ? `ফি বকেয়া: ${benchStats.awaitingPayment}` : `Pending Fee: ${benchStats.awaitingPayment}`}
                </span>
              )}
            </div>
          }
        >
          {/* Top Controls: Search Input + Filter Tabs */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5 pb-4 border-b border-gov-border">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gov-muted" />
              <input
                type="text"
                placeholder={language === 'bn' ? 'আবেদনকারী, ট্র্যাকিং নং, দলিল বা মৌজা দিয়ে খুঁজুন...' : 'Search by applicant, tracking ID, deed or mouza...'}
                value={benchSearch}
                onChange={(e) => {
                  setBenchSearch(e.target.value);
                  setBenchPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gov-text"
              />
              {benchSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setBenchSearch('');
                    setBenchPage(1);
                  }}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button
                type="button"
                onClick={() => { setBenchFilter('ALL'); setBenchPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs shrink-0 ${
                  benchFilter === 'ALL'
                    ? 'bg-gov-primary text-white shadow-2xs ring-1 ring-gov-primary'
                    : 'bg-gov-bg hover:bg-gray-200 text-gov-muted'
                }`}
              >
                {language === 'bn' ? `সকল (${benchStats.total})` : `All (${benchStats.total})`}
              </button>
              <button
                type="button"
                onClick={() => { setBenchFilter('APPROVED'); setBenchPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs shrink-0 flex items-center gap-1.5 ${
                  benchFilter === 'APPROVED'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>{language === 'bn' ? `মঞ্জুর (${benchStats.approved})` : `Approved (${benchStats.approved})`}</span>
              </button>
              <button
                type="button"
                onClick={() => { setBenchFilter('AWAITING_PAYMENT'); setBenchPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs shrink-0 flex items-center gap-1.5 ${
                  benchFilter === 'AWAITING_PAYMENT'
                    ? 'bg-amber-700 text-white shadow-2xs'
                    : 'bg-amber-50 text-amber-950 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>{language === 'bn' ? `ফি বকেয়া (${benchStats.awaitingPayment})` : `Awaiting Fee (${benchStats.awaitingPayment})`}</span>
              </button>
              {benchStats.correction > 0 && (
                <button
                  type="button"
                  onClick={() => { setBenchFilter('NEEDS_CORRECTION'); setBenchPage(1); }}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs shrink-0 flex items-center gap-1.5 ${
                    benchFilter === 'NEEDS_CORRECTION'
                      ? 'bg-orange-700 text-white shadow-2xs'
                      : 'bg-orange-50 text-orange-950 hover:bg-orange-100 border border-orange-200'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                  <span>{language === 'bn' ? `সংশোধন (${benchStats.correction})` : `Correction (${benchStats.correction})`}</span>
                </button>
              )}
              {benchStats.rejected > 0 && (
                <button
                  type="button"
                  onClick={() => { setBenchFilter('REJECTED'); setBenchPage(1); }}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-xs shrink-0 flex items-center gap-1.5 ${
                    benchFilter === 'REJECTED'
                      ? 'bg-rose-700 text-white shadow-2xs'
                      : 'bg-rose-50 text-rose-950 hover:bg-rose-100 border border-rose-200'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span>{language === 'bn' ? `নামঞ্জুর (${benchStats.rejected})` : `Rejected (${benchStats.rejected})`}</span>
                </button>
              )}
            </div>
          </div>

          {/* Records List */}
          <div className="space-y-3.5">
            {paginatedBenchApps.length === 0 ? (
              <div className="p-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300 text-xs text-gov-muted">
                {language === 'bn' ? 'কোনো মামলার রেকর্ড খুঁজে পাওয়া যায়নি।' : 'No case records found.'}
              </div>
            ) : (
              paginatedBenchApps.map((item) => {
                const isCurrentActive = activeApp?.application_id === item.application_id;
                const latestTimestamp = item.timeline?.slice(-1)[0]?.timestamp || item.submitted_at;
                const formattedDate = latestTimestamp
                  ? new Date(latestTimestamp).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })
                  : '';

                return (
                  <div
                    key={item.application_id}
                    className={`p-4 sm:p-5 rounded-xl border transition-all ${
                      isCurrentActive
                        ? 'bg-gradient-to-r from-emerald-50/70 via-white to-emerald-50/30 border-emerald-500 shadow-xs ring-1 ring-emerald-400/40'
                        : 'bg-white hover:bg-gray-50/50 border-gov-border shadow-2xs'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      {/* Left: Applicant & Land Details */}
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-bold text-gov-text text-base sm:text-lg">
                            {getLocalizedApplicantName(item.applicant_name, language)}
                          </span>
                          <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200">
                            NID: {item.applicant_nid?.replace('SYNTH-NID-', '') || item.applicant_nid}
                          </span>
                          {formattedDate && (
                            <span className="text-xs text-gov-muted flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-gov-muted" />
                              <span>{formattedDate}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 text-xs text-gov-muted flex-wrap">
                          <span className="font-mono font-bold text-gov-primary bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                            {item.tracking_number}
                          </span>
                          <span>•</span>
                          <span>
                            {language === 'bn' ? 'সংযুক্ত দলিল:' : 'Deed:'}{' '}
                            <strong className="font-mono text-gov-text">{item.deed_number}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            {language === 'bn' ? 'মৌজা:' : 'Mouza:'} {getLocalizedMouza(item.mouza, language)} (দাগ: {item.dag_number}, {item.proposed_area} শতক)
                          </span>
                        </div>
                      </div>

                      {/* Right: Status Badge & Judicial Operations */}
                      <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
                        <Badge variant={getStageVariant(item.status)} size="sm">
                          {item.status === 'APPROVED'
                            ? (language === 'bn' ? '✓ মঞ্জুর (অনুমোদিত)' : 'APPROVED')
                            : item.status === 'AWAITING_PAYMENT'
                            ? (language === 'bn' ? '⏳ ফি বকেয়া (১,১৫০ ৳)' : '⏳ FEE PENDING (BDT 1,150)')
                            : item.status === 'NEEDS_CORRECTION'
                            ? (language === 'bn' ? '⚠️ সংশোধন তলব' : 'NEEDS CORRECTION')
                            : item.status === 'REJECTED'
                            ? (language === 'bn' ? '✕ নামঞ্জুর (বাতিল)' : 'REJECTED')
                            : (language === 'bn' ? 'শুনানি অপেক্ষমাণ' : 'IN HEARING')}
                        </Badge>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAppId(item.application_id);
                            setAcLandActiveTab('hearing');
                          }}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 bg-gov-primary text-white hover:bg-gov-primary-hover shadow-2xs"
                        >
                          <Scale className="w-3.5 h-3.5 text-emerald-200" />
                          <span>{language === 'bn' ? 'বিচারিক এজলাসে খুলুন' : 'Open in Bench'}</span>
                        </button>

                        {item.status === 'APPROVED' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAppId(item.application_id);
                                setShowCertificateModal(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                              title={language === 'bn' ? 'DCR ও খতিয়ান সরাসরি প্রিন্ট করুন' : 'Print DCR Certificate'}
                            >
                              <Printer className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{language === 'bn' ? 'DCR প্রিন্ট' : 'Print DCR'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAppId(item.application_id);
                                setShowOrderSheetModal(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                              title={language === 'bn' ? 'সহকারী কমিশনার (ভূমি)-এর বিচারিক আদেশনামা' : 'Print Judicial Order Sheet'}
                            >
                              <FileText className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{language === 'bn' ? 'আদেশনামা' : 'Order Sheet'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Judicial Order Remarks */}
                    <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-start gap-2 text-xs">
                      <span className="font-bold text-gov-text text-xs shrink-0 pt-1">
                        {language === 'bn' ? '📌 বিচারিক আদেশের সারসংক্ষেপ:' : '📌 Judicial Order Summary:'}
                      </span>
                      <p className="text-gov-text italic bg-gov-bg rounded-lg px-3 py-2 border border-gov-border/70 w-full text-xs leading-relaxed">
                        "{item.reviewer_comments || item.timeline?.slice(-1)[0]?.note || (language === 'bn' ? 'নথিতে কোনো বিচারিক মন্তব্য লিপিবদ্ধ নেই।' : 'No official remarks recorded.')}"
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Controls */}
          {totalBenchPages > 1 && (
            <div className="mt-5 pt-4 border-t border-gov-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="text-gov-muted">
                {language === 'bn'
                  ? `মোট ${benchFilteredApps.length}টির মধ্যে ${(benchPage - 1) * BENCH_PAGE_SIZE + 1} - ${Math.min(benchPage * BENCH_PAGE_SIZE, benchFilteredApps.length)} নং মামলা প্রদর্শিত`
                  : `Showing ${(benchPage - 1) * BENCH_PAGE_SIZE + 1} to ${Math.min(benchPage * BENCH_PAGE_SIZE, benchFilteredApps.length)} of ${benchFilteredApps.length} cases`}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBenchPage(Math.max(1, benchPage - 1))}
                  disabled={benchPage === 1}
                  className="px-2.5 py-1.5 rounded-lg border border-gov-border bg-gov-surface hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Prev'}</span>
                </button>

                {Array.from({ length: totalBenchPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setBenchPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      benchPage === p
                        ? 'bg-gov-primary text-white shadow-2xs'
                        : 'bg-gov-surface hover:bg-gray-100 text-gov-muted border border-gov-border'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setBenchPage(Math.min(totalBenchPages, benchPage + 1))}
                  disabled={benchPage === totalBenchPages}
                  className="px-2.5 py-1.5 rounded-lg border border-gov-border bg-gov-surface hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-medium"
                >
                  <span>{language === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Printable Certificate Modal (Matching Official Government Format) */}
      {showCertificateModal && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowCertificateModal(false); }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 certificate-print-portal"
        >
          <div className="relative max-w-2xl w-full max-h-[90vh] flex flex-col print:max-h-none print:h-auto print:block">
            {/* Fixed Close Button: Always pinned and visible on screen */}
            <button
              type="button"
              onClick={() => setShowCertificateModal(false)}
              className="absolute top-3.5 right-3.5 z-50 p-2 text-gray-500 hover:text-gray-900 bg-white/95 hover:bg-gray-100 rounded-full shadow-md border border-gray-200 transition-all no-print cursor-pointer flex items-center justify-center hover:scale-105"
              title={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-white rounded-2xl w-full p-5 sm:p-8 shadow-2xl relative border-4 border-gov-primary/20 max-h-[90vh] overflow-y-auto overflow-x-hidden certificate-print-card flex-1">
              {/* Watermark Overlay - strictly clipped to prevent horizontal scrollbars */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] select-none overflow-hidden">
                <span className="text-4xl sm:text-5xl font-extrabold text-gov-primary text-center leading-tight rotate-[-30deg]">
                  {language === 'bn' ? (
                    <>খসড়া ও যাচাইকরণ কপি<br />ভূমি মন্ত্রণালয়, বাংলাদেশ</>
                  ) : (
                    <>DEMO PROTOTYPE ONLY<br />NOT A LEGAL DOCUMENT</>
                  )}
                </span>
              </div>

            {/* Official Looking Document Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-gov-primary">
              <div className="flex justify-center mb-1.5">
                <img
                  src="/images/bdgov-bangla-logo.png"
                  alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
                  className="w-12 h-12 object-contain drop-shadow-xs"
                />
              </div>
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
                <span className="font-mono font-bold text-gov-primary">{language === 'bn' ? toBengaliNumber(activeApp?.tracking_number) : activeApp?.tracking_number}</span>
              </p>
            </div>

            {/* Document Body */}
            <div className="my-6 space-y-4 text-xs text-gray-800">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <span className="text-gray-500 block">{language === 'bn' ? 'মালিক/আবেদনকারী:' : 'Owner / Applicant:'}</span>
                  <span className="font-bold text-sm">{getLocalizedApplicantName(activeApp?.applicant_name, language)}</span>
                  <span className="font-mono text-gray-500 block text-[11px]">{language === 'bn' ? 'জাতীয় পরিচয়পত্র: ' : 'NID: '}{language === 'bn' ? toBengaliNumber(activeApp?.applicant_nid) : activeApp?.applicant_nid}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">{language === 'bn' ? 'স্থান ও মৌজা:' : 'Location & Mouza:'}</span>
                  <span className="font-bold text-sm">
                    {language === 'bn' ? 'বিরুলিয়া (জে.এল. ৪২), সাভার, ঢাকা' : 'Birulia (J.L. 42), Savar, Dhaka'}
                  </span>
                  <span className="text-gray-500 block text-[11px]">
                    {language === 'bn' ? `দাগ নম্বর: ${toBengaliNumber(activeApp?.dag_number)}` : `Dag / Plot No: ${activeApp?.dag_number}`}
                  </span>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নামজারি পূর্ববর্তী মূল খতিয়ান:' : 'Previous Parent Khatian:'}</span>
                  <span className="font-bold font-mono">{language === 'bn' ? 'আর.এস-৫১২' : 'RS-512'}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নতুন সৃষ্ট জমাভাগ খতিয়ান নম্বর:' : 'Newly Created Mutation Khatian No:'}</span>
                  <span className="font-bold font-mono text-gov-primary text-sm">{language === 'bn' ? '১০৪/বিরুলিয়া-২০২৬' : '104/Birulia-2026'}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>{language === 'bn' ? 'নামজারি কৃত জমির পরিমাণ:' : 'Mutated Land Area:'}</span>
                  <span className="font-bold">{language === 'bn' ? `${toBengaliNumber(activeApp?.proposed_area)} শতক (১২.০০ ডেসিমেল)` : `${activeApp?.proposed_area} Decimal`}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold">{language === 'bn' ? 'ডিসিআর (DCR) ফি রশিদ:' : 'DCR Fee Treasury Receipt:'}</span>
                  <div className="text-right">
                    <span className="font-bold font-mono text-emerald-700 block text-xs">
                      {language === 'bn' ? 'পরিশোধিত • ১,১৫০ ৳' : 'PAID • BDT 1,150'}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono block">
                      {language === 'bn' ? 'লেনদেন: ' : 'Txn: '}{activeApp?.payment_txn_id || 'TXN-EKPAY-2026-894120'} ({language === 'bn' ? (activeApp?.payment_method === 'bkash' ? 'বিকাশ অনলাইন ই-চালান' : activeApp?.payment_method === 'nagad' ? 'নগদ অনলাইন ই-চালান' : activeApp?.payment_method === 'echallan' ? 'ট্রেজারি ই-চালান' : activeApp?.payment_method === 'card' ? 'কার্ড অনলাইন পেমেন্ট' : 'বিকাশ অনলাইন ই-চালান') : (activeApp?.payment_method ? `${activeApp.payment_method.toUpperCase()} e-Challan` : 'bKash e-Challan')})
                    </span>
                  </div>
                </div>
              </div>

              {/* Official Verified Treasury Challan Badge */}
              <div className="p-2.5 bg-emerald-50/80 rounded-lg border border-emerald-300 flex items-center justify-between text-[11px] text-emerald-950">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                  <span className="font-bold">
                    {language === 'bn' ? 'ট্রেজারি ই-চালান যাচাইকৃত:' : 'Treasury e-Challan Verified:'}
                  </span>
                  <span className="font-mono font-bold text-[10px] text-emerald-800">
                    {activeApp?.payment_txn_id || 'TXN-EKPAY-2026-894120'}
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 font-semibold font-mono">
                  {language === 'bn' ? 'ভূমি রাজস্ব কোড: ১-৪৬০১-০০০১-২৬৮১' : 'Revenue Code: 1-4601-0001-2681'}
                </span>
              </div>
            </div>

            {/* Signatures & Actions */}
            <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <div className="text-center">
                <div className="font-serif italic text-gray-700 font-bold">
                  {language === 'bn' ? 'সালমা বেগম' : 'Salma Begum'}
                </div>
                <div className="text-[10px]">
                  {language === 'bn' ? 'সহকারী কমিশনার (ভূমি)' : 'Assistant Commissioner (Land)'}
                </div>
                <div className="text-[9px] text-gray-400">
                  {language === 'bn' ? 'সাভার, ঢাকা' : 'Savar, Dhaka'}
                </div>
              </div>

              <div className="no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{language === 'bn' ? 'সনদ প্রিন্ট / PDF সংরক্ষণ করুন' : 'Print / Save as PDF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body
    )}

      {/* Printable Judicial Order Sheet Modal (সহকারী কমিশনার (ভূমি)-এর বিচারিক আদালত ও চূড়ান্ত আদেশনামা) */}
      {showOrderSheetModal && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowOrderSheetModal(false); }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 certificate-print-portal"
        >
          <div className="relative max-w-3xl w-full max-h-[90vh] flex flex-col print:max-h-none print:h-auto print:block">
            {/* Fixed Close Button: Always pinned and visible on screen */}
            <button
              type="button"
              onClick={() => setShowOrderSheetModal(false)}
              className="absolute top-3.5 right-3.5 z-50 p-2 text-gray-500 hover:text-gray-900 bg-white/95 hover:bg-gray-100 rounded-full shadow-md border border-gray-200 transition-all no-print cursor-pointer flex items-center justify-center hover:scale-105"
              title={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-white rounded-2xl w-full p-6 sm:p-9 shadow-2xl relative border-4 border-gov-primary/20 max-h-[90vh] overflow-y-auto overflow-x-hidden certificate-print-card flex-1">
            {/* Watermark Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04] select-none overflow-hidden">
              <span className="text-4xl sm:text-5xl font-extrabold text-gov-primary text-center leading-tight rotate-[-30deg]">
                {language === 'bn' ? (
                  <>অফিসিয়াল বিচারিক নথি<br />সহকারী কমিশনার (ভূমি) এজলাস</>
                ) : (
                  <>OFFICIAL JUDICIAL RECORD<br />AC LAND COURT BENCH</>
                )}
              </span>
            </div>

            {/* Official Order Sheet Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-gov-primary">
              <div className="flex justify-center mb-1.5">
                <img
                  src="/images/bdgov-bangla-logo.png"
                  alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
                  className="w-12 h-12 object-contain drop-shadow-xs"
                />
              </div>
              <div className="text-[11px] font-bold text-gov-primary uppercase tracking-widest">
                {language === 'bn'
                  ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • সহকারী কমিশনার (ভূমি) এর কার্যালয় ও রাজস্ব আদালত'
                  : "Government of the People's Republic of Bangladesh • Office of Assistant Commissioner (Land) & Revenue Court"}
              </div>
              <div className="text-xs text-gov-muted">
                {language === 'bn' ? 'উপজেলা ভূমি অফিস, সাভার, ঢাকা' : 'Upazila Land Office, Savar, Dhaka'}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 pt-1">
                {language === 'bn' ? 'ই-নামজারি ও জমাভাগ মোকদ্দমা বিচারিক আদেশনামা' : 'e-Mutation & Partition Case Judicial Order Sheet'}
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-gov-muted pt-0.5">
                <span>
                  {language === 'bn' ? 'নথি / মিস কেস নং:' : 'Case / Record No:'}{' '}
                  <span className="font-mono font-bold text-gov-primary">{language === 'bn' ? toBengaliNumber(activeApp?.tracking_number) : activeApp?.tracking_number}</span>
                </span>
                <span>•</span>
                <span>
                  {language === 'bn' ? 'চূড়ান্ত আদেশের তারিখ:' : 'Date of Final Order:'}{' '}
                  <span className="font-mono font-bold text-gray-800">
                    {activeApp?.timeline?.slice(-1)[0]?.timestamp
                      ? new Date(activeApp.timeline.slice(-1)[0].timestamp).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })
                      : '১৭ অক্টোবর ২০২৬'}
                  </span>
                </span>
              </div>
            </div>

            {/* Case Particulars Table */}
            <div className="my-5 p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-500 block text-[11px]">{language === 'bn' ? '১. আবেদনকারী / বর্তমান খতিয়ান গ্রহীতা:' : '1. Applicant / New Record Holder:'}</span>
                  <span className="font-bold text-sm text-gray-900">{getLocalizedApplicantName(activeApp?.applicant_name, language)}</span>
                  <span className="font-mono text-gray-500 block text-[11px]">{language === 'bn' ? 'জাতীয় পরিচয়পত্র: ' : 'NID: '}{language === 'bn' ? toBengaliNumber(activeApp?.applicant_nid) : activeApp?.applicant_nid}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">{language === 'bn' ? '২. তপশিলভুক্ত ভূমির তফসিল:' : '2. Schedule of Mutated Land:'}</span>
                  <span className="font-bold text-gray-900">
                    {language === 'bn' ? 'মৌজা: বিরুলিয়া (জে.এল. ৪২), সাভার, ঢাকা' : 'Mouza: Birulia (J.L. 42), Savar, Dhaka'}
                  </span>
                  <span className="text-gray-600 block text-[11px]">
                    {language === 'bn' ? `দাগ নম্বর: ${toBengaliNumber(activeApp?.dag_number)} • পরিমাণ: ${toBengaliNumber(activeApp?.proposed_area)} শতক` : `Plot No: ${activeApp?.dag_number} • Area: ${activeApp?.proposed_area} Decimal`}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-200">
                <div>
                  <span className="text-gray-500 block text-[11px]">{language === 'bn' ? '৩. স্বত্বের দলিল ও পিট রেকর্ড:' : '3. Title Deed & Preceding Record:'}</span>
                  <span className="font-bold text-gray-800">
                    {language === 'bn' ? `সাভার সাব-রেজিস্ট্রি দলিল নং ${toBengaliNumber(activeApp?.deed_number || '3419/2026')}` : `Savar Sub-Registry Deed #${activeApp?.deed_number || '3419/2026'}`}
                  </span>
                  <span className="font-mono text-gray-500 block text-[11px]">
                    {language === 'bn' ? 'মূল খতিয়ান: আর.এস-৫১২' : 'Parent Khatian: RS-512'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">{language === 'bn' ? '৪. ধার্যকৃত ও পরিশোধিত ডি.সি.আর ফি:' : '4. DCR Revenue Fees Settled:'}</span>
                  <span className="font-bold text-emerald-800">
                    {language === 'bn' ? '১,১৫০/- টাকা (ট্রেজারি চালানে পরিশোধিত)' : 'BDT 1,150 (Paid via e-Treasury Challan)'}
                  </span>
                  <span className="font-mono text-gray-500 block text-[11px]">
                    {language === 'bn' ? 'লেনদেন আইডি: ' : 'Txn: '}{activeApp?.payment_txn_id || 'TXN-EKPAY-2026-894120'}
                  </span>
                </div>
              </div>
            </div>

            {/* Formal Judicial Orders Timeline Table */}
            <div className="space-y-3 my-5">
              <div className="text-xs font-bold text-gov-primary uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-4 h-4" />
                <span>{language === 'bn' ? 'সহকারী কমিশনার (ভূমি)-এর বিচারিক এজলাস কার্যবিবরণী ও আদেশনামা:' : 'AC Land Bench Proceedings & Judicial Decree:'}</span>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-200 text-xs">
                {/* Order 1 */}
                <div className="p-3 bg-white">
                  <div className="flex items-center justify-between text-gov-muted text-[11px] mb-1">
                    <span className="font-bold text-gray-900">{language === 'bn' ? 'আদেশ নং ০১ • আবেদন দাখিল ও নথি প্রস্তুত' : 'Order #01 • Lodgment of Mutation Petition'}</span>
                    <span className="font-mono">{language === 'bn' ? 'নথিভুক্ত' : 'FILED'}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'bn'
                      ? 'অনলাইনে আবেদনকারী কর্তৃক ই-নামজারি ও জমাভাগের আবেদন দাখিল করা হলো। দাখিলকৃত জাতীয় পরিচয়পত্র, দলিল ও সংশ্লিষ্ট রেকর্ড প্রাথমিক দৃষ্টিতে গ্রহণযোগ্য হওয়ায় ইউনিয়ন ভূমি সহকারী কর্মকর্তা (নায়েব)-কে সরেজমিন তদন্ত ও প্রতিবেদন প্রেরণের নির্দেশ দেওয়া হলো।'
                      : 'e-Mutation petition received via online portal. The applicant NID, registered deed, and chain of records are preliminarily verified. Union Land Assistant Officer instructed to inspect field boundaries and submit proposal report.'}
                  </p>
                </div>

                {/* Order 2 */}
                <div className="p-3 bg-white">
                  <div className="flex items-center justify-between text-gov-muted text-[11px] mb-1">
                    <span className="font-bold text-gray-900">{language === 'bn' ? 'আদেশ নং ০২ • সরেজমিন তদন্ত প্রতিবেদন পর্যালোচনা' : 'Order #02 • Field Inquiry Report Acceptance'}</span>
                    <span className="font-mono text-emerald-700 font-bold">{language === 'bn' ? 'প্রতিবেদন গৃহীত' : 'REPORT ACCEPTED'}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'bn'
                      ? 'ইউনিয়ন ভূমি সহকারী কর্মকর্তার সরেজমিন তদন্ত প্রতিবেদন নথিভুক্ত হলো। প্রতিবেদনে উল্লেখ রয়েছে যে, আবেদনকারী প্রার্থিত ভূমিতে শান্তিপূর্ণ দখলে আছেন, জমির সীমানা চিহ্নিত এবং উক্ত জমিতে সরকারি স্বার্থ, খাস বা অর্পিত সম্পত্তির কোনো দাবি বা মামলা নেই।'
                      : 'Field inspection report of Union Land Officer reviewed and accepted. Report confirms peaceable possession of applicant, demarcated boundaries, and absence of vested, government khas, or ongoing litigation.'}
                  </p>
                </div>

                {/* Order 3 */}
                <div className="p-3 bg-white">
                  <div className="flex items-center justify-between text-gov-muted text-[11px] mb-1">
                    <span className="font-bold text-gray-900">{language === 'bn' ? 'আদেশ নং ০৩ • ধারা ১৪৩ অনুযায়ী স্বত্ব ও প্রজাস্বত্ব পরীক্ষা' : 'Order #03 • Statutory Title Adjudication (Sec 143)'}</span>
                    <span className="font-mono text-gov-primary font-bold">{language === 'bn' ? 'আইনানুগ শুদ্ধ' : 'TITLE VALID'}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'bn'
                      ? 'রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন, ১৯৫০ এর ১৪৩ ধারা এবং নামজারি নির্দেশিকা অনুযায়ী নথিপত্র পরীক্ষা করা হলো। মূল আর.এস-৫১২ নম্বর খতিয়ানের ধারাবাহিকতায় আবেদনকারীর বৈধ স্বত্ব বহাল রয়েছে এবং কোনো আপত্তি উত্থাপিত হয়নি।'
                      : 'Records adjudicated under Section 143 of The State Acquisition and Tenancy Act, 1950. Continuous chain of ownership from parent RS Khatian 512 verified without any defect or adverse claim.'}
                  </p>
                </div>

                {/* Order 4 - Final Magisterial Decree */}
                <div className="p-3.5 bg-emerald-50/60 border-l-4 border-emerald-600">
                  <div className="flex items-center justify-between text-gov-muted text-[11px] mb-1.5">
                    <span className="font-bold text-emerald-950 text-xs">
                      {language === 'bn' ? 'আদেশ নং ০৪ (চূড়ান্ত রায়) • নামজারি মঞ্জুর ও খতিয়ান সৃজন আদেশ' : 'Order #04 (Final Decree) • Mutation Granted & Khatian Issued'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-bold text-[10px]">
                      {language === 'bn' ? 'মঞ্জুর ও নিষ্পত্তি' : 'APPROVED & SETTLED'}
                    </span>
                  </div>
                  <p className="text-emerald-950 leading-relaxed font-serif text-xs">
                    {language === 'bn'
                      ? `নথি, তদন্ত প্রতিবেদন এবং স্বত্বের ধারাবাহিকতা সন্তোষজনক হওয়ায় আবেদনকারীর অনুকূলে মৌজা বিরুলিয়া, দাগ নং ${toBengaliNumber(activeApp?.dag_number || '1842')}, পরিমাণ ${toBengaliNumber(activeApp?.proposed_area || '12.00')} শতক জমি মূল খতিয়ান নং আর.এস-৫১২ হতে কর্তনপূর্বক নতুন জমাভাগ খতিয়ান নং "১০৪/বিরুলিয়া-২০২৬" প্রস্তুতের চূড়ান্ত আদেশ দেওয়া হলো। ধার্যকৃত সরকারি ফি ১,১৫০/- টাকা সরকারি কোষাগারে জমা নিশ্চিত সাপেক্ষে ডি.সি.আর ও সংশোধিত খতিয়ান অবিলম্বে আবেদনকারীকে সরবরাহ করা হোক। মোকদ্দমাটি নিষ্পত্তি করা হলো।`
                      : `Upon review of inquiry report, title deeds, and undisputed possession, the mutation petition is hereby GRANTED. Ordered that Dag #${activeApp?.dag_number || '1842'} measuring ${activeApp?.proposed_area || '12.00'} Decimals be partitioned from parent RS Khatian 512 and newly recorded as Khatian No. "104/Birulia-2026" in applicant's name. Statutory treasury fee BDT 1,150 being verified, DCR receipt and mutated Khatian are released. Case is hereby closed.`}
                  </p>
                  {activeApp?.reviewer_comments && (
                    <div className="mt-2 pt-2 border-t border-emerald-300/60 text-[11px] text-emerald-900">
                      <span className="font-bold">{language === 'bn' ? 'এজলাস বিচারকের বিশেষ পর্যবেক্ষণ:' : 'Bench Judge Special Observation:'}</span>{' '}
                      <span className="italic">"{getLocalizedReviewerComments(activeApp.reviewer_comments, language)}"</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Official Bench Seals & Digital Signature */}
            <div className="pt-5 border-t-2 border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full border-2 border-emerald-700/40 p-1 bg-white shadow-2xs flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src="/images/bdgov-bangla-logo.png"
                    alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিলমোহর"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-left">
                  <div className="text-[10px] text-gray-500 font-mono">
                    {language === 'bn' ? 'ডিজিটাল ই-সাক্ষী হ্যাশ:' : 'Digital Signature Hash:'}
                  </div>
                  <div className="font-mono text-[9px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                    {language === 'bn' ? 'SHA256: 7f4a...9b18 (যাচাইকৃত বিডি-ল্যান্ড-পিকেআই)' : 'SHA256: 7f4a...9b18 (VERIFIED BD-LAND-PKI)'}
                  </div>
                  <div className="text-[10px] text-emerald-800 font-semibold mt-0.5">
                    ✓ {language === 'bn' ? 'আইনগতভাবে কার্যকারী ডিজিটাল প্রত্যয়ন' : 'Legally Binding Digitally Signed Decree'}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-gray-900 font-bold text-sm">
                  {language === 'bn' ? 'সালমা বেগম' : 'Salma Begum'}
                </div>
                <div className="text-xs font-semibold text-gray-700">
                  {language === 'bn' ? 'সহকারী কমিশনার (ভূমি)' : 'Assistant Commissioner (Land)'}
                </div>
                <div className="text-[10px] text-gray-500">
                  {language === 'bn' ? 'উপজেলা ভূমি অফিস ও রাজস্ব আদালত, সাভার' : 'Upazila Land Office & Revenue Court, Savar'}
                </div>
                <div className="no-print pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{language === 'bn' ? 'আদেশনামা প্রিন্ট / PDF সংরক্ষণ' : 'Print / Save Order Sheet'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body
    )}

      {/* Interactive Civic DCR Payment Gateway Modal (bKash / Nagad / Sonali Bank e-Challan) */}
      {showPaymentModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative max-h-[92vh] flex flex-col border border-gov-border">
            {/* Modal Header: National Civic Identity */}
            <div className="bg-gradient-to-r from-[#0B4D2C] via-[#0F5433] to-[#12663E] text-white p-5 border-b-4 border-[#D4AF37] relative">
              <button
                type="button"
                onClick={() => !isProcessingPayment && setShowPaymentModal(false)}
                disabled={isProcessingPayment}
                className="absolute top-4 right-4 p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#D4AF37] text-[#0B4D2C] flex items-center justify-center font-black text-xs shadow-xs">
                  ৳
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">
                    {language === 'bn' ? 'ই-নামজারি ও ডি.সি.আর রাজস্ব গেটওয়ে' : 'e-Mutation & DCR Treasury Checkout'}
                  </h3>
                  <p className="text-[11px] text-[#E5F3EB]">
                    {language === 'bn' ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • ভূমি মন্ত্রণালয়' : "Government of Bangladesh • Ministry of Land"}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Bill Details Matrix */}
              <div className="p-3.5 bg-gov-bg rounded-xl border border-gov-border space-y-2.5">
                <div className="flex items-center justify-between border-b border-gov-border/60 pb-2">
                  <span className="text-gov-muted">{language === 'bn' ? 'আবেদন ট্র্যাকিং নম্বর:' : 'Application Tracking:'}</span>
                  <span className="font-mono font-bold text-gov-primary">{language === 'bn' ? toBengaliNumber(activeApp?.tracking_number) : activeApp?.tracking_number}</span>
                </div>
                <div className="flex items-center justify-between border-b border-gov-border/60 pb-2">
                  <span className="text-gov-muted">{language === 'bn' ? 'আবেদনকারীর নাম:' : 'Applicant Name:'}</span>
                  <span className="font-bold text-gov-text">{getLocalizedApplicantName(activeApp?.applicant_name, language)}</span>
                </div>
                <div className="space-y-1.5 pt-1 text-[11px]">
                  <div className="flex justify-between text-gov-muted">
                    <span>{language === 'bn' ? '১. খতিয়ান ডেলিভারি ও কোর্ট ফি' : '1. Khatian Delivery & Court Fee'}</span>
                    <span className="font-mono font-bold text-gray-700">{language === 'bn' ? '১০০.০০ ৳' : 'BDT 100.00'}</span>
                  </div>
                  <div className="flex justify-between text-gov-muted">
                    <span>{language === 'bn' ? '২. নামজারি রেকর্ড সংশোধন / জমাভাগ ফি' : '2. Mutation & Record Partition Fee'}</span>
                    <span className="font-mono font-bold text-gray-700">{language === 'bn' ? '১,০০০.০০ ৳' : 'BDT 1,000.00'}</span>
                  </div>
                  <div className="flex justify-between text-gov-muted">
                    <span>{language === 'bn' ? '৩. নোটিশ জারি ও অটোমেশন চার্জ' : '3. Notice & Gateway Service Fee'}</span>
                    <span className="font-mono font-bold text-gray-700">{language === 'bn' ? '৫০.০০ ৳' : 'BDT 50.00'}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gov-border text-xs font-bold">
                    <span className="text-gov-text">{language === 'bn' ? 'সর্বমোট প্রদেয় সরকারি রাজস্ব:' : 'Total Payable Treasury Fee:'}</span>
                    <span className="font-extrabold font-mono text-emerald-700 text-sm">{language === 'bn' ? '১,১৫০.০০ ৳' : 'BDT 1,150.00'}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="font-bold text-gov-text block mb-2">
                  {language === 'bn' ? 'পেমেন্ট মাধ্যম নির্বাচন করুন:' : 'Select Payment Gateway / Method:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {/* bKash */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('bkash');
                      setPaymentPhone('');
                      setPaymentOtp('');
                      setPaymentPin('');
                      setPaymentCardNumber('');
                      setPaymentCardExpiry('');
                      setPaymentCardCvv('');
                      setPaymentChallanNo('');
                      setPaymentError('');
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'bkash'
                        ? 'border-[#E2136E] bg-pink-50 ring-2 ring-[#E2136E]/40 font-bold'
                        : 'border-gov-border hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#E2136E]">bKash</span>
                    <span className="text-[10px] text-gray-600">{language === 'bn' ? 'বিকাশ' : 'Wallet'}</span>
                  </button>

                  {/* Nagad */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('nagad');
                      setPaymentPhone('');
                      setPaymentOtp('');
                      setPaymentPin('');
                      setPaymentCardNumber('');
                      setPaymentCardExpiry('');
                      setPaymentCardCvv('');
                      setPaymentChallanNo('');
                      setPaymentError('');
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'nagad'
                        ? 'border-[#F7941D] bg-orange-50 ring-2 ring-[#F7941D]/40 font-bold'
                        : 'border-gov-border hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#F7941D]">Nagad</span>
                    <span className="text-[10px] text-gray-600">{language === 'bn' ? 'নগদ' : 'Wallet'}</span>
                  </button>

                  {/* Sonali Bank e-Challan */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('echallan');
                      setPaymentPhone('');
                      setPaymentOtp('');
                      setPaymentPin('');
                      setPaymentCardNumber('');
                      setPaymentCardExpiry('');
                      setPaymentCardCvv('');
                      setPaymentChallanNo('');
                      setPaymentError('');
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'echallan'
                        ? 'border-[#0B4D2C] bg-emerald-50 ring-2 ring-[#0B4D2C]/40 font-bold'
                        : 'border-gov-border hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#0B4D2C]">e-Challan</span>
                    <span className="text-[10px] text-gray-600">{language === 'bn' ? 'সোনালী ব্যাংক' : 'Treasury'}</span>
                  </button>

                  {/* Ekpay Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('card');
                      setPaymentPhone('');
                      setPaymentOtp('');
                      setPaymentPin('');
                      setPaymentCardNumber('');
                      setPaymentCardExpiry('');
                      setPaymentCardCvv('');
                      setPaymentChallanNo('');
                      setPaymentError('');
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-gov-primary bg-gov-bg ring-2 ring-gov-primary/40 font-bold'
                        : 'border-gov-border hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-gov-primary">Ekpay</span>
                    <span className="text-[10px] text-gray-600">{language === 'bn' ? 'কার্ড / ব্যাংক' : 'Debit/Credit'}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Interactive Channel Form */}
              <form
                autoComplete="off"
                onSubmit={(e) => e.preventDefault()}
                className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3"
              >
                {/* Anti-credential autofill honeypot traps for browser password managers */}
                <input type="text" name="prevent_autofill_name" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <input type="password" name="prevent_autofill_pwd" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

                {paymentMethod === 'bkash' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#E2136E]">
                        {language === 'bn' ? 'বিকাশ অনলাইন পেমেন্ট (bKash Checkout)' : 'bKash Online Payment Checkout'}
                      </span>
                      <span className="text-[10px] text-gray-500">Ekpay PG</span>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-600 block mb-1">
                        {language === 'bn' ? 'বিকাশ একাউন্ট নম্বর:' : 'bKash Wallet Number:'}
                        <span className="text-rose-500 ml-1 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="bkash_wallet_mobile_no"
                        autoComplete="off"
                        inputMode="tel"
                        data-lpignore="true"
                        data-form-type="other"
                        value={paymentPhone}
                        onChange={(e) => {
                          setPaymentPhone(e.target.value);
                          if (paymentError) setPaymentError('');
                        }}
                        placeholder="01700-000001"
                        className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono font-bold bg-white transition-colors ${
                          paymentError && !paymentPhone ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-gray-600 block mb-1">
                          {language === 'bn' ? 'ওটিপি (যেকোনো ৪ সংখ্যা):' : 'OTP (Any 4 digits):'}
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          name="bkash_verification_otp_code"
                          autoComplete="one-time-code"
                          inputMode="numeric"
                          maxLength={4}
                          data-lpignore="true"
                          data-form-type="other"
                          value={paymentOtp}
                          onChange={(e) => {
                            setPaymentOtp(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="1234"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white transition-colors ${
                            paymentError && !paymentOtp ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-600 block mb-1">
                          {language === 'bn' ? 'পিন নম্বর:' : 'PIN Number:'}
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="password"
                          name="bkash_security_pin_code"
                          autoComplete="new-password"
                          inputMode="numeric"
                          maxLength={5}
                          data-lpignore="true"
                          data-form-type="other"
                          value={paymentPin}
                          onChange={(e) => {
                            setPaymentPin(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="••••"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white transition-colors ${
                            paymentError && !paymentPin ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'nagad' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F7941D]">
                        {language === 'bn' ? 'নগদ ডিজিটাল পেমেন্ট (Nagad Gateway)' : 'Nagad Digital Payment Gateway'}
                      </span>
                      <span className="text-[10px] text-gray-500">Postal Dept.</span>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-600 block mb-1">
                        {language === 'bn' ? 'নগদ একাউন্ট নম্বর:' : 'Nagad Wallet Number:'}
                        <span className="text-rose-500 ml-1 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="nagad_wallet_mobile_no"
                        autoComplete="off"
                        inputMode="tel"
                        data-lpignore="true"
                        data-form-type="other"
                        value={paymentPhone}
                        onChange={(e) => {
                          setPaymentPhone(e.target.value);
                          if (paymentError) setPaymentError('');
                        }}
                        placeholder="01700-000001"
                        className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono font-bold bg-white transition-colors ${
                          paymentError && !paymentPhone ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-gray-600 block mb-1">
                          {language === 'bn' ? 'যাচাইকরণ ওটিপি:' : 'Verification OTP:'}
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          name="nagad_verification_otp_code"
                          autoComplete="one-time-code"
                          inputMode="numeric"
                          maxLength={4}
                          data-lpignore="true"
                          data-form-type="other"
                          value={paymentOtp}
                          onChange={(e) => {
                            setPaymentOtp(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="4321"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white transition-colors ${
                            paymentError && !paymentOtp ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-600 block mb-1">
                          {language === 'bn' ? 'নগদ পিন:' : 'Nagad PIN:'}
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="password"
                          name="nagad_security_pin_code"
                          autoComplete="new-password"
                          inputMode="numeric"
                          maxLength={5}
                          data-lpignore="true"
                          data-form-type="other"
                          value={paymentPin}
                          onChange={(e) => {
                            setPaymentPin(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="••••"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white transition-colors ${
                            paymentError && !paymentPin ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'echallan' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0B4D2C]">
                        {language === 'bn' ? 'সোনালী ব্যাংক অটোমেটেড ই-চালান (A-Challan)' : 'Sonali Bank Automated e-Challan (A-Challan)'}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">Treasury 1-4601-0001-2681</span>
                    </div>
                    <div className="p-2.5 bg-white rounded-lg border border-emerald-200 text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{language === 'bn' ? 'অর্থ মন্ত্রণালয় কোড:' : 'Ministry of Finance Code:'}</span>
                        <span className="font-mono font-bold text-gray-800">1-4601-0001-2681</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{language === 'bn' ? 'জমার খাত:' : 'Deposit Head:'}</span>
                        <span className="font-semibold text-gray-800">
                          {language === 'bn' ? 'ভূমি রাজস্ব ও ই-নামজারি ডি.সি.আর ফি' : 'Land Revenue & e-Mutation DCR Fee'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{language === 'bn' ? 'ব্যাংক শাখা:' : 'Bank Branch:'}</span>
                        <span className="font-medium text-gray-800">
                          {language === 'bn' ? 'সোনালী ব্যাংক, সাভার করপোরেট শাখা' : 'Sonali Bank, Savar Corporate Branch'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-600 block mb-1">
                        {language === 'bn' ? 'ট্রেজারি ই-চালান / স্ক্রোল নম্বর:' : 'Treasury e-Challan / Scroll No:'}
                        <span className="text-rose-500 ml-1 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="echallan_deposit_scroll_no"
                        autoComplete="off"
                        data-lpignore="true"
                        data-form-type="other"
                        value={paymentChallanNo}
                        onChange={(e) => {
                          setPaymentChallanNo(e.target.value);
                          if (paymentError) setPaymentError('');
                        }}
                        placeholder="ECH-2026-894120"
                        className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono font-bold bg-white transition-colors ${
                          paymentError && !paymentChallanNo ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gov-primary">
                        {language === 'bn' ? 'একপে ভিসা / মাস্টারকার্ড (Ekpay PG)' : 'Ekpay Visa / MasterCard (Ekpay PG)'}
                      </span>
                      <span className="text-[10px] text-gray-500">256-Bit SSL</span>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-600 block mb-1">
                        {language === 'bn' ? 'কার্ড নম্বর:' : 'Card Number:'}
                        <span className="text-rose-500 ml-1 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="ekpay_card_pan_no"
                        autoComplete="off"
                        data-lpignore="true"
                        data-form-type="other"
                        value={paymentCardNumber}
                        onChange={(e) => {
                          setPaymentCardNumber(e.target.value);
                          if (paymentError) setPaymentError('');
                        }}
                        placeholder="9876 •••• •••• 4210"
                        className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono bg-white font-bold transition-colors ${
                          paymentError && !paymentCardNumber ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <label className="text-gray-600 block mb-1">
                          {language === 'bn' ? 'মেয়াদ:' : 'Expiry:'}
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          name="ekpay_card_exp_date"
                          autoComplete="off"
                          maxLength={5}
                          value={paymentCardExpiry}
                          onChange={(e) => {
                            setPaymentCardExpiry(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="12/28"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white font-bold transition-colors ${
                            paymentError && !paymentCardExpiry ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-gray-600 block mb-1">
                          CVV:
                          <span className="text-rose-500 ml-1 font-bold">*</span>
                        </label>
                        <input
                          type="password"
                          name="ekpay_card_cvv_no"
                          autoComplete="new-password"
                          maxLength={4}
                          value={paymentCardCvv}
                          onChange={(e) => {
                            setPaymentCardCvv(e.target.value);
                            if (paymentError) setPaymentError('');
                          }}
                          placeholder="•••"
                          className={`w-full px-3 py-1.5 border rounded-lg text-xs font-mono text-center bg-white font-bold transition-colors ${
                            paymentError && !paymentCardCvv ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-gray-300'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </form>

              {/* Validation Error Banner */}
              {paymentError && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-lg text-xs font-bold text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              {/* Sandbox Security Notice */}
              <div className="flex items-start gap-2 p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-[11px] text-emerald-900">
                <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p className="leading-tight">
                  {language === 'bn'
                    ? 'এটি টেরাট্রাস্ট ইকোসিস্টেমের লাইভ ইন্টারেক্টিভ পেমেন্ট স্যান্ডবক্স। আপনার কোনো আসল অর্থ কাটা হবে না। সরকারি ১,১৫০/- টাকা রাজস্ব জমার সিমুলেশন সম্পন্ন হবে।'
                    : 'This is an authentic simulated sandbox connected to the Land Revenue settlement engine. No real funds are deducted.'}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-gray-50 border-t border-gov-border flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleValidateAndPay}
                disabled={isProcessingPayment}
                className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-700 to-gov-primary hover:from-emerald-800 hover:to-gov-primary-hover text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessingPayment ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>{language === 'bn' ? 'ট্রেজারি চালান তৈরি হচ্ছে...' : 'Processing Treasury Challan...'}</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                    <span>{language === 'bn' ? '১,১৫০ ৳ পরিশোধ নিশ্চিত করুন' : 'Confirm Payment • BDT 1,150'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleInstantTestPay}
                disabled={isProcessingPayment}
                className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-xl shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>⚡ {language === 'bn' ? '১-ক্লিক টেস্ট পেমেন্ট' : '1-Click Instant Test Pay'}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* New Mutation Application Modal */}
      {/* New Mutation Application Modal - Real-life Government Compliant */}
      {showNewModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto border border-[#CFE0D5]">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header with National Crest & Auto-Fill Demo */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-[#CFE0D5]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5] flex items-center gap-1">
                    <Landmark className="w-3 h-3 text-[#0F5433]" />
                    <span>{language === 'bn' ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • ভূমি মন্ত্রণালয়' : 'Government of Bangladesh • Ministry of Land'}</span>
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-gray-900">
                  {language === 'bn' ? 'স্মার্ট ই-নামজারি ও জমাভাগ আবেদন দাখিল' : 'Smart e-Mutation Application Filing'}
                </h2>
                <p className="text-xs text-[#526659] mt-0.5">
                  {language === 'bn'
                    ? 'দলিল নিবন্ধন, জরিপ খতিয়ান ও মালিকানার সূত্র যাচাই সাপেক্ষে ডিজিটাল নামজারি ফর্ম।'
                    : 'Statutory e-Mutation filing with real-time deed linkage, schedule verification & audit trail.'}
                </p>
              </div>

              {/* 1-Click Auto-Fill Demo Button */}
              <button
                type="button"
                onClick={handleAutoFillRealisticData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E5F3EB] hover:bg-[#0F5433] text-[#0F5433] hover:text-white rounded-xl text-xs font-bold transition-all shadow-2xs border border-[#CFE0D5] cursor-pointer self-start sm:self-center"
                title={language === 'bn' ? 'ডেমো উপস্থাপনার জন্য বাস্তবসম্মত তথ্য দিয়ে পূরণ করুন' : 'Auto-fill realistic Bangladesh land data for demo'}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{language === 'bn' ? '১-ক্লিকে নমুনা পূরণ' : '1-Click Auto-Fill Demo'}</span>
              </button>
            </div>

            {/* 4 Interactive Step Pills */}
            <div className="grid grid-cols-4 gap-1.5 bg-[#F4FAF6] p-1.5 rounded-xl border border-[#CFE0D5] text-xs font-bold mb-4">
              <button
                type="button"
                onClick={() => setFormActiveStep(1)}
                className={`py-1.5 px-1 sm:px-2 rounded-lg text-center transition-all cursor-pointer text-[11px] sm:text-xs truncate ${
                  formActiveStep === 1 ? 'bg-[#0F5433] text-white shadow-2xs' : 'text-[#526659] hover:bg-white'
                }`}
              >
                <span>১. {language === 'bn' ? 'আবেদনকারী' : 'Applicant'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormActiveStep(2)}
                className={`py-1.5 px-1 sm:px-2 rounded-lg text-center transition-all cursor-pointer text-[11px] sm:text-xs truncate ${
                  formActiveStep === 2 ? 'bg-[#0F5433] text-white shadow-2xs' : 'text-[#526659] hover:bg-white'
                }`}
              >
                <span>২. {language === 'bn' ? 'দলিল ও দাতা' : 'Deed & Seller'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormActiveStep(3)}
                className={`py-1.5 px-1 sm:px-2 rounded-lg text-center transition-all cursor-pointer text-[11px] sm:text-xs truncate ${
                  formActiveStep === 3 ? 'bg-[#0F5433] text-white shadow-2xs' : 'text-[#526659] hover:bg-white'
                }`}
              >
                <span>৩. {language === 'bn' ? 'জমির তফসিল' : 'Schedule'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormActiveStep(4)}
                className={`py-1.5 px-1 sm:px-2 rounded-lg text-center transition-all cursor-pointer text-[11px] sm:text-xs truncate ${
                  formActiveStep === 4 ? 'bg-[#0F5433] text-white shadow-2xs' : 'text-[#526659] hover:bg-white'
                }`}
              >
                <span>৪. {language === 'bn' ? 'সংযুক্তি ও ফি' : 'Docs & Fees'}</span>
              </button>
            </div>

            <form onSubmit={handleCreateNewApplication} className="space-y-4 text-xs">
              {/* STEP 1: Applicant Identification */}
              {formActiveStep === 1 && (
                <div className="space-y-3 bg-[#FAFDFB] p-4 rounded-xl border border-[#CFE0D5]">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-xs pb-1 border-b border-[#E5F0E8]">
                    <User className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'আবেদনকারীর তথ্য ও ভেরিফিকেশন' : 'Applicant Identity & Verification'}</span>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'আবেদনকারীর পূর্ণ নাম' : 'Applicant Full Name'}
                    </label>
                    <input
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder={language === 'bn' ? 'যেমন: মোছাঃ ফারহানা ইসলাম' : 'e.g. Farhana Islam'}
                      required
                      className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg focus:ring-2 focus:ring-[#0F5433]/30 text-gray-800 bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'পিতা / স্বামীর নাম' : 'Father / Husband Name'}
                    </label>
                    <input
                      type="text"
                      value={applicantFatherName}
                      onChange={(e) => setApplicantFatherName(e.target.value)}
                      placeholder={language === 'bn' ? 'যেমন: মরহুম আব্দুল জলিল' : 'e.g. Late Abdul Jalil'}
                      className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg focus:ring-2 focus:ring-[#0F5433]/30 text-gray-800 bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'জাতীয় পরিচয়পত্র (NID)' : 'National ID (NID)'}
                      </label>
                      <input
                        type="text"
                        value={applicantNid}
                        onChange={(e) => setApplicantNid(e.target.value)}
                        placeholder="SYNTH-NID-1985010203"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'মোবাইল নম্বর (SMS/OTP এর জন্য)' : 'Mobile Number (SMS/OTP Alerts)'}
                      </label>
                      <input
                        type="text"
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="01711-234567"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'মালিকানা অর্জনের সূত্র' : 'Source of Ownership Acquisition'}
                    </label>
                    <select
                      value={ownershipSource}
                      onChange={(e) => setOwnershipSource(e.target.value)}
                      className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg focus:ring-2 focus:ring-[#0F5433]/30 text-gray-800 bg-white cursor-pointer font-medium"
                    >
                      <option value="PURCHASE">
                        {language === 'bn' ? 'ক্রয় (Purchase / সাফ-কবলা দলিল)' : 'Purchase (Saf-Kabala Deed)'}
                      </option>
                      <option value="INHERITANCE">
                        {language === 'bn' ? 'ওয়ারিশ (Inheritance / উত্তরাধিকার সূত্রে)' : 'Inheritance / Succession'}
                      </option>
                      <option value="GIFT_HEBA">
                        {language === 'bn' ? 'হেবা / দান (Gift / Heba Deed)' : 'Gift / Heba Bil Ewaz'}
                      </option>
                      <option value="DECREE">
                        {language === 'bn' ? 'আদালতের ডিক্রি / নিলাম (Court Decree)' : 'Court Decree / Auction'}
                      </option>
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 2: Deed & Transferor Details */}
              {formActiveStep === 2 && (
                <div className="space-y-3 bg-[#FAFDFB] p-4 rounded-xl border border-[#CFE0D5]">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-xs pb-1 border-b border-[#E5F0E8]">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'রেজিস্ট্রিকৃত দলিলের বিবরণ ও দাতা' : 'Deed Registration & Transferor Details'}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'মূল রেজিস্ট্রিকৃত দলিল নম্বর' : 'Registered Deed Number'}
                      </label>
                      <input
                        type="text"
                        value={deedNumber}
                        onChange={(e) => setDeedNumber(e.target.value)}
                        placeholder="DEED-2026-4401"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'রেজিস্ট্রেশনের তারিখ' : 'Registration Date'}
                      </label>
                      <input
                        type="date"
                        value={deedDate}
                        onChange={(e) => setDeedDate(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'সাব-রেজিস্ট্রি অফিস' : 'Sub-Registry Office'}
                      </label>
                      <input
                        type="text"
                        value={subRegistryOffice}
                        onChange={(e) => setSubRegistryOffice(e.target.value)}
                        placeholder={language === 'bn' ? 'সাভার সাব-রেজিস্ট্রি অফিস' : 'Savar Sub-Registry Office'}
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'দাতা / সাবেক মালিকের নাম' : 'Transferor / Previous Owner Name'}
                      </label>
                      <input
                        type="text"
                        value={sellerName}
                        onChange={(e) => setSellerName(e.target.value)}
                        placeholder={language === 'bn' ? 'যেমন: মোঃ একরামুল হক' : 'e.g. Md. Ekramul Haque'}
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-900 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>
                      {language === 'bn'
                        ? 'স্মার্ট ই-নামজারি ইঞ্জিন এই দলিল নম্বরের ভিত্তিতে সাব-রেজিস্ট্রির ডেটাবেজ ও ক্রিপ্টোগ্রাফিক হ্যাশ লেজারের সাথে রিয়েল-টাইমে মিল পরীক্ষা করবে।'
                        : 'The e-Mutation engine will automatically cross-check this deed with the Sub-Registry database and cryptographic hash ledger.'}
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 3: Land Schedule & Boundaries */}
              {formActiveStep === 3 && (
                <div className="space-y-3 bg-[#FAFDFB] p-4 rounded-xl border border-[#CFE0D5]">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-xs pb-1 border-b border-[#E5F0E8]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'জমির তফসিল ও ভৌগোলিক অবস্থান' : 'Land Schedule & Geographic Boundaries'}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'জেলা' : 'District'}
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="ঢাকা"
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'উপজেলা / সার্কেল' : 'Upazila / Circle'}
                      </label>
                      <input
                        type="text"
                        value={upazila}
                        onChange={(e) => setUpazila(e.target.value)}
                        placeholder="সাভার"
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'মৌজা' : 'Mouza'}
                      </label>
                      <input
                        type="text"
                        value={mouza}
                        onChange={(e) => setMouza(e.target.value)}
                        placeholder={language === 'bn' ? 'বিরুলিয়া' : 'Birulia'}
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'জেএল নম্বর (JL #)' : 'JL Number'}
                      </label>
                      <input
                        type="text"
                        value={jlNumber}
                        onChange={(e) => setJlNumber(e.target.value)}
                        placeholder="42"
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'জরিপের প্রকার' : 'Survey Type'}
                      </label>
                      <select
                        value={surveyType}
                        onChange={(e) => setSurveyType(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white font-medium cursor-pointer"
                      >
                        <option value="RS">RS (১৯৬২)</option>
                        <option value="BS">BS (২০১৫)</option>
                        <option value="CS">CS (১৮৮৮)</option>
                        <option value="SA">SA (১৯৫৬)</option>
                        <option value="CITY">সিটি জরিপ</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'মূল খতিয়ান নম্বর' : 'Target Khatian #'}
                      </label>
                      <input
                        type="text"
                        value={khatianNumber}
                        onChange={(e) => setKhatianNumber(e.target.value)}
                        placeholder="512"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'দাগ নম্বর (Plot #)' : 'Dag / Plot #'}
                      </label>
                      <input
                        type="text"
                        value={dagNumber}
                        onChange={(e) => setDagNumber(e.target.value)}
                        placeholder="205"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1 text-gray-700">
                        {language === 'bn' ? 'প্রস্তাবিত জমি (শতক)' : 'Proposed Area (Decimal)'}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={proposedArea}
                        onChange={(e) => setProposedArea(parseFloat(e.target.value) || 0)}
                        placeholder="12.00"
                        required
                        className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg font-mono text-gray-800 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'জমির শ্রেণি' : 'Land Classification'}
                    </label>
                    <input
                      type="text"
                      value={landType}
                      onChange={(e) => setLandType(e.target.value)}
                      placeholder={language === 'bn' ? 'নাল / ভিটি / বাণিজ্যিক' : 'Agricultural / Commercial'}
                      className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-gray-700">
                      {language === 'bn' ? 'জমির চৌহদ্দি (সীমানা বিবরণ)' : 'Boundaries (North, South, East, West)'}
                    </label>
                    <input
                      type="text"
                      value={boundaries}
                      onChange={(e) => setBoundaries(e.target.value)}
                      placeholder={language === 'bn' ? 'উত্তরে: রাস্তা, দক্ষিণে: রহিম, পূর্বে: নিজ দাগ, পশ্চিমে: খাল' : 'North: Road, South: Rahim, East: Plot 206, West: Canal'}
                      className="w-full px-3 py-2 border border-[#CFE0D5] rounded-lg text-gray-800 bg-white text-xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 4: Document Attachments & Fees */}
              {formActiveStep === 4 && (
                <div className="space-y-3 bg-[#FAFDFB] p-4 rounded-xl border border-[#CFE0D5]">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F5433] text-xs pb-1 border-b border-[#E5F0E8]">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'প্রয়োজনীয় কাগজপত্র সংযুক্তি ও কোর্ট ফি' : 'Required Documents & Statutory Fees'}</span>
                  </div>

                  {/* Attached Documents Grid */}
                  <div className="space-y-2">
                    <div className="p-2.5 bg-white border border-[#CFE0D5] rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-red-50 text-red-700 flex items-center justify-center font-bold text-[10px]">
                          PDF
                        </div>
                        <div>
                          <div className="font-bold text-[#1C2E24] text-[11px]">
                            {language === 'bn' ? 'মূল রেজিস্ট্রিকৃত দলিলের স্ক্যান কপি' : 'Certified Registered Deed Scan'}
                          </div>
                          <div className="text-[10px] font-mono text-[#526659]">DEED_SCAN_2026_4401.pdf (608 KB)</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Check className="w-3 h-3" />
                        <span>{language === 'bn' ? 'সংযুক্ত' : 'Attached'}</span>
                      </span>
                    </div>

                    <div className="p-2.5 bg-white border border-[#CFE0D5] rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                          PDF
                        </div>
                        <div>
                          <div className="font-bold text-[#1C2E24] text-[11px]">
                            {language === 'bn' ? 'হালনাগাদ ১৪৩১ সনের ভূমি উন্নয়ন কর দাখিলা' : 'Up-to-date Land Tax Clearance (Dakhila)'}
                          </div>
                          <div className="text-[10px] font-mono text-[#526659]">DAKHILA_1431_CLEARANCE.pdf (320 KB)</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Check className="w-3 h-3" />
                        <span>{language === 'bn' ? 'সংযুক্ত' : 'Attached'}</span>
                      </span>
                    </div>

                    <div className="p-2.5 bg-white border border-[#CFE0D5] rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                          PDF
                        </div>
                        <div>
                          <div className="font-bold text-[#1C2E24] text-[11px]">
                            {language === 'bn' ? 'মূল জরিপ খতিয়ান / পর্চার কপি' : 'Certified Survey Khatian / Porcha'}
                          </div>
                          <div className="text-[10px] font-mono text-[#526659]">PORCHA_RS_512.pdf (450 KB)</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Check className="w-3 h-3" />
                        <span>{language === 'bn' ? 'সংযুক্ত' : 'Attached'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Statutory Fees Notice */}
                  <div className="p-3 bg-[#E5F3EB] rounded-xl border border-[#CFE0D5] text-[11px] text-[#0F5433] space-y-1">
                    <div className="font-bold flex items-center justify-between">
                      <span>{language === 'bn' ? 'সরকারি প্রারম্ভিক আবেদন ফি বিবরণ:' : 'Statutory Application Fee Breakdown:'}</span>
                      <span className="font-mono text-xs font-black">{language === 'bn' ? '৭০/- টাকা' : 'BDT 70'}</span>
                    </div>
                    <div className="text-[10px] text-[#526659] flex justify-between">
                      <span>{language === 'bn' ? '• কোর্ট ফি: ২০/- টাকা + নোটিশ জারি ফি: ৫০/- টাকা' : '• Court Fee: BDT 20 + Notice Fee: BDT 50'}</span>
                      <span>{language === 'bn' ? '(ডিজিটাল দাখিলে অন্তর্ভুক্ত)' : '(Included Online)'}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 pt-1 border-t border-[#CFE0D5]">
                      {language === 'bn'
                        ? '* সহকারী কমিশনার (ভূমি) কর্তৃক চূড়ান্ত অনুমোদনের পর খতিয়ান ও ডিএইচআর ফি বাবদ ১,১০০/- টাকা প্রদেয় হবে।'
                        : '* DCR and Khatian delivery fee of BDT 1,100 is payable only after final approval by AC Land.'}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Controls & Submit */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#CFE0D5]">
                <div>
                  {formActiveStep > 1 && (
                    <button
                      type="button"
                      onClick={() => setFormActiveStep((prev) => Math.max(prev - 1, 1))}
                      className="px-3.5 py-1.5 border border-[#CFE0D5] rounded-xl text-[#0F5433] font-bold hover:bg-[#E5F3EB] cursor-pointer transition-colors inline-flex items-center gap-1 text-xs"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'আগের ধাপ' : 'Previous'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewModal(false)}
                    className="px-4 py-1.5 border border-[#CFE0D5] rounded-xl text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors text-xs font-semibold"
                  >
                    {language === 'bn' ? 'বাতিল' : 'Cancel'}
                  </button>

                  {formActiveStep < 4 ? (
                    <button
                      type="button"
                      onClick={() => setFormActiveStep((prev) => Math.min(prev + 1, 4))}
                      className="px-4 py-1.5 bg-[#0F5433] hover:bg-[#0a3a23] text-white font-bold rounded-xl shadow-xs cursor-pointer transition-colors inline-flex items-center gap-1 text-xs"
                    >
                      <span>{language === 'bn' ? 'পরবর্তী ধাপ' : 'Next Step'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmittingApp}
                      className="px-5 py-2 bg-gradient-to-r from-emerald-700 to-[#0F5433] hover:from-emerald-800 hover:to-[#0a3a23] text-white font-black rounded-xl shadow-md cursor-pointer transition-all inline-flex items-center gap-2 text-xs disabled:opacity-50"
                    >
                      {isSubmittingApp ? (
                        <>
                          <Clock className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'দাখিল ও যাচাই হচ্ছে...' : 'Submitting & Verifying...'}</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{language === 'bn' ? 'আবেদন দাখিল সম্পন্ন করুন' : 'Submit Application Now'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Citizen Cancel / Withdrawal Confirmation Modal */}
      {showCancelModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {language === 'bn' ? 'আবেদন প্রত্যাহার ও বাতিল' : 'Withdraw & Cancel Application'}
                </h3>
                <p className="text-xs text-gray-500 font-mono">
                  {activeApp?.tracking_number}
                </p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {language === 'bn'
                ? `আপনি কি নিশ্চিত যে এই আবেদনটি প্রত্যাহার করতে চান? এটি প্রত্যাহার করলে ভূমি কর্মকর্তা এবং সহকারী কমিশনার (ভূমি)-এর ডেক্স ও সক্রিয় হিস্ট্রি থেকে আবেদনটি স্বয়ংক্রিয়ভাবে মুছে যাবে।`
                : `Are you sure you want to withdraw application ${activeApp?.tracking_number}? Withdrawing will permanently remove this case from all officer dockets and active queues.`}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                disabled={isCancellingApp}
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-xs font-semibold cursor-pointer transition-colors"
              >
                {language === 'bn' ? 'বাতিল নয় (রাখুন)' : 'Keep Application'}
              </button>
              <button
                type="button"
                disabled={isCancellingApp}
                onClick={handleCancelApplication}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                {isCancellingApp ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>{language === 'bn' ? 'মুছে ফেলা হচ্ছে...' : 'Withdrawing...'}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'হ্যাঁ, প্রত্যাহার করুন' : 'Confirm Withdrawal'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Correction & Resubmission Modal */}
      {showCorrectionModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl relative border border-amber-300 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowCorrectionModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 pb-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <FileEdit className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {language === 'bn' ? 'নামজারি আবেদন সংশোধন ও পুনঃদাখিল' : 'Edit & Resubmit Mutation Application'}
                </h3>
                <p className="text-[11px] text-gov-muted font-mono">
                  {activeApp?.tracking_number}
                </p>
              </div>
            </div>

            {/* Officer Objection Highlight */}
            <div className="my-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{language === 'bn' ? 'কর্মকর্তার আপত্তি / চাহিত সংশোধন:' : 'Officer Objection / Requested Correction:'}</span>
              </span>
              <p className="text-gray-800 italic pl-5">
                "{activeApp?.reviewer_comments || activeApp?.timeline?.slice(-1)[0]?.note || (language === 'bn' ? 'তথ্য ও নথিতে গড়মিল থাকায় সংশোধনের নির্দেশ।' : 'Discrepancy detected in submitted documents.')}"
              </p>
            </div>

            <form onSubmit={handleResubmitCorrection} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  {language === 'bn' ? 'আবেদনকারীর নাম (সংশোধিত)' : 'Applicant Name (Corrected)'}
                </label>
                <input
                  type="text"
                  value={editApplicantName}
                  onChange={(e) => setEditApplicantName(e.target.value)}
                  placeholder={language === 'bn' ? 'যেমন: মোছাঃ ফারহানা ইসলাম' : 'e.g. Farhana Islam'}
                  required
                  className="w-full px-3 py-2 border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gray-800 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'দলিল নম্বর' : 'Deed Number'}
                  </label>
                  <input
                    type="text"
                    value={editDeedNumber}
                    onChange={(e) => setEditDeedNumber(e.target.value)}
                    placeholder="DEED-2026-4401"
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono text-gray-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'প্রস্তাবিত জমি (শতক)' : 'Proposed Land Area (Decimal)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editProposedArea}
                    onChange={(e) => setEditProposedArea(parseFloat(e.target.value) || 0)}
                    placeholder="12.00"
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono text-gray-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'খতিয়ান নম্বর' : 'Khatian Number'}
                  </label>
                  <input
                    type="text"
                    value={editKhatianNumber}
                    onChange={(e) => setEditKhatianNumber(e.target.value)}
                    placeholder="512"
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono text-gray-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'দাগ নম্বর' : 'Dag (Plot) Number'}
                  </label>
                  <input
                    type="text"
                    value={editDagNumber}
                    onChange={(e) => setEditDagNumber(e.target.value)}
                    placeholder="205"
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  {language === 'bn' ? 'নাগরিকের সংশোধনী বিবরণ / ব্যাখ্যা' : 'Correction Remarks / Explanation'}
                </label>
                <textarea
                  rows={2}
                  value={editExplanation}
                  onChange={(e) => setEditExplanation(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'কর্মকর্তার আপত্তি অনুযায়ী কী কী সংশোধন করা হয়েছে তা সংক্ষেপে উল্লেখ করুন...'
                      : 'Briefly note what corrections have been made (e.g. Corrected spelling, attached revised deed)...'
                  }
                  className="w-full px-3 py-2 border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gray-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCorrectionModal(false)}
                  disabled={isResubmittingCorrection}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-xs font-semibold cursor-pointer"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isResubmittingCorrection}
                  className="px-5 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isResubmittingCorrection ? (
                    <>
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>{language === 'bn' ? 'দাখিল হচ্ছে...' : 'Resubmitting...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'সংশোধিত তথ্য পুনঃদাখিল করুন' : 'Save & Resubmit Application'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Interactive Official Document Inspector Modal */}
      {previewingDoc && activeApp && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#CFE0D5] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#0B4D2C] to-[#0F5433] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold text-xs">
                  {previewingDoc.type === 'DEED' ? '📜' : previewingDoc.type === 'DAKHILA' ? '🧾' : '📋'}
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-wide flex items-center gap-2">
                    <span>{previewingDoc.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-100 font-mono border border-emerald-400/30">
                      {previewingDoc.filename}
                    </span>
                  </h3>
                  <p className="text-[11px] text-emerald-100/80">
                    {language === 'bn'
                      ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • ডিজিটাল ভূমি রেকর্ড ও প্রমাণক যাচাইকরণ'
                      : 'Government of Bangladesh • Digital Land Record & Evidence Inspector'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-emerald-100 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document Body (Simulating Authentic Certified Document) */}
            <div className="p-6 overflow-y-auto space-y-5 bg-[#FAFDFB]">
              {/* Document Certificate Banner */}
              <div className="p-4 bg-white rounded-xl border border-[#CFE0D5] shadow-2xs space-y-3 relative overflow-hidden">
                <div className="absolute right-4 top-4 opacity-10 pointer-events-none">
                  <Landmark className="w-32 h-32 text-[#0F5433]" />
                </div>
                <div className="flex items-center justify-between border-b border-[#E5F0E8] pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#0F5433] uppercase tracking-wider block">
                      {language === 'bn' ? 'ডিজিটাল সত্যায়িত অনুলিপি' : 'Certified Digital Record'}
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      {previewingDoc.type === 'DEED'
                        ? (language === 'bn' ? 'রেজিস্ট্রিকৃত সাফ-কবলা দলিল ও হস্তান্তর রেকর্ড' : 'Saf-Kabala Registered Deed & Transfer Record')
                        : previewingDoc.type === 'DAKHILA'
                        ? (language === 'bn' ? 'ভূমি উন্নয়ন কর পরিশোধ দাখিলা (ফরম ১০৭৭)' : 'Land Development Tax Dakhila (Form 1077)')
                        : (language === 'bn' ? 'জরিপ খতিয়ান / পর্চার অনলাইন সার্টিফাইড প্রতিলিপি' : 'Certified Online Survey Khatian Porcha Record')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-gray-500 block">{language === 'bn' ? 'রেফারেন্স:' : 'Ref:'}</span>
                    <span className="font-mono font-bold text-xs text-[#0F5433]">{previewingDoc.reference}</span>
                  </div>
                </div>

                {/* Specific Document Data Grid */}
                {previewingDoc.type === 'DEED' && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'দলিল নম্বর' : 'Deed Number'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.deed_number}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'রেজিস্ট্রেশনের তারিখ' : 'Date of Reg.'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.deed_date || '2024-03-15'}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'সাব-রেজিস্ট্রি অফিস' : 'Sub-Registry'}</span>
                        <span className="font-semibold text-gray-900">{activeApp.sub_registry_office || 'সাভার, ঢাকা'}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'গ্রহীতা / ক্রেতা' : 'Buyer / Transferee'}</span>
                        <span className="font-bold text-emerald-800">{getLocalizedApplicantName(activeApp.applicant_name, language)}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'দাতা / বিক্রেতা' : 'Seller / Transferor'}</span>
                        <span className="font-bold text-gray-900">{activeApp.seller_name || 'মোঃ একরামুল হক'}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'জমির পরিমাণ' : 'Deed Area'}</span>
                        <span className="font-black text-[#0F5433]">{activeApp.proposed_area} শতক</span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{language === 'bn' ? 'সাব-রেজিস্ট্রি সেন্ট্রাল ডাটাবেজে স্ট্যাম্প ডিউটি ও ভ্যাট পরিশোধিত পাওয়া গেছে।' : 'Stamp duty and registration fees verified against Central Sub-Registry Registry.'}</span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-emerald-900 bg-white px-2 py-0.5 rounded border border-emerald-300 shrink-0">
                        VERIFIED_HASH_9F2A
                      </span>
                    </div>
                  </div>
                )}

                {previewingDoc.type === 'DAKHILA' && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'আদায় সন' : 'Tax Year'}</span>
                        <span className="font-bold text-gray-900">১৪৩১ বঙ্গাব্দ (২০২৪-২৫)</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'হোল্ডিং / খতিয়ান নম্বর' : 'Holding / Khatian'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.target_khatian_number}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'মৌজা ও জেএল' : 'Mouza & JL'}</span>
                        <span className="font-semibold text-gray-900">{activeApp.mouza} (৪২)</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'জমির পরিমাণ' : 'Taxed Land'}</span>
                        <span className="font-black text-[#0F5433]">{activeApp.proposed_area} শতক</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'পরিশোধিত কর' : 'Tax Paid'}</span>
                        <span className="font-bold text-gray-900">১২০/- টাকা</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'দাখিলা স্ট্যাটাস' : 'Status'}</span>
                        <span className="font-bold text-emerald-700">{language === 'bn' ? 'হালনাগাদ পরিশোধিত' : 'Up-to-Date Paid'}</span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{language === 'bn' ? 'ভূমি উন্নয়ন কর পোর্টালে (LDTAX) কোনো বকেয়া নেই।' : 'No outstanding tax dues recorded in Ministry LDTAX system.'}</span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-emerald-900 bg-white px-2 py-0.5 rounded border border-emerald-300 shrink-0">
                        LDTAX_CLR_2026
                      </span>
                    </div>
                  </div>
                )}

                {previewingDoc.type === 'PORCHA' && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'জরিপ খতিয়ান' : 'Survey Record'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.survey_type || 'RS'}-{activeApp.target_khatian_number}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'দাগ নম্বর' : 'Plot / Dag #'}</span>
                        <span className="font-mono font-bold text-gray-900">{activeApp.dag_number}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'মৌজা' : 'Mouza'}</span>
                        <span className="font-semibold text-gray-900">{activeApp.mouza}</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'মোট দাগের জমি' : 'Total Plot Area'}</span>
                        <span className="font-bold text-gray-900">৪৫ শতক</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'আবেদনকৃত হিস্যা' : 'Proposed Share'}</span>
                        <span className="font-black text-[#0F5433]">{activeApp.proposed_area} শতক</span>
                      </div>
                      <div className="p-2.5 bg-[#F9FBFA] rounded-lg border border-[#E5F0E8]">
                        <span className="text-[10px] text-[#526659] block">{language === 'bn' ? 'রেকর্ড মিল' : 'Matching'}</span>
                        <span className="font-bold text-emerald-700">{language === 'bn' ? 'শতভাগ রেকর্ড মিল' : '100% Match'}</span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-200 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 text-blue-900 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{language === 'bn' ? 'ডিএলআরএস কেন্দ্রীয় ডিজিটাল খতিয়ান সার্ভারে রেকর্ড বিদ্যমান রয়েছে।' : 'Verified against DLRS Central Digital Khatian archive.'}</span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-blue-900 bg-white px-2 py-0.5 rounded border border-blue-300 shrink-0">
                        DLRS_KHATIAN_OK
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 bg-white border-t border-[#CFE0D5] flex items-center justify-between">
              <span className="text-[11px] text-[#526659] flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-[#0F5433]" />
                <span>{language === 'bn' ? 'ডিজিটাল সিলমোহর ও অডিট ট্রেইল সুরক্ষিত' : 'Cryptographically secured digital evidence'}</span>
              </span>
              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Close Viewer'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
