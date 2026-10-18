import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  ShieldCheck,
  Server,
  Cpu,
  Activity,
  PhoneCall,
  ExternalLink,
  Lock,
  UserCheck,
  FileCheck2,
  Scale,
  History,
  Settings,
  BookOpen,
} from 'lucide-react';

interface RoleMatrixItem {
  id: string;
  badgeClass: string;
  icon: React.ElementType;
  iconColor: string;
  titleBn: string;
  titleEn: string;
  scopeBn: string;
  scopeEn: string;
}

const ROLES_DATA: RoleMatrixItem[] = [
  {
    id: 'CITIZEN',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: UserCheck,
    iconColor: 'text-blue-600',
    titleBn: 'সাধারণ নাগরিক / আবেদনকারী',
    titleEn: 'Citizen / Land Owner',
    scopeBn: 'নিজের জমির রেকর্ড ও পর্চা যাচাই, দলিল হ্যাশ সত্যতা পরীক্ষা, অনলাইনে নতুন ই-নামজারি আবেদন দাখিল, রিয়েল-টাইম আবেদনের অগ্রগতি ট্র্যাকিং এবং অনুমোদিত ডিসিআর (DCR) রসিদ ও সনদ প্রিন্ট।',
    scopeEn: 'Search & view personal land records, verify deed cryptographic hashes, submit e-Mutation applications online, track case progress in real-time, and download/print verified DCR certificates.'
  },
  {
    id: 'LAND_OFFICER',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    icon: FileCheck2,
    iconColor: 'text-emerald-600',
    titleBn: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা / তশীলদার',
    titleEn: 'Union Land Officer / Tahsildar',
    scopeBn: 'আবেদনকৃত দলিলের স্ক্যান পর্যালোচনা, সরজমিন তদন্ত ও ফিল্ড ইনকোয়ারি রিপোর্ট প্রস্তুত, নথিতে কোনো অসঙ্গতি থাকলে Needs Correction চিহ্নিত করা এবং প্রস্তাবিত খতিয়ান বিবরণী প্রস্তুত।',
    scopeEn: 'Review deed scans & porchas, conduct field inquiries, submit formal inspection reports, flag discrepancies for applicant corrections, and prepare draft proposal schedules.'
  },
  {
    id: 'APPROVING_OFFICER',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: Scale,
    iconColor: 'text-amber-600',
    titleBn: 'সহকারী কমিশনার (ভূমি) / এসি ল্যান্ড',
    titleEn: 'Assistant Commissioner (Land) / AC Land',
    scopeBn: 'আইনি শুনানি পর্যালোচনা, নামজারি আবেদন চূড়ান্ত অনুমোদন বা খারিজকরণ, নতুন জমাভাগ খতিয়ান নম্বর বরাদ্দ, সরকারি ডিসিআর ফি আদায়ের অনুমতি প্রদান এবং ডিজিটাল স্বাক্ষর সংবলিত নামজারি আদেশ জারি।',
    scopeEn: 'Conduct official case hearings, grant statutory approvals or rejections, assign newly generated mutation khatian numbers, certify DCR fee clearances, and issue digitally certified mutation orders.'
  },
  {
    id: 'AUDITOR',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: History,
    iconColor: 'text-purple-600',
    titleBn: 'কমপ্লায়েন্স ও নিরাপত্তা অডিটর',
    titleEn: 'Compliance & Security Auditor',
    scopeBn: 'ক্রিপ্টোগ্রাফিক অডিট লেজার ও হ্যাশ কনসেনসাস তদারকি, পূর্ববর্তী ও বর্তমান ব্লকের হ্যাশ চেইনিং অক্ষত থাকা নিশ্চিতকরণ এবং কোনো নথিতে অননুমোদিত হস্তক্ষেপ (Tamper Attempt) ঘটলে তা তদন্ত করা।',
    scopeEn: 'Inspect cryptographic audit ledger blocks, mathematically verify blockchain-style hash continuity, monitor audit trails, and investigate unauthorized tampering or record alteration attempts.'
  },
  {
    id: 'SYSTEM_ADMIN',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    icon: Settings,
    iconColor: 'text-rose-600',
    titleBn: 'সিস্টেম অ্যাডমিনিস্ট্রেটর',
    titleEn: 'System Administrator',
    scopeBn: 'সার্বিক ইউজার ও রোল ম্যানেজমেন্ট, নাগরিক ও কর্মকর্তা প্রোফাইল ব্যবস্থাপনা, সিস্টেম কনফিগারেশন, ডেটাবেজ ব্যাকআপ ও প্ল্যাটফর্মের মাইক্রোসার্ভিসসমূহের সক্রিয়তা নিশ্চিতকরণ।',
    scopeEn: 'Manage platform users & RBAC roles, maintain citizen & official directory, configure security settings, manage data backups, and oversee end-to-end ecosystem health.'
  }
];

export const DocsPage: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-gov-primary-light text-gov-primary font-bold">
              {language === 'bn' ? 'অফিসিয়াল নীতি ও ম্যানুয়াল' : 'Official Policy & Handbook'}
            </span>
            <Badge variant="info" size="sm">
              {language === 'bn' ? 'আইনি ও প্রযুক্তিগত স্ট্যান্ডার্ড' : 'CivicTech Standard'}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">
            {language === 'bn' ? 'প্ল্যাটফর্ম পরিচালনা নীতিমালা ও নির্দেশিকা' : 'Platform Governance & Operational Guidelines'}
          </h1>
          <p className="text-sm text-gov-muted">
            {language === 'bn'
              ? 'নাগরিক সেবা গ্রহণ, ভূমি রেকর্ড প্রক্রিয়াকরণ, তথ্য সুরক্ষা এবং প্রাতিষ্ঠানিক রোল-ভিত্তিক এক্সেস কন্ট্রোল (RBAC) কাঠামো'
              : 'Comprehensive manual for citizen services, land record verification, data privacy, and Role-Based Access Control (RBAC)'}
          </p>
        </div>

        {/* Support Hotline Badge Card */}
        <div className="text-xs bg-gov-surface border border-gov-border px-3.5 py-2.5 rounded-xl text-gov-muted max-w-sm shadow-2xs">
          <p className="font-semibold text-gov-primary flex items-center gap-1.5">
            <PhoneCall className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{language === 'bn' ? 'সার্বক্ষণিক হেল্পলাইন ও সহায়তা' : '24/7 Support Hotline'}</span>
          </p>
          <p className="text-[11px] mt-0.5 leading-relaxed">
            {language === 'bn'
              ? 'ভূমি সেবা সহায়তা কল সেন্টার: ১৬১২২ (টোল ফ্রি) অথবা support@terratrust.gov.bd'
              : 'Land Services Citizen Call Center: 16122 (Toll Free) or support@terratrust.gov.bd'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance & Data Protection Card */}
        <Card
          title={
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gov-primary" />
              <span>{language === 'bn' ? 'তথ্য সুরক্ষা ও নাগরিক গোপনীয়তা নীতিমালা' : 'Citizen Privacy & Data Protection Policy'}</span>
            </div>
          }
          subtitle={
            language === 'bn'
              ? 'ভূমি সেবা ডিজিটাল নিরাপত্তা এবং নাগরিক ব্যক্তিগত তথ্য সুরক্ষা মানদণ্ড'
              : 'Institutional security compliance and citizen data privacy protocols'
          }
        >
          <div className="space-y-3.5 text-xs text-gov-muted leading-relaxed">
            <p>
              {language === 'bn'
                ? 'নাগরিকদের ব্যক্তিগত তথ্যের সুরক্ষা এবং ভূমি ব্যবস্থার আইনি অখণ্ডতা রক্ষায় প্ল্যাটফর্মটি আধুনিক ক্রিপ্টোগ্রাফিক প্রোটোকল ও কঠোর প্রাতিষ্ঠানিক নিরাপত্তা মডেল অনুসরণ করে।'
                : 'To ensure citizen confidentiality and land administration integrity, this platform strictly adheres to zero-trust cryptographic protocols and national digital data protection standards.'}
            </p>
            <div className="p-3.5 bg-gov-bg rounded-xl border border-gov-border space-y-2 font-mono text-[11px] text-gov-text">
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span className="font-sans font-medium text-gov-text">
                  {language === 'bn' ? 'এন্ড-টু-এন্ড ক্রিপ্টোগ্রাফিক হ্যাশিং (SHA-256) ও অপরিবর্তনীয় অডিট ট্রেইল' : 'End-to-End Cryptographic Hashing (SHA-256) & Tamper-Evident Ledger'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span className="font-sans font-medium text-gov-text">
                  {language === 'bn' ? 'সুরক্ষিত জাতীয় পরিচয়পত্র (NID) ও ভূমির মালিকানা ক্রস-ভেরিফিকেশন' : 'Secure National Identity (NID) & Ownership Cross-Verification'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span className="font-sans font-medium text-gov-text">
                  {language === 'bn' ? 'ঐতিহাসিক জরিপ চেইন সংরক্ষণ: CS (১৮৮৮), SA (১৯৫৬), RS (১৯৬২), BS (আধুনিক)' : 'Historical Survey Chain Custody: CS (1888), SA (1956), RS (1962), BS (Modern)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span className="font-sans font-medium text-gov-text">
                  {language === 'bn' ? 'স্বয়ংক্রিয় টেম্পার ডিটেকশন ও রিয়েল-টাইম সিকিউরিটি অ্যালার্ট ইঞ্জিন' : 'Automated Tamper Detection & Real-time Security Notification System'}
                </span>
              </div>
            </div>
            <div className="pt-1 flex items-center justify-between text-[11px] text-gov-muted border-t border-gov-border/60">
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>{language === 'bn' ? 'নিরাপত্তা স্ট্যান্ডার্ড: ISO/IEC 27001 অনুরূপ' : 'Security Standard: ISO/IEC 27001 Aligned'}</span>
              </span>
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'এনক্রিপশন সক্রিয়' : 'Encryption Active'}</span>
              </span>
            </div>
          </div>
        </Card>

        {/* System Architecture & Service Status Card */}
        <Card
          title={
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-gov-primary" />
              <span>{language === 'bn' ? 'সিস্টেম আর্কিটেকচার ও সার্ভিস স্ট্যাটাস' : 'Platform Architecture & Service Status'}</span>
            </div>
          }
          subtitle={
            language === 'bn'
              ? 'প্ল্যাটফর্মের কেন্দ্রীয় মাইক্রোসার্ভিস ও রিয়েল-টাইম সার্ভিস সংযোগ'
              : 'Core platform microservices and live service health endpoints'
          }
        >
          <div className="space-y-3">
            {/* Service Status Rows */}
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-950">
                      {language === 'bn' ? 'FastAPI হাইপার-পারফরম্যান্স কোর' : 'FastAPI High-Performance Core'}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-mono">Python 3.12 • MongoDB 6.0+ Cluster</p>
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  {language === 'bn' ? 'সচল' : 'ONLINE'}
                </Badge>
              </div>

              <div className="p-2.5 rounded-lg border border-teal-200 bg-teal-50/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-teal-950">
                      {language === 'bn' ? 'OCR ও কম্পিউটার ভিশন ইঞ্জিন' : 'OCR & Computer Vision Engine'}
                    </p>
                    <p className="text-[10px] text-teal-700 font-mono">Tesseract v5.5 (Bengali & English) • OpenCV</p>
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  {language === 'bn' ? 'প্রস্তুত' : 'READY'}
                </Badge>
              </div>

              <div className="p-2.5 rounded-lg border border-blue-200 bg-blue-50/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-blue-950">
                      {language === 'bn' ? 'ই-নামজারি স্টেট-মেশিন ওয়ার্কফ্লো' : 'e-Mutation State-Machine Engine'}
                    </p>
                    <p className="text-[10px] text-blue-700 font-mono">6-Stage Role Gated Consensus Pipeline</p>
                  </div>
                </div>
                <Badge variant="info" size="sm">
                  {language === 'bn' ? 'সিনক্রোনাইজড' : 'SYNCED'}
                </Badge>
              </div>
            </div>

            {/* Helpline and API Documentation Quick Links */}
            <div className="pt-2 border-t border-gov-border/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-gov-primary font-semibold text-[11px]">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                <span>{language === 'bn' ? 'জাতীয় ভূমি হেল্পলাইন: ১৬১২২' : 'National Land Helpline: 16122'}</span>
              </div>
              <a
                href="https://terratrust-backend-xg63.onrender.com/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gov-primary hover:underline"
              >
                <span>{language === 'bn' ? 'ওপেন OpenAPI ডকস' : 'OpenAPI Specs'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </Card>
      </div>

      {/* 5 System Roles & RBAC Matrix Section */}
      <Card
        title={
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gov-primary" />
            <span>{language === 'bn' ? 'ব্যবহারকারী রোল ও অনুমতি ম্যাট্রিক্স (RBAC)' : 'User Roles & Access Control Matrix (RBAC)'}</span>
          </div>
        }
        subtitle={
          language === 'bn'
            ? 'সিস্টেমে ৫টি প্রধান প্রশাসনিক ও নাগরিক রোল এবং তাদের নির্দিষ্ট কার্যপরিধি'
            : 'Five defined system roles, their responsibilities and authorized operational scopes'
        }
      >
        {/* Mobile View: Clean Stacked Cards */}
        <div className="block md:hidden space-y-3">
          {ROLES_DATA.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.id}
                className="p-3.5 bg-gov-bg/60 rounded-xl border border-gov-border space-y-2.5 transition-shadow hover:shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gov-surface border border-gov-border flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 ${r.iconColor}`} />
                    </div>
                    <span className="font-bold text-xs text-gov-text">
                      {language === 'bn' ? r.titleBn : r.titleEn}
                    </span>
                  </div>
                  <span className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded border ${r.badgeClass}`}>
                    {r.id}
                  </span>
                </div>
                <div className="pt-2 border-t border-gov-border/60">
                  <p className="text-[11px] text-gov-muted leading-relaxed">
                    {language === 'bn' ? r.scopeBn : r.scopeEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop View: Structured Table with Min-Width */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[650px]">
            <thead>
              <tr className="border-b border-gov-border text-gov-muted uppercase tracking-wider bg-gov-bg/60">
                <th className="py-3 px-3 font-bold w-44">{language === 'bn' ? 'রোল কোড' : 'Role Identifier'}</th>
                <th className="py-3 px-3 font-bold w-64">{language === 'bn' ? 'পদবী ও ভূমিকা' : 'Designation / Persona'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'অনুমতি, দায়িত্ব ও কার্যপরিধি' : 'Authorized Scope & Responsibilities'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              {ROLES_DATA.map((r) => {
                const Icon = r.icon;
                return (
                  <tr key={r.id} className="hover:bg-gov-bg/50 transition-colors">
                    <td className="py-3.5 px-3">
                      <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded border ${r.badgeClass}`}>
                        {r.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-gov-text">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${r.iconColor} shrink-0`} />
                        <span>{language === 'bn' ? r.titleBn : r.titleEn}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-gov-muted leading-relaxed">
                      {language === 'bn' ? r.scopeBn : r.scopeEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
