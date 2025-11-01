import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space } from 'antd';
import { 
  CheckCircleOutlined, 
  UserOutlined, 
  BankOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  SaveOutlined,
  ClearOutlined,
  DownOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <CheckCircleOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                PASSING OF DEPOSIT ACCOUNT
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Member and Account Information */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <Row gutter={[24, 16]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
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
              className="mb-6 border border-slate-200 shadow-sm"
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
                            value={formData.depositDate ? new Date(formData.depositDate) as any : null}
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
              className="mb-8 border border-slate-200 shadow-sm"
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
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={handleClear}
                    icon={<ClearOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Clear Form
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleSave}
                    icon={<SaveOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Pass Account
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
                  Member: <span className="font-semibold text-gray-800">
                    {formData.memberNo || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Account: <span className="font-semibold text-gray-800">
                    {formData.accountNo || 'Not Selected'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                RD Account Passing System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PassRdAccount;
