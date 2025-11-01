import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space, Radio } from 'antd';
import { 
  BankOutlined, 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  SaveOutlined,
  ClearOutlined,
  DownOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface FdRdSbEntryData {
  entryType: 'FD' | 'RD' | 'SB';
  memberNo: string;
  accountNo: string;
  memberName: string;
  depositDate: string;
  amount: string;
  rate: string;
  period: string;
  maturityDate: string;
  maturityAmount: string;
  remarks: string;
}

const FdRdSbEntry: React.FC = () => {
  const [formData, setFormData] = useState<FdRdSbEntryData>({
    entryType: 'FD',
    memberNo: '',
    accountNo: '',
    memberName: '',
    depositDate: '',
    amount: '',
    rate: '',
    period: '',
    maturityDate: '',
    maturityAmount: '',
    remarks: ''
  });

  const updateField = (field: keyof FdRdSbEntryData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    console.log('Saving FD/RD/SB entry:', formData);
    // Add save logic here
  };

  const handleClear = () => {
    setFormData({
      entryType: 'FD',
      memberNo: '',
      accountNo: '',
      memberName: '',
      depositDate: '',
      amount: '',
      rate: '',
      period: '',
      maturityDate: '',
      maturityAmount: '',
      remarks: ''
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
              <BankOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                FD/RD/SB ENTRY
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Entry Type Selection */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Entry Type</Text>
              </div>
              <Radio.Group
                value={formData.entryType}
                onChange={(e) => updateField('entryType', e.target.value)}
                className="flex gap-8"
              >
                <Radio value="FD" className="text-slate-700 font-medium text-lg">
                  Fixed Deposit (FD)
                </Radio>
                <Radio value="RD" className="text-slate-700 font-medium text-lg">
                  Recurring Deposit (RD)
                </Radio>
                <Radio value="SB" className="text-slate-700 font-medium text-lg">
                  Savings Bank (SB)
                </Radio>
              </Radio.Group>
            </Card>

            {/* Member Information */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Member Information</Text>
              </div>
              
              <Row gutter={[24, 16]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member No.
                    </Text>
                    <Input
                      value={formData.memberNo}
                      onChange={(e) => updateField('memberNo', e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Account No.
                    </Text>
                    <Input
                      value={formData.accountNo}
                      onChange={(e) => updateField('accountNo', e.target.value)}
                      placeholder="Enter account number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Member Name
                    </Text>
                    <Input
                      value={formData.memberName}
                      onChange={(e) => updateField('memberName', e.target.value)}
                      placeholder="Enter member name"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Deposit Details */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">
                  {formData.entryType} Details
                </Text>
              </div>
              
              <Row gutter={[24, 16]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <CalendarOutlined className="text-pink-600" />
                      Deposit Date
                    </Text>
                    <DatePicker
                      value={formData.depositDate ? new Date(formData.depositDate) as any : null}
                      onChange={(date) => updateField('depositDate', date ? date.format('DD-MMM-YYYY') : '')}
                      placeholder="Select deposit date"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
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

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Rate (%)
                    </Text>
                    <Input
                      value={formData.rate}
                      onChange={(e) => updateField('rate', e.target.value)}
                      placeholder="Enter interest rate"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                {formData.entryType !== 'SB' && (
                  <>
                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">
                          Period (Months)
                        </Text>
                        <Input
                          value={formData.period}
                          onChange={(e) => updateField('period', e.target.value)}
                          placeholder="Enter period"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">
                          Maturity Date
                        </Text>
                        <DatePicker
                          value={formData.maturityDate ? new Date(formData.maturityDate) as any : null}
                          onChange={(date) => updateField('maturityDate', date ? date.format('DD-MMM-YYYY') : '')}
                          placeholder="Select maturity date"
                          className="w-full"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">
                          Maturity Amount
                        </Text>
                        <Input
                          value={formData.maturityAmount}
                          onChange={(e) => updateField('maturityAmount', e.target.value)}
                          placeholder="Enter maturity amount"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>
                  </>
                )}
              </Row>
            </Card>

            {/* Remarks */}
            <Card 
              className="mb-8 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="space-y-4">
                <Text className="text-pink-600 font-semibold text-lg">Remarks</Text>
                <TextArea
                  value={formData.remarks}
                  onChange={(e) => updateField('remarks', e.target.value)}
                  placeholder="Enter any remarks or special instructions..."
                  rows={4}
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
                    Save Entry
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
                  Entry Type: <span className="font-semibold text-gray-800">
                    {formData.entryType}
                  </span>
                </span>
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {formData.memberNo || 'Not Entered'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                FD/RD/SB Entry Management System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FdRdSbEntry;