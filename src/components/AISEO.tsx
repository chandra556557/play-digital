import React, { useState, useEffect } from 'react';
import { 
  CpuChipIcon as BrainIcon, 
  ChartBarIcon, 
  LightBulbIcon,
  CogIcon,
  DocumentTextIcon,
  LinkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  SparklesIcon,
  AcademicCapIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';

interface AIModelPerformance {
  model_name: string;
  model_type: string;
  accuracy: number;
  mse: number;
  training_date: string;
  last_updated: string;
  training_samples: number;
  version: string;
}

interface LearningProgress {
  total_data_points: number;
  data_distribution: {
    keywords: number;
    content: number;
    backlinks: number;
    technical: number;
  };
  prediction_accuracy: number;
  learning_stage: string;
}

interface PredictionResult {
  predicted_ranking?: number;
  confidence?: number;
  recommendations?: string[];
  predicted_ranking_change?: number;
  optimization_suggestions?: string[];
}

const AISEO: React.FC = () => {
  const [activeTab, setActiveTab] = useState('predictions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prediction State
  const [predictionType, setPredictionType] = useState('keyword');
  const [keywordData, setKeywordData] = useState({
    keyword: '',
    search_volume: 1000,
    difficulty: 50,
    cpc: 1.5,
    organic_traffic: 500,
    conversion_rate: 0.02,
    domain: ''
  });
  const [contentData, setContentData] = useState({
    content_score: 75,
    word_count: 1500,
    keyword_density: 2.1,
    title_optimization: true,
    h1_optimization: true,
    meta_optimization: false,
    internal_links: 5,
    external_links: 2,
    page_speed: 85,
    mobile_friendly: true
  });
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);

  // Pattern Analysis State
  const [patternDomain, setPatternDomain] = useState('');
  const [patternResults, setPatternResults] = useState<any>(null);

  // Learning Insights State
  const [learningInsights, setLearningInsights] = useState<any>(null);
  const [modelPerformance, setModelPerformance] = useState<AIModelPerformance[]>([]);
  const [learningProgress, setLearningProgress] = useState<LearningProgress | null>(null);

  // Predictive Insights State
  const [insightDomain, setInsightDomain] = useState('');
  const [insightKeyword, setInsightKeyword] = useState('');
  const [predictiveInsights, setPredictiveInsights] = useState<any>(null);

  const tabs = [
    { id: 'predictions', name: 'AI Predictions', icon: BrainIcon },
    { id: 'patterns', name: 'Pattern Analysis', icon: ChartBarIcon },
    { id: 'insights', name: 'Predictive Insights', icon: LightBulbIcon },
    { id: 'learning', name: 'Learning Progress', icon: AcademicCapIcon },
    { id: 'models', name: 'Model Performance', icon: CogIcon },
  ];

  useEffect(() => {
    loadModelPerformance();
    loadLearningInsights();
  }, []);

  const loadModelPerformance = async () => {
    try {
      const performance = await apiService.getAIModelPerformance();
      setModelPerformance(performance.models || []);
    } catch (err) {
      console.error('Error loading model performance:', err);
    }
  };

  const loadLearningInsights = async () => {
    try {
      const insights = await apiService.getAILearningInsights();
      setLearningInsights(insights);
      setLearningProgress(insights.learning_progress);
    } catch (err) {
      console.error('Error loading learning insights:', err);
    }
  };

  const handlePrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let result;
      if (predictionType === 'keyword') {
        result = await apiService.predictKeywordRanking(keywordData);
      } else {
        result = await apiService.predictContentOptimizationImpact(contentData);
      }
      
      setPredictionResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to make prediction');
    } finally {
      setLoading(false);
    }
  };

  const handlePatternAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patternDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await apiService.analyzeSEOPatterns(patternDomain.trim());
      setPatternResults(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze patterns');
    } finally {
      setLoading(false);
    }
  };

  const handlePredictiveInsights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insightDomain.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await apiService.getPredictiveInsights(insightDomain.trim(), insightKeyword.trim());
      setPredictiveInsights(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get predictive insights');
    } finally {
      setLoading(false);
    }
  };

  const handleModelRetrain = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiService.retrainAIModels();
      await loadModelPerformance();
      await loadLearningInsights();
      alert('Models retrained successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrain models');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getLearningStageColor = (stage: string) => {
    switch (stage) {
      case 'advanced': return 'text-green-600';
      case 'intermediate': return 'text-yellow-600';
      case 'beginner': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI-Powered SEO Learning</h1>
            <p className="mt-2 text-lg text-gray-600">Machine learning insights and predictive analytics for SEO optimization</p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">AI Version</p>
              <p className="text-sm text-gray-500">3.0.0</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <BrainIcon className="w-6 h-6 text-white" />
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
                    ? 'border-purple-500 text-purple-600 bg-purple-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5 inline mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* AI Predictions Tab */}
        {activeTab === 'predictions' && (
          <div>
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Predictions</h3>
              <p className="text-gray-600 mb-6">Get AI predictions for keyword rankings and content optimization impact.</p>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Prediction Type</label>
                <select
                  value={predictionType}
                  onChange={(e) => setPredictionType(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="keyword">Keyword Ranking Prediction</option>
                  <option value="content">Content Optimization Impact</option>
                </select>
              </div>

              <form onSubmit={handlePrediction}>
                {predictionType === 'keyword' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Keyword</label>
                      <input
                        type="text"
                        value={keywordData.keyword}
                        onChange={(e) => setKeywordData({...keywordData, keyword: e.target.value})}
                        placeholder="Enter keyword"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
                      <input
                        type="text"
                        value={keywordData.domain}
                        onChange={(e) => setKeywordData({...keywordData, domain: e.target.value})}
                        placeholder="Enter domain"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Content Score</label>
                      <input
                        type="number"
                        value={contentData.content_score}
                        onChange={(e) => setContentData({...contentData, content_score: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Word Count</label>
                      <input
                        type="number"
                        value={contentData.word_count}
                        onChange={(e) => setContentData({...contentData, word_count: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing...</span>
                    </div>
                  ) : (
                    'Get AI Prediction'
                  )}
                </button>
              </form>
            </div>

            {predictionResult && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                  <h3 className="text-xl font-semibold text-purple-900 mb-4">AI Prediction Results</h3>
                  
                  {predictionResult.predicted_ranking && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Predicted Ranking</h4>
                        <p className="text-3xl font-bold text-purple-700">{predictionResult.predicted_ranking}</p>
                      </div>
                      <div className="bg-white rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Confidence</h4>
                        <p className={`text-3xl font-bold ${getConfidenceColor(predictionResult.confidence || 0)}`}>
                          {predictionResult.confidence?.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  )}

                  {predictionResult.recommendations && (
                    <div className="bg-white rounded-lg p-4 mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">AI Recommendations</h4>
                      <ul className="space-y-2">
                        {predictionResult.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <LightBulbIcon className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pattern Analysis Tab */}
        {activeTab === 'patterns' && (
          <div>
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">SEO Pattern Analysis</h3>
              <p className="text-gray-600 mb-6">Analyze SEO patterns and trends using AI to identify optimization opportunities.</p>
              
              <form onSubmit={handlePatternAnalysis}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
                  <input
                    type="text"
                    value={patternDomain}
                    onChange={(e) => setPatternDomain(e.target.value)}
                    placeholder="Enter domain to analyze"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !patternDomain.trim()}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing Patterns...</span>
                    </div>
                  ) : (
                    'Analyze Patterns'
                  )}
                </button>
              </form>
            </div>

            {patternResults && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-xl font-semibold text-blue-900 mb-4">Pattern Analysis Results</h3>
                  
                  {patternResults.keyword_performance_trends && (
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <ChartBarIcon className="w-5 h-5 mr-2 text-blue-600" />
                        Keyword Performance Trends
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-700">{patternResults.keyword_performance_trends.total_keywords}</p>
                          <p className="text-sm text-gray-600">Total Keywords</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-700">{patternResults.keyword_performance_trends.average_ranking?.toFixed(1)}</p>
                          <p className="text-sm text-gray-600">Average Ranking</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-700">{patternResults.keyword_performance_trends.top_performing_keywords?.length || 0}</p>
                          <p className="text-sm text-gray-600">Top Performers</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {patternResults.content_optimization_effectiveness && (
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <DocumentTextIcon className="w-5 h-5 mr-2 text-green-600" />
                        Content Optimization Effectiveness
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-700">{patternResults.content_optimization_effectiveness.average_content_score?.toFixed(1)}</p>
                          <p className="text-sm text-gray-600">Average Content Score</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-700">{patternResults.content_optimization_effectiveness.optimization_success_rate?.toFixed(1)}%</p>
                          <p className="text-sm text-gray-600">Success Rate</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {patternResults.recommended_actions && (
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <LightBulbIcon className="w-5 h-5 mr-2 text-yellow-600" />
                        Recommended Actions
                      </h4>
                      <ul className="space-y-2">
                        {patternResults.recommended_actions.map((action: string, index: number) => (
                          <li key={index} className="flex items-start space-x-2">
                            <CheckCircleIcon className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Predictive Insights Tab */}
        {activeTab === 'insights' && (
          <div>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Predictive Insights</h3>
              <p className="text-gray-600 mb-6">Get comprehensive AI-powered insights for SEO optimization strategies.</p>
              
              <form onSubmit={handlePredictiveInsights}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
                    <input
                      type="text"
                      value={insightDomain}
                      onChange={(e) => setInsightDomain(e.target.value)}
                      placeholder="Enter domain"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Keyword (Optional)</label>
                    <input
                      type="text"
                      value={insightKeyword}
                      onChange={(e) => setInsightKeyword(e.target.value)}
                      placeholder="Enter keyword for specific insights"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !insightDomain.trim()}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating Insights...</span>
                    </div>
                  ) : (
                    'Get Predictive Insights'
                  )}
                </button>
              </form>
            </div>

            {predictiveInsights && (
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <h3 className="text-xl font-semibold text-green-900 mb-4">Predictive Insights Results</h3>
                  
                  {predictiveInsights.keyword_ranking_prediction && (
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <BrainIcon className="w-5 h-5 mr-2 text-purple-600" />
                        Keyword Ranking Prediction
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-700">{predictiveInsights.keyword_ranking_prediction.predicted_ranking}</p>
                          <p className="text-sm text-gray-600">Predicted Ranking</p>
                        </div>
                        <div className="text-center">
                          <p className={`text-2xl font-bold ${getConfidenceColor(predictiveInsights.keyword_ranking_prediction.confidence || 0)}`}>
                            {predictiveInsights.keyword_ranking_prediction.confidence?.toFixed(1)}%
                          </p>
                          <p className="text-sm text-gray-600">Confidence</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {predictiveInsights.content_optimization_prediction && (
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <DocumentTextIcon className="w-5 h-5 mr-2 text-blue-600" />
                        Content Optimization Prediction
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className={`text-2xl font-bold ${predictiveInsights.content_optimization_prediction.predicted_ranking_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {predictiveInsights.content_optimization_prediction.predicted_ranking_change > 0 ? '+' : ''}{predictiveInsights.content_optimization_prediction.predicted_ranking_change}
                          </p>
                          <p className="text-sm text-gray-600">Predicted Ranking Change</p>
                        </div>
                        <div className="text-center">
                          <p className={`text-2xl font-bold ${getConfidenceColor(predictiveInsights.content_optimization_prediction.confidence || 0)}`}>
                            {predictiveInsights.content_optimization_prediction.confidence?.toFixed(1)}%
                          </p>
                          <p className="text-sm text-gray-600">Confidence</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {predictiveInsights.learning_recommendations && (
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <AcademicCapIcon className="w-5 h-5 mr-2 text-indigo-600" />
                        Learning-Based Recommendations
                      </h4>
                      <ul className="space-y-2">
                        {predictiveInsights.learning_recommendations.map((rec: string, index: number) => (
                          <li key={index} className="flex items-start space-x-2">
                            <SparklesIcon className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Learning Progress Tab */}
        {activeTab === 'learning' && (
          <div>
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Learning Progress</h3>
              <p className="text-gray-600 mb-6">Monitor the AI system's learning progress and model performance.</p>
              
              <button
                onClick={handleModelRetrain}
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Retraining...' : 'Retrain Models'}
              </button>
            </div>

            {learningProgress && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-6 border border-indigo-200">
                    <h3 className="font-semibold text-indigo-900 mb-2">Total Data Points</h3>
                    <p className="text-3xl font-bold text-indigo-700">{learningProgress.total_data_points}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <h3 className="font-semibold text-purple-900 mb-2">Prediction Accuracy</h3>
                    <p className="text-3xl font-bold text-purple-700">{(learningProgress.prediction_accuracy * 100).toFixed(1)}%</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 border border-pink-200">
                    <h3 className="font-semibold text-pink-900 mb-2">Learning Stage</h3>
                    <p className={`text-2xl font-bold ${getLearningStageColor(learningProgress.learning_stage)}`}>
                      {learningProgress.learning_stage}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Active Models</h3>
                    <p className="text-3xl font-bold text-blue-700">{modelPerformance.length}</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <ChartBarIcon className="w-5 h-5 mr-2 text-indigo-600" />
                    Data Distribution
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{learningProgress.data_distribution.keywords}</p>
                      <p className="text-sm text-gray-600">Keywords</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{learningProgress.data_distribution.content}</p>
                      <p className="text-sm text-gray-600">Content</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">{learningProgress.data_distribution.backlinks}</p>
                      <p className="text-sm text-gray-600">Backlinks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-600">{learningProgress.data_distribution.technical}</p>
                      <p className="text-sm text-gray-600">Technical</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Model Performance Tab */}
        {activeTab === 'models' && (
          <div>
            <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Model Performance</h3>
              <p className="text-gray-600 mb-6">Monitor the performance and accuracy of all AI models.</p>
            </div>

            <div className="space-y-6">
              {modelPerformance.map((model, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{model.model_name}</h4>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                      {model.model_type}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{(model.accuracy * 100).toFixed(1)}%</p>
                      <p className="text-sm text-gray-600">Accuracy</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{model.mse.toFixed(3)}</p>
                      <p className="text-sm text-gray-600">MSE</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">{model.training_samples}</p>
                      <p className="text-sm text-gray-600">Training Samples</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-600">v{model.version}</p>
                      <p className="text-sm text-gray-600">Version</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {modelPerformance.length === 0 && (
              <div className="bg-gray-50 rounded-xl p-8 text-center">
                <BeakerIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Models Trained Yet</h3>
                <p className="text-gray-600">Start using the AI features to collect data and train models.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AISEO;
