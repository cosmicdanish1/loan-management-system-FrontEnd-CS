import React from 'react';
import { Card, Select, Input, Button, Radio, Checkbox, Row, Col, Typography, Space, Divider } from 'antd';
import { PrinterOutlined, DesktopOutlined, ExportOutlined, DownOutlined, FileTextOutlined } from '@ant-design/icons';
import useDemandPrinting from '../hooks/useDemandPrinting';

const { Title, Text } = Typography;
const { Option } = Select;

// Main Component
const PrintMembersDemandList: React.FC = () => {
  const { formData, updateFormData, generateCrystalReport, exportToDetails } = useDemandPrinting();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        <Card 
          className="shadow-2xl border-0 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '16px'
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 rounded-lg flex items-center justify-center shadow-sm">
                <FileTextOutlined className="text-blue-700 text-lg" />
              </div>
              <Title 
                level={3} 
                className="!text-white !mb-0 font-bold"
                style={{ 
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  fontSize: 'clamp(1.2rem, 3vw, 1.5rem)'
                }}
              >
                Demand Printing
              </Title>
            </div>
          </div>

          {/* Content Card */}
          <Card 
            className="mx-4 sm:mx-6 mb-6 shadow-xl border-0"
            style={{ 
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.98)'
            }}
          >
            <div className="space-y-4 sm:space-y-6">
              {/* Division/RO and Branch Rows */}
              <div className="space-y-4">
                {/* Division/RO Row */}
                <Row gutter={[16, 8]} align="middle">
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
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                      dropdownStyle={{
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                      }}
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
                <Row gutter={[16, 8]} align="middle">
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
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                      dropdownStyle={{
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                      }}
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

              {/* Month, Year, Sort By Row */}
              <Row gutter={[16, 16]} align="middle">
                <Col xs={12} sm={8} md={6}>
                  <div className="flex items-center gap-2">
                    <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                      Month
                    </Text>
                    <Select
                      value={formData.month}
                      onChange={(value) => updateFormData('month', value)}
                      className="flex-1 min-w-0"
                      size="small"
                      style={{ minWidth: '70px' }}
                    >
                      {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(month => (
                        <Option key={month} value={month}>
                          <span className="font-medium text-slate-700">{month}</span>
                        </Option>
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
                      className="flex-1 min-w-0"
                      size="small"
                      style={{ minWidth: '70px' }}
                    >
                      {['2023', '2024', '2025', '2026'].map(year => (
                        <Option key={year} value={year}>
                          <span className="font-medium text-slate-700">{year}</span>
                        </Option>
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
                      className="flex-1 min-w-0"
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

              {/* Bottom Section with Total Pages and Options */}
              <Row gutter={[24, 16]} className="mt-6">
                {/* Left side - Total Pages */}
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
                        style={{ borderRadius: '6px' }}
                      />
                    </Col>
                    <Col xs={4} sm={2}>
                      <span className="text-red-500 text-lg font-bold">*</span>
                    </Col>
                  </Row>
                </Col>

                {/* Right side - Options */}
                <Col xs={24} lg={16}>
                  <div className="space-y-4">
                    {/* Output Type */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <Radio.Group
                        value={formData.outputType}
                        onChange={(e) => updateFormData('outputType', e.target.value as 'Screen' | 'Printer')}
                        className="flex gap-6"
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
                        size="middle"
                        className="font-semibold shadow-sm hover:shadow-md"
                        style={{ 
                          borderRadius: '8px',
                          borderColor: '#cbd5e1',
                          color: '#475569'
                        }}
                      >
                        Crystal Report
                      </Button>
                      <Button
                        onClick={exportToDetails}
                        icon={<ExportOutlined />}
                        size="middle"
                        className="font-semibold shadow-sm hover:shadow-md"
                        style={{ 
                          borderRadius: '8px',
                          borderColor: '#cbd5e1',
                          color: '#475569'
                        }}
                      >
                        Export To Details
                      </Button>
                    </div>
                  </div>
                </Col>
              </Row>

              <Divider className="my-6" />

              {/* Preview Area */}
              <Card 
                className="border border-slate-200 shadow-sm overflow-hidden"
                style={{ 
                  borderRadius: '8px',
                  minHeight: '400px'
                }}
                bodyStyle={{ padding: 0, position: 'relative' }}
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
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 shadow-md"
                  shape="circle"
                  size="large"
                  style={{ borderColor: '#cbd5e1' }}
                >
                  ◀
                </Button>
                <Button
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 shadow-md"
                  shape="circle"
                  size="large"
                  style={{ borderColor: '#cbd5e1' }}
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
          </Card>
        </Card>
      </div>
    </div>
  );
};

export default PrintMembersDemandList;