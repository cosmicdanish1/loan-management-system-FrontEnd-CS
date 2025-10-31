import React, { useState } from 'react';
import { DatePicker, Radio, Input, Select, Card, Row, Col, Typography, Space, Divider } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

const MemberLedgerReport: React.FC = () => {
  const [headName, setHeadName] = useState<string>('');
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  const headNames = [
    'Savings Account',
    'Current Account',
    'Fixed Deposit',
    'Recurring Deposit',
    'Loan Account',
    'Share Capital'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-5xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl overflow-hidden"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <Title level={3} className="text-white mb-0 font-semibold">
              Ledger Report
            </Title>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-5 border-b border-gray-200">
            <div className="space-y-6">
              {/* First Row - Head Name, Output Type, Total Pages */}
              <Row gutter={[24, 16]} align="middle">
                {/* Head Name Section */}
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Head Name
                    </label>
                    <Select
                      value={headName}
                      onChange={setHeadName}
                      className="w-full modern-select"
                      size="large"
                      placeholder="Select head name"
                      showSearch
                      filterOption={(input, option) =>
                        (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                      }
                    >
                      {headNames.map(name => (
                        <Option key={name} value={name}>{name}</Option>
                      ))}
                    </Select>
                  </div>
                </Col>

                {/* Output Type Section */}
                <Col xs={24} sm={8} md={8}>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Output Type
                    </label>
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="modern-radio-group"
                    >
                      <Space direction="horizontal" size="large">
                        <Radio value="screen" className="modern-radio">
                          <DesktopOutlined className="mr-1 text-green-600" />
                          <span className="font-medium text-gray-700">Screen</span>
                        </Radio>
                        <Radio value="printer" className="modern-radio">
                          <PrinterOutlined className="mr-1 text-purple-600" />
                          <span className="font-medium text-gray-700">Printer</span>
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </div>
                </Col>

                {/* Total Pages Section */}
                <Col xs={24} sm={4} md={4}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Total Pages *
                    </label>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      placeholder="Pages"
                      size="large"
                      className="modern-input"
                      suffix={<span className="text-gray-400 text-sm">pages</span>}
                    />
                  </div>
                </Col>
              </Row>

              <Divider className="my-4" />

              {/* Second Row - Member Number */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <UserOutlined className="mr-2 text-blue-600" />
                      Member Number *
                    </label>
                    <Input
                      value={memberNumber}
                      onChange={(e) => setMemberNumber(e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      className="modern-input"
                    />
                    <div className="text-xs text-blue-600 italic mt-1">
                      (For List Press PgUp Key)
                    </div>
                  </div>
                </Col>
              </Row>

              <Divider className="my-4" />

              {/* Third Row - Date Range */}
              <Row gutter={[24, 16]} align="middle">
                {/* From Date Section */}
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <CalendarOutlined className="mr-2 text-blue-600" />
                      From Date
                    </label>
                    <DatePicker
                      value={fromDate}
                      onChange={setFromDate}
                      className="w-full modern-date-picker"
                      size="large"
                      format="DD-MMM-YYYY"
                      placeholder="Select from date"
                      suffixIcon={<CalendarOutlined className="text-blue-500" />}
                    />
                  </div>
                </Col>

                {/* To Date Section */}
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <CalendarOutlined className="mr-2 text-blue-600" />
                      To Date
                    </label>
                    <DatePicker
                      value={toDate}
                      onChange={setToDate}
                      className="w-full modern-date-picker"
                      size="large"
                      format="DD-MMM-YYYY"
                      placeholder="Select to date"
                      suffixIcon={<CalendarOutlined className="text-blue-500" />}
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 min-h-[500px] bg-white">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto">
                  <UserOutlined className="text-2xl text-blue-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Member Ledger Report
                  </h3>
                  <p className="text-gray-500 max-w-md">
                    Select head name, member number, and date range to generate the member ledger report.
                    The report will display all transactions for the selected member within the date range.
                  </p>
                </div>
                <div className="pt-4">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Ready to generate ledger report</span>
                  </div>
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
                    {headName || 'Not selected'}
                  </span>
                </span>
                <Divider type="vertical" />
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {memberNumber || 'Not entered'}
                  </span>
                </span>
                <Divider type="vertical" />
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Member Ledger Report Generator
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-date-picker .ant-picker {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-date-picker .ant-picker:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-date-picker .ant-picker-focused {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .modern-radio-group .ant-radio-wrapper {
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          padding: 8px 16px;
          margin: 0;
          transition: all 0.3s ease;
          background: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-radio-group .ant-radio-wrapper:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-radio-group .ant-radio-wrapper-checked {
          border-color: #3b82f6;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }
        
        .modern-radio-group .ant-radio-checked .ant-radio-inner {
          border-color: #3b82f6;
          background-color: #3b82f6;
        }
        
        .modern-input .ant-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-input .ant-input:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-input .ant-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .modern-select .ant-select-selector {
          border: 2px solid #e5e7eb !important;
          border-radius: 12px !important;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-select .ant-select-selector:hover {
          border-color: #3b82f6 !important;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-select.ant-select-focused .ant-select-selector {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-radio-group .ant-radio-wrapper {
            margin-bottom: 8px;
            width: 100%;
            text-align: center;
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
            padding: 10px 20px;
          }
        }
        `
      }} />
    </div>
  );
};

export default MemberLedgerReport;
