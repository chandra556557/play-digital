import React, { useState, useEffect } from 'react';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  ClockIcon, 
  LinkIcon,
  EnvelopeIcon,
  BellAlertIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';

interface SEOMetric {
  name: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

interface Alert {
  id: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  resolved: boolean;
}

const SEODashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SEOMetric[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setIsLoading(true);
        
        // Fetch metrics from API
        const metricsData = await apiService.getSEOMetrics();
        
        // Transform API response to match our UI model
        const formattedMetrics: SEOMetric[] = [
          {
            name: 'Organic Traffic',
            value: metricsData.organicTraffic.toLocaleString(),
            change: 12.3, // This would come from trend data in a real app
            icon: <ArrowTrendingUpIcon className="h-6 w-6 text-green-500" />,
            trend: 'up'
          },
          {
            name: 'Keyword Rankings',
            value: metricsData.keywordRankings.toLocaleString(),
            change: 5.2, // This would come from trend data in a real app
            icon: <ChartBarIcon className="h-6 w-6 text-blue-500" />,
            trend: 'up'
          },
          {
            name: 'Backlinks',
            value: metricsData.backlinks.toLocaleString(),
            change: -2.1, // This would come from trend data in a real app
            icon: <LinkIcon className="h-6 w-6 text-purple-500" />,
            trend: 'down'
          },
          {
            name: 'Page Speed',
            value: `${metricsData.pageSpeedScore}s`,
            change: -0.8, // This would come from trend data in a real app
            icon: <ClockIcon className="h-6 w-6 text-yellow-500" />,
            trend: 'down'
          }
        ];
        
        setMetrics(formattedMetrics);
        
        // Fetch recent alerts
        const alerts = await apiService.getSEOAlerts();
        setAlerts(alerts);
        
      } catch (error) {
        console.error('Error fetching metrics:', error);
        // Fallback to mock data if API fails
        setMetrics([
          {
            name: 'Organic Traffic',
            value: '24.5K',
            change: 12.3,
            icon: <ArrowTrendingUpIcon className="h-6 w-6 text-green-500" />,
            trend: 'up'
          },
          {
            name: 'Keyword Rankings',
            value: '156',
            change: 5.2,
            icon: <ChartBarIcon className="h-6 w-6 text-blue-500" />,
            trend: 'up'
          },
          {
            name: 'Backlinks',
            value: '1.2K',
            change: -2.1,
            icon: <LinkIcon className="h-6 w-6 text-purple-500" />,
            trend: 'down'
          },
          {
            name: 'Page Speed',
            value: '2.4s',
            change: -0.8,
            icon: <ClockIcon className="h-6 w-6 text-yellow-500" />,
            trend: 'down'
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
    // Set up polling every 5 minutes
    const interval = setInterval(fetchMetrics, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const handleGenerateReport = async () => {
    try {
      setIsLoading(true);
      const result = await apiService.generateSEOReport(reportPeriod, 'your-email@example.com');
      if (result.success) {
        alert(`Report generated and sent to your email!`);
      } else {
        alert(`Failed to generate report: ${result.message}`);
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-800 text-white';
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">SEO Performance Dashboard</h2>
        <div className="flex space-x-4">
          <select 
            className="border rounded-md px-3 py-2 text-sm"
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value as 'weekly' | 'monthly')}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center"
          >
            <EnvelopeIcon className="h-4 w-4 mr-2" />
            {isLoading ? 'Generating...' : 'Email Report'}
          </button>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{metric.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                <div className={`mt-2 flex items-center ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {metric.trend === 'up' ? (
                    <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowTrendingUpIcon className="h-4 w-4 mr-1 transform rotate-180" />
                  )}
                  <span className="text-sm font-medium">
                    {Math.abs(metric.change)}% {metric.trend === 'up' ? 'increase' : 'decrease'}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-gray-50">
                {metric.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Alerts</h3>
          <button
            onClick={() => {
              // In a real app, this would open a modal to configure alerts
              alert('Alert configuration would appear here');
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Configure Alerts
          </button>
        </div>
        
        {alerts.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {alerts.map((alert) => (
              <li key={alert.id} className="py-3">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 p-1 rounded-full ${getSeverityColor(alert.severity)}`}>
                    <BellAlertIcon className="h-4 w-4" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-500">No recent alerts</p>
          </div>
        )}
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Organic Traffic</h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">Traffic chart will be displayed here</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Keyword Rankings</h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">Ranking chart will be displayed here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SEODashboard;
