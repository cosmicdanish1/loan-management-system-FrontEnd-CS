import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Divider } from 'antd';
import { UserOutlined, PrinterOutlined, DesktopOutlined, SortAscendingOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const VotersWithdrawalList: React.FC = () => {
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [selectedMemberList, setSelectedMemberList] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const divisions = ['Division 1', 'Division 2', 'Division 3'];
  const branches = ['Branch A', 'Branch B', 'Branch C'];
  const memberLists = ['Active Member List', 'Inactive Member List', 'All Members'];
  const sortOptions = ['MBNO', 'Name', 'Date'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <UserOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Member List
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <Row gutter={[24, 24]} align="middle">
              {/* Left Column - Filters */}
              <Col xs={24} lg={14}>
                <div className="space-y-6">
                  {/* Division/RO Row */}
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={6} md={4}>
                      <Text className="text-sm font-semibold text-gray-700">
                        Division / RO
                      </Text>
                    </Col>
                    <Col xs={24} sm={18} md={14}>
                      <Select
                        value={selectedDivision}
                        onChange={setSelectedDivision}
                        placeholder="Select Division/RO"
                        className="w-full modern-select"
                        size="large"
                        allowClear
                      >
                        {divisions.map(division => (
                          <Option key={division} value={division}>
                            {division}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                    <Col xs={24} sm={24} md={2}>
                      <span className="text-red-500 font-bold text-lg">*</span>
                    </Col>
                  </Row>

                  {/* Branch Row */}
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={6} md={4}>
                      <Text className="text-sm font-semibold text-gray-700">
                        Branch
                      </Text>
                    </Col>
                    <Col xs={24} sm={18} md={14}>
                      <Select
                        value={selectedBranch}
                        onChange={setSelectedBranch}
                        placeholder="Select Branch"
                        className="w-full modern-select"
                        size="large"
                        allowClear
                      >
                        {branches.map(branch => (
                          <Option key={branch} value={branch}>
                            {branch}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                    <Col xs={24} sm={24} md={2}>
                      <span className="text-red-500 font-bold text-lg">*</span>
                    </Col>
                  </Row>
                </div>
              </Col>

              {/* Right Column - Select & Output */}
              <Col xs={24} lg={10}>
                <div className="space-y-6">
                  {/* Select Section */}
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <div className="space-y-4">
                      <Text className="text-sm font-semibold text-purple-700 block">
                        Select
                      </Text>
                      <Select
                        value={selectedMemberList}
                        onChange={setSelectedMemberList}
                        placeholder="Active Member List"
                        className="w-full modern-select"
                        size="large"
                      >
                        {memberLists.map(list => (
                          <Option key={list} value={list}>
                            {list}
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {/* Output Type */}
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="modern-radio-group w-full"
                    >
                      <Space direction="horizontal" size="large" className="w-full justify-center">
                        <Radio value="screen" className="modern-radio">
                          <DesktopOutlined className="mr-2 text-green-600" />
                          <span className="font-medium text-gray-700">Screen</span>
                        </Radio>
                        <Radio value="printer" className="modern-radio">
                          <PrinterOutlined className="mr-2 text-purple-600" />
                          <span className="font-medium text-gray-700">Printer</span>
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </div>
                </div>
              </Col>
            </Row>

            <Divider className="my-6 border-gray-300" />

            {/* Bottom Row - Sort By & Total Pages */}
            <Row gutter={[24, 16]} align="middle" justify="space-between">
              {/* Sort By */}
              <Col xs={24} sm={12} md={8}>
                <div className="flex items-center space-x-3">
                  <SortAscendingOutlined className="text-purple-600 text-lg" />
                  <Text className="text-sm font-semibold text-gray-700">
                    Sort By
                  </Text>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="modern-select flex-1"
                    size="large"
                  >
                    {sortOptions.map(option => (
                      <Option key={option} value={option}>
                        {option}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Total Pages */}
              <Col xs={24} sm={12} md={8}>
                <div className="flex items-center space-x-3">
                  <Text className="text-sm font-semibold text-gray-700">
                    Total Pages
                  </Text>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors duration-200"
                      placeholder="Enter pages"
                    />
                  </div>
                  <span className="text-red-500 font-bold text-lg">*</span>
                </div>
              </Col>
            </Row>
          </div>

          {/* Main Content Area */}
          <div className="bg-white p-6 min-h-96">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center min-h-80 flex items-center justify-center">
              <div className="space-y-4">
                <UserOutlined className="text-6xl text-gray-300" />
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-600">
                    Member List Content
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Select division, branch, and member list criteria above to generate the member list report.
                  </p>
                </div>
                <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <span>Ready to generate report</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  Division: <span className="font-semibold text-gray-800">
                    {selectedDivision || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Branch: <span className="font-semibold text-gray-800">
                    {selectedBranch || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Voters/Withdrawal List Report
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-select .ant-select-selector {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          min-height: 44px;
        }
        
        .modern-select .ant-select-selector:hover {
          border-color: #8b5cf6;
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
        }
        
        .modern-select.ant-select-focused .ant-select-selector {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
        }
        
        .modern-radio-group .ant-radio-wrapper {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: 12px 20px;
          margin: 0;
          transition: all 0.3s ease;
          background: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 120px;
        }
        
        .modern-radio-group .ant-radio-wrapper:hover {
          border-color: #8b5cf6;
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
        }
        
        .modern-radio-group .ant-radio-wrapper-checked {
          border-color: #8b5cf6;
          background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
        }
        
        .modern-radio-group .ant-radio-checked .ant-radio-inner {
          border-color: #8b5cf6;
          background-color: #8b5cf6;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        .ant-divider-horizontal {
          margin: 24px 0;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-radio-group .ant-radio-wrapper {
            margin-bottom: 12px;
            width: 100%;
            text-align: center;
            min-width: auto;
          }
          
          .modern-radio-group .ant-space-horizontal {
            flex-direction: column;
            width: 100%;
          }
          
          .modern-radio-group .ant-space-item {
            width: 100%;
          }
        }
        
        /* Tablet Responsive */
        @media (min-width: 769px) and (max-width: 1024px) {
          .modern-radio-group .ant-radio-wrapper {
            padding: 10px 16px;
            min-width: 100px;
          }
        }
        
        /* Focus states for accessibility */
        .modern-select .ant-select-selector:focus-within {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
        }
        
        input:focus {
          border-color: #8b5cf6 !important;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
        }
        `
      }} />
    </div>
  );
};

export default VotersWithdrawalList;
