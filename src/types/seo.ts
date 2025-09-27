export interface KeywordData {
  keyword: string;
  volume: number;
  difficulty: number;
  cpc: number;
  trend: number[];
  relatedKeywords: string[];
}

export interface CompetitorData {
  domain: string;
  organicTraffic: number;
  organicKeywords: number;
  backlinks: number;
  domainRating: number;
  topKeywords: Array<{
    keyword: string;
    position: number;
    traffic: number;
  }>;
}

export interface SiteAuditIssue {
  type: 'error' | 'warning' | 'notice';
  category: string;
  title: string;
  description: string;
  url?: string;
  count?: number;
}

export interface SiteAuditData {
  url: string;
  crawledPages: number;
  totalIssues: number;
  errors: number;
  warnings: number;
  notices: number;
  issues: SiteAuditIssue[];
  healthScore: number;
}