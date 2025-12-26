import React from 'react';
import { Card, Select, Input, Button, Row, Col, Typography, Space, Divider } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import useChangeMemberDivision from '../hooks/useChangeMemberDivision';

const { Text } = Typography;
const { Option } = Select;

// Main Component
const ChangeMemberOffice: React.FC = () => {
  const { formData, updateFormData, processMemberTransfer } = useChangeMemberDivision();

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-4xl mx-auto w-full">
        {/* Month and Year Row */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Month */}
            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                  Month
                </Text>
                <Select
                  value={formData.month}
                  onChange={(value) => updateFormData('month', value)}
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((month) => (
                    <Option key={month} value={month}>{month}</Option>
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
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {['2023', '2024', '2025', '2026'].map((year) => (
                    <Option key={year} value={year}>{year}</Option>
                  ))}
                </Select>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Member and Branch Numbers */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]}>
            {/* Member Number */}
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
                  />
                </Col>
                <Col xs={2} sm={2}>
                  <span className="text-blue-500 text-xl font-bold">*</span>
                </Col>
              </Row>
            </Col>

            {/* Branch Number */}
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
                  />
                </Col>
                <Col xs={2} sm={2}>
                  <span className="text-blue-500 text-xl font-bold">*</span>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>

        {/* Separator */}
        <Divider className="my-4 border-slate-300" />

        {/* Change To New Branch */}
        <Card className="mb-3 shadow" styles={{ body: { padding: '16px' } }}>
          <Row gutter={[12, 8]} align="middle">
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

        {/* Action Buttons */}
        <Row justify="center" className="mt-2">
          <Col>
            <Space size="middle" wrap>
              <Button
                className="px-4 font-medium shadow-sm"
              >
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={processMemberTransfer}
                className="px-4 font-medium shadow"
              >
                Process Transfer
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ChangeMemberOffice;
