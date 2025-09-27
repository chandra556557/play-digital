import os
import sys
import random
import sqlite3
import numpy as np
from datetime import datetime, timedelta

# Add the parent directory to the path so we can import the AI engine
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.ai_engine_service import AIEngineService

def generate_realistic_search_volume(keyword: str) -> int:
    """Generate more realistic search volume based on keyword characteristics"""
    # Base volume based on keyword length and type
    word_count = len(keyword.split())
    
    # Commercial intent indicators
    commercial_terms = ['buy', 'price', 'cost', 'cheap', 'discount', 'deal', 'sale', 'review', 'best']
    has_commercial_intent = any(term in keyword.lower() for term in commercial_terms)
    
    # Question intent
    is_question = any(term in keyword.lower() for term in ['how', 'what', 'why', 'when', 'where', 'which'])
    
    # Generate base volume
    if has_commercial_intent:
        base_volume = random.randint(500, 10000)
    elif is_question:
        base_volume = random.randint(1000, 20000)
    elif word_count == 1:
        base_volume = random.randint(5000, 50000)
    else:
        base_volume = random.randint(100, 5000)
    
    # Add some randomness
    return int(base_volume * random.uniform(0.8, 1.2))

def generate_competition_level(keyword: str) -> float:
    """Generate realistic competition level (0-100)"""
    # More competitive for commercial terms
    commercial_terms = ['buy', 'price', 'best', 'cheap', 'review']
    has_commercial = any(term in keyword.lower() for term in commercial_terms)
    
    # More competitive for shorter keywords
    word_count = len(keyword.split())
    
    base_difficulty = random.uniform(20, 90)
    
    # Adjust based on keyword characteristics
    if has_commercial:
        base_difficulty += 20
    if word_count == 1:
        base_difficulty += 15
    elif word_count >= 4:
        base_difficulty -= 10
        
    return max(10, min(95, base_difficulty))

def generate_cpc(keyword: str) -> float:
    """Generate realistic CPC based on keyword"""
    commercial_terms = ['buy', 'price', 'cheap', 'discount', 'sale']
    has_commercial = any(term in keyword.lower() for term in commercial_terms)
    
    if has_commercial:
        return round(random.uniform(1.5, 15.0), 2)
    else:
        return round(random.uniform(0.3, 5.0), 2)

def seed_keyword_data(ai_service: AIEngineService, num_samples: int = 5000):
    """Seed the database with realistic keyword performance data"""
    print(f"Seeding {num_samples} keyword data samples...")
    
    # Expanded list of realistic keywords across different industries
    industries = {
        'ecommerce': [
            'buy {product} online', 'best {product} 2023', '{product} price',
            '{product} review', 'where to buy {product}', 'cheap {product}'
        ],
        'tech': [
            'how to use {tech}', 'best {tech} apps', '{tech} vs {competitor}',
            '{tech} tutorial', 'is {tech} worth it', '{tech} alternatives'
        ],
        'health': [
            '{condition} symptoms', 'best treatment for {condition}',
            'how to prevent {condition}', '{supplement} benefits',
            'is {supplement} safe', '{condition} natural remedies'
        ],
        'finance': [
            'best {investment} 2023', 'how to invest in {market}',
            '{bank} interest rates', 'best credit card for {purpose}',
            'how to save for {goal}', '{investment} vs {alternative}'
        ]
    }
    
    # Sample products, tech, conditions, etc.
    products = ['iphone', 'laptop', 'gaming pc', 'smartwatch', 'camera', 'headphones']
    tech = ['python', 'react', 'blockchain', 'AI', 'machine learning', 'cybersecurity']
    conditions = ['migraine', 'anxiety', 'insomnia', 'back pain', 'allergies']
    supplements = ['vitamin d', 'magnesium', 'probiotics', 'fish oil', 'melatonin']
    investments = ['stocks', 'crypto', 'real estate', 'gold', 'ETFs']
    
    domains = ["example.com", "mybusiness.com", "shop.example.org", "blog.website.io"]
    
    for _ in range(num_samples):
        # Select a random industry and template
        industry = random.choice(list(industries.keys()))
        template = random.choice(industries[industry])
        
        # Fill in the template
        if industry == 'ecommerce':
            keyword = template.format(product=random.choice(products))
        elif industry == 'tech':
            keyword = template.format(tech=random.choice(tech), competitor=random.choice(tech))
        elif industry == 'health':
            if 'supplement' in template:
                keyword = template.format(supplement=random.choice(supplements))
            else:
                keyword = template.format(condition=random.choice(conditions))
        else:  # finance
            keyword = template.format(
                investment=random.choice(investments),
                market=random.choice(['stocks', 'crypto', 'real estate']),
                bank=random.choice(['Chase', 'Bank of America', 'Wells Fargo']),
                purpose=random.choice(['travel', 'cash back', 'students']),
                goal=random.choice(['retirement', 'house', 'college']),
                alternative=random.choice(investments)
            )
        
        # Generate realistic metrics
        search_volume = generate_realistic_search_volume(keyword)
        difficulty = generate_competition_level(keyword)
        cpc = generate_cpc(keyword)
        domain = random.choice(domains)
        
        # Generate a realistic ranking based on difficulty with some randomness
        ranking_position = max(1, min(100, int(difficulty / 2 + random.uniform(-15, 15))))
        
        # Calculate organic traffic (10-30% of search volume, with some randomness)
        organic_traffic = int(search_volume * random.uniform(0.1, 0.3) * (1 - (ranking_position / 100)))
        
        # Calculate conversion rate (0.5% to 5% for most, higher for commercial intent)
        conversion_rate = random.uniform(0.005, 0.05)
        if any(term in keyword.lower() for term in ['buy', 'price', 'cheap', 'sale']):
            conversion_rate = random.uniform(0.02, 0.08)
        
        # Use collect_training_data method
        ai_service.collect_training_data(
            'keyword_performance',
            {
                'keyword': keyword,
                'search_volume': search_volume,
                'difficulty': difficulty,
                'cpc': cpc,
                'ranking_position': ranking_position,
                'organic_traffic': organic_traffic,
                'conversion_rate': round(conversion_rate, 4),
                'domain': domain,
                'page_url': f"https://{domain}/{keyword.replace(' ', '-').replace('?', '')}"
            }
        )
    
    print("✅ Keyword data seeding complete!")

def seed_content_data(ai_service: AIEngineService, num_samples: int = 2000):
    """Seed the database with realistic content optimization data"""
    print(f"\nSeeding {num_samples} content optimization samples...")
    
    # Content types with different characteristics
    content_types = [
        {'name': 'blog post', 'word_count': (800, 2500), 'internal_links': (3, 15), 'external_links': (1, 8)},
        {'name': 'product page', 'word_count': (300, 1000), 'internal_links': (2, 8), 'external_links': (0, 3)},
        {'name': 'landing page', 'word_count': (200, 600), 'internal_links': (1, 5), 'external_links': (0, 2)},
        {'name': 'guide', 'word_count': (2000, 5000), 'internal_links': (5, 20), 'external_links': (3, 12)},
        {'name': 'news article', 'word_count': (500, 1500), 'internal_links': (2, 10), 'external_links': (1, 5)}
    ]
    
    domains = ["example.com", "mybusiness.com", "shop.example.org", "blog.website.io"]
    
    for _ in range(num_samples):
        # Select a random content type
        content_type = random.choice(content_types)
        
        # Generate content metrics
        content_score = random.randint(30, 100)
        word_count = random.randint(*content_type['word_count'])
        keyword_density = round(random.uniform(0.8, 2.5), 2)
        
        # Generate a realistic ranking change based on content score with some randomness
        base_change = (content_score - 50) / 5 + random.uniform(-10, 10)
        actual_change = max(-20, min(20, int(base_change)))  # Cap at -20 to +20 positions
        
        # Generate URL based on content type
        domain = random.choice(domains)
        if content_type['name'] == 'blog post':
            url = f"https://{domain}/blog/{random.choice(['how-to-', 'why-', 'top-', ''])}{'-'.join(random.choices(['guide', 'tutorial', 'tips', 'tricks', 'examples'], k=2))}-{random.randint(1000, 9999)}"
        elif content_type['name'] == 'product page':
            url = f"https://{domain}/products/{'-'.join(random.choices(['premium', 'pro', 'standard', 'deluxe', 'basic'], k=1))}-{random.choice(['headphones', 'keyboard', 'monitor', 'laptop', 'smartphone']).lower()}"
        else:
            url = f"https://{domain}/{content_type['name'].replace(' ', '-')}/{random.randint(1000, 9999)}"
        
        # Use collect_training_data method for content data
        ai_service.collect_training_data(
            'content_optimization',
            {
                'url': url,
                'content_score': content_score,
                'word_count': word_count,
                'keyword_density': keyword_density,
                'title_optimization': random.random() > 0.3,  # 70% chance of being optimized
                'h1_optimization': random.random() > 0.4,    # 60% chance of being optimized
                'meta_optimization': random.random() > 0.5,  # 50% chance of being optimized
                'internal_links': random.randint(*content_type['internal_links']),
                'external_links': random.randint(*content_type['external_links']),
                'page_speed': random.randint(30, 100),
                'mobile_friendly': random.random() > 0.2,     # 80% chance of being mobile friendly
                'actual_ranking_change': actual_change,
                'content_type': content_type['name'],
                'bounce_rate': round(100 - (content_score * 0.8 + random.uniform(-10, 10)), 2),
                'avg_time_on_page': random.randint(30, 600)  # 30 seconds to 10 minutes
            }
        )
    
    print("✅ Content data seeding complete!")

if __name__ == "__main__":
    # Initialize the AI service
    ai_service = AIEngineService()
    
    # Seed the database with sample data
    seed_keyword_data(ai_service, num_samples=5000)  # Increased from 1000 to 5000
    seed_content_data(ai_service, num_samples=2000)  # Increased from 500 to 2000
    
    # Train the models with the new data
    print("\nTraining keyword ranking model...")
    success = ai_service.train_keyword_ranking_model()
    
    if success:
        print("\n✅ Seeding and training completed successfully!")
        print("You can now use the prediction endpoints with more accurate data.")
    else:
        print("\n❌ There was an error during the seeding/training process.")
        print("Please check the logs for more details.")
