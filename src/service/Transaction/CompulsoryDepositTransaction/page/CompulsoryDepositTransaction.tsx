import React, { useState } from 'react';
import { Card, Input, Select, Table, Typography } from 'antd';
import { BankOutlined, DollarOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

interface TransactionEntry {
  key: string;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5: string;
  col6: string;
}

const CompulsoryDepositTransaction: React.FC = () => {
  // Local state for form fields
  const [amount, setAmount] = useState('');
  const [incomeHead, setIncomeHead] = useState('');

  const handleSave = () => {
    console.log('Save compulsory deposit transaction');
    alert('Transaction saved successfully!');
  };

  const handleReset = () => {
    setAmount('');
    setIncomeHead('');
  };

  const columns = [
    {
      title: '',
      dataIndex: 'col1',
      key: 'col1',
      width: '16.66%',
      className: 'bg-gray-50',
    },
    {
      title: '',
      dataIndex: 'col2',
      key: 'col2',
      width: '16.66%',
      className: 'bg-gray-50',
    },
    {
      title: '',
      dataIndex: 'col3',
      key: 'col3',
      width: '16.66%',
      className: 'bg-gray-50',
    },
    {
      title: '',
      dataIndex: 'col4',
      key: 'col4',
      width: '16.66%',
      className: 'bg-gray-50',
    },
    {
      title: '',
      dataIndex: 'col5',
      key: 'col5',
      width: '16.66%',
      className: 'bg-gray-50',
    },
    {
      title: '',
      dataIndex: 'col6',
      key: 'col6',
      width: '16.66%',
      className: 'bg-gray-50',
    },
  ];

  const data: TransactionEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <BankOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Compulsory Deposit Transaction
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Top Section - Amount & Income Head */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 pb-4 border-b border-gray-200">
              {/* Amount */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border-2 border-purple-100">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-purple-700">
                    Amount
                  </label>
                  <Input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                    size="large"
                    placeholder="Enter amount"
                    prefix={<DollarOutlined className="text-purple-500" />}
                  />
                </div>
              </div>

              {/* Income Head */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-100">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-blue-700">
                    Income Head :
                  </label>
                  <Select
                    value={incomeHead}
                    onChange={setIncomeHead}
                    className="w-full"
                    size="large"
                    placeholder="Select Income Head"
                  >
                    <Option value="head1">Income Head 1</Option>
                    <Option value="head2">Income Head 2</Option>
                    <Option value="head3">Income Head 3</Option>
                    <Option value="head4">Income Head 4</Option>
                  </Select>
                </div>
              </div>
            </div>

            {/* Transaction Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="transaction-table"
                size="large"
                scroll={{ x: 'max-content' }}
                showHeader={false}
                locale={{
                  emptyText: (
                    <div className="py-32 text-center">
                      <div className="bg-gray-100 h-full w-full flex items-center justify-center">
                        <div className="space-y-4">
                          <BankOutlined className="text-4xl text-gray-300" />
                          <p className="text-gray-500 text-lg">Transaction data will appear here</p>
                          <p className="text-gray-400 text-sm">Enter amount and select income head to proceed</p>
                        </div>
                      </div>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Bottom Progress Bar */}
            <div className="bg-gradient-to-r from-gray-200 to-blue-200 h-4 rounded-full border-2 border-gray-300">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full w-0 rounded-full transition-all duration-300"></div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Amount: <span className="font-semibold text-gray-800">
                    {amount ? `₹${amount}` : 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Income Head: <span className="font-semibold text-gray-800">
                    {incomeHead || 'Not Selected'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Compulsory Deposit Transaction System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .transaction-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 16px !important;
          background: #f9fafb;
        }
        
        .transaction-table .ant-table-tbody > tr:hover > td {
          background: #f3f4f6 !important;
        }
        `
      }} />
    </div>
  );
};

export default CompulsoryDepositTransaction;