import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import sqlite3
import pandas as pd
import numpy as np
from .ai_engine_service import AIEngineService
from utils.database import get_db_connection

logger = logging.getLogger(__name__)

class SEOLearningService:
    """
    SEO Learning Service - Continuous learning and improvement system
    """
    
    def __init__(self, ai_engine: AIEngineService):
        self.ai_engine = ai_engine
        self.db_path = ai_engine.db_path
        self.learning_config = {
            'min_data_points_for_training': 50,
            'retrain_frequency_days': 7,
            'prediction_accuracy_threshold': 0.75,
            'learning_rate': 0.1
        }
        
        logger.info("SEO Learning Service initialized")
    
    def learn_from_keyword_analysis(self, keyword_data: Dict[str, Any], actual_results: Dict[str, Any]):
        """Learn from keyword analysis results and actual performance"""
        try:
            # Collect training data
            training_data = {
                'keyword': keyword_data.get('keyword'),
                'search_volume': keyword_data.get('search_volume'),
                'difficulty': keyword_data.get('difficulty'),
                'cpc': keyword_data.get('cpc'),
                'organic_traffic': actual_results.get('organic_traffic'),
                'conversion_rate': actual_results.get('conversion_rate'),
                'ranking_position': actual_results.get('ranking_position'),
                'domain': keyword_data.get('domain'),
                'page_url': keyword_data.get('page_url')
            }
            
            self.ai_engine.collect_training_data('keyword_performance', training_data)
            
            # Store prediction vs actual for learning
            if 'predicted_ranking' in keyword_data:
                self._store_prediction_accuracy(
                    'keyword_ranking_predictor',
                    keyword_data,
                    keyword_data['predicted_ranking'],
                    actual_results.get('ranking_position')
                )
            
            logger.info(f"Learned from keyword analysis for: {keyword_data.get('keyword')}")
            return True
            
        except Exception as e:
            logger.error(f"Error learning from keyword analysis: {e}")
            return False
    
    def learn_from_content_optimization(self, content_data: Dict[str, Any], actual_results: Dict[str, Any]):
        """Learn from content optimization results and actual performance"""
        try:
            # Collect training data
            training_data = {
                'url': content_data.get('url'),
                'target_keyword': content_data.get('target_keyword'),
                'content_score': content_data.get('content_score'),
                'word_count': content_data.get('word_count'),
                'keyword_density': content_data.get('keyword_density'),
                'title_optimization': content_data.get('title_optimization'),
                'h1_optimization': content_data.get('h1_optimization'),
                'meta_optimization': content_data.get('meta_optimization'),
                'internal_links': content_data.get('internal_links'),
                'external_links': content_data.get('external_links'),
                'page_speed': content_data.get('page_speed'),
                'mobile_friendly': content_data.get('mobile_friendly'),
                'actual_ranking_change': actual_results.get('ranking_change'),
                'traffic_change': actual_results.get('traffic_change')
            }
            
            self.ai_engine.collect_training_data('content_optimization', training_data)
            
            # Store prediction vs actual for learning
            if 'predicted_ranking_change' in content_data:
                self._store_prediction_accuracy(
                    'content_optimization_predictor',
                    content_data,
                    content_data['predicted_ranking_change'],
                    actual_results.get('ranking_change')
                )
            
            logger.info(f"Learned from content optimization for: {content_data.get('url')}")
            return True
            
        except Exception as e:
            logger.error(f"Error learning from content optimization: {e}")
            return False
    
    def learn_from_backlink_analysis(self, backlink_data: Dict[str, Any], actual_results: Dict[str, Any]):
        """Learn from backlink analysis results and actual performance"""
        try:
            # Collect training data
            training_data = {
                'domain': backlink_data.get('domain'),
                'total_backlinks': backlink_data.get('total_backlinks'),
                'referring_domains': backlink_data.get('referring_domains'),
                'domain_authority': backlink_data.get('domain_authority'),
                'backlink_health': backlink_data.get('backlink_health'),
                'anchor_text_diversity': backlink_data.get('anchor_text_diversity'),
                'spam_score': backlink_data.get('spam_score'),
                'ranking_impact': actual_results.get('ranking_impact')
            }
            
            self.ai_engine.collect_training_data('backlink_analysis', training_data)
            
            logger.info(f"Learned from backlink analysis for: {backlink_data.get('domain')}")
            return True
            
        except Exception as e:
            logger.error(f"Error learning from backlink analysis: {e}")
            return False
    
    def learn_from_technical_analysis(self, technical_data: Dict[str, Any], actual_results: Dict[str, Any]):
        """Learn from technical SEO analysis results and actual performance"""
        try:
            # Collect training data
            training_data = {
                'url': technical_data.get('url'),
                'technical_score': technical_data.get('technical_score'),
                'page_speed_score': technical_data.get('page_speed_score'),
                'mobile_score': technical_data.get('mobile_score'),
                'security_score': technical_data.get('security_score'),
                'accessibility_score': technical_data.get('accessibility_score'),
                'structured_data_score': technical_data.get('structured_data_score'),
                'performance_impact': actual_results.get('performance_impact')
            }
            
            self.ai_engine.collect_training_data('technical_seo', training_data)
            
            logger.info(f"Learned from technical analysis for: {technical_data.get('url')}")
            return True
            
        except Exception as e:
            logger.error(f"Error learning from technical analysis: {e}")
            return False
    
    def _store_prediction_accuracy(self, model_name: str, input_data: Dict[str, Any], 
                                 prediction: float, actual_result: float):
        """Store prediction accuracy for model improvement"""
        try:
            if actual_result is None:
                return
            
            with get_db_connection(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Calculate accuracy
                if isinstance(prediction, (int, float)) and isinstance(actual_result, (int, float)):
                    accuracy = 1 - abs(prediction - actual_result) / max(abs(actual_result), 1)
                else:
                    accuracy = 1.0 if prediction == actual_result else 0.0
                
                cursor.execute('''
                    INSERT INTO predictions 
                    (model_name, input_data, prediction, actual_result, accuracy)
                    VALUES (?, ?, ?, ?, ?)
                ''', (
                    model_name,
                    json.dumps(input_data),
                    prediction,
                    actual_result,
                    accuracy
                ))
                
                conn.commit()
            
        except Exception as e:
            logger.error(f"Error storing prediction accuracy: {e}")
    
    def should_retrain_models(self) -> bool:
        """Check if models should be retrained based on data volume and time"""
        try:
            with get_db_connection(self.db_path) as conn:
                # Check data volume
                total_keywords = pd.read_sql_query('SELECT COUNT(*) as count FROM keyword_performance', conn).iloc[0]['count']
                total_content = pd.read_sql_query('SELECT COUNT(*) as count FROM content_optimization', conn).iloc[0]['count']
                
                # Check last training time
                last_training = pd.read_sql_query('''
                    SELECT MAX(last_updated) as last_training 
                    FROM model_performance
                ''', conn)
            
            total_data = total_keywords + total_content
            days_since_training = 0
            
            if len(last_training) > 0 and last_training.iloc[0]['last_training']:
                last_training_date = pd.to_datetime(last_training.iloc[0]['last_training'])
                days_since_training = (datetime.now() - last_training_date).days
            
            # Retrain if enough new data or enough time has passed
            should_retrain = (
                total_data >= self.learning_config['min_data_points_for_training'] and
                days_since_training >= self.learning_config['retrain_frequency_days']
            )
            
            logger.info(f"Retrain check: {total_data} data points, {days_since_training} days since training")
            return should_retrain
            
        except Exception as e:
            logger.error(f"Error checking retrain conditions: {e}")
            return False
    
    def auto_retrain_models(self) -> Dict[str, bool]:
        """Automatically retrain models if conditions are met"""
        if self.should_retrain_models():
            logger.info("Auto-retraining models...")
            return self.ai_engine.retrain_all_models()
        else:
            logger.info("Auto-retrain conditions not met")
            return {'auto_retrain': False}
    
    def get_learning_insights(self, domain: str = None) -> Dict[str, Any]:
        """Get insights about the learning progress and model performance"""
        try:
            # Get AI insights
            ai_insights = self.ai_engine.get_ai_insights(domain) if domain else {}
            
            # Get learning statistics
            with get_db_connection(self.db_path) as conn:
                # Data collection statistics
                data_stats = {
                    'total_predictions': pd.read_sql_query('SELECT COUNT(*) as count FROM predictions', conn).iloc[0]['count'],
                    'average_prediction_accuracy': pd.read_sql_query('SELECT AVG(accuracy) as avg_acc FROM predictions WHERE accuracy IS NOT NULL', conn).iloc[0]['avg_acc'] or 0,
                    'recent_predictions': pd.read_sql_query('''
                        SELECT model_name, AVG(accuracy) as avg_accuracy, COUNT(*) as count
                        FROM predictions 
                        WHERE timestamp >= datetime('now', '-7 days')
                        GROUP BY model_name
                    ''', conn).to_dict('records')
                }
            
            # Learning progress
            learning_progress = self.ai_engine._calculate_learning_progress()
            
            # Model improvement suggestions
            improvement_suggestions = self._generate_improvement_suggestions(data_stats, learning_progress)
            
            insights = {
                'ai_insights': ai_insights,
                'data_statistics': data_stats,
                'learning_progress': learning_progress,
                'improvement_suggestions': improvement_suggestions,
                'learning_config': self.learning_config
            }
            
            return insights
            
        except Exception as e:
            logger.error(f"Error getting learning insights: {e}")
            return {'error': str(e)}
    
    def _generate_improvement_suggestions(self, data_stats: Dict[str, Any], 
                                        learning_progress: Dict[str, Any]) -> List[str]:
        """Generate suggestions for improving the learning system"""
        suggestions = []
        
        # Data quality suggestions
        if data_stats['total_predictions'] < 100:
            suggestions.append("Collect more prediction data to improve model accuracy")
        
        if data_stats['average_prediction_accuracy'] < 0.7:
            suggestions.append("Model accuracy is low - consider retraining with more diverse data")
        
        # Learning stage suggestions
        learning_stage = learning_progress.get('learning_stage', 'beginner')
        if learning_stage == 'beginner':
            suggestions.append("Continue collecting diverse SEO data to improve learning")
            suggestions.append("Focus on high-quality, accurate data collection")
        elif learning_stage == 'intermediate':
            suggestions.append("Consider fine-tuning models with domain-specific data")
            suggestions.append("Implement more sophisticated feature engineering")
        elif learning_stage == 'advanced':
            suggestions.append("Explore ensemble methods for better predictions")
            suggestions.append("Consider implementing deep learning models")
        
        # Model-specific suggestions
        for recent_pred in data_stats.get('recent_predictions', []):
            if recent_pred['avg_accuracy'] < 0.6:
                suggestions.append(f"Model '{recent_pred['model_name']}' needs improvement")
        
        return suggestions
    
    def optimize_learning_config(self) -> Dict[str, Any]:
        """Optimize learning configuration based on performance"""
        try:
            with get_db_connection(self.db_path) as conn:
                # Analyze prediction accuracy trends
                accuracy_trends = pd.read_sql_query('''
                    SELECT 
                        DATE(timestamp) as date,
                        AVG(accuracy) as avg_accuracy,
                        COUNT(*) as predictions
                    FROM predictions 
                    WHERE timestamp >= datetime('now', '-30 days')
                    GROUP BY DATE(timestamp)
                    ORDER BY date
                ''', conn)
            
            if len(accuracy_trends) == 0:
                return {'message': 'Insufficient data for optimization'}
            
            # Calculate trends
            recent_accuracy = accuracy_trends['avg_accuracy'].tail(7).mean()
            overall_accuracy = accuracy_trends['avg_accuracy'].mean()
            
            # Optimize configuration
            optimizations = {}
            
            if recent_accuracy < self.learning_config['prediction_accuracy_threshold']:
                # Decrease retrain frequency for more frequent updates
                self.learning_config['retrain_frequency_days'] = max(3, self.learning_config['retrain_frequency_days'] - 2)
                optimizations['retrain_frequency'] = f"Decreased to {self.learning_config['retrain_frequency_days']} days"
            
            if overall_accuracy > 0.8:
                # Increase retrain frequency if accuracy is high
                self.learning_config['retrain_frequency_days'] = min(14, self.learning_config['retrain_frequency_days'] + 2)
                optimizations['retrain_frequency'] = f"Increased to {self.learning_config['retrain_frequency_days']} days"
            
            # Adjust learning rate based on accuracy stability
            accuracy_std = accuracy_trends['avg_accuracy'].std()
            if accuracy_std < 0.1:  # Stable accuracy
                self.learning_config['learning_rate'] = min(0.2, self.learning_config['learning_rate'] * 1.1)
                optimizations['learning_rate'] = f"Adjusted to {self.learning_config['learning_rate']:.3f}"
            
            return {
                'optimizations_applied': optimizations,
                'current_config': self.learning_config,
                'accuracy_analysis': {
                    'recent_accuracy': recent_accuracy,
                    'overall_accuracy': overall_accuracy,
                    'accuracy_stability': 1 - accuracy_std
                }
            }
            
        except Exception as e:
            logger.error(f"Error optimizing learning config: {e}")
            return {'error': str(e)}
    
    def get_predictive_insights(self, domain: str, keyword: str = None) -> Dict[str, Any]:
        """Get predictive insights for SEO optimization"""
        try:
            insights = {}
            
            # Keyword ranking prediction
            if keyword:
                keyword_data = {
                    'keyword': keyword,
                    'search_volume': 1000,  # Default values - should be replaced with actual data
                    'difficulty': 50,
                    'cpc': 1.5,
                    'organic_traffic': 500,
                    'conversion_rate': 0.02,
                    'domain': domain
                }
                
                ranking_prediction = self.ai_engine.predict_keyword_ranking(keyword_data)
                insights['keyword_ranking_prediction'] = ranking_prediction
            
            # Content optimization prediction
            content_data = {
                'content_score': 75,
                'word_count': 1500,
                'keyword_density': 2.1,
                'title_optimization': True,
                'h1_optimization': True,
                'meta_optimization': False,
                'internal_links': 5,
                'external_links': 2,
                'page_speed': 85,
                'mobile_friendly': True
            }
            
            content_prediction = self.ai_engine.predict_content_optimization_impact(content_data)
            insights['content_optimization_prediction'] = content_prediction
            
            # SEO patterns analysis
            patterns = self.ai_engine.analyze_seo_patterns(domain)
            insights['seo_patterns'] = patterns
            
            # Learning-based recommendations
            learning_insights = self.get_learning_insights(domain)
            insights['learning_recommendations'] = learning_insights.get('improvement_suggestions', [])
            
            return insights
            
        except Exception as e:
            logger.error(f"Error getting predictive insights: {e}")
            return {'error': str(e)}
    
    def export_learning_data(self, format: str = 'json') -> Dict[str, Any]:
        """Export learning data for analysis"""
        try:
            with get_db_connection(self.db_path) as conn:
                # Get all data
                keyword_data = pd.read_sql_query('SELECT * FROM keyword_performance', conn)
                content_data = pd.read_sql_query('SELECT * FROM content_optimization', conn)
                backlink_data = pd.read_sql_query('SELECT * FROM backlink_analysis', conn)
                technical_data = pd.read_sql_query('SELECT * FROM technical_seo', conn)
                predictions_data = pd.read_sql_query('SELECT * FROM predictions', conn)
                model_performance = pd.read_sql_query('SELECT * FROM model_performance', conn)
            
            export_data = {
                'keyword_performance': keyword_data.to_dict('records'),
                'content_optimization': content_data.to_dict('records'),
                'backlink_analysis': backlink_data.to_dict('records'),
                'technical_seo': technical_data.to_dict('records'),
                'predictions': predictions_data.to_dict('records'),
                'model_performance': model_performance.to_dict('records'),
                'export_timestamp': datetime.now().isoformat(),
                'total_records': {
                    'keywords': len(keyword_data),
                    'content': len(content_data),
                    'backlinks': len(backlink_data),
                    'technical': len(technical_data),
                    'predictions': len(predictions_data),
                    'models': len(model_performance)
                }
            }
            
            return export_data
            
        except Exception as e:
            logger.error(f"Error exporting learning data: {e}")
            return {'error': str(e)}
