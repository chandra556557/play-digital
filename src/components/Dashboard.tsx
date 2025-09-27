import React from 'react';
import { 
  MagnifyingGlassIcon, 
  ChartBarIcon, 
  DocumentMagnifyingGlassIcon, 
  SparklesIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  EyeIcon,
  LinkIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  LightBulbIcon,
  HomeIcon
} from '@heroicons/react/24/outline';

const Dashboard: React.FC = () => {
  const stats = [
    {
      name: 'Total Keywords',
      value: '2,847',
      change: '+12.5%',
      changeType: 'positive',
      icon: MagnifyingGlassIcon,
      color: 'blue'
    },
    {
      name: 'Organic Traffic',
      value: '45.2K',
      change: '+8.2%',
      changeType: 'positive',
      icon: EyeIcon,
      color: 'green'
    },
    {
      name: 'Backlinks',
      value: '12.4K',
      change: '+3.1%',
      changeType: 'positive',
      icon: LinkIcon,
      color: 'purple'
    },
    {
      name: 'Site Health',
      value: '87/100',
      change: '+5.2%',
      changeType: 'positive',
      icon: CheckCircleIcon,
      color: 'emerald'
    }
  ];

  const recentActivities = [
    {
      type: 'keyword',
      title: 'New keyword "digital marketing" added',
      time: '2 hours ago',
      status: 'success'
    },
    {
      type: 'audit',
      title: 'Site audit completed for example.com',
      time: '4 hours ago',
      status: 'warning'
    },
    {
      type: 'backlink',
      title: 'New backlink from techcrunch.com',
      time: '6 hours ago',
      status: 'success'
    },
    {
      type: 'competitor',
      title: 'Competitor analysis updated',
      time: '1 day ago',
      status: 'info'
    }
  ];

  const quickActions = [
    {
      name: 'Dashboard',
      description: 'View overview and analytics',
      icon: HomeIcon,
      color: 'blue',
      href: '#dashboard'
    },
    {
      name: 'Keyword Research',
      description: 'Find new keyword opportunities',
      icon: MagnifyingGlassIcon,
      color: 'green',
      href: '#keywords'
    },
    {
      name: 'Site Audit',
      description: 'Check your website SEO health',
      icon: DocumentMagnifyingGlassIcon,
      color: 'purple',
      href: '#site-audit'
    },
    {
      name: 'Advanced SEO',
      description: 'Advanced optimization tools',
      icon: SparklesIcon,
      color: 'amber',
      href: '#advanced-seo'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      purple: 'from-purple-500 to-purple-600',
      emerald: 'from-emerald-500 to-emerald-600',
      amber: 'from-amber-500 to-amber-600'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <InformationCircleIcon className="w-4 h-4 text-blue-500" />;
      default:
        return <InformationCircleIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, Admin!</h1>
            <p className="text-blue-100 text-lg">Here's what's happening with your SEO today.</p>
          </div>
          <div className="hidden md:block">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <SparklesIcon className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-r ${getColorClasses(stat.color)} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
                             <div className={`flex items-center space-x-1 text-sm ${
                 stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
               }`}>
                 {stat.changeType === 'positive' ? (
                   <ArrowTrendingUpIcon className="w-4 h-4" />
                 ) : (
                   <ArrowTrendingDownIcon className="w-4 h-4" />
                 )}
                 <span className="font-medium">{stat.change}</span>
               </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-gray-600">{stat.name}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.name}
              className="group p-4 border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-md transition-all duration-200 text-left"
            >
              <div className={`w-10 h-10 bg-gradient-to-r ${getColorClasses(action.color)} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{action.name}</h3>
              <p className="text-sm text-gray-600">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View all</button>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                {getStatusIcon(activity.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <ClockIcon className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Performance Overview</h2>
          <div className="space-y-6">
            {/* SEO Score */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Overall SEO Score</span>
                <span className="text-sm font-bold text-green-600">87/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full" style={{ width: '87%' }}></div>
              </div>
            </div>

            {/* Page Speed */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Page Speed</span>
                <span className="text-sm font-bold text-blue-600">92/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full" style={{ width: '92%' }}></div>
              </div>
            </div>

            {/* Mobile Friendliness */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Mobile Friendliness</span>
                <span className="text-sm font-bold text-purple-600">95/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full" style={{ width: '95%' }}></div>
              </div>
            </div>

            {/* Security */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Security</span>
                <span className="text-sm font-bold text-emerald-600">100/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tips & Recommendations */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <LightBulbIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Pro Tip</h3>
            <p className="text-gray-700 mb-4">
              Your site is performing well! Consider focusing on long-tail keywords to capture more specific search intent and improve conversion rates.
            </p>
            <button className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium">
              Get Recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
