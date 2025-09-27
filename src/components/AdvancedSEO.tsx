import React, { useState } from 'react';
import { 
  DocumentTextIcon, 
  LinkIcon, 
  CogIcon, 
  ChartBarIcon,
  LightBulbIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';

interface ContentOptimizationData {
  url: string;
  target_keyword: string;
  content_score: number;
  keyword_analysis: {
    keyword_count: number;
    keyword_density: number;
    title_has_keyword: boolean;
    h1_has_keyword: boolean;
    keyword_variations: string[];
    optimal_density: boolean;
  };
  suggestions: Array<{
    type: string;
    category: string;
    suggestion: string;
    priority: string;
  }>;
  content_metrics: {
    word_count: number;
    title_length: number;
    meta_length: number;
    h1_count: number;
    h2_count: number;
    h3_count: number;
  };
}

interface BacklinkData {
  domain: string;
  total_backlinks: number;
  referring_domains: number;
  dofollow_links: number;
  nofollow_links: number;
  domain_authority: number;
  backlink_health: string;
  top_referring_domains: Array<{
    domain: string;
    backlinks: number;
    da: number;
  }>;
}

interface TechnicalSEOData {
  url: string;
  technical_score: number;
  page_speed: {
    speed_score: number;
    script_count: number;
    stylesheet_count: number;
  };
  mobile_friendliness: {
    mobile_score: number;
    has_viewport: boolean;
  };
  structured_data: {
    has_json_ld: boolean;
    has_microdata: boolean;
    structured_data_count: number;
  };
  security: {
    security_score: number;
    has_https: boolean;
    has_hsts: boolean;
  };
  accessibility: {
    alt_text_coverage: number;
    total_images: number;
    images_with_alt: number;
  };
  recommendations: Array<{
    category: string;
    suggestion: string;
    priority: string;
  }>;
}

interface CompetitiveData {
  domain: string;
  market_position: string;
  competitive_advantage: string;
  content_gaps: string[];
  opportunities: string[];
}

interface ContentBriefData {
  keyword: string;
  recommended_word_count: number;
  content_structure: string[];
  keyword_placement: string[];
  content_ideas: string[];
}

const AdvancedSEO: React.FC = () => {
  const [activeTab, setActiveTab] = useState('content');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Content Optimization State
  const [contentUrl, setContentUrl] = useState('');
  const [contentKeyword, setContentKeyword] = useState('');
  const [contentData, setContentData] = useState<ContentOptimizationData | null>(null);

  // Backlink Analysis State
  const [backlinkDomain, setBacklinkDomain] = useState('');
  const [backlinkData, setBacklinkData] = useState<BacklinkData | null>(null);

  // Technical SEO State
  const [technicalUrl, setTechnicalUrl] = useState('');
  const [technicalData, setTechnicalData] = useState<TechnicalSEOData | null>(null);

  // Competitive Intelligence State
  const [competitiveDomain, setCompetitiveDomain] = useState('');
  const [competitiveData, setCompetitiveData] = useState<CompetitiveData | null>(null);

  // Content Brief State
  const [briefKeyword, setBriefKeyword] = useState('');
  const [competitorUrls, setCompetitorUrls] = useState('');
  const [contentBriefData, setContentBriefData] = useState<ContentBriefData | null>(null);

  // Keyword Magic State
  const [seedKeyword, setSeedKeyword] = useState('');
  const [keywordMagicData, setKeywordMagicData] = useState<any>(null);

  // Gap Analysis State
  const [gapDomain, setGapDomain] = useState('');
  const [competitorDomains, setCompetitorDomains] = useState('');
  const [gapAnalysisData, setGapAnalysisData] = useState<any>(null);

  // Advanced Backlinks State
  const [advancedBacklinkDomain, setAdvancedBacklinkDomain] = useState('');
  const [advancedBacklinkData, setAdvancedBacklinkData] = useState<any>(null);

  // Topic Research State
  const [niche, setNiche] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [topicResearchData, setTopicResearchData] = useState<any>(null);

  // Advanced On-Page State
  const [advancedOnpageUrl, setAdvancedOnpageUrl] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');
  const [advancedOnpageData, setAdvancedOnpageData] = useState<any>(null);

  const handleContentOptimization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentUrl.trim() || !contentKeyword.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.analyzeContentOptimization(contentUrl.trim(), contentKeyword.trim());
      setContentData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze content');
    } finally {
      setLoading(false);
    }
  };

  const handleBacklinkAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backlinkDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.analyzeBacklinks(backlinkDomain.trim());
      setBacklinkData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze backlinks');
    } finally {
      setLoading(false);
    }
  };

  const handleTechnicalAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!technicalUrl.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.analyzeTechnicalSEO(technicalUrl.trim());
      setTechnicalData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze technical SEO');
    } finally {
      setLoading(false);
    }
  };

  const handleCompetitiveAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitiveDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.analyzeCompetitiveIntelligence(competitiveDomain.trim());
      setCompetitiveData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze competitive intelligence');
    } finally {
      setLoading(false);
    }
  };

  const handleContentBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!briefKeyword.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const urls = competitorUrls.split('\n').filter(url => url.trim());
      const data = await apiService.generateContentBrief(briefKeyword.trim(), urls);
      setContentBriefData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate content brief');
    } finally {
      setLoading(false);
    }
  };

  // NEW ADVANCED FEATURE HANDLERS

  const handleKeywordMagic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedKeyword.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.keywordMagicDiscovery(seedKeyword.trim());
      setKeywordMagicData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to perform keyword magic discovery');
    } finally {
      setLoading(false);
    }
  };

  const handleGapAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gapDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const domains = competitorDomains.split('\n').filter(domain => domain.trim());
      const data = await apiService.analyzeKeywordGaps(gapDomain.trim(), domains);
      setGapAnalysisData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze keyword gaps');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancedBacklinks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advancedBacklinkDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.advancedBacklinkAnalysis(advancedBacklinkDomain.trim());
      setAdvancedBacklinkData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze advanced backlinks');
    } finally {
      setLoading(false);
    }
  };

  const handleTopicResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.researchContentTopics(niche.trim(), targetAudience.trim());
      setTopicResearchData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to research content topics');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancedOnpage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advancedOnpageUrl.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const keywords = targetKeywords.split(',').map(k => k.trim()).filter(k => k);
      const data = await apiService.advancedOnpageChecker(advancedOnpageUrl.trim(), keywords);
      setAdvancedOnpageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to perform advanced on-page analysis');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const tabs = [
    { id: 'content', name: 'Content Optimization', icon: DocumentTextIcon },
    { id: 'backlinks', name: 'Backlink Analysis', icon: LinkIcon },
    { id: 'technical', name: 'Technical SEO', icon: CogIcon },
    { id: 'competitive', name: 'Competitive Intelligence', icon: ChartBarIcon },
    { id: 'brief', name: 'Content Brief', icon: LightBulbIcon },
    { id: 'keyword-magic', name: 'Keyword Magic', icon: SparklesIcon },
    { id: 'gap-analysis', name: 'Gap Analysis', icon: ChartBarIcon },
    { id: 'advanced-backlinks', name: 'Advanced Backlinks', icon: LinkIcon },
    { id: 'topic-research', name: 'Topic Research', icon: LightBulbIcon },
    { id: 'advanced-onpage', name: 'Advanced On-Page', icon: CogIcon },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Advanced SEO Tools</h1>
            <p className="mt-2 text-lg text-gray-600">Comprehensive SEO analysis and optimization tools</p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Last Updated</p>
              <p className="text-sm text-gray-500">{new Date().toLocaleDateString()}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <SparklesIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center space-x-3">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-4 border-b-2 font-medium text-sm rounded-t-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5 inline mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

        {/* Content Optimization Tab */}
        {activeTab === 'content' && (
          <div>
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Content Optimization Analysis</h3>
              <p className="text-gray-600 mb-6">Analyze your content for SEO optimization and get actionable recommendations.</p>
              
              <form onSubmit={handleContentOptimization}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
                    <input
                      type="url"
                      value={contentUrl}
                      onChange={(e) => setContentUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Keyword</label>
                    <input
                      type="text"
                      value={contentKeyword}
                      onChange={(e) => setContentKeyword(e.target.value)}
                      placeholder="Enter your target keyword"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !contentUrl.trim() || !contentKeyword.trim()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing...</span>
                    </div>
                  ) : (
                    'Analyze Content'
                  )}
                </button>
              </form>
            </div>

            {contentData && (
              <div className="space-y-8">
                {/* Score Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-blue-900">Content Score</h3>
                      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <DocumentTextIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className={`text-4xl font-bold ${getScoreColor(contentData.content_score)}`}>
                      {contentData.content_score}
                    </p>
                    <p className="text-blue-700 font-medium">out of 100</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-green-900">Word Count</h3>
                      <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                        <DocumentTextIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-green-700">
                      {contentData?.content_metrics?.word_count?.toLocaleString() || '0'}
                    </p>
                    <p className="text-green-700 font-medium">words</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-purple-900">Keyword Density</h3>
                      <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                        <DocumentTextIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-purple-700">
                      {contentData.keyword_analysis.keyword_density}%
                    </p>
                    <p className="text-purple-700 font-medium">optimal range: 1-2.5%</p>
                  </div>
                </div>

                {/* Suggestions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <ExclamationTriangleIcon className="w-6 h-6 text-amber-500 mr-3" />
                    Optimization Suggestions
                  </h3>
                  <div className="space-y-4">
                    {contentData.suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                        <div className={`w-3 h-3 rounded-full mt-2 ${
                          suggestion.priority === 'high' ? 'bg-red-500' :
                          suggestion.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 mb-1">{suggestion.suggestion}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="bg-white px-2 py-1 rounded-md border">{suggestion.category}</span>
                            <span className={`px-2 py-1 rounded-md text-white ${
                              suggestion.priority === 'high' ? 'bg-red-500' :
                              suggestion.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                            }`}>
                              {suggestion.priority}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Backlink Analysis Tab */}
        {activeTab === 'backlinks' && (
          <div>
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Backlink Profile Analysis</h3>
              <p className="text-gray-600 mb-6">Analyze your domain's backlink profile and authority metrics.</p>
              
              <form onSubmit={handleBacklinkAnalysis}>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
                    <input
                      type="text"
                      value={backlinkDomain}
                      onChange={(e) => setBacklinkDomain(e.target.value)}
                      placeholder="example.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={loading || !backlinkDomain.trim()}
                      className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                    >
                      {loading ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Analyzing...</span>
                        </div>
                      ) : (
                        'Analyze Backlinks'
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {backlinkData && (
              <div className="space-y-8">
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-blue-900">Total Backlinks</h3>
                      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <LinkIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-blue-700">
                      {backlinkData?.total_backlinks?.toLocaleString() || '0'}
                    </p>
                    <p className="text-blue-700 font-medium">backlinks</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-green-900">Referring Domains</h3>
                      <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                        <ChartBarIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-green-700">
                      {backlinkData?.referring_domains?.toLocaleString() || '0'}
                    </p>
                    <p className="text-green-700 font-medium">domains</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-purple-900">Domain Authority</h3>
                      <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                        <ChartBarIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-purple-700">
                      {backlinkData.domain_authority}
                    </p>
                    <p className="text-purple-700 font-medium">out of 100</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-amber-900">Backlink Health</h3>
                      <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
                        <CheckCircleIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <p className={`text-3xl font-bold ${getHealthColor(backlinkData.backlink_health)}`}>
                      {backlinkData.backlink_health}
                    </p>
                    <p className="text-amber-700 font-medium capitalize">profile health</p>
                  </div>
                </div>

                {/* Referring Domains */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <LinkIcon className="w-6 h-6 text-blue-500 mr-3" />
                    Top Referring Domains
                  </h3>
                  <div className="space-y-4">
                    {(backlinkData?.top_referring_domains || []).map((domain, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{domain.domain}</p>
                            <p className="text-sm text-gray-600">Domain Authority: {domain.da}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600">{domain.backlinks}</p>
                          <p className="text-sm text-gray-600">backlinks</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Technical SEO Tab */}
        {activeTab === 'technical' && (
          <div>
            <form onSubmit={handleTechnicalAnalysis} className="mb-6">
              <div className="flex space-x-4">
                <input
                  type="url"
                  value={technicalUrl}
                  onChange={(e) => setTechnicalUrl(e.target.value)}
                  placeholder="Enter website URL..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading || !technicalUrl.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Analyzing...' : 'Analyze Technical SEO'}
                </button>
              </div>
            </form>

            {technicalData && (
              <div className="space-y-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900">Technical SEO Score</h3>
                  <p className={`text-3xl font-bold ${getScoreColor(technicalData.technical_score)}`}>
                    {technicalData.technical_score}/100
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900">Page Speed</h4>
                    <p className={`text-xl font-bold ${getScoreColor(technicalData.page_speed.speed_score)}`}>
                      {technicalData.page_speed.speed_score}/100
                    </p>
                    <p className="text-sm text-gray-600">
                      {technicalData.page_speed.script_count} scripts, {technicalData.page_speed.stylesheet_count} stylesheets
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900">Mobile Friendliness</h4>
                    <p className={`text-xl font-bold ${getScoreColor(technicalData.mobile_friendliness.mobile_score)}`}>
                      {technicalData.mobile_friendliness.mobile_score}/100
                    </p>
                    <p className="text-sm text-gray-600">
                      {technicalData.mobile_friendliness.has_viewport ? 'Has viewport' : 'Missing viewport'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900">Security</h4>
                    <p className={`text-xl font-bold ${getScoreColor(technicalData.security.security_score)}`}>
                      {technicalData.security.security_score}/100
                    </p>
                    <p className="text-sm text-gray-600">
                      {technicalData.security.has_https ? 'HTTPS' : 'HTTP'} • {technicalData.security.has_hsts ? 'HSTS' : 'No HSTS'}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Technical Recommendations</h3>
                  <div className="space-y-2">
                    {technicalData.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <InformationCircleIcon className="w-5 h-5 text-blue-500 mt-0.5" />
                        <div>
                          <p className="font-medium text-gray-900">{rec.suggestion}</p>
                          <p className="text-sm text-gray-600">{rec.category} • {rec.priority}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Competitive Intelligence Tab */}
        {activeTab === 'competitive' && (
          <div>
            <form onSubmit={handleCompetitiveAnalysis} className="mb-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  value={competitiveDomain}
                  onChange={(e) => setCompetitiveDomain(e.target.value)}
                  placeholder="Enter competitor domain..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading || !competitiveDomain.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Analyzing...' : 'Analyze Competition'}
                </button>
              </div>
            </form>

            {competitiveData && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900">Market Position</h3>
                    <p className="text-2xl font-bold text-blue-700 capitalize">
                      {competitiveData.market_position}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900">Competitive Advantage</h3>
                    <p className="text-2xl font-bold text-green-700 capitalize">
                      {competitiveData.competitive_advantage.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-lg p-4">
                    <h3 className="font-semibold text-red-900 mb-3">Content Gaps</h3>
                    <ul className="space-y-2">
                      {competitiveData.content_gaps?.map((gap, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <ExclamationTriangleIcon className="w-4 h-4 text-red-500 mt-0.5" />
                          <span className="text-red-800">{gap}</span>
                        </li>
                      )) || <li className="text-gray-500">No content gaps identified</li>}
                    </ul>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900 mb-3">Opportunities</h3>
                    <ul className="space-y-2">
                      {competitiveData.opportunities?.map((opportunity, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <CheckCircleIcon className="w-4 h-4 text-green-500 mt-0.5" />
                          <span className="text-green-800">{opportunity}</span>
                        </li>
                      )) || <li className="text-gray-500">No opportunities identified</li>}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Content Brief Tab */}
        {activeTab === 'brief' && (
          <div>
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Content Brief Generation</h3>
              <p className="text-gray-600 mb-6">Generate comprehensive content briefs based on keyword analysis and competitor research.</p>
              
              <form onSubmit={handleContentBrief}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Keyword</label>
                    <input
                      type="text"
                      value={briefKeyword}
                      onChange={(e) => setBriefKeyword(e.target.value)}
                      placeholder="Enter your target keyword"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Competitor URLs (Optional)</label>
                    <textarea
                      value={competitorUrls}
                      onChange={(e) => setCompetitorUrls(e.target.value)}
                      placeholder="Enter competitor URLs (one per line)"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !briefKeyword.trim()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating...</span>
                    </div>
                  ) : (
                    'Generate Content Brief'
                  )}
                </button>
              </form>
            </div>

            {contentBriefData && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-xl font-semibold text-blue-900 mb-2">Content Brief for "{contentBriefData.keyword}"</h3>
                  <p className="text-2xl font-bold text-blue-700">
                    Recommended Word Count: {contentBriefData?.recommended_word_count?.toLocaleString() || '0'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <DocumentTextIcon className="w-5 h-5 mr-2 text-blue-600" />
                      Content Structure
                    </h4>
                    <ol className="space-y-3 list-decimal list-inside">
                      {contentBriefData.content_structure?.map((item, index) => (
                        <li key={index} className="text-gray-700 bg-gray-50 p-3 rounded-lg">{item}</li>
                      )) || <li className="text-gray-500">No content structure available</li>}
                    </ol>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <SparklesIcon className="w-5 h-5 mr-2 text-purple-600" />
                      Keyword Placement
                    </h4>
                    <ul className="space-y-3 list-disc list-inside">
                      {contentBriefData.keyword_placement?.map((item, index) => (
                        <li key={index} className="text-gray-700 bg-gray-50 p-3 rounded-lg">{item}</li>
                      )) || <li className="text-gray-500">No keyword placement suggestions available</li>}
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <h4 className="font-semibold text-green-900 mb-4 flex items-center">
                    <LightBulbIcon className="w-5 h-5 mr-2 text-green-600" />
                    Content Ideas
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contentBriefData.content_ideas?.map((idea, index) => (
                      <div key={index} className="flex items-start space-x-3 bg-white p-4 rounded-lg shadow-sm">
                        <LightBulbIcon className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-green-800">{idea}</span>
                      </div>
                    )) || <div className="text-gray-500">No content ideas available</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Keyword Magic Tab */}
        {activeTab === 'keyword-magic' && (
          <div>
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Keyword Magic Tool</h3>
              <p className="text-gray-600 mb-6">Discover extensive keyword opportunities with advanced keyword research tools.</p>
              
              <form onSubmit={handleKeywordMagic}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Seed Keyword</label>
                    <input
                      type="text"
                      value={seedKeyword}
                      onChange={(e) => setSeedKeyword(e.target.value)}
                      placeholder="Enter your seed keyword"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200">
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200">
                      <option value="us">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="ca">Canada</option>
                      <option value="au">Australia</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !seedKeyword.trim()}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Discovering Keywords...</span>
                    </div>
                  ) : (
                    'Discover Keywords'
                  )}
                </button>
              </form>
            </div>

            {keywordMagicData && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                  <h3 className="text-xl font-semibold text-purple-900 mb-2">Keyword Discovery Results</h3>
                  <p className="text-purple-700">Found {keywordMagicData.total_keywords || 0} keyword opportunities</p>
                </div>

                {keywordMagicData.keyword_clusters && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <SparklesIcon className="w-5 h-5 mr-2 text-purple-600" />
                      Keyword Clusters
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {keywordMagicData.keyword_clusters.map((cluster: any, index: number) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4">
                          <h5 className="font-medium text-gray-900 mb-3">{cluster.name}</h5>
                          <div className="space-y-2">
                            {cluster.keywords.map((keyword: any, kIndex: number) => (
                              <div key={kIndex} className="flex justify-between items-center bg-white p-2 rounded">
                                <span className="text-sm text-gray-700">{keyword.term}</span>
                                <div className="flex space-x-2 text-xs">
                                  <span className="text-blue-600">{keyword.volume}</span>
                                  <span className="text-green-600">{keyword.difficulty}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {keywordMagicData.long_tail_keywords && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <LightBulbIcon className="w-5 h-5 mr-2 text-green-600" />
                      Long-tail Keywords
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {keywordMagicData.long_tail_keywords.map((keyword: any, index: number) => (
                        <div key={index} className="bg-green-50 p-3 rounded-lg">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-green-900">{keyword.term}</span>
                            <span className="text-sm text-green-700">{keyword.difficulty}%</span>
                          </div>
                          <div className="flex justify-between text-sm text-green-700">
                            <span>Volume: {keyword.volume}</span>
                            <span>CPC: ${keyword.cpc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Gap Analysis Tab */}
        {activeTab === 'gap-analysis' && (
          <div>
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Keyword Gap Analysis</h3>
              <p className="text-gray-600 mb-6">Identify keyword opportunities that your competitors rank for but you don't.</p>
              
              <form onSubmit={handleGapAnalysis}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Domain</label>
                    <input
                      type="text"
                      value={gapDomain}
                      onChange={(e) => setGapDomain(e.target.value)}
                      placeholder="Enter your domain"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Competitor Domains</label>
                    <textarea
                      value={competitorDomains}
                      onChange={(e) => setCompetitorDomains(e.target.value)}
                      placeholder="Enter competitor domains (one per line)"
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !gapDomain.trim()}
                  className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing Gaps...</span>
                    </div>
                  ) : (
                    'Analyze Keyword Gaps'
                  )}
                </button>
              </form>
            </div>

            {gapAnalysisData && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <h3 className="text-xl font-semibold text-green-900 mb-2">Gap Analysis Results</h3>
                  <p className="text-green-700">Found {gapAnalysisData.total_gaps || 0} keyword gaps</p>
                </div>

                {gapAnalysisData.keyword_gaps && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <ChartBarIcon className="w-5 h-5 mr-2 text-green-600" />
                      Identified Keyword Gaps
                    </h4>
                    <div className="space-y-4">
                      {gapAnalysisData.keyword_gaps.map((gap: any, index: number) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex justify-between items-center mb-3">
                            <h5 className="font-medium text-gray-900">{gap.keyword}</h5>
                            <div className="flex space-x-4 text-sm">
                              <span className="text-blue-600">Volume: {gap.search_volume}</span>
                              <span className="text-green-600">Difficulty: {gap.difficulty}%</span>
                              <span className="text-purple-600">CPC: ${gap.cpc}</span>
                            </div>
                          </div>
                          <div className="bg-white p-3 rounded">
                            <p className="text-sm text-gray-600 mb-2">Competitors ranking for this keyword:</p>
                            <div className="flex flex-wrap gap-2">
                              {gap.competitors.map((competitor: string, cIndex: number) => (
                                <span key={cIndex} className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                                  {competitor}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {gapAnalysisData.opportunity_score && (
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-4 flex items-center">
                      <LightBulbIcon className="w-5 h-5 mr-2 text-blue-600" />
                      Opportunity Score
                    </h4>
                    <p className="text-3xl font-bold text-blue-700 mb-2">{gapAnalysisData.opportunity_score}/100</p>
                    <p className="text-blue-600">{gapAnalysisData.opportunity_description}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Advanced Backlinks Tab */}
        {activeTab === 'advanced-backlinks' && (
          <div>
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Advanced Backlink Analysis</h3>
              <p className="text-gray-600 mb-6">Comprehensive backlink analysis with referring domains and anchor text insights.</p>
              
              <form onSubmit={handleAdvancedBacklinks}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
                  <input
                    type="text"
                    value={advancedBacklinkDomain}
                    onChange={(e) => setAdvancedBacklinkDomain(e.target.value)}
                    placeholder="Enter domain to analyze"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !advancedBacklinkDomain.trim()}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing Backlinks...</span>
                    </div>
                  ) : (
                    'Analyze Backlinks'
                  )}
                </button>
              </form>
            </div>

            {advancedBacklinkData && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-6 border border-indigo-200">
                    <h3 className="font-semibold text-indigo-900 mb-2">Total Backlinks</h3>
                    <p className="text-3xl font-bold text-indigo-700">{advancedBacklinkData.total_backlinks?.toLocaleString()}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <h3 className="font-semibold text-purple-900 mb-2">Referring Domains</h3>
                    <p className="text-3xl font-bold text-purple-700">{advancedBacklinkData.referring_domains?.toLocaleString()}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                    <h3 className="font-semibold text-green-900 mb-2">Domain Authority</h3>
                    <p className="text-3xl font-bold text-green-700">{advancedBacklinkData.domain_authority}/100</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Backlink Health</h3>
                    <p className={`text-2xl font-bold ${getHealthColor(advancedBacklinkData.backlink_health)}`}>
                      {advancedBacklinkData.backlink_health}
                    </p>
                  </div>
                </div>

                {advancedBacklinkData.referring_domains_list && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <LinkIcon className="w-5 h-5 mr-2 text-indigo-600" />
                      Top Referring Domains
                    </h4>
                    <div className="space-y-3">
                      {advancedBacklinkData.referring_domains_list.map((domain: any, index: number) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{domain.domain}</p>
                            <p className="text-sm text-gray-600">{domain.backlinks} backlinks</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">DA: {domain.domain_authority}</p>
                            <p className="text-sm text-gray-600">{domain.anchor_text_count} anchor texts</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {advancedBacklinkData.anchor_text_analysis && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <DocumentTextIcon className="w-5 h-5 mr-2 text-purple-600" />
                      Anchor Text Analysis
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {advancedBacklinkData.anchor_text_analysis.map((anchor: any, index: number) => (
                        <div key={index} className="bg-gray-50 p-3 rounded-lg">
                          <p className="font-medium text-gray-900 mb-1">"{anchor.text}"</p>
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>{anchor.count} occurrences</span>
                            <span>{anchor.percentage}% of total</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Topic Research Tab */}
        {activeTab === 'topic-research' && (
          <div>
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Content Topic Research</h3>
              <p className="text-gray-600 mb-6">Generate content ideas based on trending topics and user queries.</p>
              
              <form onSubmit={handleTopicResearch}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Niche/Topic</label>
                    <input
                      type="text"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      placeholder="Enter your niche or topic"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      placeholder="Enter target audience (optional)"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !niche.trim()}
                  className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-8 py-3 rounded-xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Researching Topics...</span>
                    </div>
                  ) : (
                    'Research Topics'
                  )}
                </button>
              </form>
            </div>

            {topicResearchData && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200">
                  <h3 className="text-xl font-semibold text-yellow-900 mb-2">Topic Research Results</h3>
                  <p className="text-yellow-700">Generated {topicResearchData.total_topics || 0} content ideas</p>
                </div>

                {topicResearchData.trending_topics && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <ChartBarIcon className="w-5 h-5 mr-2 text-yellow-600" />
                      Trending Topics
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {topicResearchData.trending_topics.map((topic: any, index: number) => (
                        <div key={index} className="bg-yellow-50 p-4 rounded-lg">
                          <h5 className="font-medium text-yellow-900 mb-2">{topic.title}</h5>
                          <p className="text-sm text-yellow-800 mb-3">{topic.description}</p>
                          <div className="flex justify-between text-sm">
                            <span className="text-yellow-700">Search Volume: {topic.search_volume}</span>
                            <span className="text-yellow-700">Trend: {topic.trend_direction}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {topicResearchData.content_ideas && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <LightBulbIcon className="w-5 h-5 mr-2 text-orange-600" />
                      Content Ideas
                    </h4>
                    <div className="space-y-4">
                      {topicResearchData.content_ideas.map((idea: any, index: number) => (
                        <div key={index} className="bg-orange-50 p-4 rounded-lg">
                          <h5 className="font-medium text-orange-900 mb-2">{idea.title}</h5>
                          <p className="text-sm text-orange-800 mb-3">{idea.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {idea.keywords.map((keyword: string, kIndex: number) => (
                              <span key={kIndex} className="bg-orange-200 text-orange-800 text-xs px-2 py-1 rounded">
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {topicResearchData.seasonal_trends && (
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
                    <h4 className="font-semibold text-orange-900 mb-4 flex items-center">
                      <ChartBarIcon className="w-5 h-5 mr-2 text-orange-600" />
                      Seasonal Trends
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {topicResearchData.seasonal_trends.map((trend: any, index: number) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow-sm">
                          <h5 className="font-medium text-gray-900 mb-2">{trend.season}</h5>
                          <p className="text-sm text-gray-600">{trend.description}</p>
                          <p className="text-sm font-medium text-orange-600 mt-2">Peak: {trend.peak_month}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Advanced On-Page Tab */}
        {activeTab === 'advanced-onpage' && (
          <div>
            <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Advanced On-Page SEO Checker</h3>
              <p className="text-gray-600 mb-6">Comprehensive on-page optimization analysis with detailed recommendations.</p>
              
              <form onSubmit={handleAdvancedOnpage}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Page URL</label>
                    <input
                      type="url"
                      value={advancedOnpageUrl}
                      onChange={(e) => setAdvancedOnpageUrl(e.target.value)}
                      placeholder="https://example.com/page"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Keywords</label>
                    <input
                      type="text"
                      value={targetKeywords}
                      onChange={(e) => setTargetKeywords(e.target.value)}
                      placeholder="keyword1, keyword2, keyword3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !advancedOnpageUrl.trim()}
                  className="bg-gradient-to-r from-red-600 to-pink-600 text-white px-8 py-3 rounded-xl hover:from-red-700 hover:to-pink-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing Page...</span>
                    </div>
                  ) : (
                    'Analyze On-Page SEO'
                  )}
                </button>
              </form>
            </div>

            {advancedOnpageData && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200">
                  <h3 className="text-xl font-semibold text-red-900 mb-2">On-Page SEO Analysis</h3>
                  <p className={`text-3xl font-bold ${getScoreColor(advancedOnpageData.onpage_score)}`}>
                    Score: {advancedOnpageData.onpage_score}/100
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <DocumentTextIcon className="w-5 h-5 mr-2 text-blue-600" />
                      Keyword Optimization
                    </h4>
                    <div className="space-y-3">
                      {advancedOnpageData.keyword_optimization?.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <span className="text-sm text-gray-700">{item.keyword}</span>
                          <span className={`text-sm font-medium ${item.status === 'optimized' ? 'text-green-600' : 'text-red-600'}`}>
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <CogIcon className="w-5 h-5 mr-2 text-green-600" />
                      Content Structure
                    </h4>
                    <div className="space-y-3">
                      {advancedOnpageData.content_structure?.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <span className="text-sm text-gray-700">{item.element}</span>
                          <span className={`text-sm font-medium ${item.status === 'good' ? 'text-green-600' : 'text-yellow-600'}`}>
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <LinkIcon className="w-5 h-5 mr-2 text-purple-600" />
                      Internal Linking
                    </h4>
                    <div className="space-y-3">
                      {advancedOnpageData.internal_linking?.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <span className="text-sm text-gray-700">{item.type}</span>
                          <span className="text-sm font-medium text-blue-600">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {advancedOnpageData.recommendations && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <LightBulbIcon className="w-5 h-5 mr-2 text-yellow-600" />
                      Optimization Recommendations
                    </h4>
                    <div className="space-y-4">
                      {advancedOnpageData.recommendations.map((rec: any, index: number) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-start space-x-3">
                            <div className={`w-3 h-3 rounded-full mt-2 ${
                              rec.priority === 'high' ? 'bg-red-500' : 
                              rec.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}></div>
                            <div>
                              <h5 className="font-medium text-gray-900 mb-1">{rec.category}</h5>
                              <p className="text-sm text-gray-700">{rec.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedSEO;
