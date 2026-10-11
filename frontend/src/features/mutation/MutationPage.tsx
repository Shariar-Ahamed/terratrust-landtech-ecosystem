import React, { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { initialMutations } from '../../data/mockData';
import type { MutationApplication, MutationStage, UserRole } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Printer,
  UserCheck,
  Send,
  X
} from 'lucide-react';

export const MutationPage: React.FC = () => {
  const { t, language } = useLanguage();

  const [applications, setApplications] = useState<MutationApplication[]>(initialMutations);
  const [selectedAppId, setSelectedAppId] = useState<string>(initialMutations[0].application_id);
  const [currentRole, setCurrentRole] = useState<UserRole>('AC_LAND');
  const [searchTracking, setSearchTracking] = useState<string>('');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);

  // Reviewer comment input
  const [officerNote, setOfficerNote] = useState<string>('');

  const activeApp = applications.find((a) => a.application_id === selectedAppId) || applications[0];

  const stages: { stage: MutationStage; labelBn: string; labelEn: string }[] = [
    { stage: 'SUBMITTED', labelBn: 'দাখিলকৃত', labelEn: 'Submitted' },
    { stage: 'IN_REVIEW', labelBn: 'তদন্তাধীন (তহশিলদার)', labelEn: 'Tahsildar Review' },
    { stage: 'NEEDS_CORRECTION', labelBn: 'সংশোধন প্রয়োজন', labelEn: 'Correction' },
    { stage: 'APPROVED', labelBn: 'অনুমোদিত (এসি ল্যান্ড)', labelEn: 'Approved' }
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
  const handleAdvanceStatus = (nextStatus: MutationStage) => {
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
              note: officerNote || `অবস্থা পরিবর্তিত: ${nextStatus}`
            }
          ],
          reviewer_comments: officerNote || app.reviewer_comments
        };
      }
      return app;
    });
    setApplications(updated);
    setOfficerNote('');
  };

  // Tracking Filter
  const filteredApps = searchTracking
    ? applications.filter((a) =>
        a.tracking_number.toLowerCase().includes(searchTracking.toLowerCase())
      )
    : applications;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">
              PROBLEM STATEMENT 4
            </span>
            <Badge variant="info" size="sm">
              {language === 'bn' ? 'সাব-রেজিস্ট্রি ➔ এসি ল্যান্ড পাইপলাইন' : 'Registry to Mutation Link'}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">{t.p4Title}</h1>
          <p className="text-sm text-gov-muted">{t.p4Subtitle}</p>
        </div>

        {/* Role Switcher Sandbox */}
        <div className="flex items-center gap-2 bg-gov-surface border border-gov-border p-1.5 rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-gov-muted ml-2">{t.currentRole}</span>
          <select
            value={currentRole}
            onChange={(e) => setCurrentRole(e.target.value as UserRole)}
            className="text-xs font-bold bg-gov-bg border border-gov-border rounded px-2.5 py-1 text-gov-primary focus:outline-none"
          >
            <option value="CITIZEN">নাগরিক / আবেদনকারী (Citizen)</option>
            <option value="TAHSILDAR">তহশিলদার (Union Land Officer)</option>
            <option value="AC_LAND">সহকারী কমিশনার - ভূমি (AC Land)</option>
          </select>
        </div>
      </div>

      {/* Citizen Tracking & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-gov-surface p-4 rounded-xl border border-gov-border shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gov-muted" />
          <input
            type="text"
            placeholder={t.inputTrackingPlaceholder}
            value={searchTracking}
            onChange={(e) => setSearchTracking(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
          />
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t.btnSubmitNewApp}</span>
        </button>
      </div>

      {/* Main Grid: Application List + Detailed Stepper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Applications List */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-gov-muted uppercase tracking-wider">
            {language === 'bn' ? 'চলমান আবেদন তালিকা' : 'Active Applications'}
          </h2>
          <div className="space-y-2.5">
            {filteredApps.map((app) => (
              <div
                key={app.application_id}
                onClick={() => setSelectedAppId(app.application_id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedAppId === app.application_id
                    ? 'border-gov-primary bg-gov-primary-light/40 ring-1 ring-gov-primary shadow-sm'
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
                <div className="mt-2 text-xs font-medium text-gov-text">{app.applicant_name}</div>
                <div className="text-[11px] text-gov-muted mt-0.5">
                  মৌজা: {app.mouza} | খতিয়ান: {app.target_khatian_number} | দাগ: {app.dag_number}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Workflow Stepper & Review Actions */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title={`${language === 'bn' ? 'নামজারি কেস ট্র্যাকিং:' : 'Mutation Case:'} ${activeApp.tracking_number}`}
            subtitle={language === 'bn' ? '6-ধাপের স্বয়ংক্রিয় স্টেট মেশিন অগ্রগতি' : 'State machine progression & auditable timeline'}
            action={
              activeApp.status === 'APPROVED' && (
                <button
                  onClick={() => setShowCertificateModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-gov-primary-light text-gov-primary border border-gov-primary text-xs font-semibold rounded-lg hover:bg-gov-primary hover:text-white transition-colors"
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
                    st.stage === activeApp.status ||
                    (activeApp.status === 'APPROVED' && idx < 3) ||
                    (activeApp.status === 'IN_REVIEW' && idx === 0);
                  const isCurrent = st.stage === activeApp.status;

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
                <span className="text-gov-muted block text-[11px]">আবেদনকারী</span>
                <span className="font-bold text-gov-text">{activeApp.applicant_name}</span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">সংযুক্ত দলিল</span>
                <span className="font-bold font-mono text-gov-primary">{activeApp.deed_number}</span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">প্রস্তাবিত জমি</span>
                <span className="font-bold text-gov-text">{activeApp.proposed_area} শতক</span>
              </div>
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">বর্তমান স্ট্যাটাস</span>
                <span className="font-bold text-gov-text">{activeApp.status}</span>
              </div>
            </div>

            {/* Timeline Stream */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold text-gov-text uppercase tracking-wider mb-3 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-gov-primary" />
                <span>{language === 'bn' ? 'অফিসিয়াল কার্যক্রমের অডিট ইতিহাস' : 'Chronological Audit History'}</span>
              </h2>
              <div className="space-y-3">
                {activeApp.timeline.map((evt, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs p-3 bg-gov-bg rounded-lg border border-gov-border">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gov-text">{evt.stage}</span>
                        <span className="text-[11px] font-mono text-gov-muted">
                          {new Date(evt.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gov-muted mt-0.5">{evt.note}</p>
                      <span className="text-[10px] text-gov-primary font-medium mt-1 inline-block">
                        সম্পাদনাকারী: {evt.actor_role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Officer Action Bar (Guarded by Simulated Role) */}
            <div className="mt-6 pt-5 border-t border-gov-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-gov-primary" />
                  <span>
                    {language === 'bn' ? 'রিভিউয়ার অ্যাকশন প্যানেল (' : 'Reviewer Action Panel ('}
                    {currentRole}
                    {')'}
                  </span>
                </span>
                <span className="text-[11px] text-gov-muted">
                  {language === 'bn' ? 'অনুমোদিত ভূমিকা দ্বারা নিয়ন্ত্রিত' : 'Role-guarded transitions'}
                </span>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'তদন্ত নোট বা অফিস আদেশ লিখুন...' : 'Enter officer order or field inquiry note...'}
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {currentRole === 'TAHSILDAR' && (
                    <button
                      onClick={() => handleAdvanceStatus('IN_REVIEW')}
                      className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'তদন্ত সম্পন্ন ও এসি ল্যান্ডে প্রেরণ' : 'Submit Tahsildar Report'}</span>
                    </button>
                  )}

                  {currentRole === 'AC_LAND' && (
                    <>
                      <button
                        onClick={() => handleAdvanceStatus('APPROVED')}
                        className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'নামজারি অনুমোদন করুন (AC Land)' : 'Approve e-Mutation (AC Land)'}</span>
                      </button>
                      <button
                        onClick={() => handleAdvanceStatus('NEEDS_CORRECTION')}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'সংশোধনের নির্দেশ দিন' : 'Request Correction'}</span>
                      </button>
                    </>
                  )}

                  {currentRole === 'CITIZEN' && (
                    <span className="text-xs text-gov-muted italic">
                      {language === 'bn' ? 'নাগরিক কেবল আবেদনের অগ্রগতি পর্যবেক্ষণ করতে পারেন।' : 'Citizens can view status timeline.'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Printable Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl relative border-4 border-gov-primary/20 max-h-[90vh] overflow-y-auto">
            {/* Watermark Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06] select-none rotate-[-30deg]">
              <span className="text-6xl font-extrabold text-gov-primary text-center leading-none">
                DEMO PROTOTYPE ONLY<br />NOT A LEGAL DOCUMENT
              </span>
            </div>

            <button
              onClick={() => setShowCertificateModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg no-print"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Official Looking Document Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-gov-primary">
              <div className="text-xs font-bold text-gov-primary uppercase tracking-widest">
                গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • সহকারী কমিশনার (ভূমি) এর কার্যালয়
              </div>
              <h2 className="text-xl font-bold text-gray-900">ই-নামজারি ও জমাভাগ সনদ (DCR খসড়া)</h2>
              <p className="text-xs text-gov-muted">
                আবেদন ট্র্যাকিং নম্বর: <span className="font-mono font-bold">{activeApp.tracking_number}</span>
              </p>
            </div>

            {/* Document Body */}
            <div className="my-6 space-y-4 text-xs text-gray-800">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <span className="text-gray-500 block">মালিক/আবেদনকারী:</span>
                  <span className="font-bold text-sm">{activeApp.applicant_name}</span>
                  <span className="font-mono text-gray-500 block text-[11px]">{activeApp.applicant_nid}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">স্থান ও মৌজা:</span>
                  <span className="font-bold text-sm">বিরুলিয়া (জে.এল. 42), সাভার, ঢাকা</span>
                  <span className="text-gray-500 block text-[11px]">দাগ নম্বর: {activeApp.dag_number}</span>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between border-b pb-2">
                  <span>নামজারি পূর্ববর্তী মূল খতিয়ান:</span>
                  <span className="font-bold font-mono">RS-512</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>নতুন সৃষ্ট জমাভাগ খতিয়ান নম্বর:</span>
                  <span className="font-bold font-mono text-gov-primary text-sm">104/বিরুলিয়া-2026</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span>নামজারি কৃত জমির পরিমাণ:</span>
                  <span className="font-bold">{activeApp.proposed_area} শতক (12.00 ডেসিমেল)</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>ডিসিআর (DCR) ফি রশিদ:</span>
                  <span className="font-bold font-mono text-emerald-700">PAID • BDT 1,150</span>
                </div>
              </div>
            </div>

            {/* Signatures & Prototype Banner */}
            <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <div className="text-center">
                <div className="font-serif italic text-gray-700 font-bold">Farhana Akhter</div>
                <div className="text-[10px]">সহকারী কমিশনার (ভূমি)</div>
                <div className="text-[9px] text-gray-400">সাভার, ঢাকা</div>
              </div>

              <div className="no-print">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2"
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowNewModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t.btnSubmitNewApp}</h2>
            <p className="text-xs text-gov-muted mb-4">
              {language === 'bn' ? 'সিন্থেটিক দলিল ও খতিয়ান রেফারেন্স দিয়ে নতুন আবেদন দাখিল করুন' : 'Submit new simulated application with synthetic references'}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowNewModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-semibold block mb-1">আবেদনকারীর নাম (Applicant Name)</label>
                <input
                  type="text"
                  defaultValue="ফারহানা ইসলাম"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-gov-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">দলিল নম্বর</label>
                  <input
                    type="text"
                    defaultValue="DEED-2026-4401"
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">প্রস্তাবিত জমি (শতক)</label>
                  <input
                    type="number"
                    defaultValue="10.5"
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>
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
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gov-primary hover:bg-gov-primary-hover text-white font-semibold rounded-lg shadow-sm"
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
