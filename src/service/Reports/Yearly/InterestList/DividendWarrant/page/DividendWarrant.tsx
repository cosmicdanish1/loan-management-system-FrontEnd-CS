import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Input, DatePicker } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined, CalendarOutlined, HomeOutlined, BankOutlined, SortAscendingOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Top Row - Wing Name and From Date */}
            <Row gutter={[12, 12]} align="middle">
              {/* Wing Name */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <HomeOutlined className="mr-2 text-rose-600" />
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

              {/* From Date */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-rose-600" />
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
            </Row>

            {/* Middle Row - Office Name and Upto Date */}
            <Row gutter={[12, 12]} align="middle">
              {/* Office Name */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <BankOutlined className="mr-2 text-rose-600" />
                    Office Name
                  </label>
                  <Select
                    value={selectedOffice}
                    onChange={setSelectedOffice}
                    placeholder="Select Office Name"
                    className="w-full"
                    allowClear
                  >
                    {offices.map(office => (
                      <Option key={office} value={office}>
                        {office}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Upto Date */}
              <Col xs={24} lg={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-rose-600" />
                    Upto Date
                  </label>
                  <DatePicker
                    value={uptoDate}
                    onChange={setUptoDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select upto date"
                  />
                </div>
              </Col>
            </Row>

            {/* Bottom Row - Sort By, Output Type, Total Pages, Member No */}
            <Row gutter={[12, 12]} align="middle">
              {/* Sort By */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <SortAscendingOutlined className="mr-2 text-rose-600" />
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

              {/* Output Type */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full"
                  >
                    <Space direction="vertical" size="small" className="w-full">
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

              {/* Total Pages */}
              <Col xs={24} sm={12} md={6}>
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

              {/* Member No */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <UserOutlined className="mr-2 text-rose-600" />
                    Member No
                  </label>
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    placeholder="Enter member no"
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
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                <FileTextOutlined className="text-xl text-rose-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Dividend Warrant Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select wing name, office name, and date range above to generate the dividend warrant report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DividendWarrant;
