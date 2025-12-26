import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space } from 'antd';
import { 
  PrinterOutlined, 
  UserOutlined, 
  BankOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  FileTextOutlined,
  ClearOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

interface FormData {
  memberNo: string;
  accountNumber: string;
  depositAmount: number;
  depositPeriod: string;
  interestRate: number;
  maturityDate: string;
  certificateNo: string;
}

const FixedDepositCertificatePrinting: React.FC = () => {
  const [form, setForm] = useState<FormData>({
    memberNo: '',
    accountNumber: '',
    depositAmount: 0,
    depositPeriod: '',
    interestRate: 0,
    maturityDate: '',
    certificateNo: ''
  });

  const updateField = (field: keyof FormData, value: string | number) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrint = () => {
    console.log('Printing certificate:', form);
    window.print();
  };

  const handleClear = () => {
    setForm({
      memberNo: '',
      accountNumber: '',
      depositAmount: 0,
      depositPeriod: '',
      interestRate: 0,
      maturityDate: '',
      certificateNo: ''
    });
  };

  return (
    <div className="h-screen bg-white flex flex-col overflow-auto">
      <div className="max-w-6xl mx-auto w-full flex flex-col h-full">
        <Card
          className="shadow-lg border-0 rounded overflow-hidden flex-1 flex flex-col"
          styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', flex: 1 } }}
        >
          {/* Content Area */}
          <div className="bg-white p-3 flex-1 overflow-auto">
            {/* Form Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-pink-600 font-semibold text-base">Certificate Details</Text>
              </div>
              
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member No.
                    </Text>
                    <Input
                      value={form.memberNo}
                      onChange={(e) => updateField('memberNo', e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Account Number</Text>
                    <Select
                      value={form.accountNumber}
                      onChange={(value) => updateField('accountNumber', value)}
                      placeholder="Select account"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    >
                      <Option value="AC001">AC001</Option>
                      <Option value="AC002">AC002</Option>
                      <Option value="AC003">AC003</Option>
                    </Select>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Certificate No.</Text>
                    <Input
                      value={form.certificateNo}
                      onChange={(e) => updateField('certificateNo', e.target.value)}
                      placeholder="Enter certificate number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <DollarOutlined className="text-pink-600" />
                      Deposit Amount
                    </Text>
                    <Input
                      type="number"
                      value={form.depositAmount}
                      onChange={(e) => updateField('depositAmount', parseFloat(e.target.value) || 0)}
                      placeholder="Enter deposit amount"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Deposit Period</Text>
                    <Input
                      value={form.depositPeriod}
                      onChange={(e) => updateField('depositPeriod', e.target.value)}
                      placeholder="Enter deposit period"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Interest Rate (%)</Text>
                    <Input
                      type="number"
                      value={form.interestRate}
                      onChange={(e) => updateField('interestRate', parseFloat(e.target.value) || 0)}
                      placeholder="Enter interest rate"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <CalendarOutlined className="text-pink-600" />
                      Maturity Date
                    </Text>
                    <DatePicker
                      value={form.maturityDate ? new Date(form.maturityDate) as any : null}
                      onChange={(date) => updateField('maturityDate', date ? date.format('DD-MMM-YYYY') : '')}
                      placeholder="Select maturity date"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Certificate Preview */}
            <Card 
              className="mb-4 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-pink-600 font-semibold text-base flex items-center gap-2">
                  <FileTextOutlined className="text-pink-600" />
                  Certificate Preview
                </Text>
              </div>
              
              <div className="bg-white p-6 rounded border border-gray-200 min-h-80 shadow-sm">
                <div className="text-center mb-4">
                  <Title level={3} className="text-blue-800 mb-2">
                    FIXED DEPOSIT CERTIFICATE
                  </Title>
                  <Text className="text-gray-600 text-base">
                    Cooperative Credit Society Limited
                  </Text>
                </div>

                <div className="space-y-3 text-base">
                  <div className="flex justify-between">
                    <span className="font-semibold">Certificate No:</span>
                    <span>{form.certificateNo || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Member No:</span>
                    <span>{form.memberNo || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Account Number:</span>
                    <span>{form.accountNumber || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Deposit Amount:</span>
                    <span>₹{form.depositAmount || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Deposit Period:</span>
                    <span>{form.depositPeriod || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Interest Rate:</span>
                    <span>{form.interestRate || '___'}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Maturity Date:</span>
                    <span>{form.maturityDate || '___________'}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex justify-between">
                    <div className="text-center">
                      <div className="border-t border-gray-400 w-32 mb-2"></div>
                      <Text className="text-sm text-gray-600">Member Signature</Text>
                    </div>
                    <div className="text-center">
                      <div className="border-t border-gray-400 w-32 mb-2"></div>
                      <Text className="text-sm text-gray-600">Authorized Signature</Text>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-4">
              <Col>
                <Space size="middle" wrap>
                  <Button
                    onClick={handleClear}
                    icon={<ClearOutlined />}
                    className="font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '6px',
                      minWidth: '120px'
                    }}
                  >
                    Clear Form
                  </Button>
                  <Button
                    type="primary"
                    onClick={handlePrint}
                    icon={<PrinterOutlined />}
                    className="font-semibold shadow"
                    style={{ 
                      background: '#3b82f6',
                      borderColor: '#3b82f6',
                      borderRadius: '6px',
                      minWidth: '120px'
                    }}
                  >
                    Print Certificate
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gray-50 px-3 py-2 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {form.memberNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Certificate: <span className="font-semibold text-gray-800">
                    {form.certificateNo || 'Not Entered'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-xs">
                Fixed Deposit Certificate Printing System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FixedDepositCertificatePrinting;
