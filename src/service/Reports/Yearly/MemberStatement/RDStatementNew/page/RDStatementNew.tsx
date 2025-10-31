import React, { useState } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Input, Checkbox } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const RDStatementNew: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [fromDateEnabled, setFromDateEnabled] = useState<boolean>(true);
  const [toDateEnabled, setToDateEnabled] = useState<boolean>(true);
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <CalendarOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                RECURRING DEPOSIT STATEMENT NEW
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* First Row - Account Number and Output Options */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Acc.No/MB No
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Input
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter account/member number"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Output Type
                    </Text>
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex space-x-6"
                    >
                      <Radio value="screen" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center space-x-2">
                          <DesktopOutlined className="text-blue-600" />
                          <span>Screen</span>
                        </div>
                      </Radio>
                      <Radio value="printer" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center space-x-2">
                          <PrinterOutlined className="text-green-600" />
                          <span>Printer</span>
                        </div>
                      </Radio>
                    </Radio.Group>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Total Pages
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter total pages"
                      type="number"
                    />
                  </div>
                </Col>
              </Row>

              {/* Second Row - Date Range with Checkboxes */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={fromDateEnabled}
                        onChange={(e) => setFromDateEnabled(e.target.checked)}
                        className="text-sm font-semibold text-purple-700"
                      />
                      <Text className="text-sm font-semibold text-purple-700">
                        From Date
                      </Text>
                    </div>
                    <DatePicker
                      value={fromDate}
                      onChange={(date) => date && setFromDate(date)}
                      disabled={!fromDateEnabled}
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                      size="large"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={toDateEnabled}
                        onChange={(e) => setToDateEnabled(e.target.checked)}
                        className="text-sm font-semibold text-purple-700"
                      />
                      <Text className="text-sm font-semibold text-purple-700">
                        To Date
                      </Text>
                    </div>
                    <DatePicker
                      value={toDate}
                      onChange={(date) => date && setToDate(date)}
                      disabled={!toDateEnabled}
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                      size="large"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Preview/Content Area */}
          <div className="p-6 bg-white">
            <div className="min-h-[400px] bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-orange-100 to-red-100 rounded-full flex items-center justify-center mx-auto">
                  <CalendarOutlined className="text-3xl text-orange-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    RD Statement New Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Enter account number and configure date range above to generate the new recurring deposit statement.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-orange-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <span>Ready to generate new RD statement</span>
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
                  Account: <span className="font-semibold text-gray-800">
                    {accountNumber || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Period: <span className="font-semibold text-gray-800">
                    {fromDateEnabled && toDateEnabled
                      ? `${fromDate.format('DD-MMM-YYYY')} to ${toDate.format('DD-MMM-YYYY')}`
                      : fromDateEnabled
                        ? `From ${fromDate.format('DD-MMM-YYYY')}`
                        : toDateEnabled
                          ? `Until ${toDate.format('DD-MMM-YYYY')}`
                          : 'All Dates'
                    }
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800">
                    {outputType === 'screen' ? 'Screen' : 'Printer'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Recurring Deposit Statement New Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RDStatementNew;
