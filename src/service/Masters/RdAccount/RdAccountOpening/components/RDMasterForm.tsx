import React from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space, Table, Checkbox, Divider } from 'antd';
import { 
  BankOutlined, 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  TeamOutlined,
  SaveOutlined,
  ClearOutlined,
  PlusOutlined,
  DownOutlined,
  SearchOutlined
} from '@ant-design/icons';
import type { RDMasterHookReturn } from '../interfaces/interface';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface RDMasterFormProps extends RDMasterHookReturn {}

const RDMasterForm: React.FC<RDMasterFormProps> = ({
  data,
  updateMemberNo,
  updateAccountNo,
  updatePrefix,
  updateFirstName,
  updateMiddleName,
  updateLastName,
  updateRdHeadName,
  updateDepositDate,
  updateOpeningBalance,
  updateDepositUnit,
  updateDepositPeriod,
  updateRate,
  updateAmount,
  updateMaturityDate,
  updateMaturityAmount,
  updateRecoveryThroughDemand,
  updateSpecialInstructions,
  addNominee,
  removeNominee,
  updateNominee,
  save,
  reset
}) => {
  // Nominee table columns
  const nomineeColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      width: '35%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Age',
      dataIndex: 'age',
      key: 'age',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Relation',
      dataIndex: 'relation',
      key: 'relation',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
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
              <BankOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                RD MASTER
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Member Information Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              {/* Member No and Account No Row */}
              <Row gutter={[24, 16]} className="mb-6">
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member No.
                    </Text>
                    <div className="flex gap-2">
                      <Input
                        value={data.memberNo}
                        onChange={(e) => updateMemberNo(e.target.value)}
                        placeholder="Enter member number"
                        size="middle"
                        style={{ borderRadius: '6px', flex: 1 }}
                      />
                      <Button 
                        icon={<SearchOutlined />}
                        size="middle"
                        style={{ 
                          borderRadius: '6px',
                          borderColor: '#cbd5e1',
                          color: '#475569'
                        }}
                      />
                    </div>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <BankOutlined className="text-pink-600" />
                      Account No.
                    </Text>
                    <Select
                      value={data.accountNo}
                      onChange={(value) => updateAccountNo(value)}
                      placeholder="Select account number"
                      className="w-full"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                    >
                      <Option value="RD001">RD001</Option>
                      <Option value="RD002">RD002</Option>
                      <Option value="RD003">RD003</Option>
                    </Select>
                  </div>
                </Col>
              </Row>

              {/* Name Fields Row */}
              <Row gutter={[16, 16]} className="mb-4">
                <Col xs={12} sm={6} md={3}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Prefix</Text>
                    <Select
                      value={data.prefix}
                      onChange={(value) => updatePrefix(value)}
                      placeholder="Select"
                      className="w-full"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                    >
                      <Option value="Mr.">Mr.</Option>
                      <Option value="Mrs.">Mrs.</Option>
                      <Option value="Ms.">Ms.</Option>
                      <Option value="Dr.">Dr.</Option>
                    </Select>
                  </div>
                </Col>

                <Col xs={12} sm={6} md={7}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">First</Text>
                    <Input
                      value={data.firstName}
                      onChange={(e) => updateFirstName(e.target.value)}
                      placeholder="First name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={12} sm={6} md={7}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Middle</Text>
                    <Input
                      value={data.middleName}
                      onChange={(e) => updateMiddleName(e.target.value)}
                      placeholder="Middle name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={12} sm={6} md={7}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Last</Text>
                    <Input
                      value={data.lastName}
                      onChange={(e) => updateLastName(e.target.value)}
                      placeholder="Last name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* RD Details Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">RD Details</Text>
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
                            value={data.depositDate ? new Date(data.depositDate) as any : null}
                            onChange={(date) => updateDepositDate(date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="01-Apr-2015"
                            className="w-full"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Opening Balance</Text>
                          <Input
                            value={data.openingBalance}
                            onChange={(e) => updateOpeningBalance(e.target.value)}
                            placeholder="Enter opening balance"
                            size="middle"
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
                            value={data.depositUnit}
                            onChange={(value) => updateDepositUnit(value)}
                            className="w-full"
                            size="middle"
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
                          <Text className="text-pink-600 font-semibold text-sm">Deposit Period</Text>
                          <Input
                            value={data.depositPeriod}
                            onChange={(e) => updateDepositPeriod(e.target.value)}
                            placeholder="Enter deposit period"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Rate</Text>
                          <Input
                            value={data.rate}
                            onChange={(e) => updateRate(e.target.value)}
                            placeholder="Enter rate"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                            <DollarOutlined className="text-pink-600" />
                            Amount
                          </Text>
                          <Input
                            value={data.amount}
                            onChange={(e) => updateAmount(e.target.value)}
                            placeholder="Enter amount"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Maturity Date</Text>
                          <DatePicker
                            value={data.maturityDate ? new Date(data.maturityDate) as any : null}
                            onChange={(date) => updateMaturityDate(date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="22-Apr-2002"
                            className="w-full"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Maturity Amount</Text>
                          <Input
                            value={data.maturityAmount}
                            onChange={(e) => updateMaturityAmount(e.target.value)}
                            placeholder="Enter maturity amount"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Nominee Details Section */}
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
                  Nominee Details
                </Text>
                <Button
                  onClick={addNominee}
                  icon={<PlusOutlined />}
                  size="middle"
                  className="font-medium shadow-sm hover:shadow-md"
                  style={{ 
                    borderRadius: '6px',
                    borderColor: '#10b981',
                    color: '#059669'
                  }}
                >
                  Add Nominee
                </Button>
              </div>

              {/* Nominee Table */}
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={nomineeColumns}
                  dataSource={data.nominees}
                  pagination={false}
                  className="nominee-table"
                  size="middle"
                  scroll={{ x: 'max-content', y: 200 }}
                  locale={{
                    emptyText: (
                      <div className="py-16 text-center">
                        <div className="space-y-4">
                          <TeamOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">No nominee details available</p>
                          <p className="text-gray-400 text-sm">Add nominee information using the button above</p>
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            </Card>

            {/* Recovery and Special Instructions */}
            <Row gutter={[24, 16]} className="mb-8">
              <Col xs={24} lg={12}>
                <Card 
                  className="border border-slate-200 shadow-sm h-full"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <div className="space-y-4">
                    <Text className="text-pink-600 font-semibold text-lg">Recovery Options</Text>
                    <Checkbox
                      checked={data.recoveryThroughDemand}
                      onChange={(e) => updateRecoveryThroughDemand(e.target.checked)}
                      className="text-slate-700 font-medium"
                    >
                      Recovery Through Demand
                    </Checkbox>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card 
                  className="border border-slate-200 shadow-sm h-full"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <div className="space-y-4">
                    <Text className="text-pink-600 font-semibold text-lg">Special Instructions</Text>
                    <TextArea
                      value={data.specialInstructions}
                      onChange={(e) => updateSpecialInstructions(e.target.value)}
                      placeholder="Enter special instructions..."
                      rows={4}
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={reset}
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
                    onClick={save}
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
                    Save RD Account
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
                    {data.memberNo || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Account: <span className="font-semibold text-gray-800">
                    {data.accountNo || 'Not Selected'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                RD Account Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .nominee-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
            text-align: center !important;
          }
          
          .nominee-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .nominee-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 8px 12px !important;
            text-align: center !important;
          }
        `
      }} />
    </div>
  );
};

export default RDMasterForm;
