import sqlite3
import json
import uuid
from datetime import datetime, date
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
import requests
import time
import random
from textblob import TextBlob
from utils.database import get_db_connection

@dataclass
class SocialMediaAccount:
    id: str
    platform: str  # 'facebook', 'twitter', 'instagram', 'linkedin', 'youtube'
    username: str
    access_token: str
    refresh_token: Optional[str]
    expires_at: Optional[datetime]
    is_active: bool
    created_at: datetime

@dataclass
class SocialMediaPost:
    id: str
    account_id: str
    platform: str
    content: str
    media_urls: List[str]
    scheduled_time: Optional[datetime]
    published_time: Optional[datetime]
    status: str  # 'draft', 'scheduled', 'published', 'failed'
    engagement_metrics: Dict[str, int]
    created_at: datetime

@dataclass
class SocialMediaMetrics:
    id: str
    account_id: str
    platform: str
    date: date
    followers: int
    following: int
    posts: int
    likes: int
    comments: int
    shares: int
    impressions: int
    reach: int
    engagement_rate: float
    click_through_rate: float

@dataclass
class SocialMediaCampaign:
    id: str
    name: str
    description: str
    platforms: List[str]
    start_date: date
    end_date: date
    budget: float
    spent: float
    posts: List[str]  # post IDs
    metrics: Dict[str, Any]
    status: str  # 'active', 'paused', 'completed'
    created_at: datetime

@dataclass
class SentimentAnalysis:
    id: str
    text: str
    platform: str
    sentiment: str  # 'positive', 'negative', 'neutral'
    confidence: float
    keywords: List[str]
    analyzed_at: datetime

class SocialMediaService:
    def __init__(self):
        self.db_path = 'social_media.db'
        self.init_database()
    
    def init_database(self):
        """Initialize the social media database with required tables"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Social media accounts table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS social_media_accounts (
                    id TEXT PRIMARY KEY,
                    platform TEXT NOT NULL,
                    username TEXT NOT NULL,
                    access_token TEXT,
                    refresh_token TEXT,
                    expires_at TIMESTAMP,
                    is_active BOOLEAN DEFAULT 1,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Social media posts table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS social_media_posts (
                    id TEXT PRIMARY KEY,
                    account_id TEXT,
                    platform TEXT NOT NULL,
                    content TEXT NOT NULL,
                    media_urls TEXT,
                    scheduled_time TIMESTAMP,
                    published_time TIMESTAMP,
                    status TEXT DEFAULT 'draft',
                    engagement_metrics TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (account_id) REFERENCES social_media_accounts (id)
                )
            ''')
            
            # Social media metrics table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS social_media_metrics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    platform TEXT NOT NULL,
                    followers INTEGER DEFAULT 0,
                    following INTEGER DEFAULT 0,
                    posts_count INTEGER DEFAULT 0,
                    engagement_rate REAL DEFAULT 0.0,
                    reach INTEGER DEFAULT 0,
                    impressions INTEGER DEFAULT 0,
                    clicks INTEGER DEFAULT 0,
                    shares INTEGER DEFAULT 0,
                    comments INTEGER DEFAULT 0,
                    likes INTEGER DEFAULT 0,
                    date DATE NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Social listening results table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS social_listening_results (
                    id TEXT PRIMARY KEY,
                    keyword TEXT NOT NULL,
                    platform TEXT NOT NULL,
                    content TEXT NOT NULL,
                    author TEXT,
                    sentiment TEXT NOT NULL,
                    confidence REAL,
                    engagement INTEGER,
                    created_at TEXT NOT NULL
                )
            ''')
            
            # Social media campaigns table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS social_media_campaigns (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    description TEXT,
                    platforms TEXT NOT NULL,
                    start_date DATE NOT NULL,
                    end_date DATE NOT NULL,
                    budget REAL DEFAULT 0.0,
                    spent REAL DEFAULT 0.0,
                    posts TEXT,
                    metrics TEXT,
                    status TEXT DEFAULT 'active',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Sentiment analysis table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS sentiment_analysis (
                    id TEXT PRIMARY KEY,
                    platform TEXT NOT NULL,
                    keyword TEXT NOT NULL,
                    text TEXT NOT NULL,
                    sentiment TEXT NOT NULL,
                    confidence REAL NOT NULL,
                    engagement INTEGER DEFAULT 0,
                    author TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            conn.commit()
    
    def add_social_account(self, platform: str, username: str, access_token: str = None) -> Dict[str, Any]:
        """Add a new social media account"""
        account_id = str(uuid.uuid4())
        account = SocialMediaAccount(
            id=account_id,
            platform=platform,
            username=username,
            access_token=access_token,
            is_active=True,
            created_at=datetime.now()
        )
        
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO social_media_accounts 
                (id, platform, username, access_token, is_active)
                VALUES (?, ?, ?, ?, ?)
            ''', (account_id, platform, username, access_token, True))
            
            conn.commit()
            conn.close()
            
            return {
                'id': account_id,
                'platform': platform,
                'username': username,
                'status': 'connected'
            }
    
    def get_social_accounts(self) -> List[Dict[str, Any]]:
        """Get all social media accounts"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT id, platform, username, is_active, created_at
                FROM social_media_accounts
                WHERE is_active = 1
                ORDER BY created_at DESC
            ''')
            
            accounts = []
            for row in cursor.fetchall():
                accounts.append({
                    'id': row[0],
                    'platform': row[1],
                    'username': row[2],
                    'is_active': bool(row[3]),
                    'created_at': row[4]
                })
            
            conn.close()
            return accounts
    
    def create_post(self, account_id: str, content: str, media_urls: List[str] = None, 
                   scheduled_time: datetime = None) -> Dict[str, Any]:
        """Create a new social media post"""
        post_id = str(uuid.uuid4())
        post = SocialMediaPost(
            id=post_id,
            account_id=account_id,
            content=content,
            media_urls=media_urls or [],
            status='draft',
            scheduled_time=scheduled_time,
            created_at=datetime.now()
        )
        
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Get platform from account
            cursor.execute('SELECT platform FROM social_media_accounts WHERE id = ?', (account_id,))
            result = cursor.fetchone()
            if not result:
                raise ValueError("Account not found")
            
            platform = result[0]
            status = 'scheduled' if scheduled_time else 'draft'
            
            cursor.execute('''
                INSERT INTO social_media_posts 
                (id, account_id, platform, content, media_urls, scheduled_time, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (post_id, account_id, platform, content, 
                  json.dumps(media_urls or []), scheduled_time, status))
            
            conn.commit()
            conn.close()
            
            return {
                'id': post_id,
                'account_id': account_id,
                'platform': platform,
                'content': content,
                'status': status,
                'scheduled_time': scheduled_time.isoformat() if scheduled_time else None
            }
    
    def publish_post(self, post_id: str) -> Dict[str, Any]:
        """Publish a social media post"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Get post details
            cursor.execute('''
                SELECT account_id, platform, content, media_urls
                FROM social_media_posts WHERE id = ?
            ''', (post_id,))
            
            result = cursor.fetchone()
            if not result:
                raise ValueError("Post not found")
            
            account_id, platform, content, media_urls = result
            
            # Simulate publishing (in real implementation, use platform APIs)
            success = self._simulate_publish(platform, content, json.loads(media_urls or '[]'))
            
            if success:
                # Update post status
                cursor.execute('''
                    UPDATE social_media_posts 
                    SET status = 'published', published_time = CURRENT_TIMESTAMP,
                        engagement_metrics = ?
                    WHERE id = ?
                ''', (json.dumps({'likes': 0, 'shares': 0, 'comments': 0}), post_id))
                
                conn.commit()
                status = 'published'
            else:
                cursor.execute('''
                    UPDATE social_media_posts SET status = 'failed' WHERE id = ?
                ''', (post_id,))
                conn.commit()
                status = 'failed'
            
            conn.close()
            
            return {
                'post_id': post_id,
                'status': status,
                'published_time': datetime.now().isoformat() if success else None
            }
    
    def get_posts(self, platform: str = None, status: str = None) -> List[Dict[str, Any]]:
        """Get social media posts with optional filtering"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            query = '''
                SELECT p.id, p.account_id, p.platform, p.content, p.media_urls,
                       p.scheduled_time, p.published_time, p.status, p.engagement_metrics,
                       a.username
                FROM social_media_posts p
                JOIN social_media_accounts a ON p.account_id = a.id
                WHERE 1=1
            '''
            params = []
            
            if platform:
                query += ' AND p.platform = ?'
                params.append(platform)
            
            if status:
                query += ' AND p.status = ?'
                params.append(status)
            
            query += ' ORDER BY p.created_at DESC'
            
            cursor.execute(query, params)
            
            posts = []
            for row in cursor.fetchall():
                posts.append({
                    'id': row[0],
                    'account_id': row[1],
                    'platform': row[2],
                    'content': row[3],
                    'media_urls': json.loads(row[4] or '[]'),
                    'scheduled_time': row[5],
                    'published_time': row[6],
                    'status': row[7],
                    'engagement_metrics': json.loads(row[8] or '{}'),
                    'username': row[9]
                })
            
            conn.close()
            return posts
    
    def get_analytics(self, platform: str = None, days: int = 30) -> Dict[str, Any]:
        """Get social media analytics and metrics"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Get recent metrics
            query = '''
                SELECT platform, AVG(followers) as avg_followers, AVG(engagement_rate) as avg_engagement,
                       SUM(reach) as total_reach, SUM(impressions) as total_impressions,
                       SUM(clicks) as total_clicks, SUM(likes) as total_likes,
                       SUM(shares) as total_shares, SUM(comments) as total_comments
                FROM social_media_metrics
                WHERE date >= date('now', '-{} days')
            '''.format(days)
            
            if platform:
                query += ' AND platform = ?'
                cursor.execute(query + ' GROUP BY platform', (platform,))
            else:
                cursor.execute(query + ' GROUP BY platform')
            
            metrics = {}
            for row in cursor.fetchall():
                metrics[row[0]] = {
                    'followers': int(row[1] or 0),
                    'engagement_rate': round(row[2] or 0, 2),
                    'reach': int(row[3] or 0),
                    'impressions': int(row[4] or 0),
                    'clicks': int(row[5] or 0),
                    'likes': int(row[6] or 0),
                    'shares': int(row[7] or 0),
                    'comments': int(row[8] or 0)
                }
            
            # Get post performance
            cursor.execute('''
                SELECT COUNT(*) as total_posts,
                       SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_posts
                FROM social_media_posts
                WHERE created_at >= datetime('now', '-{} days')
            '''.format(days))
            post_stats = cursor.fetchone()
            
            conn.close()
            
            return {
                'metrics': metrics,
                'post_stats': {
                    'total_posts': post_stats[0],
                    'published_posts': post_stats[1],
                    'success_rate': round((post_stats[1] / max(post_stats[0], 1)) * 100, 1)
                },
                'period_days': days
            }
    
    def create_campaign(self, name: str, description: str, platforms: List[str],
                       start_date: date, end_date: date, budget: float = 0.0) -> Dict[str, Any]:
        """Create a new social media campaign"""
        campaign_id = str(uuid.uuid4())
        campaign = SocialMediaCampaign(
            id=campaign_id,
            name=name,
            description=description,
            platforms=platforms,
            start_date=start_date,
            end_date=end_date,
            budget=budget,
            status='active',
            created_at=datetime.now()
        )
        
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO social_media_campaigns 
                (id, name, description, platforms, start_date, end_date, budget, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
            ''', (campaign_id, name, description, json.dumps(platforms), 
                  start_date, end_date, budget))
            
            conn.commit()
            conn.close()
            
            return {
                'id': campaign_id,
                'name': name,
                'description': description,
                'platforms': platforms,
                'start_date': start_date.isoformat(),
                'end_date': end_date.isoformat(),
                'budget': budget,
                'status': 'active'
            }
    
    def update_campaign_status(self, campaign_id: str, status: str) -> Dict[str, Any]:
        """Update campaign status (active, paused, completed)"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                UPDATE social_media_campaigns 
                SET status = ? 
                WHERE id = ?
            ''', (status, campaign_id))
            
            conn.commit()
            
            return {'campaign_id': campaign_id, 'status': status, 'updated': True}
    
    def add_post_to_campaign(self, campaign_id: str, post_id: str) -> Dict[str, Any]:
        """Add a post to a campaign"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Get current posts
            cursor.execute('SELECT posts FROM social_media_campaigns WHERE id = ?', (campaign_id,))
            result = cursor.fetchone()
            
            if result:
                current_posts = json.loads(result[0]) if result[0] else []
                if post_id not in current_posts:
                    current_posts.append(post_id)
                    
                    cursor.execute('''
                        UPDATE social_media_campaigns 
                        SET posts = ? 
                        WHERE id = ?
                    ''', (json.dumps(current_posts), campaign_id))
                    
                    conn.commit()
                    
                return {'campaign_id': campaign_id, 'post_id': post_id, 'added': True}
            
            return {'error': 'Campaign not found'}
    
    def get_campaign_performance(self, campaign_id: str) -> Dict[str, Any]:
        """Get detailed performance metrics for a campaign"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Get campaign details
            cursor.execute('''
                SELECT name, platforms, budget, spent, posts, start_date, end_date
                FROM social_media_campaigns WHERE id = ?
            ''', (campaign_id,))
            
            campaign = cursor.fetchone()
            if not campaign:
                return {'error': 'Campaign not found'}
            
            posts = json.loads(campaign[4]) if campaign[4] else []
            
            # Calculate performance metrics
            total_engagement = 0
            total_reach = 0
            total_impressions = 0
            platform_performance = {}
            
            for post_id in posts:
                cursor.execute('''
                    SELECT platform, engagement_metrics 
                    FROM social_media_posts WHERE id = ?
                ''', (post_id,))
                
                post_data = cursor.fetchone()
                if post_data:
                    platform = post_data[0]
                    metrics = json.loads(post_data[1]) if post_data[1] else {}
                    
                    engagement = metrics.get('likes', 0) + metrics.get('comments', 0) + metrics.get('shares', 0)
                    reach = metrics.get('reach', 0)
                    impressions = metrics.get('impressions', 0)
                    
                    total_engagement += engagement
                    total_reach += reach
                    total_impressions += impressions
                    
                    if platform not in platform_performance:
                        platform_performance[platform] = {
                            'posts': 0, 'engagement': 0, 'reach': 0, 'impressions': 0
                        }
                    
                    platform_performance[platform]['posts'] += 1
                    platform_performance[platform]['engagement'] += engagement
                    platform_performance[platform]['reach'] += reach
                    platform_performance[platform]['impressions'] += impressions
            
            # Calculate ROI
            roi = ((total_reach * 0.01) - campaign[3]) / campaign[3] * 100 if campaign[3] > 0 else 0
            
            return {
                'campaign_id': campaign_id,
                'name': campaign[0],
                'platforms': json.loads(campaign[1]),
                'budget': campaign[2],
                'spent': campaign[3],
                'total_posts': len(posts),
                'total_engagement': total_engagement,
                'total_reach': total_reach,
                'total_impressions': total_impressions,
                'roi_percentage': round(roi, 2),
                'platform_performance': platform_performance,
                'engagement_rate': round(total_engagement / total_reach * 100, 2) if total_reach > 0 else 0
            }

    def get_campaigns(self) -> List[Dict[str, Any]]:
        """Get all social media campaigns"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT id, name, description, platforms, start_date, end_date,
                       budget, spent, status, created_at
                FROM social_media_campaigns
                ORDER BY created_at DESC
            ''')
            
            campaigns = []
            for row in cursor.fetchall():
                campaigns.append({
                    'id': row[0],
                    'name': row[1],
                    'description': row[2],
                    'platforms': json.loads(row[3]),
                    'start_date': row[4],
                    'end_date': row[5],
                    'budget': row[6],
                    'spent': row[7],
                    'status': row[8],
                    'created_at': row[9]
                })
            
            conn.close()
            return campaigns
    
    def enhanced_sentiment_analysis(self, texts: List[str], platform: str = None) -> Dict[str, Any]:
        """Enhanced sentiment analysis with keyword extraction and trend analysis"""
        results = []
        sentiment_counts = {'positive': 0, 'negative': 0, 'neutral': 0}
        all_keywords = []
        
        for text in texts:
            blob = TextBlob(text)
            sentiment_score = blob.sentiment.polarity
            
            # Determine sentiment
            if sentiment_score > 0.1:
                sentiment = 'positive'
            elif sentiment_score < -0.1:
                sentiment = 'negative'
            else:
                sentiment = 'neutral'
            
            sentiment_counts[sentiment] += 1
            
            # Extract keywords (nouns and adjectives)
            keywords = [word.lower() for word, pos in blob.tags if pos in ['NN', 'NNS', 'JJ', 'JJR', 'JJS']]
            all_keywords.extend(keywords)
            
            analysis = SentimentAnalysis(
                id=str(uuid.uuid4()),
                text=text,
                platform=platform or 'unknown',
                sentiment=sentiment,
                confidence=abs(sentiment_score),
                keywords=keywords[:5],  # Top 5 keywords
                analyzed_at=datetime.now()
            )
            
            results.append(asdict(analysis))
        
        # Calculate keyword frequency
        from collections import Counter
        keyword_frequency = Counter(all_keywords).most_common(10)
        
        # Calculate overall sentiment distribution
        total_texts = len(texts)
        sentiment_distribution = {
            sentiment: (count / total_texts * 100) if total_texts > 0 else 0
            for sentiment, count in sentiment_counts.items()
        }
        
        return {
            'individual_results': results,
            'summary': {
                'total_analyzed': total_texts,
                'sentiment_distribution': sentiment_distribution,
                'top_keywords': keyword_frequency,
                'overall_sentiment': max(sentiment_counts, key=sentiment_counts.get),
                'analyzed_at': datetime.now().isoformat()
            }
        }
    
    def social_listening_monitor(self, keywords: List[str], platforms: List[str] = None) -> Dict[str, Any]:
        """Monitor social media for specific keywords and analyze sentiment"""
        if platforms is None:
            platforms = ['twitter', 'facebook', 'instagram', 'linkedin']
        
        monitoring_results = {}
        
        for platform in platforms:
            platform_results = []
            
            # Simulate social media monitoring (in real implementation, this would use platform APIs)
            for keyword in keywords:
                # Generate mock social media posts mentioning the keyword
                mock_posts = self._generate_mock_social_posts(keyword, platform)
                
                # Analyze sentiment for each post
                for post in mock_posts:
                    blob = TextBlob(post['content'])
                    sentiment_score = blob.sentiment.polarity
                    
                    if sentiment_score > 0.1:
                        sentiment = 'positive'
                    elif sentiment_score < -0.1:
                        sentiment = 'negative'
                    else:
                        sentiment = 'neutral'
                    
                    post_analysis = {
                        'id': str(uuid.uuid4()),
                        'keyword': keyword,
                        'platform': platform,
                        'content': post['content'],
                        'author': post['author'],
                        'sentiment': sentiment,
                        'confidence': abs(sentiment_score),
                        'engagement': post['engagement'],
                        'created_at': post['created_at']
                    }
                    
                    platform_results.append(post_analysis)
            
            monitoring_results[platform] = platform_results
        
        # Store results in database
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            for platform, results in monitoring_results.items():
                for result in results:
                    cursor.execute('''
                        INSERT INTO social_listening_results 
                        (id, keyword, platform, content, author, sentiment, confidence, engagement, created_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (result['id'], result['keyword'], result['platform'], result['content'],
                          result['author'], result['sentiment'], result['confidence'], 
                          result['engagement'], result['created_at']))
            
            conn.commit()
        
        return {
            'monitoring_results': monitoring_results,
            'summary': self._generate_listening_summary(monitoring_results),
            'monitored_keywords': keywords,
            'monitored_platforms': platforms,
            'timestamp': datetime.now().isoformat()
        }
    
    def _generate_mock_social_posts(self, keyword: str, platform: str) -> List[Dict[str, Any]]:
        """Generate mock social media posts for testing purposes"""
        templates = [
            f"Just tried {keyword} and it's amazing! Highly recommend it.",
            f"Not impressed with {keyword}. Expected better quality.",
            f"Anyone else using {keyword}? What's your experience?",
            f"{keyword} has changed my life! Thank you for this product.",
            f"Disappointed with {keyword}. Customer service was terrible.",
            f"Love the new features in {keyword}! Great update.",
            f"{keyword} is okay, nothing special but does the job.",
            f"Been using {keyword} for months now. Still happy with it.",
            f"Thinking about switching from {keyword} to something else.",
            f"{keyword} exceeded my expectations! Will buy again."
        ]
        
        posts = []
        for i in range(random.randint(3, 8)):
            content = random.choice(templates)
            posts.append({
                'content': content,
                'author': f"user_{random.randint(1000, 9999)}",
                'engagement': random.randint(5, 500),
                'created_at': datetime.now().isoformat()
            })
        
        return posts
    
    def _generate_listening_summary(self, monitoring_results: Dict[str, List]) -> Dict[str, Any]:
        """Generate summary statistics for social listening results"""
        total_mentions = 0
        sentiment_counts = {'positive': 0, 'negative': 0, 'neutral': 0}
        platform_mentions = {}
        
        for platform, results in monitoring_results.items():
            platform_mentions[platform] = len(results)
            total_mentions += len(results)
            
            for result in results:
                sentiment_counts[result['sentiment']] += 1
        
        return {
            'total_mentions': total_mentions,
            'sentiment_breakdown': sentiment_counts,
            'platform_breakdown': platform_mentions,
            'sentiment_percentage': {
                sentiment: (count / total_mentions * 100) if total_mentions > 0 else 0
                for sentiment, count in sentiment_counts.items()
            }
        }

    def get_listening_results(self, keyword: str = None, platform: str = None, 
                             sentiment: str = None, days: int = 7) -> Dict[str, Any]:
        """Get social listening results with filtering options"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Build query with filters
            query = '''
                SELECT id, keyword, platform, content, author, sentiment, confidence, engagement, created_at
                FROM social_listening_results
                WHERE created_at >= datetime('now', '-{} days')
            '''.format(days)
            
            params = []
            
            if keyword:
                query += ' AND keyword LIKE ?'
                params.append(f'%{keyword}%')
            
            if platform:
                query += ' AND platform = ?'
                params.append(platform)
            
            if sentiment:
                query += ' AND sentiment = ?'
                params.append(sentiment)
            
            query += ' ORDER BY created_at DESC LIMIT 100'
            
            cursor.execute(query, params)
            results = cursor.fetchall()
            
            listening_results = []
            for row in results:
                listening_results.append({
                    'id': row[0],
                    'keyword': row[1],
                    'platform': row[2],
                    'content': row[3],
                    'author': row[4],
                    'sentiment': row[5],
                    'confidence': row[6],
                    'engagement': row[7],
                    'created_at': row[8]
                })
            
            return {
                'results': listening_results,
                'total_count': len(listening_results),
                'filters_applied': {
                    'keyword': keyword,
                    'platform': platform,
                    'sentiment': sentiment,
                    'days': days
                }
            }

    def analyze_sentiment(self, keyword: str, platform: str = None) -> Dict[str, Any]:
        # Simulate social listening data
        sample_texts = [
            f"Love the new {keyword} features! Amazing work!",
            f"Not impressed with {keyword} lately. Could be better.",
            f"{keyword} is okay, nothing special though.",
            f"Absolutely fantastic {keyword} experience today!",
            f"Having issues with {keyword}. Very frustrating.",
            f"{keyword} works well for my needs. Satisfied.",
            f"Outstanding {keyword} quality! Highly recommend!",
            f"Disappointed with {keyword}. Expected more.",
            f"{keyword} is decent but has room for improvement.",
            f"Excellent {keyword} service! Will use again!"
        ]
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        sentiments = []
        sentiment_counts = {'positive': 0, 'negative': 0, 'neutral': 0}
        
        for i, text in enumerate(sample_texts):
            # Use TextBlob for sentiment analysis
            blob = TextBlob(text)
            polarity = blob.sentiment.polarity
            
            if polarity > 0.1:
                sentiment = 'positive'
            elif polarity < -0.1:
                sentiment = 'negative'
            else:
                sentiment = 'neutral'
            
            sentiment_counts[sentiment] += 1
            confidence = abs(polarity)
            
            sentiment_id = f"sentiment_{int(time.time())}_{i}"
            
            # Store sentiment analysis
            cursor.execute('''
                INSERT INTO sentiment_analysis 
                (id, platform, keyword, text, sentiment, confidence, engagement, author)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (sentiment_id, platform or 'twitter', keyword, text, sentiment, 
                  confidence, random.randint(1, 100), f"user_{i+1}"))
            
            sentiments.append({
                'id': sentiment_id,
                'text': text,
                'sentiment': sentiment,
                'confidence': round(confidence, 2),
                'engagement': random.randint(1, 100),
                'author': f"user_{i+1}"
            })
        
        conn.commit()
        conn.close()
        
        total = len(sentiments)
        sentiment_summary = {
            'positive': round((sentiment_counts['positive'] / total) * 100, 1),
            'negative': round((sentiment_counts['negative'] / total) * 100, 1),
            'neutral': round((sentiment_counts['neutral'] / total) * 100, 1)
        }
        
        return {
            'keyword': keyword,
            'platform': platform or 'all',
            'total_mentions': total,
            'sentiment_breakdown': sentiment_summary,
            'recent_mentions': sentiments[:5],
            'overall_sentiment': max(sentiment_counts, key=sentiment_counts.get)
        }
    
    def get_roi_metrics(self, campaign_id: str = None) -> Dict[str, Any]:
        """Calculate ROI metrics for social media campaigns"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            if campaign_id:
                cursor.execute('''
                    SELECT budget, spent, metrics FROM social_media_campaigns WHERE id = ?
                ''', (campaign_id,))
                result = cursor.fetchone()
                
                if not result:
                    raise ValueError("Campaign not found")
                
                budget, spent, metrics = result
                campaign_metrics = json.loads(metrics or '{}')
                
                # Calculate ROI based on engagement and conversions
                engagement = campaign_metrics.get('total_engagement', 0)
                conversions = campaign_metrics.get('conversions', 0)
                revenue = conversions * 50  # Assume $50 per conversion
                
                roi = ((revenue - spent) / max(spent, 1)) * 100 if spent > 0 else 0
                
                conn.close()
                
                return {
                    'campaign_id': campaign_id,
                    'budget': budget,
                    'spent': spent,
                    'revenue': revenue,
                    'roi_percentage': round(roi, 2),
                    'conversions': conversions,
                    'cost_per_conversion': round(spent / max(conversions, 1), 2),
                    'engagement': engagement
                }
            else:
                # Overall ROI across all campaigns
                cursor.execute('''
                    SELECT SUM(budget) as total_budget, SUM(spent) as total_spent,
                           COUNT(*) as total_campaigns
                    FROM social_media_campaigns
                ''')
                
                result = cursor.fetchone()
                total_budget, total_spent, total_campaigns = result
                
                # Simulate overall metrics
                total_conversions = random.randint(50, 200)
                total_revenue = total_conversions * 50
                overall_roi = ((total_revenue - (total_spent or 0)) / max(total_spent or 1, 1)) * 100
                
                conn.close()
                
                return {
                    'total_campaigns': total_campaigns,
                    'total_budget': total_budget or 0,
                    'total_spent': total_spent or 0,
                    'total_revenue': total_revenue,
                    'overall_roi': round(overall_roi, 2),
                    'total_conversions': total_conversions,
                    'average_cost_per_conversion': round((total_spent or 0) / max(total_conversions, 1), 2)
                }
    
    def _simulate_publish(self, platform: str, content: str, media_urls: List[str]) -> bool:
        """Simulate publishing to social media platform"""
        # In real implementation, this would use platform APIs
        # For now, simulate with 90% success rate
        return random.random() > 0.1
    
    def update_metrics(self, platform: str, metrics: Dict[str, int]):
        """Update social media metrics for a platform"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO social_media_metrics 
                (platform, followers, following, posts_count, engagement_rate, 
                 reach, impressions, clicks, shares, comments, likes, date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'))
            ''', (
                platform,
                metrics.get('followers', 0),
                metrics.get('following', 0),
                metrics.get('posts_count', 0),
                metrics.get('engagement_rate', 0.0),
                metrics.get('reach', 0),
                metrics.get('impressions', 0),
                metrics.get('clicks', 0),
                metrics.get('shares', 0),
                metrics.get('comments', 0),
                metrics.get('likes', 0)
            ))
            
            conn.commit()
            conn.close()
            
            return {'status': 'success', 'platform': platform}