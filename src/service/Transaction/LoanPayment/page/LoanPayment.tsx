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
} from "antd";
import { UserOutlined, DollarOutlined } from "@ant-design/icons";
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
      render: (amount: number) => `â‚¹${amount.toFixed(2)}`,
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
                onChange={setLoanCaseNo}
                className="w-full"
                placeholder="Select Loan Case"
              >
                <Option value="LC001">LC001</Option>
                <Option value="LC002">LC002</Option>
                <Option value="LC003">LC003</Option>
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
              onClick={openModal}
              className="w-full bg-green-600 hover:bg-green-700 border-green-600"
            >
              Sanction Loan Amount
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
          <div className="text-gray-500 text-xs">
            Loan Payment Processing System
          </div>
        </div>
      </div>

      {/* Sanction Loan Case Modal */}
      <Modal
        title={
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-800">Sanction Loan Case</span>
          </div>
        }
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={900}
        centered
        maskClosable={false}
        className="sanction-loan-modal"
        styles={{
          body: { padding: "16px" },
          mask: { backgroundColor: "rgba(0, 0, 0, 0.4)" },
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-3">
            {/* Top Section */}
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Loan Case No
                    </Text>
                    <Select
                      value={modalLoanCaseNo}
                      onChange={setModalLoanCaseNo}
                      className="w-full"
                      placeholder="Select Loan Case"
                    >
                      <Option value="LC001">LC001</Option>
                      <Option value="LC002">LC002</Option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Member No
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalMemberNo || "MBNo"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Office No
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalOfficeNo || "SubDivision"}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Loan Type
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalLoanType || "Type"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Name
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalMemberName || "Name"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Member Details */}
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Applied Amount
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalAppliedAmount || "Amount"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Basic Pay
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalBasicPay || "Basic"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Current Balance
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalCurrentBalance}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Purpose
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalPurpose || "Purpose"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Form Number
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalFormNumber}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Application Date
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalApplicationDate || "AppDate"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Share Amount
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalShareAmount || "ShareAmount"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Surety Information */}
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <h3 className="text-sm font-bold text-purple-800 mb-3 border-b border-purple-200 pb-1">
                Surety Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Surety 1 */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-purple-700">
                    Surety 1
                  </h4>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety1Gr || "Gr1"} - {modalSurety1Name || "Name"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-gray-700">
                      Office No
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety1Division || "Division"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-gray-700">
                      Loan Balance
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety1LoanBalance}
                    </div>
                  </div>
                </div>

                {/* Surety 2 */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-purple-700">
                    Surety 2
                  </h4>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety2Gr || "Gr2"} - {modalSurety2Name || "Name"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-gray-700">
                      Office No
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety2Division || "Division"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-gray-700">
                      Loan Balance
                    </Text>
                    <div className="text-sm font-bold text-blue-600 bg-white p-2 rounded border border-blue-100">
                      {modalSurety2LoanBalance}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section - Sanction Details */}
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Sanctioned Amount
                    </Text>
                    <Input
                      value={modalSanctionedAmount}
                      onChange={(e) => setModalSanctionedAmount(e.target.value)}
                      className="rounded"
                      placeholder="Enter amount"
                    />
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Rate
                    </Text>
                    <Input
                      value={modalRate}
                      onChange={(e) => setModalRate(e.target.value)}
                      className="rounded"
                      placeholder="Enter rate"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Sanction Date
                    </Text>
                    <Input
                      value={modalSanctionDate}
                      onChange={(e) => setModalSanctionDate(e.target.value)}
                      className="rounded"
                      placeholder="Date"
                    />
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Penal Rate
                    </Text>
                    <Input
                      value={modalPenalRate}
                      onChange={(e) => setModalPenalRate(e.target.value)}
                      className="rounded"
                      placeholder="Enter penal rate"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      No Of Installments
                    </Text>
                    <Input
                      value={modalNoOfInstallments}
                      onChange={(e) => setModalNoOfInstallments(e.target.value)}
                      className="rounded"
                      placeholder="Enter installments"
                    />
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Install Amt
                    </Text>
                    <Input
                      value={modalInstallAmount}
                      onChange={(e) => setModalInstallAmount(e.target.value)}
                      className="rounded"
                      placeholder="Install amount"
                    />
                  </div>
                  <div className="space-y-1">
                    <Text className="text-xs font-semibold text-purple-700">
                      Intl. Amt
                    </Text>
                    <Input
                      value={modalIntAmount}
                      onChange={(e) => setModalIntAmount(e.target.value)}
                      className="rounded"
                      placeholder="Interest amount"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Rules & Amount */}
          <div className="space-y-3">
            <div className="bg-slate-50 p-3 rounded border border-slate-200 h-full">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="text-center p-2 bg-white rounded border border-purple-200">
                  <div className="text-xs font-semibold text-purple-700">
                    Rules
                  </div>
                </div>
                <div className="text-center p-2 bg-white rounded border border-purple-200">
                  <div className="text-xs font-semibold text-purple-700">
                    Amount
                  </div>
                </div>
              </div>
              <div className="bg-white h-64 rounded border-2 border-dashed border-slate-300 flex items-center justify-center">
                <Text className="text-gray-400 text-xs">
                  Rules and Amount details
                </Text>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 mt-3">
          <Button onClick={closeModal} className="px-4">
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleModalSave}
            className="px-4 bg-green-600 hover:bg-green-700 border-green-600"
          >
            Save & Close
          </Button>
        </div>
      </Modal>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .loan-table .ant-table-thead > tr > th {
          background: #f0fdf4 !important;
          color: #166534 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #bbf7d0 !important;
        }
        
        .loan-table .ant-table-tbody > tr:hover > td {
          background: #f0fdf4 !important;
        }
        
        .loan-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
        }
        `,
        }}
      />
    </div>
  );
};

export default LoanPayment;
