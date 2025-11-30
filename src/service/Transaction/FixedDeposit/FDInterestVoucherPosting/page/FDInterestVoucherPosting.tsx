import React, { useState } from 'react';
import { Input, Select, Radio, Table, Typography, Button } from 'antd';
import { BankOutlined, CalendarOutlined, DollarOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface FDEntry {
  key: string;
  acNo: string;
  certNo: string;
  amount: number;
  rate: number;
  lastPayDate: string;
  interest: number;
}

const FDInterestVoucherPosting: React.FC = () => {
  // Local state for form fields
  const [voucherNo, setVoucherNo] = useState('');
  const [fdOption, setFdOption] = useState('interest');
  const [memberNo, setMemberNo] = useState('');
  const [certNo, setCertNo] = useState('');
  const [officeNo, setOfficeNo] = useState('');

  // FD Details
  const [fdCertNo, setFdCertNo] = useState('');
  const [depositDate, setDepositDate] = useState('');
  const [rate, setRate] = useState('');
  const [depositUnit, setDepositUnit] = useState('');
  const [depPer, setDepPer] = useState('');
  const [maturityDate, setMaturityDate] = useState('');
  const [fdInterest, setFdInterest] = useState('');
  const [lastIntPaidDate, setLastIntPaidDate] = useState('');
  const [fdAmount, setFdAmount] = useState('');
  const [interestPaid, setInterestPaid] = useState('');
  const [intPaymentMode, setIntPaymentMode] = useState('');
  const [maturityAmount, setMaturityAmount] = useState('');

  // Calculation fields
  const [applRate, setApplRate] = useState('');
  const [periodAsOnDate, setPeriodAsOnDate] = useState('');
  const [calculatedIntt, setCalculatedIntt] = useState('');
  const [inttToPay, setInttToPay] = useState('');

  const [narration, setNarration] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);

  const handleSave = () => {
    console.log('Save FD Interest Voucher');
    alert('FD Interest Voucher saved successfully!');
  };

  const handlePrint = () => {
    console.log('Print FD Interest Voucher');
    window.print();
  };

  const handleReset = () => {
    console.log('Reset form');
  };

  const columns = [
    {
      title: 'AcNo',
      dataIndex: 'acNo',
      key: 'acNo',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'CertNo',
      dataIndex: 'certNo',
      key: 'certNo',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (amount: number) => `₹${amount.toFixed(2)}`,
    },
    {
      title: 'Rate',
      dataIndex: 'rate',
      key: 'rate',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (rate: number) => `${rate}%`,
    },
    {
      title: 'LastPayDate',
      dataIndex: 'lastPayDate',
      key: 'lastPayDate',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Interest',
      dataIndex: 'interest',
      key: 'interest',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (interest: number) => `₹${interest.toFixed(2)}`,
    },
  ];

  const data: FDEntry[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Section - Voucher No & Trans Date */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-3 pb-3 border-b border-slate-200">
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
          </div>
          <div className="flex items-center space-x-3">
            <CalendarOutlined className="text-purple-600" />
            <Text className="text-sm font-semibold text-purple-700">
              Trans Date :
            </Text>
            <Text className="text-base font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              01-04-2015
            </Text>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
          {/* Left Side - Form Fields */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            {/* FD Interest / FD Payment Radio */}
            <div className="mb-3 pb-3 border-b border-slate-200">
              <Radio.Group
                value={fdOption}
                onChange={(e) => setFdOption(e.target.value)}
                className="w-full"
              >
                <div className="flex gap-3">
                  <Radio
                    value="interest"
                    className="text-base font-semibold text-purple-700"
                  >
                    <span className="ml-2 text-purple-700 font-semibold">FD Interest</span>
                  </Radio>
                  <Radio
                    value="payment"
                    className="text-base font-semibold text-purple-700"
                  >
                    <span className="ml-2 text-purple-700 font-semibold">FD Payment</span>
                  </Radio>
                </div>
              </Radio.Group>
            </div>

            {/* Member Details */}
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-purple-700">
                  Member No.
                  <Text className="text-xs text-gray-500 ml-2">(For List Press PgUp Key)</Text>
                </label>
                <Input
                  value={memberNo}
                  onChange={(e) => setMemberNo(e.target.value)}
                  className="rounded"
                  placeholder="Enter member number"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-purple-700">
                    Cert .No.
                    <Text className="text-xs text-gray-500 ml-1">(For All FDR Select All Option)</Text>
                  </label>
                  <Select
                    value={certNo}
                    onChange={setCertNo}
                    className="w-full"
                    placeholder="Select Certificate"
                  >
                    <Option value="all">All</Option>
                    <Option value="cert1">Certificate 1</Option>
                    <Option value="cert2">Certificate 2</Option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-purple-700 flex items-center">
                    Office No
                    <span className="text-blue-500 ml-1 text-base">*</span>
                  </label>
                  <Input
                    value={officeNo}
                    onChange={(e) => setOfficeNo(e.target.value)}
                    className="rounded"
                    placeholder="Enter office number"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - FD Details */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-blue-800 mb-3 border-b border-slate-200 pb-2">
              FD Details
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700 flex items-center">
                  Cert. No.
                  <span className="text-blue-500 ml-1 text-base">*</span>
                </label>
                <Input
                  value={fdCertNo}
                  onChange={(e) => setFdCertNo(e.target.value)}
                  className="rounded"
                  placeholder="Certificate number"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Deposit Date</label>
                <Input
                  value={depositDate}
                  onChange={(e) => setDepositDate(e.target.value)}
                  className="rounded"
                  placeholder="Deposit date"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Rate</label>
                <Input
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="rounded"
                  placeholder="Interest rate"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Deposit Unit</label>
                <Input
                  value={depositUnit}
                  onChange={(e) => setDepositUnit(e.target.value)}
                  className="rounded"
                  placeholder="Deposit unit"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Dep. Per.</label>
                <Input
                  value={depPer}
                  onChange={(e) => setDepPer(e.target.value)}
                  className="rounded"
                  placeholder="Deposit period"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Maturity Date</label>
                <Input
                  value={maturityDate}
                  onChange={(e) => setMaturityDate(e.target.value)}
                  className="rounded"
                  placeholder="Maturity date"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">FD Interest</label>
                <Input
                  value={fdInterest}
                  onChange={(e) => setFdInterest(e.target.value)}
                  className="rounded"
                  placeholder="FD interest"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Last IntPaid Date</label>
                <Input
                  value={lastIntPaidDate}
                  onChange={(e) => setLastIntPaidDate(e.target.value)}
                  className="rounded"
                  placeholder="Last interest paid date"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">FD Amount</label>
                <Input
                  value={fdAmount}
                  onChange={(e) => setFdAmount(e.target.value)}
                  className="rounded"
                  placeholder="FD amount"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Interest Paid</label>
                <Input
                  value={interestPaid}
                  onChange={(e) => setInterestPaid(e.target.value)}
                  className="rounded"
                  placeholder="Interest paid"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Int Payment Mode</label>
                <Input
                  value={intPaymentMode}
                  onChange={(e) => setIntPaymentMode(e.target.value)}
                  className="rounded"
                  placeholder="Payment mode"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Maturity Amount</label>
                <Input
                  value={maturityAmount}
                  onChange={(e) => setMaturityAmount(e.target.value)}
                  className="rounded"
                  placeholder="Maturity amount"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Section */}
        <div className="bg-orange-50 p-3 rounded border border-orange-100 mb-3 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Appl. Rate</div>
              <Input
                value={applRate}
                onChange={(e) => setApplRate(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Rate"
              />
            </div>
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Period As On Date</div>
              <Input
                value={periodAsOnDate}
                onChange={(e) => setPeriodAsOnDate(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Period"
              />
            </div>
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Intt. To Pay</div>
              <Input
                value={inttToPay}
                onChange={(e) => setInttToPay(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Interest"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Calculated Intt.</div>
              <Input
                value={calculatedIntt}
                onChange={(e) => setCalculatedIntt(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Calculated"
              />
            </div>
          </div>
        </div>

        {/* FD Entries Table */}
        <div className="bg-white rounded border border-slate-200 overflow-hidden mb-3 shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="fd-table"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <div className="py-8 text-center">
                  <BankOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-gray-500 text-base">No FD entries added yet</p>
                  <p className="text-gray-400 text-xs">Add FD details to see them here</p>
                </div>
              ),
            }}
          />
        </div>

        {/* Bottom Section - Narration & Total */}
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

          {/* Total Amount */}
          <div className="bg-green-50 p-3 rounded border border-green-200 flex items-center justify-center shadow-sm">
            <div className="text-center">
              <div className="text-base font-semibold text-green-700 mb-2 flex items-center justify-center">
                Total Amount
                <span className="text-blue-500 ml-1 text-lg">*</span>
              </div>
              <div className="text-2xl font-bold text-green-600 bg-white px-4 py-2 rounded border border-green-300">
                ₹{totalAmount.toFixed(2)}
              </div>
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
              Member: <span className="font-semibold text-gray-800">
                {memberNo || 'Not Entered'}
              </span>
            </span>
            <span className="text-gray-400 hidden sm:inline">|</span>
            <span className="text-gray-600">
              Type: <span className="font-semibold text-gray-800 capitalize">
                {fdOption === 'interest' ? 'FD Interest' : 'FD Payment'}
              </span>
            </span>
          </div>
          <div className="text-gray-500 text-xs">
            FD Voucher Creation System
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .fd-table .ant-table-thead > tr > th {
          background: #f0fdf4 !important;
          color: #166534 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #bbf7d0 !important;
        }
        
        .fd-table .ant-table-tbody > tr:hover > td {
          background: #f0fdf4 !important;
        }
        
        .fd-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
        }
        `
      }} />
    </div>
  );
};

export default FDInterestVoucherPosting;
