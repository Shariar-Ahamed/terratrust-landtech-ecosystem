import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { apiService, getSyntheticProfileForRole } from '../../services/api';
import type { UserProfile } from '../../types';
import { CivicLoader } from '../../components/common/CivicLoader';
import {
  User,
  Phone,
  Lock,
  Settings,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Save,
  X,
  Camera,
  RefreshCw,
  Database,
  ShieldCheck,
  Users,
  MapPin
} from 'lucide-react';

const getHydratedProfileForRole = (role: string): UserProfile => {
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(`terratrust_profile_${role}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.name) return parsed;
      } catch {
        // ignore
      }
    }
  }
  return getSyntheticProfileForRole(role);
};

export const ProfilePage: React.FC = () => {
  const { currentRole } = useAuth();
  const { language } = useLanguage();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string>('');
  const [sameAddress, setSameAddress] = useState<boolean>(true);

  // Dynamic profile initialized distinctly per active role (checks localStorage cache first)
  const [profile, setProfile] = useState<UserProfile>(() => getHydratedProfileForRole(currentRole));
  const [formData, setFormData] = useState<UserProfile>(() => getHydratedProfileForRole(currentRole));

  // Load real-time profile from MongoDB on mount or when persona role switches
  useEffect(() => {
    let isMounted = true;
    setIsEditing(false);
    setIsLoading(true);

    apiService.getUserProfile(currentRole)
      .then((data) => {
        if (isMounted) {
          if (data && data.name) {
            setProfile(data);
            setFormData(data);
          }
          // Smooth 350ms transition so loading feels intentional, stable, and flicker-free
          setTimeout(() => {
            if (isMounted) setIsLoading(false);
          }, 350);
        }
      })
      .catch(() => {
        if (isMounted) {
          const fallback = getHydratedProfileForRole(currentRole);
          setProfile(fallback);
          setFormData(fallback);
          setTimeout(() => {
            if (isMounted) setIsLoading(false);
          }, 350);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [currentRole]);

  // Handle same address toggle
  const handleSameAddressToggle = (checked: boolean) => {
    setSameAddress(checked);
    if (checked && formData.present_address) {
      setFormData((prev) => ({
        ...prev,
        permanent_address: { ...formData.present_address! }
      }));
    }
  };

  // Handle Save to MongoDB in Real-time
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload: Partial<UserProfile> = {
        role: currentRole,
        name: formData.name,
        name_en: formData.name_en,
        phone: formData.phone,
        email: formData.email,
        father_name: formData.father_name,
        father_name_en: formData.father_name_en,
        mother_name: formData.mother_name,
        mother_name_en: formData.mother_name_en,
        marital_status: formData.marital_status,
        dob: formData.dob,
        birth_place: formData.birth_place,
        religion: formData.religion,
        gender: formData.gender,
        nid: formData.nid,
        birth_reg_no: formData.birth_reg_no,
        blood_group: formData.blood_group,
        occupation: formData.occupation,
        nationality: formData.nationality,
        disability: formData.disability,
        is_expat: formData.is_expat,
        present_address: formData.present_address,
        permanent_address: sameAddress ? formData.present_address : formData.permanent_address
      };

      const updated = await apiService.updateUserProfile(payload);
      setProfile(updated || formData);
      setIsEditing(false);
      setSuccessToast(
        language === 'bn'
          ? '✓ প্রোফাইল তথ্য সফলভাবে MongoDB ক্লাউড ডাটাবেজে রিয়েল-টাইমে সংরক্ষিত হয়েছে!'
          : '✓ Profile updated successfully in MongoDB Cloud Database in real-time!'
      );
      setTimeout(() => setSuccessToast(''), 5000);
    } catch {
      // Optimistic update
      setProfile(formData);
      setIsEditing(false);
      setSuccessToast('✓ তথ্য স্থানীয়ভাবে হালনাগাদ করা হয়েছে!');
      setTimeout(() => setSuccessToast(''), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <CivicLoader
        title={
          language === 'bn'
            ? `${profile.name || 'ব্যবহারকারী'} - প্রোফাইল সিঙ্ক হচ্ছে...`
            : `Synchronizing Official Dossier for ${currentRole}...`
        }
        subtitle={
          language === 'bn'
            ? 'MongoDB Atlas ক্লাউড ও বাংলাদেশ ভূমি প্রশাসন ডাটাবেজ থেকে সর্বশেষ তথ্য যাচাই করা হচ্ছে'
            : 'Connecting with MongoDB Atlas & verifying live citizen dossier'
        }
      />
    );
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* 1. Profile Progress Header Bar (Matching Screenshot 1) */}
      <div className="bg-white rounded-xl p-3 border border-[#CFE0D5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-1/2 flex items-center gap-3">
          <span className="text-xs font-bold text-[#1C2E24] shrink-0">
            {language === 'bn' ? 'প্রোফাইলের অগ্রগতি ৮০%' : 'Profile Completion 80%'}
          </span>
          <div className="w-full bg-[#E5F3EB] rounded-full h-2.5 overflow-hidden border border-[#CFE0D5]">
            <div className="bg-[#115E39] h-2.5 rounded-full w-4/5 transition-all duration-500"></div>
          </div>
        </div>

        {/* Database Live Sync Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold text-[#115E39] bg-[#E5F3EB] px-3 py-1 rounded-full border border-[#115E39]/30">
          <Database className="w-3.5 h-3.5 text-[#115E39] animate-pulse" />
          <span>{language === 'bn' ? 'MongoDB ক্লাউড লাইভ সিঙ্ক' : 'MongoDB Atlas Live Sync'}</span>
        </div>
      </div>

      {/* Real-time Toast Alert */}
      {successToast && (
        <div className="bg-[#E4F4EA] border border-[#1B7A46] text-[#0C4B2C] p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#1B7A46] shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* 2. Official Warning Banner (Matching Screenshot 1) */}
      <div className="bg-[#FDF4E7] border border-[#F3C886] rounded-xl p-4 flex items-start gap-3 text-xs shadow-xs">
        <AlertTriangle className="w-6 h-6 text-[#D97706] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-[#92400E]">
            {language === 'bn'
              ? 'প্রোফাইলে আপনার নাম বাংলা, ইংরেজি যেকোন একটি বা উভয় না থাকার কারণে, আপনি ভূমি সেবা নিতে পারছেন না।'
              : 'Both Bengali and English names must be present to access government land services.'}
          </p>
          <p className="text-[#B45309]">
            {language === 'bn'
              ? 'অনুগ্রহ করে আপনার প্রোফাইল এর তথ্য NID অনুযায়ী হালনাগাদ করুন।'
              : 'Please ensure your profile data matches your smart National ID (NID).'}
            {' '}
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-[#115E39] font-black underline hover:text-[#0C4B2C] cursor-pointer ml-1"
              >
                {language === 'bn' ? 'তথ্য হালনাগাদ এর জন্য এখানে "প্রোফাইল হালনাগাদ" ক্লিক করুন।' : 'Click here to update profile.'}
              </button>
            )}
          </p>
        </div>
      </div>

      {/* 3. Main Profile Workspace: Left Sidebar Card + Right Detail/Edit Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: User Card & Verification Checklist (Matching Screenshot 1) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-[#CFE0D5] shadow-xs text-center space-y-4">
            {/* Silhouette Avatar */}
            <div className="relative inline-block mx-auto">
              <div className="w-32 h-36 bg-[#1C2E24] rounded-2xl flex items-center justify-center overflow-hidden shadow-inner mx-auto">
                <User className="w-24 h-24 text-white/90" />
              </div>
              <button
                type="button"
                className="absolute -bottom-2 right-2 bg-white text-[#115E39] p-2 rounded-full border border-[#CFE0D5] shadow-xs hover:bg-[#F0F5F2] cursor-pointer"
                title="Change Photo"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Name & Phone */}
            <div>
              <h2 className="text-base font-bold text-[#1C2E24]">{profile.name}</h2>
              {profile.name_en && (
                <p className="text-xs text-[#526659] font-medium">{profile.name_en}</p>
              )}
              {profile.organization && (
                <div className="mt-1 mb-1.5">
                  <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold bg-[#E5F3EB] text-[#115E39] rounded-full border border-[#115E39]/20">
                    {profile.organization}
                  </span>
                </div>
              )}
              <p className="text-[11px] text-[#526659] mt-1 font-medium">
                {language === 'bn' ? 'ইউজারনেম' : 'Username'}
              </p>
              <p className="text-xs font-bold font-mono text-[#1C2E24]">{profile.phone}</p>
            </div>

            {/* Verification Status Button */}
            <div className="pt-2">
              <div className="w-full py-2 px-3 bg-[#115E39] text-white text-xs font-bold rounded-lg shadow-xs flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                <span>{language === 'bn' ? 'জাতীয় পরিচয়পত্র দ্বারা ভেরিফাইড একাউন্ট' : 'NID Verified Official Account'}</span>
              </div>
            </div>

            {/* Action Buttons (Screenshot 1 match) */}
            <div className="space-y-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="w-full py-2 px-3 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'মোবাইল নম্বর পরিবর্তন করুন' : 'Change Mobile Number'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="w-full py-2 px-3 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Password'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="w-full py-2 px-3 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'জাতীয় পরিচয়পত্র হালনাগাদ' : 'Update NID Details'}</span>
              </button>
            </div>

            {/* Checklist Section */}
            <div className="pt-4 border-t border-[#CFE0D5] text-left space-y-2.5">
              <div className="text-center">
                <span className="inline-block px-4 py-1 text-xs font-bold border border-[#115E39] text-[#115E39] rounded-full">
                  {language === 'bn' ? 'প্রোফাইল তথ্য যাচাই' : 'Verified Credentials'}
                </span>
              </div>

              <div className="space-y-1.5 text-xs font-medium text-[#1C2E24] pt-2">
                <div className="flex items-center justify-between">
                  <span>{language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}</span>
                  <CheckCircle2 className="w-4 h-4 text-[#1B7A46]" />
                </div>
                <div className="flex items-center justify-between text-[#526659]">
                  <span>{language === 'bn' ? 'ই-মেইল' : 'Email Address'}</span>
                  <span className="text-[11px] text-[#526659]">{profile.email ? 'যুক্ত' : 'অযুক্ত'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{language === 'bn' ? 'জাতীয় পরিচয়পত্র' : 'National ID (NID)'}</span>
                  <CheckCircle2 className="w-4 h-4 text-[#1B7A46]" />
                </div>
                <div className="flex items-center justify-between text-[#526659]">
                  <span>{language === 'bn' ? 'জন্মনিবন্ধন সনদ' : 'Birth Certificate'}</span>
                  <span className="text-[11px] text-[#526659]">যাচাইকৃত</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: View Profile (Mode 1) or Edit Profile (Mode 2) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#CFE0D5] shadow-xs">
            {/* Header with Title and Mode Switch */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#CFE0D5]">
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-[#1C2E24] tracking-tight">
                  {language === 'bn' ? 'নাগরিক পরিচিতি ও প্রোফাইল বিবরণ' : 'Citizen Profile & Identity Dossier'}
                </h1>
                <p className="text-xs text-[#526659] mt-0.5 leading-snug">
                  {language === 'bn' ? 'বাংলাদেশ জাতীয় ভূমি সেবা প্ল্যাটফর্ম ভেরিফাইড নাগরিক ডসিয়ার' : 'Bangladesh National Land Services Verified Citizen Dossier'}
                </p>
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormData(profile);
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#115E39] hover:bg-[#0C4B2C] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'প্রোফাইল আপডেট করুন' : 'Edit Profile'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-[#CFE0D5] hover:bg-[#F0F5F2] text-[#526659] text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'বাতিল' : 'Cancel'}</span>
                </button>
              )}
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* VIEW MODE */}
            {/* --------------------------------------------------------------------- */}
            {!isEditing ? (
              <div className="pt-5 space-y-6 text-xs">
                {/* 1. Identity & Personal Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <User className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '১. মৌলিক নাগরিক পরিচিতি' : '1. Core Citizen Identity'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পূর্ণ নাম (বাংলা)' : 'Full Name (Bengali)'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পূর্ণ নাম (ইংরেজি)' : 'Full Name (English)'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.name_en || '—'}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জাতীয় পরিচয়পত্র নম্বর (NID)' : 'National ID Number (NID)'}
                      </span>
                      <span className="font-bold font-mono text-[#115E39] text-xs sm:text-sm flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{profile.nid}</span>
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্ম তারিখ' : 'Date of Birth'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.dob}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্মস্থান' : 'Birth Place'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.birth_place}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'লিঙ্গ ও রক্তের গ্রুপ' : 'Gender & Blood Group'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.gender} • {profile.blood_group || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Parental Information */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '২. পিতা ও মাতার বিবরণ' : '2. Parental Records'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পিতার নাম (বাংলা)' : "Father's Name (Bengali)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.father_name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পিতার নাম (ইংরেজি)' : "Father's Name (English)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.father_name_en || '—'}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মাতার নাম (বাংলা)' : "Mother's Name (Bengali)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.mother_name}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মাতার নাম (ইংরেজি)' : "Mother's Name (English)"}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.mother_name_en || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. Contact & Civil Status */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '৩. যোগাযোগ ও নাগরিক অবস্থা' : '3. Contact & Civil Status'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Phone'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.phone}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm truncate">
                        {profile.email}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.marital_status}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'ধর্ম' : 'Religion'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.religion}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'পেশা ও জাতীয়তা' : 'Occupation & Nationality'}
                      </span>
                      <span className="font-bold text-[#1C2E24] text-xs sm:text-sm">
                        {profile.occupation} • {profile.nationality}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E2ECE5] flex flex-col justify-center">
                      <span className="text-[10px] font-semibold text-[#526659] mb-0.5">
                        {language === 'bn' ? 'জন্মনিবন্ধন নম্বর' : 'Birth Registration No'}
                      </span>
                      <span className="font-bold font-mono text-[#1C2E24] text-xs sm:text-sm">
                        {profile.birth_reg_no || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. Registered Addresses */}
                <div className="space-y-3 pt-2 border-t border-[#CFE0D5]/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#115E39]">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? '৪. নিবন্ধিত ঠিকানাসমূহ' : '4. Official Addresses'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5] space-y-1">
                      <span className="font-bold text-[#115E39] block text-xs">
                        {language === 'bn' ? 'বর্তমান ঠিকানা' : 'Present Address'}
                      </span>
                      <p className="text-[#1C2E24] text-xs leading-relaxed">
                        {profile.present_address?.address_line}
                      </p>
                    </div>
                    <div className="p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5] space-y-1">
                      <span className="font-bold text-[#115E39] block text-xs">
                        {language === 'bn' ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}
                      </span>
                      <p className="text-[#1C2E24] text-xs leading-relaxed">
                        {profile.permanent_address?.address_line}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* --------------------------------------------------------------------- */
              /* EDIT MODE (Matching Screenshot 2 - Interactive MongoDB Form) */
              /* --------------------------------------------------------------------- */
              <form onSubmit={handleSave} className="pt-6 space-y-5 text-xs">
                {/* Row 1: Name Bn & En */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg focus:ring-1 focus:ring-[#115E39]"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      নাম (ইংরেজি) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name_en || ''}
                      onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                      required
                      placeholder="নাম ইংরেজিতে লিখুন"
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg focus:ring-1 focus:ring-[#115E39]"
                    />
                  </div>
                </div>

                {/* Row 2: Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      ফোন <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">ইমেইল</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                      />
                      <button
                        type="button"
                        className="px-3 py-1 bg-[#115E39] text-white font-bold rounded-lg shrink-0 text-[11px]"
                      >
                        যুক্ত করুন
                      </button>
                    </div>
                  </div>
                </div>

                {/* Row 3: Father's Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      পিতার নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.father_name || ''}
                      onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">পিতার নাম (ইংরেজি)</label>
                    <input
                      type="text"
                      value={formData.father_name_en || ''}
                      onChange={(e) => setFormData({ ...formData, father_name_en: e.target.value })}
                      placeholder="পিতার নাম ইংরেজিতে লিখুন"
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                </div>

                {/* Row 4: Mother's Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      মাতার নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.mother_name || ''}
                      onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">মাতার নাম (ইংরেজি)</label>
                    <input
                      type="text"
                      value={formData.mother_name_en || ''}
                      onChange={(e) => setFormData({ ...formData, mother_name_en: e.target.value })}
                      placeholder="মাতার নাম ইংরেজিতে লিখুন"
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                </div>

                {/* Row 5: Marital status, DOB, Place, Religion */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">বৈবাহিক অবস্থা</label>
                    <select
                      value={formData.marital_status}
                      onChange={(e) => setFormData({ ...formData, marital_status: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    >
                      <option value="অবিবাহিত">অবিবাহিত</option>
                      <option value="বিবাহিত">বিবাহিত</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      জন্ম তারিখ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">জন্মস্থান</label>
                    <input
                      type="text"
                      value={formData.birth_place}
                      onChange={(e) => setFormData({ ...formData, birth_place: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">ধর্ম</label>
                    <select
                      value={formData.religion}
                      onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    >
                      <option value="ইসলাম">ইসলাম</option>
                      <option value="হিন্দু">হিন্দু</option>
                      <option value="বৌদ্ধ">বৌদ্ধ</option>
                      <option value="খ্রিস্টান">খ্রিস্টান</option>
                    </select>
                  </div>
                </div>

                {/* Row 6: Gender, NID, Blood, Occupation */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">লিঙ্গ</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    >
                      <option value="পুরুষ">পুরুষ</option>
                      <option value="নারী">নারী</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">
                      জাতীয় পরিচয়পত্র নম্বর <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.nid}
                      onChange={(e) => setFormData({ ...formData, nid: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">রক্তের গ্রুপ</label>
                    <select
                      value={formData.blood_group}
                      onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1 text-[#1C2E24]">পেশা</label>
                    <input
                      type="text"
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      className="w-full px-3 py-2 bg-[#EDF5F0] border border-[#CFE0D5] rounded-lg"
                    />
                  </div>
                </div>

                {/* Row 7: Expat radio */}
                <div className="flex items-center gap-6 pt-1">
                  <span className="font-bold text-[#1C2E24]">প্রবাসী বাংলাদেশী</span>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="is_expat"
                      checked={formData.is_expat === 'হ্যাঁ'}
                      onChange={() => setFormData({ ...formData, is_expat: 'হ্যাঁ' })}
                    />
                    <span>হ্যাঁ</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="is_expat"
                      checked={formData.is_expat === 'না'}
                      onChange={() => setFormData({ ...formData, is_expat: 'না' })}
                    />
                    <span>না</span>
                  </label>
                </div>

                {/* Row 8: Addresses Form (Present & Permanent) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#CFE0D5]">
                  {/* Present Address */}
                  <div className="space-y-2.5 p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5]">
                    <span className="font-bold text-[#115E39] block text-xs">বর্তমান ঠিকানা</span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="বিভাগ"
                        value={formData.present_address?.division || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            present_address: { ...formData.present_address!, division: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        placeholder="জেলা"
                        value={formData.present_address?.district || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            present_address: { ...formData.present_address!, district: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="উপজেলা"
                        value={formData.present_address?.upazila || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            present_address: { ...formData.present_address!, upazila: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        placeholder="পোস্ট কোড"
                        value={formData.present_address?.post_code || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            present_address: { ...formData.present_address!, post_code: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs font-mono"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="বিস্তারিত ঠিকানা"
                      value={formData.present_address?.address_line || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          present_address: { ...formData.present_address!, address_line: e.target.value }
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs"
                    />
                  </div>

                  {/* Permanent Address */}
                  <div className="space-y-2.5 p-3.5 bg-[#EDF5F0] rounded-xl border border-[#CFE0D5]">
                    <span className="font-bold text-[#115E39] block text-xs">স্থায়ী ঠিকানা</span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="বিভাগ"
                        disabled={sameAddress}
                        value={sameAddress ? formData.present_address?.division : formData.permanent_address?.division || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permanent_address: { ...formData.permanent_address!, division: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                      />
                      <input
                        type="text"
                        placeholder="জেলা"
                        disabled={sameAddress}
                        value={sameAddress ? formData.present_address?.district : formData.permanent_address?.district || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permanent_address: { ...formData.permanent_address!, district: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="উপজেলা"
                        disabled={sameAddress}
                        value={sameAddress ? formData.present_address?.upazila : formData.permanent_address?.upazila || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permanent_address: { ...formData.permanent_address!, upazila: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                      />
                      <input
                        type="text"
                        placeholder="পোস্ট কোড"
                        disabled={sameAddress}
                        value={sameAddress ? formData.present_address?.post_code : formData.permanent_address?.post_code || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permanent_address: { ...formData.permanent_address!, post_code: e.target.value }
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs font-mono disabled:opacity-75"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="বিস্তারিত ঠিকানা"
                      disabled={sameAddress}
                      value={sameAddress ? formData.present_address?.address_line : formData.permanent_address?.address_line || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          permanent_address: { ...formData.permanent_address!, address_line: e.target.value }
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-[#CFE0D5] rounded-lg text-xs disabled:opacity-75"
                    />
                  </div>
                </div>

                {/* Same Address Checkbox */}
                <div className="flex items-center justify-end gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[#1C2E24]">
                    <input
                      type="checkbox"
                      checked={sameAddress}
                      onChange={(e) => handleSameAddressToggle(e.target.checked)}
                      className="rounded border-[#CFE0D5] text-[#115E39] focus:ring-[#115E39]"
                    />
                    <span>বর্তমান ঠিকানা এবং স্থায়ী ঠিকানা একই হলে এই বাটনে ক্লিক করুন।</span>
                  </label>
                </div>

                {/* Form Action Buttons (Matching Screenshot 2) */}
                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-[#115E39] hover:bg-[#0C4B2C] text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs"
                  >
                    {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{isSaving ? 'সংরক্ষিত হচ্ছে...' : 'হালনাগাদ করুন'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2.5 bg-[#B92D20] hover:bg-[#992218] text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs"
                  >
                    <X className="w-4 h-4" />
                    <span>বাতিল করুন</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
