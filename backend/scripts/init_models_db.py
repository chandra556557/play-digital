import sqlite3
import os
from datetime import datetime, timedelta
import random

def init_database():
    """Initialize the database with required tables for model performance tracking"""
    db_path = 'seo_ai_database.db'
    
    # Connect to the database
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create model performance table if it doesn't exist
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
    
    # Create predictions table if it doesn't exist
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
    
    # Check if we need to insert sample data
    cursor.execute('SELECT COUNT(*) FROM model_performance')
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Insert sample model performance data
        models = [
            ('keyword_ranking_model', 'regression', 0.85, 0.12, 1000, '1.0.0'),
            ('content_optimization_model', 'regression', 0.78, 0.18, 500, '1.0.0'),
            ('backlink_impact_model', 'classification', 0.82, 0.15, 300, '1.0.0'),
            ('technical_seo_model', 'classification', 0.75, 0.22, 400, '1.0.0')
        ]
        
        for model in models:
            cursor.execute('''
                INSERT INTO model_performance 
                (model_name, model_type, accuracy, mse, training_samples, version)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', model)
        
        # Add some prediction history
        for i in range(50):
            model_name = random.choice(['keyword_ranking_model', 'content_optimization_model'])
            actual = random.uniform(1, 100)
            prediction = actual * random.uniform(0.9, 1.1)  # Within 10% of actual
            accuracy = 1 - (abs(prediction - actual) / actual)
            
            cursor.execute('''
                INSERT INTO predictions 
                (model_name, input_data, prediction, confidence, actual_result, accuracy)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                model_name,
                '{"sample": ' + str(i) + '}',
                round(prediction, 2),
                round(random.uniform(0.7, 0.95), 2),
                round(actual, 2),
                round(accuracy, 4)
            ))
    
    # Commit changes and close connection
    conn.commit()
    conn.close()
    print("✅ Database initialized successfully with model performance tables")

if __name__ == "__main__":
    init_database()
