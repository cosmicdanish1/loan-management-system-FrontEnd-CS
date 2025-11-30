import React, { useCallback } from 'react';
import { Card, Input, Select, Button, Row, Col, Typography, Space, Table } from 'antd';
import { 
  UserOutlined, 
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

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Select Wing Section */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <Row gutter={[16, 12]} align="middle">
            <Col xs={24} sm={6} md={4}>
              <Text className="text-purple-700 font-semibold text-sm">
                Select Wing
              </Text>
            </Col>
            <Col xs={24} sm={18} md={20}>
              <Select
                value={wing}
                onChange={(value) => setWing(value)}
                placeholder="Select Wing"
                className="w-full"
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
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <Row gutter={[16, 12]} align="middle">
            <Col xs={24} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <Text className="text-purple-700 font-semibold text-sm">
                  Member
                </Text>
                <span className="text-blue-500 text-base font-bold">*</span>
              </div>
            </Col>
            <Col xs={24} sm={18} md={20}>
              <div className="flex flex-wrap items-center gap-2">
                {/* Navigation Buttons */}
                <Button 
                  icon={<DoubleLeftOutlined />}
                  className="shadow-sm"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#cbd5e1',
                    color: '#475569'
                  }}
                />
                <Button 
                  icon={<LeftOutlined />}
                  className="shadow-sm"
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
                  className="shadow-sm"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#cbd5e1',
                    color: '#475569'
                  }}
                />
                <Button 
                  icon={<DoubleRightOutlined />}
                  className="shadow-sm"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#cbd5e1',
                    color: '#475569'
                  }}
                />
                <Button 
                  icon={<MoreOutlined />}
                  className="shadow-sm"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#cbd5e1',
                    color: '#475569'
                  }}
                />
                <span className="text-blue-500 text-base font-bold">*</span>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Balance Details Section */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="space-y-3">
            {/* SHARES Row */}
            <Row gutter={[16, 12]} align="middle">
              <Col xs={24} sm={8} md={6}>
                <Text className="text-purple-700 font-semibold text-sm">
                  SHARES
                </Text>
              </Col>
              <Col xs={24} sm={8} md={9}>
                <div className="space-y-2">
                  <Text className="text-purple-700 font-semibold text-xs">Opening Balance</Text>
                  <Input
                    value={formData.shareAmount}
                    onChange={(e) => setShareAmount(e.target.value)}
                    placeholder="Enter opening balance"
                    style={{ borderRadius: '6px' }}
                  />
                </div>
              </Col>
              <Col xs={24} sm={8} md={9}>
                <div className="space-y-2">
                  <Text className="text-purple-700 font-semibold text-xs">Install/Contri Amount</Text>
                  <Input
                    value={formData.shareAmount}
                    onChange={(e) => setShareAmount(e.target.value)}
                    placeholder="Enter contribution amount"
                    style={{ borderRadius: '6px' }}
                  />
                </div>
              </Col>
            </Row>

            {/* MONTHLY SUBSCRIPTION Row */}
            <Row gutter={[16, 12]} align="middle">
              <Col xs={24} sm={8} md={6}>
                <Text className="text-purple-700 font-semibold text-sm">
                  MONTHLY SUBSCRIPTION
                </Text>
              </Col>
              <Col xs={24} sm={8} md={9}>
                <Input
                  value={formData.savingAmount}
                  onChange={(e) => setSavingAmount(e.target.value)}
                  placeholder="Enter opening balance"
                  style={{ borderRadius: '6px' }}
                />
              </Col>
              <Col xs={24} sm={8} md={9}>
                <Input
                  value={formData.savingAmount}
                  onChange={(e) => setSavingAmount(e.target.value)}
                  placeholder="Enter contribution amount"
                  style={{ borderRadius: '6px' }}
                />
              </Col>
            </Row>

            {/* COMPULSARY DEPOSIT Row */}
            <Row gutter={[16, 12]} align="middle">
              <Col xs={24} sm={8} md={6}>
                <Text className="text-purple-700 font-semibold text-sm">
                  COMPULSARY DEPOSIT
                </Text>
              </Col>
              <Col xs={24} sm={8} md={9}>
                <Input
                  value={formData.deposit.opening}
                  onChange={(e) => handleNestedChange('deposit', 'opening', e.target.value)}
                  placeholder="Enter opening balance"
                  style={{ borderRadius: '6px' }}
                />
              </Col>
              <Col xs={24} sm={8} md={9}>
                <Input
                  value={formData.deposit.current}
                  onChange={(e) => handleNestedChange('deposit', 'current', e.target.value)}
                  placeholder="Enter current balance"
                  style={{ borderRadius: '6px' }}
                />
              </Col>
            </Row>

            {/* Suspense Balance Row */}
            <Row gutter={[16, 12]} align="middle">
              <Col xs={24} sm={8} md={6}>
                <Text className="text-purple-700 font-semibold text-sm">
                  Suspense Balance
                </Text>
              </Col>
              <Col xs={24} sm={16} md={18}>
                <Input
                  value={formData.suspense}
                  onChange={(e) => setSuspense(e.target.value)}
                  placeholder="Enter suspense balance"
                  style={{ borderRadius: '6px' }}
                />
              </Col>
            </Row>
          </div>
        </Card>

        {/* Data Table Section */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <Table
              columns={tableColumns}
              dataSource={tableData}
              pagination={false}
              className="balance-table"
              size="small"
              scroll={{ x: 'max-content', y: 300 }}
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <UserOutlined className="text-3xl text-gray-300" />
                      <p className="text-gray-500 text-sm">No balance data available</p>
                      <p className="text-gray-400 text-xs">Member balance details will appear here</p>
                    </div>
                  </div>
                ),
              }}
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <Row justify="center" className="mt-3">
          <Col>
            <Space size="middle" wrap>
              <Button
                onClick={reset}
                icon={<ClearOutlined />}
                className="px-4 font-medium border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700 shadow-sm"
                style={{ 
                  borderRadius: '6px',
                  minWidth: '120px'
                }}
              >
                Reset Form
              </Button>
              <Button
                type="primary"
                onClick={save}
                icon={<SaveOutlined />}
                className="px-4 font-medium shadow-sm"
                style={{ 
                  background: '#3b82f6',
                  borderColor: 'transparent',
                  borderRadius: '6px',
                  minWidth: '120px'
                }}
              >
                Save Changes
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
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
            <div className="text-gray-500 text-xs">
              Member Balance Management System
            </div>
          </div>
        </div>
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
