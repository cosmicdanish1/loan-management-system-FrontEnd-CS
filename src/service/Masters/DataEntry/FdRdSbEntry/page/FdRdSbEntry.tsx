import React, { useState } from 'react';
import { Card, Input, DatePicker, Button, Row, Col, Typography, Space, Radio } from 'antd';
import { 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  SaveOutlined,
  ClearOutlined
} from '@ant-design/icons';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Entry Type Selection */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="mb-3">
            <Text className="text-purple-700 font-semibold text-sm">Entry Type</Text>
          </div>
          <Radio.Group
            value={formData.entryType}
            onChange={(e) => updateField('entryType', e.target.value)}
            className="flex gap-3"
          >
            <Radio value="FD" className="text-slate-700 font-medium text-sm">
              Fixed Deposit (FD)
            </Radio>
            <Radio value="RD" className="text-slate-700 font-medium text-sm">
              Recurring Deposit (RD)
            </Radio>
            <Radio value="SB" className="text-slate-700 font-medium text-sm">
              Savings Bank (SB)
            </Radio>
          </Radio.Group>
        </Card>

        {/* Member Information */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="mb-3">
            <Text className="text-purple-700 font-semibold text-sm">Member Information</Text>
          </div>
          
          <Row gutter={[16, 12]}>
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs flex items-center gap-2">
                  <UserOutlined className="text-purple-700" />
                  Member No.
                </Text>
                <Input
                  value={formData.memberNo}
                  onChange={(e) => updateField('memberNo', e.target.value)}
                  placeholder="Enter member number"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Account No.
                </Text>
                <Input
                  value={formData.accountNo}
                  onChange={(e) => updateField('accountNo', e.target.value)}
                  placeholder="Enter account number"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Member Name
                </Text>
                <Input
                  value={formData.memberName}
                  onChange={(e) => updateField('memberName', e.target.value)}
                  placeholder="Enter member name"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>
          </Row>
        </Card>

        {/* Deposit Details */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="mb-3">
            <Text className="text-purple-700 font-semibold text-sm">
              {formData.entryType} Details
            </Text>
          </div>
          
          <Row gutter={[16, 12]}>
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs flex items-center gap-2">
                  <CalendarOutlined className="text-purple-700" />
                  Deposit Date
                </Text>
                <DatePicker
                  value={formData.depositDate ? new Date(formData.depositDate) as any : null}
                  onChange={(date) => updateField('depositDate', date ? date.format('DD-MMM-YYYY') : '')}
                  placeholder="Select deposit date"
                  className="w-full"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs flex items-center gap-2">
                  <DollarOutlined className="text-purple-700" />
                  Amount
                </Text>
                <Input
                  value={formData.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="Enter amount"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Rate (%)
                </Text>
                <Input
                  value={formData.rate}
                  onChange={(e) => updateField('rate', e.target.value)}
                  placeholder="Enter interest rate"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            {formData.entryType !== 'SB' && (
              <>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-xs">
                      Period (Months)
                    </Text>
                    <Input
                      value={formData.period}
                      onChange={(e) => updateField('period', e.target.value)}
                      placeholder="Enter period"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-xs">
                      Maturity Date
                    </Text>
                    <DatePicker
                      value={formData.maturityDate ? new Date(formData.maturityDate) as any : null}
                      onChange={(date) => updateField('maturityDate', date ? date.format('DD-MMM-YYYY') : '')}
                      placeholder="Select maturity date"
                      className="w-full"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-xs">
                      Maturity Amount
                    </Text>
                    <Input
                      value={formData.maturityAmount}
                      onChange={(e) => updateField('maturityAmount', e.target.value)}
                      placeholder="Enter maturity amount"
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
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="space-y-3">
            <Text className="text-purple-700 font-semibold text-sm">Remarks</Text>
            <TextArea
              value={formData.remarks}
              onChange={(e) => updateField('remarks', e.target.value)}
              placeholder="Enter any remarks or special instructions..."
              rows={3}
              style={{ borderRadius: '6px' }}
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
                className="px-4 font-medium border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700 shadow-sm"
                style={{ 
                  borderRadius: '6px',
                  minWidth: '120px'
                }}
              >
                Clear Form
              </Button>
              <Button
                type="primary"
                onClick={handleSave}
                icon={<SaveOutlined />}
                className="px-4 font-medium shadow-sm"
                style={{ 
                  background: '#3b82f6',
                  borderColor: 'transparent',
                  borderRadius: '6px',
                  minWidth: '120px'
                }}
              >
                Save Entry
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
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
            <div className="text-gray-500 text-xs">
              FD/RD/SB Entry Management System
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FdRdSbEntry;
