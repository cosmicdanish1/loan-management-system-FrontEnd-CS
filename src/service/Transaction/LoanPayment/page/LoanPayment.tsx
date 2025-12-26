import React, { useState } from "react";
import type { FC } from "react";
import {
  Input,
  Select,
  Radio,
  DatePicker,
  Table,
  Typography,
  Modal,
  Button,
  message,
} from "antd";
import { UserOutlined, DollarOutlined, CheckCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Text } = Typography;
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
  const [loanCaseNo, setLoanCaseNo] = useState("");
  const [loanCases, setLoanCases] = useState<any[]>([]);
  const [isLoadingCases, setIsLoadingCases] = useState(false);
  const [memberNo, setMemberNo] = useState("");
  const [memberName, setMemberName] = useState("");
  const [sanctionAmount, setSanctionAmount] = useState("");
  const [officeNo, setOfficeNo] = useState("");
  const [subDivision, setSubDivision] = useState("");
  const [hCode, setHCode] = useState("");
  const [hName, setHName] = useState("");
  const [paymentMode, setPaymentMode] = useState("cash");
  const [chequeDate, setChequeDate] = useState(dayjs("2015-04-01"));
  const [chequeNo, setChequeNo] = useState("");
  const [bankName, setBankName] = useState("");
  const [narration, setNarration] = useState("");
  const [actualAmount] = useState(0);
  const [bankBalance] = useState(0);
  const [totalReceipt] = useState(0);
  const [totalPayment] = useState(0);
  const [sanctionLoanAmount, setSanctionLoanAmount] = useState("");
  const [noOfInstallments, setNoOfInstallments] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch pending loans on component mount
  React.useEffect(() => {
    fetchPendingLoans();
  }, []);

  const fetchPendingLoans = async () => {
    setIsLoadingCases(true);
    try {
      console.log('Fetching pending loans...');
      const response = await fetch('http://localhost:3001/api/v1/members/loans/pending');
      if (response.ok) {
        const result = await response.json();
        // Extract data array from wrapped response
        const loans = Array.isArray(result) ? result : (result.data || []);
        setLoanCases(loans);
        console.log('? Fetched pending loans:', loans.length, 'cases');
      } else {
        console.error('Failed to fetch pending loans');
        setLoanCases([]);
      }
    } catch (error) {
      console.error('Error fetching pending loans:', error);
      setLoanCases([]);
    } finally {
      setIsLoadingCases(false);
    }
  };

  const handleLoanCaseChange = async (caseNo: string) => {
    setLoanCaseNo(caseNo);
    
    if (!caseNo) return;
    
    try {
      console.log('Loading loan details for case:', caseNo);
      const response = await fetch(`http://localhost:3001/api/v1/members/loans/case/${caseNo}`);
      if (response.ok) {
        const loanData = await response.json();
        console.log('? Loaded loan details:', loanData);
        
        // Populate main form fields
        setMemberNo(loanData.memberNo);
        setMemberName(loanData.memberName);
        setSanctionAmount(loanData.appliedAmount);
        setOfficeNo(loanData.officeNo);
        setSubDivision(loanData.subDivision);
        
        // Populate modal fields
        setModalLoanCaseNo(loanData.loanCaseNo);
        setModalLoanType(loanData.loanType);
        setModalMemberNo(loanData.memberNo);
        setModalMemberName(loanData.memberName);
        setModalOfficeNo(loanData.officeNo);
        setModalSubDivision(loanData.subDivision);
        setModalAppliedAmount(loanData.appliedAmount);
        setModalApplicationDate(loanData.applicationDate);
        setModalBasicPay(loanData.basicPay);
        setModalCurrentBalance(loanData.currentBalance);
        setModalShareAmount(loanData.shareAmount);
        setModalPurpose(loanData.purpose);
        setModalFormNumber(loanData.formNumber);
        setModalRate(loanData.rate);
        setModalPenalRate(loanData.penalRate);
        setModalNoOfInstallments(loanData.noOfInstallments);
        setModalInstallAmount(loanData.installmentAmount);
        setModalSanctionedAmount(loanData.sanctionedAmount || loanData.appliedAmount);
        setModalSanctionDate(loanData.sanctionDate || '');
        // Populate surety fields
        setModalSurety1Gr(loanData.surety1Gr || '0');
        setModalSurety1Name(loanData.surety1Name || '');
        setModalSurety1Division(loanData.surety1Office || '');
        setModalSurety1LoanBalance(loanData.surety1LoanBalance || '0');
        setModalSurety2Gr(loanData.surety2Gr || '0');
        setModalSurety2Name(loanData.surety2Name || '');
        setModalSurety2Division(loanData.surety2Office || '');
        setModalSurety2LoanBalance(loanData.surety2LoanBalance || '0');
      } else {
        console.error('Failed to load loan details');
        alert('Failed to load loan details');
      }
    } catch (error) {
      console.error('Error loading loan details:', error);
      alert('Error loading loan details. Please try again.');
    }
  };

  // Modal form fields
  const [modalLoanCaseNo, setModalLoanCaseNo] = useState("");
  const [modalLoanType, setModalLoanType] = useState("");
  const [modalMemberNo, setModalMemberNo] = useState("");
  const [modalMemberName, setModalMemberName] = useState("");
  const [modalOfficeNo, setModalOfficeNo] = useState("");
  const [modalSubDivision, setModalSubDivision] = useState("");
  const [modalAppliedAmount, setModalAppliedAmount] = useState("");
  const [modalApplicationDate, setModalApplicationDate] = useState("");
  const [modalBasicPay, setModalBasicPay] = useState("");
  const [modalCurrentBalance, setModalCurrentBalance] = useState("0");
  const [modalShareAmount, setModalShareAmount] = useState("");
  const [modalPurpose, setModalPurpose] = useState("");
  const [modalFormNumber, setModalFormNumber] = useState("0");
  const [modalSurety1Gr, setModalSurety1Gr] = useState("");
  const [modalSurety1Name, setModalSurety1Name] = useState("");
  const [modalSurety1Office, setModalSurety1Office] = useState("");
  const [modalSurety1Division, setModalSurety1Division] = useState("");
  const [modalSurety1LoanBalance, setModalSurety1LoanBalance] = useState("0");
  const [modalSurety2Gr, setModalSurety2Gr] = useState("");
  const [modalSurety2Name, setModalSurety2Name] = useState("");
  const [modalSurety2Office, setModalSurety2Office] = useState("");
  const [modalSurety2Division, setModalSurety2Division] = useState("");
  const [modalSurety2LoanBalance, setModalSurety2LoanBalance] = useState("0");
  const [modalSanctionedAmount, setModalSanctionedAmount] = useState("");
  const [modalSanctionDate, setModalSanctionDate] = useState("");
  const [modalNoOfInstallments, setModalNoOfInstallments] = useState("");
  const [modalRate, setModalRate] = useState("");
  const [modalPenalRate, setModalPenalRate] = useState("");
  const [modalInstallAmount, setModalInstallAmount] = useState("");
  const [modalIntAmount, setModalIntAmount] = useState("");

  const openSanctionWindow = () => {
    console.log('?? Opening Loan Sanction window...');
    
    if (window.electronAPI) {
      // Open the loan sanction window using the correct method
      window.electronAPI.send('open-window', {
        route: '/loan-sanction'
      });
      
      // Listen for sanction completion
      if (window.electronAPI.on) {
        window.electronAPI.on('loan-sanctioned', (data: any) => {
          console.log('? Loan sanctioned:', data);
          
          // Update the main form with sanctioned details
          if (data.loanCaseNo === loanCaseNo) {
            setSanctionLoanAmount(data.sanctionedAmount);
            message.success(`? Loan Case ${data.loanCaseNo} sanctioned successfully!`);
            
            // Refresh loan cases
            fetchPendingLoans();
          }
        });
      }
    } else {
      console.error('? electronAPI not available');
      alert('Window management not available. Please use the modal instead.');
      setIsModalOpen(true); // Fallback to modal
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleModalSave = async () => {
    try {
      const sanctionData = {
        sanctionedAmount: modalSanctionedAmount,
        sanctionDate: modalSanctionDate,
        noOfInstallments: parseInt(modalNoOfInstallments) || 0,
        rate: parseFloat(modalRate) || 0,
        penalRate: parseFloat(modalPenalRate) || 0,
        installmentAmount: parseFloat(modalInstallAmount) || 0
      };
      
      console.log('Saving sanction data:', sanctionData);
      
      const response = await fetch(
        `http://localhost:3001/api/v1/members/loans/sanction/${modalLoanCaseNo}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(sanctionData)
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        console.log('? Sanction saved:', result);
        
        // Update main form
        setSanctionLoanAmount(modalSanctionedAmount);
        setNoOfInstallments(modalNoOfInstallments);
        
        alert('? Loan sanctioned successfully!');
        closeModal();
        
        // Refresh loan cases
        fetchPendingLoans();
      } else {
        throw new Error('Failed to save sanction');
      }
    } catch (error) {
      console.error('? Error saving sanction:', error);
      alert('? Failed to save sanction. Please try again.');
    }
  };

  const handleSave = async () => {
    try {
      // Validate required fields
      if (!loanCaseNo) {
        alert('? Please select a loan case');
        return;
      }
      
      if (!sanctionLoanAmount || parseFloat(sanctionLoanAmount) <= 0) {
        alert('? Please sanction the loan first');
        return;
      }

      // Prepare voucher data
      const voucherData = {
        loanCaseNo: loanCaseNo,
        amount: parseFloat(sanctionLoanAmount),
        paymentMode: paymentMode.toUpperCase(),
        chequeNo: paymentMode === 'bank' ? chequeNo : null,
        bankName: paymentMode === 'bank' ? bankName : null,
        chequeDate: paymentMode === 'bank' ? chequeDate?.format('YYYY-MM-DD') : null,
        narration: narration || `Loan disbursement for case ${loanCaseNo}`,
        createdBy: 'admin' // You can get this from auth context
      };

      console.log('?? Saving voucher data:', voucherData);

      // Generate voucher
      const response = await fetch('http://localhost:3001/api/v1/members/vouchers/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(voucherData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate voucher: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('? Voucher generated:', result);

      // Show success dialog with print option
      const shouldPrint = window.confirm(
        `? Voucher Generated Successfully!\n\n` +
        `?? Voucher Number: ${result.voucherNo}\n` +
        `?? Amount: ?${parseFloat(sanctionLoanAmount).toLocaleString('en-IN')}\n` +
        `?? Payment Mode: ${paymentMode.toUpperCase()}\n` +
        `${paymentMode === 'bank' ? `?? Bank: ${bankName}\n?? Cheque No: ${chequeNo}\n` : ''}` +
        `\n? Do you want to print the voucher?`
      );

      if (shouldPrint) {
        // TODO: Implement print functionality
        console.log('??? Print voucher:', result.voucherNo);
        alert('??? Print functionality will be implemented next');
      }

      // Refresh the loan cases to update status
      fetchPendingLoans();

    } catch (error: any) {
      console.error('? Error saving voucher:', error);
      alert(`? Failed to generate voucher.\n\nError: ${error.message}`);
    }
  };

  const columns = [
    {
      title: "SrNo",
      dataIndex: "srNo",
      key: "srNo",
      width: "10%",
      className: "bg-purple-50 font-medium text-purple-800",
    },
    {
      title: "Code",
      dataIndex: "code",
      key: "code",
      width: "15%",
      className: "bg-purple-50 font-medium text-purple-800",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "35%",
      className: "bg-purple-50 font-medium text-purple-800",
    },
    {
      title: "R/P",
      dataIndex: "rp",
      key: "rp",
      width: "15%",
      className: "bg-purple-50 font-medium text-purple-800",
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: "25%",
      className: "bg-purple-50 font-medium text-purple-800",
      render: (amount: number) => `?${amount.toFixed(2)}`,
    },
  ];

  const data: PaymentEntry[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Section - Loan Case & Installments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3 pb-3 border-b border-slate-200">
          {/* Loan Case No */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700">
                Loan Case No
              </label>
              <Select
                value={loanCaseNo}
                onChange={handleLoanCaseChange}
                className="w-full"
                placeholder="Select Loan Case"
                loading={isLoadingCases}
              >
                {loanCases.map((loan) => (
                  <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                    {loan.loanCaseNo} - {loan.memberName} ({loan.loanType})
                  </Option>
                ))}
              </Select>
            </div>
          </div>

          {/* No Of Installments */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="text-center">
              <label className="text-xs font-semibold text-blue-700 flex items-center justify-center">
                No Of Installments / Installment Amount
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="text-base font-bold text-blue-600 mt-1">
                {noOfInstallments || "-"}
              </div>
            </div>
          </div>

          {/* Sanction Loan Amount */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm flex items-center justify-center">
            <Button
              type="primary"
              onClick={openSanctionWindow}
              className="w-full bg-green-600 hover:bg-green-700 border-green-600"
              icon={<CheckCircleOutlined />}
            >
              Open Loan Sanction Window
            </Button>
          </div>
        </div>

        {/* Member Section */}
        <div className="bg-white p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <div className="flex items-center mb-3">
            <UserOutlined className="text-purple-600 text-base mr-2" />
            <Text className="text-base font-bold text-purple-800">Member</Text>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Member Details Row 1 */}
            <div className="space-y-3">
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Member No
                </Text>
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {memberNo || "MBNo"}
                </div>
              </div>
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Sanction Amount
                </Text>
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {sanctionAmount || "Amount"}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Name
                </Text>
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {memberName || "Name"}
                </div>
              </div>
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Office No
                </Text>
                <Input
                  value={officeNo}
                  onChange={(e) => setOfficeNo(e.target.value)}
                  className="rounded"
                  placeholder="Enter office number"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  SubDivision
                </Text>
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {subDivision || "SubDivision"}
                </div>
              </div>
            </div>
          </div>

          {/* Head Section */}
          <div className="mt-3 pt-3 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Head
                </Text>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {hCode || "HCode"}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {hName || "HName"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mode of Payment Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <h3 className="text-sm font-bold text-indigo-800 mb-3 border-b border-indigo-200 pb-1">
            Mode Of Payment
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <div className="space-y-3">
              <Radio.Group
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="flex flex-col space-y-2"
              >
                <Radio
                  value="cash"
                  className="text-sm font-semibold text-indigo-700"
                >
                  <span className="ml-2">CASH</span>
                </Radio>
                <Radio
                  value="bank"
                  className="text-sm font-semibold text-indigo-700"
                >
                  <span className="ml-2">BANK</span>
                </Radio>
              </Radio.Group>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-white rounded border border-blue-200 shadow-sm">
                <div className="text-xs font-semibold text-blue-700 mb-1">
                  Actual Amount
                </div>
                <div className="text-xl font-bold text-blue-600">
                  {actualAmount}
                </div>
              </div>
              <div className="text-center p-3 bg-white rounded border border-green-200 shadow-sm">
                <div className="text-xs font-semibold text-green-700 mb-1">
                  Bank Bal
                </div>
                <div className="text-xl font-bold text-green-600">
                  {bankBalance}
                </div>
              </div>
            </div>
          </div>

          {/* Cheque Details */}
          <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
            <h4 className="text-xs font-semibold text-gray-700 mb-3 border-b border-slate-200 pb-1">
              Cheque Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">
                  Date
                </label>
                <DatePicker
                  value={chequeDate}
                  onChange={(date) => setChequeDate(date)}
                  className="w-full rounded"
                  format="DD-MMM-YYYY"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">
                  Cheque No
                </label>
                <Input
                  value={chequeNo}
                  onChange={(e) => setChequeNo(e.target.value)}
                  className="rounded"
                  placeholder="Enter cheque number"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">
                  Bank
                </label>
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
        <div className="bg-white rounded border border-slate-200 overflow-hidden mb-3 shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="loan-table"
            scroll={{ x: "max-content" }}
            locale={{
              emptyText: (
                <div className="py-8 text-center">
                  <div className="bg-green-50 p-3 rounded-full inline-block mb-2">
                    <DollarOutlined className="text-2xl text-green-500" />
                  </div>
                  <p className="text-green-600 text-base">
                    No payment entries added yet
                  </p>
                  <p className="text-green-500 text-xs">
                    Add payment details to see them here
                  </p>
                </div>
              ),
            }}
          />
        </div>

        {/* Bottom Section - Narration & Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Narration */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">
                Narration
              </label>
              <TextArea
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                className="rounded"
                rows={3}
                placeholder="Enter narration details..."
              />
            </div>
          </div>

          {/* Totals */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-white rounded border border-green-200">
                <span className="text-xs font-semibold text-green-700">
                  Total Receipt
                </span>
                <span className="text-xl font-bold text-green-600">
                  {totalReceipt}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 bg-white rounded border border-green-200">
                <span className="text-xs font-semibold text-green-700">
                  Total Payment
                </span>
                <span className="text-xl font-bold text-green-600">
                  {totalPayment}
                </span>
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
              Loan Case:{" "}
              <span className="font-semibold text-gray-800">
                {loanCaseNo || "Not Selected"}
              </span>
            </span>
            <span className="text-gray-400 hidden sm:inline">|</span>
            <span className="text-gray-600">
              Member:{" "}
              <span className="font-semibold text-gray-800">
                {memberNo || "Not Entered"}
              </span>
            </span>
            <span className="text-gray-400 hidden sm:inline">|</span>
            <span className="text-gray-600">
              Mode:{" "}
              <span className="font-semibold text-gray-800 capitalize">
                {paymentMode}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-gray-500 text-xs">
              Loan Payment Processing System
            </div>
            <Button
              type="primary"
              onClick={handleSave}
              disabled={!loanCaseNo || !sanctionLoanAmount}
              className="bg-blue-600 hover:bg-blue-700 border-blue-600"
            >
              ?? Save & Generate Voucher
            </Button>
          </div>
        </div>
      </div>

      {/* Sanction Loan Case Modal */}
      <Modal
        title={<span className="text-sm font-bold text-gray-800">Sanction Loan Case</span>}
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={1000}
        centered
        maskClosable={false}
        className="overflow-hidden"
      >
        <div className="grid grid-cols-3 gap-2">
          {/* Left Column */}
          <div className="col-span-2 space-y-2">
            {/* Top Section - Loan Case Selector */}
            <div className="bg-blue-50 p-2 rounded border border-blue-200">
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div>
                  <Text className="text-[10px] font-semibold text-blue-700">Loan Case No</Text>
                  <Select
                    size="small"
                    value={modalLoanCaseNo}
                    onChange={(value) => {
                      setModalLoanCaseNo(value);
                      handleLoanCaseChange(value);
                    }}
                    className="w-full text-xs"
                    placeholder="Select"
                  >
                    {loanCases.map((loan) => (
                      <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                        {loan.loanCaseNo}
                      </Option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Loan Type</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalLoanType || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Member No</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalMemberNo || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Name</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200 truncate">
                    {modalMemberName || "-"}
                  </div>
                </div>
              </div>
            </div>

            {/* Member Details - Read Only */}
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <h3 className="text-[10px] font-bold text-gray-700 mb-1">Loan Details (Read Only)</h3>
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Office No</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalOfficeNo || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Applied Amount</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalAppliedAmount || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Application Date</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalApplicationDate || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Form Number</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalFormNumber}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Basic Pay</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalBasicPay || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Current Balance</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalCurrentBalance}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Share Amount</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200">
                    {modalShareAmount || "-"}
                  </div>
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-gray-600">Purpose</Text>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200 truncate">
                    {modalPurpose || "-"}
                  </div>
                </div>
              </div>
            </div>

            {/* Surety Information - Read Only */}
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <h3 className="text-[10px] font-bold text-gray-700 mb-1 border-b border-gray-200 pb-1">
                Surety Information (Read Only)
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Surety 1 */}
                <div>
                  <div className="text-[10px] font-semibold text-gray-600 mb-1">Surety 1</div>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200 mb-1 truncate">
                    {modalSurety1Gr || "-"} - {modalSurety1Name || "-"}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div>
                      <Text className="text-[9px] text-gray-600">Office No</Text>
                      <div className="text-[10px] text-gray-700 bg-white p-1 rounded border border-gray-200 truncate">
                        {modalSurety1Division || "-"}
                      </div>
                    </div>
                    <div>
                      <Text className="text-[9px] text-gray-600">Loan Balance</Text>
                      <div className="text-[10px] text-gray-700 bg-white p-1 rounded border border-gray-200">
                        {modalSurety1LoanBalance}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Surety 2 */}
                <div>
                  <div className="text-[10px] font-semibold text-gray-600 mb-1">Surety 2</div>
                  <div className="text-xs font-bold text-gray-700 bg-white p-1 rounded border border-gray-200 mb-1 truncate">
                    {modalSurety2Gr || "-"} - {modalSurety2Name || "-"}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div>
                      <Text className="text-[9px] text-gray-600">Office No</Text>
                      <div className="text-[10px] text-gray-700 bg-white p-1 rounded border border-gray-200 truncate">
                        {modalSurety2Division || "-"}
                      </div>
                    </div>
                    <div>
                      <Text className="text-[9px] text-gray-600">Loan Balance</Text>
                      <div className="text-[10px] text-gray-700 bg-white p-1 rounded border border-gray-200">
                        {modalSurety2LoanBalance}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section - Sanction Details - EDITABLE */}
            <div className="bg-green-50 p-2 rounded border border-green-300">
              <h3 className="text-[10px] font-bold text-green-800 mb-1">?? Sanction Details (Editable Fields)</h3>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Sanctioned Amount *</Text>
                  <Input
                    size="small"
                    value={modalSanctionedAmount}
                    onChange={(e) => setModalSanctionedAmount(e.target.value)}
                    className="text-xs"
                    placeholder="Enter amount"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Sanction Date *</Text>
                  <Input
                    size="small"
                    value={modalSanctionDate}
                    onChange={(e) => setModalSanctionDate(e.target.value)}
                    className="text-xs"
                    placeholder="DD-MM-YYYY"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Rate % *</Text>
                  <Input
                    size="small"
                    value={modalRate}
                    onChange={(e) => setModalRate(e.target.value)}
                    className="text-xs"
                    placeholder="e.g. 10.5"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Penal Rate %</Text>
                  <Input
                    size="small"
                    value={modalPenalRate}
                    onChange={(e) => setModalPenalRate(e.target.value)}
                    className="text-xs"
                    placeholder="e.g. 2"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">No Of Installments *</Text>
                  <Input
                    size="small"
                    value={modalNoOfInstallments}
                    onChange={(e) => setModalNoOfInstallments(e.target.value)}
                    className="text-xs"
                    placeholder="e.g. 12"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Installment Amount *</Text>
                  <Input
                    size="small"
                    value={modalInstallAmount}
                    onChange={(e) => setModalInstallAmount(e.target.value)}
                    className="text-xs"
                    placeholder="Per month"
                  />
                </div>
                <div>
                  <Text className="text-[10px] font-semibold text-green-700">Interest Amount</Text>
                  <Input
                    size="small"
                    value={modalIntAmount}
                    onChange={(e) => setModalIntAmount(e.target.value)}
                    className="text-xs"
                    placeholder="Total interest"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Rules & Amount */}
          <div>
            <div className="bg-slate-50 p-2 rounded border border-slate-200">
              <div className="grid grid-cols-2 gap-1 mb-1">
                <div className="text-center p-1 bg-white rounded border border-purple-200">
                  <div className="text-[10px] font-semibold text-purple-700">Rules</div>
                </div>
                <div className="text-center p-1 bg-white rounded border border-purple-200">
                  <div className="text-[10px] font-semibold text-purple-700">Amount</div>
                </div>
              </div>
              <div className="bg-white h-48 rounded border border-dashed border-slate-300 flex items-center justify-center">
                <Text className="text-gray-400 text-[10px]">Rules & Amount</Text>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 mt-2">
          <Button size="small" onClick={closeModal} className="text-xs">
            Cancel
          </Button>
          <Button
            size="small"
            type="primary"
            onClick={handleModalSave}
            className="text-xs bg-green-600 hover:bg-green-700 border-green-600"
          >
            Save & Close
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default LoanPayment;
