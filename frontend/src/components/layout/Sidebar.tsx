import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../features/auth/AuthContext';
import {
  LayoutDashboard,
  FileScan,
  ShieldCheck,
  GitBranch,
  History,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Layers,
  User
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onToggle }) => {
  const { t, language } = useLanguage();
  const { currentRole, currentPersona } = useAuth();

  const isCitizen = currentRole === 'CITIZEN';
  const isLandOfficer = currentRole === 'LAND_OFFICER' || currentRole === 'TAHSILDAR';
  const isApprovingOfficer = currentRole === 'APPROVING_OFFICER' || currentRole === 'AC_LAND';
  const isAuditor = currentRole === 'AUDITOR';
  const isAdmin = currentRole === 'SYSTEM_ADMIN' || currentRole === 'ADMIN';

  const allNavItems = [
    {
      to: '/',
      label: isCitizen
        ? (language === 'bn' ? 'আমার ড্যাশবোর্ড' : 'My Dashboard')
        : t.navDashboard,
      desc: isCitizen
        ? (language === 'bn' ? 'আমার জমি ও আবেদনের সারাংশ' : 'My land & application summary')
        : (language === 'bn' ? 'সিস্টেম সারাংশ ও মেট্রিক্স' : 'Overview & analytics'),
      icon: LayoutDashboard,
      badge: null,
      allowed: true
    },
    {
      to: '/digitize',
      label: t.navDigitization,
      desc: language === 'bn' ? 'বাংলা OCR ও প্রশাসনিক যাচাই' : 'Bangla OCR & field review',
      icon: FileScan,
      badge: 'OCR',
      // Only officers and admin
      allowed: !isCitizen && !isAuditor
    },
    {
      to: '/verify',
      label: isCitizen
        ? (language === 'bn' ? 'দলিল ও খতিয়ান যাচাই' : 'Verify Deed / Record')
        : t.navVerification,
      desc: isCitizen
        ? (language === 'bn' ? 'কিউআর বা দলিল নম্বর দিয়ে সত্যতা যাচাই' : 'Verify authenticity with QR/Deed')
        : (language === 'bn' ? 'ডিজিটাল সুরক্ষা ও টেম্পার টেস্ট' : 'SHA-256 integrity check'),
      icon: ShieldCheck,
      badge: 'VERIFY',
      allowed: true
    },
    {
      to: '/mutation',
      label: isCitizen
        ? (language === 'bn' ? 'আমার নামজারি আবেদন' : 'My Mutations')
        : isLandOfficer
        ? (language === 'bn' ? 'তদন্ত ডেক্স (নামজারি)' : 'Inquiry Desk')
        : isApprovingOfficer
        ? (language === 'bn' ? 'বিচারিক এজলাস ও আদেশ' : 'Judicial Docket')
        : t.navMutation,
      desc: isCitizen
        ? (language === 'bn' ? 'নতুন আবেদন ও লাইভ ট্র্যাকিং' : 'Apply & track live progress')
        : (language === 'bn' ? 'স্বয়ংক্রিয় নামজারি কর্মপ্রবাহ' : 'Automated workflow engine'),
      icon: GitBranch,
      badge: 'MUTATION',
      allowed: true
    },
    {
      to: '/ledger',
      label: t.navLedger,
      desc: language === 'bn' ? 'ক্রিপ্টোগ্রাফিক টাইমস্ট্যাম্প' : 'Immutable audit trail',
      icon: History,
      badge: 'LOGS',
      // Only Auditor and Admin
      allowed: isAuditor || isAdmin
    },
    {
      to: '/profile',
      label: language === 'bn' ? 'প্রোফাইল ও পরিচিতি' : 'Profile & Identity',
      desc: language === 'bn' ? 'রিয়েল-টাইম তথ্য ও NID ভেরিফিকেশন' : 'Real-time profile & NID',
      icon: User,
      badge: 'LIVE',
      allowed: true
    },
    {
      to: '/docs',
      label: t.navDocs,
      desc: language === 'bn' ? 'নীতিমালা ও নিরাপত্তা ম্যানুয়াল' : 'Governance & user guidelines',
      icon: BookOpen,
      badge: 'GUIDE',
      allowed: !isCitizen
    }
  ];

  const navItems = allNavItems.filter((item) => item.allowed);

  return (
    <>
      {/* 1. Floating Quick-Open Tab on the Left Edge when Collapsed (Desktop Only) */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          className="hidden lg:flex fixed left-0 top-32 z-30 bg-[#0B4D2C] hover:bg-[#0F5433] text-white px-2.5 py-3 rounded-r-xl shadow-lg border-y border-r border-[#D4AF37] items-center gap-1.5 transition-all transform hover:translate-x-1 group cursor-pointer"
          title={language === 'bn' ? 'সেবা মেনু খুলুন (ক্লিক করুন)' : 'Open Services Menu'}
        >
          <ChevronRight className="w-4 h-4 text-[#A3D9B8] group-hover:text-white transition-transform group-hover:scale-125" />
          <span className="text-[11px] font-bold [writing-mode:vertical-lr] rotate-180 tracking-widest text-[#E5F3EB]">
            {language === 'bn' ? 'সেবা মেনু খুলুন' : 'Open Menu'}
          </span>
        </button>
      )}

      {/* 2. Mobile & Tablet Backdrop (when open on small screens) */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* 3. Collapsible Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[90px] left-0 z-50 lg:z-20 h-full lg:h-[calc(100vh-90px)] bg-white border-r border-[#CFE0D5] flex flex-col justify-between p-4 shadow-2xl lg:shadow-xs transition-all duration-300 ease-in-out ${
          isOpen
            ? 'w-72 translate-x-0 opacity-100'
            : '-translate-x-full lg:w-0 lg:p-0 lg:border-r-0 lg:opacity-0 overflow-hidden pointer-events-none'
        }`}
      >
        <div className="space-y-4 min-w-[250px]">
          {/* Sidebar Header & Collapse Toggle */}
          <div className="flex items-center justify-between pb-3 border-b border-[#CFE0D5]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0B4D2C] text-white flex items-center justify-center font-bold text-xs shadow-xs border border-[#D4AF37]/50">
                <Layers className="w-4 h-4 text-[#A3D9B8]" />
              </div>
              <div>
                <span className="text-xs font-black text-[#0B4D2C] block">
                  {language === 'bn' ? 'সেবা মডিউলস' : 'Service Modules'}
                </span>
                <span className="text-[10px] text-[#526659] font-medium">TerraTrust Ecosystem</span>
              </div>
            </div>

            {/* Collapse Button */}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-[#3B5A47] hover:text-[#0B4D2C] bg-[#F0F5F2] hover:bg-[#E5F3EB] border border-[#CFE0D5] transition-colors cursor-pointer"
              title={language === 'bn' ? 'সাইডবার বন্ধ / কোল্যাপ্স করুন' : 'Collapse Sidebar'}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'কোল্যাপ্স' : 'Collapse'}</span>
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => {
                  // On mobile, auto close drawer on item selection
                  if (window.innerWidth < 768) {
                    onClose();
                  }
                }}
                className={({ isActive }) =>
                  `flex items-start gap-3 p-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#E5F3EB] text-[#0B4D2C] shadow-xs border-l-4 border-l-[#0B4D2C]'
                      : 'text-[#1C2E24] hover:bg-[#F2F8F4] hover:text-[#0B4D2C]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`p-2 rounded-lg flex-shrink-0 mt-0.5 transition-colors ${
                        isActive
                          ? 'bg-[#0B4D2C] text-white shadow-xs'
                          : 'bg-[#E5F3EB] text-[#0B4D2C]'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="leading-tight truncate">{item.label}</span>
                        {item.badge && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-white text-[#0B4D2C] border border-[#CFE0D5] shadow-2xs">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#526659] font-normal mt-0.5 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Info Box */}
        <div className="min-w-[250px] pt-3 border-t border-[#CFE0D5] text-xs text-[#526659] space-y-1.5 bg-[#F5FAF7] p-3 rounded-xl border border-[#CFE0D5]/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-[#0B4D2C] text-[11px]">
              <Landmark className="w-3.5 h-3.5 text-[#0B4D2C]" />
              <span>{language === 'bn' ? 'স্মার্ট ভূমি সেবা' : 'Smart LandTech'}</span>
            </div>
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#E5F3EB] text-[#0B4D2C] border border-[#CFE0D5]">
              {currentRole}
            </span>
          </div>
          <p className="text-[10px] text-[#526659] leading-tight truncate">
            {language === 'bn' ? currentPersona.title : (currentPersona.titleEn || currentPersona.title)}
          </p>
        </div>
      </aside>
    </>
  );
};
