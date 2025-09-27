import React, { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  FaceSmileIcon,
  FaceFrownIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  AdjustmentsHorizontalIcon,
  ArrowTrendingUpIcon,
  HashtagIcon
} from '@heroicons/react/24/outline';

interface ListeningResult {
  id: string;
  keyword: string;
  platform: string;
  content: string;
  author: string;
  sentiment: string;
  confidence: number;
  engagement: number;
  created_at: string;
}

interface MonitoringKeyword {
  keyword: string;
  platforms: string[];
}

const SocialListening: React.FC = () => {
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['twitter', 'facebook', 'instagram']);
  const [results, setResults] = useState<ListeningResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    keyword: '',
    platform: '',
    sentiment: '',
    days: 7
  });

  const platforms = [
    { id: 'twitter', name: 'Twitter', color: 'bg-blue-500' },
    { id: 'facebook', name: 'Facebook', color: 'bg-blue-600' },
    { id: 'instagram', name: 'Instagram', color: 'bg-pink-500' },
    { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-700' },
    { id: 'youtube', name: 'YouTube', color: 'bg-red-500' }
  ];

  const sentiments = [
    { id: 'positive', name: 'Positive', color: 'text-green-600', icon: FaceSmileIcon },
    { id: 'neutral', name: 'Neutral', color: 'text-gray-600', icon: ExclamationTriangleIcon },
    { id: 'negative', name: 'Negative', color: 'text-red-600', icon: FaceFrownIcon }
  ];

  useEffect(() => {
    fetchListeningResults();
  }, [filters]);

  const fetchListeningResults = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.keyword) params.append('keyword', filters.keyword);
      if (filters.platform) params.append('platform', filters.platform);
      if (filters.sentiment) params.append('sentiment', filters.sentiment);
      params.append('days', filters.days.toString());

      const response = await fetch(`/api/social/listening/results?${params}`);
      const data = await response.json();
      setResults(data.results || []);
    } catch (error) {
      console.error('Error fetching listening results:', error);
    } finally {
      setLoading(false);
    }
  };

  const startMonitoring = async () => {
    if (keywords.length === 0) return;

    try {
      setLoading(true);
      const response = await fetch('/api/social/listening/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords,
          platforms: selectedPlatforms
        })
      });

      if (response.ok) {
        await fetchListeningResults();
      }
    } catch (error) {
      console.error('Error starting monitoring:', error);
    } finally {
      setLoading(false);
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword));
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const getSentimentIcon = (sentiment: string) => {
    const sentimentData = sentiments.find(s => s.id === sentiment);
    if (!sentimentData) return ExclamationTriangleIcon;
    return sentimentData.icon;
  };

  const getSentimentColor = (sentiment: string) => {
    const sentimentData = sentiments.find(s => s.id === sentiment);
    return sentimentData?.color || 'text-gray-600';
  };

  const getPlatformColor = (platform: string) => {
    const platformData = platforms.find(p => p.id === platform);
    return platformData?.color || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Social Listening</h1>
          <p className="text-gray-600">Monitor keywords and analyze sentiment across social platforms</p>
        </div>
      </div>

      {/* Monitoring Setup */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Setup Monitoring</h3>
        
        {/* Keywords Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Keywords to Monitor</label>
          <div className="flex space-x-2 mb-3">
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
              placeholder="Enter keyword..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={addKeyword}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          
          {/* Keywords List */}
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword) => (
              <span
                key={keyword}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                <HashtagIcon className="w-4 h-4 mr-1" />
                {keyword}
                <button
                  onClick={() => removeKeyword(keyword)}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Platform Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Platforms</label>
          <div className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => togglePlatform(platform.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedPlatforms.includes(platform.id)
                    ? `${platform.color} text-white`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {platform.name}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startMonitoring}
          disabled={keywords.length === 0 || loading}
          className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <EyeIcon className="w-4 h-4" />
          <span>{loading ? 'Starting...' : 'Start Monitoring'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Keyword</label>
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder="Filter by keyword..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
            <select
              value={filters.platform}
              onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Platforms</option>
              {platforms.map((platform) => (
                <option key={platform.id} value={platform.id}>
                  {platform.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sentiment</label>
            <select
              value={filters.sentiment}
              onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Sentiments</option>
              {sentiments.map((sentiment) => (
                <option key={sentiment.id} value={sentiment.id}>
                  {sentiment.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
            <select
              value={filters.days}
              onChange={(e) => setFilters({ ...filters, days: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={1}>Last 24 hours</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Listening Results</h3>
          <span className="text-sm text-gray-600">{results.length} results found</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-8">
            <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No results found. Try adjusting your filters or start monitoring new keywords.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result) => {
              const SentimentIcon = getSentimentIcon(result.sentiment);
              return (
                <div key={result.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPlatformColor(result.platform)} text-white`}>
                        {result.platform}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        #{result.keyword}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`flex items-center space-x-1 ${getSentimentColor(result.sentiment)}`}>
                        <SentimentIcon className="w-4 h-4" />
                        <span className="text-xs font-medium">{result.sentiment}</span>
                        <span className="text-xs">({Math.round(result.confidence * 100)}%)</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(result.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-900 mb-2">{result.content}</p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>by @{result.author}</span>
                    <div className="flex items-center space-x-1">
                      <ArrowTrendingUpIcon className="w-4 h-4" />
                      <span>{result.engagement} engagement</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialListening;