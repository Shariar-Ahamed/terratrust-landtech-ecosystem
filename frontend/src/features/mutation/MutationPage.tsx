import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  GitBranch,
  Trash2,
  FileEdit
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
    'সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং জমাভাগ খতিয়ান অনুমোদিত।':
      'AC Land reviewed inquiry report, approved mutation, and authorized new Jamabhag Khatian.',
    'নামজারি খতিয়ান অনুমোদিত ও ডিসিআর ফি পরিশোধিত।':
      'Mutation khatian approved and DCR treasury fee payment verified.',
    'আবেদন নামঞ্জুর করা হয়েছে।':
      'Application rejected with legal grounds.'
  };

  if (directMap[trimmed]) return directMap[trimmed];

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

  // Reviewer comment input
  const [officerNote, setOfficerNote] = useState<string>('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');

  // Form states for new application
  const [applicantName, setApplicantName] = useState<string>(
    language === 'en' ? 'Farhana Islam' : 'মোছাঃ ফারহানা ইসলাম'
  );
  const [deedNumber, setDeedNumber] = useState<string>('DEED-2026-4401');
  const [khatianNumber, setKhatianNumber] = useState<string>('512');
  const [dagNumber, setDagNumber] = useState<string>('205');
  const [mouza, setMouza] = useState<string>(language === 'en' ? 'Birulia' : 'বিরুলিয়া');
  const [proposedArea, setProposedArea] = useState<number>(12.0);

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
      // AC Land sees all cases in their judicial docket: active hearings, correction requests, approved and rejected
      return (
        app.status === 'IN_REVIEW' ||
        app.status === 'NEEDS_CORRECTION' ||
        app.status === 'APPROVED' ||
        app.status === 'REJECTED'
      );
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
      labelBn: '৪. চূড়ান্ত অনুমোদন',
      labelEn: '4. Final Approval',
      roleBn: 'খতিয়ান ও ডিসিআর',
      roleEn: 'DCR & Khatian'
    }
  ];

  const getStepState = (stepNumber: number) => {
    if (!activeApp) return { isPassed: false, isCurrent: false, isCorrection: false };

    if (activeApp.status === 'APPROVED') {
      return { isPassed: true, isCurrent: stepNumber === 4, isCorrection: false };
    }

    if (activeApp.status === 'IN_REVIEW') {
      // Step 1 and Step 2 are completed. Step 3 (Review & Hearing by AC Land) is active!
      if (stepNumber < 3) return { isPassed: true, isCurrent: false, isCorrection: false };
      if (stepNumber === 3) return { isPassed: false, isCurrent: true, isCorrection: false };
      return { isPassed: false, isCurrent: false, isCorrection: false };
    }

    if (activeApp.status === 'SUBMITTED') {
      // Step 1 (Filing) is completed. Step 2 (Field Inquiry by Land Officer) is active!
      if (stepNumber === 1) return { isPassed: true, isCurrent: false, isCorrection: false };
      if (stepNumber === 2) return { isPassed: false, isCurrent: true, isCorrection: false };
      return { isPassed: false, isCurrent: false, isCorrection: false };
    }

    if (activeApp.status === 'NEEDS_CORRECTION') {
      // Step 1 is done. Step 2 is halted awaiting citizen correction!
      if (stepNumber === 1) return { isPassed: true, isCurrent: false, isCorrection: false };
      if (stepNumber === 2) return { isPassed: false, isCurrent: true, isCorrection: true };
      return { isPassed: false, isCurrent: false, isCorrection: false };
    }

    return { isPassed: false, isCurrent: stepNumber === 1, isCorrection: false };
  };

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
      language === 'bn'
        ? `আবেদনের স্ট্যাটাস সফলভাবে '${nextStatus}' করা হয়েছে!`
        : `Application status advanced to '${nextStatus}' successfully!`
    );
    setTimeout(() => setActionSuccessMsg(''), 4000);

    // Sync to backend API
    await apiService.advanceMutationStatus(activeApp.application_id, nextStatus, noteText);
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
          note:
            language === 'bn'
              ? 'নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।'
              : 'Fresh e-Mutation application submitted online via Citizen Portal.'
        }
      ],
      reviewer_comments:
        language === 'bn'
          ? 'আবেদন দাখিল সম্পন্ন। ভূমি কর্মকর্তা বরাবরে তদন্তের জন্য প্রেরিত।'
          : 'Application submitted successfully. Forwarded to Land Officer for inquiry.'
    };

    // Smooth civic loader delay for realistic feedback
    await new Promise((r) => setTimeout(r, 700));

    // Optimistic local state update
    setApplications([newApp, ...applications]);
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
    await apiService.submitMutation({
      applicant_name: applicantName,
      deed_number: deedNumber,
      target_khatian_number: khatianNumber,
      dag_number: dagNumber,
      mouza: mouza,
      proposed_area: proposedArea
    });
  };

  // Cancel / Withdraw Application (removes from active docket and all officer queues)
  const handleCancelApplication = async () => {
    if (!activeApp) return;
    const targetId = activeApp.application_id;
    const targetTracking = activeApp.tracking_number;

    setIsCancellingApp(true);
    await apiService.cancelMutation(targetId);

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

                  <div className="overflow-x-auto border border-gov-border rounded-xl bg-white shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gov-bg border-b border-gov-border text-[11px] font-bold text-gov-muted uppercase">
                        <tr>
                          <th className="p-2.5">{language === 'bn' ? 'আবেদনকারী (ব্যক্তি)' : 'Applicant'}</th>
                          <th className="p-2.5">{language === 'bn' ? 'কেস ও দলিল' : 'Case & Deed'}</th>
                          <th className="p-2.5">{language === 'bn' ? 'প্রদত্ত বিচারিক আদেশ' : 'Judicial Order'}</th>
                          <th className="p-2.5">{language === 'bn' ? 'আদেশের মন্তব্য' : 'Order Remarks'}</th>
                          <th className="p-2.5 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gov-border">
                        {applications.map((item) => (
                          <tr key={item.application_id} className="hover:bg-gov-bg/60 transition-colors">
                            <td className="p-2.5">
                              <span className="font-bold text-gov-text block">
                                {getLocalizedApplicantName(item.applicant_name, language)}
                              </span>
                              <span className="text-[10px] text-gov-muted font-mono">{item.applicant_nid}</span>
                            </td>
                            <td className="p-2.5 font-mono text-[11px]">
                              <span className="text-gov-primary font-bold block">{item.tracking_number}</span>
                              <span className="text-gray-500 text-[10px]">{item.deed_number}</span>
                            </td>
                            <td className="p-2.5">
                              <Badge variant={getStageVariant(item.status)} size="sm">
                                {item.status === 'APPROVED'
                                  ? (language === 'bn' ? 'অনুমোদিত (মঞ্জুর)' : 'APPROVED')
                                  : item.status === 'NEEDS_CORRECTION'
                                  ? (language === 'bn' ? 'সংশোধন তলব' : 'CORRECTION ORDERED')
                                  : item.status === 'REJECTED'
                                  ? (language === 'bn' ? 'নামঞ্জুর (বাতিল)' : 'REJECTED')
                                  : (language === 'bn' ? 'শুনানি অপেক্ষমাণ' : 'IN HEARING')}
                              </Badge>
                            </td>
                            <td className="p-2.5 text-gov-muted text-[11px] max-w-xs truncate" title={item.reviewer_comments || ''}>
                              {item.reviewer_comments || (language === 'bn' ? 'কোনো মন্তব্য নেই' : 'No comments')}
                            </td>
                            <td className="p-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedAppId(item.application_id)}
                                className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-gov-bg hover:bg-gov-primary hover:text-white border border-gov-border transition-colors cursor-pointer"
                              >
                                {language === 'bn' ? 'ফাইল দেখুন' : 'View File'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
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
                {workflowStages.map((st) => {
                  const { isPassed, isCurrent, isCorrection } = getStepState(st.step);

                  return (
                    <div key={st.id} className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                          isCorrection
                            ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300 animate-pulse'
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
                      <p className="text-gov-muted mt-0.5">
                        {getLocalizedTimelineNote(evt.note, evt.stage, language)}
                      </p>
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
              {(isLandOfficer || (isAdmin && !isApprovingOfficer)) && (
                activeApp.status === 'SUBMITTED' ? (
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
                ) : activeApp.status === 'NEEDS_CORRECTION' ? (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'bn' ? 'সংশোধনের নির্দেশ নাগরিকের নিকট প্রেরিত' : 'Correction Notice Sent to Applicant'}</span>
                      </span>
                      <Badge variant="warning" size="sm">
                        {language === 'bn' ? 'নাগরিকের জবাব অপেক্ষমান' : 'Awaiting Citizen Resubmission'}
                      </Badge>
                    </div>
                    <p className="text-xs text-amber-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'এই আবেদনে তথ্যের গড়মিল বা নথির অসম্পূর্ণতা থাকায় আবেদনকারী নাগরিককে সংশোধনের নির্দেশ দেওয়া হয়েছে। নাগরিক কর্তৃক সংশোধিত তথ্য ও দলিল পুনঃদাখিল করা হলে ফাইলটি পুনরায় আপনার তদন্ত ডেস্কে সক্রিয় হবে।'
                        : 'Correction notice regarding record or possession discrepancy has been sent to the applicant. Once corrected and resubmitted, the case will return to your inquiry desk.'}
                    </p>
                  </div>
                ) : activeApp.status === 'IN_REVIEW' ? (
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
                ) : activeApp.status === 'APPROVED' ? (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{language === 'bn' ? 'নামজারি অনুমোদিত ও নিষ্পত্তি সম্পন্ন' : 'Mutation Approved & Settled'}</span>
                      </span>
                      <Badge variant="success" size="sm">
                        {language === 'bn' ? 'অনুমোদিত' : 'Approved'}
                      </Badge>
                    </div>
                    <p className="text-xs text-emerald-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'সহকারী কমিশনার (ভূমি) কর্তৃক এই আবেদনটি চূড়ান্ত অনুমোদন লাভ করেছে এবং জমাভাগ খতিয়ান সৃষ্টি সম্পন্ন হয়েছে।'
                        : 'This mutation application has been granted final approval by AC Land, and a new Jamabhag Khatian has been created.'}
                    </p>
                  </div>
                ) : null
              )}

              {/* Approving Officer (AC Land) Interface */}
              {(isApprovingOfficer || (isAdmin && !isLandOfficer)) && (
                activeApp.status === 'IN_REVIEW' ? (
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
                        className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-black rounded-lg transition-colors flex items-center gap-1.5 shadow-xs ring-1 ring-[#D4AF37]/50 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{language === 'bn' ? 'নামজারি মঞ্জুর ও নতুন জমাভাগ খতিয়ান সৃষ্টি' : 'Approve e-Mutation & Issue DCR (AC Land)'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                        className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'সংশোধনের নির্দেশ দিন' : 'Request Correction'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus('REJECTED')}
                        className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'আবেদন নামঞ্জুর করুন' : 'Reject Application'}</span>
                      </button>
                    </div>
                  </div>
                ) : activeApp.status === 'APPROVED' ? (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'bn' ? 'বিচারিক আদেশ: নামজারি চূড়ান্ত অনুমোদিত' : 'Judicial Order: e-Mutation Approved'}</span>
                      </span>
                      <Badge variant="success" size="sm">APPROVED</Badge>
                    </div>
                    <p className="text-xs text-emerald-900/80">
                      {language === 'bn'
                        ? 'নামজারি আবেদনটি বিচারিক আদালত কর্তৃক অনুমোদিত হয়েছে। ডিজিটাল DCR ও জমাভাগ খতিয়ান প্রত্যয়নপত্র প্রস্তুত।'
                        : 'The mutation case has been approved by the judicial bench. The digital DCR certificate is ready for download/print.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCertificateModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t.btnPrintDCR}</span>
                    </button>
                  </div>
                ) : activeApp.status === 'NEEDS_CORRECTION' ? (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'bn' ? 'বিচারিক আদেশ: সংশোধনের নির্দেশ নাগরিকের নিকট প্রেরিত' : 'Judicial Order: Dispatched for Citizen Correction'}</span>
                      </span>
                      <Badge variant="warning" size="sm">
                        {language === 'bn' ? 'সংশোধন তলব' : 'NEEDS CORRECTION'}
                      </Badge>
                    </div>
                    <p className="text-xs text-amber-900/80 leading-relaxed">
                      {language === 'bn'
                        ? 'আপনার এজলাস থেকে আবেদনকারী নাগরিকের নিকট ত্রুটি সংশোধনের নির্দেশ পাঠানো হয়েছে। নাগরিক কর্তৃক ভুল সংশোধন ও তথ্য পুনঃদাখিল সম্পন্ন হলে ফাইলটি পুনরায় বিচারিক শুনানির জন্য আপনার এজলাসে উন্মুক্ত হবে।'
                        : 'Correction order has been dispatched from your bench to the applicant. The case will return for judicial hearing once the citizen resubmits the corrected documents.'}
                    </p>
                    {activeApp.reviewer_comments && (
                      <div className="p-2.5 bg-white rounded-lg border border-amber-200 text-xs">
                        <span className="font-bold text-amber-900 block mb-0.5">{language === 'bn' ? '📌 আপনার প্রদত্ত বিচারিক মন্তব্য / আপত্তি:' : '📌 Your Recorded Judicial Order:'}</span>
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
                ) : activeApp.status === 'SUBMITTED' ? (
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
                      {activeApp?.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-gov-muted leading-relaxed">
                    {language === 'bn'
                      ? 'আপনার আবেদনটি সহকারী কমিশনার (ভূমি) এবং ইউনিয়ন ভূমি কার্যালয়ে প্রক্রিয়াধীন রয়েছে। স্টেটাস পরিবর্তনের সাথে সাথে টাইমলাইনে কর্মকর্তা ও আদেশ প্রতিফলিত হয়।'
                      : 'Your mutation application is being processed through the Union Land Office and AC Land bench. Timestamps and official notes update automatically.'}
                  </p>

                  {activeApp?.status === 'NEEDS_CORRECTION' ? (
                    <div className="pt-2 p-4 bg-amber-50 rounded-xl border border-amber-300 space-y-3">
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
                  ) : activeApp?.status === 'APPROVED' ? (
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
                    <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border border-gov-border">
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
            </div>
          </Card>
          )}

          {/* AC Land Bench Orders Register (Dispositions & Decision History) */}
          {isApprovingOfficer && (
            <Card
              title={language === 'bn' ? '🏛️ এসি ল্যান্ড বিচারিক এজলাস নিষ্পত্তির রেজিস্টার' : '🏛️ AC Land Bench Orders & Disposition Register'}
              subtitle={
                language === 'bn'
                  ? 'কোন ব্যক্তিকে কী আদেশ দেওয়া হয়েছে তার সমন্বিত লগ (অনুমোদন, সংশোধন তলব ও নামঞ্জুর)'
                  : 'Log of judicial verdicts issued to applicants (Approved, Correction Ordered, Rejected)'
              }
            >
              <div className="overflow-x-auto border border-gov-border rounded-xl bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gov-bg border-b border-gov-border text-[11px] font-bold text-gov-muted uppercase">
                    <tr>
                      <th className="p-3">{language === 'bn' ? 'আবেদনকারী (ব্যক্তি)' : 'Applicant'}</th>
                      <th className="p-3">{language === 'bn' ? 'কেস ট্র্যাকিং ও দলিল' : 'Case & Deed'}</th>
                      <th className="p-3">{language === 'bn' ? 'প্রদত্ত বিচারিক আদেশ' : 'Judicial Verdict'}</th>
                      <th className="p-3">{language === 'bn' ? 'আদেশের মন্তব্য / কারণ' : 'Judicial Note / Reason'}</th>
                      <th className="p-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gov-border">
                    {roleScopedApps.map((item) => {
                      const isCurrentActive = activeApp?.application_id === item.application_id;
                      return (
                        <tr
                          key={item.application_id}
                          className={`hover:bg-gov-bg/60 transition-colors ${
                            isCurrentActive ? 'bg-gov-primary-light/40 font-semibold' : ''
                          }`}
                        >
                          <td className="p-3">
                            <span className="font-bold text-gov-text block">
                              {getLocalizedApplicantName(item.applicant_name, language)}
                            </span>
                            <span className="text-[10px] text-gov-muted font-mono">{item.applicant_nid}</span>
                          </td>
                          <td className="p-3 font-mono text-[11px]">
                            <span className="text-gov-primary font-bold block">{item.tracking_number}</span>
                            <span className="text-gray-500 text-[10px]">{item.deed_number}</span>
                          </td>
                          <td className="p-3">
                            <Badge variant={getStageVariant(item.status)} size="sm">
                              {item.status === 'APPROVED'
                                ? (language === 'bn' ? 'অনুমোদিত (মঞ্জুর)' : 'APPROVED')
                                : item.status === 'NEEDS_CORRECTION'
                                ? (language === 'bn' ? 'সংশোধন তলব' : 'CORRECTION ORDERED')
                                : item.status === 'REJECTED'
                                ? (language === 'bn' ? 'নামঞ্জুর (বাতিল)' : 'REJECTED')
                                : (language === 'bn' ? 'শুনানি অপেক্ষমাণ' : 'IN HEARING')}
                            </Badge>
                          </td>
                          <td className="p-3 text-gov-muted text-[11px] max-w-xs truncate" title={item.reviewer_comments || ''}>
                            {item.reviewer_comments || (language === 'bn' ? 'কোনো মন্তব্য নেই' : 'No comments')}
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedAppId(item.application_id)}
                              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer border ${
                                isCurrentActive
                                  ? 'bg-gov-primary text-white border-gov-primary shadow-2xs'
                                  : 'bg-gov-bg hover:bg-gov-primary hover:text-white border-gov-border'
                              }`}
                            >
                              {isCurrentActive
                                ? (language === 'bn' ? 'সক্রিয় ফাইল' : 'Active File')
                                : (language === 'bn' ? 'ফাইল দেখুন' : 'View File')}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Printable Certificate Modal (Matching Official Government Format) */}
      {showCertificateModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 certificate-print-portal">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl relative border-4 border-gov-primary/20 max-h-[90vh] overflow-y-auto overflow-x-hidden certificate-print-card">
            {/* Watermark Overlay - strictly clipped to prevent horizontal scrollbars */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] select-none overflow-hidden">
              <span className="text-5xl font-extrabold text-gov-primary text-center leading-none rotate-[-30deg]">
                DEMO PROTOTYPE ONLY<br />NOT A LEGAL DOCUMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowCertificateModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg no-print cursor-pointer"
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
                  <span>{language === 'bn' ? 'সনদ প্রিন্ট করুন' : 'Print Certificate'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* New Mutation Application Modal */}
      {showNewModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {language === 'bn' ? 'নতুন নামজারি আবেদন দাখিল' : 'Submit New Mutation Application'}
            </h2>
            <p className="text-xs text-gov-muted mb-4">
              {language === 'bn'
                ? 'সিন্থেটিক দলিল ও খতিয়ান রেফারেন্স দিয়ে নতুন আবেদন দাখিল করুন'
                : 'Submit simulated e-Mutation application with synthetic land and deed references'}
            </p>
            <form onSubmit={handleCreateNewApplication} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  {language === 'bn' ? 'আবেদনকারীর নাম' : 'Applicant Name'}
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder={language === 'bn' ? 'যেমন: মোছাঃ ফারহানা ইসলাম' : 'e.g. Farhana Islam'}
                  required
                  className="w-full px-3 py-2 border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary text-gray-800"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1 text-gray-700">
                    {language === 'bn' ? 'দলিল নম্বর' : 'Deed Number'}
                  </label>
                  <input
                    type="text"
                    value={deedNumber}
                    onChange={(e) => setDeedNumber(e.target.value)}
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
                    value={proposedArea}
                    onChange={(e) => setProposedArea(parseFloat(e.target.value) || 0)}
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
                    value={khatianNumber}
                    onChange={(e) => setKhatianNumber(e.target.value)}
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
                    value={dagNumber}
                    onChange={(e) => setDagNumber(e.target.value)}
                    placeholder="205"
                    required
                    className="w-full px-3 py-2 border border-gov-border rounded-lg font-mono text-gray-800"
                  />
                </div>
              </div>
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
                  className="w-full px-3 py-2 border border-gov-border rounded-lg text-gray-800"
                />
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border space-y-1 text-[11px] text-gov-muted">
                <div className="font-semibold text-gov-text">
                  {language === 'bn' ? 'প্রয়োজনীয় কাগজপত্র চেকলিস্ট:' : 'Required Documents Checklist:'}
                </div>
                <div>
                  {language === 'bn'
                    ? '✓ সাব-রেজিস্ট্রি দলিলের সার্টিফাইড কপি'
                    : '✓ Certified Copy of Sub-Registry Registered Deed'}
                </div>
                <div>
                  {language === 'bn'
                    ? '✓ হালনাগাদ দাখিলা ও খাজনা রশিদ'
                    : '✓ Up-to-date Dakhila & Land Tax Clearance Receipt'}
                </div>
                <div>
                  {language === 'bn'
                    ? '✓ ওয়ারিশান বা নামজারি পরচা'
                    : '✓ Inheritance / Mutation Khatian Copy (Porcha)'}
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 border border-gov-border rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingApp}
                  className="px-5 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-bold rounded-lg shadow-sm cursor-pointer transition-colors inline-flex items-center gap-2"
                >
                  {isSubmittingApp ? (
                    <>
                      <Clock className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
                      <span>{language === 'bn' ? 'দাখিল ও যাচাই হচ্ছে...' : 'Submitting & Verifying...'}</span>
                    </>
                  ) : (
                    <span>{language === 'bn' ? 'আবেদন দাখিল করুন' : 'Submit Application'}</span>
                  )}
                </button>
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
    </div>
  );
};
