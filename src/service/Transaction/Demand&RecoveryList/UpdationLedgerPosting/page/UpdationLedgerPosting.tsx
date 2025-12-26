import React from 'react';
import { Card, Select, Input, Button, Table, Radio, Row, Col, Typography, Space } from 'antd';
import { SearchOutlined, DownOutlined } from '@ant-design/icons';
import usePassingLedger from '../hooks/usePassingLedger';
import { PassingLedgerData } from '../interfaces';

const { Text } = Typography;
const { Option } = Select;

// Main Component
const UpdationLedgerPosting: React.FC = () => {
  const { state, actions, options } = usePassingLedger();

  const handleInputChange = (field: keyof PassingLedgerData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      actions.updateField(field, e.target.value);
    };

  // Table columns configuration
  const columns = [
    {
      title: 'HEAD NAME',
      dataIndex: 'headName',
      key: 'headName',
      width: '20%',
    },
    {
      title: 'BALANCE',
      dataIndex: 'balance',
      key: 'balance',
      width: '20%',
      align: 'right' as const,
    },
    {
      title: 'DEMAND SEND',
      dataIndex: 'demandSend',
      key: 'demandSend',
      width: '20%',
      align: 'right' as const,
    },
    {
      title: 'DEMAND RECEIVED',
      dataIndex: 'demandReceived',
      key: 'demandReceived',
      width: '20%',
      align: 'right' as const,
    },
    {
      title: 'SHORT RECOVERY',
      dataIndex: 'shortRecovery',
      key: 'shortRecovery',
      width: '20%',
      align: 'right' as const,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Top Row - Month, Year, Branch */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Month */}
            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  Month
                </Text>
                <Select
                  value={state.formData.month}
                  onChange={(value) => actions.updateField('month', value)}
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {options.months.map((month) => (
                    <Option key={month} value={month}>
                      {month}
                    </Option>
                  ))}
                </Select>
              </div>
            </Col>

            {/* Year */}
            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  Year
                </Text>
                <Select
                  value={state.formData.year}
                  onChange={(value) => actions.updateField('year', value)}
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {options.years.map((year) => (
                    <Option key={year} value={year}>{year}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            {/* Branch */}
            <Col xs={24} sm={12} md={8}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  Branch
                </Text>
                <Select
                  value={state.formData.branch}
                  onChange={(value) => actions.updateField('branch', value)}
                  placeholder="Select Branch..."
                  className="flex-1"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  {options.branches.map((branch) => (
                    <Option key={branch} value={branch}>{branch}</Option>
                  ))}
                </Select>
              </div>
            </Col>
          </Row>
        </Card>

        {/* From/To Member */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]}>
            <Col xs={24} sm={12} md={6}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  From Member
                </Text>
                <Input
                  value={state.formData.fromMember}
                  onChange={handleInputChange('fromMember')}
                  className="flex-1"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  To Member
                </Text>
                <Input
                  value={state.formData.toMember}
                  onChange={handleInputChange('toMember')}
                  className="flex-1"
                />
              </div>
            </Col>
          </Row>
        </Card>

        {/* Mode of Receipt and Total Office Amount */}
        <Row gutter={[12, 12]} className="mb-3">
          <Col xs={24} lg={16}>
            <Card className="shadow h-full" styles={{ body: { padding: '16px' } }}>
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
            <Card className="shadow-sm h-full" styles={{ body: { padding: '16px' } }}>
              <div className="flex items-center gap-2">
                <Text className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  Total Office Amount
                </Text>
                <Input
                  value={state.formData.totalOfficeAmount}
                  onChange={handleInputChange('totalOfficeAmount')}
                  className="flex-1"
                />
              </div>
            </Card>
          </Col>
        </Row>

        {/* Other Section with Head */}
        <Card className="mb-3 shadow" styles={{ body: { padding: '16px' } }}>
          <div className="mb-3">
            <Text className="text-slate-700 font-semibold text-sm">Other</Text>
          </div>
          <Row gutter={[12, 8]} align="middle">
            <Col xs={24} sm={4} md={2}>
              <Text className="text-slate-700 font-medium text-sm">Head</Text>
            </Col>
            <Col xs={20} sm={16} md={20}>
              <Select
                value={state.formData.head}
                onChange={(value) => actions.updateField('head', value)}
                placeholder="Select Head..."
                className="w-full"
                suffixIcon={<DownOutlined className="text-slate-400" />}
              >
                {options.heads.map((head) => (
                  <Option key={head} value={head}>{head}</Option>
                ))}
              </Select>
            </Col>
            <Col xs={4} sm={4} md={2} className="text-right">
              <span className="text-blue-500 text-lg font-bold">*</span>
            </Col>
          </Row>
        </Card>

        {/* Find Member Button */}
        <div className="flex items-center mb-3">
          <Button
            onClick={actions.findMember}
            icon={<SearchOutlined />}
            className="font-medium shadow-sm"
          >
            Find Member
          </Button>
        </div>

        {/* Records Table */}
        <Card className="mb-3 shadow">
          <Table
            columns={columns}
            dataSource={state.records}
            pagination={false}
            size="small"
            bordered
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
                <div className="py-16 text-center">
                  <div className="space-y-2">
                    <SearchOutlined className="text-2xl text-gray-300" />
                    <p className="text-gray-500 text-sm">No ledger records available</p>
                    <p className="text-gray-400 text-xs">Ledger posting records will appear here</p>
                  </div>
                </div>
              ),
            }}
          />
        </Card>

        {/* Action Buttons */}
        <Row justify="center" className="mt-2">
          <Col>
            <Space size="middle" wrap>
              <Button
                onClick={actions.resetForm}
                className="px-4 font-medium shadow-sm"
              >
                Reset
              </Button>
              <Button
                type="primary"
                onClick={actions.processPosting}
                disabled={!state.formData.head}
                className="px-4 font-medium shadow"
              >
                Process Posting
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default UpdationLedgerPosting;
