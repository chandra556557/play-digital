import React, { useState, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';

// Lazy load all components for code splitting
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const KeywordResearch = React.lazy(() => import('./components/KeywordResearch'));
const CompetitorAnalysis = React.lazy(() => import('./components/CompetitorAnalysis'));
const SiteAudit = React.lazy(() => import('./components/SiteAudit'));
const AdvancedSEO = React.lazy(() => import('./components/AdvancedSEO'));
const AISEO = React.lazy(() => import('./components/AISEO'));
const SocialMediaDashboard = React.lazy(() => import('./components/SocialMediaDashboard'));
const SocialListening = React.lazy(() => import('./components/SocialListening'));
const EmailMarketing = React.lazy(() => import('./components/EmailMarketing'));
const LeadGeneration = React.lazy(() => import('./components/LeadGeneration'));
const PaidAdvertising = React.lazy(() => import('./components/PaidAdvertising'));
const ContentMarketing = React.lazy(() => import('./components/ContentMarketing'));
const MarketingAutomation = React.lazy(() => import('./components/MarketingAutomation'));
const AnalyticsReporting = React.lazy(() => import('./components/AnalyticsReporting'));
const IntegrationManagement = React.lazy(() => import('./components/IntegrationManagement'));

// Loading component for Suspense fallback
const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    <span className="ml-3 text-gray-600">Loading...</span>
  </div>
);

// This component handles the layout and routing
const AppContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract the current tab from the URL path
  const currentTab = location.pathname.split('/')[1] || 'dashboard';
  
  const handleTabChange = (tab: string) => {
    navigate(`/${tab === 'dashboard' ? '' : tab}`);
  };

  return (
    <Layout currentTab={currentTab} onTabChange={handleTabChange}>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/keywords" element={<KeywordResearch />} />
          <Route path="/competitors" element={<CompetitorAnalysis />} />
          <Route path="/site-audit" element={<SiteAudit />} />
          <Route path="/advanced-seo" element={<AdvancedSEO />} />
          <Route path="/ai-seo" element={<AISEO />} />
          <Route path="/social-media" element={<SocialMediaDashboard />} />
          <Route path="/social-listening" element={<SocialListening />} />
          <Route path="/email-marketing" element={<EmailMarketing />} />
          <Route path="/lead-generation" element={<LeadGeneration />} />
          <Route path="/paid-advertising" element={<PaidAdvertising />} />
          <Route path="/content-marketing" element={<ContentMarketing />} />
          <Route path="/marketing-automation" element={<MarketingAutomation />} />
          <Route path="/analytics-reporting" element={<AnalyticsReporting />} />
          <Route path="/integration-management" element={<IntegrationManagement />} />
        </Routes>
      </Suspense>
    </Layout>
  );
};

// Main App component with Router
function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;