import React, { useState } from 'react';
import { Input, Select, Radio, Table, Typography, Button } from 'antd';
import { SwapOutlined } from '@ant-design/icons';

const { Text } = Typography;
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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Section - Voucher No & Transfer Type */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-3 pb-3 border-b border-slate-200">
          {/* Voucher No */}
          <div className="flex items-center space-x-3">
            <Text className="text-sm font-semibold text-purple-700">
              Voucher No.
            </Text>
            <Select
              value={voucherNo}
              onChange={setVoucherNo}
              className="w-48"
              placeholder="Select Voucher"
            >
              <Option value="V001">V001</Option>
              <Option value="V002">V002</Option>
              <Option value="V003">V003</Option>
            </Select>
            <Button type="default" className="px-4">
              F
            </Button>
          </div>

          {/* Transfer Type & Balance Display */}
          <div className="flex items-center gap-3">
            <Radio.Group
              value={transferType}
              onChange={(e) => setTransferType(e.target.value)}
              className="flex gap-3"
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
              <div className="text-center p-2 bg-red-50 rounded border border-red-200 min-w-[60px]">
                <div className="text-xl font-bold text-red-600">{totalDebit}</div>
              </div>
              <div className="text-center p-2 bg-green-50 rounded border border-green-200 min-w-[60px]">
                <div className="text-xl font-bold text-green-600">{totalCredit}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Journal Entries Table */}
        <div className="bg-white rounded border border-slate-200 overflow-hidden mb-3 shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="journal-table"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <div className="py-8 text-center">
                  <SwapOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-gray-500 text-base">No journal entries added yet</p>
                  <p className="text-gray-400 text-xs">Add journal entries to see them here</p>
                </div>
              ),
            }}
          />
        </div>

        {/* Bottom Section - Narration & Cheque No */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Narration */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">Narration</label>
              <TextArea
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                className="rounded"
                rows={3}
                placeholder="Enter narration details..."
              />
            </div>
          </div>

          {/* Cheque No */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm flex items-center">
            <div className="w-full space-y-2">
              <label className="text-xs font-semibold text-purple-700">Cheque No.</label>
              <Input
                value={chequeNo}
                onChange={(e) => setChequeNo(e.target.value)}
                className="rounded"
                placeholder="Enter cheque number"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-auto p-3 bg-slate-50 border-t border-slate-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs">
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
          <div className="text-gray-500 text-xs">
            Journal Transfer Entry System
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .journal-table .ant-table-thead > tr > th {
          background: #f0fdf4 !important;
          color: #166534 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #bbf7d0 !important;
        }
        
        .journal-table .ant-table-tbody > tr:hover > td {
          background: #f0fdf4 !important;
        }
        
        .journal-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
        }
        `
      }} />
    </div>
  );
};

export default JournalTransferEntry;
