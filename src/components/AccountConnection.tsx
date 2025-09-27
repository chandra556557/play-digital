import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  TrashIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  ArrowPathIcon,
  LinkIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';

interface ConnectedAccount {
  platform: string;
  connected_at: string;
  expires_at?: string;
  is_valid: boolean;
  scope: string;
  profile?: {
    id: string;
    name: string;
    username?: string;
    profile_image_url?: string;
    followers_count?: number;
    following_count?: number;
  };
}

interface PlatformConfig {
  name: string;
  displayName: string;
  icon: string;
  color: string;
  description: string;
  features: string[];
}

const PLATFORMS: Record<string, PlatformConfig> = {
  twitter: {
    name: 'twitter',
    displayName: 'Twitter/X',
    icon: '𝕏',
    color: 'bg-black text-white',
    description: 'Connect your Twitter/X account to post tweets and analyze engagement',
    features: ['Post tweets', 'View analytics', 'Monitor mentions', 'Track followers']
  },
  facebook: {
    name: 'facebook',
    displayName: 'Facebook',
    icon: 'f',
    color: 'bg-blue-600 text-white',
    description: 'Manage Facebook pages and analyze post performance',
    features: ['Manage pages', 'Post updates', 'View insights', 'Audience analytics']
  },
  instagram: {
    name: 'instagram',
    displayName: 'Instagram',
    icon: '📷',
    color: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
    description: 'Share photos and stories, track engagement metrics',
    features: ['Post photos/videos', 'Stories', 'Reels', 'Engagement metrics']
  },
  linkedin: {
    name: 'linkedin',
    displayName: 'LinkedIn',
    icon: 'in',
    color: 'bg-blue-700 text-white',
    description: 'Professional networking and business content sharing',
    features: ['Professional posts', 'Company updates', 'Network analytics', 'Lead generation']
  },
  youtube: {
    name: 'youtube',
    displayName: 'YouTube',
    icon: '▶️',
    color: 'bg-red-600 text-white',
    description: 'Upload videos and track channel performance',
    features: ['Upload videos', 'Channel analytics', 'Subscriber tracking', 'Video optimization']
  },
  tiktok: {
    name: 'tiktok',
    displayName: 'TikTok',
    icon: '🎵',
    color: 'bg-black text-white',
    description: 'Create short-form videos and track viral content',
    features: ['Upload videos', 'Trending analysis', 'Hashtag research', 'Engagement tracking']
  },
  pinterest: {
    name: 'pinterest',
    displayName: 'Pinterest',
    icon: '📌',
    color: 'bg-red-500 text-white',
    description: 'Pin content and drive traffic to your website',
    features: ['Create pins', 'Board management', 'Traffic analytics', 'Audience insights']
  }
};

const AccountConnection: React.FC = () => {
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchConnectedAccounts();
  }, []);

  const fetchConnectedAccounts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/social/accounts?user_id=default_user');
      const data = await response.json();
      
      if (response.ok) {
        setConnectedAccounts(data.accounts || []);
        
        // Fetch profile data for each connected account
        for (const account of data.accounts || []) {
          if (account.is_valid) {
            fetchAccountProfile(account.platform);
          }
        }
      } else {
        setError(data.error || 'Failed to fetch accounts');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchAccountProfile = async (platform: string) => {
    try {
      const response = await fetch(`/api/social/profile/${platform}?user_id=default_user`);
      const data = await response.json();
      
      if (response.ok && data.success) {
        setConnectedAccounts(prev => 
          prev.map(account => 
            account.platform === platform 
              ? { ...account, profile: data.profile }
              : account
          )
        );
      }
    } catch (err) {
      console.error(`Failed to fetch profile for ${platform}:`, err);
    }
  };

  const connectAccount = async (platform: string) => {
    try {
      setConnecting(platform);
      setError(null);
      
      const response = await fetch(`/auth/${platform}/connect?user_id=default_user`);
      const data = await response.json();
      
      if (response.ok && data.auth_url) {
        // Open OAuth URL in a new window
        const authWindow = window.open(
          data.auth_url,
          'oauth',
          'width=600,height=600,scrollbars=yes,resizable=yes'
        );
        
        // Listen for the OAuth completion
        const checkClosed = setInterval(() => {
          if (authWindow?.closed) {
            clearInterval(checkClosed);
            setConnecting(null);
            // Refresh accounts after a short delay
            setTimeout(fetchConnectedAccounts, 1000);
          }
        }, 1000);
      } else {
        setError(data.error || 'Failed to initiate connection');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setConnecting(null);
    }
  };

  const disconnectAccount = async (platform: string) => {
    if (!confirm(`Are you sure you want to disconnect your ${PLATFORMS[platform]?.displayName} account?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/social/accounts/${platform}/disconnect?user_id=default_user`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setConnectedAccounts(prev => prev.filter(account => account.platform !== platform));
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to disconnect account');
      }
    } catch (err) {
      setError('Network error occurred');
    }
  };

  const isConnected = (platform: string) => {
    return connectedAccounts.some(account => account.platform === platform && account.is_valid);
  };

  const getConnectedAccount = (platform: string) => {
    return connectedAccounts.find(account => account.platform === platform);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading connected accounts...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Social Media Accounts</h1>
        <p className="text-gray-600">
          Connect your social media accounts to manage posts, analyze performance, and streamline your social media strategy.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(PLATFORMS).map((platform) => {
          const connected = isConnected(platform.name);
          const account = getConnectedAccount(platform.name);
          const isConnecting = connecting === platform.name;

          return (
            <div
              key={platform.name}
              className={`bg-white rounded-lg border-2 p-6 transition-all duration-200 ${
                connected 
                  ? 'border-green-200 bg-green-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Platform Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`w-12 h-12 rounded-lg ${platform.color} flex items-center justify-center text-xl font-bold mr-3`}>
                    {platform.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{platform.displayName}</h3>
                    {connected && account?.profile && (
                      <p className="text-sm text-gray-600">@{account.profile.username || account.profile.name}</p>
                    )}
                  </div>
                </div>
                
                {connected ? (
                  <CheckCircleIcon className="h-6 w-6 text-green-500" />
                ) : (
                  <LinkIcon className="h-6 w-6 text-gray-400" />
                )}
              </div>

              {/* Account Profile */}
              {connected && account?.profile && (
                <div className="mb-4 p-3 bg-white rounded-lg border">
                  <div className="flex items-center mb-2">
                    {account.profile.profile_image_url ? (
                      <img
                        src={account.profile.profile_image_url}
                        alt="Profile"
                        className="w-8 h-8 rounded-full mr-2"
                      />
                    ) : (
                      <UserCircleIcon className="w-8 h-8 text-gray-400 mr-2" />
                    )}
                    <div>
                      <p className="font-medium text-sm">{account.profile.name}</p>
                      {account.profile.followers_count !== undefined && (
                        <p className="text-xs text-gray-500">
                          {account.profile.followers_count.toLocaleString()} followers
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Platform Description */}
              <p className="text-sm text-gray-600 mb-4">{platform.description}</p>

              {/* Features */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">FEATURES</h4>
                <div className="flex flex-wrap gap-1">
                  {platform.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Connection Status */}
              {connected && account && (
                <div className="mb-4 text-xs text-gray-500">
                  <p>Connected: {formatDate(account.connected_at)}</p>
                  {account.expires_at && (
                    <p>Expires: {formatDate(account.expires_at)}</p>
                  )}
                  {!account.is_valid && (
                    <p className="text-red-500 font-medium">⚠️ Token expired - reconnect required</p>
                  )}
                </div>
              )}

              {/* Action Button */}
              <div className="flex gap-2">
                {connected ? (
                  <>
                    {!account?.is_valid && (
                      <button
                        onClick={() => connectAccount(platform.name)}
                        disabled={isConnecting}
                        className="flex-1 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 disabled:opacity-50 text-sm font-medium"
                      >
                        {isConnecting ? 'Reconnecting...' : 'Reconnect'}
                      </button>
                    )}
                    <button
                      onClick={() => disconnectAccount(platform.name)}
                      className="flex items-center justify-center px-3 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 text-sm"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => connectAccount(platform.name)}
                    disabled={isConnecting}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center text-sm font-medium"
                  >
                    {isConnecting ? (
                      <>
                        <ArrowPathIcon className="h-4 w-4 animate-spin mr-2" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Connect Account
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Connected Accounts Summary */}
      {connectedAccounts.length > 0 && (
        <div className="mt-8 bg-white rounded-lg border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Connected Accounts Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {connectedAccounts.filter(a => a.is_valid).length}
              </div>
              <div className="text-sm text-gray-600">Active Connections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {connectedAccounts.filter(a => !a.is_valid).length}
              </div>
              <div className="text-sm text-gray-600">Need Reconnection</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Object.keys(PLATFORMS).length - connectedAccounts.length}
              </div>
              <div className="text-sm text-gray-600">Available Platforms</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountConnection;