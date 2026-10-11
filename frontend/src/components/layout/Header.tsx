import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { apiService } from '../../services/api';
import {
  ShieldCheck,
  Globe,
  Landmark,
  PhoneCall,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    apiService.getHealth().then((health) => {
      setIsOnline(health.backend_connected);
    });
  }, []);

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* 1. Main Unified Slim Government Navigation Bar (h-16 / 64px) Full Width Flex */}
      <div className="bg-[#0B4D2C] text-white border-b-2 border-[#D4AF37] w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Brand Identity (Pinned to Far Left) */}
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
            {/* Brand Logo & Name */}
            <NavLink to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div className="w-9 h-9 rounded-lg bg-white text-[#0B4D2C] flex items-center justify-center shadow font-black border border-[#D4AF37]">
                <Landmark className="w-5 h-5 text-[#0B4D2C]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black tracking-tight text-white group-hover:text-[#E2F7EA] transition-colors">
                    {t.brandName}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/15 text-[#C4E8D1] border border-white/20">
                    {language === 'bn' ? 'স্মার্ট ভূমি সেবা' : 'CivicTech'}
                  </span>
                </div>
                <p className="text-[10px] text-[#A3D9B8] leading-tight font-medium hidden sm:block">
                  {t.brandTagline}
                </p>
              </div>
            </NavLink>
          </div>

          {/* Center Space: Subtitle */}
          <div className="hidden lg:block text-xs font-semibold text-[#A8D8B9] text-center">
            {language === 'bn' ? 'ডিজিটাল ভূমি রেকর্ড, যাচাইকরণ ও ই-নামজারি প্ল্যাটফর্ম' : 'Digital Land Records, Verification & e-Mutation Platform'}
          </div>

          {/* Right Utility Bar: Hotline, Status, Language Switch (Pinned to Far Right) */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* National Land Hotline 16122 */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#F3E5AB] font-bold bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
              <PhoneCall className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>16122</span>
            </div>

            {/* Server Connectivity Dot */}
            <div
              className="flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md bg-white/10 border border-white/15 font-semibold"
              title={isOnline ? 'Backend Online' : 'Local Seed Mode'}
            >
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-[#C4E8D1] text-[11px] hidden sm:inline">
                {isOnline ? 'অনলাইন' : 'ডেমো'}
              </span>
            </div>

            {/* Language Switcher Pill */}
            <div className="flex items-center bg-black/25 rounded-lg p-0.5 border border-white/20">
              <Globe className="w-3.5 h-3.5 ml-1.5 mr-1 text-[#C4E8D1]" />
              <button
                onClick={() => setLanguage('bn')}
                className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  language === 'bn'
                    ? 'bg-white text-[#0B4D2C] shadow-xs'
                    : 'text-[#E5F3EB] hover:text-white'
                }`}
              >
                বাং
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-[#0B4D2C] shadow-xs'
                    : 'text-[#E5F3EB] hover:text-white'
                }`}
              >
                EN
              </button>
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
