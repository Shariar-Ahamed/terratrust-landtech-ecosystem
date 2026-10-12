import React from 'react';
import { Landmark, ShieldCheck, Database } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface CivicLoaderProps {
  title?: string;
  subtitle?: string;
  fullHeight?: boolean;
}

export const CivicLoader: React.FC<CivicLoaderProps> = ({
  title,
  subtitle,
  fullHeight = true
}) => {
  const { language } = useLanguage();

  const defaultTitle =
    title ||
    (language === 'bn'
      ? 'ভূমি সেবা ডাটাবেজ সিঙ্ক হচ্ছে...'
      : 'Synchronizing Official Land Database...');

  const defaultSubtitle =
    subtitle ||
    (language === 'bn'
      ? 'MongoDB ক্লাউড ও ক্রিপ্টোগ্রাফিক রেকর্ড যাচাই করা হচ্ছে'
      : 'Verifying with MongoDB Atlas & Cryptographic Ledger');

  return (
    <div
      className={`w-full flex flex-col items-center justify-center p-6 sm:p-12 transition-all duration-300 ${
        fullHeight ? 'min-h-[460px] sm:min-h-[520px]' : 'py-12'
      }`}
      role="status"
      aria-label="Loading content"
    >
      <div className="relative flex flex-col items-center max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl p-8 border border-[#CFE0D5] shadow-lg text-center overflow-hidden">
        {/* Subtle Top Gold Accent Bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#115E39] via-[#D4AF37] to-[#115E39]" />

        {/* Ambient Glow in Background */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#E5F3EB] rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#F3E5AB]/40 rounded-full blur-2xl pointer-events-none" />

        {/* Dual Concentric Animated Seal */}
        <div className="relative mb-6">
          {/* Outer Rotating Gold Ring */}
          <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#D4AF37] animate-[spin_8s_linear_infinite] absolute inset-0" />
          
          {/* Middle Pulsing Mint Aura */}
          <div className="w-24 h-24 rounded-full bg-[#E5F3EB] animate-pulse flex items-center justify-center p-2">
            {/* Inner Emerald Badge */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0B4D2C] to-[#115E39] shadow-md flex items-center justify-center border border-[#D4AF37]/50 relative">
              <Landmark className="w-8 h-8 text-white transition-transform duration-300" />
              {/* Little Floating Shield Pip */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B4D2C] flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Brand & Loading Titles */}
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E5F3EB] border border-[#115E39]/20 text-[11px] font-bold text-[#115E39]">
            <Database className="w-3 h-3 text-[#115E39] animate-pulse" />
            <span>TerraTrust LandTech • Live Cloud</span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#1C2E24] tracking-tight">
            {defaultTitle}
          </h3>

          <p className="text-xs text-[#526659] leading-relaxed max-w-xs mx-auto">
            {defaultSubtitle}
          </p>
        </div>

        {/* Animated Government Progress Bar Strip */}
        <div className="w-full mt-6 space-y-1 z-10">
          <div className="w-full bg-[#E5F3EB] h-2 rounded-full overflow-hidden border border-[#CFE0D5]">
            <div className="h-full bg-gradient-to-r from-[#115E39] via-[#D4AF37] to-[#115E39] rounded-full w-2/3 animate-indeterminate" />
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#526659] font-medium pt-1 px-0.5">
            <span>{language === 'bn' ? 'ডাটা ফেচিং...' : 'Fetching dossier...'}</span>
            <span className="font-mono font-bold text-[#115E39]">256-bit Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
};
