import React, { useState } from 'react';
import { Select, Card, Typography, Row, Col, Input, Table } from 'antd';
import { BankOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface LoanDetailItem {
  key: string;
  mbno: string;
  name: string;
  loanCaseNo: string;
  sanctionDate: string;
  sanctionAmount: string;
  surety1: string;
  surety2: string;
}

const MemberLoanDetail: React.FC = () => {
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('LONG TERM LOAN');

  // Sample data - replace with actual data
  const loanTypes = ['LONG TERM LOAN', 'SHORT TERM LOAN', 'EMERGENCY LOAN', 'PERSONAL LOAN'];
  const [tableData] = useState<LoanDetailItem[]>([]);

  const columns: ColumnsType<LoanDetailItem> = [
    {
      title: 'MBNO',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 80,
      className: 'text-center font-semibold',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      className: 'font-semibold',
    },
    {
      title: 'LoanCase No.',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 120,
      className: 'text-center font-semibold',
    },
    {
      title: 'Sanc. Date',
      dataIndex: 'sanctionDate',
      key: 'sanctionDate',
      width: 100,
      className: 'text-center font-semibold',
    },
    {
      title: 'Sanc. Amount',
      dataIndex: 'sanctionAmount',
      key: 'sanctionAmount',
      width: 120,
      className: 'text-right font-semibold',
    },
    {
      title: 'Surety 1',
      dataIndex: 'surety1',
      key: 'surety1',
      width: 120,
      className: 'font-semibold',
    },
    {
      title: 'Surety 2',
      dataIndex: 'surety2',
      key: 'surety2',
      width: 120,
      className: 'font-semibold',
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
          <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <BankOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Member's Loan Detail
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Top Row - Member From/To and Legend */}
              <Row gutter={[24, 16]} align="middle">
                {/* Member From/To Section */}
                <Col xs={24} lg={14}>
                  <div className="space-y-4">
                    {/* Member From/To Row */}
                    <Row gutter={[16, 16]} align="middle">
                      <Col xs={24} sm={12} md={8}>
                        <div className="space-y-2">
                          <Text className="text-sm font-semibold text-purple-700">
                            Member From
                          </Text>
                          <Text className="block text-xs text-blue-600">
                            (For List Press PgUp Key)
                          </Text>
                          <Input
                            value={memberFrom}
                            onChange={(e) => setMemberFrom(e.target.value)}
                            className="border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                            size="large"
                            placeholder="Enter member from"
                          />
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                        <div className="space-y-2">
                          <Text className="text-sm font-semibold text-purple-700">
                            To
                          </Text>
                          <div className="h-4"></div> {/* Spacer for alignment */}
                          <Input
                            value={memberTo}
                            onChange={(e) => setMemberTo(e.target.value)}
                            className="border-2 border-gray-200 rounded-xl hover:border-orange-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-300"
                            size="large"
                            placeholder="Enter member to"
                          />
                        </div>
                      </Col>
                    </Row>

                    {/* Select Loan Type Row */}
                    <Row gutter={[16, 16]} align="middle">
                      <Col xs={24} sm={12} md={8}>
                        <div className="space-y-2">
                          <Text className="text-sm font-semibold text-purple-700">
                            Select Loan Type
                          </Text>
                          <Select
                            value={selectedLoanType}
                            onChange={setSelectedLoanType}
                            className="w-full"
                            size="large"
                            popupClassName="z-[9999]"
                          >
                            {loanTypes.map(type => (
                              <Option key={type} value={type}>
                                {type}
                              </Option>
                            ))}
                          </Select>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Col>

                {/* Legend Section */}
                <Col xs={24} lg={10}>
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-4 bg-orange-400 rounded border border-orange-500"></div>
                        <Text className="text-sm font-semibold text-purple-700">
                          Loan Sanc. But Not Paid
                        </Text>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-4 bg-blue-200 rounded border border-blue-300"></div>
                        <Text className="text-sm font-semibold text-purple-700">
                          Loan Not Sanc. & Not Paid
                        </Text>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Data Table */}
          <div className="p-6 bg-white">
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={false}
                className="[&_.ant-table-thead>tr>th]:bg-gradient-to-r [&_.ant-table-thead>tr>th]:from-purple-500 [&_.ant-table-thead>tr>th]:to-pink-500 [&_.ant-table-thead>tr>th]:text-white [&_.ant-table-thead>tr>th]:font-bold [&_.ant-table-thead>tr>th]:text-center [&_.ant-table-thead>tr>th]:border [&_.ant-table-thead>tr>th]:border-pink-500 [&_.ant-table-tbody>tr>td]:p-3 [&_.ant-table-tbody>tr>td]:border [&_.ant-table-tbody>tr>td]:border-gray-200 [&_.ant-table-tbody>tr:hover>td]:bg-orange-50 [&_.ant-table-tbody>tr:nth-child(even)>td]:bg-gray-50 [&_.ant-table-tbody>tr:nth-child(even):hover>td]:bg-orange-100"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-16 text-center">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-orange-100 to-pink-100 rounded-full flex items-center justify-center mx-auto">
                          <BankOutlined className="text-2xl text-orange-600" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-semibold text-gray-700">
                            No Loan Details Found
                          </h3>
                          <p className="text-gray-500 max-w-md mx-auto">
                            Enter member range and select loan type above to view loan details.
                          </p>
                        </div>
                        <div className="pt-2">
                          <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-orange-50 px-4 py-2 rounded-lg">
                            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                            <span>Ready to display loan details</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }}
                rowClassName="hover:bg-orange-50 transition-colors duration-200"
              />
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  From: <span className="font-semibold text-gray-800">
                    {memberFrom || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  To: <span className="font-semibold text-gray-800">
                    {memberTo || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Loan Type: <span className="font-semibold text-gray-800">{selectedLoanType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Member's Loan Detail Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MemberLoanDetail;
