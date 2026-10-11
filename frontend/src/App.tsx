import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DigitizationPage } from './features/digitization/DigitizationPage';
import { VerificationPage } from './features/verification/VerificationPage';
import { MutationPage } from './features/mutation/MutationPage';
import { AuditLedgerPage } from './features/ledger/AuditLedgerPage';
import { DocsPage } from './features/docs/DocsPage';

export const App: React.FC = () => {
  // Default to true (open) or user can toggle/collapse anytime
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#F0F5F2] text-[#1C2E24] font-sans antialiased">
          {/* Top Government Header */}
          <Header />

          {/* Main Workspace: Collapsible Left Sidebar + Content Area */}
          <div className="flex-1 flex w-full relative">
            {/* Left Collapsible Sidebar */}
            <Sidebar
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              onToggle={() => setIsSidebarOpen((prev) => !prev)}
            />

            {/* Page Content Container */}
            <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-8 py-8 transition-all duration-300">
              <div className="max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/digitize" element={<DigitizationPage />} />
                  <Route path="/verify" element={<VerificationPage />} />
                  <Route path="/mutation" element={<MutationPage />} />
                  <Route path="/ledger" element={<AuditLedgerPage />} />
                  <Route path="/docs" element={<DocsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </main>
          </div>

          {/* Civic Tech Government Footer */}
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;
