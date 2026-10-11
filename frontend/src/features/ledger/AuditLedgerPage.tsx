import React, { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { initialAuditLogs } from '../../data/mockData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Filter } from 'lucide-react';

export const AuditLedgerPage: React.FC = () => {
  const { t, language } = useLanguage();
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs =
    filterAction === 'ALL'
      ? initialAuditLogs
      : initialAuditLogs.filter((l) => l.action_type === filterAction);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded bg-gov-primary-light text-gov-primary font-bold">
              SECURITY AUDIT TRAIL
            </span>
            <Badge variant="success" size="sm">Immutable Ledger</Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">{t.ledgerTitle}</h1>
          <p className="text-sm text-gov-muted">{t.ledgerSubtitle}</p>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gov-muted" />
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="text-xs bg-gov-surface border border-gov-border rounded-lg px-3 py-2 text-gov-text focus:ring-1 focus:ring-gov-primary"
          >
            <option value="ALL">সকল কার্যক্রম (All Actions)</option>
            <option value="OCR_EXTRACTION">OCR_EXTRACTION</option>
            <option value="VERIFICATION_CHECK">VERIFICATION_CHECK</option>
            <option value="MUTATION_STATE_CHANGE">MUTATION_STATE_CHANGE</option>
          </select>
        </div>
      </div>

      {/* Main Ledger Table Card */}
      <Card
        title={language === 'bn' ? 'অপরিবর্তনীয় ক্রিপ্টোগ্রাফিক ব্লক হিস্ট্রি' : 'Immutable Cryptographic Block Stream'}
        subtitle={language === 'bn' ? 'প্রতিটি ট্রানজিশনের সাথে SHA-256 স্ন্যাপশট সংযুক্ত' : 'Every state mutation is locked with a SHA-256 payload snapshot'}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gov-border text-gov-muted uppercase tracking-wider">
                <th className="pb-3 font-semibold">{t.colTimestamp}</th>
                <th className="pb-3 font-semibold">{t.colAction}</th>
                <th className="pb-3 font-semibold">{t.colRefId}</th>
                <th className="pb-3 font-semibold">{t.colRole}</th>
                <th className="pb-3 font-semibold">{t.colDetails}</th>
                <th className="pb-3 font-semibold">{t.colHash}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              {filteredLogs.map((log) => (
                <tr key={log.log_id} className="hover:bg-gov-bg/60 transition-colors">
                  <td className="py-3.5 font-mono text-gov-muted">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5">
                    <Badge variant={log.action_type === 'TAMPER_ALERT' ? 'danger' : 'success'} size="sm">
                      {log.action_type}
                    </Badge>
                  </td>
                  <td className="py-3.5 font-mono font-bold text-gov-primary">
                    {log.reference_id}
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded bg-gov-bg border border-gov-border font-medium">
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="py-3.5 text-gov-text">{log.details}</td>
                  <td className="py-3.5 font-mono text-[10px] text-gray-500 max-w-[140px] truncate" title={log.sha256_snapshot}>
                    {log.sha256_snapshot}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
