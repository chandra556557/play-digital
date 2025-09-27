import React, { useState } from 'react';
import { 
  MagnifyingGlassIcon, 
  ChartBarIcon, 
  DocumentMagnifyingGlassIcon, 
  SparklesIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  HomeIcon,
  CpuChipIcon,
  ShareIcon,
  EyeIcon,
  EnvelopeIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  CogIcon,
  PuzzlePieceIcon
} from '@heroicons/react/24/outline';

interface LayoutProps {
  children: React.ReactNode;
  currentTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentTab, onTabChange }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { 
      id: 'dashboard', 
      name: 'Dashboard', 
      icon: HomeIcon,
      description: 'Overview and analytics'
    },
    { 
      id: 'keywords', 
      name: 'Keyword Research', 
      icon: MagnifyingGlassIcon,
      description: 'Research and analyze keywords'
    },
    { 
      id: 'competitors', 
      name: 'Competitor Analysis', 
      icon: ChartBarIcon,
      description: 'Analyze competitor performance'
    },
    { 
      id: 'site-audit', 
      name: 'Site Audit', 
      icon: DocumentMagnifyingGlassIcon,
      description: 'Technical SEO audit'
    },
    { 
      id: 'advanced-seo', 
      name: 'Advanced SEO', 
      icon: SparklesIcon,
      description: 'Advanced SEO tools'
    },
    { 
      id: 'ai-seo', 
      name: 'AI SEO Learning', 
      icon: CpuChipIcon,
      description: 'AI-powered SEO insights'
    },
    { 
      id: 'social-media', 
      name: 'Social Media', 
      icon: ShareIcon,
      description: 'Social media management'
    },
    { 
      id: 'social-listening', 
      name: 'Social Listening', 
      icon: EyeIcon,
      description: 'Monitor social conversations'
    },
    { 
      id: 'email-marketing', 
      name: 'Email Marketing', 
      icon: EnvelopeIcon,
      description: 'Email campaigns and analytics'
    },
    { 
      id: 'lead-generation', 
      name: 'Lead Generation', 
      icon: UserGroupIcon,
      description: 'Lead capture forms and management'
    },
    { 
      id: 'paid-advertising', 
      name: 'Paid Advertising', 
      icon: CurrencyDollarIcon,
      description: 'Google Ads and Facebook Ads management'
    },
    { 
      id: 'content-marketing', 
      name: 'Content Marketing', 
      icon: DocumentTextIcon,
      description: 'Content calendar and performance tracking'
    },
    { 
      id: 'marketing-automation', 
      name: 'Marketing Automation', 
      icon: CogIcon,
      description: 'Automated workflows and campaigns'
    },
    { 
      id: 'analytics-reporting', 
      name: 'Analytics & Reporting', 
      icon: ChartBarIcon,
      description: 'Advanced analytics and custom reports'
    },
    { 
      id: 'integration-management', 
      name: 'Integration Management', 
      icon: PuzzlePieceIcon,
      description: 'Manage third-party integrations and APIs'
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:z-auto lg:flex-shrink-0 flex flex-col ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <MagnifyingGlassIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">SEO Analytics</h1>
              <p className="text-xs text-gray-500">Enterprise Platform</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-6 px-3 flex-1">
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 border-r-2 border-blue-600 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 mr-3 ${
                    isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`} />
                  <div className="text-left">
                    <div className="font-medium">{item.name}</div>
                    <div className={`text-xs ${
                      isActive ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <UserCircleIcon className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">Admin User</p>
              <p className="text-xs text-gray-500">admin@company.com</p>
            </div>
            <button className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100">
              <Cog6ToothIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top header */}
        <header className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <Bars3Icon className="w-6 h-6" />
              </button>
              <div className="ml-4 lg:ml-0">
                <h2 className="text-xl font-semibold text-gray-900">
                  {navigation.find(item => item.id === currentTab)?.name || 'Dashboard'}
                </h2>
                <p className="text-sm text-gray-500">
                  {navigation.find(item => item.id === currentTab)?.description || 'SEO Analytics Platform'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="hidden md:block">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <MagnifyingGlassIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Notifications */}
              <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <BellIcon className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* User menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium text-gray-900">Admin User</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-white">A</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8 bg-gray-50 flex-1">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;