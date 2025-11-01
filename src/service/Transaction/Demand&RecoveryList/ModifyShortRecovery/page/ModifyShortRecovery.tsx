import React from 'react';
import { Card, Select, Button, Row, Col, Typography, Space, Table } from 'antd';
import { 
  ToolOutlined, 
  LeftOutlined, 
  RightOutlined, 
  DoubleLeftOutlined, 
  DoubleRightOutlined,
  PlusOutlined,
  DeleteOutlined,
  DownOutlined
} from '@ant-design/icons';
import useAccessRecovery from '../hooks/useAccessRecovery';

const { Title, Text } = Typography;
const { Option } = Select;

// Main Component
const ModifyShortRecovery: React.FC = () => {
  const { 
    formData, 
    updateFormData, 
    navigateFirst, 
    navigatePrevious, 
    navigateNext, 
    navigateLast,
    addNewRecord,
    deleteRecord
  } = useAccessRecovery();

  // Table columns for member data
  const memberColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
  ];

  const memberData: any[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <ToolOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Access Recovery
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Select Wing Section */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={8} md={6}>
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Select Wing
                </Text>
              </Col>
              <Col xs={24} sm={16} md={18}>
                <Select
                  value={formData.selectedWing}
                  onChange={(value) => updateFormData('selectedWing', value)}
                  placeholder="Select Wing"
                  className="w-full"
                  size="middle"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  <Option value="Wing A">Wing A</Option>
                  <Option value="Wing B">Wing B</Option>
                  <Option value="Wing C">Wing C</Option>
                  <Option value="Wing D">Wing D</Option>
                </Select>
              </Col>
            </Row>

            {/* Navigation Controls */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24}>
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '16px' } }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {/* First Record Button */}
                    <Button 
                      onClick={navigateFirst}
                      icon={<DoubleLeftOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />

                    {/* Previous Record Button */}
                    <Button 
                      onClick={navigatePrevious}
                      icon={<LeftOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />

                    {/* Record Display */}
                    <div className="px-4 py-2 bg-white border border-slate-300 rounded-md text-sm min-w-24 text-center font-medium text-slate-700">
                      {formData.currentRecord} / {formData.totalRecords || 0}
                    </div>

                    {/* Next Record Button */}
                    <Button 
                      onClick={navigateNext}
                      icon={<RightOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />

                    {/* Last Record Button */}
                    <Button 
                      onClick={navigateLast}
                      icon={<DoubleRightOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />

                    {/* Add New Record Button */}
                    <Button 
                      onClick={addNewRecord}
                      icon={<PlusOutlined />}
                      size="middle"
                      className="ml-4 font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#10b981',
                        color: '#059669'
                      }}
                      title="Add New Record"
                    />

                    {/* Delete Record Button */}
                    <Button 
                      onClick={deleteRecord}
                      icon={<DeleteOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#ef4444',
                        color: '#dc2626'
                      }}
                      title="Delete Record"
                    />
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Member Section */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-2">
                <Text className="text-pink-600 font-semibold text-sm">Member</Text>
                <span className="text-blue-500 text-xl font-bold">*</span>
              </div>

              {/* Member Data Table - Following PassTransactions design */}
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={memberColumns}
                  dataSource={memberData}
                  pagination={false}
                  className="member-table"
                  size="large"
                  scroll={{ x: 'max-content' }}
                  locale={{
                    emptyText: (
                      <div className="py-32 text-center">
                        <div className="space-y-4">
                          <ToolOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">No member records available</p>
                          <p className="text-gray-400 text-sm">Member data will appear here</p>
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Refresh
                  </Button>
                  <Button
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Close
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Status: <span className="font-semibold text-gray-800">Ready</span>
                </span>
                <span className="text-gray-600">
                  Records: <span className="font-semibold text-gray-800">
                    {formData.totalRecords || 0}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Access Recovery Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .member-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
            text-align: center !important;
          }
          
          .member-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .member-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 12px 16px !important;
            text-align: center !important;
          }
        `
      }} />
    </div>
  );
};

export default ModifyShortRecovery;