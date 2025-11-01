import React, { useState } from 'react';
import type { FC } from 'react';
import { Card, Input, Select, Radio, DatePicker, Table, Typography, Modal, Button } from 'antd';
import { CreditCardOutlined, UserOutlined, BankOutlined, DollarOutlined, CloseOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface LoanPaymentProps {}

interface PaymentEntry {
  key: string;
  srNo: string;
  code: string;
  name: string;
  rp: string;
  amount: number;
}

const LoanPayment: FC<LoanPaymentProps> = () => {
  // Local state for form fields
  const [loanCaseNo, setLoanCaseNo] = useState('');
  const [memberNo, setMemberNo] = useState('');
  const [memberName, setMemberName] = useState('');
  const [sanctionAmount, setSanctionAmount] = useState('');
  const [officeNo, setOfficeNo] = useState('');
  const [subDivision, setSubDivision] = useState('');
  const [hCode, setHCode] = useState('');
  const [hName, setHName] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [narration, setNarration] = useState('');
  const [actualAmount] = useState(0);
  const [bankBalance] = useState(0);
  const [totalReceipt] = useState(0);
  const [totalPayment] = useState(0);
  const [sanctionLoanAmount, setSanctionLoanAmount] = useState('');
  const [noOfInstallments, setNoOfInstallments] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Modal form fields
  const [modalLoanCaseNo, setModalLoanCaseNo] = useState('');
  const [modalLoanType, setModalLoanType] = useState('');
  const [modalMemberNo, setModalMemberNo] = useState('');
  const [modalMemberName, setModalMemberName] = useState('');
  const [modalOfficeNo, setModalOfficeNo] = useState('');
  const [modalSubDivision, setModalSubDivision] = useState('');
  const [modalAppliedAmount, setModalAppliedAmount] = useState('');
  const [modalApplicationDate, setModalApplicationDate] = useState('');
  const [modalBasicPay, setModalBasicPay] = useState('');
  const [modalCurrentBalance, setModalCurrentBalance] = useState('0');
  const [modalShareAmount, setModalShareAmount] = useState('');
  const [modalPurpose, setModalPurpose] = useState('');
  const [modalFormNumber, setModalFormNumber] = useState('0');
  const [modalSurety1Gr, setModalSurety1Gr] = useState('');
  const [modalSurety1Name, setModalSurety1Name] = useState('');
  const [modalSurety1Office, setModalSurety1Office] = useState('');
  const [modalSurety1Division, setModalSurety1Division] = useState('');
  const [modalSurety1LoanBalance, setModalSurety1LoanBalance] = useState('0');
  const [modalSurety2Gr, setModalSurety2Gr] = useState('');
  const [modalSurety2Name, setModalSurety2Name] = useState('');
  const [modalSurety2Office, setModalSurety2Office] = useState('');
  const [modalSurety2Division, setModalSurety2Division] = useState('');
  const [modalSurety2LoanBalance, setModalSurety2LoanBalance] = useState('0');
  const [modalSanctionedAmount, setModalSanctionedAmount] = useState('');
  const [modalSanctionDate, setModalSanctionDate] = useState('');
  const [modalNoOfInstallments, setModalNoOfInstallments] = useState('');
  const [modalRate, setModalRate] = useState('');
  const [modalPenalRate, setModalPenalRate] = useState('');
  const [modalInstallAmount, setModalInstallAmount] = useState('');
  const [modalIntAmount, setModalIntAmount] = useState('');

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleModalSave = () => {
    // Save modal data and close
    setSanctionLoanAmount(modalSanctionedAmount);
    setNoOfInstallments(modalNoOfInstallments);
    closeModal();
  };

  const columns = [
    {
      title: 'SrNo',
      dataIndex: 'srNo',
      key: 'srNo',
      width: '10%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '35%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'R/P',
      dataIndex: 'rp',
      key: 'rp',
      width: '15%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '25%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (amount: number) => `₹${amount.toFixed(2)}`,
    },
  ];

  const data: PaymentEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <CreditCardOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Loan Payment
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Top Section - Loan Case & Installments */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 pb-4 border-b border-gray-200">
              {/* Loan Case No */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border-2 border-purple-100">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-purple-700">
                    Loan Case No
                  </label>
                  <Select
                    value={loanCaseNo}
                    onChange={setLoanCaseNo}
                    className="w-full"
                    size="large"
                    placeholder="Select Loan Case"
                  >
                    <Option value="LC001">LC001</Option>
                    <Option value="LC002">LC002</Option>
                    <Option value="LC003">LC003</Option>
                  </Select>
                </div>
              </div>

              {/* No Of Installments */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-xl border-2 border-blue-100">
                <div className="text-center">
                  <label className="text-sm font-semibold text-blue-700 flex items-center justify-center">
                    No Of Installments / Installment Amount
                    <span className="text-red-500 ml-1 text-lg">*</span>
                  </label>
                  <div className="text-lg font-bold text-blue-600 mt-2">
                    {noOfInstallments || '-'}
                  </div>
                </div>
              </div>

              {/* Sanction Loan Amount */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-100">
                <div className="text-center">
                  <Button
                    type="primary"
                    onClick={openModal}
                    className="w-full bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700"
                    size="large"
                  >
                    Sanction Loan Amount
                  </Button>
                </div>
              </div>
            </div>

            {/* Member Section */}
            <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-6 rounded-xl border-2 border-gray-200 mb-6">
              <div className="flex items-center mb-4">
                <UserOutlined className="text-purple-600 text-lg mr-2" />
                <Text className="text-lg font-bold text-purple-800">Member</Text>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Member Details Row 1 */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">Member No</Text>
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {memberNo || 'MBNo'}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">Sanction Amount</Text>
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {sanctionAmount || 'Amount'}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">Name</Text>
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {memberName || 'Name'}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">Office No</Text>
                    <Input
                      value={officeNo}
                      onChange={(e) => setOfficeNo(e.target.value)}
                      className="border-2 border-gray-200 rounded-lg hover:border-purple-400 focus:border-purple-500"
                      size="large"
                      placeholder="Enter office number"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">SubDivision</Text>
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {subDivision || 'SubDivision'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Head Section */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-gray-700">Head</Text>
                  </div>
                  <div className="space-y-2">
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {hCode || 'HCode'}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                      {hName || 'HName'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mode of Payment Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border-2 border-indigo-100 mb-6">
              <h3 className="text-lg font-bold text-indigo-800 mb-4 border-b border-indigo-200 pb-2">
                Mode Of Payment
              </h3>
              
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

            {/* Payment Entries Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden mb-6">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="loan-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-12 text-center">
                      <div className="bg-green-100 p-8 rounded-xl">
                        <DollarOutlined className="text-4xl text-green-400 mb-4" />
                        <p className="text-green-600 text-lg">No payment entries added yet</p>
                        <p className="text-green-500 text-sm">Add payment details to see them here</p>
                      </div>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Bottom Section - Narration & Totals */}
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

              {/* Totals */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-green-200">
                    <span className="text-sm font-semibold text-green-700">Total Receipt</span>
                    <span className="text-2xl font-bold text-green-600">{totalReceipt}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-green-200">
                    <span className="text-sm font-semibold text-green-700">Total Payment</span>
                    <span className="text-2xl font-bold text-green-600">{totalPayment}</span>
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
                  Loan Case: <span className="font-semibold text-gray-800">
                    {loanCaseNo || 'Not Selected'}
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
              <div className="text-gray-500 text-sm">
                Loan Payment Processing System
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Sanction Loan Case Modal */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={1000}
        centered
        maskClosable={false}
        closable={false}
        className="sanction-loan-modal"
        styles={{
          body: { padding: 0 },
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.7)' }
        }}
      >
        <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4 flex justify-between items-center">
            <Title level={4} className="text-white mb-0 font-bold">
              Sanction Loan case
            </Title>
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={closeModal}
              className="text-white hover:bg-white/20 border-0"
              size="large"
            />
          </div>

          {/* Modal Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* Top Section */}
                <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Loan Case No</Text>
                        <Select
                          value={modalLoanCaseNo}
                          onChange={setModalLoanCaseNo}
                          className="w-full"
                          size="large"
                          placeholder="Select Loan Case"
                        >
                          <Option value="LC001">LC001</Option>
                          <Option value="LC002">LC002</Option>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Member No</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalMemberNo || 'MBNo'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Office No</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalOfficeNo || 'SubDivision'}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Loan Type</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalLoanType || 'Type'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Name</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalMemberName || 'Name'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Details */}
                <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Applied Amount</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalAppliedAmount || 'Amount'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Basic Pay</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalBasicPay || 'Basic'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Current Balance</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalCurrentBalance}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Purpose</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalPurpose || 'Purpose'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Form Number</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalFormNumber}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Application Date</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalApplicationDate || 'AppDate'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Share Amount</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalShareAmount || 'ShareAmount'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Surety Information */}
                <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
                  <h3 className="text-lg font-bold text-purple-800 mb-4 border-b border-purple-200 pb-2">
                    Surety Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Surety 1 */}
                    <div className="space-y-4">
                      <h4 className="text-base font-semibold text-purple-700">Surety 1</h4>
                      <div className="space-y-2">
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety1Gr || 'Gr1'} - {modalSurety1Name || 'Name'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-gray-700">Office No</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety1Division || 'Division'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-gray-700">Loan Balance</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety1LoanBalance}
                        </div>
                      </div>
                    </div>

                    {/* Surety 2 */}
                    <div className="space-y-4">
                      <h4 className="text-base font-semibold text-purple-700">Surety 2</h4>
                      <div className="space-y-2">
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety2Gr || 'Gr2'} - {modalSurety2Name || 'Name'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-gray-700">Office No</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety2Division || 'Division'}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-gray-700">Loan Balance</Text>
                        <div className="text-base font-bold text-blue-600 bg-blue-50 p-2 rounded-lg">
                          {modalSurety2LoanBalance}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Section - Sanction Details */}
                <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Sanctioned Amount</Text>
                        <Input
                          value={modalSanctionedAmount}
                          onChange={(e) => setModalSanctionedAmount(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Enter amount"
                        />
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Rate</Text>
                        <Input
                          value={modalRate}
                          onChange={(e) => setModalRate(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Enter rate"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Sanction Date</Text>
                        <Input
                          value={modalSanctionDate}
                          onChange={(e) => setModalSanctionDate(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Date"
                        />
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Penal Rate</Text>
                        <Input
                          value={modalPenalRate}
                          onChange={(e) => setModalPenalRate(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Enter penal rate"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">No Of Installments</Text>
                        <Input
                          value={modalNoOfInstallments}
                          onChange={(e) => setModalNoOfInstallments(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Enter installments"
                        />
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Install Amt</Text>
                        <Input
                          value={modalInstallAmount}
                          onChange={(e) => setModalInstallAmount(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Install amount"
                        />
                      </div>
                      <div className="space-y-2">
                        <Text className="text-sm font-semibold text-purple-700">Intl. Amt</Text>
                        <Input
                          value={modalIntAmount}
                          onChange={(e) => setModalIntAmount(e.target.value)}
                          className="border-2 border-purple-200 rounded-lg"
                          size="large"
                          placeholder="Interest amount"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Rules & Amount */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="text-sm font-semibold text-purple-700">Rules</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="text-sm font-semibold text-purple-700">Amount</div>
                    </div>
                  </div>
                  <div className="bg-gray-100 h-64 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <Text className="text-gray-500">Rules and Amount details</Text>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
              <Button
                onClick={closeModal}
                size="large"
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleModalSave}
                size="large"
                className="px-6 bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700"
              >
                Save & Close
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <style dangerouslySetInnerHTML={{
        __html: `
        .loan-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
          color: #6b46c1 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #c4b5fd !important;
        }
        
        .loan-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .loan-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px 16px !important;
        }

        .sanction-loan-modal .ant-modal-content {
          border-radius: 0 !important;
          overflow: hidden;
        }
        `
      }} />
    </div>
  );
};

export default LoanPayment;