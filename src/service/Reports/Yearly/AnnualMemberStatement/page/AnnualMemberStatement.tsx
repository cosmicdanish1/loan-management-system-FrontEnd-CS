import React, { useState } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Input, Space } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Division, Branch, Date */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} lg={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Division/RO <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    className="w-full"
                    placeholder="Select Division/RO"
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
                  <label className="block text-sm font-medium text-slate-700">
                    Branch <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={selectedBranch}
                    onChange={setSelectedBranch}
                    className="w-full"
                    placeholder="Select Branch"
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
                  <label className="block text-sm font-medium text-slate-700">
                    As On Date
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={(date) => date && setAsOnDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              {/* Output Type and Total Pages */}
              <Col xs={24} sm={12} lg={6}>
                <div className="space-y-3">
                  {/* Output Type Radio Buttons */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Output Type
                    </label>
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex flex-col space-y-1"
                    >
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-blue-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-green-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Radio.Group>
                  </div>

                  {/* Total Pages */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Total Pages <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      placeholder="Enter total pages"
                      type="number"
                    />
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Preview/Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <FileTextOutlined className="text-xl text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Statement Preview Area
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select division, branch, and date to generate the annual member statement preview.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnnualMemberStatement;
