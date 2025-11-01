import React, { useCallback, useState } from 'react';
import { Card, Input, Select, Radio, DatePicker, Table, Typography } from 'antd';
import { GiftOutlined, DollarOutlined, CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useDividendForm } from '../hooks/useDividendForm';
import { formatCurrency, formatDate } from '../utils/validation';
import type { PaymentMode, DividendRecord } from '../types/dividend.types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface DividendEntry {
  key: string;
  wrNo: string;
  balance: number;
  rate: number;
  dividend: number;
}

const DividendPayment: React.FC = () => {
  const {
    formData,
    updateField,
    updateChequeDetails,
    addDividendRecord,
    updateDividendRecord,
    removeDividendRecord,
    calculateDividend,
    resetForm,
  } = useDividendForm();

  // Local state for form fields
  const [memberNo, setMemberNo] = useState('');
  const [subDivision, setSubDivision] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [narration, setNarration] = useState('');
  const [actualAmount] = useState(0);
  const [bankBalance] = useState(0);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    // Add form submission logic here
    console.log('Form submitted:', formData);
    alert('Dividend payment submitted successfully!');
  }, [formData]);

  const handleReset = useCallback(() => {
    if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
      resetForm();
    }
  }, [resetForm]);

  const columns = [
    {
      title: 'WR NO',
      dataIndex: 'wrNo',
      key: 'wrNo',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'BALANCE',
      dataIndex: 'balance',
      key: 'balance',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (balance: number) => `₹${balance.toFixed(2)}`,
    },
    {
      title: 'RATE',
      dataIndex: 'rate',
      key: 'rate',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (rate: number) => `${rate.toFixed(2)}%`,
    },
    {
      title: 'DIVIDEND',
      dataIndex: 'dividend',
      key: 'dividend',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (dividend: number) => `₹${dividend.toFixed(2)}`,
    },
  ];

  const data: DividendEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <GiftOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Dividend Payment
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Member Details & Trans Date */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
              <div className="flex-1 space-y-4">
                {/* Member No */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-purple-700 flex items-center">
                    Member No.
                    <span className="text-blue-500 ml-1 text-lg">*</span>
                  </label>
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 max-w-xs"
                    size="large"
                    placeholder="Enter member number"
                  />
                </div>

                {/* Sub Division */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-purple-700 flex items-center">
                    Sub Division
                    <span className="text-blue-500 ml-1 text-lg">*</span>
                  </label>
                  <Input
                    value={subDivision}
                    onChange={(e) => setSubDivision(e.target.value)}
                    className="border-2 border-purple-200 rounded-xl hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 max-w-sm"
                    size="large"
                    placeholder="Enter sub division"
                  />
                </div>
              </div>

              {/* Trans Date */}
              <div className="flex items-center space-x-3">
                <CalendarOutlined className="text-purple-600 text-lg" />
                <Text className="text-sm font-semibold text-purple-700">
                  Trans Date
                </Text>
                <Text className="text-lg font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                  01-Apr-2015
                </Text>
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
                    <div className="text-2xl font-bold text-blue-600">{actualAmount}</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl border-2 border-green-200">
                    <div className="text-sm font-semibold text-green-700 mb-1">Bank Bal</div>
                    <div className="text-2xl font-bold text-green-600">{bankBalance}</div>
                  </div>
                </div>
              </div>

              {/* Cheque Details */}
              <div className="bg-white p-4 rounded-xl border-2 border-gray-200">
                <h4 className="text-base font-semibold text-gray-700 mb-4 border-b border-gray-200 pb-2">
                  Cheque Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              </div>
            </div>

            {/* Dividend Records Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="dividend-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-12 text-center">
                      <DollarOutlined className="text-4xl text-gray-300 mb-4" />
                      <p className="text-gray-500 text-lg">No dividend records added yet</p>
                      <p className="text-gray-400 text-sm">Add dividend details to see them here</p>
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
                  Sub Division: <span className="font-semibold text-gray-800">
                    {subDivision || 'Not Entered'}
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
                Dividend Payment Transaction System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .dividend-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
          color: #6b46c1 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #c4b5fd !important;
        }
        
        .dividend-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .dividend-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px 16px !important;
        }
        `
      }} />
    </div>
  );
};

export default DividendPayment;