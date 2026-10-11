import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useLanguage } from '../../i18n/LanguageContext';
import { initialDeeds } from '../../data/mockData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  RefreshCw,
  AlertTriangle,
  KeyRound,
  Info
} from 'lucide-react';

export const VerificationPage: React.FC = () => {
  const { t, language } = useLanguage();

  const [selectedDeedIndex, setSelectedDeedIndex] = useState<number>(0);
  const activeDeed = initialDeeds[selectedDeedIndex];

  // Tamper Sandbox State
  const [sandboxDag, setSandboxDag] = useState<string>(activeDeed.plot_details.dag_number);
  const [sandboxArea, setSandboxArea] = useState<number>(activeDeed.plot_details.transferred_area);
  const [sandboxBuyer, setSandboxBuyer] = useState<string>(activeDeed.buyer.name);

  // Status computation based on sandbox edits
  const isTampered =
    sandboxDag !== activeDeed.plot_details.dag_number ||
    sandboxArea !== activeDeed.plot_details.transferred_area ||
    sandboxBuyer !== activeDeed.buyer.name;

  const currentComputedHash = isTampered
    ? 'e9a8b7c6d5e4f3a2b1c09876543210fedcba9876543210abcdef0123456789aa'
    : activeDeed.sha256_hash;

  const handleResetSandbox = () => {
    setSandboxDag(activeDeed.plot_details.dag_number);
    setSandboxArea(activeDeed.plot_details.transferred_area);
    setSandboxBuyer(activeDeed.buyer.name);
  };

  const qrPayload = JSON.stringify({
    deed_number: activeDeed.deed_number,
    hash: currentComputedHash,
    status: isTampered ? 'TAMPERED' : 'VERIFIED',
    authority: activeDeed.sub_registry_office,
    timestamp: activeDeed.registration_date,
    verification_url: `https://terratrust.diu.edu.bd/verify?ref=${activeDeed.deed_number}`
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded bg-gov-primary-light text-gov-primary font-bold">
              PROBLEM STATEMENT 2
            </span>
            <Badge variant={isTampered ? 'danger' : 'success'} size="sm">
              {isTampered ? 'TAMPER DETECTED' : 'CRYPTOGRAPHICALLY VERIFIED'}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">{t.p2Title}</h1>
          <p className="text-sm text-gov-muted">{t.p2Subtitle}</p>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="text-xs bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg text-amber-900 max-w-md flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 text-amber-700 mt-0.5" />
          <p className="text-[11px] leading-relaxed">{t.integrityDisclaimer}</p>
        </div>
      </div>

      {/* Deed Selection Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        <label className="text-xs font-semibold text-gov-text">{t.selectDeedToVerify}</label>
        <div className="flex flex-wrap gap-2">
          {initialDeeds.map((deed, index) => (
            <button
              key={deed.deed_number}
              onClick={() => {
                setSelectedDeedIndex(index);
                setSandboxDag(deed.plot_details.dag_number);
                setSandboxArea(deed.plot_details.transferred_area);
                setSandboxBuyer(deed.buyer.name);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                selectedDeedIndex === index
                  ? 'bg-gov-primary text-white border-gov-primary shadow-sm'
                  : 'bg-gov-surface text-gov-text border-gov-border hover:bg-gov-bg'
              }`}
            >
              {deed.deed_number}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Cryptographic Certificate & QR Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Deed Metadata & SHA-256 Hashes */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title={language === 'bn' ? 'রেজিস্ট্রিকৃত দলিলের মূল বিবরণ' : 'Registered Deed Specifications'}
            subtitle={activeDeed.sub_registry_office}
            action={
              <Badge variant={isTampered ? 'danger' : 'success'} size="md">
                {isTampered ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{t.statusTampered}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{t.statusVerified}</span>
                  </>
                )}
              </Badge>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">দলিল নম্বর ও তারিখ</span>
                <span className="font-bold text-gov-text text-sm">{activeDeed.deed_number}</span>
                <span className="text-gov-muted block text-[11px] mt-0.5">রেজিস্ট্রেশন: {activeDeed.registration_date}</span>
              </div>

              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">জমির অবস্থান</span>
                <span className="font-bold text-gov-text text-sm">
                  মৌজা: {activeDeed.plot_details.mouza} (জে.এল. {activeDeed.plot_details.jl_number})
                </span>
                <span className="text-gov-muted block text-[11px] mt-0.5">
                  খতিয়ান: {activeDeed.plot_details.khatian_number} | দাগ: {activeDeed.plot_details.dag_number}
                </span>
              </div>

              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">বিক্রেতা (Seller)</span>
                <span className="font-bold text-gov-text">{activeDeed.seller.name}</span>
                <span className="text-gov-muted block font-mono text-[10px]">{activeDeed.seller.nid}</span>
              </div>

              <div className="p-3 bg-gov-bg rounded-lg border border-gov-border">
                <span className="text-gov-muted block text-[11px]">ক্রেতা (Buyer)</span>
                <span className="font-bold text-gov-text">{activeDeed.buyer.name}</span>
                <span className="text-gov-muted block font-mono text-[10px]">{activeDeed.buyer.nid}</span>
              </div>
            </div>

            {/* SHA-256 Hashes Comparison Box */}
            <div className="mt-5 space-y-3 pt-4 border-t border-gov-border">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-gov-text flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5 text-gov-primary" />
                    <span>{t.referenceHash}</span>
                  </span>
                  <span className="text-[11px] font-mono text-gov-muted">SHA-256 (Canonical Ledger)</span>
                </div>
                <div className="p-2.5 bg-gray-50 border border-gray-200 rounded font-mono text-[11px] text-gray-800 break-all select-all">
                  {activeDeed.sha256_hash}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-gov-text flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-gov-primary" />
                    <span>{t.computedHash}</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      isTampered ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {isTampered ? 'HASH MISMATCH (BREAKS CONSENSUS)' : 'EXACT MATCH (100% INTEGRITY)'}
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded font-mono text-[11px] break-all select-all border ${
                    isTampered
                      ? 'bg-rose-50 border-rose-300 text-rose-900 font-bold'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {currentComputedHash}
                </div>
              </div>
            </div>
          </Card>

          {/* Interactive Tamper Detection Sandbox */}
          <Card
            title={t.tamperSandboxTitle}
            subtitle={t.tamperSandboxDesc}
            action={
              isTampered && (
                <button
                  onClick={handleResetSandbox}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-gov-bg hover:bg-gov-surface border border-gov-border text-gov-primary text-xs font-semibold rounded-lg transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.btnResetData}</span>
                </button>
              )
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-gov-text block mb-1">
                  {language === 'bn' ? 'দাগ নম্বর (টেম্পার টেস্ট)' : 'Dag Number (Tamper Test)'}
                </label>
                <input
                  type="text"
                  value={sandboxDag}
                  onChange={(e) => setSandboxDag(e.target.value)}
                  className={`w-full px-3 py-2 text-xs border rounded-lg font-bold font-mono transition-colors ${
                    sandboxDag !== activeDeed.plot_details.dag_number
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-gov-border bg-gov-surface text-gov-text'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gov-text block mb-1">
                  {language === 'bn' ? 'হস্তান্তরিত জমি (শতক)' : 'Transferred Area (Decimal)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={sandboxArea}
                  onChange={(e) => setSandboxArea(parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 text-xs border rounded-lg font-bold font-mono transition-colors ${
                    sandboxArea !== activeDeed.plot_details.transferred_area
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-gov-border bg-gov-surface text-gov-text'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gov-text block mb-1">
                  {language === 'bn' ? 'ক্রেতার নাম (টেম্পার টেস্ট)' : 'Buyer Name'}
                </label>
                <input
                  type="text"
                  value={sandboxBuyer}
                  onChange={(e) => setSandboxBuyer(e.target.value)}
                  className={`w-full px-3 py-2 text-xs border rounded-lg transition-colors ${
                    sandboxBuyer !== activeDeed.buyer.name
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-gov-border bg-gov-surface text-gov-text'
                  }`}
                />
              </div>
            </div>

            {isTampered && (
              <div className="mt-4 p-3 bg-rose-100 border border-rose-300 rounded-lg text-rose-900 text-xs flex items-center gap-2 font-medium animate-pulse">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>
                  {language === 'bn'
                    ? 'অননুমোদিত পরিবর্তন শনাক্ত: মূল নিবন্ধিত দলিলের সাথে ডিজিটাল হ্যাশ মিলছে না! দলিলটি সম্ভাব্য জাল বা বিকৃত।'
                    : 'Tamper Detected: Payload altered from original Sub-Registry state! Cryptographic signature broken.'}
                </span>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Verifiable QR Code & Print Preview */}
        <div className="space-y-4">
          <Card title={t.qrCodeTitle} subtitle={language === 'bn' ? 'স্ক্যান করে তাত্ক্ষণিক যাচাই' : 'Scan for instant lookup'}>
            <div className="flex flex-col items-center justify-center p-4 bg-gov-bg rounded-lg border border-gov-border space-y-4">
              <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                <QRCodeSVG
                  value={qrPayload}
                  size={180}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="text-center space-y-1">
                <span className="text-xs font-mono font-bold text-gov-primary block">
                  {activeDeed.deed_number}
                </span>
                <span className="text-[11px] text-gov-muted block">
                  {language === 'bn' ? 'অভ্যন্তরীণ প্রোটোটাইপ ভেরিফিকেশন লিংক' : 'Internal Prototype Verification Target'}
                </span>
              </div>

              <div className="w-full text-[11px] text-gov-muted border-t border-gov-border pt-3 space-y-1">
                <div className="flex justify-between">
                  <span>{language === 'bn' ? 'অ্যালগরিদম:' : 'Algorithm:'}</span>
                  <span className="font-mono font-semibold text-gov-text">SHA-256 Deterministic</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'bn' ? 'পেলোড স্ট্যাটাস:' : 'Payload Status:'}</span>
                  <span
                    className={`font-semibold ${
                      isTampered ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {isTampered ? 'MISMATCH' : 'MATCH'}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
