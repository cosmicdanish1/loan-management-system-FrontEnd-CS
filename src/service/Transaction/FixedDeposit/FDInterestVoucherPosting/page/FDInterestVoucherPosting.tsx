import React, { useState } from 'react';
import { Card, Input, Select, Radio, Table, Typography, Button } from 'antd';
import { FileTextOutlined, BankOutlined, CalendarOutlined, DollarOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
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
                FD Voucher Creation...
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Top Section - Voucher No & Trans Date */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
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
              </div>
              <div className="flex items-center space-x-3">
                <CalendarOutlined className="text-purple-600 text-lg" />
                <Text className="text-sm font-semibold text-purple-700">
                  Trans Date :
                </Text>
                <Text className="text-lg font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                  01-04-2015
                </Text>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Side - Form Fields */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border-2 border-purple-100">
                {/* FD Interest / FD Payment Radio */}
                <div className="mb-4 pb-4 border-b border-purple-200">
                  <Radio.Group
                    value={fdOption}
                    onChange={(e) => setFdOption(e.target.value)}
                    className="w-full"
                  >
                    <div className="flex gap-6">
                      <Radio
                        value="interest"
                        className="text-lg font-semibold text-purple-700"
                      >
                        <span className="ml-2 text-purple-700 font-semibold">FD Interest</span>
                      </Radio>
                      <Radio
                        value="payment"
                        className="text-lg font-semibold text-purple-700"
                      >
                        <span className="ml-2 text-purple-700 font-semibold">FD Payment</span>
                      </Radio>
                    </div>
                  </Radio.Group>
                </div>

                {/* Member Details */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-purple-700">
                      Member No.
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

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">
                        Cert .No.
                        <Text className="text-xs text-gray-500 ml-1">(For All FDR Select All Option)</Text>
                      </label>
                      <Select
                        value={certNo}
                        onChange={setCertNo}
                        className="w-full"
                        size="large"
                        placeholder="Select Certificate"
                      >
                        <Option value="all">All</Option>
                        <Option value="cert1">Certificate 1</Option>
                        <Option value="cert2">Certificate 2</Option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700 flex items-center">
                        Office No
                        <span className="text-blue-500 ml-1 text-lg">*</span>
                      </label>
                      <Input
                        value={officeNo}
                        onChange={(e) => setOfficeNo(e.target.value)}
                        className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter office number"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - FD Details */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-100">
                <h3 className="text-lg font-bold text-blue-800 mb-4 border-b border-blue-200 pb-2">
                  FD Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700 flex items-center">
                      Cert. No.
                      <span className="text-blue-500 ml-1 text-lg">*</span>
                    </label>
                    <Input
                      value={fdCertNo}
                      onChange={(e) => setFdCertNo(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Certificate number"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Deposit Date</label>
                    <Input
                      value={depositDate}
                      onChange={(e) => setDepositDate(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Deposit date"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Rate</label>
                    <Input
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Interest rate"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Deposit Unit</label>
                    <Input
                      value={depositUnit}
                      onChange={(e) => setDepositUnit(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Deposit unit"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Dep. Per.</label>
                    <Input
                      value={depPer}
                      onChange={(e) => setDepPer(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Deposit period"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Maturity Date</label>
                    <Input
                      value={maturityDate}
                      onChange={(e) => setMaturityDate(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Maturity date"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">FD Interest</label>
                    <Input
                      value={fdInterest}
                      onChange={(e) => setFdInterest(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="FD interest"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Last IntPaid Date</label>
                    <Input
                      value={lastIntPaidDate}
                      onChange={(e) => setLastIntPaidDate(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Last interest paid date"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">FD Amount</label>
                    <Input
                      value={fdAmount}
                      onChange={(e) => setFdAmount(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="FD amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Interest Paid</label>
                    <Input
                      value={interestPaid}
                      onChange={(e) => setInterestPaid(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Interest paid"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Int Payment Mode</label>
                    <Input
                      value={intPaymentMode}
                      onChange={(e) => setIntPaymentMode(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Payment mode"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">Maturity Amount</label>
                    <Input
                      value={maturityAmount}
                      onChange={(e) => setMaturityAmount(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500"
                      size="large"
                      placeholder="Maturity amount"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Calculation Section */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-xl border-2 border-yellow-100 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-white rounded-xl border-2 border-yellow-200">
                  <div className="text-sm font-semibold text-yellow-700 mb-2">Appl. Rate</div>
                  <Input
                    value={applRate}
                    onChange={(e) => setApplRate(e.target.value)}
                    className="text-center font-bold text-yellow-600"
                    size="large"
                    placeholder="Rate"
                  />
                </div>
                <div className="text-center p-4 bg-white rounded-xl border-2 border-orange-200">
                  <div className="text-sm font-semibold text-orange-700 mb-2">Period As On Date</div>
                  <Input
                    value={periodAsOnDate}
                    onChange={(e) => setPeriodAsOnDate(e.target.value)}
                    className="text-center font-bold text-orange-600"
                    size="large"
                    placeholder="Period"
                  />
                </div>
                <div className="text-center p-4 bg-white rounded-xl border-2 border-red-200">
                  <div className="text-sm font-semibold text-red-700 mb-2">Intt. To Pay</div>
                  <Input
                    value={inttToPay}
                    onChange={(e) => setInttToPay(e.target.value)}
                    className="text-center font-bold text-red-600"
                    size="large"
                    placeholder="Interest"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="text-center p-4 bg-white rounded-xl border-2 border-green-200">
                  <div className="text-sm font-semibold text-green-700 mb-2">Calculated Intt.</div>
                  <Input
                    value={calculatedIntt}
                    onChange={(e) => setCalculatedIntt(e.target.value)}
                    className="text-center font-bold text-green-600"
                    size="large"
                    placeholder="Calculated"
                  />
                </div>
              </div>
            </div>

            {/* FD Entries Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="fd-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-12 text-center">
                      <BankOutlined className="text-4xl text-gray-300 mb-4" />
                      <p className="text-gray-500 text-lg">No FD entries added yet</p>
                      <p className="text-gray-400 text-sm">Add FD details to see them here</p>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Bottom Section - Narration & Total */}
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

              {/* Total Amount */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-lg font-semibold text-green-700 mb-2 flex items-center justify-center">
                    Total Amount
                    <span className="text-blue-500 ml-1 text-xl">*</span>
                  </div>
                  <div className="text-3xl font-bold text-green-600 bg-white px-6 py-3 rounded-xl border-2 border-green-300">
                    ₹{totalAmount.toFixed(2)}
                  </div>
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
              <div className="text-gray-500 text-sm">
                FD Voucher Creation System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .fd-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
          color: #6b46c1 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #c4b5fd !important;
        }
        
        .fd-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .fd-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px 16px !important;
        }
        `
      }} />
    </div>
  );
};

export default FDInterestVoucherPosting;
