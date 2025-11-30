import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space } from 'antd';
import { 
  UserOutlined, 
  BankOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  SaveOutlined,
  ClearOutlined,
  DownOutlined
} from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface PassRdAccountData {
  memberNo: string;
  accountNo: string;
  depositDate: string;
  depositPeriod: string;
  depositUnit: string;
  rate: string;
  amount: string;
  maturityAmount: string;
  specialInstructions: string;
}

const PassRdAccount: React.FC = () => {
  const [formData, setFormData] = useState<PassRdAccountData>({
    memberNo: '',
    accountNo: '',
    depositDate: '22-Apr-2002',
    depositPeriod: '',
    depositUnit: '',
    rate: '',
    amount: '',
    maturityAmount: '',
    specialInstructions: ''
  });

  const updateField = (field: keyof PassRdAccountData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    console.log('Saving RD Account:', formData);
    // Add save logic here
  };

  const handleClear = () => {
    setFormData({
      memberNo: '',
      accountNo: '',
      depositDate: '',
      depositPeriod: '',
      depositUnit: '',
      rate: '',
      amount: '',
      maturityAmount: '',
      specialInstructions: ''
    });
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-6xl mx-auto">
            {/* Member and Account Information */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member No.
                    </Text>
                    <div className="flex items-center gap-2">
                      <Input
                        value={formData.memberNo}
                        onChange={(e) => updateField('memberNo', e.target.value)}
                        placeholder="Enter member number"
                        size="large"
                        style={{ borderRadius: '6px', flex: 1 }}
                      />
                      <span className="text-blue-500 text-xl font-bold">*</span>
                    </div>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <BankOutlined className="text-pink-600" />
                      Account No.
                    </Text>
                    <div className="flex items-center gap-2">
                      <Select
                        value={formData.accountNo}
                        onChange={(value) => updateField('accountNo', value)}
                        placeholder="Select account number"
                        className="w-full"
                        size="large"
                        suffixIcon={<DownOutlined className="text-slate-400" />}
                      >
                        <Option value="RD001">RD001</Option>
                        <Option value="RD002">RD002</Option>
                        <Option value="RD003">RD003</Option>
                        <Option value="RD004">RD004</Option>
                      </Select>
                      <span className="text-blue-500 text-xl font-bold">*</span>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Deposit Details Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Deposit Details</Text>
              </div>
              
              <Row gutter={[24, 16]}>
                {/* Left Column */}
                <Col xs={24} lg={12}>
                  <div className="space-y-4">
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                            <CalendarOutlined className="text-pink-600" />
                            Deposit Date
                          </Text>
                          <DatePicker
                            onChange={(date) => updateField('depositDate', date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="22-Apr-2002"
                            className="w-full"
                            size="large"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Deposit Period</Text>
                          <Input
                            value={formData.depositPeriod}
                            onChange={(e) => updateField('depositPeriod', e.target.value)}
                            placeholder="Enter deposit period"
                            size="large"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Deposit Unit</Text>
                          <Select
                            value={formData.depositUnit}
                            onChange={(value) => updateField('depositUnit', value)}
                            placeholder="Select unit"
                            className="w-full"
                            size="large"
                            suffixIcon={<DownOutlined className="text-slate-400" />}
                          >
                            <Option value="Months">Months</Option>
                            <Option value="Years">Years</Option>
                            <Option value="Days">Days</Option>
                          </Select>
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Rate</Text>
                          <Input
                            value={formData.rate}
                            onChange={(e) => updateField('rate', e.target.value)}
                            placeholder="Enter rate"
                            size="large"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                            <DollarOutlined className="text-pink-600" />
                            Amount
                          </Text>
                          <Input
                            value={formData.amount}
                            onChange={(e) => updateField('amount', e.target.value)}
                            placeholder="Enter amount"
                            size="large"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Maturity Amount</Text>
                          <Input
                            value={formData.maturityAmount}
                            onChange={(e) => updateField('maturityAmount', e.target.value)}
                            placeholder="Enter maturity amount"
                            size="large"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Special Instructions Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="space-y-4">
                <Text className="text-pink-600 font-semibold text-lg">Special Instructions</Text>
                <TextArea
                  value={formData.specialInstructions}
                  onChange={(e) => updateField('specialInstructions', e.target.value)}
                  placeholder="Enter special instructions..."
                  rows={6}
                  style={{ borderRadius: '8px' }}
                />
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-3">
              <Col>
                <Space size="middle" wrap>
                  <Button
                    onClick={handleClear}
                    icon={<ClearOutlined />}
                    className="px-4 font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700 shadow"
                    style={{ 
                      borderRadius: '6px',
                      minWidth: '140px'
                    }}
                  >
                    Clear Form
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleSave}
                    icon={<SaveOutlined />}
                    className="px-4 font-semibold shadow"
                    style={{ 
                      background: '#3b82f6',
                      borderColor: 'transparent',
                      borderRadius: '6px',
                      minWidth: '140px'
                    }}
                  >
                    Pass Account
                  </Button>
                </Space>
              </Col>
            </Row>

            {/* Status Info */}
            <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-slate-600">
                    Member: <span className="font-semibold text-slate-800">
                      {formData.memberNo || 'Not Selected'}
                    </span>
                  </span>
                  <span className="text-slate-600">
                    Account: <span className="font-semibold text-slate-800">
                      {formData.accountNo || 'Not Selected'}
                    </span>
                  </span>
                </div>
                <div className="text-slate-500 text-xs">
                  RD Account Passing System
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PassRdAccount;
