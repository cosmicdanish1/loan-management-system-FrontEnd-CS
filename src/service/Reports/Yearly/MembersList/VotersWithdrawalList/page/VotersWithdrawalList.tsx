import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Input } from 'antd';
import { UserOutlined, PrinterOutlined, DesktopOutlined, SortAscendingOutlined } from '@ant-design/icons';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Left Column - Filters */}
            <Col xs={24} lg={14}>
              <div className="space-y-3">
                {/* Division/RO Row */}
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={24} sm={6} md={4}>
                    <Text className="text-sm font-medium text-slate-700">
                      Division / RO
                    </Text>
                  </Col>
                  <Col xs={24} sm={16} md={18}>
                    <Select
                      value={selectedDivision}
                      onChange={setSelectedDivision}
                      placeholder="Select Division/RO"
                      className="w-full"
                      allowClear
                    >
                      {divisions.map(division => (
                        <Option key={division} value={division}>
                          {division}
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={24} sm={2} md={2}>
                    <span className="text-red-500 font-bold">*</span>
                  </Col>
                </Row>

                {/* Branch Row */}
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={24} sm={6} md={4}>
                    <Text className="text-sm font-medium text-slate-700">
                      Branch
                    </Text>
                  </Col>
                  <Col xs={24} sm={16} md={18}>
                    <Select
                      value={selectedBranch}
                      onChange={setSelectedBranch}
                      placeholder="Select Branch"
                      className="w-full"
                      allowClear
                    >
                      {branches.map(branch => (
                        <Option key={branch} value={branch}>
                          {branch}
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={24} sm={2} md={2}>
                    <span className="text-red-500 font-bold">*</span>
                  </Col>
                </Row>
              </div>
            </Col>

            {/* Right Column - Select & Output */}
            <Col xs={24} lg={10}>
              <div className="space-y-3">
                {/* Select Section */}
                <div className="space-y-2">
                  <Text className="text-sm font-medium text-slate-700 block">
                    Select
                  </Text>
                  <Select
                    value={selectedMemberList}
                    onChange={setSelectedMemberList}
                    placeholder="Active Member List"
                    className="w-full"
                  >
                    {memberLists.map(list => (
                      <Option key={list} value={list}>
                        {list}
                      </Option>
                    ))}
                  </Select>
                </div>

                {/* Output Type */}
                <div className="space-y-2">
                  <Text className="text-sm font-medium text-slate-700 block">
                    Output Type
                  </Text>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full"
                  >
                    <Space direction="horizontal" size="middle" className="w-full justify-center">
                      <Radio value="screen">
                        <DesktopOutlined className="mr-2 text-green-600" />
                        <span className="font-medium text-slate-700">Screen</span>
                      </Radio>
                      <Radio value="printer">
                        <PrinterOutlined className="mr-2 text-purple-600" />
                        <span className="font-medium text-slate-700">Printer</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </div>
            </Col>
          </Row>

          <div className="border-t border-slate-200 my-4"></div>

          {/* Bottom Row - Sort By & Total Pages */}
          <Row gutter={[12, 12]} align="middle">
            {/* Sort By */}
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <SortAscendingOutlined className="mr-2 text-purple-600" />
                  Sort By
                </label>
                <Select
                  value={sortBy}
                  onChange={setSortBy}
                  className="w-full"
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
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Total Pages <span className="text-red-500">*</span>
                </label>
                <Input
                  value={totalPages}
                  onChange={(e) => setTotalPages(e.target.value)}
                  placeholder="Enter pages"
                />
              </div>
            </Col>
          </Row>
        </Card>

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <UserOutlined className="text-xl text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Member List Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select division, branch, and member list criteria above to generate the member list report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default VotersWithdrawalList;
