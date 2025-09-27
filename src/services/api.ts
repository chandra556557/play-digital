const API_BASE_URL = 'http://localhost:5000/api';

export interface KeywordData {
  keyword: string;
  volume: number;
  difficulty: number;
  cpc: number;
  trend: number[];
  related_keywords: string[];
}

export interface CompetitorData {
  domain: string;
  organic_traffic: number;
  organic_keywords: number;
  backlinks: number;
  domain_rating: number;
  top_keywords: Array<{
    keyword: string;
    position: number;
    traffic: number;
  }>;
}

export interface SiteAuditData {
  url: string;
  crawled_pages: number;
  total_issues: number;
  errors: number;
  warnings: number;
  notices: number;
  health_score: number;
  issues: Array<{
    type: 'error' | 'warning' | 'notice';
    category: string;
    title: string;
    description: string;
    url?: string;
    count?: number;
    priority?: string;
    broken_links?: string[];
  }>;
}

class ApiService {
  // Generic request method with proper typing
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Accept': 'application/json',
          ...(options.method === 'POST' && { 'Content-Type': 'application/json' }),
          ...options.headers,
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }
      
      try {
        const data = await response.json();
        return data as T;
      } catch (e) {
        console.error('Failed to parse JSON response:', e);
        throw new Error('Failed to parse server response');
      }
    } catch (error) {
      console.error(`API request failed for ${url}:`, error);
      throw error;
    }
  }
  
  // Generic GET method
  async get<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'GET',
    });
  }
  
  // Generic POST method
  async post<T = any>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Keyword Research APIs
  async researchKeyword(query: string): Promise<KeywordData> {
    try {
      const response = await fetch(`${API_BASE_URL}/keywords/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error researching keyword:', error);
      throw error;
    }
  }

  async getKeywordsList(): Promise<KeywordData[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/keywords/list`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching keywords:', error);
      return [];
    }
  }

  // Competitor Analysis APIs
  async analyzeCompetitor(domain: string): Promise<CompetitorData> {
    return this.request<CompetitorData>('/competitors/analyze', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async getCompetitorsList(): Promise<CompetitorData[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/competitors/list`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Failed to fetch competitors');
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching competitors:', error);
      throw error;
    }
  }

  // Site Audit APIs
  async auditSite(url: string): Promise<SiteAuditData> {
    return this.request<SiteAuditData>('/site-audit', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async getAuditHistory(): Promise<SiteAuditData[]> {
    return this.request<SiteAuditData[]>('/site-audit/history');
  }

  // Advanced SEO APIs
  async analyzeContentOptimization(url: string, keyword: string): Promise<any> {
    return this.request('/content/optimize', {
      method: 'POST',
      body: JSON.stringify({ url, keyword }),
    });
  }

  async analyzeBacklinks(domain: string): Promise<any> {
    return this.request('/backlinks/analyze', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async analyzeTechnicalSEO(url: string): Promise<any> {
    return this.request('/technical/analyze', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async analyzeCompetitiveIntelligence(domain: string): Promise<any> {
    return this.request('/competitive/intelligence', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async generateContentBrief(keyword: string, competitor_urls: string[]): Promise<any> {
    return this.request('/content/brief', {
      method: 'POST',
      body: JSON.stringify({ keyword, competitor_urls }),
    });
  }

  // NEW ADVANCED SEO APIs
  async analyzeAIContentOptimization(url: string, target_keyword: string): Promise<any> {
    return this.request('/ai/content/optimize', {
      method: 'POST',
      body: JSON.stringify({ url, target_keyword }),
    });
  }

  async analyzeLocalSEO(business_name: string, location: string): Promise<any> {
    return this.request('/local/seo', {
      method: 'POST',
      body: JSON.stringify({ business_name, location }),
    });
  }

  async analyzeEcommerceSEO(url: string): Promise<any> {
    return this.request('/ecommerce/seo', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async generateSchemaMarkup(page_type: string, data: any): Promise<any> {
    return this.request('/schema/generate', {
      method: 'POST',
      body: JSON.stringify({ page_type, data }),
    });
  }

  async analyzeCoreWebVitals(url: string): Promise<any> {
    return this.request('/core-web-vitals', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async analyzeVoiceSearchOptimization(url: string, target_keywords: string[]): Promise<any> {
    return this.request('/voice-search/optimize', {
      method: 'POST',
      body: JSON.stringify({ url, target_keywords }),
    });
  }

  async analyzeInternationalSEO(url: string, target_markets: string[]): Promise<any> {
    return this.request('/international/seo', {
      method: 'POST',
      body: JSON.stringify({ url, target_markets }),
    });
  }

  async trackSEOPerformance(domain: string, metrics: string[]): Promise<any> {
    return this.request('/performance/track', {
      method: 'POST',
      body: JSON.stringify({ domain, metrics }),
    });
  }

  // NEW ADVANCED KEYWORD RESEARCH APIs

  async keywordMagicDiscovery(seed_keyword: string, language: string = 'en', country: string = 'us'): Promise<any> {
    return this.request('/keyword/magic', {
      method: 'POST',
      body: JSON.stringify({ seed_keyword, language, country }),
    });
  }

  async analyzeKeywordGaps(domain: string, competitor_domains: string[]): Promise<any> {
    return this.request('/keyword/gap-analysis', {
      method: 'POST',
      body: JSON.stringify({ domain, competitor_domains }),
    });
  }

  async advancedBacklinkAnalysis(domain: string): Promise<any> {
    return this.request('/backlinks/advanced', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async researchContentTopics(niche: string, target_audience: string = ''): Promise<any> {
    return this.request('/content/topic-research', {
      method: 'POST',
      body: JSON.stringify({ niche, target_audience }),
    });
  }

  async advancedOnpageChecker(url: string, target_keywords: string[]): Promise<any> {
    return this.request('/onpage/advanced-checker', {
      method: 'POST',
      body: JSON.stringify({ url, target_keywords }),
    });
  }

  // AI-POWERED SEO APIs

  async predictKeywordRanking(keywordData: any): Promise<any> {
    return this.request('/ai/predict-keyword-ranking', {
      method: 'POST',
      body: JSON.stringify(keywordData),
    });
  }

  async predictContentOptimizationImpact(contentData: any): Promise<any> {
    return this.request('/ai/predict-content-impact', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  }

  async analyzeSEOPatterns(domain: string): Promise<any> {
    return this.request('/ai/analyze-patterns', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async getAIInsights(domain: string): Promise<any> {
    return this.request('/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async learnFromResults(dataType: string, analysisData: any, actualResults: any): Promise<any> {
    return this.request('/ai/learn', {
      method: 'POST',
      body: JSON.stringify({ data_type: dataType, analysis_data: analysisData, actual_results: actualResults }),
    });
  }

  async getAILearningInsights(domain?: string): Promise<any> {
    const url = domain ? `/ai/learning-insights?domain=${domain}` : '/ai/learning-insights';
    return this.request(url, {
      method: 'GET',
    });
  }

  async retrainAIModels(): Promise<any> {
    return this.request('/ai/retrain', {
      method: 'POST',
    });
  }

  async optimizeAILearningConfig(): Promise<any> {
    return this.request('/ai/optimize-config', {
      method: 'POST',
    });
  }

  async getPredictiveInsights(domain: string, keyword?: string): Promise<any> {
    return this.request('/ai/predictive-insights', {
      method: 'POST',
      body: JSON.stringify({ domain, keyword }),
    });
  }

  async exportAILearningData(format: string = 'json'): Promise<any> {
    return this.request(`/ai/export-data?format=${format}`, {
      method: 'GET',
    });
  }

  async getAIModelPerformance(): Promise<any> {
    return this.request('/ai/model-performance', {
      method: 'GET',
    });
  }

  // Report APIs
  async generateSEOReport(period: 'weekly' | 'monthly', email?: string): Promise<{ success: boolean; message: string }> {
    return this.post('/reports/generate', { period, email });
  }

  async sendSEOAlert(message: string, includeReport: boolean = false): Promise<{ success: boolean; message: string }> {
    return this.post('/reports/alert', { message, includeReport });
  }

  async getSEOAlerts(limit: number = 10): Promise<Array<{
    id: string;
    message: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    timestamp: string;
    resolved: boolean;
  }>> {
    return this.get(`/reports/alerts?limit=${limit}`);
  }

  async getSEOMetrics(): Promise<{
    organicTraffic: number;
    keywordRankings: number;
    backlinks: number;
    pageSpeedScore: number;
    seoScore: number;
    trends: {
      dates: string[];
      traffic: number[];
      rankings: number[];
      backlinks: number[];
    };
  }> {
    return this.get('/seo/metrics');
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string; version: string }> {
    return this.request('/health');
  }
}

export const apiService = new ApiService();