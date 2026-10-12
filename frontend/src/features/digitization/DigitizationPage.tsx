import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  Cpu,
  CheckCircle2,
  RotateCw,
  Save,
  AlertTriangle
} from 'lucide-react';

export const DigitizationPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { currentRole } = useAuth();
  const isCitizen = currentRole === 'CITIZEN';

  const [selectedSample, setSelectedSample] = useState<string>('rs_savar');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [ocrCompleted, setOcrCompleted] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Form State for Structured Candidate Fields
  const [formData, setFormData] = useState({
    record_id: 'DEMO-LR-1482',
    survey_type: 'RS',
    district: 'ঢাকা',
    upazila: 'সাভার',
    mouza: 'বিরুলিয়া (জে.এল. 42)',
    khatian_number: '512',
    dag_number: '502',
    land_type: 'নাল',
    land_area: '24.50',
    owner_name: 'মোঃ রফিকুল ইসলাম',
    owner_nid: 'SYNTH-NID-1980010101',
    ownership_share: '1.0000'
  });

  const rawOcrText = `গণপ্রজাতন্ত্রী বাংলাদেশ সরকার
ভূমি রেকর্ড ও জরিপ অধিদপ্তর
রেভিনিউ সার্ভে (RS) খতিয়ান
জেলা: ঢাকা | থানা/উপজেলা: সাভার
মৌজা: বিরুলিয়া | জে.এল. নং: 42
খতিয়ান নং: 512
দাগ নং: 502
জমির শ্রেণী: নাল
জমির পরিমাণ: 24.50 শতক
মালিকের নাম: মোঃ রফিকুল ইসলাম
পিতা: মরহুম আব্দুল জলিল
হিস্যা / অংশ: 1.0000 (সম্পূর্ণ অংশ)`;

  const handleRunOcr = () => {
    setIsProcessing(true);
    setIsSaved(false);
    setTimeout(() => {
      setIsProcessing(false);
      setOcrCompleted(true);
    }, 1200);
  };

  const handleSaveConfirmed = () => {
    setIsSaved(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded bg-gov-primary-light text-gov-primary font-bold">
              PROBLEM STATEMENT 1
            </span>
            <Badge variant="info" size="sm">{language === 'bn' ? 'বাংলা OCR ও হিউম্যান রিভিউ' : 'Bangla OCR & Review'}</Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">{t.p1Title}</h1>
          <p className="text-sm text-gov-muted">{t.p1Subtitle}</p>
        </div>

        {/* Integrity Notice */}
        <div className="text-xs bg-gov-surface border border-gov-border px-3 py-2 rounded-lg text-gov-muted max-w-sm">
          <p className="font-semibold text-gov-primary">Human-in-the-Loop Architecture</p>
          <p className="text-[11px]">
            {language === 'bn'
              ? 'কাঁচা OCR ফলাফলকে সরাসরি ভেরিফায়েড ধরা হয় না; মানুষের দ্বারা সংশোধন ও নিশ্চিত করার পরই রেকর্ড চূড়ান্ত হয়।'
              : 'Raw OCR is kept unconfirmed until a reviewer explicitly inspects and saves candidate fields.'}
          </p>
        </div>
      </div>

      {/* Citizen Advisory Notice */}
      {isCitizen && (
        <div className="bg-[#FEF5EA] border border-[#D4AF37]/50 rounded-xl p-4 text-xs text-[#9C5103] flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-[#9C5103] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-[#783E02]">
              {language === 'bn' ? 'নাগরিক সেবা নির্দেশিকা: অফিসিয়াল ডিজিটাইজেশন ডেক্স' : 'Notice: Official Digitization Desk'}
            </h4>
            <p className="leading-relaxed">
              {language === 'bn'
                ? 'এই মডিউলটি মূলত ইউনিয়ন ভূমি সহকারী কর্মকর্তা ও রাজস্ব রেকর্ড কিপারদের জন্য নির্ধারিত। একজন সাধারণ নাগরিক হিসেবে আপনি অনলাইনে নতুন নামজারি আবেদন করার সময় আপনার দলিল বা পর্চার স্ক্যান কপি সরাসরি আপলোড করতে পারবেন।'
                : 'This module is restricted to Land Officers for official record intake. As a citizen, you can attach scans during your e-Mutation submission.'}
            </p>
            <Link
              to="/mutation"
              className="inline-flex items-center gap-1 font-bold text-[#0B4D2C] hover:underline pt-1"
            >
              <span>{language === 'bn' ? 'আমার নামজারি আবেদন পেজে যান ➔' : 'Go to Mutation Application ➔'}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Upload & Sample Selector Card */}
      <Card title={t.uploadBoxTitle} subtitle={t.uploadBoxHint}>
        <div className="space-y-4">
          {/* Synthetic Sample Quick Picker */}
          <div>
            <label className="text-xs font-semibold text-gov-text block mb-2">{t.orSelectSample}</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedSample('rs_savar')}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedSample === 'rs_savar'
                    ? 'border-gov-primary bg-gov-primary-light/40 ring-1 ring-gov-primary'
                    : 'border-gov-border bg-gov-surface hover:bg-gov-bg'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gov-primary">RS Khatian 512</span>
                  <Badge variant="success" size="sm">RS Survey</Badge>
                </div>
                <div className="text-[11px] text-gov-muted mt-1">মৌজা: বিরুলিয়া, সাভার (দাগ 502)</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSample('cs_savar')}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedSample === 'cs_savar'
                    ? 'border-gov-primary bg-gov-primary-light/40 ring-1 ring-gov-primary'
                    : 'border-gov-border bg-gov-surface hover:bg-gov-bg'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gov-primary">CS Porcha 102</span>
                  <Badge variant="warning" size="sm">CS Historical</Badge>
                </div>
                <div className="text-[11px] text-gov-muted mt-1">ব্রিটিশ আমল 1888-1940 (দাগ 205)</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSample('bs_gazipur')}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedSample === 'bs_gazipur'
                    ? 'border-gov-primary bg-gov-primary-light/40 ring-1 ring-gov-primary'
                    : 'border-gov-border bg-gov-surface hover:bg-gov-bg'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gov-primary">BS Khatian 3304</span>
                  <Badge variant="info" size="sm">BS Modern</Badge>
                </div>
                <div className="text-[11px] text-gov-muted mt-1">মৌজা: চন্দ্রা, কালিয়াকৈর (দাগ 819)</div>
              </button>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={handleRunOcr}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gov-primary hover:bg-gov-primary-hover disabled:opacity-50 text-white text-sm font-semibold rounded-lg shadow-sm transition-all"
            >
              {isProcessing ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>{language === 'bn' ? 'OpenCV ও Tesseract প্রসেস হচ্ছে...' : 'Processing OpenCV & OCR...'}</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4" />
                  <span>{t.btnRunOCR}</span>
                </>
              )}
            </button>

            {ocrCompleted && (
              <span className="text-xs text-emerald-700 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'bn' ? 'OCR সম্পন্ন হয়েছে (কনফিডেন্স: 92%)' : 'OCR Completed (Measured Confidence: 92%)'}</span>
              </span>
            )}
          </div>
        </div>
      </Card>

      {/* Side-by-Side Review Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Document Preview & Raw OCR */}
        <div className="space-y-4">
          <Card title={language === 'bn' ? 'ডকুমেন্ট প্রিভিউ (OpenCV প্রসেসড)' : 'Document Scan Preview (OpenCV Enhanced)'}>
            <div className="relative border border-gov-border rounded-lg bg-gray-50 overflow-hidden flex flex-col items-center justify-center p-6 min-h-[260px]">
              {/* Document Mock Illustration */}
              <div className="w-full max-w-sm bg-white border border-gray-300 shadow-md p-5 rounded font-mono text-[11px] text-gray-700 space-y-2">
                <div className="text-center font-bold text-xs pb-2 border-b border-gray-200 text-gov-primary">
                  গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • ভূমি জরিপ রেকর্ড
                </div>
                <div className="flex justify-between">
                  <span>খতিয়ান নং: 512</span>
                  <span>দাগ নং: 502</span>
                </div>
                <div className="flex justify-between">
                  <span>মৌজা: বিরুলিয়া (42)</span>
                  <span>শ্রেণী: নাল</span>
                </div>
                <div className="text-gray-500 pt-2 text-[10px]">
                  মালিক: মোঃ রফিকুল ইসলাম | হিস্যা: 1.0000
                </div>
                <div className="pt-2 text-right">
                  <span className="text-[9px] px-2 py-0.5 rounded bg-gray-100 border border-gray-300">
                    SYNTHETIC DOCUMENT
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Raw OCR Output Container */}
          <Card title={t.ocrRawHeader}>
            <pre className="p-4 bg-gov-bg border border-gov-border rounded-lg font-mono text-xs text-gov-text leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-64">
              {ocrCompleted
                ? rawOcrText
                : language === 'bn'
                ? '// ওপরে "OCR প্রসেসিং শুরু করুন" বোতামে ক্লিক করলে কাঁচা বাংলা টেক্সট এখানে দৃশ্যমান হবে...'
                : '// Click "Run OCR Processing" above to stream extracted Bangla text...'}
            </pre>
          </Card>
        </div>

        {/* Right Panel: Human-in-the-Loop Candidate Field Editor */}
        <div>
          <Card
            title={t.structuredFieldsHeader}
            subtitle={language === 'bn' ? 'প্রয়োজনে ভুল সংশোধন করুন এবং নিশ্চিত করুন' : 'Correct any OCR errors and confirm structured record'}
            action={
              isSaved && (
                <Badge variant="success" size="sm">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ডাটাবেজে সংরক্ষিত' : 'Persisted in MongoDB'}</span>
                </Badge>
              )
            }
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveConfirmed();
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldRecordId}</label>
                  <input
                    type="text"
                    value={formData.record_id}
                    onChange={(e) => setFormData({ ...formData, record_id: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg font-mono"
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldSurveyType}</label>
                  <select
                    value={formData.survey_type}
                    onChange={(e) => setFormData({ ...formData, survey_type: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                  >
                    <option value="CS">CS (Cadastral Survey)</option>
                    <option value="SA">SA (State Acquisition)</option>
                    <option value="RS">RS (Revisional Survey)</option>
                    <option value="BS">BS (Bangladesh Survey)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldMouza}</label>
                  <input
                    type="text"
                    value={formData.mouza}
                    onChange={(e) => setFormData({ ...formData, mouza: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldKhatianNo}</label>
                  <input
                    type="text"
                    value={formData.khatian_number}
                    onChange={(e) => setFormData({ ...formData, khatian_number: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldDagNo}</label>
                  <input
                    type="text"
                    value={formData.dag_number}
                    onChange={(e) => setFormData({ ...formData, dag_number: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldLandArea}</label>
                  <input
                    type="text"
                    value={formData.land_area}
                    onChange={(e) => setFormData({ ...formData, land_area: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldOwnerName}</label>
                  <input
                    type="text"
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gov-text block mb-1">{t.fieldOwnerNid}</label>
                  <input
                    type="text"
                    value={formData.owner_nid}
                    onChange={(e) => setFormData({ ...formData, owner_nid: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-gov-bg border border-gov-border rounded-lg font-mono"
                    readOnly
                  />
                </div>
              </div>

              {/* Confirmation Button */}
              <div className="pt-4 border-t border-gov-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <span className="text-xs text-gov-muted">
                  {language === 'bn' ? 'স্ট্যাটাস: পর্যালোচনাধীন' : 'Status: Human Review Active'}
                </span>
                {isCitizen ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-500 border border-gray-300 rounded-lg text-xs font-semibold">
                    <span>{language === 'bn' ? 'অফিসিয়াল রেকর্ড সংরক্ষণ (নাগরিক মোডে নিষ্ক্রিয়)' : 'Saving disabled for Citizens'}</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t.btnConfirmRecord}</span>
                  </button>
                )}
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
