"""
Platform API Service for Social Media Integration
Handles API calls to Twitter/X, Facebook, Instagram, LinkedIn, YouTube, TikTok, Pinterest
"""

import requests
import json
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import os
import base64
from .oauth_service import OAuthService

class PlatformAPIService:
    def __init__(self, oauth_service: OAuthService):
        self.oauth_service = oauth_service
        
        # API endpoints for each platform
        self.api_endpoints = {
            'twitter': {
                'base_url': 'https://api.twitter.com/2',
                'user_info': '/users/me',
                'tweets': '/tweets',
                'user_tweets': '/users/{user_id}/tweets',
                'followers': '/users/{user_id}/followers',
                'following': '/users/{user_id}/following'
            },
            'facebook': {
                'base_url': 'https://graph.facebook.com/v18.0',
                'user_info': '/me',
                'pages': '/me/accounts',
                'posts': '/{page_id}/posts',
                'insights': '/{page_id}/insights'
            },
            'instagram': {
                'base_url': 'https://graph.instagram.com',
                'user_info': '/me',
                'media': '/me/media',
                'insights': '/{media_id}/insights'
            },
            'linkedin': {
                'base_url': 'https://api.linkedin.com/v2',
                'user_info': '/people/~',
                'posts': '/ugcPosts',
                'shares': '/shares'
            },
            'youtube': {
                'base_url': 'https://www.googleapis.com/youtube/v3',
                'channels': '/channels',
                'videos': '/videos',
                'playlists': '/playlists',
                'analytics': '/reports'
            },
            'tiktok': {
                'base_url': 'https://open-api.tiktok.com',
                'user_info': '/user/info/',
                'videos': '/video/list/',
                'upload': '/video/upload/'
            },
            'pinterest': {
                'base_url': 'https://api.pinterest.com/v5',
                'user_info': '/user_account',
                'boards': '/boards',
                'pins': '/pins'
            }
        }

    def get_user_profile(self, user_id: str, platform: str) -> Dict[str, Any]:
        """Get user profile information from a platform"""
        access_token = self.oauth_service.get_access_token(user_id, platform)
        if not access_token:
            return {'success': False, 'error': 'No valid access token'}

        try:
            if platform == 'twitter':
                return self._get_twitter_profile(access_token)
            elif platform == 'facebook':
                return self._get_facebook_profile(access_token)
            elif platform == 'instagram':
                return self._get_instagram_profile(access_token)
            elif platform == 'linkedin':
                return self._get_linkedin_profile(access_token)
            elif platform == 'youtube':
                return self._get_youtube_profile(access_token)
            elif platform == 'tiktok':
                return self._get_tiktok_profile(access_token)
            elif platform == 'pinterest':
                return self._get_pinterest_profile(access_token)
            else:
                return {'success': False, 'error': 'Unsupported platform'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def get_posts(self, user_id: str, platform: str, limit: int = 10) -> Dict[str, Any]:
        """Get recent posts from a platform"""
        access_token = self.oauth_service.get_access_token(user_id, platform)
        if not access_token:
            return {'success': False, 'error': 'No valid access token'}

        try:
            if platform == 'twitter':
                return self._get_twitter_posts(access_token, limit)
            elif platform == 'facebook':
                return self._get_facebook_posts(access_token, limit)
            elif platform == 'instagram':
                return self._get_instagram_posts(access_token, limit)
            elif platform == 'linkedin':
                return self._get_linkedin_posts(access_token, limit)
            elif platform == 'youtube':
                return self._get_youtube_videos(access_token, limit)
            elif platform == 'tiktok':
                return self._get_tiktok_videos(access_token, limit)
            elif platform == 'pinterest':
                return self._get_pinterest_pins(access_token, limit)
            else:
                return {'success': False, 'error': 'Unsupported platform'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def create_post(self, user_id: str, platform: str, content: Dict[str, Any]) -> Dict[str, Any]:
        """Create a post on a platform"""
        access_token = self.oauth_service.get_access_token(user_id, platform)
        if not access_token:
            return {'success': False, 'error': 'No valid access token'}

        try:
            if platform == 'twitter':
                return self._create_twitter_post(access_token, content)
            elif platform == 'facebook':
                return self._create_facebook_post(access_token, content)
            elif platform == 'instagram':
                return self._create_instagram_post(access_token, content)
            elif platform == 'linkedin':
                return self._create_linkedin_post(access_token, content)
            elif platform == 'youtube':
                return self._upload_youtube_video(access_token, content)
            elif platform == 'tiktok':
                return self._upload_tiktok_video(access_token, content)
            elif platform == 'pinterest':
                return self._create_pinterest_pin(access_token, content)
            else:
                return {'success': False, 'error': 'Unsupported platform'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def get_analytics(self, user_id: str, platform: str, date_range: int = 30) -> Dict[str, Any]:
        """Get analytics data from a platform"""
        access_token = self.oauth_service.get_access_token(user_id, platform)
        if not access_token:
            return {'success': False, 'error': 'No valid access token'}

        try:
            if platform == 'twitter':
                return self._get_twitter_analytics(access_token, date_range)
            elif platform == 'facebook':
                return self._get_facebook_insights(access_token, date_range)
            elif platform == 'instagram':
                return self._get_instagram_insights(access_token, date_range)
            elif platform == 'linkedin':
                return self._get_linkedin_analytics(access_token, date_range)
            elif platform == 'youtube':
                return self._get_youtube_analytics(access_token, date_range)
            elif platform == 'tiktok':
                return self._get_tiktok_analytics(access_token, date_range)
            elif platform == 'pinterest':
                return self._get_pinterest_analytics(access_token, date_range)
            else:
                return {'success': False, 'error': 'Unsupported platform'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    # Twitter/X API methods
    def _get_twitter_profile(self, access_token: str) -> Dict[str, Any]:
        headers = {'Authorization': f'Bearer {access_token}'}
        url = f"{self.api_endpoints['twitter']['base_url']}/users/me"
        params = {'user.fields': 'public_metrics,description,profile_image_url,verified'}
        
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'profile': {
                'id': data['data']['id'],
                'username': data['data']['username'],
                'name': data['data']['name'],
                'description': data['data'].get('description', ''),
                'followers_count': data['data']['public_metrics']['followers_count'],
                'following_count': data['data']['public_metrics']['following_count'],
                'tweet_count': data['data']['public_metrics']['tweet_count'],
                'profile_image_url': data['data'].get('profile_image_url', ''),
                'verified': data['data'].get('verified', False)
            }
        }

    def _get_twitter_posts(self, access_token: str, limit: int) -> Dict[str, Any]:
        headers = {'Authorization': f'Bearer {access_token}'}
        url = f"{self.api_endpoints['twitter']['base_url']}/users/me/tweets"
        params = {
            'max_results': min(limit, 100),
            'tweet.fields': 'created_at,public_metrics,text'
        }
        
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        
        data = response.json()
        posts = []
        
        for tweet in data.get('data', []):
            posts.append({
                'id': tweet['id'],
                'text': tweet['text'],
                'created_at': tweet['created_at'],
                'metrics': tweet.get('public_metrics', {}),
                'platform': 'twitter'
            })
        
        return {'success': True, 'posts': posts}

    def _create_twitter_post(self, access_token: str, content: Dict[str, Any]) -> Dict[str, Any]:
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
        url = f"{self.api_endpoints['twitter']['base_url']}/tweets"
        
        payload = {'text': content['text']}
        
        response = requests.post(url, headers=headers, json=payload)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'post_id': data['data']['id'],
            'text': data['data']['text']
        }

    # Facebook API methods
    def _get_facebook_profile(self, access_token: str) -> Dict[str, Any]:
        url = f"{self.api_endpoints['facebook']['base_url']}/me"
        params = {
            'access_token': access_token,
            'fields': 'id,name,email,picture'
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'profile': {
                'id': data['id'],
                'name': data['name'],
                'email': data.get('email', ''),
                'profile_image_url': data.get('picture', {}).get('data', {}).get('url', '')
            }
        }

    def _get_facebook_posts(self, access_token: str, limit: int) -> Dict[str, Any]:
        # First get user's pages
        pages_url = f"{self.api_endpoints['facebook']['base_url']}/me/accounts"
        params = {'access_token': access_token}
        
        response = requests.get(pages_url, params=params)
        response.raise_for_status()
        
        pages_data = response.json()
        posts = []
        
        # Get posts from each page
        for page in pages_data.get('data', [])[:3]:  # Limit to first 3 pages
            page_id = page['id']
            page_token = page['access_token']
            
            posts_url = f"{self.api_endpoints['facebook']['base_url']}/{page_id}/posts"
            posts_params = {
                'access_token': page_token,
                'fields': 'id,message,created_time,likes.summary(true),comments.summary(true)',
                'limit': limit
            }
            
            posts_response = requests.get(posts_url, params=posts_params)
            if posts_response.status_code == 200:
                posts_data = posts_response.json()
                
                for post in posts_data.get('data', []):
                    posts.append({
                        'id': post['id'],
                        'text': post.get('message', ''),
                        'created_at': post['created_time'],
                        'metrics': {
                            'likes': post.get('likes', {}).get('summary', {}).get('total_count', 0),
                            'comments': post.get('comments', {}).get('summary', {}).get('total_count', 0)
                        },
                        'platform': 'facebook'
                    })
        
        return {'success': True, 'posts': posts}

    # Instagram API methods
    def _get_instagram_profile(self, access_token: str) -> Dict[str, Any]:
        url = f"{self.api_endpoints['instagram']['base_url']}/me"
        params = {
            'access_token': access_token,
            'fields': 'id,username,account_type,media_count'
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'profile': {
                'id': data['id'],
                'username': data['username'],
                'account_type': data.get('account_type', ''),
                'media_count': data.get('media_count', 0)
            }
        }

    def _get_instagram_posts(self, access_token: str, limit: int) -> Dict[str, Any]:
        url = f"{self.api_endpoints['instagram']['base_url']}/me/media"
        params = {
            'access_token': access_token,
            'fields': 'id,caption,media_type,media_url,thumbnail_url,timestamp,like_count,comments_count',
            'limit': limit
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        data = response.json()
        posts = []
        
        for media in data.get('data', []):
            posts.append({
                'id': media['id'],
                'text': media.get('caption', ''),
                'media_type': media['media_type'],
                'media_url': media.get('media_url', ''),
                'thumbnail_url': media.get('thumbnail_url', ''),
                'created_at': media['timestamp'],
                'metrics': {
                    'likes': media.get('like_count', 0),
                    'comments': media.get('comments_count', 0)
                },
                'platform': 'instagram'
            })
        
        return {'success': True, 'posts': posts}

    # LinkedIn API methods
    def _get_linkedin_profile(self, access_token: str) -> Dict[str, Any]:
        headers = {'Authorization': f'Bearer {access_token}'}
        url = f"{self.api_endpoints['linkedin']['base_url']}/people/~"
        params = {'projection': '(id,firstName,lastName,profilePicture(displayImage~:playableStreams))'}
        
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'profile': {
                'id': data['id'],
                'name': f"{data['firstName']['localized']['en_US']} {data['lastName']['localized']['en_US']}",
                'profile_image_url': data.get('profilePicture', {}).get('displayImage~', {}).get('elements', [{}])[0].get('identifiers', [{}])[0].get('identifier', '')
            }
        }

    # YouTube API methods
    def _get_youtube_profile(self, access_token: str) -> Dict[str, Any]:
        headers = {'Authorization': f'Bearer {access_token}'}
        url = f"{self.api_endpoints['youtube']['base_url']}/channels"
        params = {'part': 'snippet,statistics', 'mine': 'true'}
        
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        
        data = response.json()
        if not data.get('items'):
            return {'success': False, 'error': 'No channel found'}
        
        channel = data['items'][0]
        return {
            'success': True,
            'profile': {
                'id': channel['id'],
                'name': channel['snippet']['title'],
                'description': channel['snippet']['description'],
                'subscriber_count': channel['statistics'].get('subscriberCount', 0),
                'video_count': channel['statistics'].get('videoCount', 0),
                'view_count': channel['statistics'].get('viewCount', 0),
                'profile_image_url': channel['snippet']['thumbnails']['default']['url']
            }
        }

    # TikTok API methods (simplified - actual implementation would need more complex auth)
    def _get_tiktok_profile(self, access_token: str) -> Dict[str, Any]:
        # TikTok API implementation would go here
        # For now, return mock data structure
        return {
            'success': True,
            'profile': {
                'id': 'tiktok_user_id',
                'username': 'user_handle',
                'display_name': 'Display Name',
                'follower_count': 0,
                'following_count': 0,
                'likes_count': 0,
                'video_count': 0
            }
        }

    # Pinterest API methods
    def _get_pinterest_profile(self, access_token: str) -> Dict[str, Any]:
        headers = {'Authorization': f'Bearer {access_token}'}
        url = f"{self.api_endpoints['pinterest']['base_url']}/user_account"
        
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        
        data = response.json()
        return {
            'success': True,
            'profile': {
                'id': data['username'],
                'username': data['username'],
                'account_type': data.get('account_type', ''),
                'profile_image_url': data.get('profile_image', '')
            }
        }

    # Analytics methods (simplified implementations)
    def _get_twitter_analytics(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # Twitter analytics would require additional API access
        return {'success': True, 'analytics': {'impressions': 0, 'engagements': 0}}

    def _get_facebook_insights(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # Facebook insights implementation
        return {'success': True, 'analytics': {'reach': 0, 'impressions': 0, 'engagements': 0}}

    def _get_instagram_insights(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # Instagram insights implementation
        return {'success': True, 'analytics': {'reach': 0, 'impressions': 0, 'engagements': 0}}

    def _get_linkedin_analytics(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # LinkedIn analytics implementation
        return {'success': True, 'analytics': {'impressions': 0, 'clicks': 0, 'engagements': 0}}

    def _get_youtube_analytics(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # YouTube analytics implementation
        return {'success': True, 'analytics': {'views': 0, 'watch_time': 0, 'subscribers': 0}}

    def _get_tiktok_analytics(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # TikTok analytics implementation
        return {'success': True, 'analytics': {'views': 0, 'likes': 0, 'shares': 0}}

    def _get_pinterest_analytics(self, access_token: str, date_range: int) -> Dict[str, Any]:
        # Pinterest analytics implementation
        return {'success': True, 'analytics': {'impressions': 0, 'saves': 0, 'clicks': 0}}