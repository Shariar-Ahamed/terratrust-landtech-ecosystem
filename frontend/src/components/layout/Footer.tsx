import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ShieldCheck, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const { language } = useLanguage();

  return (
    <footer className="bg-[#0B4D2C] text-white border-t-2 border-[#D4AF37] mt-8 sm:mt-12 no-print shadow-inner w-full">
      {/* Upper Main Footer Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Column 1: পরিকল্পনা ও বাস্তবায়ন */}
          <div className="space-y-2 sm:space-y-3">
            <h4 className="text-xs sm:text-sm font-black text-[#F3E5AB] tracking-wide border-b border-[#1A633D] pb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
              {language === 'bn' ? 'পরিকল্পনা ও বাস্তবায়নে' : 'Planning & Implementation'}
            </h4>
            <p className="text-[11px] sm:text-xs text-[#E5F3EB] leading-relaxed">
              {language === 'bn'
                ? 'ভূমি রেকর্ড ও জরিপ অনুবিভাগ, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার।'
                : 'Land Records & Surveys Division, Government of the People’s Republic of Bangladesh.'}
            </p>
            <p className="text-[11px] text-[#A8D4BC] leading-relaxed">
              {language === 'bn'
                ? 'কাগজবিহীন, নির্ভুল ও ডিজিটাল নাগরিক সেবা নিশ্চিতকরণে ক্রিপ্টোগ্রাফিক যাচাই ফ্রেমওয়ার্ক।'
                : 'Cryptographic framework for paperless, transparent and automated citizen services.'}
            </p>
          </div>

          {/* Column 2: প্রয়োজনীয় সেবা লিংক (All 4 complete links) */}
          <div className="space-y-2 sm:space-y-3">
            <h4 className="text-xs sm:text-sm font-black text-[#F3E5AB] tracking-wide border-b border-[#1A633D] pb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
              {language === 'bn' ? 'প্রয়োজনীয় সেবা লিংক' : 'Quick Civic Services'}
            </h4>
            <ul className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs text-[#E5F3EB]">
              <li>
                <Link to="/mutation" className="hover:text-[#F3E5AB] hover:underline flex items-center gap-1.5 transition-colors">
                  <span className="text-[#D4AF37]">›</span>
                  <span>{language === 'bn' ? 'স্মার্ট ই-নামজারি ট্র্যাকিং ও আবেদন' : 'Smart e-Mutation Tracking & Applications'}</span>
                </Link>
              </li>
              <li>
                <Link to="/digitize" className="hover:text-[#F3E5AB] hover:underline flex items-center gap-1.5 transition-colors">
                  <span className="text-[#D4AF37]">›</span>
                  <span>{language === 'bn' ? 'খতিয়ান ও পর্চা ডিজিটাইজেশন (OCR)' : 'Khatian & Porcha Digitization (OCR)'}</span>
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-[#F3E5AB] hover:underline flex items-center gap-1.5 transition-colors">
                  <span className="text-[#D4AF37]">›</span>
                  <span>{language === 'bn' ? 'দলিল ও রেকর্ড ক্রিপ্টোগ্রাফিক যাচাই' : 'Deed & Record Hash Verification'}</span>
                </Link>
              </li>
              <li>
                <Link to="/docs" className="hover:text-[#F3E5AB] hover:underline flex items-center gap-1.5 transition-colors">
                  <span className="text-[#D4AF37]">›</span>
                  <span>{language === 'bn' ? 'ব্যবহারবিধি ও নাগরিক সেবা নির্দেশিকা' : 'Citizen Charter & Guidelines'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: জরুরি যোগাযোগ ও হেল্পলাইন */}
          <div className="space-y-2.5 sm:space-y-3">
            <h4 className="text-xs sm:text-sm font-black text-[#F3E5AB] tracking-wide border-b border-[#1A633D] pb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
              {language === 'bn' ? 'জরুরি যোগাযোগ ও হেল্পলাইন' : 'Emergency Contact & Helpline'}
            </h4>
            <div className="bg-[#07361E] p-3 sm:p-3.5 rounded-xl border border-[#17663D] space-y-1.5">
              <div className="flex items-center gap-2 text-[#F3E5AB] font-bold text-xs">
                <PhoneCall className="w-4 h-4 text-[#F3E5AB] shrink-0" />
                <span>{language === 'bn' ? 'ভূমি সেবা কলসেন্টার: 16122' : 'Land Helpline: 16122'}</span>
              </div>
              <p className="text-[11px] text-[#A3D9B8] leading-tight">
                {language === 'bn'
                  ? 'যেকোনো ভূমি সেবা সংক্রান্ত জিজ্ঞাসা ও সহায়তায় 24 ঘণ্টা কল করুন (টোল ফ্রি)।'
                  : 'Call 24/7 toll-free for land queries and administrative support.'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#C4E8D1] pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
              <span>{language === 'bn' ? '100% সিন্থেটিক ডেটা নিরাপত্তা ও গোপনীয়তা' : '100% Synthetic Data & Zero PII Policy'}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Lower Copyright & Authority Strip */}
      <div className="bg-[#07361E] py-3 px-4 sm:px-6 lg:px-8 border-t border-[#13683C] text-[11px] text-[#A3D9B8]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-2 text-center sm:text-left">
          <div>
            <span>
              {language === 'bn'
                ? '© 2026 গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • সর্বস্বত্ব সংরক্ষিত'
                : '© 2026 Government of the People’s Republic of Bangladesh • All Rights Reserved'}
            </span>
          </div>
          <div className="text-[10px] text-[#78A88E]">
            {language === 'bn'
              ? 'জাতীয় ডিজিটাল ভূমি ব্যবস্থাপনা ও অটোমেশন ফ্রেমওয়ার্ক'
              : 'National Digital Land Administration Framework'}
          </div>
        </div>
      </div>
    </footer>
  );
};

