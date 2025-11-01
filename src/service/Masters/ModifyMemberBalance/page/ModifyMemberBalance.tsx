import React, { useCallback } from 'react';
import { Card, Input, Select, Button, Row, Col, Typography, Space, Table } from 'antd';
import { 
  EditOutlined, 
  UserOutlined, 
  DollarOutlined,
  LeftOutlined, 
  RightOutlined, 
  DoubleLeftOutlined, 
  DoubleRightOutlined,
  MoreOutlined,
  SaveOutlined,
  ClearOutlined,
  DownOutlined
} from '@ant-design/icons';
import { useModifyMemberBalance } from '../hooks/useModifyMemberBalance';
import type { MemberBalanceData } from '../interfaces/interface';

const { Title, Text } = Typography;
const { Option } = Select;

const ModifyMemberBalance: React.FC = () => {
  const { 
    formData, 
    setFormData,
    wing, 
    setWing, 
    members, 
    selectedMember, 
    setSelectedMember,
    setSuspense,
    setShareAmount,
    setSavingAmount,
    setRdAmount,
    setFdAmount,
    save,
    reset
  } = useModifyMemberBalance();

  // Helper function to handle nested object updates
  const handleNestedChange = useCallback(
    <K extends keyof MemberBalanceData>(
      field: K,
      key: string,
      value: string
    ) => {
      setFormData((prev) => ({
        ...prev,
        [field]: {
          ...(prev[field] as Record<string, unknown>),
          [key]: value
        }
      } as MemberBalanceData));
    },
    [setFormData]
  );

  // Table columns for the bottom section
  const tableColumns = [
    {
      title: 'Column 1',
      dataIndex: 'col1',
      key: 'col1',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 2',
      dataIndex: 'col2',
      key: 'col2',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 3',
      dataIndex: 'col3',
      key: 'col3',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 4',
      dataIndex: 'col4',
      key: 'col4',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 5',
      dataIndex: 'col5',
      key: 'col5',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 6',
      dataIndex: 'col6',
      key: 'col6',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 7',
      dataIndex: 'col7',
      key: 'col7',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Column 8',
      dataIndex: 'col8',
      key: 'col8',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
  ];

  const tableData: any[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <EditOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Update Member Balance
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Select Wing Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <Row gutter={[16, 8]} align="middle">
                <Col xs={24} sm={6} md={4}>
                  <Text className="text-pink-600 font-semibold text-sm">
                    Select Wing
                  </Text>
                </Col>
                <Col xs={24} sm={18} md={20}>
                  <Select
                    value={wing}
                    onChange={(value) => setWing(value)}
                    placeholder="Select Wing"
                    className="w-full"
                    size="large"
                    suffixIcon={<DownOutlined className="text-slate-400" />}
                  >
                    <Option value="A">Wing A</Option>
                    <Option value="B">Wing B</Option>
                    <Option value="C">Wing C</Option>
                    <Option value="D">Wing D</Option>
                  </Select>
                </Col>
              </Row>
            </Card>

            {/* Member Navigation Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={6} md={4}>
                  <div className="flex items-center gap-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Member
                    </Text>
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </div>
                </Col>
                <Col xs={24} sm={18} md={20}>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Navigation Buttons */}
                    <Button 
                      icon={<DoubleLeftOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />
                    <Button 
                      icon={<LeftOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />
                    
                    {/* Member Select */}
                    <Select
                      value={selectedMember?.id || ''}
                      onChange={(value) => {
                        const member = members.find(m => m.id === value) || null;
                        setSelectedMember(member);
                      }}
                      placeholder="Select Member"
                      className="flex-1 min-w-48"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                    >
                      {members.map((member) => (
                        <Option key={member.id} value={member.id}>
                          {member.name}
                        </Option>
                      ))}
                    </Select>

                    <Button 
                      icon={<RightOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />
                    <Button 
                      icon={<DoubleRightOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />
                    <Button 
                      icon={<MoreOutlined />}
                      size="middle"
                      className="font-medium shadow-sm hover:shadow-md"
                      style={{ 
                        borderRadius: '6px',
                        borderColor: '#cbd5e1',
                        color: '#475569'
                      }}
                    />
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Balance Details Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="space-y-6">
                {/* SHARES Row */}
                <Row gutter={[24, 16]} align="middle">
                  <Col xs={24} sm={8} md={6}>
                    <Text className="text-pink-600 font-semibold text-sm">
                      SHARES
                    </Text>
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <div className="space-y-2">
                      <Text className="text-pink-600 font-semibold text-xs">Opening Balance</Text>
                      <Input
                        value={formData.shareAmount}
                        onChange={(e) => setShareAmount(e.target.value)}
                        placeholder="Enter opening balance"
                        size="middle"
                        style={{ borderRadius: '6px' }}
                      />
                    </div>
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <div className="space-y-2">
                      <Text className="text-pink-600 font-semibold text-xs">Install/Contri Amount</Text>
                      <Input
                        value={formData.shareAmount}
                        onChange={(e) => setShareAmount(e.target.value)}
                        placeholder="Enter contribution amount"
                        size="middle"
                        style={{ borderRadius: '6px' }}
                      />
                    </div>
                  </Col>
                </Row>

                {/* MONTHLY SUBSCRIPTION Row */}
                <Row gutter={[24, 16]} align="middle">
                  <Col xs={24} sm={8} md={6}>
                    <Text className="text-pink-600 font-semibold text-sm">
                      MONTHLY SUBSCRIPTION
                    </Text>
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <Input
                      value={formData.savingAmount}
                      onChange={(e) => setSavingAmount(e.target.value)}
                      placeholder="Enter opening balance"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <Input
                      value={formData.savingAmount}
                      onChange={(e) => setSavingAmount(e.target.value)}
                      placeholder="Enter contribution amount"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                </Row>

                {/* COMPULSARY DEPOSIT Row */}
                <Row gutter={[24, 16]} align="middle">
                  <Col xs={24} sm={8} md={6}>
                    <Text className="text-pink-600 font-semibold text-sm">
                      COMPULSARY DEPOSIT
                    </Text>
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <Input
                      value={formData.deposit.opening}
                      onChange={(e) => handleNestedChange('deposit', 'opening', e.target.value)}
                      placeholder="Enter opening balance"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                  <Col xs={24} sm={8} md={9}>
                    <Input
                      value={formData.deposit.current}
                      onChange={(e) => handleNestedChange('deposit', 'current', e.target.value)}
                      placeholder="Enter current balance"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                </Row>

                {/* Suspense Balance Row */}
                <Row gutter={[24, 16]} align="middle">
                  <Col xs={24} sm={8} md={6}>
                    <Text className="text-pink-600 font-semibold text-sm">
                      Suspense Balance
                    </Text>
                  </Col>
                  <Col xs={24} sm={16} md={18}>
                    <Input
                      value={formData.suspense}
                      onChange={(e) => setSuspense(e.target.value)}
                      placeholder="Enter suspense balance"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                </Row>
              </div>
            </Card>

            {/* Data Table Section */}
            <Card 
              className="mb-8 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={tableColumns}
                  dataSource={tableData}
                  pagination={false}
                  className="balance-table"
                  size="middle"
                  scroll={{ x: 'max-content', y: 300 }}
                  locale={{
                    emptyText: (
                      <div className="py-16 text-center">
                        <div className="space-y-4">
                          <UserOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">No balance data available</p>
                          <p className="text-gray-400 text-sm">Member balance details will appear here</p>
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={reset}
                    icon={<ClearOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Reset Form
                  </Button>
                  <Button
                    type="primary"
                    onClick={save}
                    icon={<SaveOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Save Changes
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
                  Wing: <span className="font-semibold text-gray-800">
                    {wing || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {selectedMember?.name || 'Not Selected'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Member Balance Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .balance-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
            text-align: center !important;
          }
          
          .balance-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .balance-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 8px 12px !important;
            text-align: center !important;
          }
        `
      }} />
    </div>
  );
};

export default ModifyMemberBalance;
