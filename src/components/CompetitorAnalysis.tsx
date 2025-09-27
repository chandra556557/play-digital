import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { GlobeAltIcon, ChartBarIcon, LinkIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { apiService, CompetitorData } from '../services/api';

const CompetitorAnalysis: React.FC = () => {
  const [competitors, setCompetitors] = useState<CompetitorData[]>([]);
  const [selectedCompetitor, setSelectedCompetitor] = useState<CompetitorData | null>(null);
  const [domainInput, setDomainInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    loadCompetitors();
  }, []);

  const loadCompetitors = async () => {
    try {
      const competitorsList = await apiService.getCompetitorsList();
      setCompetitors(competitorsList);
      if (competitorsList.length > 0) {
        setSelectedCompetitor(competitorsList[0]);
      }
    } catch (err) {
      console.error('Failed to load competitors:', err);
    }
  };

  const handleAnalyzeCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const competitorData = await apiService.analyzeCompetitor(domainInput.trim());
      
      // Add to competitors list if not already present
      setCompetitors(prev => {
        const exists = prev.some(c => c.domain === competitorData.domain);
        if (exists) return prev;
        return [competitorData, ...prev];
      });
      
      setSelectedCompetitor(competitorData);
      setDomainInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze competitor');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getDomainRatingColor = (rating: number) => {
    if (rating >= 85) return 'text-green-600 bg-green-100';
    if (rating >= 70) return 'text-blue-600 bg-blue-100';
    if (rating >= 50) return 'text-amber-600 bg-amber-100';
    return 'text-red-600 bg-red-100';
  };

  const chartData = competitors.map(comp => ({
    domain: comp.domain.replace(/^https?:\/\//, '').split('.')[0],
    traffic: comp.organic_traffic / 1000000,
    keywords: comp.organic_keywords / 1000
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Competitor Analysis</h2>
        
        <form onSubmit={handleAnalyzeCompetitor} className="mb-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
          <div className="relative">
            <GlobeAltIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Enter competitor domain (e.g., example.com)"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading || !domainInput.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </form>

        {competitors.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            <GlobeAltIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No competitors analyzed yet. Start by entering a domain above.</p>
          </div>
        )}

        {competitors.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {competitors.map((competitor, index) => (
              <div
                key={index}
                className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedCompetitor?.domain === competitor.domain
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
                onClick={() => setSelectedCompetitor(competitor)}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <GlobeAltIcon className="w-6 h-6 text-gray-500" />
                  <h3 className="font-semibold text-gray-900">{competitor.domain}</h3>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Organic Traffic</span>
                    <span className="font-medium text-green-600">{formatNumber(competitor.organic_traffic)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Keywords</span>
                    <span className="font-medium">{formatNumber(competitor.organic_keywords)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Domain Rating</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDomainRatingColor(competitor.domain_rating)}`}>
                      {competitor.domain_rating}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {competitors.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Comparison</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="domain" />
                  <YAxis yAxisId="left" orientation="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'traffic' ? `${value}M` : `${value}K`,
                      name === 'traffic' ? 'Organic Traffic' : 'Keywords'
                    ]}
                  />
                  <Bar yAxisId="left" dataKey="traffic" fill="#3b82f6" name="traffic" />
                  <Bar yAxisId="right" dataKey="keywords" fill="#10b981" name="keywords" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {selectedCompetitor && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Domain Overview: {selectedCompetitor.domain}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <ChartBarIcon className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">Organic Traffic</span>
                </div>
                <p className="text-2xl font-bold text-green-700">{formatNumber(selectedCompetitor.organic_traffic)}</p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <TrophyIcon className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-blue-600 font-medium">Keywords</span>
                </div>
                <p className="text-2xl font-bold text-blue-700">{formatNumber(selectedCompetitor.organic_keywords)}</p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <LinkIcon className="w-5 h-5 text-purple-600" />
                  <span className="text-sm text-purple-600 font-medium">Backlinks</span>
                </div>
                <p className="text-2xl font-bold text-purple-700">{formatNumber(selectedCompetitor.backlinks)}</p>
              </div>
              
              <div className="p-4 bg-amber-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <GlobeAltIcon className="w-5 h-5 text-amber-600" />
                  <span className="text-sm text-amber-600 font-medium">Domain Rating</span>
                </div>
                <p className="text-2xl font-bold text-amber-700">{selectedCompetitor.domain_rating}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Organic Keywords</h3>
            <div className="space-y-3">
              {selectedCompetitor.top_keywords.map((keyword, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{keyword.keyword}</p>
                    <p className="text-sm text-gray-500">Position #{keyword.position}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-600">{formatNumber(keyword.traffic)}</p>
                    <p className="text-sm text-gray-500">traffic/month</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompetitorAnalysis;