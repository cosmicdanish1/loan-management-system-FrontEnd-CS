import React, { useCallback, useState } from 'react';
import { Card, Input, Select, Radio, DatePicker, Table, Typography, Checkbox, Button } from 'antd';
import { BankOutlined, UserOutlined, CalendarOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface NomineeEntry {
  key: string;
  name: string;
  address: string;
  age: number;
  relation: string;
}

const FixedDepositReceipt: React.FC = () => {
  // Local state for form fields
  const [memberNo, setMemberNo] = useState('');
  const [referenceMemberNo, setReferenceMemberNo] = useState('');
  const [prefix, setPrefix] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fdHeadName, setFdHeadName] = useState('');
  const [isModify, setIsModify] = useState(false);
  const [isAdjustment, setIsAdjustment] = useState(false);
  const [isRenewal, setIsRenewal] = useState(false);
  const [certificateNo, setCertificateNo] = useState('');
  const [rate, setRate] = useState('');
  const [depositPeriod, setDepositPeriod] = useState('');
  const [intCalculationMethod, setIntCalculationMethod] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [maturityAmount, setMaturityAmount] = useState('');
  const [depositDate, setDepositDate] = useState(dayjs('2015-04-01'));
  const [depositUnit, setDepositUnit] = useState('Months');
  const [maturityDate, setMaturityDate] = useState(dayjs('2015-04-01'));
  const [modeOfPayment, setModeOfPayment] = useState('');
  const [intAmount, setIntAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [customerBankName, setCustomerBankName] = useState('');
  const [bankBalance] = useState(0);

  const handleSave = useCallback(() => {
    console.log('Save fixed deposit receipt');
    alert('Fixed deposit receipt saved successfully!');
  }, []);

  const handlePrint = useCallback(() => {
    console.log('Print fixed deposit receipt');
    window.print();
  }, []);

  const handleReset = useCallback(() => {
    console.log('Reset form');
  }, []);

  const nomineeColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      width: '40%',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Age',
      dataIndex: 'age',
      key: 'age',
      width: '15%',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Relation',
      dataIndex: 'relation',
      key: 'relation',
      width: '15%',
      className: 'bg-green-50 font-medium text-green-800',
    },
  ];

  const nomineeData: NomineeEntry[] = [];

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
              <BankOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Application For The Special Deposit with The Society.....
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Member Details Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Side - Member No */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border-2 border-purple-100">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-purple-700">
                      Member No.
                    </label>
                    <div className="flex items-center space-x-2">
                      <Input
                        value={memberNo}
                        onChange={(e) => setMemberNo(e.target.value)}
                        className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter member number"
                      />
                      <Button type="default" size="large" className="px-4">
                        ...
                      </Button>
                    </div>
                  </div>

                  {/* Name Fields */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Text className="text-xs font-semibold text-purple-700">Prefix</Text>
                      <Select
                        value={prefix}
                        onChange={setPrefix}
                        className="w-full"
                        size="large"
                        placeholder="Select"
                      >
                        <Option value="Mr">Mr</Option>
                        <Option value="Mrs">Mrs</Option>
                        <Option value="Ms">Ms</Option>
                        <Option value="Dr">Dr</Option>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Text className="text-xs font-semibold text-purple-700">First</Text>
                      <Input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="border-2 border-purple-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="First name"
                      />
                    </div>
                    <div className="space-y-1">
                      <Text className="text-xs font-semibold text-purple-700">Last</Text>
                      <Input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="border-2 border-purple-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Last name"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Reference Member */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-100">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-blue-700">
                      Reference Member No.
                    </label>
                    <div className="flex items-center space-x-2">
                      <Input
                        value={referenceMemberNo}
                        onChange={(e) => setReferenceMemberNo(e.target.value)}
                        className="border-2 border-blue-200 rounded-xl hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter reference member number"
                      />
                      <Button type="default" size="large" className="px-4">
                        ...
                      </Button>
                    </div>
                  </div>

                  {/* Middle Name Field */}
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-blue-700">Middle</Text>
                    <Input
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className="border-2 border-blue-200 rounded-lg hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                      size="large"
                      placeholder="Middle name"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* FD Head Name */}
            <div className="mb-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-purple-700">
                  FD Head Name
                </label>
                <Select
                  value={fdHeadName}
                  onChange={setFdHeadName}
                  className="w-full"
                  size="large"
                  placeholder="Select FD Head Name"
                >
                  <Option value="fd1">Fixed Deposit Head 1</Option>
                  <Option value="fd2">Fixed Deposit Head 2</Option>
                  <Option value="fd3">Fixed Deposit Head 3</Option>
                </Select>
              </div>
            </div>

            {/* Modify Section & Deposit Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Side - Modify Options & Form Fields */}
              <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-6 rounded-xl border-2 border-gray-200">
                {/* Modify Checkboxes */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex flex-wrap gap-4">
                    <Checkbox
                      checked={isModify}
                      onChange={(e) => setIsModify(e.target.checked)}
                      className="text-purple-700 font-semibold"
                    >
                      Modify
                    </Checkbox>
                    <Checkbox
                      checked={isAdjustment}
                      onChange={(e) => setIsAdjustment(e.target.checked)}
                      className="text-purple-700 font-semibold"
                    >
                      Adjustment
                    </Checkbox>
                    <Checkbox
                      checked={isRenewal}
                      onChange={(e) => setIsRenewal(e.target.checked)}
                      className="text-purple-700 font-semibold"
                    >
                      Renewal
                    </Checkbox>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Certificate No.</label>
                      <Input
                        value={certificateNo}
                        onChange={(e) => setCertificateNo(e.target.value)}
                        className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Certificate number"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Rate</label>
                      <Input
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                        className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Interest rate"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Deposit Period</label>
                      <Input
                        value={depositPeriod}
                        onChange={(e) => setDepositPeriod(e.target.value)}
                        className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Period"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Int.Calculation Method</label>
                      <Select
                        value={intCalculationMethod}
                        onChange={setIntCalculationMethod}
                        className="w-full"
                        size="large"
                        placeholder="Select method"
                      >
                        <Option value="simple">Simple Interest</Option>
                        <Option value="compound">Compound Interest</Option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Deposit Amount</label>
                      <Input
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Amount"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-purple-700">Maturity Amount</label>
                      <Input
                        value={maturityAmount}
                        onChange={(e) => setMaturityAmount(e.target.value)}
                        className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                        size="large"
                        placeholder="Maturity amount"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Date & Payment Details */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-100">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700 flex items-center">
                        Deposit Date
                        <span className="text-blue-500 ml-1 text-lg">*</span>
                      </label>
                      <DatePicker
                        value={depositDate}
                        onChange={(date) => setDepositDate(date)}
                        className="w-full border-2 border-green-200 rounded-lg hover:border-green-400 focus:border-green-500"
                        size="large"
                        format="DD-MMM-YYYY"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700 flex items-center">
                        Maturity Date
                        <span className="text-blue-500 ml-1 text-lg">*</span>
                      </label>
                      <DatePicker
                        value={maturityDate}
                        onChange={(date) => setMaturityDate(date)}
                        className="w-full border-2 border-green-200 rounded-lg hover:border-green-400 focus:border-green-500"
                        size="large"
                        format="DD-MMM-YYYY"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700">Deposit Date</label>
                      <Select
                        value={depositDate.format('DD-MMM-YYYY')}
                        className="w-full"
                        size="large"
                        disabled
                      >
                        <Option value="01-Apr-2015">01-Apr-2015</Option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700">Deposit Unit</label>
                      <Select
                        value={depositUnit}
                        onChange={setDepositUnit}
                        className="w-full"
                        size="large"
                      >
                        <Option value="Months">Months</Option>
                        <Option value="Years">Years</Option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700">Maturity Date</label>
                      <Select
                        value={maturityDate.format('DD-MMM-YYYY')}
                        className="w-full"
                        size="large"
                        disabled
                      >
                        <Option value="01-Apr-2015">01-Apr-2015</Option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-green-700">Mode Of Payment (Interest)</label>
                      <Select
                        value={modeOfPayment}
                        onChange={setModeOfPayment}
                        className="w-full"
                        size="large"
                        placeholder="Select mode"
                      >
                        <Option value="monthly">Monthly</Option>
                        <Option value="quarterly">Quarterly</Option>
                        <Option value="yearly">Yearly</Option>
                        <Option value="maturity">At Maturity</Option>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-green-700">Int. Amount</label>
                    <Input
                      value={intAmount}
                      onChange={(e) => setIntAmount(e.target.value)}
                      className="border-2 border-green-200 rounded-lg hover:border-green-400 focus:border-green-500"
                      size="large"
                      placeholder="Interest amount"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Nominee Details Table */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-purple-800 mb-4 border-b border-purple-200 pb-2">
                Nominee Details
              </h3>
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={nomineeColumns}
                  dataSource={nomineeData}
                  pagination={false}
                  className="nominee-table"
                  size="large"
                  scroll={{ x: 'max-content' }}
                  locale={{
                    emptyText: (
                      <div className="py-8 text-center">
                        <UserOutlined className="text-3xl text-gray-300 mb-2" />
                        <p className="text-gray-500">No nominee details added yet</p>
                      </div>
                    ),
                  }}
                />
              </div>
            </div>

            {/* Mode of Receipt Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border-2 border-indigo-100">
              <h3 className="text-lg font-bold text-indigo-800 mb-4 border-b border-indigo-200 pb-2">
                Mode Of Receipt
              </h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Payment Mode Radio */}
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

                {/* Cheque Details */}
                <div className="bg-white p-4 rounded-xl border-2 border-gray-200">
                  <h4 className="text-base font-semibold text-gray-700 mb-4 border-b border-gray-200 pb-2">
                    Cheque Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                        className="border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500"
                        size="large"
                        placeholder="Enter cheque number"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700">Bank Bal</label>
                      <div className="text-2xl font-bold text-blue-600 bg-blue-50 p-3 rounded-lg text-center">
                        {bankBalance}
                      </div>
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

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Customer's Bank Name</label>
                    <Input
                      value={customerBankName}
                      onChange={(e) => setCustomerBankName(e.target.value)}
                      className="border-2 border-gray-200 rounded-lg hover:border-indigo-400 focus:border-indigo-500"
                      size="large"
                      placeholder="Enter customer's bank name"
                    />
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
                  Member: <span className="font-semibold text-gray-800">
                    {memberNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Certificate: <span className="font-semibold text-gray-800">
                    {certificateNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Amount: <span className="font-semibold text-gray-800">
                    {depositAmount ? `₹${depositAmount}` : '₹0.00'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Fixed Deposit Receipt Application System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .nominee-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
            color: #166534 !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #bbf7d0 !important;
          }
          
          .nominee-table .ant-table-tbody > tr:hover > td {
            background: #f0fdf4 !important;
          }
          
          .nominee-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 12px 16px !important;
          }
        `
      }} />
    </div>
  );
};

export default FixedDepositReceipt;