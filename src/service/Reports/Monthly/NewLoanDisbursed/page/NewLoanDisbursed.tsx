import React, { useState } from 'react';
import { DatePicker, Radio, Input, Select, Card, Row, Col, Typography, Space } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, BankOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
const { Option } = Select;

const NewLoanDisbursed: React.FC = () => {
  const [accountType, setAccountType] = useState<string>('LOAN ON DEPOSIT');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [pages, setPages] = useState<string>('');

  const accountTypes = [
    'LOAN ON DEPOSIT',
    'EMERGENCY LOAN',
    'PERSONAL LOAN',
    'HOME LOAN',
    'CAR LOAN',
    'EDUCATION LOAN',
    'BUSINESS LOAN',
    'GOLD LOAN'
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - A/c Type, Output Type, Pages */}
            <Row gutter={[12, 12]} align="middle">
              {/* A/c Type Section */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <BankOutlined className="mr-2 text-blue-600" />
                    A/c Type
                  </label>
                  <Select
                    value={accountType}
                    onChange={setAccountType}
                    className="w-full"
                    placeholder="Select account type"
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {accountTypes.map(type => (
                      <Option key={type} value={type}>{type}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Output Type Section */}
              <Col xs={24} sm={8} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space direction="horizontal" size="middle">
                      <Radio value="screen">
                        <DesktopOutlined className="mr-1 text-green-600" />
                        <span className="font-medium text-slate-700">Screen</span>
                      </Radio>
                      <Radio value="printer">
                        <PrinterOutlined className="mr-1 text-purple-600" />
                        <span className="font-medium text-slate-700">Printer</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              {/* Pages Section */}
              <Col xs={24} sm={4} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Pages *
                  </label>
                  <Input
                    value={pages}
                    onChange={(e) => setPages(e.target.value)}
                    placeholder="Pages"
                    suffix={<span className="text-slate-400 text-xs">pages</span>}
                  />
                </div>
              </Col>
            </Row>

            {/* Second Row - Date Range */}
            <Row gutter={[12, 12]} align="middle">
              {/* From Date Section */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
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

              {/* To Date Section */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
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
            </Row>
          </div>
        </Card>

        {/* Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '500px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <BankOutlined className="text-xl text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  New Loan Disbursed Report
                </h3>
                <p className="text-xs text-slate-500 max-w-md">
                  Select account type and date range to generate the new loan disbursed report.
                  The report will display all newly disbursed loans within the selected date range.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default NewLoanDisbursed;