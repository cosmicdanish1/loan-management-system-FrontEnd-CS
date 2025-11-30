import React, { useState } from 'react';
import { Select, Radio, Card, Typography, Row, Col, Input, DatePicker, Space } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Top Row - Select Head and Sort By */}
            <Row gutter={[12, 12]} align="middle">
              {/* Select Head */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Select Head
                  </label>
                  <Select
                    value={selectedHead}
                    onChange={setSelectedHead}
                    placeholder="Select Head"
                    className="w-full"
                    allowClear
                  >
                    {heads.map(head => (
                      <Option key={head} value={head}>
                        {head}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Sort By */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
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

              {/* As On Date */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    As On Date
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={setAsOnDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                  />
                </div>
              </Col>
            </Row>

            {/* Second Row - Wing Name and Office Name */}
            <Row gutter={[12, 12]} align="middle">
              {/* Wing Name */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Wing Name <span className="text-red-500">*</span>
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

              {/* Office Name */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Office Name <span className="text-red-500">*</span>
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

              {/* Total Pages */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Total Pages <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Enter total pages"
                  />
                </div>
              </Col>
            </Row>

            {/* Third Row - Output Type */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-green-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-purple-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center mx-auto">
                <FileTextOutlined className="text-xl text-cyan-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Jotting Report Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select head, wing, office and date above to generate the jotting report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default JottingReport;