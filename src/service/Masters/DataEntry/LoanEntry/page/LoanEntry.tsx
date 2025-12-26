import React, { useState } from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space, Table } from 'antd';
import { 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  TeamOutlined,
  SaveOutlined,
  ClearOutlined,
  PlusOutlined,
  DownOutlined
} from '@ant-design/icons';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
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

            <Col xs={24} sm={12} md={16}>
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

        {/* Loan Details */}
        <Card 
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="mb-3">
            <Text className="text-purple-700 font-semibold text-sm">Loan Details</Text>
          </div>
          
          <Row gutter={[16, 12]}>
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Loan Type
                </Text>
                <Select
                  value={formData.loanType}
                  onChange={(value) => updateField('loanType', value)}
                  placeholder="Select loan type"
                  className="w-full"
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
                <Text className="text-purple-700 font-semibold text-xs flex items-center gap-2">
                  <DollarOutlined className="text-purple-700" />
                  Loan Amount
                </Text>
                <Input
                  value={formData.loanAmount}
                  onChange={(e) => updateField('loanAmount', e.target.value)}
                  placeholder="Enter loan amount"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Interest Rate (%)
                </Text>
                <Input
                  value={formData.interestRate}
                  onChange={(e) => updateField('interestRate', e.target.value)}
                  placeholder="Enter interest rate"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Loan Period (Months)
                </Text>
                <Input
                  value={formData.loanPeriod}
                  onChange={(e) => updateField('loanPeriod', e.target.value)}
                  placeholder="Enter loan period"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs flex items-center gap-2">
                  <CalendarOutlined className="text-purple-700" />
                  Disbursement Date
                </Text>
                <DatePicker
                  value={formData.disbursementDate ? new Date(formData.disbursementDate) as any : null}
                  onChange={(date) => updateField('disbursementDate', date ? date.format('DD-MMM-YYYY') : '')}
                  placeholder="Select disbursement date"
                  className="w-full"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
                  Installment Amount
                </Text>
                <Input
                  value={formData.installmentAmount}
                  onChange={(e) => updateField('installmentAmount', e.target.value)}
                  placeholder="Enter installment amount"
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </Col>

            <Col xs={24}>
              <div className="space-y-2">
                <Text className="text-purple-700 font-semibold text-xs">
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
          className="mb-3 border border-slate-200 shadow-sm"
          style={{ 
            borderRadius: '6px',
            background: '#f8fafc'
          }}
          styles={{ body: { padding: '12px' } }}
        >
          <div className="mb-3 flex items-center justify-between">
            <Text className="text-purple-700 font-semibold text-sm flex items-center gap-2">
              <TeamOutlined className="text-purple-700" />
              Guarantors
            </Text>
            <Button
              onClick={addGuarantor}
              icon={<PlusOutlined />}
              className="font-medium shadow-sm"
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
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <Table
              columns={guarantorColumns}
              dataSource={formData.guarantors}
              pagination={false}
              className="guarantor-table"
              size="small"
              scroll={{ x: 'max-content' }}
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <TeamOutlined className="text-3xl text-gray-300" />
                      <p className="text-gray-500 text-sm">No guarantors added</p>
                      <p className="text-gray-400 text-xs">Add guarantor information using the button above</p>
                    </div>
                  </div>
                ),
              }}
            />
          </div>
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
                Save Loan Entry
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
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
            <div className="text-gray-500 text-xs">
              Loan Entry Management System
            </div>
          </div>
        </div>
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
