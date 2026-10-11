import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
export const DocsPage: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="space-y-6">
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
    </div>
  );
};
