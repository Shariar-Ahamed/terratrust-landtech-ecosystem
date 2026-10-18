import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { UserRole } from '../../types';
import {
  User,
  Shield,
  Briefcase,
  FileCheck,
  Search,
  Check,
  ChevronDown
} from 'lucide-react';

const ROLE_ICONS: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  CITIZEN: User,
  LAND_OFFICER: Briefcase,
  APPROVING_OFFICER: FileCheck,
  AUDITOR: Search,
  SYSTEM_ADMIN: Shield,
  TAHSILDAR: Briefcase,
  AC_LAND: FileCheck,
  ADMIN: Shield
};

const PERSONA_OPTIONS: { role: UserRole; titleBn: string; titleEn: string; descBn: string; descEn: string }[] = [
  {
    role: 'CITIZEN',
    titleBn: 'নাগরিক (Citizen)',
    titleEn: 'Citizen',
    descBn: 'আবেদন দাখিল ও ট্র্যাকিং',
    descEn: 'Apply & Track Mutations'
  },
  {
    role: 'LAND_OFFICER',
    titleBn: 'ভূমি কর্মকর্তা (Land Officer)',
    titleEn: 'Land Officer',
    descBn: 'মাঠ তদন্ত ও নথি যাচাই',
    descEn: 'Field Inquiry & Review'
  },
  {
    role: 'APPROVING_OFFICER',
    titleBn: 'এসি ল্যান্ড (AC Land)',
    titleEn: 'AC Land',
    descBn: 'চূড়ান্ত অনুমোদন ও ডিসিআর',
    descEn: 'Approve & Issue DCR'
  },
  {
    role: 'AUDITOR',
    titleBn: 'অডিটর (Auditor)',
    titleEn: 'Auditor',
    descBn: 'ক্রিপ্টোগ্রাফিক হ্যাশ লেজার',
    descEn: 'Audit Hash Consensus'
  },
  {
    role: 'SYSTEM_ADMIN',
    titleBn: 'সিস্টেম অ্যাডমিন',
    titleEn: 'System Admin',
    descBn: 'প্ল্যাটফর্ম ও ইউজার কন্ট্রোল',
    descEn: 'Platform & Security'
  }
];

export const PersonaSwitcher: React.FC = () => {
  const { currentPersona, currentRole, switchRole, isLoading } = useAuth();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const IconComp = ROLE_ICONS[currentRole] || User;
  const currentOption = PERSONA_OPTIONS.find((p) => p.role === currentRole);
  const displayRoleTitle = currentOption
    ? (language === 'bn' ? currentOption.titleBn.split(' (')[0] : currentOption.titleEn)
    : currentRole.replace(/_/g, ' ');

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isLoading}
        className="group flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 bg-[#07361E]/95 hover:bg-[#07361E] text-white border border-[#D4AF37]/50 hover:border-[#D4AF37] rounded-full shadow-xs transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 active:scale-[0.98]"
        title={language === 'bn' ? 'ব্যবহারকারী ভূমিকা (রোল) পরিবর্তন করুন' : 'Switch Demo Persona Role'}
      >
        <div className="w-5 h-5 rounded-full bg-white/15 border border-[#D4AF37]/40 text-[#F3E5AB] flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-white/25 transition-colors">
          <IconComp className="w-3 h-3 text-[#F3E5AB]" />
        </div>
        <div className="text-left hidden sm:flex items-center gap-1.5 text-xs">
          <span className="text-[#A3D9B8] font-medium text-[11px]">
            {language === 'bn' ? 'রোল:' : 'Role:'}
          </span>
          <span className="font-bold text-white tracking-wide">
            {displayRoleTitle}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[#F3E5AB] opacity-80 group-hover:opacity-100 transition-opacity shrink-0 ml-0.5" />
      </button>

      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-2xs sm:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dropdown Menu: Fixed & centered on mobile, absolute & right-aligned on tablet/desktop */}
      {isOpen && (
        <div className="fixed left-3 right-3 top-16 max-w-sm mx-auto sm:max-w-none sm:mx-0 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-xl shadow-2xl border border-[#CFE0D5] z-50 overflow-hidden py-1.5 animate-in fade-in slide-in-from-top-1">
          <div className="px-3.5 py-2 border-b border-[#CFE0D5] bg-[#F7FAF8]">
            <div className="text-xs font-black text-[#0B4D2C] flex items-center gap-1.5">
              <span>{language === 'bn' ? '🎯 কুইক ডেমো রোল সুইচার' : '🎯 Quick Demo Persona Switcher'}</span>
            </div>
            <p className="text-[11px] text-[#526659] mt-0.5">
              {language === 'bn'
                ? '১ ক্লিকে যেকোনো সরকারি ভূমিকায় রূপান্তর হয়ে সিস্টেম টেস্ট করুন'
                : '1-click switch to test citizen, land officer, or AC land workflows'}
            </p>
          </div>

          <div className="p-1.5 space-y-1">
            {PERSONA_OPTIONS.map((opt) => {
              const OptIcon = ROLE_ICONS[opt.role] || User;
              const isSelected = currentRole === opt.role;

              return (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => {
                    switchRole(opt.role);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#E5F3EB] border border-[#0B4D2C]/30 text-[#0B4D2C]'
                      : 'hover:bg-[#F2F7F4] text-[#1C2E24]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0B4D2C] text-white'
                          : 'bg-[#F0F5F2] text-[#526659]'
                      }`}
                    >
                      <OptIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {language === 'bn' ? opt.titleBn : opt.titleEn}
                      </div>
                      <div className="text-[10px] text-[#526659] truncate">
                        {language === 'bn' ? opt.descBn : opt.descEn}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#0B4D2C] text-white flex items-center justify-center shrink-0 ml-2">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-3 py-2 bg-[#F0F5F2] border-t border-[#CFE0D5] text-[10px] text-[#526659] flex items-center justify-between">
            <span>{language === 'bn' ? currentPersona.name : (currentPersona.nameEn || currentPersona.name)}</span>
            <span className="font-mono text-[#0B4D2C] font-bold">{currentPersona.nid}</span>
          </div>
        </div>
      )}
    </div>
  );
};
