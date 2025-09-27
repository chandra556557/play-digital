import React, { useState, useEffect } from 'react';
import {
  CogIcon,
  PlayIcon,
  PauseIcon,
  StopIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  EnvelopeIcon,
  UserGroupIcon,
  TagIcon,
  BellIcon,
  CalendarDaysIcon,
  FunnelIcon,
  ArrowPathIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'delay';
  name: string;
  description: string;
  config: any;
  position: { x: number; y: number };
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'draft';
  trigger_type: string;
  steps: WorkflowStep[];
  created_date: string;
  last_run: string;
  total_runs: number;
  success_rate: number;
  conversion_rate: number;
}

interface AutomationStats {
  total_workflows: number;
  active_workflows: number;
  total_executions: number;
  avg_conversion_rate: number;
  leads_generated: number;
  emails_sent: number;
  recent_activity: {
    workflow_name: string;
    action: string;
    timestamp: string;
    status: 'success' | 'failed';
  }[];
  performance_metrics: {
    workflow_id: string;
    workflow_name: string;
    executions: number;
    conversion_rate: number;
    revenue_generated: number;
  }[];
}

const MarketingAutomation: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [stats, setStats] = useState<AutomationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'workflows' | 'analytics' | 'templates'>('workflows');
  const [showCreateWorkflow, setShowCreateWorkflow] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);

  // New workflow form state
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger_type: 'form_submission',
    steps: [] as WorkflowStep[]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch workflows
      const workflowsResponse = await fetch('/api/automation/workflows?user_id=default_user');
      const workflowsData = await workflowsResponse.json();
      setWorkflows(workflowsData.workflows || []);

      // Fetch stats
      const statsResponse = await fetch('/api/automation/stats?user_id=default_user');
      const statsData = await statsResponse.json();
      setStats(statsData);

    } catch (error) {
      console.error('Error fetching automation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/automation/workflows?user_id=default_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWorkflow),
      });

      if (response.ok) {
        const createdWorkflow = await response.json();
        setWorkflows([...workflows, createdWorkflow]);
        setShowCreateWorkflow(false);
        setNewWorkflow({
          name: '',
          description: '',
          trigger_type: 'form_submission',
          steps: []
        });
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error creating workflow:', error);
    }
  };

  const handleWorkflowAction = async (workflowId: string, action: 'start' | 'pause' | 'stop' | 'delete') => {
    try {
      let endpoint = '';
      let method = 'POST';

      switch (action) {
        case 'start':
          endpoint = `/api/automation/workflows/${workflowId}/start`;
          break;
        case 'pause':
          endpoint = `/api/automation/workflows/${workflowId}/pause`;
          break;
        case 'stop':
          endpoint = `/api/automation/workflows/${workflowId}/stop`;
          break;
        case 'delete':
          endpoint = `/api/automation/workflows/${workflowId}`;
          method = 'DELETE';
          break;
      }

      const response = await fetch(`${endpoint}?user_id=default_user`, {
        method,
      });

      if (response.ok) {
        if (action === 'delete') {
          setWorkflows(workflows.filter(w => w.id !== workflowId));
        } else {
          fetchData(); // Refresh data for status updates
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing workflow:`, error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTriggerIcon = (triggerType: string) => {
    switch (triggerType) {
      case 'form_submission': return UserGroupIcon;
      case 'email_opened': return EnvelopeIcon;
      case 'page_visit': return EyeIcon;
      case 'tag_added': return TagIcon;
      case 'date_based': return CalendarDaysIcon;
      default: return BellIcon;
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
          <h1 className="text-2xl font-bold text-gray-900">Marketing Automation</h1>
          <p className="text-gray-600">Automate your marketing workflows and nurture leads</p>
        </div>
        <button
          onClick={() => setShowCreateWorkflow(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Create Workflow
        </button>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CogIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Workflows</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.total_workflows}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <PlayIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Workflows</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.active_workflows}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ArrowPathIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Executions</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {formatNumber(stats.total_executions)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FunnelIcon className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg. Conversion Rate</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.avg_conversion_rate.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'workflows', name: 'Workflows', icon: CogIcon },
            { id: 'analytics', name: 'Analytics', icon: ChartBarIcon },
            { id: 'templates', name: 'Templates', icon: FunnelIcon }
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

      {/* Workflows Tab */}
      {activeTab === 'workflows' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {workflows.map((workflow) => {
              const TriggerIcon = getTriggerIcon(workflow.trigger_type);
              return (
                <div key={workflow.id} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <TriggerIcon className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-500 capitalize">
                          {workflow.trigger_type.replace('_', ' ')}
                        </span>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(workflow.status)}`}>
                        {workflow.status}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{workflow.name}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{workflow.description}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Total Runs:</span>
                        <span className="font-medium">{formatNumber(workflow.total_runs)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Success Rate:</span>
                        <span className="font-medium">{workflow.success_rate.toFixed(1)}%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Conversion Rate:</span>
                        <span className="font-medium">{workflow.conversion_rate.toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500 mb-4">
                      Last run: {workflow.last_run ? formatDate(workflow.last_run) : 'Never'}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {workflow.status === 'active' ? (
                          <button
                            onClick={() => handleWorkflowAction(workflow.id, 'pause')}
                            className="text-yellow-600 hover:text-yellow-900"
                            title="Pause"
                          >
                            <PauseIcon className="h-5 w-5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleWorkflowAction(workflow.id, 'start')}
                            className="text-green-600 hover:text-green-900"
                            title="Start"
                          >
                            <PlayIcon className="h-5 w-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleWorkflowAction(workflow.id, 'stop')}
                          className="text-red-600 hover:text-red-900"
                          title="Stop"
                        >
                          <StopIcon className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedWorkflow(workflow)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleWorkflowAction(workflow.id, 'delete')}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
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
      {activeTab === 'analytics' && stats && (
        <div className="space-y-6">
          {/* Performance Metrics */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Workflow Performance</h3>
            <div className="space-y-4">
              {stats.performance_metrics.map((metric) => (
                <div key={metric.workflow_id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{metric.workflow_name}</p>
                    <p className="text-xs text-gray-500">{formatNumber(metric.executions)} executions</p>
                  </div>
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{metric.conversion_rate.toFixed(1)}%</p>
                      <p className="text-gray-500">Conversion</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-gray-900">${formatNumber(metric.revenue_generated)}</p>
                      <p className="text-gray-500">Revenue</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {stats.recent_activity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full ${
                    activity.status === 'success' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.workflow_name}</p>
                    <p className="text-xs text-gray-500">{activity.action}</p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatDate(activity.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: 'Welcome Series',
                description: 'Onboard new subscribers with a series of welcome emails',
                trigger: 'Form Submission',
                steps: 5,
                category: 'Email Marketing'
              },
              {
                name: 'Lead Nurturing',
                description: 'Nurture leads based on their behavior and engagement',
                trigger: 'Lead Score Change',
                steps: 8,
                category: 'Lead Generation'
              },
              {
                name: 'Abandoned Cart Recovery',
                description: 'Re-engage customers who abandoned their shopping cart',
                trigger: 'Cart Abandonment',
                steps: 3,
                category: 'E-commerce'
              },
              {
                name: 'Re-engagement Campaign',
                description: 'Win back inactive subscribers with targeted content',
                trigger: 'Inactivity Period',
                steps: 4,
                category: 'Retention'
              },
              {
                name: 'Event Follow-up',
                description: 'Follow up with event attendees and non-attendees',
                trigger: 'Event Completion',
                steps: 6,
                category: 'Events'
              },
              {
                name: 'Product Launch',
                description: 'Announce new products to segmented audiences',
                trigger: 'Product Release',
                steps: 7,
                category: 'Product Marketing'
              }
            ].map((template, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {template.category}
                  </span>
                  <span className="text-sm text-gray-500">{template.steps} steps</span>
                </div>
                
                <h3 className="text-lg font-medium text-gray-900 mb-2">{template.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Trigger: {template.trigger}
                  </div>
                  <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                    Use Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Workflow Modal */}
      {showCreateWorkflow && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Workflow</h3>
              <form onSubmit={handleCreateWorkflow} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Workflow Name</label>
                  <input
                    type="text"
                    value={newWorkflow.name}
                    onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={newWorkflow.description}
                    onChange={(e) => setNewWorkflow({...newWorkflow, description: e.target.value})}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Trigger Type</label>
                  <select
                    value={newWorkflow.trigger_type}
                    onChange={(e) => setNewWorkflow({...newWorkflow, trigger_type: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="form_submission">Form Submission</option>
                    <option value="email_opened">Email Opened</option>
                    <option value="page_visit">Page Visit</option>
                    <option value="tag_added">Tag Added</option>
                    <option value="date_based">Date Based</option>
                  </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateWorkflow(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Create Workflow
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

export default MarketingAutomation;