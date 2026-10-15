import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserRole } from '../../types';

export interface UserPersona {
  role: UserRole;
  name: string;
  nameEn: string;
  title: string;
  titleEn: string;
  email: string;
  nid: string;
}

export const PRESET_PERSONAS: Record<UserRole, UserPersona> = {
  CITIZEN: {
    role: 'CITIZEN',
    name: 'মোছাঃ ফারহানা ইসলাম',
    nameEn: 'Farhana Islam',
    title: 'সাধারণ নাগরিক / জমির মালিক',
    titleEn: 'Citizen / Land Owner',
    email: 'citizen@terratrust.gov.bd',
    nid: 'SYNTH-NID-1985010203'
  },
  LAND_OFFICER: {
    role: 'LAND_OFFICER',
    name: 'মোঃ কামরুল হাসান',
    nameEn: 'Md. Kamrul Hasan',
    title: 'ইউনিয়ন ভূমি সহকারী কর্মকর্তা (তহশিলদার)',
    titleEn: 'Union Land Assistant Officer (Tahsildar)',
    email: 'officer@terratrust.gov.bd',
    nid: 'SYNTH-NID-1978051214'
  },
  APPROVING_OFFICER: {
    role: 'APPROVING_OFFICER',
    name: 'সালমা বেগম',
    nameEn: 'Salma Begum',
    title: 'সহকারী কমিশনার (ভূমি) / এসি ল্যান্ড',
    titleEn: 'Assistant Commissioner (Land) / AC Land',
    email: 'acland@terratrust.gov.bd',
    nid: 'SYNTH-NID-1982030999'
  },
  AUDITOR: {
    role: 'AUDITOR',
    name: 'তানভীর আহমেদ',
    nameEn: 'Tanvir Ahmed',
    title: 'কমপ্লায়েন্স ও নিরাপত্তা অডিটর',
    titleEn: 'Compliance & Security Auditor',
    email: 'auditor@terratrust.gov.bd',
    nid: 'SYNTH-NID-1989112233'
  },
  SYSTEM_ADMIN: {
    role: 'SYSTEM_ADMIN',
    name: 'সিস্টেম অ্যাডমিনিস্ট্রেটর',
    nameEn: 'System Administrator',
    title: 'ভূমি রেকর্ড ও জরিপ অধিদপ্তর',
    titleEn: 'Land Record & Survey Directorate',
    email: 'admin@terratrust.gov.bd',
    nid: 'SYNTH-NID-1990001122'
  },
  // Legacy aliases fallback
  TAHSILDAR: {
    role: 'LAND_OFFICER',
    name: 'মোঃ কামরুল হাসান',
    nameEn: 'Md. Kamrul Hasan',
    title: 'তহশিলদার',
    titleEn: 'Tahsildar',
    email: 'officer@terratrust.gov.bd',
    nid: 'SYNTH-NID-1978051214'
  },
  AC_LAND: {
    role: 'APPROVING_OFFICER',
    name: 'সালমা বেগম',
    nameEn: 'Salma Begum',
    title: 'এসি ল্যান্ড',
    titleEn: 'AC Land',
    email: 'acland@terratrust.gov.bd',
    nid: 'SYNTH-NID-1982030999'
  },
  ADMIN: {
    role: 'SYSTEM_ADMIN',
    name: 'সিস্টেম অ্যাডমিনিস্ট্রেটর',
    nameEn: 'System Administrator',
    title: 'ভূমি মন্ত্রণালয়',
    titleEn: 'Ministry of Land',
    email: 'admin@terratrust.gov.bd',
    nid: 'SYNTH-NID-1990001122'
  }
};

interface AuthContextType {
  currentPersona: UserPersona;
  currentRole: UserRole;
  token: string | null;
  switchRole: (role: UserRole) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = isLocal
  ? 'http://127.0.0.1:8000/api/v1'
  : (import.meta.env.VITE_API_URL || 'https://terratrust-backend-xg63.onrender.com/api/v1');

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('terratrust_role') as UserRole;
    return saved && PRESET_PERSONAS[saved] ? saved : 'CITIZEN';
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('terratrust_token');
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const currentPersona = PRESET_PERSONAS[currentRole] || PRESET_PERSONAS.CITIZEN;

  const switchRole = async (targetRole: UserRole) => {
    setIsLoading(true);
    // 1. Immediately switch role state & storage so UI and headers update synchronously
    setCurrentRole(targetRole);
    localStorage.setItem('terratrust_role', targetRole);
    localStorage.removeItem('terratrust_token');
    setToken(null);

    try {
      // 2. Fetch authenticated JWT token for the target role persona
      const res = await fetch(`${API_BASE}/auth/demo-switch/${targetRole}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(3000)
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.access_token);
        localStorage.setItem('terratrust_token', data.access_token);
      }
    } catch {
      // Offline fallback: role is already active locally
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('terratrust_role', currentRole);
  }, [currentRole]);

  return (
    <AuthContext.Provider
      value={{
        currentPersona,
        currentRole,
        token,
        switchRole,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
