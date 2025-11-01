import React, { useState } from 'react';
import { Card, Input, Select, Radio, Table, Typography, Button } from 'antd';
import { FileTextOutlined, SwapOutlined, DollarOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface JournalEntry {
  key: string;
  mbno: string;
  name: string;
  code: string;
  accountName: string;
  debit: number;
  credit: number;
  rdSdSrNo: string;
}

export const JournalTransferEntry: React.FC = () => {
  // Local state for form fields
  const [voucherNo, setVoucherNo] = useState('');
  const [transferType, setTransferType] = useState('headToHead');
  const [narration, setNarration] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [totalDebit] = useState(0);
  const [totalCredit] = useState(0);

  const handleSave = () => {
    console.log('Save journal entry');
    alert('Journal entry saved successfully!');
  };

  const handleReset = () => {
    console.log('Reset form');
  };

  const columns = [
    {
      title: 'MBNO',
      dataIndex: 'mbno',
      key: 'mbno',
      width: '12%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '12%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'accountName',
      key: 'accountName',
      width: '18%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (debit: number) => `₹${debit.toFixed(2)}`,
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (credit: number) => `₹${credit.toFixed(2)}`,
    },
    {
      title: 'RD / SD Sr No',
      dataIndex: 'rdSdSrNo',
      key: 'rdSdSrNo',
      width: '10%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
  ];

  const data: JournalEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Journal Entry
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Top Section - Voucher No & Transfer Type */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-6 pb-4 border-b border-gray-200">
              {/* Voucher No */}
              <div className="flex items-center space-x-3">
                <Text className="text-sm font-semibold text-purple-700">
                  Voucher No.
                </Text>
                <Select
                  value={voucherNo}
                  onChange={setVoucherNo}
                  className="w-48"
                  size="large"
                  placeholder="Select Voucher"
                >
                  <Option value="V001">V001</Option>
                  <Option value="V002">V002</Option>
                  <Option value="V003">V003</Option>
                </Select>
                <Button type="default" size="large" className="px-4">
                  F
                </Button>
              </div>

              {/* Transfer Type & Balance Display */}
              <div className="flex items-center space-x-6">
                <Radio.Group
                  value={transferType}
                  onChange={(e) => setTransferType(e.target.value)}
                  className="flex gap-6"
                >
                  <Radio
                    value="headToHead"
                    className="text-base font-semibold text-purple-700"
                  >
                    <span className="ml-2 text-purple-700 font-semibold">Head -To-Head Transfer</span>
                  </Radio>
                  <Radio
                    value="memberToMember"
                    className="text-base font-semibold text-purple-700"
                  >
                    <span className="ml-2 text-purple-700 font-semibold">Member-To-Member Transfer</span>
                  </Radio>
                </Radio.Group>
                
                {/* Balance Indicators */}
                <div className="flex items-center space-x-4">
                  <div className="text-center p-2 bg-red-50 rounded-lg border border-red-200 min-w-[60px]">
                    <div className="text-2xl font-bold text-red-600">{totalDebit}</div>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-lg border border-green-200 min-w-[60px]">
                    <div className="text-2xl font-bold text-green-600">{totalCredit}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Journal Entries Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="journal-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-12 text-center">
                      <SwapOutlined className="text-4xl text-gray-300 mb-4" />
                      <p className="text-gray-500 text-lg">No journal entries added yet</p>
                      <p className="text-gray-400 text-sm">Add journal entries to see them here</p>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Bottom Section - Narration & Cheque No */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Narration */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-6 rounded-xl border-2 border-gray-200">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Narration</label>
                  <TextArea
                    value={narration}
                    onChange={(e) => setNarration(e.target.value)}
                    className="border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                    rows={4}
                    placeholder="Enter narration details..."
                  />
                </div>
              </div>

              {/* Cheque No */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border-2 border-purple-100 flex items-center">
                <div className="w-full space-y-2">
                  <label className="text-sm font-semibold text-purple-700">Cheque No.</label>
                  <Input
                    value={chequeNo}
                    onChange={(e) => setChequeNo(e.target.value)}
                    className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                    size="large"
                    placeholder="Enter cheque number"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Voucher: <span className="font-semibold text-gray-800">
                    {voucherNo || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Type: <span className="font-semibold text-gray-800">
                    {transferType === 'headToHead' ? 'Head-To-Head' : 'Member-To-Member'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Balance: <span className="font-semibold text-gray-800">
                    ₹{(totalDebit - totalCredit).toFixed(2)}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Journal Transfer Entry System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .journal-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
          color: #6b46c1 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #c4b5fd !important;
        }
        
        .journal-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .journal-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px 16px !important;
        }
        `
      }} />
    </div>
  );
};

export default JournalTransferEntry;
