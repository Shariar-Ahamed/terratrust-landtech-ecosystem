import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { apiService, getSyntheticProfileForRole } from '../../services/api';
import type { UserProfile } from '../../types';
import { CivicLoader } from '../../components/common/CivicLoader';
import {
  User,
  Phone,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Save,
  X,
  Camera,
  RefreshCw,
  Database,
  ShieldCheck,
  Users,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Landmark,
  Briefcase,
  FileCheck,
  Search,
  Shield
} from 'lucide-react';

const getHydratedProfileForRole = (role: string): UserProfile => {
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(`terratrust_profile_${role}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.name) return parsed;
      } catch {
        // ignore
      }
    }
  }
  return getSyntheticProfileForRole(role);
};

const translateOrg = (org?: string, lang: 'bn' | 'en' = 'bn'): string => {
  if (!org) return '';
  if (lang === 'bn') {
    if (org === 'Land Records & Survey Directorate') return 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর';
    if (org === 'Ministry of Land') return 'ভূমি মন্ত্রণালয়';
    if (org === 'Upazila Land Office') return 'উপজেলা ভূমি অফিস';
    if (org === 'Union Land Office') return 'ইউনিয়ন ভূমি অফিস';
    return org;
  } else {
    if (org === 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর') return 'Land Records & Survey Directorate';
    if (org === 'ভূমি মন্ত্রণালয়') return 'Ministry of Land';
    if (org === 'উপজেলা ভূমি অফিস') return 'Upazila Land Office';
    if (org === 'ইউনিয়ন ভূমি অফিস') return 'Union Land Office';
    return org;
  }
};

const EN_VALUE_MAP: Record<string, string> = {
  // Gender
  'পুরুষ': 'Male',
  'মহিলা': 'Female',
  'নারী': 'Female',
  'অন্যান্য': 'Other',

  // Marital Status
  'বিবাহিত': 'Married',
  'অবিবাহিত': 'Single',
  'তালাকপ্রাপ্ত': 'Divorced',
  'বিধবা/বিপত্নীক': 'Widowed',

  // Religion
  'ইসলাম': 'Islam',
  'হিন্দু': 'Hinduism',
  'বৌদ্ধ': 'Buddhism',
  'খ্রিস্টান': 'Christianity',

  // Districts
  'রাজশাহী': 'Rajshahi',
  'ঢাকা': 'Dhaka',
  'চট্টগ্রাম': 'Chattogram',
  'সিলেট': 'Sylhet',
  'খুলনা': 'Khulna',
  'বরিশাল': 'Barishal',
  'রংপুর': 'Rangpur',
  'ময়মনসিংহ': 'Mymensingh',
  'কুমিল্লা': 'Cumilla',
  'গাজীপুর': 'Gazipur',
  'নারায়ণগঞ্জ': 'Narayanganj',

  // Nationality
  'বাংলাদেশী': 'Bangladeshi',
  'না': 'No',
  'হ্যাঁ': 'Yes',
  'নাই': 'None',
  'প্রযোজ্য নয়': 'N/A',

  // Occupations & Citizen Roles
  'গৃহিণী ও জমির মালিক': 'Homemaker & Landowner',
  'গৃহিণী': 'Homemaker',
  'জমির মালিক': 'Landowner',
  'সিস্টেম অ্যাডমিনিস্ট্রেটর': 'System Administrator',
  'সহকারী কমিশনার (ভূমি)': 'Assistant Commissioner (Land)',
  'ভূমি উপ-সহকারী কর্মকর্তা': 'Union Land Sub-Officer',
  'অতিরিক্ত জেলা প্রশাসক (রাজস্ব)': 'Additional Deputy Commissioner (Revenue)',
  'সার্ভেয়ার ও কানুনগো': 'Surveyor & Kanungo',
  'নাজির ও নামজারি সহকারী': 'Nazir & Mutation Clerk',
  'নাজির ও পেশকার': 'Nazir & Mutation Clerk',
  'ব্যবসায়ী': 'Businessman',
  'চাকরিজীবী': 'Service Holder',
  'কৃষক': 'Farmer',
  'শিক্ষক': 'Teacher',
  'ছাত্র/ছাত্রী': 'Student',
  'সরকারি কর্মকর্তা': 'Government Official',
  'আইনজীবী': 'Advocate / Lawyer',

  // Common Addresses
  'গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা': 'Vill: Birulia, Post: Birulia-1340, Savar, Dhaka',
  'গ্রাম: বিরুলিয়া, পোস্ট: বিরুলিয়া-১৩৪০, সাভার, ঢাকা': 'Vill: Birulia, Post: Birulia-1340, Savar, Dhaka',
  'বিরুলিয়া ইউনিয়ন ভূমি অফিস কোয়ার্টার, সাভার, ঢাকা': 'Birulia Union Land Office Staff Qtr, Savar, Dhaka',
  'বিরুলিয়া ইউনিয়ন ভূমি অফিস কোয়ার্টার, সাভার, ঢাকা': 'Birulia Union Land Office Staff Qtr, Savar, Dhaka',
  'ভূমি ভবন, ৭ম তলা, তেজগাঁও শিল্প এলাকা, ঢাকা': 'Bhumi Bhaban, 7th Fl, Tejgaon I/A, Dhaka',
  'উপজেলা ভূমি অফিস, সাভার, ঢাকা': 'Upazila Land Office, Savar, Dhaka',
  'বিরুলিয়া ইউনিয়ন ভূমি অফিস, সাভার, ঢাকা': 'Birulia Union Land Office, Savar, Dhaka',
  'বিরুলিয়া ইউনিয়ন ভূমি অফিস, সাভার, ঢাকা': 'Birulia Union Land Office, Savar, Dhaka',
  'জেলা প্রশাসকের কার্যালয়, ঢাকা': 'Deputy Commissioner Office, Dhaka',
  'উপজেলা ভূমি অফিস (রেকর্ড রুম), সাভার': 'Upazila Land Office (Record Room), Savar',
  'গ্রাম: নোয়াপাড়া, ডাকঘর: গুণবতী, চৌদ্দগ্রাম, কুমিল্লা': 'Vill: Noapara, PO: Gunabati, Chauddagram, Cumilla',
  'উপশহর, সেক্টর-৩, বোয়ালিয়া, রাজশাহী': 'Uposhohor, Sector-3, Boalia, Rajshahi'
};

const translateProfileValue = (val?: string, lang: 'bn' | 'en' = 'bn'): string => {
  if (!val) return '—';
  if (lang === 'bn') return val;
  const trimmed = val.trim();
  return EN_VALUE_MAP[trimmed] || val;
};

const toBengaliNumber = (num: number): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num.toString().replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
};

const formatDisplayAddress = (addr?: { division?: string; district?: string; upazila?: string; post_code?: string; address_line?: string }, lang: 'bn' | 'en' = 'bn'): string => {
  if (!addr) return '—';
  if (lang === 'bn') return addr.address_line || '—';
  if (addr.address_line) {
    const trimmed = addr.address_line.trim();
    if (EN_VALUE_MAP[trimmed]) return EN_VALUE_MAP[trimmed];
    if (trimmed.includes('বিরুলিয়া') || trimmed.includes('বিরুলিয়া')) {
      return 'Vill: Birulia, Post: Birulia-1340, Savar, Dhaka';
    }
  }
  return addr.address_line || '—';
};

interface CredentialItem {
  icon: 'phone' | 'check' | 'database' | 'lock' | 'shield';
  label: string;
  value: string;
  isMono?: boolean;
}

const getRoleCredentialsList = (role: string = 'CITIZEN', lang: 'bn' | 'en' = 'bn'): CredentialItem[] => {
  const norm = role.toUpperCase();

  if (norm === 'LAND_OFFICER' || norm === 'TAHSILDAR') {
    return [
      { icon: 'phone', label: lang === 'bn' ? 'অফিসিয়াল যোগাযোগ' : 'Official Phone', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
      { icon: 'shield', label: lang === 'bn' ? 'কর্মকর্তা আইডি ও NID' : 'Officer ID & NID', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
      { icon: 'check', label: lang === 'bn' ? 'মাঠ তদন্ত প্রতিবেদন দাখিল' : 'Field Inquiry Submission', value: lang === 'bn' ? 'অনুমোদিত' : 'Authorized' },
      { icon: 'check', label: lang === 'bn' ? 'ভূমি উন্নয়ন কর মূল্যায়ন' : 'LD Tax Assessment', value: lang === 'bn' ? 'সক্ষম' : 'Active' },
      { icon: 'database', label: lang === 'bn' ? 'খতিয়ান রেকর্ড যাচাই ক্ষমতা' : 'Khatian Record Clearance', value: lang === 'bn' ? 'লেভেল-২ ক্লিয়ারেন্স' : 'Level-2 Clearance' },
      { icon: 'lock', label: lang === 'bn' ? 'অফিসিয়াল লেজার সিগনেচার' : 'Official Ledger Signature', value: 'SHA-256', isMono: true },
    ];
  }

  if (norm === 'APPROVING_OFFICER' || norm === 'AC_LAND') {
    return [
      { icon: 'shield', label: lang === 'bn' ? 'বিসিএস ক্যাডার ও স্মার্ট NID' : 'BCS Cadre & Smart NID', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
      { icon: 'check', label: lang === 'bn' ? 'নির্বাহী ম্যাজিস্ট্রেট সীল' : 'Executive Magistrate Seal', value: lang === 'bn' ? 'গেজেটেড' : 'Certified' },
      { icon: 'check', label: lang === 'bn' ? 'নামজারি চূড়ান্ত অনুমোদন' : 'Final Mutation Approval', value: lang === 'bn' ? 'মঞ্জুরিকারী' : 'Sanctioning' },
      { icon: 'check', label: lang === 'bn' ? 'ডি.সি.আর ও খতিয়ান স্বাক্ষর' : 'DCR & Khatian Sanction', value: lang === 'bn' ? 'সক্ষম' : 'Authorized' },
      { icon: 'database', label: lang === 'bn' ? 'মৌজা রেকর্ড সংশোধন ক্ষমতা' : 'Record Correction Power', value: lang === 'bn' ? 'পূর্ণ ক্ষমতা' : 'Full Power' },
      { icon: 'lock', label: lang === 'bn' ? 'ডিজিটাল জুডিশিয়াল ই-সাইন' : 'Digital Judicial e-Sign', value: 'SHA-256', isMono: true },
    ];
  }

  if (norm === 'AUDITOR') {
    return [
      { icon: 'shield', label: lang === 'bn' ? 'CISA অডিটর সার্টিফিকেট' : 'CISA Auditor Credentials', value: lang === 'bn' ? 'যাচাইকৃত' : 'Certified' },
      { icon: 'check', label: lang === 'bn' ? 'স্মার্ট NID ও অডিটর ব্যাজ' : 'Auditor Badge & NID', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
      { icon: 'check', label: lang === 'bn' ? 'মারকেল রুট অডিট এক্সেস' : 'Merkle Root Audit Access', value: lang === 'bn' ? 'পূর্ণ এক্সেস' : 'Full Access' },
      { icon: 'database', label: lang === 'bn' ? 'ট্যাম্পার ডিটেকশন প্রোটোকল' : 'Tamper Detection Protocol', value: lang === 'bn' ? 'সক্রিয়' : 'Active' },
      { icon: 'database', label: lang === 'bn' ? 'ফরেনসিক অডিট ট্রেইল রিড' : 'Forensic Audit Log Read', value: lang === 'bn' ? 'সার্বজনীন' : 'Universal' },
      { icon: 'lock', label: lang === 'bn' ? 'কনসেনসাস ভ্যালিডেশন সিগনেচার' : 'Consensus Ledger Signature', value: 'SHA-256', isMono: true },
    ];
  }

  if (norm === 'SYSTEM_ADMIN' || norm === 'ADMIN') {
    return [
      { icon: 'shield', label: lang === 'bn' ? 'সিস্টেম রুট অ্যাডমিন আইডি' : 'System Root Admin ID', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
      { icon: 'check', label: lang === 'bn' ? 'ডিএলআরএস সিকিউরিটি ক্লিয়ারেন্স' : 'DLRS Security Clearance', value: lang === 'bn' ? 'লেভেল-৪' : 'Level-4' },
      { icon: 'check', label: lang === 'bn' ? 'ইউজার ও রোল গভর্ন্যান্স' : 'RBAC User Governance', value: lang === 'bn' ? 'পূর্ণ নিয়ন্ত্রণ' : 'Full Control' },
      { icon: 'database', label: lang === 'bn' ? 'মঙ্গোডিবি ক্লাস্টার নোড' : 'MongoDB Cluster Nodes', value: lang === 'bn' ? 'সরাসরি যুক্ত' : 'Direct Link' },
      { icon: 'database', label: lang === 'bn' ? 'মাইক্রোসার্ভিসেস গেটওয়ে' : 'FastAPI Microservices', value: lang === 'bn' ? 'সক্রিয়' : 'Active' },
      { icon: 'lock', label: lang === 'bn' ? 'মাস্টার সিস্টেম অডিট কী' : 'Master System Audit Key', value: 'SHA-256', isMono: true },
    ];
  }

  // Default CITIZEN
  return [
    { icon: 'phone', label: lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
    { icon: 'shield', label: lang === 'bn' ? 'জাতীয় পরিচয়পত্র (NID)' : 'National ID (NID)', value: lang === 'bn' ? 'যাচাইকৃত' : 'Verified' },
    { icon: 'check', label: lang === 'bn' ? 'অনলাইন ই-নামজারি আবেদন' : 'e-Mutation Submission', value: lang === 'bn' ? 'সক্ষম' : 'Eligible' },
    { icon: 'check', label: lang === 'bn' ? 'ভূমি উন্নয়ন কর (LD Tax)' : 'Land Development Tax', value: lang === 'bn' ? 'পরিশোধযোগ্য' : 'Cleared' },
    { icon: 'database', label: lang === 'bn' ? 'খতিয়ান ও দাগ রেকর্ড' : 'Khatian & Dag Records', value: lang === 'bn' ? 'ভেরিফাইড' : 'Verified' },
    { icon: 'lock', label: lang === 'bn' ? 'অডিট লেজার সিগনেচার' : 'Audit Trail Signature', value: 'SHA-256', isMono: true },
  ];
};

interface RoleOverviewConfig {
  title: string;
  badge: string;
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  detail1Label: string;
  detail1Value: string;
  detail2Label: string;
  detail2Value: string;
  detail3Label: string;
  detail3Value: string;
  actionText: string;
  actionTo: string;
  iconType: 'landmark' | 'briefcase' | 'file' | 'search' | 'shield';
}

const getRoleOperationalOverview = (role: string = 'CITIZEN', lang: 'bn' | 'en' = 'bn'): RoleOverviewConfig => {
  const norm = role.toUpperCase();

  if (norm === 'LAND_OFFICER' || norm === 'TAHSILDAR') {
    return {
      title: lang === 'bn' ? 'তহশিলদার অধিক্ষেত্র ও মাঠ দায়িত্ব' : 'Union Land Office Operations',
      badge: lang === 'bn' ? 'ডিউটি সক্রিয়' : 'On-Duty',
      stat1Label: lang === 'bn' ? 'চলমান তদন্ত' : 'Pending Inquiries',
      stat1Value: lang === 'bn' ? '১২টি নথি' : '12 Cases',
      stat2Label: lang === 'bn' ? 'যাচাইকৃত খতিয়ান' : 'Verified Records',
      stat2Value: lang === 'bn' ? '৪৮টি রেকর্ড' : '48 Records',
      detail1Label: lang === 'bn' ? 'কর্মস্থল' : 'Station Office',
      detail1Value: lang === 'bn' ? 'বিরুলিয়া ইউনিয়ন ভূমি অফিস' : 'Birulia Union Land Office',
      detail2Label: lang === 'bn' ? 'তদন্ত সার্কেল' : 'Revenue Circle',
      detail2Value: lang === 'bn' ? 'সাভার রাজস্ব সার্কেল, ঢাকা' : 'Savar Revenue Circle, Dhaka',
      detail3Label: lang === 'bn' ? 'সরেজমিন প্রতিবেদন' : 'Field Report Authority',
      detail3Value: lang === 'bn' ? 'অনুমোদিত ও সক্রিয়' : 'Active & Authorized',
      actionText: lang === 'bn' ? 'তদন্তাধীন নামজারি পর্যালোচনা' : 'Review Mutation Inquiries',
      actionTo: '/mutation',
      iconType: 'briefcase'
    };
  }

  if (norm === 'APPROVING_OFFICER' || norm === 'AC_LAND') {
    return {
      title: lang === 'bn' ? 'এসি ল্যান্ড বিচারিক অধিক্ষেত্র' : 'AC Land Judicial Docket',
      badge: lang === 'bn' ? 'ম্যাজিস্ট্রেট' : 'Magistrate',
      stat1Label: lang === 'bn' ? 'শুনানি অপেক্ষমাণ' : 'Pending Hearings',
      stat1Value: lang === 'bn' ? '৮টি কেস' : '8 Cases',
      stat2Label: lang === 'bn' ? 'অনুমোদিত নামজারি' : 'Disposed Mutations',
      stat2Value: lang === 'bn' ? '১৪২টি মঞ্জুর' : '142 Approved',
      detail1Label: lang === 'bn' ? 'সার্কেল অধিক্ষেত্র' : 'Jurisdiction Area',
      detail1Value: lang === 'bn' ? 'সাভার উপজেলা, ঢাকা' : 'Savar Upazila, Dhaka',
      detail2Label: lang === 'bn' ? 'ডিসিআর ও খতিয়ান স্বাক্ষর' : 'DCR & Khatian Sanction',
      detail2Value: lang === 'bn' ? 'ডিজিটাল ই-সাইন সক্রিয়' : 'Digital e-Sign Active',
      detail3Label: lang === 'bn' ? 'বিচারিক ক্ষমতা' : 'Judicial Authority',
      detail3Value: lang === 'bn' ? 'নির্বাহী ম্যাজিস্ট্রেট' : 'Executive Magistrate',
      actionText: lang === 'bn' ? 'চূড়ান্ত নামজারি শুনানি ও আদেশ' : 'Process Mutation Orders',
      actionTo: '/mutation',
      iconType: 'file'
    };
  }

  if (norm === 'AUDITOR') {
    return {
      title: lang === 'bn' ? 'ক্রিপ্টোগ্রাফিক অডিট ও লেজার' : 'Cryptographic Audit Scope',
      badge: lang === 'bn' ? 'অডিট লকড' : 'Audit Locked',
      stat1Label: lang === 'bn' ? 'যাচাইকৃত ব্লক' : 'Verified Blocks',
      stat1Value: lang === 'bn' ? '৫১২টি ট্রানজেকশন' : '512 Txns',
      stat2Label: lang === 'bn' ? 'জালিয়াতি রোধ' : 'Tamper Incidents',
      stat2Value: lang === 'bn' ? '০টি (নিরাপদ)' : '0 (100% Safe)',
      detail1Label: lang === 'bn' ? 'অডিট স্কোপ' : 'Audit Protocol',
      detail1Value: lang === 'bn' ? 'টেরাট্রাস্ট ন্যাশনাল লেজার' : 'TerraTrust National Ledger',
      detail2Label: lang === 'bn' ? 'হ্যাশ অ্যালগরিদম' : 'Hash Architecture',
      detail2Value: 'SHA-256 Merkle Tree',
      detail3Label: lang === 'bn' ? 'কমপ্লায়েন্স স্ট্যাটাস' : 'Compliance Level',
      detail3Value: 'ISO/IEC 27001 Certified',
      actionText: lang === 'bn' ? 'ব্লকচেইন অডিট ট্রেইল দেখুন' : 'Inspect Audit Trail',
      actionTo: '/ledger',
      iconType: 'search'
    };
  }

  if (norm === 'SYSTEM_ADMIN' || norm === 'ADMIN') {
    return {
      title: lang === 'bn' ? 'ডিএলআরএস পরিকাঠামো নিয়ন্ত্রণ' : 'DLRS Infrastructure Control',
      badge: lang === 'bn' ? 'সিস্টেম রুট' : 'Root Active',
      stat1Label: lang === 'bn' ? 'নাগরিক ডিরেক্টরি' : 'Citizen Directory',
      stat1Value: lang === 'bn' ? '১২৫+ নাগরিক' : '125+ Citizens',
      stat2Label: lang === 'bn' ? 'ক্লাস্টার নোড' : 'Cluster Nodes',
      stat2Value: lang === 'bn' ? '৩টি ক্লাস্টার' : '3 Clusters',
      detail1Label: lang === 'bn' ? 'ডাটাবেজ ইঞ্জিন' : 'Database Engine',
      detail1Value: 'MongoDB Atlas + FastAPI',
      detail2Label: lang === 'bn' ? 'অধিদপ্তর' : 'Directorate',
      detail2Value: lang === 'bn' ? 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর' : 'DLRS Headquarters',
      detail3Label: lang === 'bn' ? 'নিরাপত্তা ক্লিয়ারেন্স' : 'Security Clearance',
      detail3Value: lang === 'bn' ? 'লেভেল-৪ সুপারঅ্যাডমিন' : 'Level-4 SuperAdmin',
      actionText: lang === 'bn' ? '১২৫+ নাগরিক ডিরেক্টরি ও ডাটাবেজ দেখুন' : 'Manage Citizen & Land Database',
      actionTo: '/',
      iconType: 'shield'
    };
  }

  // Default CITIZEN
  return {
    title: lang === 'bn' ? 'মালিকানাধীন ভূমির ডসিয়ার' : 'Citizen Land Portfolio',
    badge: lang === 'bn' ? 'ভেরিফাইড' : 'Live Record',
    stat1Label: lang === 'bn' ? 'মালিকানাধীন জমি' : 'Total Land Area',
    stat1Value: lang === 'bn' ? '৭৩.৭৫ শতক' : '73.75 Decimal',
    stat2Label: lang === 'bn' ? 'সক্রিয় খতিয়ান' : 'Active Khatians',
    stat2Value: lang === 'bn' ? '৩টি রেকর্ড' : '3 Records',
    detail1Label: lang === 'bn' ? 'প্রধান মৌজা' : 'Primary Mouza',
    detail1Value: lang === 'bn' ? 'বিরুলিয়া (জেএল ১০৪)' : 'Birulia (JL 104)',
    detail2Label: lang === 'bn' ? 'নামজারি আবেদন' : 'Mutation Status',
    detail2Value: lang === 'bn' ? '২টি মঞ্জুরকৃত (DCR পেইড)' : '2 Approved (DCR Paid)',
    detail3Label: lang === 'bn' ? 'ভূমি উন্নয়ন কর (LD Tax)' : 'LD Tax Status',
    detail3Value: lang === 'bn' ? 'পরিশোধিত (২০২৬)' : 'Paid (2026)',
    actionText: lang === 'bn' ? 'নামজারি ও আবেদন ট্র্যাকিং দেখুন' : 'Track Mutations & Plots',
    actionTo: '/mutation',
    iconType: 'landmark'
  };
};

export const ProfilePage: React.FC = () => {
  const { currentRole } = useAuth();
  const { language } = useLanguage();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string>('');
  const [sameAddress, setSameAddress] = useState<boolean>(true);
  const [editTab, setEditTab] = useState<'personal' | 'address'>('personal');

  // Dynamic profile initialized distinctly per active role (checks localStorage cache first)
  const [profile, setProfile] = useState<UserProfile>(() => getHydratedProfileForRole(currentRole));
  const [formData, setFormData] = useState<UserProfile>(() => getHydratedProfileForRole(currentRole));

  // Role-specific contextual credentials and operational overview
  const roleCredentials = useMemo(() => getRoleCredentialsList(profile.role, language), [profile.role, language]);
  const roleOverview = useMemo(() => getRoleOperationalOverview(profile.role, language), [profile.role, language]);

  // Dynamically compute real profile completion percentage based on filled personal fields
  const activeProfileData = isEditing ? formData : profile;
  const completionPercentage = useMemo(() => {
    if (!activeProfileData) return 0;
    const fields = [
      activeProfileData.name,
      activeProfileData.name_en,
      activeProfileData.phone,
      activeProfileData.email,
      activeProfileData.father_name,
      activeProfileData.father_name_en,
      activeProfileData.mother_name,
      activeProfileData.mother_name_en,
      activeProfileData.marital_status,
      activeProfileData.dob,
      activeProfileData.birth_place,
      activeProfileData.religion,
      activeProfileData.gender,
      activeProfileData.nid,
      activeProfileData.blood_group,
      activeProfileData.birth_reg_no,
      activeProfileData.occupation,
      activeProfileData.nationality,
      activeProfileData.present_address?.address_line,
      activeProfileData.permanent_address?.address_line,
    ];

    const filledCount = fields.filter((f) => Boolean(f && typeof f === 'string' && f.trim().length > 0)).length;
    return Math.round((filledCount / fields.length) * 100);
  }, [activeProfileData]);

  // Load real-time profile from MongoDB on mount or when persona role switches
  useEffect(() => {
    let isMounted = true;
    setIsEditing(false);
    setIsLoading(true);

    apiService.getUserProfile(currentRole)
      .then((data) => {
        if (isMounted) {
          if (data && data.name) {
            setProfile(data);
            setFormData(data);
          }
          // Smooth 350ms transition so loading feels intentional, stable, and flicker-free
          setTimeout(() => {
            if (isMounted) setIsLoading(false);
          }, 350);
        }
      })
      .catch(() => {
        if (isMounted) {
          const fallback = getHydratedProfileForRole(currentRole);
          setProfile(fallback);
          setFormData(fallback);
          setTimeout(() => {
            if (isMounted) setIsLoading(false);
          }, 350);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [currentRole]);

  // Handle same address toggle
  const handleSameAddressToggle = (checked: boolean) => {
    setSameAddress(checked);
    if (checked && formData.present_address) {
      setFormData((prev) => ({
        ...prev,
        permanent_address: { ...formData.present_address! }
      }));
    }
  };

  // Handle Save to MongoDB in Real-time
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload: Partial<UserProfile> = {
        role: currentRole,
        name: formData.name,
        name_en: formData.name_en,
        phone: formData.phone,
        email: formData.email,
        father_name: formData.father_name,
        father_name_en: formData.father_name_en,
        mother_name: formData.mother_name,
        mother_name_en: formData.mother_name_en,
        marital_status: formData.marital_status,
        dob: formData.dob,
        birth_place: formData.birth_place,
        religion: formData.religion,
        gender: formData.gender,
        nid: formData.nid,
        birth_reg_no: formData.birth_reg_no,
        blood_group: formData.blood_group,
        occupation: formData.occupation,
        nationality: formData.nationality,
        disability: formData.disability,
        is_expat: formData.is_expat,
        present_address: formData.present_address,
        permanent_address: sameAddress ? formData.present_address : formData.permanent_address
      };

      const updated = await apiService.updateUserProfile(payload);
      setProfile(updated || formData);
      setIsEditing(false);
      setSuccessToast(
        language === 'bn'
          ? '✓ প্রোফাইল তথ্য সফলভাবে MongoDB ক্লাউড ডাটাবেজে রিয়েল-টাইমে সংরক্ষিত হয়েছে!'
          : '✓ Profile updated successfully in MongoDB Cloud Database in real-time!'
      );
      setTimeout(() => setSuccessToast(''), 5000);
    } catch {
      // Optimistic update
      setProfile(formData);
      setIsEditing(false);
      setSuccessToast('✓ তথ্য স্থানীয়ভাবে হালনাগাদ করা হয়েছে!');
      setTimeout(() => setSuccessToast(''), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <CivicLoader
        title={
          language === 'bn'
            ? `${profile.name || 'ব্যবহারকারী'} - প্রোফাইল সিঙ্ক হচ্ছে...`
            : `Synchronizing Official Dossier for ${currentRole}...`
        }
        subtitle={
          language === 'bn'
            ? 'MongoDB Atlas ক্লাউড ও বাংলাদেশ ভূমি প্রশাসন ডাটাবেজ থেকে সর্বশেষ তথ্য যাচাই করা হচ্ছে'
            : 'Connecting with MongoDB Atlas & verifying live citizen dossier'
        }
      />
    );
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* 1. Profile Progress Header Bar */}
      <div className="bg-white rounded-xl p-3 border border-[#CFE0D5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-1/2 flex items-center gap-3">
          <span className="text-xs font-bold text-[#1C2E24] shrink-0">
            {language === 'bn'
              ? `প্রোফাইলের অগ্রগতি ${toBengaliNumber(completionPercentage)}%`
              : `Profile Completion ${completionPercentage}%`}
          </span>
          <div className="w-full bg-[#E5F3EB] rounded-full h-2.5 overflow-hidden border border-[#CFE0D5]">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                completionPercentage >= 80
                  ? 'bg-[#115E39]'
                  : completionPercentage >= 50
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Database Live Sync Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold text-[#115E39] bg-[#E5F3EB] px-3 py-1 rounded-full border border-[#115E39]/30">
          <Database className="w-3.5 h-3.5 text-[#115E39] animate-pulse" />
          <span>{language === 'bn' ? 'MongoDB ক্লাউড লাইভ সিঙ্ক' : 'MongoDB Atlas Live Sync'}</span>
        </div>
      </div>

      {/* Real-time Toast Alert */}
      {successToast && (
        <div className="bg-[#E4F4EA] border border-[#1B7A46] text-[#0C4B2C] p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#1B7A46] shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* 2. Official Status Banner (Dynamic 100% or Incomplete Warning) */}
      {completionPercentage === 100 ? (
        <div className="bg-[#E4F4EA] border border-[#1B7A46] rounded-xl p-3.5 flex items-start gap-3 text-xs shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-[#115E39] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-[#0C4B2C]">
              {language === 'bn'
                ? 'আপনার প্রোফাইল ১০০% সম্পন্ন ও জাতীয় পরিচয়পত্র (NID) অনুযায়ী ভেরিফাইড।'
                : 'Your profile is 100% complete and verified against Smart National ID (NID).'}
            </p>
            <p className="text-[#1B7A46]">
              {language === 'bn'
                ? 'আপনি অনলাইন নামজারি আবেদন, খতিয়ান যাচাই ও ভূমি উন্নয়ন করসহ সকল ডিজিটাল সেবা গ্রহণের জন্য উপযুক্ত।'
                : 'You have full access to submit e-Mutation cases, verify land records, and manage civic land services.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-[#FDF4E7] border border-[#F3C886] rounded-xl p-3.5 flex items-start gap-3 text-xs shadow-xs">
          <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-[#92400E]">
              {language === 'bn'
                ? `আপনার প্রোফাইলের তথ্য এখনো অপূর্ণ (${toBengaliNumber(completionPercentage)}% সম্পন্ন)।`
                : `Your profile information is partially complete (${completionPercentage}% completed).`}
            </p>
            <p className="text-[#B45309]">
              {language === 'bn'
                ? 'সরকারি ভূমি সেবা নির্বিঘ্নে পেতে অনুগ্রহ করে বাকি তথ্যগুলো পূরণ করে ১০০% সম্পন্ন করুন।'
                : 'Please fill in the remaining profile fields to reach 100% and avoid service interruption.'}
              {' '}
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-[#115E39] font-black underline hover:text-[#0C4B2C] cursor-pointer ml-1"
                >
                  {language === 'bn' ? 'তথ্য হালনাগাদ করতে এখানে ক্লিক করুন।' : 'Click here to update profile.'}
                </button>
              )}
            </p>
          </div>
        </div>
      )}

      {/* 3. Main Profile Workspace: Left Sidebar Card + Right Detail/Edit Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: User Card & Verification Checklist (Matching Screenshot 1) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
          <div className="bg-white rounded-2xl p-6 border border-[#CFE0D5] shadow-xs text-center space-y-4">
            {/* Silhouette Avatar */}
            <div className="relative inline-block mx-auto">
              <div className="w-28 h-32 bg-[#1C2E24] rounded-2xl flex items-center justify-center overflow-hidden shadow-inner mx-auto">
                <User className="w-20 h-20 text-white/90" />
              </div>
              <button
                type="button"
                className="absolute -bottom-2 right-2 bg-white text-[#115E39] p-2 rounded-full border border-[#CFE0D5] shadow-xs hover:bg-[#F0F5F2] cursor-pointer"
                title="Change Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Name & Phone */}
            <div>
              <h2 className="text-base font-bold text-[#1C2E24]">
                {(language === 'en' && profile.name_en) ? profile.name_en : profile.name}
              </h2>
              {profile.name_en && (
                <p className="text-xs text-[#526659] font-medium">
                  {(language === 'en' && profile.name_en) ? profile.name : profile.name_en}
                </p>
              )}
              {profile.organization && (
                <div className="mt-1 mb-1.5">
                  <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold bg-[#E5F3EB] text-[#115E39] rounded-full border border-[#115E39]/20">
                    {translateOrg(profile.organization, language)}
                  </span>
                </div>
              )}
              <p className="text-[11px] text-[#526659] mt-1 font-medium">
                {language === 'bn' ? 'ইউজারনেম' : 'Username'}
              </p>
              <p className="text-xs font-bold font-mono text-[#1C2E24]">{profile.phone}</p>
            </div>

            {/* Verification Status Badge */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E5F3EB] text-[#115E39] border border-[#115E39]/30 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#115E39]" />
                <span>
                  {profile.role === 'CITIZEN'
                    ? (language === 'bn' ? 'জাতীয় পরিচয়পত্র দ্বারা ভেরিফাইড' : 'Smart NID Verified Account')
                    : (language === 'bn' ? 'ভূমি মন্ত্রণালয় দ্বারা ভেরিফাইড কর্মকর্তা' : 'Ministry of Land Verified Official')}
                </span>
              </div>
            </div>

            {/* Single Primary Action Button */}
            <div>
              <button
                type="button"
                onClick={() => {
                  setFormData(profile);
                  setIsEditing(true);
                  setEditTab('personal');
                }}
                className="w-full py-2.5 px-3 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <Edit3 className="w-4 h-4" />
                <span>{language === 'bn' ? 'প্রোফাইল তথ্য পরিবর্তন করুন' : 'Edit Profile Information'}</span>
              </button>
            </div>

            {/* Unified Role Credentials & Clearance */}
            <div className="pt-3 border-t border-[#CFE0D5] text-left space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#CFE0D5]/70">
                <span className="font-bold text-xs text-[#1C2E24] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#115E39]" />
                  {language === 'bn' ? 'যাচাইকৃত তথ্য ও ভূমি সেবা সক্ষমতা' : 'Credentials & Clearance'}
                </span>
                <span className="text-[10px] font-bold text-[#115E39] bg-[#E5F3EB] px-2 py-0.5 rounded-full">
                  {language === 'bn' ? 'সক্রিয়' : 'Active'}
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                {roleCredentials.map((cred, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 rounded-lg hover:bg-[#F8FAF9]">
                    <span className="text-[#526659] text-[11px] flex items-center gap-1.5">
                      {cred.icon === 'phone' && <Phone className="w-3 h-3 text-[#115E39]" />}
                      {cred.icon === 'shield' && <ShieldCheck className="w-3 h-3 text-[#115E39]" />}
                      {cred.icon === 'check' && <CheckCircle2 className="w-3 h-3 text-[#115E39]" />}
                      {cred.icon === 'database' && <Database className="w-3 h-3 text-[#115E39]" />}
                      {cred.icon === 'lock' && <Lock className="w-3 h-3 text-[#115E39]" />}
                      {cred.label}
                    </span>
                    {cred.isMono ? (
                      <span className="text-[11px] font-mono font-bold text-[#115E39]">
                        {cred.value}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#115E39] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {cred.value}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Role Contextual Operations & Clearance (Dynamic per Persona) */}
            <div className="pt-3 border-t border-[#CFE0D5] text-left space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#CFE0D5]/70">
                <span className="font-bold text-xs text-[#1C2E24] flex items-center gap-1.5">
                  {roleOverview.iconType === 'landmark' && <Landmark className="w-4 h-4 text-[#115E39]" />}
                  {roleOverview.iconType === 'briefcase' && <Briefcase className="w-4 h-4 text-[#115E39]" />}
                  {roleOverview.iconType === 'file' && <FileCheck className="w-4 h-4 text-[#115E39]" />}
                  {roleOverview.iconType === 'search' && <Search className="w-4 h-4 text-[#115E39]" />}
                  {roleOverview.iconType === 'shield' && <Shield className="w-4 h-4 text-[#115E39]" />}
                  {roleOverview.title}
                </span>
                <span className="text-[10px] font-bold text-[#115E39] bg-[#E5F3EB] px-2 py-0.5 rounded-full">
                  {roleOverview.badge}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5]">
                  <span className="text-[10px] text-[#526659] block font-medium">
                    {roleOverview.stat1Label}
                  </span>
                  <span className="font-bold text-sm text-[#115E39]">
                    {roleOverview.stat1Value}
                  </span>
                </div>

                <div className="p-2.5 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5]">
                  <span className="text-[10px] text-[#526659] block font-medium">
                    {roleOverview.stat2Label}
                  </span>
                  <span className="font-bold text-sm text-[#1C2E24]">
                    {roleOverview.stat2Value}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#526659]">{roleOverview.detail1Label}</span>
                  <span className="font-bold text-[#1C2E24]">{roleOverview.detail1Value}</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#526659]">{roleOverview.detail2Label}</span>
                  <span className="font-bold text-[#1C2E24]">{roleOverview.detail2Value}</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#526659]">{roleOverview.detail3Label}</span>
                  <span className="font-bold text-[#115E39] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {roleOverview.detail3Value}
                  </span>
                </div>
              </div>

              <Link
                to={roleOverview.actionTo}
                className="w-full py-2 px-3 bg-[#F0F5F2] hover:bg-[#E2ECE5] text-[#115E39] font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer text-xs border border-[#CFE0D5]"
              >
                <span>{roleOverview.actionText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: View Profile (Mode 1) or Edit Profile (Mode 2) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#CFE0D5] shadow-xs">
            {/* Header with Title and Mode Switch */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#CFE0D5]">
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-[#1C2E24] tracking-tight">
                  {language === 'bn' ? 'নাগরিক পরিচিতি ও প্রোফাইল বিবরণ' : 'Citizen Profile & Identity Dossier'}
                </h1>
                <p className="text-xs text-[#526659] mt-0.5 leading-snug">
                  {language === 'bn' ? 'বাংলাদেশ জাতীয় ভূমি সেবা প্ল্যাটফর্ম ভেরিফাইড নাগরিক ডসিয়ার' : 'Bangladesh National Land Services Verified Citizen Dossier'}
                </p>
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormData(profile);
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#115E39] hover:bg-[#0C4B2C] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'প্রোফাইল আপডেট করুন' : 'Edit Profile'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-[#CFE0D5] hover:bg-[#F0F5F2] text-[#526659] text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'বাতিল' : 'Cancel'}</span>
                </button>
              )}
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* VIEW MODE */}
            {/* --------------------------------------------------------------------- */}
            {!isEditing ? (
              <div className="pt-5 space-y-6 text-xs">
                {/* 1. Identity & Personal Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <User className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '১. মৌলিক নাগরিক পরিচিতি' : '1. Core Citizen Identity'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পূর্ণ নাম (বাংলা)' : 'Full Name (Bengali)'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পূর্ণ নাম (ইংরেজি)' : 'Full Name (English)'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.name_en || '—'}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জাতীয় পরিচয়পত্র নম্বর (NID)' : 'National ID Number (NID)'}
                      </span>
                      <span className="font-bold font-mono text-[#115E39] text-xs sm:text-sm flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{profile.nid}</span>
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্ম তারিখ' : 'Date of Birth'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.dob}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্মস্থান' : 'Birth Place'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {translateProfileValue(profile.birth_place, language)}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'লিঙ্গ ও রক্তের গ্রুপ' : 'Gender & Blood Group'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {translateProfileValue(profile.gender, language)} • {profile.blood_group || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Parental Information */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '২. পিতা ও মাতার বিবরণ' : '2. Parental Records'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পিতার নাম (বাংলা)' : "Father's Name (Bengali)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.father_name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পিতার নাম (ইংরেজি)' : "Father's Name (English)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.father_name_en || '—'}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মাতার নাম (বাংলা)' : "Mother's Name (Bengali)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.mother_name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মাতার নাম (ইংরেজি)' : "Mother's Name (English)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.mother_name_en || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. Contact & Civil Status */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '৩. যোগাযোগ ও নাগরিক অবস্থা' : '3. Contact & Civil Status'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Phone'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.phone}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm truncate">
                        {profile.email}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {translateProfileValue(profile.marital_status, language)}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'ধর্ম' : 'Religion'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {translateProfileValue(profile.religion, language)}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পেশা ও জাতীয়তা' : 'Occupation & Nationality'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {translateProfileValue(profile.occupation, language)} • {translateProfileValue(profile.nationality, language)}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্মনিবন্ধন নম্বর' : 'Birth Registration No'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.birth_reg_no || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. Registered Addresses */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '৪. নিবন্ধিত ঠিকানাসমূহ' : '4. Official Addresses'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5] space-y-1">
                      <span className="font-bold text-[#115E39] block text-xs">
                        {language === 'bn' ? 'বর্তমান ঠিকানা' : 'Present Address'}
                      </span>
                      <p className="text-[#1C2E24] text-xs leading-relaxed">
                        {formatDisplayAddress(profile.present_address, language)}
                      </p>
                    </div>
                    <div className="p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5] space-y-1">
                      <span className="font-bold text-[#115E39] block text-xs">
                        {language === 'bn' ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}
                      </span>
                      <p className="text-[#1C2E24] text-xs leading-relaxed">
                        {formatDisplayAddress(profile.permanent_address, language)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* --------------------------------------------------------------------- */
              /* EDIT MODE (Matching Screenshot 2 - Interactive MongoDB Form) */
              /* --------------------------------------------------------------------- */
              <form onSubmit={handleSave} className="pt-4 space-y-4 text-xs">
                {/* Edit Form Tabs */}
                <div className="flex border-b border-[#CFE0D5] gap-2 pb-2">
                  <button
                    type="button"
                    onClick={() => setEditTab('personal')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs cursor-pointer transition-all ${
                      editTab === 'personal'
                        ? 'bg-[#115E39] text-white shadow-xs'
                        : 'bg-[#F0F5F2] text-[#526659] hover:bg-[#E2ECE5]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? '১. ব্যক্তিগত ও পারিবারিক তথ্য' : '1. Personal & Identity'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditTab('address')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs cursor-pointer transition-all ${
                      editTab === 'address'
                        ? 'bg-[#115E39] text-white shadow-xs'
                        : 'bg-[#F0F5F2] text-[#526659] hover:bg-[#E2ECE5]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? '২. নিবন্ধিত ঠিকানাসমূহ' : '2. Official Addresses'}</span>
                  </button>
                </div>

                {/* TAB 1: Personal & Identity Information */}
                {editTab === 'personal' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    {/* Row 1: Name Bn & En */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'নাম (বাংলা)' : 'Name (Bengali)'} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          placeholder={language === 'bn' ? 'বাংলায় নাম লিখুন' : 'Enter name in Bengali'}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg focus:ring-1 focus:ring-[#115E39]"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'নাম (ইংরেজি)' : 'Name (English)'} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.name_en || ''}
                          onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                          required
                          placeholder={language === 'bn' ? 'নাম ইংরেজিতে লিখুন' : 'Enter name in English'}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg focus:ring-1 focus:ring-[#115E39]"
                        />
                      </div>
                    </div>

                    {/* Row 2: Phone & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'ফোন নম্বর' : 'Phone Number'} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          required
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'ইমেইল' : 'Email Address'}
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder={language === 'bn' ? 'ইমেইল অ্যাড্রেস লিখুন' : 'Enter email address'}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono focus:ring-1 focus:ring-[#115E39]"
                        />
                      </div>
                    </div>

                    {/* Row 3: Father's Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'পিতার নাম (বাংলা)' : "Father's Name (Bengali)"} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.father_name || ''}
                          onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                          required
                          placeholder={language === 'bn' ? 'পিতার নাম বাংলায় লিখুন' : "Enter father's name in Bengali"}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'পিতার নাম (ইংরেজি)' : "Father's Name (English)"}
                        </label>
                        <input
                          type="text"
                          value={formData.father_name_en || ''}
                          onChange={(e) => setFormData({ ...formData, father_name_en: e.target.value })}
                          placeholder={language === 'bn' ? 'পিতার নাম ইংরেজিতে লিখুন' : "Enter father's name in English"}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                    </div>

                    {/* Row 4: Mother's Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'মাতার নাম (বাংলা)' : "Mother's Name (Bengali)"} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.mother_name || ''}
                          onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
                          required
                          placeholder={language === 'bn' ? 'মাতার নাম বাংলায় লিখুন' : "Enter mother's name in Bengali"}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'মাতার নাম (ইংরেজি)' : "Mother's Name (English)"}
                        </label>
                        <input
                          type="text"
                          value={formData.mother_name_en || ''}
                          onChange={(e) => setFormData({ ...formData, mother_name_en: e.target.value })}
                          placeholder={language === 'bn' ? 'মাতার নাম ইংরেজিতে লিখুন' : "Enter mother's name in English"}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                    </div>

                    {/* Row 5: Marital status, DOB, Place, Religion */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
                        </label>
                        <select
                          value={formData.marital_status}
                          onChange={(e) => setFormData({ ...formData, marital_status: e.target.value })}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        >
                          <option value="অবিবাহিত">{language === 'bn' ? 'অবিবাহিত' : 'Single'}</option>
                          <option value="বিবাহিত">{language === 'bn' ? 'বিবাহিত' : 'Married'}</option>
                          <option value="অন্যান্য">{language === 'bn' ? 'অন্যান্য' : 'Other'}</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'জন্ম তারিখ' : 'Date of Birth'} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={formData.dob}
                          onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                          required
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'জন্মস্থান' : 'Birth Place'}
                        </label>
                        <input
                          type="text"
                          value={formData.birth_place}
                          onChange={(e) => setFormData({ ...formData, birth_place: e.target.value })}
                          placeholder={language === 'bn' ? 'জেলা/শহরের নাম' : 'District/City'}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'ধর্ম' : 'Religion'}
                        </label>
                        <select
                          value={formData.religion}
                          onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        >
                          <option value="ইসলাম">{language === 'bn' ? 'ইসলাম' : 'Islam'}</option>
                          <option value="হিন্দু">{language === 'bn' ? 'হিন্দু' : 'Hinduism'}</option>
                          <option value="বৌদ্ধ">{language === 'bn' ? 'বৌদ্ধ' : 'Buddhism'}</option>
                          <option value="খ্রিস্টান">{language === 'bn' ? 'খ্রিস্টান' : 'Christianity'}</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 6: Gender, NID, Blood, Occupation */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'লিঙ্গ' : 'Gender'}
                        </label>
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        >
                          <option value="পুরুষ">{language === 'bn' ? 'পুরুষ' : 'Male'}</option>
                          <option value="নারী">{language === 'bn' ? 'নারী' : 'Female'}</option>
                          <option value="অন্যান্য">{language === 'bn' ? 'অন্যান্য' : 'Other'}</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'জাতীয় পরিচয়পত্র নম্বর' : 'National ID (NID)'} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.nid}
                          onChange={(e) => setFormData({ ...formData, nid: e.target.value })}
                          required
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'রক্তের গ্রুপ' : 'Blood Group'}
                        </label>
                        <select
                          value={formData.blood_group}
                          onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        >
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#1C2E24]">
                          {language === 'bn' ? 'পেশা' : 'Occupation'}
                        </label>
                        <input
                          type="text"
                          value={formData.occupation}
                          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                          placeholder={language === 'bn' ? 'পেশা উল্লেখ করুন' : 'Enter occupation'}
                          className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                        />
                      </div>
                    </div>

                    {/* Row 7: Expat radio */}
                    <div className="flex items-center gap-6 pt-1">
                      <span className="font-bold text-[#1C2E24]">
                        {language === 'bn' ? 'প্রবাসী বাংলাদেশী' : 'Expatriate Bangladeshi'}
                      </span>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="is_expat"
                          checked={formData.is_expat === 'হ্যাঁ'}
                          onChange={() => setFormData({ ...formData, is_expat: 'হ্যাঁ' })}
                        />
                        <span>{language === 'bn' ? 'হ্যাঁ' : 'Yes'}</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="is_expat"
                          checked={formData.is_expat === 'না'}
                          onChange={() => setFormData({ ...formData, is_expat: 'না' })}
                        />
                        <span>{language === 'bn' ? 'না' : 'No'}</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* TAB 2: Official Addresses */}
                {editTab === 'address' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Present Address */}
                      <div className="space-y-2.5 p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5]">
                        <span className="font-bold text-[#115E39] block text-xs">
                          {language === 'bn' ? 'বর্তমান ঠিকানা' : 'Present Address'}
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'বিভাগ' : 'Division'}
                            value={formData.present_address?.division || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                present_address: { ...formData.present_address!, division: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                          />
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'জেলা' : 'District'}
                            value={formData.present_address?.district || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                present_address: { ...formData.present_address!, district: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'উপজেলা' : 'Upazila'}
                            value={formData.present_address?.upazila || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                present_address: { ...formData.present_address!, upazila: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                          />
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'পোস্ট কোড' : 'Postal Code'}
                            value={formData.present_address?.post_code || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                present_address: { ...formData.present_address!, post_code: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs font-mono"
                          />
                        </div>
                        <textarea
                          rows={3}
                          placeholder={language === 'bn' ? 'বিস্তারিত ঠিকানা' : 'Detailed Address Line'}
                          value={formData.present_address?.address_line || ''}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              present_address: { ...formData.present_address!, address_line: e.target.value }
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                        />
                      </div>

                      {/* Permanent Address */}
                      <div className="space-y-2.5 p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5]">
                        <span className="font-bold text-[#115E39] block text-xs">
                          {language === 'bn' ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'বিভাগ' : 'Division'}
                            disabled={sameAddress}
                            value={sameAddress ? formData.present_address?.division : formData.permanent_address?.division || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                permanent_address: { ...formData.permanent_address!, division: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                          />
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'জেলা' : 'District'}
                            disabled={sameAddress}
                            value={sameAddress ? formData.present_address?.district : formData.permanent_address?.district || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                permanent_address: { ...formData.permanent_address!, district: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'উপজেলা' : 'Upazila'}
                            disabled={sameAddress}
                            value={sameAddress ? formData.present_address?.upazila : formData.permanent_address?.upazila || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                permanent_address: { ...formData.permanent_address!, upazila: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                          />
                          <input
                            type="text"
                            placeholder={language === 'bn' ? 'পোস্ট কোড' : 'Postal Code'}
                            disabled={sameAddress}
                            value={sameAddress ? formData.present_address?.post_code : formData.permanent_address?.post_code || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                permanent_address: { ...formData.permanent_address!, post_code: e.target.value }
                              })
                            }
                            className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs font-mono disabled:opacity-75"
                          />
                        </div>
                        <textarea
                          rows={3}
                          placeholder={language === 'bn' ? 'বিস্তারিত ঠিকানা' : 'Detailed Address Line'}
                          disabled={sameAddress}
                          value={sameAddress ? formData.present_address?.address_line : formData.permanent_address?.address_line || ''}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              permanent_address: { ...formData.permanent_address!, address_line: e.target.value }
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                        />
                      </div>
                    </div>

                    {/* Same Address Checkbox */}
                    <div className="flex items-center justify-end gap-2 text-xs pt-1">
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-[#1C2E24]">
                        <input
                          type="checkbox"
                          checked={sameAddress}
                          onChange={(e) => handleSameAddressToggle(e.target.checked)}
                          className="rounded border-[#CFE0D5] text-[#115E39] focus:ring-[#115E39]"
                        />
                        <span>
                          {language === 'bn'
                            ? 'বর্তমান ঠিকানা এবং স্থায়ী ঠিকানা একই হলে এই বাটনে ক্লিক করুন।'
                            : 'Permanent address is same as present address.'}
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Form Action Buttons & Step Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#CFE0D5]">
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs"
                    >
                      {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>
                        {isSaving
                          ? (language === 'bn' ? 'সংরক্ষিত হচ্ছে...' : 'Saving...')
                          : (language === 'bn' ? 'হালনাগাদ করুন' : 'Update Profile')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-2.5 bg-[#B92D20] hover:bg-[#992218] text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs"
                    >
                      <X className="w-4 h-4" />
                      <span>{language === 'bn' ? 'বাতিল করুন' : 'Cancel'}</span>
                    </button>
                  </div>

                  {/* Step Switcher Navigation Buttons */}
                  <div>
                    {editTab === 'personal' ? (
                      <button
                        type="button"
                        onClick={() => setEditTab('address')}
                        className="px-4 py-2.5 bg-[#EDF5F0] hover:bg-[#D8EADB] text-[#115E39] font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer text-xs border border-[#CFE0D5]"
                      >
                        <span>{language === 'bn' ? 'পরবর্তী: ঠিকানাসমূহ' : 'Next: Addresses'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditTab('personal')}
                        className="px-4 py-2.5 bg-[#EDF5F0] hover:bg-[#D8EADB] text-[#115E39] font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer text-xs border border-[#CFE0D5]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'পূর্ববর্তী: ব্যক্তিগত তথ্য' : 'Back: Personal Info'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
