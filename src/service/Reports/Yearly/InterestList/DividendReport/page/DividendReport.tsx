import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Space, Input } from 'antd';
import { DollarOutlined, PrinterOutlined, DesktopOutlined, SortAscendingOutlined, BankOutlined, HomeOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

const DividendReport: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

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
            {/* Wing Name Row */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={6} md={3}>
                <label className="block text-sm font-medium text-slate-700">
                  <HomeOutlined className="mr-2 text-teal-600" />
                  Wing Name
                </label>
              </Col>
              <Col xs={24} sm={18} md={21}>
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
              </Col>
            </Row>

            {/* Office Name Row */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={6} md={3}>
                <label className="block text-sm font-medium text-slate-700">
                  <BankOutlined className="mr-2 text-teal-600" />
                  Office Name
                </label>
              </Col>
              <Col xs={24} sm={18} md={21}>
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
              </Col>
            </Row>

            {/* Bottom Controls Row */}
            <Row gutter={[12, 12]} align="middle">
              {/* Sort By */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <SortAscendingOutlined className="mr-2 text-teal-600" />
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
              <Col xs={24} sm={12} md={10}>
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
            </Row>
          </div>
        </Card>

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                <DollarOutlined className="text-xl text-teal-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Dividend Report Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select wing name and office name above to generate the dividend report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DividendReport;
