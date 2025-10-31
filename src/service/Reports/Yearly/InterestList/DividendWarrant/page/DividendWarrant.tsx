import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Input, DatePicker } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined, CalendarOutlined, HomeOutlined, BankOutlined, SortAscendingOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const DividendWarrant: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2001-12-15'));
  const [uptoDate, setUptoDate] = useState<Dayjs | null>(dayjs('2001-12-15'));
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');
  const [memberNo, setMemberNo] = useState<string>('');

  // Sample data - replace with actual data
  const wings = ['Wing A', 'Wing B', 'Wing C', 'Wing D'];
  const offices = ['Office 1', 'Office 2', 'Office 3', 'Office 4'];
  const sortOptions = ['MBNO', 'Name', 'Amount', 'Date'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Dividend Warrant
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Top Row - Wing Name and From Date */}
              <Row gutter={[24, 16]} align="middle">
                {/* Wing Name */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <HomeOutlined className="text-rose-600" />
                        <Text className="text-sm font-semibold text-gray-700">
                          Wing Name
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={selectedWing}
                        onChange={setSelectedWing}
                        placeholder="Select Wing Name"
                        className="w-full modern-select"
                        size="large"
                        allowClear
                        getPopupContainer={(trigger) => trigger.parentElement || document.body}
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

                {/* From Date */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <CalendarOutlined className="text-rose-600" />
                        <Text className="text-sm font-semibold text-gray-700">
                          From Date
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <DatePicker
                        value={fromDate}
                        onChange={setFromDate}
                        className="w-full modern-date-picker"
                        size="large"
                        format="DD-MMM-YYYY"
                        placeholder="Select from date"
                        getPopupContainer={(trigger) => trigger.parentElement || document.body}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Middle Row - Office Name and Upto Date */}
              <Row gutter={[24, 16]} align="middle">
                {/* Office Name */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <BankOutlined className="text-rose-600" />
                        <Text className="text-sm font-semibold text-gray-700">
                          Office Name
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Select
                        value={selectedOffice}
                        onChange={setSelectedOffice}
                        placeholder="Select Office Name"
                        className="w-full modern-select"
                        size="large"
                        allowClear
                        getPopupContainer={(trigger) => trigger.parentElement || document.body}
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

                {/* Upto Date */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <CalendarOutlined className="text-rose-600" />
                        <Text className="text-sm font-semibold text-gray-700">
                          Upto Date
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <DatePicker
                        value={uptoDate}
                        onChange={setUptoDate}
                        className="w-full modern-date-picker"
                        size="large"
                        format="DD-MMM-YYYY"
                        placeholder="Select upto date"
                        getPopupContainer={(trigger) => trigger.parentElement || document.body}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Bottom Row - Sort By, Screen/Printer, Total Pages, Member No */}
              <Row gutter={[16, 16]} align="middle">
                {/* Sort By */}
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <SortAscendingOutlined className="text-rose-600 text-lg" />
                      <Text className="text-sm font-semibold text-gray-700">
                        Sort By
                      </Text>
                    </div>
                    <Select
                      value={sortBy}
                      onChange={setSortBy}
                      className="w-full modern-select"
                      size="large"
                      getPopupContainer={(trigger) => trigger.parentElement || document.body}
                    >
                      {sortOptions.map(option => (
                        <Option key={option} value={option}>
                          {option}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </Col>

                {/* Output Type */}
                <Col xs={24} sm={12} md={6}>
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="modern-radio-group w-full"
                    >
                      <Space direction="vertical" size="middle" className="w-full">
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
                </Col>

                {/* Total Pages */}
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Text className="text-sm font-semibold text-gray-700">
                        Total Pages
                      </Text>
                      <span className="text-red-500 font-bold text-lg">*</span>
                    </div>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="modern-input"
                      size="large"
                      placeholder="Enter pages"
                    />
                  </div>
                </Col>

                {/* Member No */}
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <UserOutlined className="text-rose-600 text-lg" />
                      <Text className="text-sm font-semibold text-gray-700">
                        Member No
                      </Text>
                    </div>
                    <Input
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value)}
                      className="modern-input"
                      size="large"
                      placeholder="Enter member no"
                    />
                  </div>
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
                    Dividend Warrant Content
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Select wing name, office name, and date range above to generate the dividend warrant report.
                  </p>
                </div>
                <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-rose-50 px-4 py-2 rounded-lg">
                  <span className="w-2 h-2 bg-rose-500 rounded-full"></span>
                  <span>Ready to generate dividend warrant</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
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
                  From: <span className="font-semibold text-gray-800">
                    {fromDate ? fromDate.format('DD-MMM-YYYY') : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Upto: <span className="font-semibold text-gray-800">
                    {uptoDate ? uptoDate.format('DD-MMM-YYYY') : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Dividend Warrant Report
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
          border-color: #e11d48;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.15);
        }
        
        .modern-select.ant-select-focused .ant-select-selector {
          border-color: #e11d48;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1);
        }
        
        .modern-date-picker .ant-picker {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          min-height: 44px;
        }
        
        .modern-date-picker .ant-picker:hover {
          border-color: #e11d48;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.15);
        }
        
        .modern-date-picker .ant-picker-focused {
          border-color: #e11d48;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1);
        }
        
        .modern-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-input:hover {
          border-color: #e11d48;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.15);
        }
        
        .modern-input:focus {
          border-color: #e11d48;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1);
        }
        
        .modern-radio-group .ant-radio-wrapper {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: 12px 20px;
          margin: 0 0 8px 0;
          transition: all 0.3s ease;
          background: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          display: flex;
          align-items: center;
          width: 100%;
        }
        
        .modern-radio-group .ant-radio-wrapper:hover {
          border-color: #e11d48;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.15);
        }
        
        .modern-radio-group .ant-radio-wrapper-checked {
          border-color: #e11d48;
          background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.2);
        }
        
        .modern-radio-group .ant-radio-checked .ant-radio-inner {
          border-color: #e11d48;
          background-color: #e11d48;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Ensure dropdowns appear above other elements */
        .ant-select-dropdown {
          z-index: 9999 !important;
        }
        
        .ant-picker-dropdown {
          z-index: 9999 !important;
        }
        
        /* Fix any potential overflow issues */
        .ant-select-dropdown,
        .ant-picker-dropdown {
          position: fixed !important;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-radio-group .ant-radio-wrapper {
            margin-bottom: 12px;
            width: 100%;
            text-align: left;
          }
          
          .ant-col {
            margin-bottom: 16px;
          }
        }
        
        /* Tablet Responsive */
        @media (min-width: 769px) and (max-width: 1024px) {
          .modern-radio-group .ant-radio-wrapper {
            padding: 10px 16px;
          }
        }
        
        /* Focus states for accessibility */
        .modern-select .ant-select-selector:focus-within {
          border-color: #e11d48;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1);
        }
        
        .modern-input.ant-input:focus {
          border-color: #e11d48 !important;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1) !important;
        }
        
        /* Smooth transitions */
        * {
          transition: all 0.3s ease;
        }
        `
      }} />
    </div>
  );
};

export default DividendWarrant;
