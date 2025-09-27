import React, { useState, useEffect } from 'react';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  EyeIcon,
  CursorArrowRaysIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  PlayIcon,
  PauseIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface Campaign {
  id: string;
  name: string;
  platform: 'google' | 'facebook';
  status: 'active' | 'paused' | 'draft';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
  created_date: string;
  end_date?: string;
}

interface AdAccount {
  id: string;
  platform: 'google' | 'facebook';
  name: string;
  status: 'connected' | 'disconnected';
  currency: string;
  balance: number;
}

interface Analytics {
  total_campaigns: number;
  total_spend: number;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  avg_ctr: number;
  avg_cpc: number;
  avg_roas: number;
  spend_by_platform: { platform: string; spend: number; percentage: number }[];
  performance_trend: { date: string; spend: number; conversions: number; roas: number }[];
}

const PaidAdvertising: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'campaigns' | 'accounts'>('overview');
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'google' | 'facebook'>('all');

  // New campaign form state
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    platform: 'google' as 'google' | 'facebook',
    budget: '',
    objective: '',
    target_audience: '',
    keywords: '',
    ad_copy: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch campaigns
      const campaignsResponse = await fetch('/api/ads/campaigns?user_id=default_user');
      const campaignsData = await campaignsResponse.json();
      setCampaigns(campaignsData.campaigns || []);

      // Fetch accounts
      const accountsResponse = await fetch('/api/ads/accounts?user_id=default_user');
      const accountsData = await accountsResponse.json();
      setAccounts(accountsData.accounts || []);

      // Fetch analytics
      const analyticsResponse = await fetch('/api/ads/analytics?user_id=default_user');
      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

    } catch (error) {
      console.error('Error fetching advertising data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/ads/campaigns?user_id=default_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newCampaign,
          budget: parseFloat(newCampaign.budget)
        }),
      });

      if (response.ok) {
        const createdCampaign = await response.json();
        setCampaigns([...campaigns, createdCampaign]);
        setShowCreateCampaign(false);
        setNewCampaign({
          name: '',
          platform: 'google',
          budget: '',
          objective: '',
          target_audience: '',
          keywords: '',
          ad_copy: ''
        });
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error creating campaign:', error);
    }
  };

  const handleCampaignAction = async (campaignId: string, action: 'pause' | 'resume' | 'delete') => {
    try {
      let endpoint = '';
      let method = 'POST';

      switch (action) {
        case 'pause':
          endpoint = `/api/ads/campaigns/${campaignId}/pause`;
          break;
        case 'resume':
          endpoint = `/api/ads/campaigns/${campaignId}/resume`;
          break;
        case 'delete':
          endpoint = `/api/ads/campaigns/${campaignId}`;
          method = 'DELETE';
          break;
      }

      const response = await fetch(`${endpoint}?user_id=default_user`, {
        method,
      });

      if (response.ok) {
        if (action === 'delete') {
          setCampaigns(campaigns.filter(c => c.id !== campaignId));
        } else {
          fetchData(); // Refresh data for status updates
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing campaign:`, error);
    }
  };

  const connectAccount = async (platform: 'google' | 'facebook') => {
    try {
      const response = await fetch(`/api/ads/accounts/connect?user_id=default_user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ platform }),
      });

      if (response.ok) {
        fetchData(); // Refresh accounts
      }
    } catch (error) {
      console.error('Error connecting account:', error);
    }
  };

  const filteredCampaigns = selectedPlatform === 'all' 
    ? campaigns 
    : campaigns.filter(c => c.platform === selectedPlatform);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paid Advertising</h1>
          <p className="text-gray-600">Manage your Google Ads and Facebook Ads campaigns</p>
        </div>
        <button
          onClick={() => setShowCreateCampaign(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Create Campaign
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: ChartBarIcon },
            { id: 'campaigns', name: 'Campaigns', icon: CursorArrowRaysIcon },
            { id: 'accounts', name: 'Ad Accounts', icon: CurrencyDollarIcon }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
            >
              <tab.icon className="h-5 w-5" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Spend</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(analytics.total_spend)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <EyeIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Impressions</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatNumber(analytics.total_impressions)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CursorArrowRaysIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Clicks</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatNumber(analytics.total_clicks)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ArrowTrendingUpIcon className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">ROAS</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {analytics.avg_roas.toFixed(2)}x
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Platform Performance */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Spend by Platform</h3>
            <div className="space-y-4">
              {analytics.spend_by_platform.map((platform) => (
                <div key={platform.platform} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded mr-3 ${
                      platform.platform === 'Google Ads' ? 'bg-blue-500' : 'bg-blue-700'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900">{platform.platform}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          platform.platform === 'Google Ads' ? 'bg-blue-500' : 'bg-blue-700'
                        }`}
                        style={{ width: `${platform.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500 w-16 text-right">
                      {formatCurrency(platform.spend)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          {/* Platform Filter */}
          <div className="flex space-x-4">
            {[
              { id: 'all', name: 'All Platforms' },
              { id: 'google', name: 'Google Ads' },
              { id: 'facebook', name: 'Facebook Ads' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedPlatform(filter.id as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  selectedPlatform === filter.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter.name}
              </button>
            ))}
          </div>

          {/* Campaigns List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {filteredCampaigns.map((campaign) => (
                <li key={campaign.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-3 ${
                        campaign.status === 'active' ? 'bg-green-400' :
                        campaign.status === 'paused' ? 'bg-yellow-400' : 'bg-gray-400'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{campaign.name}</p>
                        <p className="text-sm text-gray-500 capitalize">
                          {campaign.platform} • {campaign.status}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatCurrency(campaign.spent)}</p>
                        <p>Spent</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatNumber(campaign.impressions)}</p>
                        <p>Impressions</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatNumber(campaign.clicks)}</p>
                        <p>Clicks</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{campaign.ctr.toFixed(2)}%</p>
                        <p>CTR</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{campaign.roas.toFixed(2)}x</p>
                        <p>ROAS</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {campaign.status === 'active' ? (
                        <button
                          onClick={() => handleCampaignAction(campaign.id, 'pause')}
                          className="text-yellow-600 hover:text-yellow-900"
                        >
                          <PauseIcon className="h-5 w-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleCampaignAction(campaign.id, 'resume')}
                          className="text-green-600 hover:text-green-900"
                        >
                          <PlayIcon className="h-5 w-5" />
                        </button>
                      )}
                      <button className="text-blue-600 hover:text-blue-900">
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleCampaignAction(campaign.id, 'delete')}
                        className="text-red-600 hover:text-red-900"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Accounts Tab */}
      {activeTab === 'accounts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Ads Account */}
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Google Ads</h3>
                {accounts.find(a => a.platform === 'google')?.status === 'connected' ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Disconnected
                  </span>
                )}
              </div>
              
              {accounts.find(a => a.platform === 'google')?.status === 'connected' ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    Account: {accounts.find(a => a.platform === 'google')?.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Balance: {formatCurrency(accounts.find(a => a.platform === 'google')?.balance || 0)}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Connect your Google Ads account to start managing campaigns.
                  </p>
                  <button
                    onClick={() => connectAccount('google')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Connect Google Ads
                  </button>
                </div>
              )}
            </div>

            {/* Facebook Ads Account */}
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Facebook Ads</h3>
                {accounts.find(a => a.platform === 'facebook')?.status === 'connected' ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Disconnected
                  </span>
                )}
              </div>
              
              {accounts.find(a => a.platform === 'facebook')?.status === 'connected' ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    Account: {accounts.find(a => a.platform === 'facebook')?.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Balance: {formatCurrency(accounts.find(a => a.platform === 'facebook')?.balance || 0)}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Connect your Facebook Ads account to start managing campaigns.
                  </p>
                  <button
                    onClick={() => connectAccount('facebook')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Connect Facebook Ads
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showCreateCampaign && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Campaign</h3>
              <form onSubmit={handleCreateCampaign} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Campaign Name</label>
                  <input
                    type="text"
                    value={newCampaign.name}
                    onChange={(e) => setNewCampaign({...newCampaign, name: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Platform</label>
                  <select
                    value={newCampaign.platform}
                    onChange={(e) => setNewCampaign({...newCampaign, platform: e.target.value as 'google' | 'facebook'})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="google">Google Ads</option>
                    <option value="facebook">Facebook Ads</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Daily Budget ($)</label>
                  <input
                    type="number"
                    value={newCampaign.budget}
                    onChange={(e) => setNewCampaign({...newCampaign, budget: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Campaign Objective</label>
                  <input
                    type="text"
                    value={newCampaign.objective}
                    onChange={(e) => setNewCampaign({...newCampaign, objective: e.target.value})}
                    placeholder="e.g., Brand Awareness, Lead Generation"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateCampaign(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Create Campaign
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaidAdvertising;