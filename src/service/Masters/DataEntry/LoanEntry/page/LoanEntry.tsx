import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space, Table } from 'antd';
import { 
  CreditCardOutlined, 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  TeamOutlined,
  SaveOutlined,
  ClearOutlined,
  PlusOutlined,
  DownOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface LoanEntryData {
  memberNo: string;
  memberName: string;
  loanType: string;
  loanAmount: string;
  interestRate: string;
  loanPeriod: string;
  disbursementDate: string;
  installmentAmount: string;
  purpose: string;
  guarantors: Guarantor[];
  remarks: string;
}

interface Guarantor {
  id: string;
  name: string;
  memberNo: string;
  relation: string;
}

const LoanEntry: React.FC = () => {
  const [formData, setFormData] = useState<LoanEntryData>({
    memberNo: '',
    memberName: '',
    loanType: '',
    loanAmount: '',
    interestRate: '',
    loanPeriod: '',
    disbursementDate: '',
    installmentAmount: '',
    purpose: '',
    guarantors: [],
    remarks: ''
  });

  const updateField = (field: keyof LoanEntryData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addGuarantor = () => {
    const newGuarantor: Guarantor = {
      id: Date.now().toString(),
      name: '',
      memberNo: '',
      relation: ''
    };
    setFormData(prev => ({
      ...prev,
      guarantors: [...prev.guarantors, newGuarantor]
    }));
  };

  const updateGuarantor = (id: string, field: keyof Guarantor, value: string) => {
    setFormData(prev => ({
      ...prev,
      guarantors: prev.guarantors.map(g => 
        g.id === id ? { ...g, [field]: value } : g
      )
    }));
  };

  const handleSave = () => {
    console.log('Saving loan entry:', formData);
    // Add save logic here
  };

  const handleClear = () => {
    setFormData({
      memberNo: '',
      memberName: '',
      loanType: '',
      loanAmount: '',
      interestRate: '',
      loanPeriod: '',
      disbursementDate: '',
      installmentAmount: '',
      purpose: '',
      guarantors: [],
      remarks: ''
    });
  };

  // Guarantor table columns
  const guarantorColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: Guarantor) => (
        <Input
          value={text}
          onChange={(e) => updateGuarantor(record.id, 'name', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Member No.',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: Guarantor) => (
        <Input
          value={text}
          onChange={(e) => updateGuarantor(record.id, 'memberNo', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Relation',
      dataIndex: 'relation',
      key: 'relation',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: Guarantor) => (
        <Input
          value={text}
          onChange={(e) => updateGuarantor(record.id, 'relation', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (_, record: Guarantor) => (
        <Button
          size="small"
          danger
          onClick={() => {
            setFormData(prev => ({
              ...prev,
              guarantors: prev.guarantors.filter(g => g.id !== record.id)
            }));
          }}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <CreditCardOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                LOAN ENTRY
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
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

                <Col xs={24} sm={12} md={16}>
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

            {/* Loan Details */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Loan Details</Text>
              </div>
              
              <Row gutter={[24, 16]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Loan Type
                    </Text>
                    <Select
                      value={formData.loanType}
                      onChange={(value) => updateField('loanType', value)}
                      placeholder="Select loan type"
                      className="w-full"
                      size="large"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                    >
                      <Option value="Personal Loan">Personal Loan</Option>
                      <Option value="Home Loan">Home Loan</Option>
                      <Option value="Vehicle Loan">Vehicle Loan</Option>
                      <Option value="Education Loan">Education Loan</Option>
                      <Option value="Business Loan">Business Loan</Option>
                      <Option value="Emergency Loan">Emergency Loan</Option>
                    </Select>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <DollarOutlined className="text-pink-600" />
                      Loan Amount
                    </Text>
                    <Input
                      value={formData.loanAmount}
                      onChange={(e) => updateField('loanAmount', e.target.value)}
                      placeholder="Enter loan amount"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Interest Rate (%)
                    </Text>
                    <Input
                      value={formData.interestRate}
                      onChange={(e) => updateField('interestRate', e.target.value)}
                      placeholder="Enter interest rate"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Loan Period (Months)
                    </Text>
                    <Input
                      value={formData.loanPeriod}
                      onChange={(e) => updateField('loanPeriod', e.target.value)}
                      placeholder="Enter loan period"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <CalendarOutlined className="text-pink-600" />
                      Disbursement Date
                    </Text>
                    <DatePicker
                      value={formData.disbursementDate ? new Date(formData.disbursementDate) as any : null}
                      onChange={(date) => updateField('disbursementDate', date ? date.format('DD-MMM-YYYY') : '')}
                      placeholder="Select disbursement date"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Installment Amount
                    </Text>
                    <Input
                      value={formData.installmentAmount}
                      onChange={(e) => updateField('installmentAmount', e.target.value)}
                      placeholder="Enter installment amount"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">
                      Purpose of Loan
                    </Text>
                    <TextArea
                      value={formData.purpose}
                      onChange={(e) => updateField('purpose', e.target.value)}
                      placeholder="Enter purpose of loan..."
                      rows={3}
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Guarantors Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4 flex items-center justify-between">
                <Text className="text-pink-600 font-semibold text-lg flex items-center gap-2">
                  <TeamOutlined className="text-pink-600" />
                  Guarantors
                </Text>
                <Button
                  onClick={addGuarantor}
                  icon={<PlusOutlined />}
                  size="middle"
                  className="font-medium shadow-sm hover:shadow-md"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#10b981',
                    color: '#059669'
                  }}
                >
                  Add Guarantor
                </Button>
              </div>

              {/* Guarantor Table */}
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={guarantorColumns}
                  dataSource={formData.guarantors}
                  pagination={false}
                  className="guarantor-table"
                  size="middle"
                  scroll={{ x: 'max-content' }}
                  locale={{
                    emptyText: (
                      <div className="py-16 text-center">
                        <div className="space-y-4">
                          <TeamOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">No guarantors added</p>
                          <p className="text-gray-400 text-sm">Add guarantor information using the button above</p>
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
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
                    Save Loan Entry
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
                  Loan Type: <span className="font-semibold text-gray-800">
                    {formData.loanType || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {formData.memberNo || 'Not Entered'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Loan Entry Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .guarantor-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
            text-align: center !important;
          }
          
          .guarantor-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .guarantor-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 8px 12px !important;
            text-align: center !important;
          }
        `
      }} />
    </div>
  );
};

export default LoanEntry;