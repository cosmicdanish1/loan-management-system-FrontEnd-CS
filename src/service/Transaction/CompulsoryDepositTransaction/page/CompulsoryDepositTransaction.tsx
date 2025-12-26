import React, { useState } from 'react';
import { Input, Select, Table } from 'antd';
import { BankOutlined, DollarOutlined } from '@ant-design/icons';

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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Section - Amount & Income Head */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3 pb-3 border-b border-gray-200">
          {/* Amount */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700">
                Amount
              </label>
              <Input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="rounded"
                placeholder="Enter amount"
                prefix={<DollarOutlined className="text-purple-500" />}
              />
            </div>
          </div>

          {/* Income Head */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700">
                Income Head :
              </label>
              <Select
                value={incomeHead}
                onChange={setIncomeHead}
                className="w-full"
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
        <div className="bg-white rounded border border-gray-200 overflow-hidden mb-3 shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="transaction-table"
            size="small"
            scroll={{ x: 'max-content' }}
            showHeader={false}
            locale={{
              emptyText: (
                <div className="py-20 text-center">
                  <div className="bg-gray-50 h-full w-full flex items-center justify-center">
                    <div className="space-y-3">
                      <BankOutlined className="text-3xl text-gray-300" />
                      <p className="text-gray-500 text-sm">Transaction data will appear here</p>
                      <p className="text-gray-400 text-xs">Enter amount and select income head to proceed</p>
                    </div>
                  </div>
                </div>
              ),
            }}
          />
        </div>

        {/* Bottom Progress Bar */}
        <div className="bg-slate-200 h-3 rounded border border-slate-300 mb-3">
          <div className="bg-blue-500 h-full w-0 rounded transition-all duration-300"></div>
        </div>

        {/* Status Bar */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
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
            <div className="text-gray-500 text-xs">
              Compulsory Deposit Transaction System
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .transaction-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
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
