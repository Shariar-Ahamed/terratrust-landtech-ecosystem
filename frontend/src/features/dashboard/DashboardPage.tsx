import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { initialAuditLogs } from '../../data/mockData';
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
  Database
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { language } = useLanguage();
  const { currentRole, currentPersona } = useAuth();

  const isCitizen = currentRole === 'CITIZEN';
  const isLandOfficer = currentRole === 'LAND_OFFICER' || currentRole === 'TAHSILDAR';
  const isApprovingOfficer = currentRole === 'APPROVING_OFFICER' || currentRole === 'AC_LAND';
  const isAuditor = currentRole === 'AUDITOR';
  const isAdmin = currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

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
        badge: language === 'bn' ? 'মাঠ প্রশাসন • ইউনিয়ন ভূমি সহকারী কর্মকর্তা' : 'Field Administration • Tahsildar Desk',
        badgeIcon: Briefcase,
        title: language === 'bn' ? `${personaName} • তহশিলদার ডেক্স` : `${personaName} • Tahsildar Desk`,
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
            ? 'উপজেলা ভূমি প্রশাসন, সাভার, ঢাকা • তহশিলদার তদন্ত প্রতিবেদন পর্যালোচনা, শুনানি গ্রহণ ও চূড়ান্ত নামজারি অনুমোদন।'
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

  // 2. Role-specific 4 Metrics Cards (Bilingual Numbers per Selected Language)
  const getMetrics = () => {
    if (isCitizen) {
      return [
        {
          title: language === 'bn' ? 'আমার খতিয়ান ও রেকর্ড' : 'My Land Records',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? '১২.০০ শতক জমি (মৌজা: বিরুলিয়া)' : '12.00 Dec (Mouza: Birulia)',
          icon: Layers,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'আমার নামজারি আবেদন' : 'My Active Mutations',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'তদন্তাধীন • TT-MUT-2026-0091' : 'In Review • TT-MUT-2026-0091',
          icon: GitBranch,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'অনুমোদিত DCR সনদ' : 'Approved DCR Certificate',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'DCR ফি পরিশোধিত • BDT ১,১৫০' : 'Fee Paid • BDT 1,150 Receipt',
          icon: CheckCircle2,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'রেজিস্ট্রিকৃত দলিল' : 'Registered Deeds',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'DEED-2026-4401 • ডিজিটাল অক্ষত' : 'DEED-2026-4401 • Verified Intact',
          icon: ShieldCheck,
          variant: 'amber'
        }
      ];
    }

    if (isLandOfficer) {
      return [
        {
          title: language === 'bn' ? 'নতুন দাখিলকৃত আবেদন' : 'New Submitted Cases',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'প্রাথমিক স্ক্রিনিং অপেক্ষমাণ' : 'Pending initial screening',
          icon: GitBranch,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'সরেজমিন তদন্তাধীন' : 'Field Inquiries',
          val: language === 'bn' ? '২' : '2',
          sub: language === 'bn' ? 'দাগ ও দখল সরেজমিন যাচাই' : 'On-ground plot inspection',
          icon: Clock,
          variant: 'amber'
        },
        {
          title: language === 'bn' ? 'সংশোধন প্রয়োজন' : 'Needs Correction',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'ওয়ারিশ সনদে নাম অসঙ্গতি' : 'Inheritance name mismatch',
          icon: AlertTriangle,
          variant: 'rose'
        },
        {
          title: language === 'bn' ? 'এসি ল্যান্ডে ফরোয়ার্ডকৃত' : 'Forwarded Reports',
          val: language === 'bn' ? '২' : '2',
          sub: language === 'bn' ? 'তদন্ত প্রতিবেদন দাখিল সম্পন্ন' : 'Field reports submitted',
          icon: FileCheck,
          variant: 'emerald'
        }
      ];
    }

    if (isApprovingOfficer) {
      return [
        {
          title: language === 'bn' ? 'শুনানির অপেক্ষমাণ কেস' : 'Pending Hearings',
          val: language === 'bn' ? '২' : '2',
          sub: language === 'bn' ? 'তহশিলদার রিপোর্ট পর্যালোচনায়' : 'Tahsildar report reviewed',
          icon: Clock,
          variant: 'amber'
        },
        {
          title: language === 'bn' ? 'অনুমোদন অপেক্ষমাণ' : 'Awaiting Final Order',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'বিচারিক আদেশ ও DCR ছাড়' : 'Ready for DCR clearance',
          icon: FileCheck,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'মঞ্জুরকৃত খতিয়ান' : 'Approved Mutations',
          val: language === 'bn' ? '২' : '2',
          sub: language === 'bn' ? 'নতুন জমাভাগ খতিয়ান সৃষ্টি' : 'New Jamabhag Khatian created',
          icon: CheckCircle2,
          variant: 'emerald'
        },
        {
          title: language === 'bn' ? 'নামঞ্জুরকৃত আবেদন' : 'Rejected Cases',
          val: language === 'bn' ? '১' : '1',
          sub: language === 'bn' ? 'সীমানা বিরোধ ও রেকর্ড গরমিল' : 'Boundary dispute / mismatch',
          icon: ShieldCheck,
          variant: 'rose'
        }
      ];
    }

    if (isAuditor) {
      return [
        {
          title: language === 'bn' ? 'মোট অডিট ব্লক' : 'Total Audit Blocks',
          val: language === 'bn' ? '৩' : '3',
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
          val: language === 'bn' ? '০' : '0',
          sub: language === 'bn' ? 'কোনো জালিয়াতি শনাক্ত হয়নি' : 'Zero tampering detected',
          icon: Shield,
          variant: 'sky'
        },
        {
          title: language === 'bn' ? 'নিরীক্ষিত ট্রানজিশন' : 'Audited Transitions',
          val: language === 'bn' ? '৭' : '7',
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
        val: language === 'bn' ? '৫' : '5',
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
        title: language === 'bn' ? 'সিস্টেম পার্সোনা ও রোল' : 'Active Personas',
        val: language === 'bn' ? '৫' : '5',
        sub: language === 'bn' ? 'Citizen, Tahsildar, AC Land, Auditor, Admin' : '5 Standard Role Personas',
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
              ? 'জাতীয় পরিচয়পত্র (NID) ভেরিফাইড ব্যক্তিগত তথ্য, হোল্ডিং অবস্থান এবং স্থায়ী ও বর্তমান ঠিকানা ব্যবস্থাপনা।'
              : 'Inspect NID-verified personal profile, holding location, and update communication details.',
          link: '/profile',
          btnText: language === 'bn' ? 'আমার প্রোফাইল দেখুন' : 'View Citizen Profile',
          icon: User,
          border: 'border-t-[#D4AF37]'
        }
      ];
    }

    if (isLandOfficer) {
      return [
        {
          tag: 'MODULE P4',
          title: language === 'bn' ? 'সরেজমিন তদন্ত ডেক্স (Inquiry Desk)' : 'Field Inquiry Desk (Tahsildar)',
          desc:
            language === 'bn'
              ? 'দাখিলকৃত নামজারি আবেদনের দাগ, রেকর্ড ও সীমানা সরেজমিন যাচাই করে আপনার মতামত ও প্রতিবেদন এসি ল্যান্ডে প্রেরণ করুন।'
              : 'Review submitted cases, inspect boundary possession, flag corrections, and forward field inquiry reports.',
          link: '/mutation',
          btnText: language === 'bn' ? 'তদন্ত ডেক্সে প্রবেশ করুন' : 'Open Inquiry Desk',
          icon: GitBranch,
          border: 'border-t-[#1A5A85]'
        },
        {
          tag: 'MODULE P1',
          title: language === 'bn' ? 'খতিয়ান ডিজিটাইজেশন (OCR Review)' : 'Record Digitization (P1)',
          desc:
            language === 'bn'
              ? 'স্ক্যান করা ঐতিহাসিক সিএস, এসএ, আরএস ও বিএস মৌজা পরচা থেকে OpenCV ও বাংলা OCR দিয়ে তথ্য নিষ্কাশন ও সংশোধন করুন।'
              : 'Extract and review structured metadata from scanned Bangla Khatians with human-in-the-loop review.',
          link: '/digitize',
          btnText: language === 'bn' ? 'OCR ডিজিটাইজেশন ডেক্স' : 'Open Digitization Desk',
          icon: FileScan,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'MODULE P2',
          title: language === 'bn' ? 'মৌজা রেকর্ড ও দাগ ভেরিফিকেশন' : 'Plot Record & Deed Verification',
          desc:
            language === 'bn'
              ? 'সাব-রেজিস্ট্রি দলিলের সাবেক ও হাল দাগ নম্বর, হস্তান্তরকৃত জমির পরিমাণ এবং ডিজিটাল ফিঙ্গারপ্রিন্ট যাচাই করুন।'
              : 'Verify transferred plot records, seller/buyer NID references, and inspect official registry stamps.',
          link: '/verify',
          btnText: language === 'bn' ? 'দাগ ও রেকর্ড যাচাই' : 'Verify Plot Records',
          icon: ShieldCheck,
          border: 'border-t-[#115E39]'
        }
      ];
    }

    if (isApprovingOfficer) {
      return [
        {
          tag: 'JUDICIAL BENCH',
          title: language === 'bn' ? 'বিচারিক আদালত ও চূড়ান্ত অনুমোদন' : 'AC Land Judicial Bench & Orders',
          desc:
            language === 'bn'
              ? 'তহশিলদার তদন্ত প্রতিবেদন পর্যালোচনা, শুনানি গ্রহণ এবং নামজারি চূড়ান্ত অনুমোদন বা নামঞ্জুর করার আদেশ জারি করুন।'
              : 'Conduct judicial hearings on mutation cases, review inquiry reports, and grant final e-Mutation orders.',
          link: '/mutation',
          btnText: language === 'bn' ? 'বিচারিক এজলাসে যান' : 'Open Judicial Bench',
          icon: FileCheck,
          border: 'border-t-[#1A5A85]'
        },
        {
          tag: 'DCR CLEARANCE',
          title: language === 'bn' ? 'ডিজিটাল DCR ও খতিয়ান সৃষ্টি' : 'DCR Issuance & Khatian Creation',
          desc:
            language === 'bn'
              ? 'অনুমোদনের সাথে সাথে ডিজিটাল সিলসহ নতুন জমাভাগ খতিয়ান সৃষ্টি করুন এবং ডিসিআর ফি আদায়ের পর সনদ প্রিন্ট অনুমোদন দিন।'
              : 'Issue newly created Jamabhag Khatians with official digital seal and release printed DCR certificates.',
          link: '/mutation',
          btnText: language === 'bn' ? 'সনদ ও কেস ডেক্স' : 'DCR & Certificate Desk',
          icon: CheckCircle2,
          border: 'border-t-[#0F5433]'
        },
        {
          tag: 'MODULE P2',
          title: language === 'bn' ? 'দলিল স্বত্ব ও ডিজিটাল সিল যাচাই' : 'Deed Title & Seal Verification',
          desc:
            language === 'bn'
              ? 'সাব-রেজিস্ট্রি দলিলের ক্রিপ্টোগ্রাফিক হ্যাশ যাচাই এবং দলিলের ডিজিটাল অখণ্ডতা নিশ্চিত করে রায় প্রদান করুন।'
              : 'Inspect cryptographic deed integrity and ensure no deed tampering before signing approval orders.',
          link: '/verify',
          btnText: language === 'bn' ? 'দলিল অখণ্ডতা যাচাই' : 'Verify Deed Hashing',
          icon: ShieldCheck,
          border: 'border-t-[#115E39]'
        }
      ];
    }

    if (isAuditor) {
      return [
        {
          tag: 'AUDIT LEDGER',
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
              ? 'নাগরিক আবেদন থেকে শুরু করে তহশিলদার তদন্ত ও এসি ল্যান্ড অনুমোদনের প্রতিটি ট্রানজিশনের ক্রিপ্টোগ্রাফিক লগ পরিদর্শন।'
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
        tag: 'MODULE P1',
        title: language === 'bn' ? 'ঐতিহাসিক রেকর্ড ডিজিটাইজেশন' : 'Record Digitization (P1)',
        desc:
          language === 'bn'
            ? 'স্ক্যান করা ঐতিহাসিক বাংলা খতিয়ান ও পর্চা থেকে OpenCV ও বাংলা OCR দিয়ে স্বয়ংক্রিয় তথ্য নিষ্কাশন ও হিউম্যান-ইন-দ্য-লুপ রিভিউ।'
            : 'Extract structured metadata from scanned Bangla Khatians with OpenCV preprocessing, OCR & human review.',
        link: '/digitize',
        btnText: language === 'bn' ? 'OCR ডিজিটাইজেশন' : 'Digitize Desk',
        icon: FileScan,
        border: 'border-t-[#0F5433]'
      },
      {
        tag: 'MODULE P2',
        title: language === 'bn' ? 'দলিল ও রেকর্ড ক্রিপ্টোগ্রাফিক যাচাই' : 'Cryptographic Verification (P2)',
        desc:
          language === 'bn'
            ? 'SHA-256 ক্রিপ্টোগ্রাফিক হ্যাশ যাচাইকরণ, ভেরিফায়েবল কিউআর কোড এবং ইন্টারেক্টিভ লাইভ টেম্পার ডিটেকশন সিমুলেটর।'
            : 'Validate document file integrity using SHA-256 digests, prototype QR codes, and real-time tamper alert engine.',
        link: '/verify',
        btnText: language === 'bn' ? 'দলিল যাচাই ও টেস্ট' : 'Verification Desk',
        icon: ShieldCheck,
        border: 'border-t-[#115E39]'
      },
      {
        tag: 'MODULE P4',
        title: language === 'bn' ? 'স্মার্ট ই-নামজারি সমন্বিত কর্মপ্রবাহ' : 'Smart e-Mutation Workflow (P4)',
        desc:
          language === 'bn'
            ? 'সাব-রেজিস্ট্রি থেকে এসি ল্যান্ড পর্যন্ত সম্পূর্ণ ৬-ধাপের নামজারি কর্মপ্রবাহ, ভূমিকা ভিত্তিক অনুমোদন ও ডিসিআর সনদ প্রিন্ট।'
            : 'Seamless 6-stage simulated workflow linking deed registration to AC Land mutation settlement.',
        link: '/mutation',
        btnText: language === 'bn' ? 'নামজারি ওয়ার্কফ্লো' : 'Mutation Engine',
        icon: GitBranch,
        border: 'border-t-[#1A5A85]'
      }
    ];
  };

  const modules = getModules();

  // 4. Role-specific Activity Stream
  const getActivityLogs = () => {
    if (isCitizen) {
      return [
        {
          time: '10:15 AM',
          type: 'SUBMITTED',
          badgeVariant: 'default' as const,
          refId: 'TT-MUT-2026-0091',
          role: language === 'bn' ? 'নাগরিক' : 'Citizen',
          details:
            language === 'bn'
              ? 'অনলাইন নাগরিক পোর্টাল থেকে নামজারি আবেদন দাখিল করা হয়েছে (বিরুলিয়া, দাগ ২০৫, ১২.০০ শতক)'
              : 'Online mutation application submitted via Citizen Portal (Birulia, Plot 205, 12.00 Dec)'
        },
        {
          time: '11:15 AM',
          type: 'IN_REVIEW',
          badgeVariant: 'info' as const,
          refId: 'TT-MUT-2026-0091',
          role: language === 'bn' ? 'তহশিলদার' : 'Tahsildar',
          details:
            language === 'bn'
              ? 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা সরেজমিন তদন্ত শুরু করেছেন: দখল ও সীমানা যাচাই সম্পন্ন'
              : 'Field inquiry completed by Union Land Officer: plot possession & boundary verified'
        },
        {
          time: '04:00 PM',
          type: 'APPROVED',
          badgeVariant: 'success' as const,
          refId: 'DCR-2026-104',
          role: language === 'bn' ? 'এসি ল্যান্ড' : 'AC Land',
          details:
            language === 'bn'
              ? 'ই-নামজারি অনুমোদিত ও DCR ছাড় হয়েছে (নতুন খতিয়ান নং: ১০৪/বিরুলিয়া-২০২৬, ফি আদায় সম্পন্ন)'
              : 'e-Mutation approved & DCR issued (New Khatian No: 104/Birulia-2026, Fee Paid)'
        }
      ];
    }

    if (isLandOfficer) {
      return [
        {
          time: '09:30 AM',
          type: 'IN_REVIEW',
          badgeVariant: 'info' as const,
          refId: 'MUT-2026-0091',
          role: language === 'bn' ? 'তহশিলদার' : 'Tahsildar',
          details:
            language === 'bn'
              ? 'বিরুলিয়া মৌজার দাগ ২০৫ এর সরজমিন দখল ও সীমানা তদন্ত সম্পন্ন ও এসি ল্যান্ডে ফরোয়ার্ড'
              : 'Conducted field inquiry on Plot 205, Birulia; report forwarded to AC Land magistrate'
        },
        {
          time: '11:00 AM',
          type: 'NEEDS_CORRECTION',
          badgeVariant: 'warning' as const,
          refId: 'MUT-2026-0072',
          role: language === 'bn' ? 'তহশিলদার' : 'Tahsildar',
          details:
            language === 'bn'
              ? 'ওয়ারিশ সনদে নাম গরমিল পরিলক্ষিত হওয়ায় আবেদনকারীর নিকট সংশোধনের নির্দেশ প্রদান'
              : 'Flagged Needs Correction: Discrepancy observed in legal heir inheritance deed'
        },
        {
          time: '02:15 PM',
          type: 'SUBMITTED',
          badgeVariant: 'default' as const,
          refId: 'MUT-2026-0095',
          role: language === 'bn' ? 'নাগরিক' : 'Citizen',
          details:
            language === 'bn'
              ? 'নতুন আবেদন দাখিল: পাইকপাড়া মৌজার দাগ ১২৪০ এর সরেজমিন তদন্ত ইনবক্সে যুক্ত হয়েছে'
              : 'New case queued: Field inquiry assignment received for Plot 1240, Paikpara'
        }
      ];
    }

    if (isApprovingOfficer) {
      return [
        {
          time: '10:00 AM',
          type: 'APPROVED',
          badgeVariant: 'success' as const,
          refId: 'MUT-2026-0084',
          role: language === 'bn' ? 'এসি ল্যান্ড' : 'AC Land',
          details:
            language === 'bn'
              ? 'চন্দ্রা মৌজার ১৫ শতক জমির নামজারি চূড়ান্ত মঞ্জুর ও নতুন জমাভাগ খতিয়ান সৃষ্টি'
              : 'Judicial order recorded: Granted mutation approval for 15.00 Dec in Chandra Mouza'
        },
        {
          time: '11:30 AM',
          type: 'IN_REVIEW',
          badgeVariant: 'info' as const,
          refId: 'MUT-2026-0091',
          role: language === 'bn' ? 'এসি ল্যান্ড' : 'AC Land',
          details:
            language === 'bn'
              ? 'তহশিলদার তদন্ত প্রতিবেদন ইতিবাচক। শুনানির নোটিশ প্রস্তুত ও এজলাসে তালিকাভুক্ত'
              : 'Reviewed positive Tahsildar report. Scheduled case for formal judicial hearing'
        },
        {
          time: '03:45 PM',
          type: 'APPROVED',
          badgeVariant: 'success' as const,
          refId: 'DCR-2026-104',
          role: language === 'bn' ? 'এসি ল্যান্ড' : 'AC Land',
          details:
            language === 'bn'
              ? 'ডিসিআর ফি ১,১৫০ টাকা আদায় সাপেক্ষে ডিজিটাল সনদে চূড়ান্ত ডিজিটাল সিলমোহর ও ছাড়'
              : 'Verified BDT 1,150 DCR treasury fee receipt; issued signed e-Mutation DCR certificate'
        }
      ];
    }

    // Default for Auditor and System Admin: Full cryptographic ledger log
    return initialAuditLogs.map((log) => ({
      time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: log.action_type,
      badgeVariant: (log.action_type === 'TAMPER_ALERT' ? 'danger' : 'success') as 'danger' | 'success',
      refId: log.reference_id,
      role: log.actor_role,
      details: log.details
    }));
  };

  const activityLogs = getActivityLogs();

  return (
    <div className="space-y-8">
      {/* 1. Official Civic-Tech Hero Banner (Tailored Per Persona Role) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B4D2C] via-[#0F5433] to-[#12663E] text-white p-6 sm:p-8 shadow-md border-b-4 border-[#D4AF37]">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#E5F3EB] text-xs font-bold border border-white/20">
              <HeroBadgeIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>{hero.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {hero.title}
            </h1>
            <p className="text-sm text-[#C4E8D1] leading-relaxed">
              {hero.subtitle}
            </p>
          </div>

          {/* Quick Service Action Buttons Tailored to Persona Scope */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            {hero.actions.map((act, idx) => {
              const ActionIcon = act.icon;
              return (
                <Link
                  key={idx}
                  to={act.to}
                  className={`group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold text-xs shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                    act.highlight
                      ? 'bg-[#D4AF37] hover:bg-[#E5BE42] text-[#0B4D2C] border border-[#F3E5AB]'
                      : 'bg-white text-[#0B4D2C] hover:bg-[#F4FAF6] border border-white/80'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      act.highlight
                        ? 'bg-[#0B4D2C] text-[#F3E5AB]'
                        : 'bg-[#E5F3EB] text-[#0B4D2C] group-hover:bg-[#0B4D2C] group-hover:text-white'
                    }`}
                  >
                    <ActionIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="whitespace-nowrap">{act.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Key System Metrics (Tailored Specifically Per Role) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 px-1 gap-1">
          <h2 className="text-xs sm:text-sm font-bold text-[#0B4D2C] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#115E39]" />
            <span>
              {isCitizen
                ? (language === 'bn' ? 'আমার জমির পরিসংখ্যান ও মেট্রিক্স' : 'My Personal Land Portfolio & Status')
                : isLandOfficer
                ? (language === 'bn' ? 'তহশিলদার ডেক্স কর্মপরিসংখ্যান' : 'Tahsildar Desk Operational Metrics')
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
              ? (language === 'bn' ? 'রোল: তহশিলদার' : 'Role: Tahsildar')
              : isApprovingOfficer
              ? (language === 'bn' ? 'রোল: এসি ল্যান্ড' : 'Role: AC Land')
              : isAuditor
              ? (language === 'bn' ? 'রোল: কমপ্লায়েন্স অডিটর' : 'Role: Auditor')
              : (language === 'bn' ? 'রোল: সিস্টেম অ্যাডমিন' : 'Role: Admin')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

            return (
              <div
                key={idx}
                className="bg-white border border-[#CFE0D5] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#526659] uppercase tracking-wider">
                    {m.title}
                  </span>
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center border border-[#CFE0D5] ${bgClass}`}>
                    <MetricIcon className="w-5 h-5" />
                  </div>
                </div>
                <div className={`text-2xl sm:text-3xl font-black mt-2 font-mono ${textClass}`}>
                  {m.val}
                </div>
                <p className="text-xs text-[#526659] mt-1 font-medium">{m.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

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

      {/* 4. Recent Activity Stream Tailored to Persona Scope */}
      <Card
        title={
          isCitizen
            ? (language === 'bn' ? 'আমার আবেদনের সাম্প্রতিক অগ্রগতি' : 'My Recent Mutation Timeline')
            : isLandOfficer
            ? (language === 'bn' ? 'তহশিলদার তদন্ত ডেক্স অ্যাক্টিভিটি' : 'Recent Field Inquiry Logs')
            : isApprovingOfficer
            ? (language === 'bn' ? 'বিচারিক এজলাস ও আদেশের সাম্প্রতিক রেকর্ড' : 'Recent Judicial Hearing Logs')
            : (language === 'bn' ? 'সিস্টেম ও ক্রিপ্টোগ্রাফিক অডিট ট্রেইল' : 'Cryptographic Audit Trail')
        }
        subtitle={
          isCitizen
            ? (language === 'bn' ? 'আপনার আবেদনের সর্বশেষ অফিসিয়াল স্ট্যাটাস ও কর্মকর্তাদের নোট' : 'Official milestones and officer notes on your application')
            : (language === 'bn' ? 'সর্বশেষ ইভেন্ট ও অপরিবর্তনীয় লগ' : 'Latest immutable activity entries')
        }
        action={
          !isCitizen && (
            <Link
              to={isAuditor || isAdmin ? '/ledger' : '/mutation'}
              className="text-xs text-[#0F5433] hover:underline font-bold flex items-center gap-1"
            >
              <span>{language === 'bn' ? 'সকল রেকর্ড দেখুন' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#CFE0D5] text-[#526659] uppercase tracking-wider bg-[#F9FCFA]">
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'সময়' : 'Time'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'স্ট্যাটাস / ধরন' : 'Stage / Type'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'রেফারেন্স' : 'Ref ID'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'সম্পাদনাকারী' : 'Actor'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'কার্যক্রম বিবরণ' : 'Activity Description'}</th>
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
      </Card>
    </div>
  );
};
