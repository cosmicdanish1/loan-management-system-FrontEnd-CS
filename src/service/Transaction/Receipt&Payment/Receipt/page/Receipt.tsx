import React, { useCallback, useState } from 'react';
import { Card, Input, Select, Radio, DatePicker, Table, Typography } from 'antd';
import { MoneyCollectOutlined, BankOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const months = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
];

const years = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() + i).toString());

interface ReceiptEntry {
  key: string;
  code: string;
  name: string;
  amount: number;
  rdSrNo: string;
}

const Receipt: React.FC = () => {

  // Local state for form fields
  const [receiptType, setReceiptType] = useState('receipt');
  const [memberNo, setMemberNo] = useState('');
  const [office, setOffice] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('APR');
  const [selectedYear, setSelectedYear] = useState('2015');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [customerBankName, setCustomerBankName] = useState('');
  const [narration, setNarration] = useState('');

  // Balance values
  const [flnBal] = useState(0.00);
  const [elnBal] = useState(0.00);
  const [flnBalIntl] = useState(0.00);
  const [actualAmount] = useState(0.00);
  const [bankBalance] = useState(0);

  const handleSave = useCallback(() => {
    console.log('Save receipt');
    alert('Receipt saved successfully!');
  }, []);

  const handleCancel = useCallback(() => {
    console.log('Cancel receipt');
  }, []);

  const handleExit = useCallback(() => {
    console.log('Exit receipt');
  }, []);

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '40%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (amount: number) => `₹${amount.toFixed(2)}`,
    },
    {
      title: 'RD Sr.No',
      dataIndex: 'rdSrNo',
      key: 'rdSrNo',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
  ];

  const data: ReceiptEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <MoneyCollectOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Receipt
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Receipt Type Selection & Month/Year */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-6 pb-4 border-b border-gray-200">
              {/* Receipt Type Radio Buttons */}
              <div className="flex-1">
                <Radio.Group
                  value={receiptType}
                  onChange={(e) => setReceiptType(e.target.value)}
                  className="w-full"
                >
                  <div className="flex flex-wrap gap-6">
                    <Radio
                      value="receipt"
                      className="text-lg font-semibold text-purple-700 border-2 border-purple-200 rounded-lg px-3 py-2 bg-purple-50"
                    >
                      <span className="ml-2 text-purple-700 font-semibold">Receipt</span>
                    </Radio>
                    <Radio
                      value="general"
                      className="text-lg font-semibold text-purple-700"
                    >
                      <span className="ml-2 text-purple-700 font-semibold">General Receipt</span>
                    </Radio>
                    <Radio
                      value="demand"
                      className="text-lg font-semibold text-purple-700"
                    >
                      <span className="ml-2 text-purple-700 font-semibold">Demand Receipt</span>
                    </Radio>
                  </div>
                </Radio.Group>
              </div>

              {/* Month and Year */}
              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Text className="text-sm font-semibold text-purple-700 min-w-fit">
                    Month
                  </Text>
                  <Select
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    className="w-24"
                    size="large"
                  >
                    {months.map(month => (
                      <Option key={month} value={month}>{month}</Option>
                    ))}
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Text className="text-sm font-semibold text-purple-700 min-w-fit">
                    Year
                  </Text>
                  <Select
                    value={selectedYear}
                    onChange={setSelectedYear}
                    className="w-28"
                    size="large"
                  >
                    {years.map(year => (
                      <Option key={year} value={year}>{year}</Option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>

            {/* Member Details & Balance Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Side - Member Details */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border-2 border-purple-100">
                <div className="space-y-4">
                  {/* Member No */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-purple-700 flex items-center">
                      Member No.
                      <span className="text-blue-500 ml-1 text-lg">*</span>
                      <Text className="text-xs text-gray-500 ml-2">(For List Press PgUp Key)</Text>
                    </label>
                    <Input
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value)}
                      className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter member number"
                    />
                  </div>

                  {/* Office */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-purple-700 flex items-center">
                      Office
                      <span className="text-blue-500 ml-1 text-lg">*</span>
                    </label>
                    <Input
                      value={office}
                      onChange={(e) => setOffice(e.target.value)}
                      className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter office"
                    />
                  </div>
                </div>
              </div>

              {/* Right Side - Balance Information */}
              <div className="bg-gradient-to-r from-red-50 to-pink-50 p-6 rounded-xl border-2 border-red-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-white rounded-lg border border-red-200">
                    <div className="text-xs font-semibold text-red-700 mb-1">FLN Bal</div>
                    <div className="text-xl font-bold text-red-600">{flnBal.toFixed(2)}</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-red-200">
                    <div className="text-xs font-semibold text-red-700 mb-1">ELN Bal</div>
                    <div className="text-xl font-bold text-red-600">{elnBal.toFixed(2)}</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-red-200">
                    <div className="text-xs font-semibold text-red-700 mb-1">FLN Bal / Intl</div>
                    <div className="text-xl font-bold text-red-600">{flnBalIntl.toFixed(2)}</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-red-200">
                    <div className="text-xl font-bold text-red-600">{(flnBal + elnBal + flnBalIntl).toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mode of Payment Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border-2 border-indigo-100 mb-6">
              <h3 className="text-lg font-bold text-indigo-800 mb-4 border-b border-indigo-200 pb-2">
                Mode Of Payment
              </h3>
              
              {/* Payment Mode Radio & Amount Display */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <Radio.Group
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="flex flex-col space-y-3"
                  >
                    <Radio value="cash" className="text-base font-semibold text-indigo-700">
                      <span className="ml-2">CASH</span>
                    </Radio>
                    <Radio value="bank" className="text-base font-semibold text-indigo-700">
                      <span className="ml-2">BANK</span>
                    </Radio>
                  </Radio.Group>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-white rounded-xl border-2 border-blue-200">
                    <div className="text-sm font-semibold text-blue-700 mb-1">Actual Amount</div>
                    <div className="text-2xl font-bold text-blue-600">{actualAmount.toFixed(2)}</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl border-2 border-green-200">
                    <div className="text-sm font-semibold text-green-700 mb-1">Bank Bal</div>
                    <div className="text-2xl font-bold text-green-600">{bankBalance}</div>
                  </div>
                </div>
              </div>

              {/* Cheque Details */}
              <div className="bg-white p-4 rounded-xl border-2 border-gray-200 mb-4">
                <h4 className="text-base font-semibold text-gray-700 mb-4 border-b border-gray-200 pb-2">
                  Cheque Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Date</label>
                    <DatePicker
                      value={chequeDate}
                      onChange={(date) => setChequeDate(date)}
                      className="w-full border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500"
                      size="large"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Cheque No</label>
                    <Input
                      value={chequeNo}
                      onChange={(e) => setChequeNo(e.target.value)}
                      className="border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter cheque number"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Bank</label>
                    <Select
                      value={bankName}
                      onChange={setBankName}
                      className="w-full"
                      size="large"
                      placeholder="Select Bank"
                    >
                      <Option value="sbi">State Bank of India</Option>
                      <Option value="hdfc">HDFC Bank</Option>
                      <Option value="icici">ICICI Bank</Option>
                    </Select>
                  </div>
                </div>
                
                {/* Customer Bank Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Customer's Bank Name</label>
                  <Input
                    value={customerBankName}
                    onChange={(e) => setCustomerBankName(e.target.value)}
                    className="border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                    size="large"
                    placeholder="Enter customer's bank name"
                  />
                </div>
              </div>
            </div>

            {/* Receipt Entries Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="receipt-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-12 text-center">
                      <DollarOutlined className="text-4xl text-gray-300 mb-4" />
                      <p className="text-gray-500 text-lg">No receipt entries added yet</p>
                      <p className="text-gray-400 text-sm">Add receipt details to see them here</p>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Narration Section */}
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
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {memberNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Office: <span className="font-semibold text-gray-800">
                    {office || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Mode: <span className="font-semibold text-gray-800 capitalize">
                    {paymentMode}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Receipt Transaction System - {selectedMonth} {selectedYear}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .receipt-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
          }
          
          .receipt-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .receipt-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 12px 16px !important;
          }
        `
      }} />
    </div>
  );
};

export default Receipt;