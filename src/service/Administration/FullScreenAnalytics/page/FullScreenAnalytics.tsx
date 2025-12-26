import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter,
  RadialBarChart, RadialBar, ComposedChart
} from 'recharts';
import {
  FiUsers, FiActivity, FiAlertTriangle, FiTrendingUp, FiMonitor, FiClock,
  FiRefreshCw, FiDownload, FiFilter, FiSearch, FiMaximize2, FiMinimize2,
  FiBarChart, FiPieChart, FiTrendingDown, FiZap, FiGlobe, FiDatabase,
  FiCpu, FiHardDrive, FiWifi, FiCalendar, FiUser, FiSettings
} from 'react-icons/fi';
import { useComponentAnalytics } from '../../../../hooks/useAnalytics';
import { analyticsService } from '../../../../services/analyticsService';

interface AnalyticsData {
  users: any[];
  sessions: any[];
  errors: any[];
  features: any[];
  performance: any[];
  realtime: any;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const FullScreenAnalytics: React.FC = () => {
  const analytics = useComponentAnalytics('FullScreenAnalytics');
  
  const [data, setData] = useState<AnalyticsData>({
    users: [],
    sessions: [],
    errors: [],
    features: [],
    performance: [],
    realtime: {}
  });
  
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeView, setActiveView] = useState('overview');
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<any>(null);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  const [userDetailData, setUserDetailData] = useState<any>(null);
  const [loadingUserDetail, setLoadingUserDetail] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
    const interval = setInterval(loadAnalyticsData, refreshInterval);
    return () => clearInterval(interval);
  }, [selectedTimeRange, refreshInterval]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      
      switch (selectedTimeRange) {
        case '1h':
          startDate.setHours(startDate.getHours() - 1);
          break;
        case '24h':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        default:
          startDate.setDate(startDate.getDate() - 1);
      }

      // Fetch all analytics data with proper error handling
      let usersData = [];
      let statusData = {};

      try {
        const [usersResponse, statusResponse] = await Promise.all([
          analyticsService.getAllUsers({
            start_date: startDate.toISOString(),
            end_date: endDate.toISOString(),
            limit: 100
          }),
          analyticsService.getStatus()
        ]);

        // Safely extract users data
        if (usersResponse && usersResponse.success && usersResponse.data && Array.isArray(usersResponse.data)) {
          usersData = usersResponse.data;
        } else if (usersResponse && usersResponse.data && usersResponse.data.data && Array.isArray(usersResponse.data.data)) {
          usersData = usersResponse.data.data;
        }

        // Safely extract status data
        if (statusResponse && statusResponse.success && statusResponse.data) {
          statusData = statusResponse.data.data || statusResponse.data;
        }
      } catch (apiError) {
        console.warn('API call failed, using mock data:', apiError);
        // Use mock data if API fails
        usersData = generateMockUsers();
        statusData = generateMockStatus();
      }

      // Process and set data with safe defaults
      setData({
        users: usersData,
        sessions: generateSessionData(),
        errors: generateErrorData(),
        features: generateFeatureData(),
        performance: generatePerformanceData(),
        realtime: statusData
      });

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      // Set safe default data on error
      setData({
        users: generateMockUsers(),
        sessions: generateSessionData(),
        errors: generateErrorData(),
        features: generateFeatureData(),
        performance: generatePerformanceData(),
        realtime: generateMockStatus()
      });
    } finally {
      setLoading(false);
    }
  };

  // Generate mock users data for fallback
  const generateMockUsers = () => {
    return [
      {
        username: 'admin',
        user_role: 'administrator',
        member_number: null,
        session_count: 15,
        error_count: 2,
        last_activity: new Date().toISOString()
      },
      {
        username: 'john.doe',
        user_role: 'member',
        member_number: 'MEM001',
        session_count: 8,
        error_count: 0,
        last_activity: new Date(Date.now() - 3600000).toISOString()
      },
      {
        username: 'jane.smith',
        user_role: 'member',
        member_number: 'MEM002',
        session_count: 12,
        error_count: 1,
        last_activity: new Date(Date.now() - 7200000).toISOString()
      }
    ];
  };

  // Generate mock status data for fallback
  const generateMockStatus = () => {
    return {
      active_sessions: Math.floor(Math.random() * 20) + 5,
      total_errors: Math.floor(Math.random() * 10) + 2,
      unresolved_errors: Math.floor(Math.random() * 5) + 1
    };
  };

  // Generate mock data for demonstration
  const generateSessionData = () => {
    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = new Date();
      hour.setHours(hour.getHours() - (23 - i));
      return {
        time: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        sessions: Math.floor(Math.random() * 50) + 10,
        users: Math.floor(Math.random() * 30) + 5,
        errors: Math.floor(Math.random() * 5),
      };
    });
    return hours;
  };

  const generateErrorData = () => {
    return [
      { name: 'API Errors', value: 45, color: '#FF8042' },
      { name: 'Database Errors', value: 23, color: '#FFBB28' },
      { name: 'UI Errors', value: 12, color: '#00C49F' },
      { name: 'Network Errors', value: 8, color: '#0088FE' },
    ];
  };

  const generateFeatureData = () => {
    return [
      { feature: 'User Login', usage: 1250, performance: 95 },
      { feature: 'Account Balance', usage: 890, performance: 88 },
      { feature: 'Loan Application', usage: 456, performance: 92 },
      { feature: 'Transaction History', usage: 678, performance: 85 },
      { feature: 'Member Search', usage: 234, performance: 90 },
      { feature: 'Report Generation', usage: 123, performance: 78 },
    ];
  };

  const generatePerformanceData = () => {
    return Array.from({ length: 20 }, (_, i) => ({
      time: `${i * 5}min`,
      cpu: Math.random() * 100,
      memory: Math.random() * 100,
      network: Math.random() * 100,
      responseTime: Math.random() * 1000 + 100,
    }));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const exportData = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      timeRange: selectedTimeRange,
      data: data
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${selectedTimeRange}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUserClick = async (user: any) => {
    setSelectedUserForDetail(user);
    setShowUserDetailModal(true);
    setLoadingUserDetail(true);

    try {
      // Calculate date range for user detail
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30); // Last 30 days

      const response = await analyticsService.getUserAnalytics({
        username: user.username,
        user_id: user.user_id,
        member_number: user.member_number,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        data_type: 'all',
        limit: 1000
      });

      if (response.success) {
        setUserDetailData(response.data);
      } else {
        console.error('Failed to load user detail data:', response);
        setUserDetailData(null);
      }
    } catch (error) {
      console.error('Error loading user detail data:', error);
      setUserDetailData(null);
    } finally {
      setLoadingUserDetail(false);
    }
  };

  const closeUserDetailModal = () => {
    setShowUserDetailModal(false);
    setSelectedUserForDetail(null);
    setUserDetailData(null);
  };

  const StatCard = ({ title, value, icon: Icon, trend, color = 'blue' }: any) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white rounded-xl shadow-lg p-6 border-l-4 border-${color}-500`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? <FiTrendingUp className="w-4 h-4 mr-1" /> : <FiTrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(trend)}% from last period
            </div>
          )}
        </div>
        <div className={`p-3 bg-${color}-100 rounded-full`}>
          <Icon className={`w-8 h-8 text-${color}-600`} />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-full mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">🚀 Real-time Analytics Dashboard (Recharts)</h1>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <FiClock className="w-4 h-4" />
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Time Range Selector */}
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">Last Hour</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>

              {/* View Selector */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {['overview', 'users', 'performance', 'errors'].map((view) => (
                  <button
                    key={view}
                    onClick={() => setActiveView(view)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      activeView === view
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {view.charAt(0).toUpperCase() + view.slice(1)}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <button
                onClick={loadAnalyticsData}
                disabled={loading}
                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <FiRefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              
              <button
                onClick={exportData}
                className="p-2 text-gray-600 hover:text-green-600 transition-colors"
              >
                <FiDownload className="w-5 h-5" />
              </button>
              
              <button
                onClick={toggleFullscreen}
                className="p-2 text-gray-600 hover:text-purple-600 transition-colors"
              >
                {isFullscreen ? <FiMinimize2 className="w-5 h-5" /> : <FiMaximize2 className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-full mx-auto px-6 py-6">
        <AnimatePresence mode="wait">
          {activeView === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Active Users"
                  value={data.realtime.active_sessions || 0}
                  icon={FiUsers}
                  trend={12}
                  color="blue"
                />
                <StatCard
                  title="Total Sessions"
                  value={data.sessions.reduce((sum, s) => sum + s.sessions, 0)}
                  icon={FiActivity}
                  trend={8}
                  color="green"
                />
                <StatCard
                  title="Total Errors"
                  value={data.realtime.total_errors || 0}
                  icon={FiAlertTriangle}
                  trend={-5}
                  color="red"
                />
                <StatCard
                  title="System Health"
                  value="98.5%"
                  icon={FiZap}
                  trend={2}
                  color="purple"
                />
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Session Activity Chart */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Activity</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={data.sessions}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="sessions" stackId="1" stroke="#0088FE" fill="#0088FE" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="users" stackId="1" stroke="#00C49F" fill="#00C49F" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Error Distribution */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data.errors}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {data.errors.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Feature Usage */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Usage</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.features}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="usage" fill="#0088FE" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Performance Metrics */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">System Performance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.performance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="cpu" stroke="#FF8042" strokeWidth={2} />
                      <Line type="monotone" dataKey="memory" stroke="#00C49F" strokeWidth={2} />
                      <Line type="monotone" dataKey="network" stroke="#0088FE" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* User Analytics Content */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">User Analytics</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sessions</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Errors</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Array.isArray(data.users) && data.users.length > 0 ? (
                        data.users.map((user, index) => (
                          <tr 
                            key={index} 
                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => handleUserClick(user)}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <FiUser className="w-5 h-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{user.username || 'Unknown'}</div>
                                  {user.member_number && (
                                    <div className="text-sm text-gray-500">Member: {user.member_number}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                user.user_role === 'administrator' ? 'bg-purple-100 text-purple-800' :
                                user.user_role === 'member' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {user.user_role || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.session_count || 0}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                (user.error_count || 0) === 0 ? 'bg-green-100 text-green-800' :
                                (user.error_count || 0) < 5 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {user.error_count || 0}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.last_activity ? new Date(user.last_activity).toLocaleString() : 'Never'}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            {loading ? 'Loading users...' : 'No user data available'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'performance' && (
            <motion.div
              key="performance"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Performance Metrics Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Avg Response Time"
                  value="245ms"
                  icon={FiClock}
                  trend={-8}
                  color="green"
                />
                <StatCard
                  title="CPU Usage"
                  value="42%"
                  icon={FiCpu}
                  trend={5}
                  color="blue"
                />
                <StatCard
                  title="Memory Usage"
                  value="68%"
                  icon={FiHardDrive}
                  trend={12}
                  color="orange"
                />
                <StatCard
                  title="Network I/O"
                  value="1.2MB/s"
                  icon={FiWifi}
                  trend={-3}
                  color="purple"
                />
              </div>

              {/* Performance Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* System Performance Over Time */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">System Performance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.performance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="cpu" stroke="#FF8042" strokeWidth={2} name="CPU %" />
                      <Line type="monotone" dataKey="memory" stroke="#00C49F" strokeWidth={2} name="Memory %" />
                      <Line type="monotone" dataKey="network" stroke="#0088FE" strokeWidth={2} name="Network %" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Response Time Distribution */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.performance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="responseTime" fill="#8884d8" name="Response Time (ms)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Feature Performance */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Performance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={data.features}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="usage" fill="#0088FE" name="Usage Count" />
                      <Line yAxisId="right" type="monotone" dataKey="performance" stroke="#FF8042" strokeWidth={2} name="Performance Score" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                {/* Performance Metrics Table */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                  <div className="space-y-4">
                    {[
                      { metric: 'Database Query Time', value: '125ms', status: 'good' },
                      { metric: 'API Response Time', value: '89ms', status: 'excellent' },
                      { metric: 'Page Load Time', value: '1.2s', status: 'good' },
                      { metric: 'Memory Leak Detection', value: 'None', status: 'excellent' },
                      { metric: 'Cache Hit Rate', value: '94%', status: 'excellent' },
                      { metric: 'Error Rate', value: '0.02%', status: 'excellent' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700">{item.metric}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            item.status === 'excellent' ? 'bg-green-100 text-green-800' :
                            item.status === 'good' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'errors' && (
            <motion.div
              key="errors"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Error Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Errors"
                  value={data.realtime.total_errors || 0}
                  icon={FiAlertTriangle}
                  trend={-15}
                  color="red"
                />
                <StatCard
                  title="Unresolved Errors"
                  value={data.realtime.unresolved_errors || 0}
                  icon={FiAlertTriangle}
                  trend={-8}
                  color="orange"
                />
                <StatCard
                  title="Critical Errors"
                  value="3"
                  icon={FiAlertTriangle}
                  trend={0}
                  color="red"
                />
                <StatCard
                  title="Resolution Rate"
                  value="92%"
                  icon={FiTrendingUp}
                  trend={5}
                  color="green"
                />
              </div>

              {/* Error Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Error Distribution by Type */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution by Type</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data.errors}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {data.errors.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Error Trends Over Time */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Trends</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={data.sessions}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="errors" stackId="1" stroke="#FF8042" fill="#FF8042" fillOpacity={0.6} name="Errors" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Error Severity Breakdown */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Severity Breakdown</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      { severity: 'Critical', count: 3, color: '#DC2626' },
                      { severity: 'High', count: 8, color: '#EA580C' },
                      { severity: 'Medium', count: 15, color: '#D97706' },
                      { severity: 'Low', count: 22, color: '#65A30D' },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="severity" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Recent Errors Table */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Errors</h3>
                  <div className="overflow-y-auto max-h-80">
                    <div className="space-y-3">
                      {[
                        {
                          id: 'ERR001',
                          message: 'Database connection timeout',
                          severity: 'high',
                          time: '2 minutes ago',
                          component: 'MemberLookup',
                          resolved: false
                        },
                        {
                          id: 'ERR002',
                          message: 'Invalid member number format',
                          severity: 'medium',
                          time: '15 minutes ago',
                          component: 'LoanApplication',
                          resolved: true
                        },
                        {
                          id: 'ERR003',
                          message: 'Network request failed',
                          severity: 'low',
                          time: '1 hour ago',
                          component: 'Analytics',
                          resolved: true
                        },
                        {
                          id: 'ERR004',
                          message: 'Validation error in form submission',
                          severity: 'medium',
                          time: '2 hours ago',
                          component: 'MemberMaster',
                          resolved: false
                        },
                      ].map((error, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-mono text-gray-500">{error.id}</span>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                error.severity === 'high' ? 'bg-red-100 text-red-800' :
                                error.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {error.severity}
                              </span>
                              {error.resolved && (
                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                  Resolved
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-gray-900 mt-1">{error.message}</p>
                            <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                              <span>{error.component}</span>
                              <span>{error.time}</span>
                            </div>
                          </div>
                          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <FiSettings className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User Detail Modal */}
      {showUserDetailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <FiUser className="w-8 h-8" />
                  <div>
                    <h2 className="text-2xl font-bold">
                      {selectedUserForDetail?.username || 'User Details'}
                    </h2>
                    <p className="text-blue-100">
                      {selectedUserForDetail?.user_role || 'Unknown Role'}
                      {selectedUserForDetail?.member_number && ` • Member: ${selectedUserForDetail.member_number}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={closeUserDetailModal}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                >
                  <FiMinimize2 className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {loadingUserDetail ? (
                <div className="flex items-center justify-center py-12">
                  <div className="flex items-center space-x-3">
                    <FiRefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                    <span className="text-lg text-gray-600">Loading user analytics...</span>
                  </div>
                </div>
              ) : userDetailData ? (
                <div className="space-y-6">
                  {/* User Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-600">Total Sessions</p>
                          <p className="text-2xl font-bold text-blue-900">{userDetailData.summary?.total_sessions || 0}</p>
                        </div>
                        <FiActivity className="w-8 h-8 text-blue-600" />
                      </div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-600">Page Visits</p>
                          <p className="text-2xl font-bold text-green-900">{userDetailData.summary?.total_page_visits || 0}</p>
                        </div>
                        <FiGlobe className="w-8 h-8 text-green-600" />
                      </div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-purple-600">Feature Usage</p>
                          <p className="text-2xl font-bold text-purple-900">{userDetailData.summary?.total_feature_usage || 0}</p>
                        </div>
                        <FiZap className="w-8 h-8 text-purple-600" />
                      </div>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-red-600">Total Errors</p>
                          <p className="text-2xl font-bold text-red-900">{userDetailData.summary?.total_errors || 0}</p>
                        </div>
                        <FiAlertTriangle className="w-8 h-8 text-red-600" />
                      </div>
                    </div>
                  </div>

                  {/* Activity Timeline */}
                  <div className="bg-white rounded-lg border p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">First Activity:</span>
                        <span className="font-medium">
                          {userDetailData.summary?.first_activity 
                            ? new Date(userDetailData.summary.first_activity).toLocaleString()
                            : 'No data'
                          }
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Last Activity:</span>
                        <span className="font-medium">
                          {userDetailData.summary?.last_activity 
                            ? new Date(userDetailData.summary.last_activity).toLocaleString()
                            : 'No data'
                          }
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Most Used Features */}
                  {userDetailData.summary?.most_used_features && userDetailData.summary.most_used_features.length > 0 && (
                    <div className="bg-white rounded-lg border p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Used Features</h3>
                      <div className="space-y-3">
                        {userDetailData.summary.most_used_features.slice(0, 5).map((feature: any, index: number) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">{feature.feature_name}</span>
                            <span className="text-sm text-gray-500">{feature.usage_count} uses</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Sessions */}
                  {userDetailData.sessions && userDetailData.sessions.length > 0 && (
                    <div className="bg-white rounded-lg border p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sessions</h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Login Time</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Device</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Browser</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {userDetailData.sessions.slice(0, 10).map((session: any, index: number) => (
                              <tr key={index}>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {new Date(session.login_time).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {session.duration_minutes ? `${session.duration_minutes} min` : 'Active'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {session.device_info?.device_type || 'Unknown'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {session.device_info?.browser_name || 'Unknown'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Error Summary */}
                  {userDetailData.summary?.error_summary && userDetailData.summary.error_summary.length > 0 && (
                    <div className="bg-white rounded-lg border p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Summary</h3>
                      <div className="space-y-3">
                        {userDetailData.summary.error_summary.map((errorType: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                            <div>
                              <span className="text-sm font-medium text-red-900">{errorType.error_type}</span>
                              <div className="text-xs text-red-600 mt-1">
                                {Object.entries(errorType.severity_breakdown).map(([severity, count]: [string, any]) => (
                                  <span key={severity} className="mr-3">
                                    {severity}: {count}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <span className="text-sm font-bold text-red-900">{errorType.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <FiAlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg text-gray-600">No analytics data available for this user</p>
                    <p className="text-sm text-gray-500 mt-2">The user may not have any recorded activity yet.</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FullScreenAnalytics;
