import React from 'react';
import { Card, Input, Select, Button, Row, Col, Typography, Space, Alert } from 'antd';
import { 
  BankOutlined, 
  HomeOutlined, 
  EnvironmentOutlined,
  DownOutlined,
  MoreOutlined
} from '@ant-design/icons';
import { useOfficeMaster } from '../hook/useOfficeMaster';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const OfficeMaster: React.FC = () => {
  const {
    data,
    updateBranchNo,
    updateName,
    updateDivisionRO,
    updateAddress,
    updateCity
  } = useOfficeMaster();

  return (
    <Card 
      className="border border-slate-200 shadow-sm"
      style={{ 
        borderRadius: '8px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
      }}
      styles={{ body: { padding: '24px' } }}
    >
      <div className="space-y-6">
        {/* Branch No */}
        <Row gutter={[16, 8]} align="middle">
          <Col xs={24} sm={6} md={4}>
            <Text className="text-pink-600 font-semibold text-sm">
              BRANCH NO
            </Text>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Input
              value={data.branchNo}
              onChange={(e) => updateBranchNo(e.target.value)}
              placeholder="Enter branch number"
              size="large"
              style={{ borderRadius: '6px' }}
            />
          </Col>
        </Row>

        {/* Name */}
        <Row gutter={[16, 8]} align="middle">
          <Col xs={24} sm={6} md={4}>
            <Text className="text-pink-600 font-semibold text-sm">
              NAME
            </Text>
          </Col>
          <Col xs={24} sm={18} md={20}>
            <Input
              value={data.name}
              onChange={(e) => updateName(e.target.value)}
              placeholder="Enter office name"
              size="large"
              style={{ borderRadius: '6px' }}
            />
          </Col>
        </Row>

        {/* Division/RO */}
        <Row gutter={[16, 8]} align="middle">
          <Col xs={24} sm={6} md={4}>
            <Text className="text-pink-600 font-semibold text-sm">
              DIVISION/RO
            </Text>
          </Col>
          <Col xs={20} sm={16} md={18}>
            <Select
              value={data.divisionRO}
              onChange={(value) => updateDivisionRO(value)}
              placeholder="Select division/RO"
              className="w-full"
              size="large"
              suffixIcon={<DownOutlined className="text-slate-400" />}
            >
              <Option value="Division 1">Division 1</Option>
              <Option value="Division 2">Division 2</Option>
              <Option value="Regional Office 1">Regional Office 1</Option>
              <Option value="Regional Office 2">Regional Office 2</Option>
            </Select>
          </Col>
          <Col xs={4} sm={2} md={2}>
            <Button 
              icon={<MoreOutlined />}
              size="large"
              style={{ 
                borderRadius: '6px',
                borderColor: '#cbd5e1',
                color: '#475569'
              }}
            />
          </Col>
        </Row>

        {/* Address */}
        <Row gutter={[16, 8]} align="top">
          <Col xs={24} sm={6} md={4}>
            <Text className="text-pink-600 font-semibold text-sm">
              ADDRESS:
            </Text>
          </Col>
          <Col xs={24} sm={18} md={20}>
            <TextArea
              value={data.address}
              onChange={(e) => updateAddress(e.target.value)}
              placeholder="Enter complete address"
              rows={5}
              style={{ borderRadius: '6px' }}
            />
          </Col>
        </Row>

        {/* City */}
        <Row gutter={[16, 8]} align="middle">
          <Col xs={24} sm={6} md={4}>
            <Text className="text-pink-600 font-semibold text-sm">
              CITY
            </Text>
          </Col>
          <Col xs={24} sm={12} md={10}>
            <Input
              value={data.city}
              onChange={(e) => updateCity(e.target.value)}
              placeholder="Enter city name"
              size="large"
              style={{ borderRadius: '6px' }}
            />
          </Col>
        </Row>

        {/* Note */}
        <div className="mt-8">
          <Alert
            message="Note: For The New Branch, Branch No Should Left Blank."
            type="info"
            showIcon
            className="border-blue-200 bg-blue-50"
            style={{ borderRadius: '6px' }}
          />
        </div>
      </div>
    </Card>
  );
};

export default OfficeMaster;
