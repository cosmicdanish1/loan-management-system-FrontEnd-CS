import React from 'react';
import { Card, Select, Input, Button, Table, Radio, Row, Col, Typography, Space } from 'antd';
import { SearchOutlined, DownOutlined, FileTextOutlined } from '@ant-design/icons';
import usePassingLedger from '../hooks/usePassingLedger';
import { PassingLedgerData } from '../interfaces';

const { Title, Text } = Typography;
const { Option } = Select;

// Main Component
const UpdationLedgerPosting: React.FC = () => {
  const { state, actions, options } = usePassingLedger();

  const handleInputChange = (field: keyof PassingLedgerData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      actions.updateField(field, e.target.value);
    };

  // Table columns configuration following PassTransactions design
  const columns = [
    {
      title: 'HEAD NAME',
      dataIndex: 'headName',
      key: 'headName',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'BALANCE',
      dataIndex: 'balance',
      key: 'balance',
      width: '20%',
      align: 'right' as const,
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'DEMAND SEND',
      dataIndex: 'demandSend',
      key: 'demandSend',
      width: '20%',
      align: 'right' as const,
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'DEMAND RECEIVED',
      dataIndex: 'demandReceived',
      key: 'demandReceived',
      width: '20%',
      align: 'right' as const,
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'SHORT RECOVERY',
      dataIndex: 'shortRecovery',
      key: 'shortRecovery',
      width: '20%',
      align: 'right' as const,
      className: 'bg-purple-50 font-medium text-purple-800',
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
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Passing (Ledger Posting)
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Top Row - Month, Year */}
            <Row gutter={[16, 16]} className="mb-6" align="middle">
              {/* Month */}
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Month
                  </Text>
                  <Select
                    value={state.formData.month}
                    onChange={(value) => actions.updateField('month', value)}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{
                      minWidth: '80px',
                    }}
                  >
                    {options.months.map((month) => (
                      <Option key={month} value={month}>
                        <span className="font-bold text-white bg-blue-600 px-2 py-1 rounded text-xs">
                          {month}
                        </span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Year */}
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Year
                  </Text>
                  <Select
                    value={state.formData.year}
                    onChange={(value) => actions.updateField('year', value)}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{
                      minWidth: '80px',
                    }}
                  >
                    {options.years.map((year) => (
                      <Option key={year} value={year}>
                        <span className="font-medium text-slate-700">{year}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Branch Row */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} md={8}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Branch
                  </Text>
                  <Select
                    value={state.formData.branch}
                    onChange={(value) => actions.updateField('branch', value)}
                    placeholder="Select Branch..."
                    className="flex-1 min-w-0"
                    size="middle"
                    suffixIcon={<DownOutlined className="text-slate-400" />}
                  >
                    {options.branches.map((branch) => (
                      <Option key={branch} value={branch}>
                        <span className="font-medium text-slate-700">{branch}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* From Member and To Member */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} md={6}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    From Member
                  </Text>
                  <Input
                    value={state.formData.fromMember}
                    onChange={handleInputChange('fromMember')}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{ borderRadius: '6px' }}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    To Member
                  </Text>
                  <Input
                    value={state.formData.toMember}
                    onChange={handleInputChange('toMember')}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{ borderRadius: '6px' }}
                  />
                </div>
              </Col>
            </Row>

            {/* Mode of Receipt and Total Office Amount */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} lg={16}>
                <Card
                  className="border border-slate-200 shadow-sm"
                  style={{
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '16px' } }}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <Text className="text-slate-700 font-medium">Mode of Receipt</Text>
                    <Radio.Group
                      value={state.formData.modeOfReceipt}
                      onChange={(e) => actions.setModeOfReceipt(e.target.value)}
                      className="flex flex-wrap gap-4"
                    >
                      <Radio value="CASH" className="text-slate-700 font-medium">CASH</Radio>
                      <Radio value="BANK" className="text-slate-700 font-medium">BANK</Radio>
                      <Radio value="OTHER" className="text-slate-700 font-medium">OTHER</Radio>
                    </Radio.Group>
                  </div>
                </Card>
              </Col>
              <Col xs={24} lg={8}>
                <div className="flex items-center gap-2">
                  <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                    Total Office Amount
                  </Text>
                  <Input
                    value={state.formData.totalOfficeAmount}
                    onChange={handleInputChange('totalOfficeAmount')}
                    className="flex-1 min-w-0"
                    size="middle"
                    style={{ borderRadius: '6px' }}
                  />
                </div>
              </Col>
            </Row>

            {/* Other Section with Head */}
            <Card
              className="mb-6 border border-slate-200 shadow-sm"
              style={{
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '16px' } }}
            >
              <div className="mb-4">
                <Text className="text-slate-700 font-medium">Other</Text>
              </div>
              <Row gutter={[16, 8]} align="middle">
                <Col xs={24} sm={4} md={2}>
                  <Text className="text-pink-600 font-semibold text-sm">Head</Text>
                </Col>
                <Col xs={20} sm={16} md={20}>
                  <Select
                    value={state.formData.head}
                    onChange={(value) => actions.updateField('head', value)}
                    placeholder="Select Head..."
                    className="w-full"
                    size="middle"
                    suffixIcon={<DownOutlined className="text-slate-400" />}
                  >
                    {options.heads.map((head) => (
                      <Option key={head} value={head}>
                        <span className="font-medium text-slate-700">{head}</span>
                      </Option>
                    ))}
                  </Select>
                </Col>
                <Col xs={4} sm={4} md={2} className="text-right">
                  <span className="text-blue-500 text-xl font-bold">*</span>
                </Col>
              </Row>
            </Card>

            {/* Find Member Button */}
            <div className="flex items-center mb-6">
              <Button
                onClick={actions.findMember}
                icon={<SearchOutlined />}
                size="middle"
                className="flex items-center gap-2 font-medium shadow-sm hover:shadow-md"
                style={{
                  borderRadius: '8px',
                  borderColor: '#cbd5e1',
                  color: '#475569'
                }}
              >
                Find Member
              </Button>
            </div>

            {/* Records Table - Following PassTransactions design */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={state.records}
                pagination={false}
                className="ledger-table"
                size="large"
                scroll={{ x: 'max-content' }}
                rowSelection={{
                  selectedRowKeys: Array.from(state.selectedRecords),
                  onSelect: (record) => actions.selectRecord(record.id),
                  onSelectAll: (_, __, changeRows) => {
                    changeRows.forEach(row => actions.selectRecord(row.id));
                  },
                }}
                onRow={(record) => ({
                  onClick: () => actions.selectRecord(record.id),
                })}
                locale={{
                  emptyText: (
                    <div className="py-32 text-center">
                      <div className="space-y-4">
                        <SearchOutlined className="text-4xl text-gray-300" />
                        <p className="text-gray-500 text-lg">No ledger records available</p>
                        <p className="text-gray-400 text-sm">Ledger posting records will appear here</p>
                      </div>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Action Buttons */}
            <Row justify="center" className="mt-6">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={actions.resetForm}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    onClick={actions.processPosting}
                    size="large"
                    disabled={!state.formData.head}
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '160px'
                    }}
                  >
                    Process Posting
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
                  Records: <span className="font-semibold text-gray-800">
                    {state.records.length}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Ledger Posting Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .ledger-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
            text-align: center !important;
          }
          
          .ledger-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .ledger-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 12px 16px !important;
            text-align: center !important;
          }

          .ledger-table .ant-table-tbody > tr.ant-table-row-selected > td {
            background: #ddd6fe !important;
          }
        `
      }} />
    </div>
  );
};

export default UpdationLedgerPosting;