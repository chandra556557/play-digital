import { KeywordData, CompetitorData, SiteAuditData } from '../types/seo';

export const mockKeywordData: KeywordData[] = [
  {
    keyword: "react tutorial",
    volume: 12400,
    difficulty: 65,
    cpc: 2.45,
    trend: [100, 105, 98, 112, 108, 115, 122],
    relatedKeywords: ["react js tutorial", "learn react", "react beginner guide", "react course"]
  },
  {
    keyword: "javascript framework",
    volume: 8900,
    difficulty: 78,
    cpc: 3.20,
    trend: [85, 88, 92, 89, 95, 98, 102],
    relatedKeywords: ["best javascript framework", "js framework comparison", "frontend framework"]
  },
  {
    keyword: "web development",
    volume: 45600,
    difficulty: 82,
    cpc: 4.15,
    trend: [90, 94, 88, 96, 102, 108, 105],
    relatedKeywords: ["web development tutorial", "learn web development", "full stack development"]
  },
  {
    keyword: "SEO optimization",
    volume: 18200,
    difficulty: 71,
    cpc: 5.80,
    trend: [110, 108, 115, 112, 118, 125, 130],
    relatedKeywords: ["SEO tips", "search engine optimization", "SEO best practices", "SEO tools"]
  }
];

export const mockCompetitorData: CompetitorData[] = [
  {
    domain: "developer.mozilla.org",
    organicTraffic: 2450000,
    organicKeywords: 185000,
    backlinks: 125000,
    domainRating: 92,
    topKeywords: [
      { keyword: "javascript", position: 1, traffic: 85000 },
      { keyword: "html", position: 1, traffic: 65000 },
      { keyword: "css", position: 2, traffic: 45000 },
      { keyword: "web api", position: 1, traffic: 35000 }
    ]
  },
  {
    domain: "reactjs.org",
    organicTraffic: 890000,
    organicKeywords: 12500,
    backlinks: 45000,
    domainRating: 85,
    topKeywords: [
      { keyword: "react", position: 1, traffic: 125000 },
      { keyword: "react tutorial", position: 2, traffic: 25000 },
      { keyword: "react hooks", position: 1, traffic: 18000 },
      { keyword: "jsx", position: 3, traffic: 12000 }
    ]
  },
  {
    domain: "w3schools.com",
    organicTraffic: 5200000,
    organicKeywords: 425000,
    backlinks: 85000,
    domainRating: 88,
    topKeywords: [
      { keyword: "html tutorial", position: 1, traffic: 185000 },
      { keyword: "css tutorial", position: 1, traffic: 145000 },
      { keyword: "javascript tutorial", position: 2, traffic: 125000 },
      { keyword: "python tutorial", position: 1, traffic: 95000 }
    ]
  }
];

export const mockSiteAuditData: SiteAuditData = {
  url: "https://example.com",
  crawledPages: 1247,
  totalIssues: 23,
  errors: 3,
  warnings: 12,
  notices: 8,
  healthScore: 78,
  issues: [
    {
      type: 'error',
      category: 'Technical SEO',
      title: 'Missing meta descriptions',
      description: 'These pages are missing meta descriptions, which can impact click-through rates from search results.',
      count: 45
    },
    {
      type: 'error',
      category: 'Technical SEO',
      title: 'Broken internal links',
      description: 'Internal links pointing to pages that return 404 or other error status codes.',
      url: '/products/old-product',
      count: 12
    },
    {
      type: 'warning',
      category: 'Content',
      title: 'Duplicate title tags',
      description: 'Multiple pages share the same title tag, which can confuse search engines.',
      count: 8
    },
    {
      type: 'warning',
      category: 'Performance',
      title: 'Large image files',
      description: 'Images larger than 1MB detected, which may slow down page load times.',
      count: 23
    },
    {
      type: 'notice',
      category: 'Content',
      title: 'Short content pages',
      description: 'Pages with less than 300 words of content.',
      count: 15
    }
  ]
};