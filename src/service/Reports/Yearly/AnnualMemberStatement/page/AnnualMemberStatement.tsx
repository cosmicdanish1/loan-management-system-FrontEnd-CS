import React, { useState } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Input, Space } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const AnnualMemberStatement: React.FC = () => {
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const divisions = ['Division 1', 'Division 2', 'Division 3'];
  const branches = ['Branch 1', 'Branch 2', 'Branch 3'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Members Statement
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* First Row - Division, Branch, Date */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} lg={6}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Division/RO
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Select
                      value={selectedDivision}
                      onChange={setSelectedDivision}
                      className="w-full"
                      size="large"
                      placeholder="Select Division/RO"
                      popupClassName="z-[9999]"
                    >
                      {divisions.map(division => (
                        <Option key={division} value={division}>
                          {division}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Branch
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Select
                      value={selectedBranch}
                      onChange={setSelectedBranch}
                      className="w-full"
                      size="large"
                      placeholder="Select Branch"
                      popupClassName="z-[9999]"
                    >
                      {branches.map(branch => (
                        <Option key={branch} value={branch}>
                          {branch}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      As On Date
                    </Text>
                    <div className="h-4"></div> {/* Spacer for alignment */}
                    <DatePicker
                      value={asOnDate}
                      onChange={(date) => date && setAsOnDate(date)}
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-emerald-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all duration-300"
                      size="large"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </Col>

                {/* Output Type and Total Pages */}
                <Col xs={24} sm={12} lg={6}>
                  <div className="space-y-4">
                    {/* Output Type Radio Buttons */}
                    <div className="space-y-2">
                      <Text className="text-sm font-semibold text-purple-700">
                        Output Type
                      </Text>
                      <Radio.Group
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        className="flex flex-col space-y-2"
                      >
                        <Radio value="screen" className="text-sm font-medium text-gray-700">
                          <Space>
                            <DesktopOutlined className="text-blue-600" />
                            Screen
                          </Space>
                        </Radio>
                        <Radio value="printer" className="text-sm font-medium text-gray-700">
                          <Space>
                            <PrinterOutlined className="text-green-600" />
                            Printer
                          </Space>
                        </Radio>
                      </Radio.Group>
                    </div>

                    {/* Total Pages */}
                    <div className="space-y-2">
                      <Text className="text-sm font-semibold text-purple-700">
                        Total Pages
                      </Text>
                      <Text className="block text-xs text-red-500">*</Text>
                      <Input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-emerald-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter total pages"
                        type="number"
                      />
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Preview/Content Area */}
          <div className="p-6 bg-white">
            <div className="min-h-[400px] bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 border-2 border-dashed border-yellow-300 rounded-2xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-100 to-amber-100 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-3xl text-yellow-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Statement Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Select division, branch, and date to generate the annual member statement preview.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-yellow-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    <span>Ready to generate statement</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-gray-600">
                  Division: <span className="font-semibold text-gray-800">
                    {selectedDivision || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Branch: <span className="font-semibold text-gray-800">
                    {selectedBranch || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Date: <span className="font-semibold text-gray-800">
                    {asOnDate.format('DD-MMM-YYYY')}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Annual Member Statement Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnnualMemberStatement;
