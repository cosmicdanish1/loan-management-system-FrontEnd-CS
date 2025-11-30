import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Input, DatePicker } from 'antd';
import { DollarCircleOutlined, PrinterOutlined, DesktopOutlined, CalendarOutlined, HomeOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
const { Option } = Select;

const DividendPaid: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2016-03-31'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const wings = ['Wing A', 'Wing B', 'Wing C', 'Wing D'];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Top Row - Wing Name and Output Type */}
            <Row gutter={[12, 12]} align="middle">
              {/* Wing Name */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <HomeOutlined className="mr-2 text-purple-600" />
                    Wing Name
                  </label>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    placeholder="Select Wing Name"
                    className="w-full"
                    allowClear
                  >
                    {wings.map(wing => (
                      <Option key={wing} value={wing}>
                        {wing}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Output Type */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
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
              </Col>
            </Row>

            {/* Bottom Row - Date Range and Total Pages */}
            <Row gutter={[12, 12]} align="middle">
              {/* From Date */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-purple-600" />
                    From Date
                  </label>
                  <DatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select from date"
                  />
                </div>
              </Col>

              {/* To Date */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-purple-600" />
                    To Date
                  </label>
                  <DatePicker
                    value={toDate}
                    onChange={setToDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select to date"
                  />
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
          </div>
        </Card>

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <DollarCircleOutlined className="text-xl text-purple-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Dividend Paid Report Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select wing name and date range above to generate the dividend paid report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DividendPaid;
