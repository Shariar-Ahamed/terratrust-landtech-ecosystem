import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  ShieldCheck,
  Landmark,
  Menu,
  X,
  User
} from 'lucide-react';
import { PersonaSwitcher } from './PersonaSwitcher';

interface HeaderProps {
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isSidebarOpen, onToggleSidebar }) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* 1. Main Unified Slim Government Navigation Bar (h-16 / 64px) Full Width Flex */}
      <div className="bg-[#0B4D2C] text-white border-b-2 border-[#D4AF37] w-full">
        <div className="w-full px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
          
          {/* Left: Brand Identity & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            {/* Mobile Sidebar Hamburger Toggle Button */}
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="lg:hidden p-1.5 sm:p-2 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/30 text-white border border-white/20 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                aria-label="Toggle navigation menu"
                title={isSidebarOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
              >
                {isSidebarOpen ? (
                  <X className="w-5 h-5 text-white" />
                ) : (
                  <Menu className="w-5 h-5 text-white" />
                )}
              </button>
            )}

            {/* Brand Logo & Name */}
            <NavLink to="/" className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0 group">
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-white text-[#0B4D2C] flex items-center justify-center shadow font-black border border-[#D4AF37] shrink-0">
                <Landmark className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#0B4D2C]" />
              </div>
              <div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <span className="text-sm sm:text-lg font-black tracking-tight text-white group-hover:text-[#E2F7EA] transition-colors whitespace-nowrap">
                    {t.brandName}
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/15 text-[#C4E8D1] border border-white/20 whitespace-nowrap">
                    {language === 'bn' ? 'স্মার্ট ভূমি সেবা' : 'CivicTech'}
                  </span>
                </div>
                <p className="text-[10px] text-[#A3D9B8] leading-tight font-medium hidden md:block">
                  {t.brandTagline}
                </p>
              </div>
            </NavLink>
          </div>

          {/* Center Space: Subtitle */}
          <div className="hidden lg:block text-xs font-semibold text-[#A8D8B9] text-center">
            {language === 'bn' ? 'ডিজিটাল ভূমি রেকর্ড, যাচাইকরণ ও ই-নামজারি প্ল্যাটফর্ম' : 'Digital Land Records, Verification & e-Mutation Platform'}
          </div>

          {/* Right Utility Bar: Persona Switcher, Profile & Language Switcher */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Quick Demo Persona Switcher */}
            <PersonaSwitcher />

            {/* Profile Page Quick Link */}
            <NavLink
              to="/profile"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#07361E]/90 hover:bg-[#07361E] text-white border border-[#D4AF37]/50 rounded-full text-xs font-bold shadow-xs transition-all cursor-pointer"
              title={language === 'bn' ? 'ব্যবহারকারী প্রোফাইল' : 'User Profile'}
            >
              <User className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span className="hidden md:inline">{language === 'bn' ? 'প্রোফাইল' : 'Profile'}</span>
            </NavLink>

            {/* Symmetrical [বাং | EN] Language Switcher */}
            <div className="flex items-center bg-[#07361E]/90 rounded-full p-0.5 sm:p-1 border border-[#D4AF37]/40 shadow-xs shrink-0">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`px-2 sm:px-3 py-1 text-xs font-black rounded-full transition-all duration-150 cursor-pointer ${
                    language === 'bn'
                      ? 'bg-white text-[#0B4D2C] shadow-sm ring-1 ring-black/10'
                      : 'text-[#C4E8D1] hover:text-white hover:bg-white/10'
                  }`}
                  title="বাংলা ভাষা নির্বাচন করুন"
                >
                  বাং
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 sm:px-3 py-1 text-xs font-black rounded-full transition-all duration-150 cursor-pointer ${
                    language === 'en'
                      ? 'bg-white text-[#0B4D2C] shadow-sm ring-1 ring-black/10'
                      : 'text-[#C4E8D1] hover:text-white hover:bg-white/10'
                  }`}
                  title="Switch to English"
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Slim 26px Sub-Header Civic Disclaimer Strip (Full Width Flex) */}
      <div className="bg-[#EBF5EF] text-[#0B4D2C] text-[11px] py-1 px-4 sm:px-6 lg:px-8 border-b border-[#D0E2D6] font-medium w-full">
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0 text-[#115E39]" />
            <span className="font-bold">{t.prototypeBadge}</span>
            <span className="hidden sm:inline text-gray-400">•</span>
            <span className="hidden sm:inline text-[#2A523A] truncate">{t.officialDisclaimer}</span>
          </div>

          <div className="text-[10px] text-[#526659] flex-shrink-0 hidden md:block">
            {language === 'bn' ? 'স্মার্ট ভূমি ব্যবস্থাপনা ও নাগরিক সেবা প্ল্যাটফর্ম' : 'Smart Land Administration Platform'}
          </div>
        </div>
      </div>
    </header>
  );
};
