import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Select, Button, Spin, Alert, Typography, Tabs, Progress, List } from 'antd';
import { DownloadOutlined, ReloadOutlined, UserOutlined, EyeOutlined, BugOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { apiService } from '../../../../services/api';
import { useComponentAnalytics } from '../../../../hooks/useAnalytics';
import { AnalyticsErrorBoundary } from '../../../../components/analytics/AnalyticsErrorBoundary';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface DashboardData {
  totalSessions: number;
  activeUsers: number;
  totalPageViews: number;
  totalErrors: number;
  avgSessionDuration: number;
  topPages: Array<{ page: string; visits: number }>;
  topFeatures: Array<{ feature: string; usage: number }>;
  errorsByType: Array<{ type: string; count: number }>;
  sessionTrend: Array<{ date: string; sessions: number; users: number }>;
  performanceMetrics: Array<{ feature: string; avgTime: number }>;
}

const AnalyticsDashboard: React.FC = () => {
  const analytics = useComponentAnalytics('AnalyticsDashboard');
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [dateRange, setDateRange] = useState<[any, any] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // In a real implementation, you would call actual analytics APIs
      // For now, we'll simulate the data structure
      const mockData: DashboardData = {
        totalSessions: 1247,
        activeUsers: 89,
        totalPageViews: 5632,
        totalErrors: 23,
        avgSessionDuration: 18.5,
        topPages: [
          { page: '/reports/member-ledger', visits: 342 },
          { page: '/masters/member', visits: 298 },
          { page: '/transaction/loan-payment', visits: 256 },
          { page: '/reports/cash-book', visits: 189 },
          { page: '/utility/member-balance', visits: 167 },
        ],
        topFeatures: [
          { feature: 'Member Lookup', usage: 456 },
          { feature: 'Report Generation', usage: 389 },
          { feature: 'Loan Payment', usage: 234 },
          { feature: 'Member Master', usage: 198 },
          { feature: 'Cash Book', usage: 156 },
        ],
        errorsByType: [
          { type: 'API Error', count: 12 },
          { type: 'Validation Error', count: 8 },
          { type: 'Network Error', count: 2 },
          { type: 'JavaScript Error', count: 1 },
        ],
        sessionTrend: [
          { date: '2025-12-19', sessions: 45, users: 23 },
          { date: '2025-12-20', sessions: 52, users: 28 },
          { date: '2025-12-21', sessions: 38, users: 19 },
          { date: '2025-12-22', sessions: 61, users: 34 },
          { date: '2025-12-23', sessions: 48, users: 26 },
          { date: '2025-12-24', sessions: 35, users: 18 },
          { date: '2025-12-25', sessions: 42, users: 22 },
        ],
        performanceMetrics: [
          { feature: 'Member Lookup', avgTime: 1.2 },
          { feature: 'Report Generation', avgTime: 3.8 },
          { feature: 'Data Loading', avgTime: 2.1 },
          { feature: 'Form Submission', avgTime: 0.9 },
          { feature: 'Page Navigation', avgTime: 0.6 },
        ],
      };

      setDashboardData(mockData);
      analytics.trackFeatureUsage({
        featureCategory: 'Analytics',
        featureName: 'Dashboard Load',
        actionType: 'view',
        sessionId: '',
      });
    } catch (err) {
      setError('Failed to load dashboard data');
      analytics.trackError(err as Error, 'AnalyticsDashboard', 'Load Dashboard Data');
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    analytics.trackButtonClick('Refresh Dashboard', 'Analytics');
  };

  // Download report
  const handleDownload = () => {
    analytics.trackButtonClick('Download Report', 'Analytics');
    analytics.trackDownload('analytics-report.csv', 'csv');
    // In a real implementation, you would generate and download the report
    alert('Report download functionality would be implemented here');
  };

  // Load data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Error Loading Dashboard"
        description={error}
        type="error"
        showIcon
        action={
          <Button size="small" onClick={handleRefresh}>
            Retry
          </Button>
        }
      />
    );
  }

  if (!dashboardData) {
    return (
      <Alert
        message="No Data Available"
        description="No analytics data is currently available."
        type="info"
        showIcon
      />
    );
  }

  const topPagesColumns = [
    {
      title: 'Page',
      dataIndex: 'page',
      key: 'page',
    },
    {
      title: 'Visits',
      dataIndex: 'visits',
      key: 'visits',
      sorter: (a: any, b: any) => a.visits - b.visits,
    },
  ];

  const topFeaturesColumns = [
    {
      title: 'Feature',
      dataIndex: 'feature',
      key: 'feature',
    },
    {
      title: 'Usage Count',
      dataIndex: 'usage',
      key: 'usage',
      sorter: (a: any, b: any) => a.usage - b.usage,
    },
  ];

  const performanceColumns = [
    {
      title: 'Feature',
      dataIndex: 'feature',
      key: 'feature',
    },
    {
      title: 'Avg Time (seconds)',
      dataIndex: 'avgTime',
      key: 'avgTime',
      render: (time: number) => `${time}s`,
      sorter: (a: any, b: any) => a.avgTime - b.avgTime,
    },
  ];

  return (
    <AnalyticsErrorBoundary componentName="AnalyticsDashboard">
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <Title level={2}>📊 Analytics Dashboard (Ant Design)</Title>
            <div className="flex gap-2">
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                placeholder={['Start Date', 'End Date']}
              />
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={refreshing}
              >
                Refresh
              </Button>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleDownload}
              >
                Download Report
              </Button>
            </div>
          </div>

          <Text type="secondary">
            Real-time analytics and insights for the EMP Espat Society application
          </Text>
        </div>

        {/* Key Metrics */}
        <Row gutter={[16, 16]} className="mb-6">
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Sessions"
                value={dashboardData.totalSessions}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Active Users"
                value={dashboardData.activeUsers}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Page Views"
                value={dashboardData.totalPageViews}
                prefix={<EyeOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Errors"
                value={dashboardData.totalErrors}
                prefix={<BugOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
        </Row>

        <Tabs defaultActiveKey="overview" className="bg-white rounded-lg">
          <TabPane tab="Overview" key="overview">
            <Row gutter={[16, 16]}>
              {/* Session Trend Chart */}
              <Col xs={24} lg={12}>
                <Card title="Session Trend (Last 7 Days)" className="h-96">
                  <div className="space-y-4">
                    {dashboardData.sessionTrend.map((item, index) => (
                      <div key={item.date} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="font-medium">{item.date}</span>
                        <div className="flex gap-4">
                          <span className="text-blue-600">Sessions: {item.sessions}</span>
                          <span className="text-green-600">Users: {item.users}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>

              {/* Error Distribution */}
              <Col xs={24} lg={12}>
                <Card title="Error Distribution" className="h-96">
                  <div className="space-y-4">
                    {dashboardData.errorsByType.map((item, index) => (
                      <div key={item.type} className="flex justify-between items-center">
                        <span className="font-medium">{item.type}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            percent={Math.round((item.count / dashboardData.totalErrors) * 100)} 
                            size="small" 
                            className="w-24"
                          />
                          <span className="text-gray-600">{item.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Usage Analytics" key="usage">
            <Row gutter={[16, 16]}>
              {/* Top Pages */}
              <Col xs={24} lg={12}>
                <Card title="Most Visited Pages" className="h-96">
                  <Table
                    dataSource={dashboardData.topPages}
                    columns={topPagesColumns}
                    pagination={false}
                    size="small"
                    rowKey="page"
                  />
                </Card>
              </Col>

              {/* Top Features */}
              <Col xs={24} lg={12}>
                <Card title="Most Used Features" className="h-96">
                  <Table
                    dataSource={dashboardData.topFeatures}
                    columns={topFeaturesColumns}
                    pagination={false}
                    size="small"
                    rowKey="feature"
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Performance" key="performance">
            <Row gutter={[16, 16]}>
              {/* Performance Metrics */}
              <Col xs={24} lg={16}>
                <Card title="Average Response Times" className="h-96">
                  <div className="space-y-4">
                    {dashboardData.performanceMetrics.map((item, index) => (
                      <div key={item.feature} className="flex justify-between items-center">
                        <span className="font-medium">{item.feature}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            percent={Math.min((item.avgTime / 5) * 100, 100)} 
                            size="small" 
                            className="w-32"
                            strokeColor={item.avgTime > 3 ? '#ff4d4f' : item.avgTime > 1.5 ? '#faad14' : '#52c41a'}
                          />
                          <span className="text-gray-600 w-12 text-right">{item.avgTime}s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>

              {/* Performance Table */}
              <Col xs={24} lg={8}>
                <Card title="Performance Details" className="h-96">
                  <Table
                    dataSource={dashboardData.performanceMetrics}
                    columns={performanceColumns}
                    pagination={false}
                    size="small"
                    rowKey="feature"
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>

        {/* Session Duration */}
        <Row gutter={[16, 16]} className="mt-6">
          <Col xs={24}>
            <Card>
              <Statistic
                title="Average Session Duration"
                value={dashboardData.avgSessionDuration}
                suffix="minutes"
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>
      </div>
    </AnalyticsErrorBoundary>
  );
};

export default AnalyticsDashboard;
