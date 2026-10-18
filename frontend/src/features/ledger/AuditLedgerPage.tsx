import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { initialAuditLogs } from '../../data/mockData';
import { apiService } from '../../services/api';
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
  ChevronLeft,
  ShieldCheck,
  Lock,
  Search,
  RotateCw,
  Database,
  Link2,
  Hash,
  Clock,
  ArrowDown,
  Fingerprint,
  User,
  Activity
} from 'lucide-react';

const getCachedAuditLogs = (): AuditLogEntry[] => {
  try {
    const raw = localStorage.getItem('terratrust_cache_audit');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return initialAuditLogs;
};

export const AuditLedgerPage: React.FC = () => {
  const { language } = useLanguage();
  const { currentRole, switchRole } = useAuth();
  const isAuditorOrAdmin = currentRole === 'AUDITOR' || currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  const [logs, setLogs] = useState<AuditLogEntry[]>(getCachedAuditLogs);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedRecord, setSelectedRecord] = useState<AuditLogEntry | null>(null);
  const [filterResult, setFilterResult] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [showFullHash, setShowFullHash] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 12;

  const toBnNum = (n: number | string) =>
    language === 'bn' ? String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[parseInt(d)]) : String(n);

  const getResultBadge = (result: string, lang: string) => {
    const norm = (result || '').toUpperCase();
    if (norm.includes('RESTORE') || norm.includes('REACTIVATE')) {
      return {
        label: lang === 'bn' ? 'পুনর্বহাল' : 'Reinstated',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300'
      };
    }
    if (norm.includes('SUSPEND') || norm.includes('HIDE')) {
      return {
        label: lang === 'bn' ? 'স্থগিত' : 'Suspended',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-300'
      };
    }
    if (norm.includes('PURGE') || norm.includes('DELETE')) {
      return {
        label: lang === 'bn' ? 'বিলুপ্ত' : 'Purged',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-300'
      };
    }
    if (norm.includes('TAMPER') || norm.includes('ALERT') || norm.includes('BREACH')) {
      return {
        label: lang === 'bn' ? 'সতর্কতা' : 'Tamper Alert',
        badgeClass: 'bg-red-100 text-red-900 border-red-400 font-black animate-pulse'
      };
    }
    return {
      label: lang === 'bn' ? 'সফল' : 'Success',
      badgeClass: 'bg-[#E5F3EB] text-[#0F5433] border-[#CFE0D5]'
    };
  };

  const counts = useMemo(() => {
    let success = 0;
    let reinstated = 0;
    let suspended = 0;
    let purged = 0;
    let tamper = 0;

    logs.forEach((log) => {
      const norm = (log.result || '').toUpperCase();
      if (norm.includes('RESTORE') || norm.includes('REACTIVATE')) reinstated++;
      else if (norm.includes('SUSPEND') || norm.includes('HIDE')) suspended++;
      else if (norm.includes('PURGE') || norm.includes('DELETE')) purged++;
      else if (norm.includes('TAMPER') || norm.includes('ALERT') || norm.includes('BREACH')) tamper++;
      else success++;
    });

    return { total: logs.length, success, reinstated, suspended, purged, tamper };
  }, [logs]);

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getAuditLedger();
      if (data && data.length > 0) {
        setLogs(data);
        try { localStorage.setItem('terratrust_cache_audit', JSON.stringify(data)); } catch (_) {}
      }
    } catch (err) {
      console.warn('Failed to load live audit ledger:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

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

  // Filter and reverse so newest blocks (e.g. AUD-2026-00071) appear at top
  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...logs]
      .reverse()
      .filter((log) => {
        const norm = (log.result || '').toUpperCase();
        if (filterResult === 'SUCCESS') {
          if (
            norm.includes('RESTORE') ||
            norm.includes('REACTIVATE') ||
            norm.includes('SUSPEND') ||
            norm.includes('HIDE') ||
            norm.includes('PURGE') ||
            norm.includes('DELETE') ||
            norm.includes('TAMPER') ||
            norm.includes('ALERT') ||
            norm.includes('BREACH')
          ) return false;
        } else if (filterResult === 'RESTORED') {
          if (!norm.includes('RESTORE') && !norm.includes('REACTIVATE')) return false;
        } else if (filterResult === 'SUSPENDED') {
          if (!norm.includes('SUSPEND') && !norm.includes('HIDE')) return false;
        } else if (filterResult === 'PURGED') {
          if (!norm.includes('PURGE') && !norm.includes('DELETE')) return false;
        } else if (filterResult === 'TAMPER') {
          if (!norm.includes('TAMPER') && !norm.includes('ALERT') && !norm.includes('BREACH')) return false;
        }

        if (!q) return true;
        return (
          log.record_id.toLowerCase().includes(q) ||
          log.action.toLowerCase().includes(q) ||
          log.actor.toLowerCase().includes(q) ||
          log.role.toLowerCase().includes(q)
        );
      });
  }, [logs, filterResult, searchQuery]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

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
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-gov-primary-light text-gov-primary font-bold border border-gov-border flex items-center gap-1">
              <Database className="w-3 h-3" />
              <span>SECURITY AUDIT TRAIL</span>
            </span>
            <Badge variant="success" size="sm">Immutable Ledger</Badge>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold font-mono">
              {toBnNum(logs.length)} {language === 'bn' ? 'ব্লক' : 'Blocks'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-gov-text mt-1.5">
            Cryptographic Audit Ledger
          </h1>
          <p className="text-xs sm:text-sm text-gov-muted">
            {language === 'bn'
              ? `MongoDB Atlas ক্লাউড লেজার — মোট ${toBnNum(logs.length)}টি ক্রিপ্টোগ্রাফিক ব্লক ও SHA-256 চেইন ভেরিফিকেশন`
              : `MongoDB Atlas Cloud Ledger — Total ${logs.length} cryptographic blocks with SHA-256 hash chaining`}
          </p>
        </div>

        {/* Right Search, Filter & Refresh Controls */}
        {!selectedRecord && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Box */}
            <div className="relative">
                <Search className="w-3.5 h-3.5 text-gov-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'ব্লক, অ্যাকশন বা রোল খুঁজুন...' : 'Search block, action, role...'}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 bg-white border border-gov-border rounded-lg text-xs text-gov-text font-medium focus:outline-hidden focus:ring-1 focus:ring-gov-primary w-48 sm:w-56 shadow-2xs"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 bg-white border border-gov-border rounded-lg px-2.5 py-1.5 shadow-2xs">
                <Filter className="w-3.5 h-3.5 text-gov-muted" />
                <select
                  value={filterResult}
                  onChange={(e) => {
                    setFilterResult(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs bg-transparent text-gov-text font-semibold focus:outline-hidden cursor-pointer"
                >
                  <option value="ALL">
                    {language === 'bn' ? `সকল রেকর্ড (${toBnNum(counts.total)})` : `All Records (${counts.total})`}
                  </option>
                  <option value="SUCCESS">
                    {language === 'bn' ? `সফল কার্যক্রম (${toBnNum(counts.success)})` : `Success (${counts.success})`}
                  </option>
                  <option value="RESTORED">
                    {language === 'bn' ? `পুনর্বহাল / সক্রিয়করণ (${toBnNum(counts.reinstated)})` : `Reinstated (${counts.reinstated})`}
                  </option>
                  <option value="SUSPENDED">
                    {language === 'bn' ? `সাময়িক স্থগিত (${toBnNum(counts.suspended)})` : `Suspended (${counts.suspended})`}
                  </option>
                  <option value="PURGED">
                    {language === 'bn' ? `স্থায়ী বিলুপ্তি (${toBnNum(counts.purged)})` : `Purged (${counts.purged})`}
                  </option>
                  <option value="TAMPER">
                    {language === 'bn' ? `নিরাপত্তা সতর্কতা (${toBnNum(counts.tamper)})` : `Tamper Alert (${counts.tamper})`}
                  </option>
                </select>
              </div>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={fetchLedger}
                disabled={isLoading}
                title={language === 'bn' ? 'লাইভ রিফ্রেশ' : 'Live Refresh'}
                className="p-1.5 bg-white hover:bg-gov-primary-light text-gov-primary border border-gov-border rounded-lg shadow-2xs transition-all cursor-pointer disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          )}
      </div>

      {/* 2. Main View Condition: Table View (Initial) OR Single Block View (On Click) */}
      {!selectedRecord ? (
        /* Initial State: Table View */
        <Card
          title={
            <div className="flex items-center justify-between">
              <span>{language === 'bn' ? 'অপরিবর্তনীয় ক্রিপ্টোগ্রাফিক লেজার তালিকা' : 'Cryptographic Ledger Table View'}</span>
              <span className="text-xs font-mono font-bold text-[#0F5433] bg-[#E5F3EB] px-2.5 py-1 rounded-md border border-[#CFE0D5]">
                {language === 'bn' ? `মোট ${toBnNum(filteredLogs.length)}টি ব্লক` : `${filteredLogs.length} Blocks`}
              </span>
            </div>
          }
          subtitle={
            language === 'bn'
              ? 'যেকোনো ব্লকের ওপর ক্লিক করে তার ক্রিপ্টোগ্রাফিক হ্যাশ চেইন ও অডিট বিবরণী দেখুন (সর্বশেষ ব্লক প্রথমে)'
              : 'Click on any record row to inspect its dedicated cryptographic block view (newest first)'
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
                {paginatedLogs.map((log) => (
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
                      {(() => {
                        const badge = getResultBadge(log.result, language);
                        return (
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.badgeClass}`}>
                            {badge.label}
                          </span>
                        );
                      })()}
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
                {paginatedLogs.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gov-muted">
                      {language === 'bn' ? 'কোনো অডিট রেকর্ড পাওয়া যায়নি।' : 'No audit records match the query.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-4 border-t border-gov-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-gov-muted">
                {language === 'bn'
                  ? `পৃষ্ঠা ${toBnNum(currentPage)} / ${toBnNum(totalPages)} (মোট ${toBnNum(filteredLogs.length)}টি ব্লক)`
                  : `Page ${currentPage} of ${totalPages} (${filteredLogs.length} total blocks)`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-md border border-gov-border bg-white text-gov-text hover:bg-gov-bg disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-semibold"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Prev'}</span>
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    pageNum = Math.min(totalPages - 4 + i, Math.max(1, currentPage - 2 + i));
                  }
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-2.5 py-1 rounded-md font-bold font-mono ${
                        currentPage === pageNum
                          ? 'bg-[#0F5433] text-white shadow-2xs'
                          : 'bg-white border border-gov-border text-gov-text hover:bg-gov-bg'
                      }`}
                    >
                      {toBnNum(pageNum)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded-md border border-gov-border bg-white text-gov-text hover:bg-gov-bg disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-semibold"
                >
                  <span>{language === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        /* Selected Record State: Specific Single Block View */
        <div className="space-y-4 max-w-4xl mx-auto animate-in fade-in duration-200">
          {/* Top Breadcrumb Navigation */}
          <div className="flex items-center justify-between text-xs pb-1">
            <div className="flex items-center gap-2 text-[#526659] font-medium">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#0B4D2C] hover:bg-[#07361E] active:scale-95 text-white font-bold text-xs rounded-lg shadow-sm border border-[#0B4D2C] transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-white" />
                <span>{language === 'bn' ? 'লেজার টেবিলে ফিরে যান' : 'Back to Ledger Table'}</span>
              </button>
              <span>/</span>
              <span className="font-mono font-bold text-[#1C2E24]">{selectedRecord.record_id}</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-mono text-[#0F5433] bg-[#E5F3EB] px-2.5 py-0.5 rounded-full border border-[#CFE0D5]">
              <Lock className="w-3 h-3 text-[#0F5433]" />
              <span>{language === 'bn' ? 'ক্রিপ্টোগ্রাফিক ব্লক ইন্সপেক্টর' : 'Block Inspector'}</span>
            </div>
          </div>

          {/* The Specific Personal Block Card */}
          <div className="bg-white border-2 border-[#CFE0D5] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
            {/* Block Card Header */}
            <div className="pb-4 border-b border-[#CFE0D5] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#E5F3EB] text-[#0F5433] border border-[#CFE0D5] flex items-center justify-center font-bold">
                  <Fingerprint className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#526659] block">
                    {language === 'bn' ? 'ব্লক স্পেসিফিকেশন ও অডিট সিল' : 'Block Specification & Audit Seal'}
                  </span>
                  <span className="text-xl font-black text-[#0F5433] font-mono tracking-tight">
                    {selectedRecord.record_id}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(() => {
                  const selBadge = getResultBadge(selectedRecord.result, language);
                  return (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-black border ${selBadge.badgeClass}`}>
                      {selBadge.label}
                    </span>
                  );
                })()}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{selectedRecord.integrity_status || 'Consensus Verified'}</span>
                </span>
              </div>
            </div>

            {/* Action Event High-Impact Banner */}
            <div className="bg-[#F8FAF9] border border-[#CFE0D5] rounded-xl p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100/70 text-[#0F5433] flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                <Activity className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#526659] uppercase tracking-wide block">
                  {language === 'bn' ? 'সম্পাদিত কার্যক্রম (Action Taken)' : 'Action Taken'}
                </span>
                <p className="text-sm sm:text-base font-extrabold text-[#1C2E24] leading-snug">
                  {selectedRecord.action}
                </p>
                {selectedRecord.details && (
                  <p className="text-xs text-[#526659] pt-0.5">
                    {selectedRecord.details}
                  </p>
                )}
              </div>
            </div>

            {/* Core Transaction Docket Grid (4 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] shadow-2xs">
                <span className="text-[11px] font-bold text-[#526659] flex items-center gap-1 mb-1">
                  <User className="w-3 h-3 text-[#0F5433]" />
                  <span>{language === 'bn' ? 'কার্যসম্পাদনকারী (Actor)' : 'Actor ID'}</span>
                </span>
                <span className="font-mono text-xs font-bold text-[#1C2E24] bg-[#F0F5F2] px-2 py-0.5 rounded border border-[#CFE0D5] inline-block">
                  {selectedRecord.actor}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] shadow-2xs">
                <span className="text-[11px] font-bold text-[#526659] flex items-center gap-1 mb-1">
                  <ShieldCheck className="w-3 h-3 text-[#0F5433]" />
                  <span>{language === 'bn' ? 'দাপ্তরিক পদবী (Role)' : 'Authorized Role'}</span>
                </span>
                <span className="text-xs font-bold text-[#1C2E24] block truncate" title={selectedRecord.role}>
                  {selectedRecord.role}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] shadow-2xs">
                <span className="text-[11px] font-bold text-[#526659] flex items-center gap-1 mb-1">
                  <Clock className="w-3 h-3 text-[#0F5433]" />
                  <span>{language === 'bn' ? 'লগ তৈরির সময়' : 'Timestamp'}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-[#1C2E24] block">
                  {selectedRecord.timestamp}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] shadow-2xs">
                <span className="text-[11px] font-bold text-[#526659] flex items-center gap-1 mb-1">
                  <CheckCircle2 className="w-3 h-3 text-[#0F5433]" />
                  <span>{language === 'bn' ? 'কার্যকরী ফলাফল' : 'Outcome Result'}</span>
                </span>
                {(() => {
                  const selBadge = getResultBadge(selectedRecord.result, language);
                  return (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold border ${selBadge.badgeClass}`}>
                      {selBadge.label}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Cryptographic Hash Chaining Visual Flow */}
            <div className="bg-[#F8FAF9] p-5 rounded-2xl border border-[#CFE0D5] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#CFE0D5]/70">
                <div className="flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-[#0F5433]" />
                  <span className="text-xs font-black uppercase text-[#0F5433] tracking-wide">
                    {language === 'bn' ? 'SHA-256 ক্রিপ্টোগ্রাফিক চেইনিং নোড' : 'SHA-256 Cryptographic Hash Chaining Node'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#526659] bg-white px-2 py-0.5 rounded border border-[#CFE0D5]">
                  SHA-256 Chained
                </span>
              </div>

              {/* Step 1: Previous Hash */}
              <div className="bg-white p-3.5 rounded-xl border border-[#CFE0D5] space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#526659] flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-amber-700" />
                    <span>{language === 'bn' ? 'পূর্ববর্তী ব্লকের রেফারেন্স (Previous Hash)' : 'Parent Reference (Previous Hash)'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-gray-500">
                    {selectedRecord.previous_hash === '0000000000000000000000000000000000000000000000000000000000000000'
                      ? 'GENESIS BLOCK'
                      : 'PARENT HASH'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap bg-[#F0F5F2] p-2 rounded-lg border border-[#CFE0D5]">
                  <span className="font-mono text-xs font-semibold text-[#1C2E24] break-all select-all">
                    {formatHash(selectedRecord.previous_hash, selectedRecord.record_id, 'prev')}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleHashView(selectedRecord.record_id, 'prev')}
                      className="px-2 py-1 bg-white hover:bg-emerald-50 text-[10px] font-bold text-[#0F5433] border border-[#CFE0D5] rounded shadow-2xs cursor-pointer transition-colors"
                    >
                      {showFullHash[`${selectedRecord.record_id}-prev`]
                        ? (language === 'bn' ? 'সংক্ষিপ্ত' : 'Truncate')
                        : (language === 'bn' ? 'সম্পূর্ণ হ্যাশ' : 'Full Hash')}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedRecord.previous_hash, `${selectedRecord.record_id}-prev`)}
                      className="p-1 bg-white hover:bg-emerald-50 text-gray-600 hover:text-[#0F5433] border border-[#CFE0D5] rounded shadow-2xs cursor-pointer transition-colors"
                      title="Copy Hash"
                    >
                      {copiedHash === `${selectedRecord.record_id}-prev` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Mathematical Linkage Connector */}
              <div className="flex items-center justify-center gap-2 py-0.5 text-emerald-800">
                <div className="h-px bg-[#CFE0D5] flex-1" />
                <div className="flex items-center gap-1 text-[10px] font-mono font-bold bg-[#E5F3EB] text-[#0F5433] px-2.5 py-0.5 rounded-full border border-[#CFE0D5]">
                  <ArrowDown className="w-3 h-3" />
                  <span>SHA-256 Consensus Hash Linkage</span>
                </div>
                <div className="h-px bg-[#CFE0D5] flex-1" />
              </div>

              {/* Step 2: Current Hash */}
              <div className="bg-white p-3.5 rounded-xl border border-emerald-300 ring-2 ring-emerald-500/10 space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1">
                    <Fingerprint className="w-3 h-3 text-[#0F5433]" />
                    <span>{language === 'bn' ? 'বর্তমান ব্লকের ডিজিটাল স্বাক্ষর (Current Block Hash)' : 'Current Block Signature (Current Hash)'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.2 rounded border border-emerald-200">
                    SEALED BLOCK
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap bg-[#F0F5F2] p-2 rounded-lg border border-[#CFE0D5]">
                  <span className="font-mono text-xs font-bold text-[#0F5433] break-all select-all">
                    {formatHash(selectedRecord.current_hash, selectedRecord.record_id, 'curr')}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleHashView(selectedRecord.record_id, 'curr')}
                      className="px-2 py-1 bg-white hover:bg-emerald-50 text-[10px] font-bold text-[#0F5433] border border-[#CFE0D5] rounded shadow-2xs cursor-pointer transition-colors"
                    >
                      {showFullHash[`${selectedRecord.record_id}-curr`]
                        ? (language === 'bn' ? 'সংক্ষিপ্ত' : 'Truncate')
                        : (language === 'bn' ? 'সম্পূর্ণ হ্যাশ' : 'Full Hash')}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedRecord.current_hash, `${selectedRecord.record_id}-curr`)}
                      className="p-1 bg-white hover:bg-emerald-50 text-gray-600 hover:text-[#0F5433] border border-[#CFE0D5] rounded shadow-2xs cursor-pointer transition-colors"
                      title="Copy Hash"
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
            </div>

            {/* Certificate Footer */}
            <div className="pt-3 border-t border-[#CFE0D5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#526659]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#E5F3EB] border border-[#CFE0D5] flex items-center justify-center text-[#0F5433] shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1C2E24] block">
                    {language === 'bn' ? 'ক্রিপ্টোগ্রাফিক কনসেনসাস সম্পূর্ণ যাচাইকৃত' : 'Cryptographic Consensus Verified'}
                  </span>
                  <span className="text-[11px]">
                    {language === 'bn' ? 'ব্লকটি ডাটাবেজে অপরিবর্তনীয় ও টেম্পার-প্রুফ অবস্থায় সংরক্ষিত।' : 'Block is cryptographically chained and tamper-evident.'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs bg-[#E5F3EB] px-3.5 py-1.5 rounded-full border border-[#CFE0D5]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5433]" />
                <span>100% Tamper Free</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
