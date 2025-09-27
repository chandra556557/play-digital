import React, { useState, useEffect } from 'react';
import {
  PuzzlePieceIcon,
  CloudIcon,
  LinkIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  Cog6ToothIcon,
  ArrowPathIcon,
  TrashIcon,
  EyeIcon,
  DocumentTextIcon,
  KeyIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  BoltIcon,
  ChartBarIcon,
  EnvelopeIcon,
  ShareIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  icon: string;
  lastSync: string;
  dataPoints: number;
  version: string;
  provider: string;
}

interface IntegrationCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  count: number;
}

const IntegrationManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'integrations', name: 'Integrations', icon: PuzzlePieceIcon },
    { id: 'api-keys', name: 'API Keys', icon: KeyIcon },
    { id: 'webhooks', name: 'Webhooks', icon: BoltIcon },
    { id: 'logs', name: 'Activity Logs', icon: DocumentTextIcon }
  ];

  const categories: IntegrationCategory[] = [
    { id: 'all', name: 'All Integrations', icon: PuzzlePieceIcon, count: 24 },
    { id: 'analytics', name: 'Analytics', icon: ChartBarIcon, count: 6 },
    { id: 'email', name: 'Email Marketing', icon: EnvelopeIcon, count: 4 },
    { id: 'social', name: 'Social Media', icon: ShareIcon, count: 5 },
    { id: 'crm', name: 'CRM', icon: GlobeAltIcon, count: 3 },
    { id: 'automation', name: 'Automation', icon: CpuChipIcon, count: 4 },
    { id: 'cloud', name: 'Cloud Storage', icon: CloudIcon, count: 2 }
  ];

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const response = await fetch('/api/integrations');
      const data = await response.json();
      setIntegrations(data.integrations || []);
    } catch (error) {
      console.error('Error fetching integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (integrationId: string) => {
    try {
      await fetch(`/api/integrations/${integrationId}/connect`, {
        method: 'POST'
      });
      fetchIntegrations();
    } catch (error) {
      console.error('Error connecting integration:', error);
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    try {
      await fetch(`/api/integrations/${integrationId}/disconnect`, {
        method: 'POST'
      });
      fetchIntegrations();
    } catch (error) {
      console.error('Error disconnecting integration:', error);
    }
  };

  const handleSync = async (integrationId: string) => {
    try {
      await fetch(`/api/integrations/${integrationId}/sync`, {
        method: 'POST'
      });
      fetchIntegrations();
    } catch (error) {
      console.error('Error syncing integration:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <XCircleIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredIntegrations = integrations.filter(integration => {
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <PuzzlePieceIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Integrations</p>
              <p className="text-2xl font-semibold text-gray-900">24</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Connections</p>
              <p className="text-2xl font-semibold text-gray-900">18</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ArrowPathIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Data Synced Today</p>
              <p className="text-2xl font-semibold text-gray-900">1.2M</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Issues</p>
              <p className="text-2xl font-semibold text-gray-900">2</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { action: 'Google Analytics connected', time: '2 minutes ago', status: 'success' },
              { action: 'Mailchimp sync completed', time: '15 minutes ago', status: 'success' },
              { action: 'Facebook Ads connection failed', time: '1 hour ago', status: 'error' },
              { action: 'Salesforce data imported', time: '2 hours ago', status: 'success' },
              { action: 'Slack webhook configured', time: '3 hours ago', status: 'success' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-400' : 'bg-red-400'
                }`} />
                <span className="text-sm text-gray-900">{activity.action}</span>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderIntegrations = () => (
    <div className="space-y-6">
      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
        <div className="flex space-x-3">
          <input
            type="text"
            placeholder="Search integrations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Integration</span>
          </button>
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((integration) => (
          <div key={integration.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <img src={integration.icon} alt={integration.name} className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{integration.name}</h3>
                  <p className="text-sm text-gray-500">{integration.provider}</p>
                </div>
              </div>
              {getStatusIcon(integration.status)}
            </div>

            <p className="mt-3 text-sm text-gray-600">{integration.description}</p>

            <div className="mt-4 flex items-center justify-between">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integration.status)}`}>
                {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
              </span>
              <span className="text-xs text-gray-500">v{integration.version}</span>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              <p>Last sync: {integration.lastSync}</p>
              <p>Data points: {integration.dataPoints.toLocaleString()}</p>
            </div>

            <div className="mt-4 flex space-x-2">
              {integration.status === 'connected' ? (
                <>
                  <button
                    onClick={() => handleSync(integration.id)}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-1"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                    <span>Sync</span>
                  </button>
                  <button
                    onClick={() => handleDisconnect(integration.id)}
                    className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleConnect(integration.id)}
                  className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 flex items-center justify-center space-x-1"
                >
                  <LinkIcon className="h-4 w-4" />
                  <span>Connect</span>
                </button>
              )}
              <button className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200">
                <Cog6ToothIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAPIKeys = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">API Keys</h3>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <PlusIcon className="h-4 w-4" />
            <span>Generate Key</span>
          </button>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { name: 'Production API Key', key: 'sk_live_...', created: '2024-01-15', lastUsed: '2 hours ago', status: 'active' },
              { name: 'Development API Key', key: 'sk_test_...', created: '2024-01-10', lastUsed: '1 day ago', status: 'active' },
              { name: 'Webhook API Key', key: 'sk_webhook_...', created: '2024-01-05', lastUsed: '3 days ago', status: 'inactive' }
            ].map((apiKey, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">{apiKey.name}</h4>
                  <p className="text-sm text-gray-500 font-mono">{apiKey.key}</p>
                  <p className="text-xs text-gray-400">Created: {apiKey.created} • Last used: {apiKey.lastUsed}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    apiKey.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {apiKey.status}
                  </span>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderWebhooks = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Webhooks</h3>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <PlusIcon className="h-4 w-4" />
            <span>Add Webhook</span>
          </button>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { name: 'Lead Notification', url: 'https://api.example.com/webhooks/leads', events: ['lead.created', 'lead.updated'], status: 'active' },
              { name: 'Campaign Updates', url: 'https://api.example.com/webhooks/campaigns', events: ['campaign.started', 'campaign.completed'], status: 'active' },
              { name: 'Analytics Sync', url: 'https://api.example.com/webhooks/analytics', events: ['analytics.daily'], status: 'inactive' }
            ].map((webhook, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">{webhook.name}</h4>
                  <p className="text-sm text-gray-500 font-mono">{webhook.url}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {webhook.events.map((event, eventIndex) => (
                      <span key={eventIndex} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        {event}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    webhook.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {webhook.status}
                  </span>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Cog6ToothIcon className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Activity Logs</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { timestamp: '2024-01-20 14:30:25', action: 'Integration connected', details: 'Google Analytics successfully connected', type: 'success' },
              { timestamp: '2024-01-20 14:25:12', action: 'Data sync completed', details: 'Mailchimp: 1,250 contacts synchronized', type: 'info' },
              { timestamp: '2024-01-20 14:20:45', action: 'Connection failed', details: 'Facebook Ads: Authentication error', type: 'error' },
              { timestamp: '2024-01-20 14:15:33', action: 'Webhook triggered', details: 'Lead notification sent to Slack', type: 'info' },
              { timestamp: '2024-01-20 14:10:18', action: 'API key generated', details: 'New production API key created', type: 'success' }
            ].map((log, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  log.type === 'success' ? 'bg-green-400' : 
                  log.type === 'error' ? 'bg-red-400' : 'bg-blue-400'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{log.action}</h4>
                    <span className="text-xs text-gray-500">{log.timestamp}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Integration Management</h1>
        <p className="mt-2 text-gray-600">Manage third-party integrations and API connections</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'integrations' && renderIntegrations()}
      {activeTab === 'api-keys' && renderAPIKeys()}
      {activeTab === 'webhooks' && renderWebhooks()}
      {activeTab === 'logs' && renderLogs()}
    </div>
  );
};

export default IntegrationManagement;