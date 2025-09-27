import React from 'react';
import { Helmet } from 'react-helmet';
import SEODashboard from '../components/dashboard/SEODashboard';

const DashboardPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>SEO Dashboard - Project Bolt</title>
        <meta name="description" content="Real-time SEO metrics and performance dashboard" />
      </Helmet>
      <SEODashboard />
    </>
  );
};

export default DashboardPage;
