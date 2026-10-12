import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { initialAuditLogs } from '../../data/mockData';
import type { AuditLogEntry } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import {
  CheckCircle2,
  Copy,
  Check,
  Filter,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Lock
} from 'lucide-react';

export const AuditLedgerPage: React.FC = () => {
  const { language } = useLanguage();
  const { currentRole, switchRole } = useAuth();
  const isAuditorOrAdmin = currentRole === 'AUDITOR' || currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  const [logs] = useState<AuditLogEntry[]>(initialAuditLogs);
  const [selectedRecord, setSelectedRecord] = useState<AuditLogEntry | null>(null);
  const [filterResult, setFilterResult] = useState<string>('ALL');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [showFullHash, setShowFullHash] = useState<Record<string, boolean>>({});

  const formatHash = (hash: string, id: string, type: 'prev' | 'curr') => {
    const key = `${id}-${type}`;
    if (showFullHash[key]) {
      return hash;
    }
    if (hash === '0000000000000000000000000000000000000000000000000000000000000000') {
      return '0000...0000 (Genesis Block)';
    }
    if (hash.length > 12) {
      return `${hash.slice(0, 4)}...${hash.slice(-4)}`;
    }
    return hash;
  };

  const toggleHashView = (id: string, type: 'prev' | 'curr') => {
    const key = `${id}-${type}`;
    setShowFullHash((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(key);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const filteredLogs =
    filterResult === 'ALL'
      ? logs
      : logs.filter((log) => log.result === filterResult);

  if (!isAuditorOrAdmin) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white border border-[#CFE0D5] rounded-2xl shadow-sm text-center space-y-4 animate-in fade-in">
        <div className="w-14 h-14 rounded-2xl bg-[#E5F3EB] text-[#0B4D2C] border border-[#CFE0D5] flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
            {language === 'bn' ? 'সংরক্ষিত নিরাপত্তা মডিউল' : 'Restricted Security Module'}
          </span>
          <h2 className="text-xl font-bold text-[#1C2E24] pt-2">
            {language === 'bn' ? 'ক্রিপ্টোগ্রাফিক অডিট লেজার অ্যাক্সেস সীমাবদ্ধ' : 'Audit Ledger Access Restricted'}
          </h2>
          <p className="text-xs text-[#526659] leading-relaxed max-w-lg mx-auto">
            {language === 'bn'
              ? 'এই মডিউলটি শুধুমাত্র কমপ্লায়েন্স ও সাইবার সিকিউরিটি অডিটর এবং সিস্টেম অ্যাডমিনিস্ট্রেটরের জন্য সংরক্ষিত। সাধারণ নাগরিক বা মাঠ পর্যায়ের কর্মচারীদের জন্য ক্রিপ্টোগ্রাফিক ব্লকচেইন ডেটা সরাসরি দৃশ্যমান নয়।'
              : 'This module is restricted to Compliance Auditors and System Administrators. Public citizens and field staff do not have authorization to view raw ledger blocks.'}
          </p>
        </div>
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="px-4 py-2 bg-[#F0F5F2] hover:bg-[#E5F3EB] text-[#0B4D2C] border border-[#CFE0D5] text-xs font-bold rounded-lg transition-colors"
          >
            {language === 'bn' ? 'ড্যাশবোর্ডে ফিরে যান' : 'Back to Dashboard'}
          </Link>
          <button
            type="button"
            onClick={() => switchRole('AUDITOR')}
            className="px-4 py-2 bg-[#0B4D2C] hover:bg-[#07361E] text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
          >
            {language === 'bn' ? 'অডিটর রোলে পরিবর্তন করুন (টেস্ট মোড)' : 'Switch to Auditor (Test Mode)'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-gov-primary-light text-gov-primary font-bold border border-gov-border">
              SECURITY AUDIT TRAIL
            </span>
            <Badge variant="success" size="sm">Immutable Ledger</Badge>
          </div>
          <h1 className="text-2xl font-black text-gov-text mt-1.5">
            Cryptographic Audit Ledger
          </h1>
          <p className="text-xs sm:text-sm text-gov-muted">
            {language === 'bn'
              ? 'একটি রেকর্ডের উদাহরণ — শুধু demo data (SHA-256 হ্যাশ চেইনিং ও ইন্টিগ্রিটি ভেরিফিকেশন)'
              : 'Example record trail — demo data (SHA-256 hash chaining & integrity verification)'}
          </p>
        </div>

        {/* Right Filter & Back to Table Control */}
        <div className="flex items-center gap-2.5">
          {selectedRecord ? (
            <button
              onClick={() => setSelectedRecord(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gov-primary-light text-gov-primary font-bold text-xs rounded-lg border border-gov-border shadow-2xs transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'সকল রেকর্ডে ফিরে যান' : 'Back to All Records'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-white border border-gov-border rounded-lg px-2.5 py-1.5 shadow-2xs">
              <Filter className="w-3.5 h-3.5 text-gov-muted" />
              <select
                value={filterResult}
                onChange={(e) => setFilterResult(e.target.value)}
                className="text-xs bg-transparent text-gov-text font-semibold focus:outline-hidden cursor-pointer"
              >
                <option value="ALL">সকল রেকর্ড (All Records)</option>
                <option value="Success">Success (সফল)</option>
                <option value="Tamper Alert">Tamper Alert (সতর্কতা)</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* 2. Main View Condition: Table View (Initial) OR Single Block View (On Click) */}
      {!selectedRecord ? (
        /* Initial State: Table View */
        <Card
          title={language === 'bn' ? 'অপরিবর্তনীয় ক্রিপ্টোগ্রাফিক লেজার তালিকা' : 'Cryptographic Ledger Table View'}
          subtitle={
            language === 'bn'
              ? 'যে কোনো রেকর্ডের উপর ক্লিক করে তার নির্দিষ্ট ব্লক ভিউ দেখুন'
              : 'Click on any record row to inspect its dedicated cryptographic block view'
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gov-border text-gov-muted uppercase tracking-wider bg-gov-bg/60">
                  <th className="py-3 px-3 font-bold">Record ID</th>
                  <th className="py-3 px-3 font-bold">Timestamp</th>
                  <th className="py-3 px-3 font-bold">Action</th>
                  <th className="py-3 px-3 font-bold">Actor / Role</th>
                  <th className="py-3 px-3 font-bold">Prev Hash</th>
                  <th className="py-3 px-3 font-bold">Current Hash</th>
                  <th className="py-3 px-3 font-bold">Result</th>
                  <th className="py-3 px-3 font-bold">Integrity</th>
                  <th className="py-3 px-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gov-border">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.record_id}
                    onClick={() => setSelectedRecord(log)}
                    className="hover:bg-gov-primary-light/40 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-3 font-mono font-bold text-gov-primary whitespace-nowrap group-hover:underline">
                      {log.record_id}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-gov-muted whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-gov-text">
                      {log.action}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-mono text-gov-text font-semibold">{log.actor}</div>
                      <div className="text-[11px] text-gov-muted">{log.role}</div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-gray-500 max-w-[120px] truncate" title={log.previous_hash}>
                      {log.previous_hash.slice(0, 4)}...{log.previous_hash.slice(-4)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-gray-500 max-w-[120px] truncate" title={log.current_hash}>
                      {log.current_hash.slice(0, 4)}...{log.current_hash.slice(-4)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {log.result}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{log.integrity_status}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gov-primary bg-white group-hover:bg-gov-primary group-hover:text-white px-2.5 py-1 rounded-md border border-gov-border transition-all">
                        <span>{language === 'bn' ? 'ব্লক ভিউ' : 'Block View'}</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Selected Record State: Specific Single Block View */
        <div className="space-y-4 max-w-3xl mx-auto animate-in fade-in">
          {/* Back Action Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedRecord(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gov-primary hover:text-gov-primary-hover hover:underline transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? '‹ টেবিলে ফিরে যান (Back to Table)' : '‹ Back to Table'}</span>
            </button>
            <div className="text-xs text-gov-muted flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>{language === 'bn' ? 'ক্রিপ্টোগ্রাফিক ব্লক ভিউ' : 'Cryptographic Block View'}</span>
            </div>
          </div>

          {/* The Specific Personal Block Card */}
          <div className="bg-white border-2 border-gov-border rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
            {/* Block Card Header */}
            <div className="pb-3 border-b border-gov-border flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gov-muted block">
                  {language === 'bn' ? 'ব্লক বিবরণী' : 'Block Specification'}
                </span>
                <span className="text-base font-black text-gov-primary font-mono">
                  {selectedRecord.record_id}
                </span>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                {selectedRecord.result}
              </span>
            </div>

            {/* Top Metadata Grid: 2 Columns (Matching Specified Format) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
              {/* Row 1: Record ID & Action */}
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Record ID
                </span>
                <span className="inline-block bg-[#F0F5F2] text-gov-primary font-mono text-xs sm:text-sm font-black px-3 py-1 rounded-lg border border-gov-border">
                  {selectedRecord.record_id}
                </span>
              </div>

              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Action
                </span>
                <span className="text-sm sm:text-base font-black text-gov-text block">
                  {selectedRecord.action}
                </span>
              </div>

              {/* Row 2: Actor & Role */}
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Actor
                </span>
                <span className="inline-block bg-[#F0F5F2] text-gov-text font-mono text-xs sm:text-sm font-bold px-3 py-1 rounded-lg border border-gov-border">
                  {selectedRecord.actor}
                </span>
              </div>

              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Role
                </span>
                <span className="text-sm sm:text-base font-semibold text-gov-text block">
                  {selectedRecord.role}
                </span>
              </div>

              {/* Row 3: Timestamp & Result */}
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Timestamp
                </span>
                <span className="inline-block bg-[#F0F5F2] text-gov-text font-mono text-xs sm:text-sm px-3 py-1 rounded-lg border border-gov-border">
                  {selectedRecord.timestamp}
                </span>
              </div>

              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Result
                </span>
                <div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {selectedRecord.result}
                  </span>
                </div>
              </div>
            </div>

            {/* Hash Chaining Section */}
            <div className="space-y-3.5 pt-4 border-t border-gov-border bg-gov-bg/40 p-4 rounded-xl border border-gov-border/70">
              {/* Previous SHA-256 Hash */}
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Previous SHA-256 hash
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => toggleHashView(selectedRecord.record_id, 'prev')}
                    className="bg-white hover:bg-gov-primary-light text-gov-text hover:text-gov-primary font-mono text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-gov-border shadow-2xs tracking-wider transition-all cursor-pointer break-all"
                    title="Click to toggle full hash"
                  >
                    {formatHash(selectedRecord.previous_hash, selectedRecord.record_id, 'prev')}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(selectedRecord.previous_hash, `${selectedRecord.record_id}-prev`)}
                    className="p-1.5 rounded-md hover:bg-white text-gov-muted hover:text-gov-primary transition-colors cursor-pointer border border-transparent hover:border-gov-border"
                    title="Copy Previous Hash"
                  >
                    {copiedHash === `${selectedRecord.record_id}-prev` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Current SHA-256 Hash */}
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Current SHA-256 hash
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => toggleHashView(selectedRecord.record_id, 'curr')}
                    className="bg-white hover:bg-gov-primary-light text-gov-text hover:text-gov-primary font-mono text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-gov-border shadow-2xs tracking-wider transition-all cursor-pointer break-all"
                    title="Click to toggle full hash"
                  >
                    {formatHash(selectedRecord.current_hash, selectedRecord.record_id, 'curr')}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(selectedRecord.current_hash, `${selectedRecord.record_id}-curr`)}
                    className="p-1.5 rounded-md hover:bg-white text-gov-muted hover:text-gov-primary transition-colors cursor-pointer border border-transparent hover:border-gov-border"
                    title="Copy Current Hash"
                  >
                    {copiedHash === `${selectedRecord.record_id}-curr` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Integrity Verification Footer */}
            <div className="pt-2 flex items-center justify-between">
              <div>
                <span className="text-xs text-gov-muted font-bold block mb-1">
                  Integrity verification
                </span>
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{selectedRecord.integrity_status}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gov-muted">Cryptographically Verified</span>
                <div className="w-7 h-7 rounded-full bg-gov-primary-light border border-gov-border flex items-center justify-center text-gov-primary shadow-2xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
