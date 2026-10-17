import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
export const DocsPage: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-gov-border pb-4">
        <div className="flex items-center gap-2">
          <Badge variant="info" size="sm">CivicTech Reference</Badge>
          <span className="text-xs text-gov-muted">DIU LandTech Innovation Hackathon 2026</span>
        </div>
        <h1 className="text-2xl font-bold text-gov-text mt-1">
          {language === 'bn' ? 'সিস্টেম ডকুমেন্টেশন ও ডেভেলপমেন্ট গাইড' : 'System Documentation & Setup Guide'}
        </h1>
        <p className="text-sm text-gov-muted">
          {language === 'bn'
            ? 'আর্কিটেকচার, এপিআই কন্ট্রাক্ট এবং হ্যাকাথন সেকশন 8 কমপ্লায়েন্স বিবরণী'
            : 'Architecture, API contracts, local execution, and Rulebook Section 8 compliance'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Compliance Card */}
        <Card title={language === 'bn' ? '100% সিন্থেটিক ডাটা ও প্রাইভেসি পলিসি' : '100% Synthetic Data & Privacy Policy'}>
          <div className="space-y-3 text-xs text-gov-muted leading-relaxed">
            <p>
              {language === 'bn'
                ? 'হ্যাকাথন রুলবুকের 8 নম্বর অনুচ্ছেদ অনুযায়ী এই প্রজেক্টে কোনো জীবিত বা মৃত নাগরিকের আসল নাম, NID বা আসল জমির দলিল ব্যবহার করা হয়নি।'
                : 'Per Section 8 of the LandTech 2026 Rulebook, zero real personal identifiable information (PII) is collected or displayed.'}
            </p>
            <div className="p-3 bg-gov-bg rounded-lg border border-gov-border space-y-1 font-mono text-[11px] text-gov-text">
              <div>✓ Synthetic NID: SYNTH-NID-XXXXXXXXXX</div>
              <div>✓ Synthetic Survey: CS (1888), SA (1956), RS (1962), BS (Modern)</div>
              <div>✓ Purely Local Prototype Security Validation</div>
            </div>
          </div>
        </Card>

        {/* Execution Commands Card */}
        <Card title={language === 'bn' ? 'লোকাল রান কমান্ডস' : 'Local PowerShell Commands'}>
          <div className="space-y-3 text-xs font-mono">
            <div>
              <span className="text-gov-muted block text-[11px] font-sans">Frontend (Vite + React 18):</span>
              <pre className="p-2.5 bg-gov-bg border border-gov-border rounded text-gov-primary mt-1">
                cd frontend{'\n'}npm install{'\n'}npm run dev
              </pre>
            </div>
            <div>
              <span className="text-gov-muted block text-[11px] font-sans">Backend (FastAPI + Python 3.12):</span>
              <pre className="p-2.5 bg-gov-bg border border-gov-border rounded text-gov-primary mt-1">
                cd backend{'\n'}.\.venv\Scripts\Activate.ps1{'\n'}uvicorn app.main:app --reload
              </pre>
            </div>
          </div>
        </Card>
      </div>

      {/* 5 System Roles & RBAC Matrix Section */}
      <Card
        title={language === 'bn' ? 'ব্যবহারকারী রোল ও অনুমতি ম্যাট্রিক্স (RBAC)' : 'User Roles & Access Control Matrix (RBAC)'}
        subtitle={
          language === 'bn'
            ? 'সিস্টেমে ৫টি প্রধান ব্যবহারকারী রোল এবং তাদের নির্দিষ্ট কার্যপরিধি'
            : 'Five defined system roles and their authorized functional scopes'
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gov-border text-gov-muted uppercase tracking-wider bg-gov-bg/60">
                <th className="py-3 px-3 font-bold">Role</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'পদবী / ভূমিকা' : 'Title / Persona'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'কী করতে পারবে (অনুমতি ও দায়িত্ব)' : 'Scope & Permissions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              <tr className="hover:bg-gov-bg/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-gov-primary">1. CITIZEN</td>
                <td className="py-3 px-3 font-semibold text-gov-text">{language === 'bn' ? 'সাধারণ নাগরিক / জমির মালিক' : 'Citizen / Land Owner'}</td>
                <td className="py-3 px-3 text-gov-muted">
                  {language === 'bn'
                    ? 'নিজের জমির তথ্য ও পর্চা আপলোড/OCR করা, দলিল হ্যাশ যাচাই, ই-নামজারি আবেদন দাখিল ও লাইভ ট্র্যাকিং, অনুমোদিত DCR রশিদ ও সনদ প্রিন্ট।'
                    : 'View personal land records, run OCR on khatians, verify deed hashes, apply for e-Mutation, track status & print DCR certificate.'}
                </td>
              </tr>
              <tr className="hover:bg-gov-bg/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-gov-primary">2. LAND_OFFICER</td>
                <td className="py-3 px-3 font-semibold text-gov-text">{language === 'bn' ? 'মাঠ কর্মকর্তা / ভূমি কর্মকর্তা / সাব-রেজিস্ট্রার' : 'Field / Land Officer'}</td>
                <td className="py-3 px-3 text-gov-muted">
                  {language === 'bn'
                    ? 'ইনবক্সে নির্ধারিত আবেদন ও নথি যাচাই করা, সরজমিন তদন্ত ও ফিল্ড রিপোর্ট প্রদান, নথির ত্রুটি থাকলে Needs Correction চিহ্নিত করা, দলিলের হ্যাশ সিল করা।'
                    : 'Review assigned mutation cases and deeds, conduct on-ground inquiry, submit field report, flag corrections, seal deed hashes.'}
                </td>
              </tr>
              <tr className="hover:bg-gov-bg/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-gov-primary">3. APPROVING_OFFICER</td>
                <td className="py-3 px-3 font-semibold text-gov-text">{language === 'bn' ? 'অনুমোদনকারী কর্মকর্তা / এসি ল্যান্ড (AC Land)' : 'Approving Officer / AC Land'}</td>
                <td className="py-3 px-3 text-gov-muted">
                  {language === 'bn'
                    ? 'অনুমোদিত দায়িত্ব অনুযায়ী শুনানি পরিচালনা ও আবেদন Approve/Reject করা, নতুন জমাভাগ খতিয়ান নম্বর ইস্যু করা এবং ডিসিআর ফি আদায়ের পর অনুমোদন সিল করা।'
                    : 'Evaluate hearing records, approve/reject mutation cases per authority, issue new mutation khatian number and approve DCR clearance.'}
                </td>
              </tr>
              <tr className="hover:bg-gov-bg/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-gov-primary">4. AUDITOR</td>
                <td className="py-3 px-3 font-semibold text-gov-text">{language === 'bn' ? 'নিরাপত্তা ও কমপ্লায়েন্স অডিটর' : 'Compliance & Security Auditor'}</td>
                <td className="py-3 px-3 text-gov-muted">
                  {language === 'bn'
                    ? 'Cryptographic Audit Ledger ও hash verification তদারকি করা, পূর্ববর্তী ও বর্তমান হ্যাশ চেইনিং অক্ষত আছে কি না তা যাচাই করা এবং Tamper Alerts তদন্ত করা।'
                    : 'Inspect Cryptographic Audit Ledger, verify mathematical block hash consensus, and investigate real-time tamper alerts.'}
                </td>
              </tr>
              <tr className="hover:bg-gov-bg/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-gov-primary">5. SYSTEM_ADMIN</td>
                <td className="py-3 px-3 font-semibold text-gov-text">{language === 'bn' ? 'সিস্টেম অ্যাডমিনিস্ট্রেটর' : 'System Administrator'}</td>
                <td className="py-3 px-3 text-gov-muted">
                  {language === 'bn'
                    ? 'User, role ও system configuration পরিচালনা করা, ডেটাবেজ সিডিং ও ব্যাকআপ নিরীক্ষা এবং প্ল্যাটফর্ম হেলথ মনিটর করা।'
                    : 'Manage users, assign roles, configure platform settings, trigger synthetic database seeds, and monitor system health.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
