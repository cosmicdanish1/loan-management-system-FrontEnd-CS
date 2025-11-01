import React from 'react';
import { Card, Input, Select, DatePicker, Button, Row, Col, Typography, Space, Table } from 'antd';
import {
  EditOutlined,
  CalendarOutlined,
  DollarOutlined,
  TeamOutlined,
  SaveOutlined,
  ClearOutlined,
  PlusOutlined,
  DownOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { useModifyFD } from '../hooks/useModifyFD';

const { Title, Text } = Typography;
const { Option } = Select;

const ModifyFdAccount: React.FC = () => {
  const {
    data,
    updateSelectFD,
    updatePrefix,
    updateFirstName,
    updateMiddleName,
    updateLastName,
    updateCertificateNo,
    updateDepositDate,
    updateRate,
    updateDepositPeriod,
    updateMaturityDate,
    updateFdAmount,
    updateMaturityAmount,
    updateIntAmount,
    updateInterestBalance,
    updateLastIntPaymentDate,
    updateInterestPaid,
    updateStatus,
    addNominee,
    removeNominee,
    updateNominee
  } = useModifyFD();

  // Nominee table columns
  const nomineeColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
          size="small"
        />
      ),
    },
    {
      title: 'Relation',
      dataIndex: 'relation',
      key: 'relation',
      width: '25%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
          size="small"
        />
      ),
    },
    {
      title: 'Age',
      dataIndex: 'age',
      key: 'age',
      width: '20%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
          size="small"
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: '25%',
      render: (_, record: any) => (
        <Button
          size="small"
          danger
          onClick={() => removeNominee(record.id)}
        >
          Remove
        </Button>
      ),
    },
  ];

  const handleSave = () => {
    console.log('Saving FD account:', data);
    // Add save logic here
  };

  const handleReset = () => {
    console.log('Resetting form');
    // Add reset logic here
  };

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
              <EditOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                MODIFY FD ACCOUNT
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Search Section */}
            <Card
              className="mb-6 border border-slate-200 shadow-sm"
              style={{
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Select FD Account</Text>
              </div>

              <Row gutter={[24, 16]}>
                <Col xs={24} md={12}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <SearchOutlined className="text-pink-600" />
                      FD Account Number
                    </Text>
                    <Select
                      value={data.selectFD}
                      onChange={updateSelectFD}
                      placeholder="Select FD account to modify"
                      className="w-full"
                      size="large"
                      showSearch
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                    >
                      <Option value="FD001">FD001 - John Doe</Option>
                      <Option value="FD002">FD002 - Jane Smith</Option>
                      <Option value="FD003">FD003 - Bob Johnson</Option>
                    </Select>
                  </div>
                </Col>
              </Row>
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
                <Col xs={24} sm={8} md={6}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Prefix</Text>
                    <Select
                      value={data.prefix}
                      onChange={updatePrefix}
                      placeholder="Select prefix"
                      className="w-full"
                      size="middle"
                    >
                      <Option value="Mr.">Mr.</Option>
                      <Option value="Mrs.">Mrs.</Option>
                      <Option value="Ms.">Ms.</Option>
                      <Option value="Dr.">Dr.</Option>
                    </Select>
                  </div>
                </Col>

                <Col xs={24} sm={8} md={6}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">First Name</Text>
                    <Input
                      value={data.firstName}
                      onChange={(e) => updateFirstName(e.target.value)}
                      placeholder="Enter first name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={8} md={6}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Middle Name</Text>
                    <Input
                      value={data.middleName}
                      onChange={(e) => updateMiddleName(e.target.value)}
                      placeholder="Enter middle name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={8} md={6}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Last Name</Text>
                    <Input
                      value={data.lastName}
                      onChange={(e) => updateLastName(e.target.value)}
                      placeholder="Enter last name"
                      size="middle"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* FD Details Section */}
            <Card
              className="mb-6 border border-slate-200 shadow-sm"
              style={{
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">FD Details</Text>
              </div>

              <Row gutter={[24, 16]}>
                <Col xs={24} lg={12}>
                  <div className="space-y-4">
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Certificate No.</Text>
                          <Input
                            value={data.certificateNo}
                            onChange={(e) => updateCertificateNo(e.target.value)}
                            placeholder="Enter certificate number"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                            <CalendarOutlined className="text-pink-600" />
                            Deposit Date
                          </Text>
                          <DatePicker
                            value={data.depositDate ? new Date(data.depositDate) as any : null}
                            onChange={(date) => updateDepositDate(date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="Select deposit date"
                            className="w-full"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Rate (%)</Text>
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
                          <Text className="text-pink-600 font-semibold text-sm">Maturity Date</Text>
                          <DatePicker
                            value={data.maturityDate ? new Date(data.maturityDate) as any : null}
                            onChange={(date) => updateMaturityDate(date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="Select maturity date"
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

                {/* Right Column */}
                <Col xs={24} lg={12}>
                  <div className="space-y-4">
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                            <DollarOutlined className="text-pink-600" />
                            FD Amount
                          </Text>
                          <Input
                            value={data.fdAmount}
                            onChange={(e) => updateFdAmount(e.target.value)}
                            placeholder="Enter FD amount"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Interest Balance</Text>
                          <Input
                            value={data.interestBalance}
                            onChange={(e) => updateInterestBalance(e.target.value)}
                            placeholder="Enter interest balance"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Interest Amount</Text>
                          <Input
                            value={data.intAmount}
                            onChange={(e) => updateIntAmount(e.target.value)}
                            placeholder="Enter interest amount"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Interest Paid</Text>
                          <Input
                            value={data.interestPaid}
                            onChange={(e) => updateInterestPaid(e.target.value)}
                            placeholder="Enter interest paid"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Last Interest Payment Date</Text>
                          <DatePicker
                            value={data.lastIntPaymentDate ? new Date(data.lastIntPaymentDate) as any : null}
                            onChange={(date) => updateLastIntPaymentDate(date ? date.format('DD-MMM-YYYY') : '')}
                            placeholder="Select date"
                            className="w-full"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          />
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div className="space-y-2">
                          <Text className="text-pink-600 font-semibold text-sm">Status</Text>
                          <Select
                            value={data.status}
                            onChange={updateStatus}
                            placeholder="Select status"
                            className="w-full"
                            size="middle"
                            style={{ borderRadius: '6px' }}
                          >
                            <Option value="Active">Active</Option>
                            <Option value="Matured">Matured</Option>
                            <Option value="Closed">Closed</Option>
                          </Select>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Nominees Section */}
            <Card
              className="mb-8 border border-slate-200 shadow-sm"
              style={{
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4 flex items-center justify-between">
                <Text className="text-pink-600 font-semibold text-lg flex items-center gap-2">
                  <TeamOutlined className="text-pink-600" />
                  Nominees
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

              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={nomineeColumns}
                  dataSource={data.nominees}
                  pagination={false}
                  size="middle"
                  scroll={{ x: 'max-content' }}
                  locale={{
                    emptyText: (
                      <div className="py-16 text-center">
                        <div className="space-y-4">
                          <TeamOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">No nominees added</p>
                          <p className="text-gray-400 text-sm">Add nominee information using the button above</p>
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={handleReset}
                    icon={<ClearOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Reset Form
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
                    Save Changes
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
                  Selected FD: <span className="font-semibold text-gray-800">
                    {data.selectFD || 'None Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Status: <span className="font-semibold text-gray-800">
                    {data.status || 'Not Set'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                FD Account Modification System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ModifyFdAccount;