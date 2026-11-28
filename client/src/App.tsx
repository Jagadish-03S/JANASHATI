import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingAIWidget } from './components/FloatingAIWidget';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { CitizenDashboard } from './pages/dashboard/CitizenDashboard';
import { ServicesFinderPage } from './pages/services/ServicesFinderPage';
import { SchemeFinderPage } from './pages/schemes/SchemeFinderPage';
import { ComplaintsPage } from './pages/complaints/ComplaintsPage';
import { ComplaintDetailPage } from './pages/complaints/ComplaintDetailPage';
import { CommunityHelpPage } from './pages/community/CommunityHelpPage';
import { AIChatbotPage } from './pages/chatbot/AIChatbotPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { TermsPage } from './pages/legal/TermsPage';
import { CommunityGuidelinesPage } from './pages/legal/CommunityGuidelinesPage';

export const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            {/* Accessible Skip Link for Screen Readers and Keyboard Navigation */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-janasathi-navy focus:text-white focus:rounded-xl focus:shadow-modal focus:font-bold focus:outline-none focus:ring-2 focus:ring-janasathi-orange"
            >
              Skip to main content
            </a>

            <Navbar />
            <main id="main-content" className="flex-1 pb-16 lg:pb-0" tabIndex={-1}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/services" element={<ServicesFinderPage />} />
                <Route path="/schemes" element={<SchemeFinderPage />} />
                <Route path="/complaints" element={<ComplaintsPage />} />
                <Route path="/complaints/:trackingId" element={<ComplaintDetailPage />} />
                <Route path="/community" element={<CommunityHelpPage />} />
                <Route path="/ai-chat" element={<AIChatbotPage />} />

                {/* Legal & Policy Pages */}
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/guidelines" element={<CommunityGuidelinesPage />} />

                {/* Protected Citizen Dashboard */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <CitizenDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Admin Console */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all 404 Route */}
                <Route
                  path="*"
                  element={
                    <div className="min-h-[70vh] flex items-center justify-center text-center p-4">
                      <div className="space-y-3">
                        <h2 className="text-3xl font-extrabold text-janasathi-navy">404 - Page Not Found</h2>
                        <p className="text-slate-500 text-sm">The civic page you are looking for does not exist.</p>
                        <a
                          href="/"
                          className="inline-block px-5 py-2.5 bg-janasathi-navy hover:bg-janasathi-navy-light text-white text-xs font-bold rounded-xl shadow transition-colors"
                        >
                          Return Home
                        </a>
                      </div>
                    </div>
                  }
                />
              </Routes>
            </main>
            <FloatingAIWidget />
            <MobileBottomNav />
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </AccessibilityProvider>
  );
};

export default App;
