import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './features/auth/AuthContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DigitizationPage } from './features/digitization/DigitizationPage';
import { VerificationPage } from './features/verification/VerificationPage';
import { MutationPage } from './features/mutation/MutationPage';
import { AuditLedgerPage } from './features/ledger/AuditLedgerPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { DocsPage } from './features/docs/DocsPage';

const AppContent: React.FC = () => {
  // Responsive sidebar: open on desktop (>=1024px), closed on tablet/mobile (<1024px)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  const location = useLocation();

  // Automatically close sidebar on mobile when route changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F5F2] text-[#1C2E24] font-sans antialiased overflow-x-hidden">
      {/* Top Government Header with mobile drawer toggle */}
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Main Workspace: Collapsible Left Sidebar + Content Area */}
      <div className="flex-1 flex w-full relative">
        {/* Left Collapsible Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onToggle={() => setIsSidebarOpen((prev) => !prev)}
        />

        {/* Page Content Container */}
        <main className="flex-1 w-full min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-8 transition-all duration-300">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/digitize" element={<DigitizationPage />} />
              <Route path="/verify" element={<VerificationPage />} />
              <Route path="/mutation" element={<MutationPage />} />
              <Route path="/ledger" element={<AuditLedgerPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Civic Tech Government Footer */}
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
