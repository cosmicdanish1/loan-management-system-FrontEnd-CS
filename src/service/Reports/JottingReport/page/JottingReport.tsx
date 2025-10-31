import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Input, DatePicker } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const JottingReport: React.FC = () => {
  const [selectedHead, setSelectedHead] = useState<string>('');
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const heads = ['Head 1', 'Head 2', 'Head 3', 'Head 4'];
  const wings = ['Wing A', 'Wing B', 'Wing C', 'Wing D'];
  const offices = ['Office 1', 'Office 2', 'Office 3', 'Office 4'];
  const sortOptions = ['MBNO', 'Name', 'Date', 'Amount'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Jotting Report
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Top Row - Select Head and Sort By */}
              <Row gutter={[24, 16]} align="middle">
                {/* Select Head */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <Text className="text-sm font-semibold text-purple-700">
                        Select Head
                      </Text>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={selectedHead}
                        onChange={setSelectedHead}
                        placeholder="Select Head"
                        className="w-full border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        dropdownStyle={{ zIndex: 9999 }}
                      >
                        {heads.map(head => (
                          <Option key={head} value={head}>
                            {head}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Col>

                {/* Sort By */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <Text className="text-sm font-semibold text-purple-700">
                        Sort By
                      </Text>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={sortBy}
                        onChange={setSortBy}
                        className="w-full border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        dropdownStyle={{ zIndex: 9999 }}
                      >
                        {sortOptions.map(option => (
                          <Option key={option} value={option}>
                            {option}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Second Row - Wing Name and Screen/Printer */}
              <Row gutter={[24, 16]} align="middle">
                {/* Wing Name */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <Text className="text-sm font-semibold text-purple-700">
                          Wing Name
                        </Text>
                        <span className="text-red-500 font-bold text-lg">*</span>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={selectedWing}
                        onChange={setSelectedWing}
                        placeholder="Select Wing Name"
                        className="w-full border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        dropdownStyle={{ zIndex: 9999 }}
                      >
                        {wings.map(wing => (
                          <Option key={wing} value={wing}>
                            {wing}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Col>

                {/* Screen/Printer Radio Buttons */}
                <Col xs={24} lg={12}>
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="w-full"
                    >
                      <div className="flex justify-center space-x-8">
                        <Radio value="screen" className="flex items-center">
                          <DesktopOutlined className="mr-2 text-green-600" />
                          <span className="font-medium text-gray-700">Screen</span>
                        </Radio>
                        <Radio value="printer" className="flex items-center">
                          <PrinterOutlined className="mr-2 text-purple-600" />
                          <span className="font-medium text-gray-700">Printer</span>
                        </Radio>
                      </div>
                    </Radio.Group>
                  </div>
                </Col>
              </Row>

              {/* Third Row - Office Name and Total Pages */}
              <Row gutter={[24, 16]} align="middle">
                {/* Office Name */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <Text className="text-sm font-semibold text-purple-700">
                          Office Name
                        </Text>
                        <span className="text-red-500 font-bold text-lg">*</span>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={selectedOffice}
                        onChange={setSelectedOffice}
                        placeholder="Select Office Name"
                        className="w-full border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        dropdownStyle={{ zIndex: 9999 }}
                      >
                        {offices.map(office => (
                          <Option key={office} value={office}>
                            {office}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Col>

                {/* Total Pages */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <Text className="text-sm font-semibold text-purple-700">
                          Total Pages
                        </Text>
                        <span className="text-red-500 font-bold text-lg">*</span>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter total pages"
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Fourth Row - As On Date */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <Text className="text-sm font-semibold text-purple-700">
                        As On Date
                      </Text>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <DatePicker
                        value={asOnDate}
                        onChange={setAsOnDate}
                        className="w-full border-2 border-gray-200 rounded-xl hover:border-cyan-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all duration-300"
                        size="large"
                        format="DD-MMM-YYYY"
                        placeholder="Select date"
                        dropdownClassName="z-50"
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="bg-white p-6 min-h-96">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center min-h-80 flex items-center justify-center">
              <div className="space-y-4">
                <FileTextOutlined className="text-6xl text-gray-300" />
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-600">
                    Jotting Report Content
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Select head, wing, office and date above to generate the jotting report.
                  </p>
                </div>
                <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-cyan-50 px-4 py-2 rounded-lg">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  <span>Ready to generate jotting report</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  Head: <span className="font-semibold text-gray-800">
                    {selectedHead || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Wing: <span className="font-semibold text-gray-800">
                    {selectedWing || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Office: <span className="font-semibold text-gray-800">
                    {selectedOffice || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Date: <span className="font-semibold text-gray-800">
                    {asOnDate ? asOnDate.format('DD-MMM-YYYY') : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Jotting Report
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Dropdown z-index fix */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .ant-select-dropdown {
          z-index: 9999 !important;
        }
        .ant-picker-dropdown {
          z-index: 9999 !important;
        }
        `
      }} />
    </div>
  );
};

export default JottingReport;