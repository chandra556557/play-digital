import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { 
  ExclamationTriangleIcon, 
  ExclamationCircleIcon, 
  InformationCircleIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import { apiService, SiteAuditData } from '../services/api';

const SiteAudit: React.FC = () => {
  const [siteUrl, setSiteUrl] = useState('');
  const [auditData, setAuditData] = useState<SiteAuditData | null>(null);
  const [auditHistory, setAuditHistory] = useState<SiteAuditData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    loadAuditHistory();
  }, []);

  const loadAuditHistory = async () => {
    try {
      const history = await apiService.getAuditHistory();
      setAuditHistory(history);
      if (history.length > 0) {
        setAuditData(history[0]);
      }
    } catch (err) {
      console.error('Failed to load audit history:', err);
    }
  };

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteUrl.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const auditResult = await apiService.auditSite(siteUrl.trim());
      setAuditData(auditResult);
      setAuditHistory(prev => [auditResult, ...prev]);
      setSiteUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to audit site');
    } finally {
      setLoading(false);
    }
  };

  const getIssueIcon = (type: 'error' | 'warning' | 'notice') => {
    switch (type) {
      case 'error':
        return <ExclamationCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-amber-500" />;
      case 'notice':
        return <InformationCircleIcon className="w-5 h-5 text-blue-500" />;
      default:
        return null;
    }
  };

  const getIssueColor = (type: 'error' | 'warning' | 'notice') => {
    switch (type) {
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-amber-200 bg-amber-50';
      case 'notice':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const pieData = auditData ? [
    { name: 'Errors', value: auditData.errors, color: '#dc2626' },
    { name: 'Warnings', value: auditData.warnings, color: '#d97706' },
    { name: 'Notices', value: auditData.notices, color: '#2563eb' },
  ] : [];

  const categories = auditData ? ['all', ...Array.from(new Set(auditData.issues.map(issue => issue.category)))] : ['all'];

  const filteredIssues = selectedCategory === 'all' 
    ? (auditData?.issues || [])
    : (auditData?.issues.filter(issue => issue.category === selectedCategory) || []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Site Audit</h2>
        
        <form onSubmit={handleAudit} className="mb-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="url"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="Enter website URL to audit..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading || !siteUrl.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Auditing...' : 'Start Audit'}
            </button>
          </div>
        </form>

        {!auditData && !loading && (
          <div className="text-center py-8 text-gray-500">
            <MagnifyingGlassIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No site audits performed yet. Enter a URL above to start auditing.</p>
          </div>
        )}

        {auditData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-50 rounded-lg p-6">
            <div className="flex items-center space-x-3">
              <CheckCircleIcon className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 font-medium">Health Score</p>
                <p className={`text-2xl font-bold ${getHealthScoreColor(auditData.health_score)}`}>
                  {auditData.health_score}/100
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center space-x-3">
              <MagnifyingGlassIcon className="w-8 h-8 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600 font-medium">Pages Crawled</p>
                <p className="text-2xl font-bold text-gray-900">{auditData.crawled_pages.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-red-50 rounded-lg p-6">
            <div className="flex items-center space-x-3">
              <ExclamationCircleIcon className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-red-600 font-medium">Errors</p>
                <p className="text-2xl font-bold text-red-700">{auditData.errors}</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-lg p-6">
            <div className="flex items-center space-x-3">
              <ExclamationTriangleIcon className="w-8 h-8 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600 font-medium">Warnings</p>
                <p className="text-2xl font-bold text-amber-700">{auditData.warnings}</p>
              </div>
            </div>
          </div>
          </div>
        )}

        {auditData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues Found</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${
                      selectedCategory === category
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {category === 'all' ? 'All Issues' : category}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredIssues.map((issue, index) => (
                <div key={index} className={`border rounded-lg p-4 ${getIssueColor(issue.type)}`}>
                  <div className="flex items-start space-x-3">
                    {getIssueIcon(issue.type)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900">{issue.title}</h4>
                        {issue.count && (
                          <span className="bg-white px-2 py-1 rounded-full text-sm font-medium text-gray-700">
                            {issue.count} instances
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                      {issue.url && (
                        <p className="text-xs text-gray-500 mt-2 font-mono">{issue.url}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues Breakdown</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-6 space-y-3">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteAudit;