import numpy as np
import pandas as pd
import json
import pickle
import os
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Any, Optional
import sqlite3
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_squared_error, accuracy_score, classification_report
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
import joblib
import logging
from utils.database import get_db_connection
from utils.validation import validate_seo_data, ValidationError

logger = logging.getLogger(__name__)

class AIEngineService:
    """
    AI Engine Service for SEO - Self-learning machine learning system
    """
    
    def __init__(self, db_path: str = "seo_ai_database.db"):
        self.db_path = db_path
        self.models_dir = "ai_models"
        self.data_dir = "ai_data"
        
        # Create directories if they don't exist
        os.makedirs(self.models_dir, exist_ok=True)
        os.makedirs(self.data_dir, exist_ok=True)
        
        # Initialize database
        self._init_database()
        
        # Initialize models
        self.models = {}
        self.scalers = {}
        self.encoders = {}
        
        # Load existing models
        self._load_models()
        
        # Initialize feature engineering
        self.tfidf_vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        
        logger.info("AI Engine Service initialized successfully")
    
    def _init_database(self):
        """Initialize the database with required tables"""
        with get_db_connection(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Create tables for different types of data
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS keyword_performance (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    keyword TEXT NOT NULL,
                    search_volume INTEGER,
                    difficulty REAL,
                    cpc REAL,
                    ranking_position INTEGER,
                    organic_traffic INTEGER,
                    conversion_rate REAL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    domain TEXT,
                    page_url TEXT
                )
            ''')
            
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS content_optimization (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    url TEXT NOT NULL,
                    target_keyword TEXT,
                    content_score REAL,
                    word_count INTEGER,
                    keyword_density REAL,
                    title_optimization BOOLEAN,
                    h1_optimization BOOLEAN,
                    meta_optimization BOOLEAN,
                    internal_links INTEGER,
                    external_links INTEGER,
                    page_speed REAL,
                    mobile_friendly BOOLEAN,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    actual_ranking_change INTEGER,
                    traffic_change REAL
                )
            ''')
            
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS backlink_analysis (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    domain TEXT NOT NULL,
                    total_backlinks INTEGER,
                    referring_domains INTEGER,
                    domain_authority REAL,
                    backlink_health TEXT,
                    anchor_text_diversity REAL,
                    spam_score REAL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    ranking_impact REAL
                )
            ''')
            
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS technical_seo (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    url TEXT NOT NULL,
                    technical_score REAL,
                    page_speed_score REAL,
                    mobile_score REAL,
                    security_score REAL,
                    accessibility_score REAL,
                    structured_data_score REAL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    performance_impact REAL
                )
            ''')
            
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS model_performance (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    model_name TEXT NOT NULL,
                    model_type TEXT,
                    accuracy REAL,
                    mse REAL,
                    training_date DATETIME,
                    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
                    training_samples INTEGER,
                    version TEXT
                )
            ''')
            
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
            
            # Create keyword training data table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS keyword_training_data (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    keyword TEXT NOT NULL,
                    search_volume INTEGER,
                    difficulty REAL,
                    cpc REAL,
                    organic_traffic INTEGER,
                    conversion_rate REAL,
                    domain TEXT,
                    actual_ranking INTEGER,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    features_json TEXT,
                    target_value REAL
                )
            ''')
            
            # Create content optimization training data table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS content_training_data (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    content_score INTEGER,
                    word_count INTEGER,
                    keyword_density REAL,
                    title_optimized BOOLEAN,
                    h1_optimized BOOLEAN,
                    meta_optimized BOOLEAN,
                    internal_links INTEGER,
                    external_links INTEGER,
                    page_speed INTEGER,
                    mobile_friendly BOOLEAN,
                    actual_ranking_change INTEGER,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    features_json TEXT,
                    target_value REAL
                )
            ''')
            
            # Create model versions table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS model_versions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    model_name TEXT NOT NULL,
                    version TEXT NOT NULL,
                    metrics_json TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    is_active BOOLEAN DEFAULT 1,
                    model_path TEXT
                )
            ''')
            
            conn.commit()
        logger.info("Database initialized successfully")
    
    def _load_models(self):
        """Load existing trained models"""
        model_files = {
            'keyword_ranking_predictor': 'keyword_ranking_model.pkl',
            'content_optimization_predictor': 'content_optimization_model.pkl',
            'backlink_impact_predictor': 'backlink_impact_model.pkl',
            'technical_seo_predictor': 'technical_seo_model.pkl',
            'traffic_predictor': 'traffic_prediction_model.pkl',
            'conversion_predictor': 'conversion_prediction_model.pkl'
        }
        
        for model_name, filename in model_files.items():
            model_path = os.path.join(self.models_dir, filename)
            if os.path.exists(model_path):
                try:
                    self.models[model_name] = joblib.load(model_path)
                    logger.info(f"Loaded model: {model_name}")
                except Exception as e:
                    logger.error(f"Error loading model {model_name}: {e}")
    
    def collect_training_data(self, data_type: str, data: Dict[str, Any]):
        """Collect training data for model improvement with validation"""
        try:
            # Validate input data
            validated_data = validate_seo_data(data, data_type)
            
            with get_db_connection(self.db_path) as conn:
                cursor = conn.cursor()
                
                if data_type == 'keyword_performance':
                    cursor.execute('''
                        INSERT INTO keyword_performance 
                        (keyword, search_volume, difficulty, cpc, ranking_position, 
                         organic_traffic, conversion_rate, domain, page_url)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        validated_data.get('keyword'),
                        validated_data.get('search_volume'),
                        validated_data.get('difficulty'),
                        validated_data.get('cpc'),
                        validated_data.get('ranking_position'),
                        validated_data.get('organic_traffic'),
                        validated_data.get('conversion_rate'),
                        validated_data.get('domain'),
                        validated_data.get('page_url')
                    ))
                
                elif data_type == 'content_optimization':
                    cursor.execute('''
                        INSERT INTO content_optimization 
                        (url, target_keyword, content_score, word_count, keyword_density,
                         title_optimization, h1_optimization, meta_optimization,
                         internal_links, external_links, page_speed, mobile_friendly)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        validated_data.get('url'),
                        validated_data.get('target_keyword'),
                        validated_data.get('content_score'),
                        validated_data.get('word_count'),
                        validated_data.get('keyword_density'),
                        validated_data.get('title_optimization'),
                        validated_data.get('h1_optimization'),
                        validated_data.get('meta_optimization'),
                        validated_data.get('internal_links'),
                        validated_data.get('external_links'),
                        validated_data.get('page_speed'),
                        validated_data.get('mobile_friendly')
                    ))
                
                elif data_type == 'backlink_analysis':
                    cursor.execute('''
                        INSERT INTO backlink_analysis 
                        (domain, total_backlinks, referring_domains, domain_authority,
                         backlink_health, anchor_text_diversity, spam_score)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        validated_data.get('domain'),
                        validated_data.get('total_backlinks'),
                        validated_data.get('referring_domains'),
                        validated_data.get('domain_authority'),
                        validated_data.get('backlink_health'),
                        validated_data.get('anchor_text_diversity'),
                        validated_data.get('spam_score')
                    ))
                
                elif data_type == 'technical_seo':
                    cursor.execute('''
                        INSERT INTO technical_seo 
                        (url, technical_score, page_speed_score, mobile_score,
                         security_score, accessibility_score, structured_data_score)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        validated_data.get('url'),
                        validated_data.get('technical_score'),
                        validated_data.get('page_speed_score'),
                        validated_data.get('mobile_score'),
                        validated_data.get('security_score'),
                        validated_data.get('accessibility_score'),
                        validated_data.get('structured_data_score')
                    ))
                
                conn.commit()
                logger.info(f"Training data collected for {data_type}")
                
        except ValidationError as e:
            logger.error(f"Validation error in collect_training_data: {e}")
            raise
        except Exception as e:
            logger.error(f"Error collecting training data: {e}")
    
    def train_keyword_ranking_model(self):
        """Train model to predict keyword ranking positions"""
        try:
            with get_db_connection(self.db_path) as conn:
                df = pd.read_sql_query('''
                    SELECT keyword, search_volume, difficulty, cpc, 
                           organic_traffic, conversion_rate, ranking_position
                    FROM keyword_performance 
                    WHERE ranking_position IS NOT NULL
            ''', conn)
            conn.close()
            
            if len(df) < 50:  # Need minimum data
                logger.warning("Insufficient data for keyword ranking model training")
                return False
            
            # Feature engineering
            df['keyword_length'] = df['keyword'].str.len()
            df['word_count'] = df['keyword'].str.split().str.len()
            
            # Prepare features
            features = ['search_volume', 'difficulty', 'cpc', 'organic_traffic', 
                       'conversion_rate', 'keyword_length', 'word_count']
            X = df[features].fillna(0)
            y = df['ranking_position']
            
            # Train model
            model = RandomForestRegressor(n_estimators=100, random_state=42)
            model.fit(X, y)
            
            # Evaluate model
            y_pred = model.predict(X)
            mse = mean_squared_error(y, y_pred)
            
            # Save model
            model_path = os.path.join(self.models_dir, 'keyword_ranking_model.pkl')
            joblib.dump(model, model_path)
            self.models['keyword_ranking_predictor'] = model
            
            # Save performance metrics
            self._save_model_performance('keyword_ranking_predictor', 'regression', 
                                       None, mse, len(df))
            
            logger.info(f"Keyword ranking model trained successfully. MSE: {mse:.2f}")
            return True
            
        except Exception as e:
            logger.error(f"Error training keyword ranking model: {e}")
            return False
    
    def train_content_optimization_model(self):
        """Train model to predict content optimization effectiveness"""
        try:
            with get_db_connection(self.db_path) as conn:
                df = pd.read_sql_query('''
                    SELECT content_score, word_count, keyword_density,
                           title_optimization, h1_optimization, meta_optimization,
                           internal_links, external_links, page_speed, mobile_friendly,
                           actual_ranking_change
                    FROM content_optimization 
                    WHERE actual_ranking_change IS NOT NULL
                ''', conn)
            
            if len(df) < 30:
                logger.warning("Insufficient data for content optimization model training")
                return False
            
            # Prepare features
            features = ['content_score', 'word_count', 'keyword_density',
                       'title_optimization', 'h1_optimization', 'meta_optimization',
                       'internal_links', 'external_links', 'page_speed', 'mobile_friendly']
            
            X = df[features].fillna(0)
            y = df['actual_ranking_change']
            
            # Train model
            model = RandomForestRegressor(n_estimators=100, random_state=42)
            model.fit(X, y)
            
            # Evaluate model
            y_pred = model.predict(X)
            mse = mean_squared_error(y, y_pred)
            
            # Save model
            model_path = os.path.join(self.models_dir, 'content_optimization_model.pkl')
            joblib.dump(model, model_path)
            self.models['content_optimization_predictor'] = model
            
            # Save performance metrics
            self._save_model_performance('content_optimization_predictor', 'regression', 
                                       None, mse, len(df))
            
            logger.info(f"Content optimization model trained successfully. MSE: {mse:.2f}")
            return True
            
        except Exception as e:
            logger.error(f"Error training content optimization model: {e}")
            return False
    
    def predict_keyword_ranking(self, keyword_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict ranking position for a keyword"""
        try:
            if 'keyword_ranking_predictor' not in self.models:
                return {'error': 'Model not trained yet'}
            
            model = self.models['keyword_ranking_predictor']
            
            # Prepare features
            features = np.array([[
                keyword_data.get('search_volume', 0),
                keyword_data.get('difficulty', 0),
                keyword_data.get('cpc', 0),
                keyword_data.get('organic_traffic', 0),
                keyword_data.get('conversion_rate', 0),
                len(keyword_data.get('keyword', '')),
                len(keyword_data.get('keyword', '').split())
            ]])
            
            # Make prediction
            predicted_ranking = model.predict(features)[0]
            confidence = self._calculate_prediction_confidence(model, features)
            
            return {
                'predicted_ranking': int(predicted_ranking),
                'confidence': confidence,
                'recommendations': self._generate_keyword_recommendations(keyword_data, predicted_ranking)
            }
            
        except Exception as e:
            logger.error(f"Error predicting keyword ranking: {e}")
            return {'error': str(e)}
    
    def predict_content_optimization_impact(self, content_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict the impact of content optimization"""
        try:
            if 'content_optimization_predictor' not in self.models:
                return {'error': 'Model not trained yet'}
            
            model = self.models['content_optimization_predictor']
            
            # Prepare features
            features = np.array([[
                content_data.get('content_score', 0),
                content_data.get('word_count', 0),
                content_data.get('keyword_density', 0),
                content_data.get('title_optimization', False),
                content_data.get('h1_optimization', False),
                content_data.get('meta_optimization', False),
                content_data.get('internal_links', 0),
                content_data.get('external_links', 0),
                content_data.get('page_speed', 0),
                content_data.get('mobile_friendly', False)
            ]])
            
            # Make prediction
            predicted_impact = model.predict(features)[0]
            confidence = self._calculate_prediction_confidence(model, features)
            
            return {
                'predicted_ranking_change': int(predicted_impact),
                'confidence': confidence,
                'optimization_suggestions': self._generate_optimization_suggestions(content_data, predicted_impact)
            }
            
        except Exception as e:
            logger.error(f"Error predicting content optimization impact: {e}")
            return {'error': str(e)}
    
    def analyze_seo_patterns(self, domain: str) -> Dict[str, Any]:
        """Analyze SEO patterns and trends for a domain"""
        try:
            with get_db_connection(self.db_path) as conn:
                # Get keyword performance data
                keyword_df = pd.read_sql_query('''
                    SELECT keyword, search_volume, difficulty, ranking_position, 
                           organic_traffic, timestamp
                    FROM keyword_performance 
                    WHERE domain = ?
                    ORDER BY timestamp DESC
                ''', conn, params=(domain,))
                
                # Get content optimization data
                content_df = pd.read_sql_query('''
                     SELECT content_score, word_count, keyword_density, 
                            actual_ranking_change, timestamp
                     FROM content_optimization 
                     WHERE url LIKE ?
                     ORDER BY timestamp DESC
                 ''', conn, params=(f'%{domain}%',))
            
            if len(keyword_df) == 0 and len(content_df) == 0:
                return {'error': 'No data available for analysis'}
            
            patterns = {
                'keyword_performance_trends': self._analyze_keyword_trends(keyword_df),
                'content_optimization_effectiveness': self._analyze_content_effectiveness(content_df),
                'recommended_actions': self._generate_pattern_based_recommendations(keyword_df, content_df)
            }
            
            return patterns
            
        except Exception as e:
            logger.error(f"Error analyzing SEO patterns: {e}")
            return {'error': str(e)}
    
    def _calculate_prediction_confidence(self, model, features: np.ndarray) -> float:
        """Calculate prediction confidence using model's feature importance"""
        try:
            if hasattr(model, 'feature_importances_'):
                # Use feature importance as a proxy for confidence
                importance_score = np.mean(model.feature_importances_)
                return min(importance_score * 100, 95.0)  # Cap at 95%
            else:
                return 75.0  # Default confidence
        except:
            return 75.0
    
    def _generate_keyword_recommendations(self, keyword_data: Dict[str, Any], predicted_ranking: float) -> List[str]:
        """Generate keyword optimization recommendations"""
        recommendations = []
        
        if predicted_ranking > 10:
            recommendations.append("Focus on long-tail keyword variations")
            recommendations.append("Improve content depth and quality")
            recommendations.append("Build more relevant backlinks")
        
        if keyword_data.get('difficulty', 0) > 70:
            recommendations.append("Consider targeting less competitive keywords")
            recommendations.append("Focus on local SEO opportunities")
        
        if keyword_data.get('search_volume', 0) < 100:
            recommendations.append("Target higher search volume keywords")
            recommendations.append("Explore related keyword opportunities")
        
        return recommendations
    
    def _generate_optimization_suggestions(self, content_data: Dict[str, Any], predicted_impact: float) -> List[str]:
        """Generate content optimization suggestions"""
        suggestions = []
        
        if content_data.get('content_score', 0) < 70:
            suggestions.append("Improve content quality and depth")
            suggestions.append("Optimize keyword usage and density")
        
        if content_data.get('word_count', 0) < 1000:
            suggestions.append("Increase content length for better ranking")
        
        if not content_data.get('title_optimization', False):
            suggestions.append("Optimize title tag with target keyword")
        
        if not content_data.get('h1_optimization', False):
            suggestions.append("Include target keyword in H1 tag")
        
        if content_data.get('page_speed', 0) < 80:
            suggestions.append("Improve page loading speed")
        
        return suggestions
    
    def _analyze_keyword_trends(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze keyword performance trends"""
        if len(df) == 0:
            return {}
        
        trends = {
            'total_keywords': len(df),
            'average_ranking': df['ranking_position'].mean(),
            'top_performing_keywords': df.nsmallest(5, 'ranking_position')[['keyword', 'ranking_position', 'organic_traffic']].to_dict('records'),
            'improvement_opportunities': df[df['ranking_position'] > 10].nlargest(5, 'search_volume')[['keyword', 'search_volume', 'ranking_position']].to_dict('records')
        }
        
        return trends
    
    def _analyze_content_effectiveness(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze content optimization effectiveness"""
        if len(df) == 0:
            return {}
        
        effectiveness = {
            'average_content_score': df['content_score'].mean(),
            'optimization_success_rate': len(df[df['actual_ranking_change'] > 0]) / len(df) * 100,
            'best_performing_content': df.nlargest(3, 'actual_ranking_change')[['content_score', 'word_count', 'actual_ranking_change']].to_dict('records')
        }
        
        return effectiveness
    
    def _generate_pattern_based_recommendations(self, keyword_df: pd.DataFrame, content_df: pd.DataFrame) -> List[str]:
        """Generate recommendations based on pattern analysis"""
        recommendations = []
        
        if len(keyword_df) > 0:
            avg_ranking = keyword_df['ranking_position'].mean()
            if avg_ranking > 15:
                recommendations.append("Focus on improving rankings for existing keywords")
            
            low_volume_keywords = keyword_df[keyword_df['search_volume'] < 100]
            if len(low_volume_keywords) > len(keyword_df) * 0.5:
                recommendations.append("Target higher search volume keywords")
        
        if len(content_df) > 0:
            avg_content_score = content_df['content_score'].mean()
            if avg_content_score < 70:
                recommendations.append("Improve overall content quality and optimization")
            
            success_rate = len(content_df[content_df['actual_ranking_change'] > 0]) / len(content_df)
            if success_rate < 0.6:
                recommendations.append("Review and improve content optimization strategies")
        
        return recommendations
    
    def _save_model_performance(self, model_name: str, model_type: str, accuracy: float, mse: float, samples: int):
        """Save model performance metrics"""
        try:
            with get_db_connection(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute('''
                    INSERT OR REPLACE INTO model_performance 
                    (model_name, model_type, accuracy, mse, training_date, training_samples, version)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    model_name,
                    model_type,
                    accuracy,
                    mse,
                    datetime.now(),
                    samples,
                    '1.0'
                ))
                
                conn.commit()
            
        except Exception as e:
            logger.error(f"Error saving model performance: {e}")
    
    def get_model_performance(self) -> Dict[str, Any]:
        """Get performance metrics for all trained models"""
        try:
            with get_db_connection(self.db_path) as conn:
                df = pd.read_sql_query('''
                    SELECT model_name, model_type, accuracy, mse, training_date, 
                           last_updated, training_samples, version
                    FROM model_performance
                    ORDER BY last_updated DESC
                ''', conn)
            
            return {
                'models': df.to_dict('records'),
                'total_models': len(df),
                'last_training': df['last_updated'].max() if len(df) > 0 else None
            }
            
        except Exception as e:
            logger.error(f"Error getting model performance: {e}")
            return {'error': str(e)}
    
    def retrain_all_models(self) -> Dict[str, bool]:
        """Retrain all models with latest data"""
        results = {
            'keyword_ranking_model': self.train_keyword_ranking_model(),
            'content_optimization_model': self.train_content_optimization_model()
        }
        
        logger.info(f"Model retraining completed: {results}")
        return results
    
    def get_ai_insights(self, domain: str) -> Dict[str, Any]:
        """Get comprehensive AI insights for a domain"""
        try:
            # Get model performance
            model_performance = self.get_model_performance()
            
            # Analyze patterns
            patterns = self.analyze_seo_patterns(domain)
            
            # Get recent predictions
            with get_db_connection(self.db_path) as conn:
                recent_predictions = pd.read_sql_query('''
                    SELECT model_name, prediction, confidence, accuracy, timestamp
                    FROM predictions
                    WHERE input_data LIKE ?
                    ORDER BY timestamp DESC
                    LIMIT 10
                ''', conn, params=(f'%{domain}%',))
            
            insights = {
                'model_performance': model_performance,
                'seo_patterns': patterns,
                'recent_predictions': recent_predictions.to_dict('records') if len(recent_predictions) > 0 else [],
                'ai_recommendations': self._generate_ai_recommendations(patterns, model_performance),
                'learning_progress': self._calculate_learning_progress()
            }
            
            return insights
            
        except Exception as e:
            logger.error(f"Error getting AI insights: {e}")
            return {'error': str(e)}
    
    def _generate_ai_recommendations(self, patterns: Dict[str, Any], model_performance: Dict[str, Any]) -> List[str]:
        """Generate AI-powered recommendations"""
        recommendations = []
        
        # Model-based recommendations
        if model_performance.get('total_models', 0) < 3:
            recommendations.append("Continue collecting data to improve AI model accuracy")
        
        # Pattern-based recommendations
        if 'keyword_performance_trends' in patterns:
            trends = patterns['keyword_performance_trends']
            if trends.get('average_ranking', 0) > 15:
                recommendations.append("AI suggests focusing on improving existing keyword rankings")
        
        if 'content_optimization_effectiveness' in patterns:
            effectiveness = patterns['content_optimization_effectiveness']
            if effectiveness.get('optimization_success_rate', 0) < 60:
                recommendations.append("AI recommends reviewing content optimization strategies")
        
        return recommendations
    
    def _calculate_learning_progress(self) -> Dict[str, Any]:
        """Calculate the learning progress of the AI system"""
        try:
            with get_db_connection(self.db_path) as conn:
                # Count total data points
                total_keywords = pd.read_sql_query('SELECT COUNT(*) as count FROM keyword_performance', conn).iloc[0]['count']
                total_content = pd.read_sql_query('SELECT COUNT(*) as count FROM content_optimization', conn).iloc[0]['count']
                total_backlinks = pd.read_sql_query('SELECT COUNT(*) as count FROM backlink_analysis', conn).iloc[0]['count']
                total_technical = pd.read_sql_query('SELECT COUNT(*) as count FROM technical_seo', conn).iloc[0]['count']
                
                # Calculate prediction accuracy
                predictions = pd.read_sql_query('SELECT AVG(accuracy) as avg_accuracy FROM predictions WHERE accuracy IS NOT NULL', conn)
                avg_accuracy = predictions.iloc[0]['avg_accuracy'] if len(predictions) > 0 else 0
            
            total_data_points = total_keywords + total_content + total_backlinks + total_technical
            
            return {
                'total_data_points': total_data_points,
                'data_distribution': {
                    'keywords': total_keywords,
                    'content': total_content,
                    'backlinks': total_backlinks,
                    'technical': total_technical
                },
                'prediction_accuracy': avg_accuracy,
                'learning_stage': 'beginner' if total_data_points < 100 else 'intermediate' if total_data_points < 500 else 'advanced'
            }
            
        except Exception as e:
            logger.error(f"Error calculating learning progress: {e}")
            return {'error': str(e)}
