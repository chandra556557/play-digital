import React, { useState, useEffect } from 'react';
import {
  CalendarDaysIcon,
  DocumentTextIcon,
  ChartBarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ShareIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  PhotoIcon,
  VideoCameraIcon,
  MicrophoneIcon,
  NewspaperIcon
} from '@heroicons/react/24/outline';

interface ContentItem {
  id: string;
  title: string;
  type: 'blog' | 'video' | 'podcast' | 'infographic' | 'social';
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  author: string;
  scheduled_date?: string;
  published_date?: string;
  platform: string[];
  tags: string[];
  views: number;
  engagement: number;
  shares: number;
  content_url?: string;
  thumbnail?: string;
  description: string;
}

interface ContentCalendar {
  date: string;
  content: ContentItem[];
}

interface Analytics {
  total_content: number;
  published_this_month: number;
  total_views: number;
  total_engagement: number;
  avg_engagement_rate: number;
  top_performing_content: ContentItem[];
  content_by_type: { type: string; count: number; percentage: number }[];
  performance_trend: { date: string; views: number; engagement: number }[];
}

const ContentMarketing: React.FC = () => {
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [calendar, setCalendar] = useState<ContentCalendar[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'calendar' | 'content' | 'analytics'>('calendar');
  const [showCreateContent, setShowCreateContent] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'blog' | 'video' | 'podcast' | 'infographic' | 'social'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'draft' | 'scheduled' | 'published' | 'archived'>('all');

  // New content form state
  const [newContent, setNewContent] = useState({
    title: '',
    type: 'blog' as 'blog' | 'video' | 'podcast' | 'infographic' | 'social',
    description: '',
    scheduled_date: '',
    platform: [] as string[],
    tags: '',
    author: 'Current User'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch content items
      const contentResponse = await fetch('/api/content/items?user_id=default_user');
      const contentData = await contentResponse.json();
      setContentItems(contentData.content || []);

      // Fetch calendar
      const calendarResponse = await fetch('/api/content/calendar?user_id=default_user');
      const calendarData = await calendarResponse.json();
      setCalendar(calendarData.calendar || []);

      // Fetch analytics
      const analyticsResponse = await fetch('/api/content/analytics?user_id=default_user');
      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

    } catch (error) {
      console.error('Error fetching content marketing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/content/items?user_id=default_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newContent,
          platform: newContent.platform,
          tags: newContent.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        }),
      });

      if (response.ok) {
        const createdContent = await response.json();
        setContentItems([...contentItems, createdContent]);
        setShowCreateContent(false);
        setNewContent({
          title: '',
          type: 'blog',
          description: '',
          scheduled_date: '',
          platform: [],
          tags: '',
          author: 'Current User'
        });
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error creating content:', error);
    }
  };

  const handleContentAction = async (contentId: string, action: 'publish' | 'schedule' | 'archive' | 'delete') => {
    try {
      let endpoint = '';
      let method = 'POST';

      switch (action) {
        case 'publish':
          endpoint = `/api/content/items/${contentId}/publish`;
          break;
        case 'schedule':
          endpoint = `/api/content/items/${contentId}/schedule`;
          break;
        case 'archive':
          endpoint = `/api/content/items/${contentId}/archive`;
          break;
        case 'delete':
          endpoint = `/api/content/items/${contentId}`;
          method = 'DELETE';
          break;
      }

      const response = await fetch(`${endpoint}?user_id=default_user`, {
        method,
      });

      if (response.ok) {
        if (action === 'delete') {
          setContentItems(contentItems.filter(c => c.id !== contentId));
        } else {
          fetchData(); // Refresh data for status updates
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing content:`, error);
    }
  };

  const filteredContent = contentItems.filter(item => {
    const typeMatch = selectedType === 'all' || item.type === selectedType;
    const statusMatch = selectedStatus === 'all' || item.status === selectedStatus;
    return typeMatch && statusMatch;
  });

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'blog': return DocumentTextIcon;
      case 'video': return VideoCameraIcon;
      case 'podcast': return MicrophoneIcon;
      case 'infographic': return PhotoIcon;
      case 'social': return ShareIcon;
      default: return NewspaperIcon;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'published': return 'bg-green-100 text-green-800';
      case 'archived': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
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
          <h1 className="text-2xl font-bold text-gray-900">Content Marketing Hub</h1>
          <p className="text-gray-600">Plan, create, and track your content performance</p>
        </div>
        <button
          onClick={() => setShowCreateContent(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Create Content
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'calendar', name: 'Content Calendar', icon: CalendarDaysIcon },
            { id: 'content', name: 'Content Library', icon: DocumentTextIcon },
            { id: 'analytics', name: 'Performance Analytics', icon: ChartBarIcon }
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

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Content Calendar</h3>
            <div className="space-y-4">
              {calendar.map((day) => (
                <div key={day.date} className="border-l-4 border-blue-500 pl-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{formatDate(day.date)}</h4>
                    <span className="text-sm text-gray-500">{day.content.length} items</span>
                  </div>
                  <div className="space-y-2">
                    {day.content.map((item) => {
                      const IconComponent = getContentTypeIcon(item.type);
                      return (
                        <div key={item.id} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                          <div className="flex items-center space-x-3">
                            <IconComponent className="h-5 w-5 text-gray-400" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.title}</p>
                              <p className="text-xs text-gray-500 capitalize">{item.type} • {item.platform.join(', ')}</p>
                            </div>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Content Library Tab */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex space-x-4">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All Types</option>
              <option value="blog">Blog Posts</option>
              <option value="video">Videos</option>
              <option value="podcast">Podcasts</option>
              <option value="infographic">Infographics</option>
              <option value="social">Social Media</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContent.map((item) => {
              const IconComponent = getContentTypeIcon(item.type);
              return (
                <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-500 capitalize">{item.type}</span>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{item.description}</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>By {item.author}</span>
                      {item.published_date && (
                        <span>{formatDate(item.published_date)}</span>
                      )}
                    </div>

                    {item.status === 'published' && (
                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <EyeIcon className="h-4 w-4" />
                            <span>{formatNumber(item.views)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <ShareIcon className="h-4 w-4" />
                            <span>{formatNumber(item.shares)}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {item.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {tag}
                          </span>
                        ))}
                        {item.tags.length > 2 && (
                          <span className="text-xs text-gray-500">+{item.tags.length - 2} more</span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {item.status === 'draft' && (
                          <button
                            onClick={() => handleContentAction(item.id, 'publish')}
                            className="text-green-600 hover:text-green-900"
                          >
                            <CheckCircleIcon className="h-5 w-5" />
                          </button>
                        )}
                        <button className="text-blue-600 hover:text-blue-900">
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleContentAction(item.id, 'delete')}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DocumentTextIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Content</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {analytics.total_content}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarDaysIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Published This Month</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {analytics.published_this_month}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <EyeIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Views</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatNumber(analytics.total_views)}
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
                  <p className="text-sm font-medium text-gray-500">Avg. Engagement Rate</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {analytics.avg_engagement_rate.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content by Type */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Content by Type</h3>
            <div className="space-y-4">
              {analytics.content_by_type.map((type) => (
                <div key={type.type} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded mr-3 ${
                      type.type === 'Blog Posts' ? 'bg-blue-500' :
                      type.type === 'Videos' ? 'bg-red-500' :
                      type.type === 'Podcasts' ? 'bg-green-500' :
                      type.type === 'Infographics' ? 'bg-purple-500' : 'bg-yellow-500'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900">{type.type}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          type.type === 'Blog Posts' ? 'bg-blue-500' :
                          type.type === 'Videos' ? 'bg-red-500' :
                          type.type === 'Podcasts' ? 'bg-green-500' :
                          type.type === 'Infographics' ? 'bg-purple-500' : 'bg-yellow-500'
                        }`}
                        style={{ width: `${type.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500 w-16 text-right">
                      {type.count} ({type.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Performing Content */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Top Performing Content</h3>
            <div className="space-y-4">
              {analytics.top_performing_content.map((item, index) => {
                const IconComponent = getContentTypeIcon(item.type);
                return (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                      <IconComponent className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.title}</p>
                        <p className="text-xs text-gray-500 capitalize">{item.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatNumber(item.views)}</p>
                        <p>Views</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatNumber(item.engagement)}</p>
                        <p>Engagement</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-900">{formatNumber(item.shares)}</p>
                        <p>Shares</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Content Modal */}
      {showCreateContent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Content</h3>
              <form onSubmit={handleCreateContent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input
                    type="text"
                    value={newContent.title}
                    onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Content Type</label>
                  <select
                    value={newContent.type}
                    onChange={(e) => setNewContent({...newContent, type: e.target.value as any})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="blog">Blog Post</option>
                    <option value="video">Video</option>
                    <option value="podcast">Podcast</option>
                    <option value="infographic">Infographic</option>
                    <option value="social">Social Media</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={newContent.description}
                    onChange={(e) => setNewContent({...newContent, description: e.target.value})}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Scheduled Date</label>
                  <input
                    type="datetime-local"
                    value={newContent.scheduled_date}
                    onChange={(e) => setNewContent({...newContent, scheduled_date: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={newContent.tags}
                    onChange={(e) => setNewContent({...newContent, tags: e.target.value})}
                    placeholder="marketing, seo, content"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateContent(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Create Content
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

export default ContentMarketing;