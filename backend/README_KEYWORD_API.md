# Real Keyword Data Setup

This backend now supports real keyword data from multiple SEO APIs. Here's how to set it up:

## Available API Integrations

### 1. SEMrush API (Recommended)
- **URL**: https://www.semrush.com/api/
- **Features**: Search volume, keyword difficulty, CPC, related keywords
- **Cost**: Paid service with various plans

### 2. Ahrefs API
- **URL**: https://ahrefs.com/api
- **Features**: Comprehensive SEO data
- **Cost**: Paid service

### 3. SerpAPI (Google Search Results)
- **URL**: https://serpapi.com/
- **Features**: Real search results analysis
- **Cost**: Free tier available, then paid

### 4. Google Trends API
- **Features**: Trend data and related queries
- **Cost**: Free (with limitations)

## Setup Instructions

1. **Create a `.env` file** in the backend directory:
```bash
# SEO API Keys for Real Data
SEMRUSH_API_KEY=your_semrush_api_key_here
AHREFS_API_KEY=your_ahrefs_api_key_here
GOOGLE_API_KEY=your_google_api_key_here
```

2. **Get API Keys**:
   - **SEMrush**: Sign up at https://www.semrush.com/api/
   - **Ahrefs**: Sign up at https://ahrefs.com/api
   - **SerpAPI**: Sign up at https://serpapi.com/

3. **Restart the backend server** after adding API keys

## How It Works

The system will try APIs in this order:
1. **SEMrush** (most comprehensive data)
2. **Google Trends** (trend data)
3. **SerpAPI** (search results analysis)
4. **Enhanced Mock Data** (fallback with realistic estimates)

## Enhanced Mock Data

If no API keys are provided, the system uses enhanced mock data that:
- Analyzes keyword characteristics (length, brand terms, etc.)
- Estimates realistic volumes based on keyword type
- Provides more accurate difficulty and CPC estimates
- Generates relevant related keywords

## Testing

Test the keyword research with:
```bash
curl -X POST http://localhost:5000/api/keywords/research \
  -H "Content-Type: application/json" \
  -d '{"query": "python tutorial"}'
```

## API Response Format

```json
{
  "keyword": "python tutorial",
  "volume": 12000,
  "difficulty": 45,
  "cpc": 2.50,
  "trend": [100, 95, 110, 105, 120, 115, 125],
  "related_keywords": [
    "python tutorial for beginners",
    "learn python",
    "python course",
    "python programming tutorial"
  ]
}
```
