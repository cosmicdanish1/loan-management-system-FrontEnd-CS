import React, { useState } from 'react';
import { Card, Typography, Row, Col, Input, Table, DatePicker } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface LedgerEntry {
  key: string;
  date: string;
  particulars: string;
  voucherNo: string;
  debit: string;
  credit: string;
  balance: string;
}

const MemberDetailLedger: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // Sample data - replace with actual data
  const [tableData] = useState<LedgerEntry[]>([]);

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      className: 'text-center font-semibold',
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      className: 'font-semibold',
    },
    {
      title: 'Voucher No.',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 120,
      className: 'text-center font-semibold',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      className: 'text-right font-semibold',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      className: 'text-right font-semibold',
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      className: 'text-right font-semibold',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <UserOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Member Detail Ledger
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              <Row gutter={[24, 16]} align="middle">
                {/* Member Number Section */}
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Member Number
                    </Text>
                    <Text className="block text-xs text-blue-600">
                      (For List Press PgUp Key)
                    </Text>
                    <Input
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter member number"
                    />
                  </div>
                </Col>

                {/* Date Range Section */}
                <Col xs={24} sm={12} md={10}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Date Range
                    </Text>
                    <div className="h-4"></div> {/* Spacer for alignment */}
                    <RangePicker
                      value={dateRange}
                      onChange={setDateRange}
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                      size="large"
                      format="DD/MM/YYYY"
                      placeholder={['From Date', 'To Date']}
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Member Info Section */}
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <Row gutter={[16, 8]}>
              <Col xs={24} sm={8}>
                <Text className="text-sm text-gray-600">Member Name: </Text>
                <Text className="font-semibold text-gray-800">
                  {memberNo ? '[Member Name]' : 'Not Selected'}
                </Text>
              </Col>
              <Col xs={24} sm={8}>
                <Text className="text-sm text-gray-600">Opening Balance: </Text>
                <Text className="font-semibold text-gray-800">₹ 0.00</Text>
              </Col>
              <Col xs={24} sm={8}>
                <Text className="text-sm text-gray-600">Closing Balance: </Text>
                <Text className="font-semibold text-gray-800">₹ 0.00</Text>
              </Col>
            </Row>
          </div>

          {/* Data Table */}
          <div className="p-6 bg-white">
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={false}
                className="[&_.ant-table-thead>tr>th]:bg-gradient-to-r [&_.ant-table-thead>tr>th]:from-blue-500 [&_.ant-table-thead>tr>th]:to-purple-500 [&_.ant-table-thead>tr>th]:text-white [&_.ant-table-thead>tr>th]:font-bold [&_.ant-table-thead>tr>th]:text-center [&_.ant-table-thead>tr>th]:border [&_.ant-table-thead>tr>th]:border-purple-500 [&_.ant-table-tbody>tr>td]:p-3 [&_.ant-table-tbody>tr>td]:border [&_.ant-table-tbody>tr>td]:border-gray-200 [&_.ant-table-tbody>tr:hover>td]:bg-blue-50 [&_.ant-table-tbody>tr:nth-child(even)>td]:bg-gray-50 [&_.ant-table-tbody>tr:nth-child(even):hover>td]:bg-blue-100"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-16 text-center">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto">
                          <UserOutlined className="text-2xl text-blue-600" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-semibold text-gray-700">
                            No Ledger Entries Found
                          </h3>
                          <p className="text-gray-500 max-w-md mx-auto">
                            Enter member number and date range above to view ledger details.
                          </p>
                        </div>
                        <div className="pt-2">
                          <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            <span>Ready to display ledger entries</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }}
                rowClassName="hover:bg-blue-50 transition-colors duration-200"
              />
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {memberNo || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Period: <span className="font-semibold text-gray-800">
                    {dateRange && dateRange[0] && dateRange[1] ? `${dateRange[0].format('DD/MM/YYYY')} - ${dateRange[1].format('DD/MM/YYYY')}` : 'Not Set'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Member Detail Ledger Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MemberDetailLedger;