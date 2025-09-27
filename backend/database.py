import sqlite3
import json
from datetime import datetime

class SEODatabase:
    def __init__(self, db_path='seo_data.db'):
        self.db_path = db_path
        self.init_database()
    
    def get_connection(self):
        return sqlite3.connect(self.db_path)
    
    def init_database(self):
        """Initialize database with required tables"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Keywords table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS keywords (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                keyword TEXT UNIQUE NOT NULL,
                volume INTEGER,
                difficulty INTEGER,
                cpc REAL,
                trend TEXT,
                related_keywords TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Competitors table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS competitors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                domain TEXT UNIQUE NOT NULL,
                organic_traffic INTEGER,
                organic_keywords INTEGER,
                backlinks INTEGER,
                domain_rating INTEGER,
                top_keywords TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Site audits table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS site_audits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT NOT NULL,
                crawled_pages INTEGER,
                total_issues INTEGER,
                errors INTEGER,
                warnings INTEGER,
                notices INTEGER,
                health_score INTEGER,
                issues TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create model performance table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS model_performance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model_name TEXT NOT NULL,
                model_type TEXT NOT NULL,
                accuracy REAL,
                mse REAL,
                training_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                training_samples INTEGER,
                version TEXT
            )
        ''')
        
        # Create predictions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model_name TEXT NOT NULL,
                input_data TEXT,
                prediction REAL,
                confidence REAL,
                actual_result REAL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                accuracy REAL
            )
        ''')
        
        # Create indexes for better performance
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_keywords_keyword ON keywords(keyword)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_competitors_domain ON competitors(domain)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_audits_url ON site_audits(url)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_audits_created ON site_audits(created_at)')
        
        conn.commit()
        conn.close()
    
    def insert_keyword(self, keyword_data):
        """Insert or update keyword data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO keywords 
            (keyword, volume, difficulty, cpc, trend, related_keywords, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            keyword_data['keyword'],
            keyword_data['volume'],
            keyword_data['difficulty'],
            keyword_data['cpc'],
            json.dumps(keyword_data['trend']),
            json.dumps(keyword_data['related_keywords']),
            datetime.now().isoformat()
        ))
        
        conn.commit()
        conn.close()
    
    def get_keyword(self, keyword):
        """Get keyword data by keyword"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM keywords WHERE keyword = ?', (keyword,))
        result = cursor.fetchone()
        conn.close()
        
        if result:
            return {
                'id': result[0],
                'keyword': result[1],
                'volume': result[2],
                'difficulty': result[3],
                'cpc': result[4],
                'trend': json.loads(result[5]),
                'related_keywords': json.loads(result[6]),
                'created_at': result[7],
                'updated_at': result[8]
            }
        return None
    
    def insert_competitor(self, competitor_data):
        """Insert or update competitor data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO competitors 
            (domain, organic_traffic, organic_keywords, backlinks, domain_rating, top_keywords, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            competitor_data['domain'],
            competitor_data['organic_traffic'],
            competitor_data['organic_keywords'],
            competitor_data['backlinks'],
            competitor_data['domain_rating'],
            json.dumps(competitor_data['top_keywords']),
            datetime.now().isoformat()
        ))
        
        conn.commit()
        conn.close()
    
    def get_competitor(self, domain):
        """Get competitor data by domain"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM competitors WHERE domain = ?', (domain,))
        result = cursor.fetchone()
        conn.close()
        
        if result:
            return {
                'id': result[0],
                'domain': result[1],
                'organic_traffic': result[2],
                'organic_keywords': result[3],
                'backlinks': result[4],
                'domain_rating': result[5],
                'top_keywords': json.loads(result[6]),
                'created_at': result[7],
                'updated_at': result[8]
            }
        return None
    
    def insert_site_audit(self, audit_data):
        """Insert site audit data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO site_audits 
            (url, crawled_pages, total_issues, errors, warnings, notices, health_score, issues)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            audit_data['url'],
            audit_data['crawled_pages'],
            audit_data['total_issues'],
            audit_data['errors'],
            audit_data['warnings'],
            audit_data['notices'],
            audit_data['health_score'],
            json.dumps(audit_data['issues'])
        ))
        
        conn.commit()
        conn.close()