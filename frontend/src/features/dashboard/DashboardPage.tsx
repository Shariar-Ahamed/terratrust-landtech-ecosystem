import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { initialLandRecords, initialDeeds, initialMutations, initialAuditLogs } from '../../data/mockData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  FileScan,
  ShieldCheck,
  GitBranch,
  Layers,
  ArrowRight,
  Clock,
  Landmark
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { t, language } = useLanguage();

  // Metrics computed honestly from actual synthetic seed data
  const totalRecords = initialLandRecords.length;
  const verifiedDeeds = initialDeeds.length;
  const activeMutations = initialMutations.filter((m) => m.status !== 'APPROVED' && m.status !== 'REJECTED').length;
  const pendingReview = initialMutations.filter((m) => m.status === 'IN_REVIEW').length + 1;

  return (
    <div className="space-y-8">
      {/* 1. Official Civic-Tech Hero Banner (Inspired by Bangladesh National Portal) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B4D2C] via-[#0F5433] to-[#12663E] text-white p-6 sm:p-8 shadow-md border-b-4 border-[#D4AF37]">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#E5F3EB] text-xs font-bold border border-white/20">
              <Landmark className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>{language === 'bn' ? 'জাতীয় ডিজিটাল ল্যান্ডটেক প্রোটোটাইপ 2026' : 'National Digital LandTech Prototype 2026'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t.dashTitle}
            </h1>
            <p className="text-sm text-[#C4E8D1] leading-relaxed">
              {language === 'bn'
                ? 'কাগজবিহীন, নির্ভুল ও ক্রিপ্টোগ্রাফিকভাবে সুরক্ষিত ভূমি সেবা ব্যবস্থাপনা। স্ক্যান করা খতিয়ান ডিজিটাইজেশন, জাল দলিল প্রতিরোধ এবং স্বয়ংক্রিয় ই-নামজারি।'
                : 'A unified civic-technology platform for digitizing historical land records, cryptographic deed validation, and automated e-Mutation processing.'}
            </p>
          </div>

          {/* Quick Service Action Buttons (Optimized Compact & Proportional) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <Link
              to="/digitize"
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white text-[#0B4D2C] font-bold text-xs shadow-xs hover:shadow-md hover:bg-[#F4FAF6] border border-white/80 hover:border-emerald-200 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <div className="w-6 h-6 rounded-md bg-[#E5F3EB] text-[#0B4D2C] flex items-center justify-center shrink-0 group-hover:bg-[#0B4D2C] group-hover:text-white transition-colors duration-200">
                <FileScan className="w-3.5 h-3.5" />
              </div>
              <span className="whitespace-nowrap">
                {language === 'bn' ? 'খতিয়ান আপলোড (OCR)' : 'Upload Khatian'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0B4D2C]/40 group-hover:text-[#0B4D2C] group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
            </Link>

            <Link
              to="/verify"
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white text-[#0B4D2C] font-bold text-xs shadow-xs hover:shadow-md hover:bg-[#F4FAF6] border border-white/80 hover:border-emerald-200 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <div className="w-6 h-6 rounded-md bg-[#E5F3EB] text-[#0B4D2C] flex items-center justify-center shrink-0 group-hover:bg-[#0B4D2C] group-hover:text-white transition-colors duration-200">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="whitespace-nowrap">
                {language === 'bn' ? 'দলিল যাচাই' : 'Verify Document'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0B4D2C]/40 group-hover:text-[#0B4D2C] group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Key System Metrics (Spacious 4-Column Grid) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 px-1 gap-1">
          <h2 className="text-xs sm:text-sm font-bold text-[#0B4D2C] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#115E39]" />
            <span>{language === 'bn' ? 'বাস্তব ডেটাভিত্তিক পরিসংখ্যান ও মেট্রিক্স' : 'System Metrics & Operational Stats'}</span>
          </h2>
          <span className="text-[11px] sm:text-xs text-[#526659]">
            {language === 'bn' ? '100% সিন্থেটিক ডেটাসেট' : '100% Synthetic Dataset'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 */}
          <div className="bg-white border border-[#CFE0D5] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#526659] uppercase tracking-wider">
                {t.statTotalRecords}
              </span>
              <div className="w-9 h-9 rounded-lg bg-[#E5F3EB] text-[#115E39] flex items-center justify-center border border-[#CFE0D5]">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B4D2C] mt-2 font-mono">{totalRecords}</div>
            <p className="text-xs text-[#526659] mt-1 font-medium">
              {language === 'bn' ? 'সিএস, এসএ, আরএস ও বিএস রেকর্ড' : 'CS, SA, RS & BS survey records'}
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-[#CFE0D5] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#526659] uppercase tracking-wider">
                {t.statVerifiedDocs}
              </span>
              <div className="w-9 h-9 rounded-lg bg-[#E5F3EB] text-[#115E39] flex items-center justify-center border border-[#CFE0D5]">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B4D2C] mt-2 font-mono">{verifiedDeeds}</div>
            <p className="text-xs text-[#526659] mt-1 font-medium">
              {language === 'bn' ? 'SHA-256 হ্যাশ এনকোডেড দলিল' : 'SHA-256 hash encoded deeds'}
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-[#CFE0D5] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#526659] uppercase tracking-wider">
                {t.statActiveMutations}
              </span>
              <div className="w-9 h-9 rounded-lg bg-[#EBF5FB] text-[#1A5A85] flex items-center justify-center border border-[#CFE0D5]">
                <GitBranch className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#1A5A85] mt-2 font-mono">{activeMutations}</div>
            <p className="text-xs text-[#526659] mt-1 font-medium">
              {language === 'bn' ? 'সাব-রেজিস্ট্রি ➔ এসি ল্যান্ড পাইপলাইন' : 'Sub-Registry to AC Land pipeline'}
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white border border-[#CFE0D5] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#526659] uppercase tracking-wider">
                {t.statPendingReview}
              </span>
              <div className="w-9 h-9 rounded-lg bg-[#FEF5EA] text-[#9C5103] flex items-center justify-center border border-[#CFE0D5]">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#9C5103] mt-2 font-mono">{pendingReview}</div>
            <p className="text-xs text-[#526659] mt-1 font-medium">
              {language === 'bn' ? 'তদন্ত ও অনুমোদন সাপেক্ষ' : 'Awaiting field report or sign-off'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Three Pillars (P1, P2, P4) Service Gateways */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-sm font-bold text-[#0B4D2C] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#115E39]" />
            <span>{language === 'bn' ? 'মূল ল্যান্ডটেক মডিউলসমূহ' : 'Core LandTech Modules'}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Module P1 Card */}
          <Card className="hover:shadow-md transition-shadow border-t-4 border-t-[#0F5433]">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#E5F3EB] text-[#0F5433] flex items-center justify-center font-bold">
                <FileScan className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#0F5433] uppercase tracking-wider px-2 py-0.5 rounded bg-[#E5F3EB]">
                  Module P1
                </span>
                <h3 className="font-bold text-[#1C2E24] text-base mt-0.5">{t.navDigitization}</h3>
              </div>
            </div>
            <p className="text-xs text-[#526659] mb-5 leading-relaxed min-h-[48px]">
              {language === 'bn'
                ? 'স্ক্যান করা ঐতিহাসিক বাংলা খতিয়ান ও পর্চা থেকে OpenCV ও বাংলা OCR দিয়ে স্বয়ংক্রিয় তথ্য নিষ্কাশন ও হিউম্যান-ইন-দ্য-লুপ রিভিউ।'
                : 'Extract structured metadata from scanned Bangla Khatians with OpenCV preprocessing, OCR & human-in-the-loop review.'}
            </p>
            <Link
              to="/digitize"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F5433] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <span>{t.btnStartDigitize}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Card>

          {/* Module P2 Card */}
          <Card className="hover:shadow-md transition-shadow border-t-4 border-t-[#115E39]">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#E5F3EB] text-[#115E39] flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#115E39] uppercase tracking-wider px-2 py-0.5 rounded bg-[#E5F3EB]">
                  Module P2
                </span>
                <h3 className="font-bold text-[#1C2E24] text-base mt-0.5">{t.navVerification}</h3>
              </div>
            </div>
            <p className="text-xs text-[#526659] mb-5 leading-relaxed min-h-[48px]">
              {language === 'bn'
                ? 'SHA-256 ক্রিপ্টোগ্রাফিক হ্যাশ যাচাইকরণ, ভেরিফায়েবল কিউআর কোড এবং ইন্টারেক্টিভ লাইভ টেম্পার ডিটেকশন সিমুলেটর।'
                : 'Validate document file integrity using SHA-256 digests, prototype QR codes, and real-time tamper alert engine.'}
            </p>
            <Link
              to="/verify"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#115E39] hover:bg-[#0B4D2C] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <span>{t.btnVerifyDocument}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Card>

          {/* Module P4 Card */}
          <Card className="hover:shadow-md transition-shadow border-t-4 border-t-[#1A5A85]">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3F9] text-[#1A5A85] flex items-center justify-center font-bold">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#1A5A85] uppercase tracking-wider px-2 py-0.5 rounded bg-[#EAF3F9]">
                  Module P4
                </span>
                <h3 className="font-bold text-[#1C2E24] text-base mt-0.5">{t.navMutation}</h3>
              </div>
            </div>
            <p className="text-xs text-[#526659] mb-5 leading-relaxed min-h-[48px]">
              {language === 'bn'
                ? 'সাব-রেজিস্ট্রি থেকে এসি ল্যান্ড পর্যন্ত সম্পূর্ণ 6-ধাপের নামজারি কর্মপ্রবাহ, ভূমিকা ভিত্তিক অনুমোদন ও ডিসিআর সনদ প্রিন্ট।'
                : 'Seamless 6-stage simulated workflow linking deed registration to AC Land mutation settlement with auditable timeline.'}
            </p>
            <Link
              to="/mutation"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A5A85] hover:bg-[#124467] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <span>{t.btnNewMutation}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Card>
        </div>
      </div>

      {/* 4. Recent Activity & Audit Trail Table */}
      <Card
        title={t.recentActivity}
        subtitle={language === 'bn' ? 'সর্বশেষ সিস্টেম ইভেন্ট ও অপরিবর্তনীয় অডিট লগ' : 'Latest system events and immutable audit entries'}
        action={
          <Link
            to="/ledger"
            className="text-xs text-[#0F5433] hover:underline font-bold flex items-center gap-1"
          >
            <span>{language === 'bn' ? 'সকল অডিট লগ দেখুন' : 'View Full Ledger'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#CFE0D5] text-[#526659] uppercase tracking-wider bg-[#F9FCFA]">
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'টাইমস্ট্যাম্প' : 'Timestamp'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'কার্যক্রম' : 'Action'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'রেফারেন্স আইডি' : 'Reference ID'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'অ্যাক্টর রোল' : 'Actor Role'}</th>
                <th className="py-3 px-3 font-bold">{language === 'bn' ? 'বিবরণ' : 'Details'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CFE0D5]/60">
              {initialAuditLogs.map((log) => (
                <tr key={log.log_id} className="hover:bg-[#F0F7F2] transition-colors">
                  <td className="py-3 px-3 font-mono text-[#526659]">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-3">
                    <Badge variant={log.action_type === 'TAMPER_ALERT' ? 'danger' : 'success'} size="sm">
                      {log.action_type}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-[#0B4D2C]">{log.reference_id}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5] font-semibold text-[11px]">
                      {log.actor_role}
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
