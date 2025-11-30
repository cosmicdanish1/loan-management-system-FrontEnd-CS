import { useState } from 'react';
import { Input, Select, Radio, DatePicker, Table } from 'antd';
import { CalendarOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

interface PaymentEntry {
  key: string;
  code: string;
  name: string;
  amount: number;
}

const VoucherPayment: React.FC = () => {
  const [voucherNo, setVoucherNo] = useState('');
  const [memberNo, setMemberNo] = useState('');
  const [subDivision, setSubDivision] = useState('');
  const [paymentType, setPaymentType] = useState('payment');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [actualAmount] = useState(0);
  const [bankBalance] = useState(0);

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
      width: '60%',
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
  ];

  const data: PaymentEntry[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Row - Voucher No & Trans Date */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-3 pb-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-purple-700 min-w-fit">
              Voucher No.
            </label>
            <Select
              value={voucherNo}
              onChange={setVoucherNo}
              className="w-48"
              placeholder="Select Voucher"
              style={{ minWidth: '200px' }}
            >
              <Option value="V001">V001</Option>
              <Option value="V002">V002</Option>
              <Option value="V003">V003</Option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-purple-600 text-sm" />
            <span className="text-xs font-semibold text-purple-700">
              Trans Date
            </span>
            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              01-Apr-2015
            </span>
          </div>
        </div>

        {/* Payment Type Radio Buttons */}
        <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <Radio.Group
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className="w-full"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <Radio
                value="payment"
                className="text-sm font-medium text-purple-700"
              >
                <span className="ml-2 text-purple-700 font-medium">Payment</span>
              </Radio>
              <Radio
                value="general"
                className="text-sm font-medium text-purple-700"
              >
                <span className="ml-2 text-purple-700 font-medium">General Payment</span>
              </Radio>
            </div>
          </Radio.Group>
        </div>

        {/* Member Details Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Member No */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700 flex items-center">
                Member No.
                <span className="text-red-500 ml-1 text-sm">*</span>
              </label>
              <Input
                value={memberNo}
                onChange={(e) => setMemberNo(e.target.value)}
                className="rounded"
                placeholder="Enter member number"
              />
            </div>

            {/* Sub Division */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700 flex items-center">
                Sub Division
                <span className="text-red-500 ml-1 text-sm">*</span>
              </label>
              <Input
                value={subDivision}
                onChange={(e) => setSubDivision(e.target.value)}
                className="rounded"
                placeholder="Enter sub division"
              />
            </div>
          </div>
        </div>

        {/* Mode of Payment Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <h3 className="text-sm font-bold text-purple-700 mb-3 border-b border-slate-200 pb-2">
            Mode Of Payment
          </h3>

          {/* Payment Mode Radio & Amount Display */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <div className="space-y-3">
              <Radio.Group
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="flex flex-col gap-2"
              >
                <Radio value="cash" className="text-sm font-medium text-purple-700">
                  <span className="ml-2">CASH</span>
                </Radio>
                <Radio value="bank" className="text-sm font-medium text-purple-700">
                  <span className="ml-2">BANK</span>
                </Radio>
              </Radio.Group>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-white rounded border border-blue-200 shadow-sm">
                <div className="text-xs font-semibold text-blue-700 mb-1">Actual Amount</div>
                <div className="text-lg font-bold text-blue-600">{actualAmount}</div>
              </div>
              <div className="text-center p-3 bg-white rounded border border-green-200 shadow-sm">
                <div className="text-xs font-semibold text-green-700 mb-1">Bank Bal</div>
                <div className="text-lg font-bold text-green-600">{bankBalance}</div>
              </div>
            </div>
          </div>

          {/* Cheque Details */}
          <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
            <h4 className="text-xs font-semibold text-gray-700 mb-3 border-b border-gray-200 pb-2">
              Cheque Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Date</label>
                <DatePicker
                  value={chequeDate}
                  onChange={(date) => setChequeDate(date)}
                  className="w-full rounded"
                  format="DD-MMM-YYYY"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Cheque No</label>
                <Input
                  value={chequeNo}
                  onChange={(e) => setChequeNo(e.target.value)}
                  className="rounded"
                  placeholder="Enter cheque number"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Bank</label>
                <Select
                  value={bankName}
                  onChange={setBankName}
                  className="w-full"
                  placeholder="Select Bank"
                >
                  <Option value="sbi">State Bank of India</Option>
                  <Option value="hdfc">HDFC Bank</Option>
                  <Option value="icici">ICICI Bank</Option>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Entries Table */}
        <div className="bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="voucher-payment-table"
            size="small"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <div className="py-10 text-center">
                  <DollarOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-gray-500 text-sm">No payment entries added yet</p>
                  <p className="text-gray-400 text-xs">Add payment details to see them here</p>
                </div>
              ),
            }}
          />
        </div>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-gray-600">
                Voucher: <span className="font-semibold text-gray-800">
                  {voucherNo || 'Not Selected'}
                </span>
              </span>
              <span className="text-gray-400 hidden sm:inline">|</span>
              <span className="text-gray-600">
                Member: <span className="font-semibold text-gray-800">
                  {memberNo || 'Not Entered'}
                </span>
              </span>
              <span className="text-gray-400 hidden sm:inline">|</span>
              <span className="text-gray-600">
                Mode: <span className="font-semibold text-gray-800 capitalize">
                  {paymentMode}
                </span>
              </span>
            </div>
            <div className="text-gray-500 text-xs">
              Voucher Payment Transaction System
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .voucher-payment-table .ant-table-thead > tr > th {
            background: #f3e8ff !important;
            color: #6b46c1 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #c4b5fd !important;
          }
          
          .voucher-payment-table .ant-table-tbody > tr:hover > td {
            background: #faf5ff !important;
          }
          
          .voucher-payment-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 8px 12px !important;
          }
        `
      }} />
    </div>
  );
};

export default VoucherPayment;
