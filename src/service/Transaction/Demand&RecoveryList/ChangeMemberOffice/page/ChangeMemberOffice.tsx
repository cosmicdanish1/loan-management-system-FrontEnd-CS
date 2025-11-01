import React from 'react';
import { Card, Select, Input, Button, Row, Col, Typography, Space, Divider } from 'antd';
import { SwapOutlined, DownOutlined, FileTextOutlined } from '@ant-design/icons';
import useChangeMemberDivision from '../hooks/useChangeMemberDivision';

const { Title, Text } = Typography;
const { Option } = Select;

// Main Component
const ChangeMemberOffice: React.FC = () => {
  const { formData, updateFormData, processMemberTransfer } = useChangeMemberDivision();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-5xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <SwapOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Change Member's Division........
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Month and Year Row */}
            <Row gutter={[16, 16]} className="mb-6" align="middle">
              {/* Month */}
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Month
                  </Text>
                  <Select
                    value={formData.month}
                    onChange={(value) => updateFormData('month', value)}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{ 
                      minWidth: '80px',
                    }}
                  >
                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((month) => (
                      <Option key={month} value={month}>
                        <span className="font-bold text-white bg-blue-600 px-2 py-1 rounded text-xs">
                          {month}
                        </span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Year */}
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Year
                  </Text>
                  <Select
                    value={formData.year}
                    onChange={(value) => updateFormData('year', value)}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{ 
                      minWidth: '80px',
                    }}
                  >
                    {['2023', '2024', '2025', '2026'].map((year) => (
                      <Option key={year} value={year}>
                        <span className="font-medium text-slate-700">{year}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Member Number Row */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} md={8}>
                <Row gutter={[8, 8]} align="middle">
                  <Col xs={8} sm={6}>
                    <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                      Memb.No.
                    </Text>
                  </Col>
                  <Col xs={14} sm={16}>
                    <Input
                      value={formData.memberNo}
                      onChange={(e) => updateFormData('memberNo', e.target.value)}
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                  <Col xs={2} sm={2}>
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Branch Number Row */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} md={8}>
                <Row gutter={[8, 8]} align="middle">
                  <Col xs={8} sm={6}>
                    <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                      Branch No
                    </Text>
                  </Col>
                  <Col xs={14} sm={16}>
                    <Input
                      value={formData.branchNo}
                      onChange={(e) => updateFormData('branchNo', e.target.value)}
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </Col>
                  <Col xs={2} sm={2}>
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Separator */}
            <Divider className="my-6 border-slate-300" />

            {/* Change To New Branch Row */}
            <Row gutter={[16, 16]} className="mb-8">
              <Col xs={24}>
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '16px' } }}
                >
                  <Row gutter={[16, 8]} align="middle">
                    <Col xs={24} sm={6} md={4}>
                      <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                        Change To new Branch
                      </Text>
                    </Col>
                    <Col xs={24} sm={18} md={20}>
                      <Select
                        value={formData.changeToNewBranch}
                        onChange={(value) => updateFormData('changeToNewBranch', value)}
                        placeholder="Select New Branch"
                        className="w-full"
                        size="middle"
                        suffixIcon={<DownOutlined className="text-slate-400" />}
                      >
                        <Option value="001">Branch 001 - Main Office</Option>
                        <Option value="002">Branch 002 - North Division</Option>
                        <Option value="003">Branch 003 - South Division</Option>
                        <Option value="004">Branch 004 - East Division</Option>
                        <Option value="005">Branch 005 - West Division</Option>
                        <Option value="006">Branch 006 - Central Division</Option>
                      </Select>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    onClick={processMemberTransfer}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '160px'
                    }}
                  >
                    Process Transfer
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Member Transfer: <span className="font-semibold text-gray-800">
                    {formData.memberNo || 'Not Selected'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Member Division Management System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ChangeMemberOffice;