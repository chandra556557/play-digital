"""
OAuth Service for Social Media Platform Authentication
Handles OAuth flows for Twitter/X, Facebook, Instagram, LinkedIn, YouTube, TikTok, Pinterest
"""

import os
import requests
import secrets
import base64
import hashlib
from urllib.parse import urlencode, parse_qs
from datetime import datetime, timedelta
import json
from typing import Dict, Optional, Any, List
import sqlite3
from flask import session, request, redirect, url_for

class OAuthService:
    def __init__(self, db_path: str = "social_media.db"):
        self.db_path = db_path
        self.init_oauth_tables()
        
        # Platform configurations
        self.platforms = {
            'twitter': {
                'client_id': os.getenv('TWITTER_CLIENT_ID'),
                'client_secret': os.getenv('TWITTER_CLIENT_SECRET'),
                'auth_url': 'https://twitter.com/i/oauth2/authorize',
                'token_url': 'https://api.twitter.com/2/oauth2/token',
                'scope': 'tweet.read tweet.write users.read follows.read follows.write offline.access',
                'redirect_uri': os.getenv('TWITTER_REDIRECT_URI', 'http://localhost:5000/auth/twitter/callback')
            },
            'facebook': {
                'client_id': os.getenv('FACEBOOK_APP_ID'),
                'client_secret': os.getenv('FACEBOOK_APP_SECRET'),
                'auth_url': 'https://www.facebook.com/v18.0/dialog/oauth',
                'token_url': 'https://graph.facebook.com/v18.0/oauth/access_token',
                'scope': 'pages_manage_posts,pages_read_engagement,pages_show_list,instagram_basic,instagram_content_publish',
                'redirect_uri': os.getenv('FACEBOOK_REDIRECT_URI', 'http://localhost:5000/auth/facebook/callback')
            },
            'instagram': {
                'client_id': os.getenv('INSTAGRAM_CLIENT_ID'),
                'client_secret': os.getenv('INSTAGRAM_CLIENT_SECRET'),
                'auth_url': 'https://api.instagram.com/oauth/authorize',
                'token_url': 'https://api.instagram.com/oauth/access_token',
                'scope': 'user_profile,user_media',
                'redirect_uri': os.getenv('INSTAGRAM_REDIRECT_URI', 'http://localhost:5000/auth/instagram/callback')
            },
            'linkedin': {
                'client_id': os.getenv('LINKEDIN_CLIENT_ID'),
                'client_secret': os.getenv('LINKEDIN_CLIENT_SECRET'),
                'auth_url': 'https://www.linkedin.com/oauth/v2/authorization',
                'token_url': 'https://www.linkedin.com/oauth/v2/accessToken',
                'scope': 'r_liteprofile r_emailaddress w_member_social',
                'redirect_uri': os.getenv('LINKEDIN_REDIRECT_URI', 'http://localhost:5000/auth/linkedin/callback')
            },
            'youtube': {
                'client_id': os.getenv('YOUTUBE_CLIENT_ID'),
                'client_secret': os.getenv('YOUTUBE_CLIENT_SECRET'),
                'auth_url': 'https://accounts.google.com/o/oauth2/auth',
                'token_url': 'https://oauth2.googleapis.com/token',
                'scope': 'https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload',
                'redirect_uri': os.getenv('YOUTUBE_REDIRECT_URI', 'http://localhost:5000/auth/youtube/callback')
            },
            'tiktok': {
                'client_id': os.getenv('TIKTOK_CLIENT_ID'),
                'client_secret': os.getenv('TIKTOK_CLIENT_SECRET'),
                'auth_url': 'https://www.tiktok.com/auth/authorize/',
                'token_url': 'https://open-api.tiktok.com/oauth/access_token/',
                'scope': 'user.info.basic,video.list,video.upload',
                'redirect_uri': os.getenv('TIKTOK_REDIRECT_URI', 'http://localhost:5000/auth/tiktok/callback')
            },
            'pinterest': {
                'client_id': os.getenv('PINTEREST_CLIENT_ID'),
                'client_secret': os.getenv('PINTEREST_CLIENT_SECRET'),
                'auth_url': 'https://www.pinterest.com/oauth/',
                'token_url': 'https://api.pinterest.com/v5/oauth/token',
                'scope': 'boards:read,boards:write,pins:read,pins:write,user_accounts:read',
                'redirect_uri': os.getenv('PINTEREST_REDIRECT_URI', 'http://localhost:5000/auth/pinterest/callback')
            }
        }

    def init_oauth_tables(self):
        """Initialize OAuth-related database tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # OAuth tokens table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS oauth_tokens (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                platform TEXT NOT NULL,
                access_token TEXT NOT NULL,
                refresh_token TEXT,
                token_type TEXT DEFAULT 'Bearer',
                expires_at DATETIME,
                scope TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, platform)
            )
        ''')
        
        # OAuth states table (for CSRF protection)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS oauth_states (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                state TEXT UNIQUE NOT NULL,
                platform TEXT NOT NULL,
                user_id TEXT NOT NULL,
                code_verifier TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME NOT NULL
            )
        ''')
        
        conn.commit()
        conn.close()

    def generate_auth_url(self, platform: str, user_id: str) -> Optional[str]:
        """Generate OAuth authorization URL for a platform"""
        if platform not in self.platforms:
            return None
            
        config = self.platforms[platform]
        if not config['client_id']:
            return None
            
        # Generate state for CSRF protection
        state = secrets.token_urlsafe(32)
        
        # Generate PKCE parameters for platforms that support it
        code_verifier = None
        code_challenge = None
        if platform in ['twitter']:
            code_verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode('utf-8').rstrip('=')
            code_challenge = base64.urlsafe_b64encode(
                hashlib.sha256(code_verifier.encode('utf-8')).digest()
            ).decode('utf-8').rstrip('=')
        
        # Store state in database
        self._store_oauth_state(state, platform, user_id, code_verifier)
        
        # Build authorization URL
        params = {
            'client_id': config['client_id'],
            'redirect_uri': config['redirect_uri'],
            'scope': config['scope'],
            'state': state,
            'response_type': 'code'
        }
        
        # Add platform-specific parameters
        if platform == 'twitter':
            params.update({
                'code_challenge': code_challenge,
                'code_challenge_method': 'S256'
            })
        elif platform == 'facebook':
            params['response_type'] = 'code'
        elif platform == 'linkedin':
            params['response_type'] = 'code'
        
        return f"{config['auth_url']}?{urlencode(params)}"

    def handle_callback(self, platform: str, code: str, state: str) -> Dict[str, Any]:
        """Handle OAuth callback and exchange code for tokens"""
        if platform not in self.platforms:
            return {'success': False, 'error': 'Unsupported platform'}
            
        # Verify state
        oauth_state = self._get_oauth_state(state)
        if not oauth_state or oauth_state['platform'] != platform:
            return {'success': False, 'error': 'Invalid state parameter'}
            
        config = self.platforms[platform]
        
        # Prepare token exchange request
        token_data = {
            'client_id': config['client_id'],
            'client_secret': config['client_secret'],
            'code': code,
            'redirect_uri': config['redirect_uri'],
            'grant_type': 'authorization_code'
        }
        
        # Add platform-specific parameters
        if platform == 'twitter' and oauth_state.get('code_verifier'):
            token_data['code_verifier'] = oauth_state['code_verifier']
        
        headers = {'Content-Type': 'application/x-www-form-urlencoded'}
        
        try:
            response = requests.post(config['token_url'], data=token_data, headers=headers)
            response.raise_for_status()
            
            token_info = response.json()
            
            # Store tokens
            self._store_tokens(
                user_id=oauth_state['user_id'],
                platform=platform,
                access_token=token_info.get('access_token'),
                refresh_token=token_info.get('refresh_token'),
                expires_in=token_info.get('expires_in'),
                scope=token_info.get('scope')
            )
            
            # Clean up state
            self._delete_oauth_state(state)
            
            return {
                'success': True,
                'platform': platform,
                'user_id': oauth_state['user_id']
            }
            
        except requests.RequestException as e:
            return {'success': False, 'error': f'Token exchange failed: {str(e)}'}

    def get_access_token(self, user_id: str, platform: str) -> Optional[str]:
        """Get valid access token for user and platform"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT access_token, refresh_token, expires_at 
            FROM oauth_tokens 
            WHERE user_id = ? AND platform = ?
        ''', (user_id, platform))
        
        result = cursor.fetchone()
        conn.close()
        
        if not result:
            return None
            
        access_token, refresh_token, expires_at = result
        
        # Check if token is expired
        if expires_at:
            expires_datetime = datetime.fromisoformat(expires_at)
            if datetime.now() >= expires_datetime:
                # Try to refresh token
                if refresh_token:
                    new_token = self._refresh_token(user_id, platform, refresh_token)
                    return new_token
                return None
                
        return access_token

    def _refresh_token(self, user_id: str, platform: str, refresh_token: str) -> Optional[str]:
        """Refresh access token using refresh token"""
        if platform not in self.platforms:
            return None
            
        config = self.platforms[platform]
        
        token_data = {
            'client_id': config['client_id'],
            'client_secret': config['client_secret'],
            'refresh_token': refresh_token,
            'grant_type': 'refresh_token'
        }
        
        try:
            response = requests.post(config['token_url'], data=token_data)
            response.raise_for_status()
            
            token_info = response.json()
            
            # Update stored tokens
            self._store_tokens(
                user_id=user_id,
                platform=platform,
                access_token=token_info.get('access_token'),
                refresh_token=token_info.get('refresh_token', refresh_token),
                expires_in=token_info.get('expires_in'),
                scope=token_info.get('scope')
            )
            
            return token_info.get('access_token')
            
        except requests.RequestException:
            return None

    def _store_oauth_state(self, state: str, platform: str, user_id: str, code_verifier: Optional[str] = None):
        """Store OAuth state for CSRF protection"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        expires_at = datetime.now() + timedelta(minutes=10)
        
        cursor.execute('''
            INSERT OR REPLACE INTO oauth_states 
            (state, platform, user_id, code_verifier, expires_at)
            VALUES (?, ?, ?, ?, ?)
        ''', (state, platform, user_id, code_verifier, expires_at.isoformat()))
        
        conn.commit()
        conn.close()

    def _get_oauth_state(self, state: str) -> Optional[Dict[str, Any]]:
        """Retrieve and validate OAuth state"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT platform, user_id, code_verifier, expires_at
            FROM oauth_states 
            WHERE state = ? AND expires_at > ?
        ''', (state, datetime.now().isoformat()))
        
        result = cursor.fetchone()
        conn.close()
        
        if not result:
            return None
            
        return {
            'platform': result[0],
            'user_id': result[1],
            'code_verifier': result[2],
            'expires_at': result[3]
        }

    def _delete_oauth_state(self, state: str):
        """Delete OAuth state after use"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('DELETE FROM oauth_states WHERE state = ?', (state,))
        conn.commit()
        conn.close()

    def _store_tokens(self, user_id: str, platform: str, access_token: str, 
                     refresh_token: Optional[str] = None, expires_in: Optional[int] = None,
                     scope: Optional[str] = None):
        """Store OAuth tokens in database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        expires_at = None
        if expires_in:
            expires_at = (datetime.now() + timedelta(seconds=expires_in)).isoformat()
        
        cursor.execute('''
            INSERT OR REPLACE INTO oauth_tokens 
            (user_id, platform, access_token, refresh_token, expires_at, scope, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, platform, access_token, refresh_token, expires_at, scope, datetime.now().isoformat()))
        
        conn.commit()
        conn.close()

    def get_connected_accounts(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all connected social media accounts for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT platform, created_at, expires_at, scope
            FROM oauth_tokens 
            WHERE user_id = ?
            ORDER BY created_at DESC
        ''', (user_id,))
        
        results = cursor.fetchall()
        conn.close()
        
        accounts = []
        for result in results:
            platform, created_at, expires_at, scope = result
            
            # Check if token is still valid
            is_valid = True
            if expires_at:
                expires_datetime = datetime.fromisoformat(expires_at)
                is_valid = datetime.now() < expires_datetime
            
            accounts.append({
                'platform': platform,
                'connected_at': created_at,
                'expires_at': expires_at,
                'is_valid': is_valid,
                'scope': scope
            })
        
        return accounts

    def disconnect_account(self, user_id: str, platform: str) -> bool:
        """Disconnect a social media account"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM oauth_tokens 
            WHERE user_id = ? AND platform = ?
        ''', (user_id, platform))
        
        deleted = cursor.rowcount > 0
        conn.commit()
        conn.close()
        
        return deleted

    def cleanup_expired_states(self):
        """Clean up expired OAuth states"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM oauth_states 
            WHERE expires_at < ?
        ''', (datetime.now().isoformat(),))
        
        conn.commit()
        conn.close()