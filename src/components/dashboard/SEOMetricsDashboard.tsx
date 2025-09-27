import React, { useEffect, useState } from 'react';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  ClockIcon, 
  ArrowDownIcon, 
  ArrowUpIcon 
} from '@heroicons/react/24/outline';

interface SEOMetric {
  name: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

const SEOMetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SEOMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call to fetch real-time metrics
    const fetchMetrics = async () => {
      try {
        // TODO: Replace with actual API call
        const mockMetrics: SEOMetric[] = [
          {
            name: 'Organic Traffic',
            value: '24.5K',
            change: 12.3,
            icon: <ChartBarIcon className="h-6 w-6 text-blue-500" />,
            trend: 'up'
          },
          {
            name: 'Avg. Position',
            value: '8.2',
            change: -2.1,
            icon: <ArrowTrendingUpIcon className="h-6 w-6 text-green-500" />,
            trend: 'down'
          },
          {
            name: 'Backlinks',
            value: '1,245',
            change: 8.7,
            icon: <LinkIcon className="h-6 w-6 text-purple-500" />,
            trend: 'up'
          },
          {
            name: 'Page Load Time',
            value: '2.4s',
            change: -0.8,
            icon: <ClockIcon className="h-6 w-6 text-yellow-500" />,
            trend: 'down'
          }
        ];
        
        setMetrics(mockMetrics);
      } catch (error) {
        console.error('Error fetching metrics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
    // Set up polling every 5 minutes
    const interval = setInterval(fetchMetrics, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return <div className="p-6">Loading metrics...</div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">SEO Performance Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{metric.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                <div className={`mt-2 flex items-center ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {metric.trend === 'up' ? (
                    <ArrowUpIcon className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDownIcon className="h-4 w-4 mr-1" />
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

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Over Time</h3>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <p className="text-gray-500">Performance chart will be displayed here</p>
        </div>
      </div>
    </div>
  );
};

export default SEOMetricsDashboard;
