import React from 'react';
import { Card, Select, Input, Button, Radio, Checkbox, Row, Col, Typography } from 'antd';
import { PrinterOutlined, DesktopOutlined, ExportOutlined, DownOutlined, FileTextOutlined } from '@ant-design/icons';
import useDemandPrinting from '../hooks/useDemandPrinting';

const { Text } = Typography;
const { Option } = Select;

// Main Component
const PrintMembersDemandList: React.FC = () => {
  const { formData, updateFormData, generateCrystalReport, exportToDetails } = useDemandPrinting();

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Division/RO and Branch */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Division/RO Row */}
            <Row gutter={[12, 8]} align="middle">
              <Col xs={24} sm={6} md={4}>
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Division/RO
                </Text>
              </Col>
              <Col xs={20} sm={14} md={16}>
                <Select
                  value={formData.divisionRO}
                  onChange={(value) => updateFormData('divisionRO', value)}
                  placeholder="Select Division/RO"
                  className="w-full"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  <Option value="Division 1">Division 1</Option>
                  <Option value="Division 2">Division 2</Option>
                  <Option value="Regional Office 1">Regional Office 1</Option>
                  <Option value="Regional Office 2">Regional Office 2</Option>
                </Select>
              </Col>
              <Col xs={4} sm={4} md={4} className="text-right">
                <span className="text-red-500 text-lg font-bold">*</span>
              </Col>
            </Row>

            {/* Branch Row */}
            <Row gutter={[12, 8]} align="middle">
              <Col xs={24} sm={6} md={4}>
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Branch
                </Text>
              </Col>
              <Col xs={20} sm={14} md={16}>
                <Select
                  value={formData.branch}
                  onChange={(value) => updateFormData('branch', value)}
                  placeholder="Select Branch"
                  className="w-full"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  <Option value="Main Branch">Main Branch</Option>
                  <Option value="Branch 1">Branch 1</Option>
                  <Option value="Branch 2">Branch 2</Option>
                  <Option value="Branch 3">Branch 3</Option>
                </Select>
              </Col>
              <Col xs={4} sm={4} md={4} className="text-right">
                <span className="text-red-500 text-lg font-bold">*</span>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Month, Year, Sort By */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            <Col xs={12} sm={8} md={6}>
              <div className="flex items-center gap-2">
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Month
                </Text>
                <Select
                  value={formData.month}
                  onChange={(value) => updateFormData('month', value)}
                  className="flex-1"
                  size="small"
                  style={{ minWidth: '70px' }}
                >
                  {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(month => (
                    <Option key={month} value={month}>{month}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={12} sm={8} md={6}>
              <div className="flex items-center gap-2">
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Year
                </Text>
                <Select
                  value={formData.year}
                  onChange={(value) => updateFormData('year', value)}
                  className="flex-1"
                  size="small"
                  style={{ minWidth: '70px' }}
                >
                  {['2023', '2024', '2025', '2026'].map(year => (
                    <Option key={year} value={year}>{year}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={8} md={8}>
              <div className="flex items-center gap-2">
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Sort By
                </Text>
                <Select
                  value={formData.sortBy}
                  onChange={(value) => updateFormData('sortBy', value)}
                  className="flex-1"
                  size="small"
                  style={{ minWidth: '120px' }}
                >
                  <Option value="Member No.">Member No.</Option>
                  <Option value="Name">Name</Option>
                  <Option value="Account No.">Account No.</Option>
                  <Option value="Branch">Branch</Option>
                </Select>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Options Section */}
        <Card className="mb-3 shadow" styles={{ body: { padding: '16px' } }}>
          <Row gutter={[12, 12]}>
            {/* Total Pages */}
            <Col xs={24} lg={8}>
              <Row gutter={[8, 8]} align="middle">
                <Col xs={12} sm={8}>
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Total Pages
                  </Text>
                </Col>
                <Col xs={8} sm={6}>
                  <Input
                    value={formData.totalPages}
                    onChange={(e) => updateFormData('totalPages', e.target.value)}
                    size="small"
                  />
                </Col>
                <Col xs={4} sm={2}>
                  <span className="text-red-500 text-lg font-bold">*</span>
                </Col>
              </Row>
            </Col>

            {/* Output Type and Options */}
            <Col xs={24} lg={16}>
              <div className="space-y-3">
                {/* Output Type */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <Radio.Group
                    value={formData.outputType}
                    onChange={(e) => updateFormData('outputType', e.target.value as 'Screen' | 'Printer')}
                    className="flex gap-3"
                  >
                    <Radio value="Screen" className="text-pink-600 font-medium">
                      <div className="flex items-center gap-2">
                        <DesktopOutlined className="text-pink-600" />
                        <span>Screen</span>
                      </div>
                    </Radio>
                    <Radio value="Printer" className="text-pink-600 font-medium">
                      <div className="flex items-center gap-2">
                        <PrinterOutlined className="text-pink-600" />
                        <span>Printer</span>
                      </div>
                    </Radio>
                  </Radio.Group>
                </div>

                {/* Checkboxes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Checkbox
                    checked={formData.printBalance}
                    onChange={(e) => updateFormData('printBalance', e.target.checked)}
                    className="text-slate-700 font-medium text-sm"
                  >
                    Print Balance
                  </Checkbox>
                  <Checkbox
                    checked={formData.printEmpNo}
                    onChange={(e) => updateFormData('printEmpNo', e.target.checked)}
                    className="text-slate-700 font-medium text-sm"
                  >
                    Print Emp No
                  </Checkbox>
                  <Checkbox
                    checked={formData.printPrevBalance}
                    onChange={(e) => updateFormData('printPrevBalance', e.target.checked)}
                    className="text-slate-700 font-medium text-sm"
                  >
                    Print Prev. Balance
                  </Checkbox>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    onClick={generateCrystalReport}
                    className="font-medium shadow-sm"
                  >
                    Crystal Report
                  </Button>
                  <Button
                    onClick={exportToDetails}
                    icon={<ExportOutlined />}
                    className="font-medium shadow-sm"
                  >
                    Export To Details
                  </Button>
                </div>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Preview Area */}
        <Card
          className="shadow"
          styles={{ body: { padding: 0, position: 'relative', minHeight: '400px' } }}
        >
          {/* Watermark-like background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="grid grid-cols-8 gap-2 p-4 h-full">
              {[...Array(64)].map((_, i) => (
                <div key={i} className="h-6 bg-gradient-to-r from-cyan-200 via-pink-200 to-green-200 rounded"></div>
              ))}
            </div>
          </div>

          {/* Navigation arrows */}
          <Button
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 shadow-sm"
            shape="circle"
          >
            ◀
          </Button>
          <Button
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 shadow-sm"
            shape="circle"
          >
            ▶
          </Button>

          {/* Preview content placeholder */}
          <div className="flex items-center justify-center h-96 text-slate-500 relative z-5">
            <div className="text-center">
              <FileTextOutlined className="text-4xl text-slate-300 mb-2" />
              <Text className="text-sm text-slate-400">Preview Area</Text>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PrintMembersDemandList;
