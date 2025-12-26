import { useState, useEffect } from "react";
import type { FC } from "react";
import {
  Input,
  Select,
  Button,
  Typography,
  message,
  Card,
  Row,
  Col,
  Divider,
  Space,
  Tag,
} from "antd";
import {
  CheckCircleOutlined,
  DollarOutlined,
  UserOutlined,
  BankOutlined,
  CalendarOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Text, Title } = Typography;
const { Option } = Select;

interface LoanSanctionProps {}

interface LoanCase {
  loanCaseNo: string;
  memberNo: string;
  memberName: string;
  loanType: string;
  appliedAmount: number;
  applicationDate: string;
  officeNo: string;
  officeName: string;
}

const LoanSanction: FC<LoanSanctionProps> = () => {
  // State for loan cases and selection
  const [loanCases, setLoanCases] = useState<LoanCase[]>([]);
  const [selectedLoanCase, setSelectedLoanCase] = useState<string>("");
  const [isLoadingCases, setIsLoadingCases] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Loan details state (read-only)
  const [loanDetails, setLoanDetails] = useState({
    loanCaseNo: "",
    loanType: "",
    memberNo: "",
    memberName: "",
    officeNo: "",
    officeName: "",
    appliedAmount: "",
    applicationDate: "",
    basicPay: "",
    currentBalance: "0",
    shareAmount: "",
    purpose: "",
    formNumber: "0",
    // Surety information
    surety1Gr: "",
    surety1Name: "",
    surety1Office: "",
    surety1LoanBalance: "0",
    surety2Gr: "",
    surety2Name: "",
    surety2Office: "",
    surety2LoanBalance: "0",
  });

  // Sanction details state (editable)
  const [sanctionDetails, setSanctionDetails] = useState({
    sanctionedAmount: "",
    sanctionDate: dayjs().format("DD-MM-YYYY"),
    rate: "12.5",
    penalRate: "2.0",
    noOfInstallments: "60",
    installmentAmount: "",
    interestAmount: "",
  });

  // Fetch pending loan cases on component mount
  useEffect(() => {
    fetchPendingLoanCases();
  }, []);

  // Auto-calculate installment amount when sanctioned amount or installments change
  useEffect(() => {
    if (sanctionDetails.sanctionedAmount && sanctionDetails.noOfInstallments) {
      const amount = parseFloat(sanctionDetails.sanctionedAmount);
      const installments = parseInt(sanctionDetails.noOfInstallments);
      if (amount > 0 && installments > 0) {
        const installmentAmount = Math.round(amount / installments);
        setSanctionDetails(prev => ({
          ...prev,
          installmentAmount: installmentAmount.toString()
        }));
      }
    }
  }, [sanctionDetails.sanctionedAmount, sanctionDetails.noOfInstallments]);

  const fetchPendingLoanCases = async () => {
    setIsLoadingCases(true);
    try {
      console.log('🔍 Fetching pending loan cases for sanction...');
      const response = await fetch('http://localhost:3001/api/v1/members/loans/pending');
      
      if (response.ok) {
        const result = await response.json();
        const loans = Array.isArray(result) ? result : (result.data || []);
        
        // Filter only non-sanctioned loans
        const pendingLoans = loans.filter((loan: any) => !loan.sanctioned);
        
        setLoanCases(pendingLoans);
        console.log(`✅ Found ${pendingLoans.length} pending loan cases`);
      } else {
        throw new Error('Failed to fetch loan cases');
      }
    } catch (error) {
      console.error('❌ Error fetching loan cases:', error);
      message.error('Failed to load loan cases');
      setLoanCases([]);
    } finally {
      setIsLoadingCases(false);
    }
  };

  const handleLoanCaseChange = async (caseNo: string) => {
    setSelectedLoanCase(caseNo);
    
    if (!caseNo) {
      // Reset details if no case selected
      setLoanDetails({
        loanCaseNo: "",
        loanType: "",
        memberNo: "",
        memberName: "",
        officeNo: "",
        officeName: "",
        appliedAmount: "",
        applicationDate: "",
        basicPay: "",
        currentBalance: "0",
        shareAmount: "",
        purpose: "",
        formNumber: "0",
        surety1Gr: "",
        surety1Name: "",
        surety1Office: "",
        surety1LoanBalance: "0",
        surety2Gr: "",
        surety2Name: "",
        surety2Office: "",
        surety2LoanBalance: "0",
      });
      setSanctionDetails(prev => ({
        ...prev,
        sanctionedAmount: "",
        installmentAmount: "",
        interestAmount: "",
      }));
      return;
    }
    
    setIsLoadingDetails(true);
    try {
      console.log(`📋 Loading details for loan case: ${caseNo}`);
      const response = await fetch(`http://localhost:3001/api/v1/members/loans/case/${caseNo}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Loaded loan details:', data);
        
        // Update loan details
        setLoanDetails({
          loanCaseNo: data.loanCaseNo || caseNo,
          loanType: data.loanType || "",
          memberNo: data.memberNo || "",
          memberName: data.memberName || "",
          officeNo: data.officeNo || "",
          officeName: data.officeName || "",
          appliedAmount: data.appliedAmount || "",
          applicationDate: data.applicationDate || "",
          basicPay: data.basicPay || "",
          currentBalance: data.currentBalance || "0",
          shareAmount: data.shareAmount || "",
          purpose: data.purpose || "",
          formNumber: data.formNumber || "0",
          surety1Gr: data.surety1 || "",
          surety1Name: data.surety1Name || "",
          surety1Office: data.surety1Office || "",
          surety1LoanBalance: data.surety1LoanBalance || "0",
          surety2Gr: data.surety2 || "",
          surety2Name: data.surety2Name || "",
          surety2Office: data.surety2Office || "",
          surety2LoanBalance: data.surety2LoanBalance || "0",
        });
        
        // Set default sanctioned amount to applied amount
        setSanctionDetails(prev => ({
          ...prev,
          sanctionedAmount: data.appliedAmount || "",
        }));
        
      } else {
        throw new Error('Failed to load loan details');
      }
    } catch (error) {
      console.error('❌ Error loading loan details:', error);
      message.error('Failed to load loan details');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleSanctionSave = async () => {
    // Validation
    if (!selectedLoanCase) {
      message.error('Please select a loan case');
      return;
    }
    
    if (!sanctionDetails.sanctionedAmount || parseFloat(sanctionDetails.sanctionedAmount) <= 0) {
      message.error('Please enter a valid sanctioned amount');
      return;
    }
    
    if (!sanctionDetails.noOfInstallments || parseInt(sanctionDetails.noOfInstallments) <= 0) {
      message.error('Please enter valid number of installments');
      return;
    }

    setIsSaving(true);
    try {
      const sanctionData = {
        sanctionedAmount: parseFloat(sanctionDetails.sanctionedAmount),
        sanctionDate: sanctionDetails.sanctionDate,
        noOfInstallments: parseInt(sanctionDetails.noOfInstallments),
        rate: parseFloat(sanctionDetails.rate),
        penalRate: parseFloat(sanctionDetails.penalRate),
        installmentAmount: parseFloat(sanctionDetails.installmentAmount),
      };
      
      console.log('💾 Saving sanction data:', sanctionData);
      
      const response = await fetch(
        `http://localhost:3001/api/v1/members/loans/sanction/${selectedLoanCase}`,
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
        console.log('✅ Sanction saved successfully:', result);
        
        message.success(`✅ Loan Case ${selectedLoanCase} sanctioned successfully!`);
        
        // Send success message to parent window if opened from loan payment
        if (window.electronAPI) {
          window.electronAPI.send('loan-sanctioned', {
            loanCaseNo: selectedLoanCase,
            sanctionedAmount: sanctionDetails.sanctionedAmount,
            memberName: loanDetails.memberName,
          });
        }
        
        // Refresh loan cases
        await fetchPendingLoanCases();
        
        // Reset selection
        setSelectedLoanCase("");
        
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save sanction');
      }
    } catch (error: any) {
      console.error('❌ Error saving sanction:', error);
      message.error(`Failed to save sanction: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '₹0' : `₹${num.toLocaleString('en-IN')}`;
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-2 rounded-full">
              <CheckCircleOutlined className="text-green-600 text-xl" />
            </div>
            <div>
              <Title level={4} className="mb-0 text-gray-800">
                Loan Sanction
              </Title>
              <Text className="text-gray-500 text-sm">
                Review and approve loan applications
              </Text>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Tag color="blue">{loanCases.length} Pending Cases</Tag>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={handleSanctionSave}
              disabled={!selectedLoanCase || isSaving}
              loading={isSaving}
              className="bg-green-600 hover:bg-green-700 border-green-600"
            >
              {isSaving ? 'Sanctioning...' : 'Sanction Loan'}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-auto">
        <Row gutter={[16, 16]}>
          {/* Left Column - Loan Selection & Details */}
          <Col span={16}>
            {/* Loan Case Selection */}
            <Card 
              title={
                <Space>
                  <FileTextOutlined className="text-blue-600" />
                  <span>Select Loan Case</span>
                </Space>
              }
              className="mb-4"
            >
              <Select
                value={selectedLoanCase}
                onChange={handleLoanCaseChange}
                className="w-full"
                placeholder="Select a loan case to sanction"
                loading={isLoadingCases}
                size="large"
                showSearch
                filterOption={(input, option) =>
                  (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {loanCases.map((loan) => (
                  <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                    <div className="flex justify-between items-center">
                      <span>
                        <strong>{loan.loanCaseNo}</strong> - {loan.memberName}
                      </span>
                      <span className="text-gray-500">
                        {loan.loanType} | {formatCurrency(loan.appliedAmount)}
                      </span>
                    </div>
                  </Option>
                ))}
              </Select>
            </Card>

            {/* Loan Details */}
            {selectedLoanCase && (
              <Card
                title={
                  <Space>
                    <UserOutlined className="text-purple-600" />
                    <span>Loan Application Details</span>
                    <Tag color="processing">{loanDetails.loanType}</Tag>
                  </Space>
                }
                loading={isLoadingDetails}
                className="mb-4"
              >
                <Row gutter={[16, 16]}>
                  <Col span={8}>
                    <div className="space-y-3">
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Member No</Text>
                        <Text className="text-sm font-bold text-blue-600">{loanDetails.memberNo}</Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Applied Amount</Text>
                        <Text className="text-lg font-bold text-green-600">
                          {formatCurrency(loanDetails.appliedAmount)}
                        </Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Basic Pay</Text>
                        <Text className="text-sm font-bold text-gray-800">
                          {formatCurrency(loanDetails.basicPay)}
                        </Text>
                      </div>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div className="space-y-3">
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Member Name</Text>
                        <Text className="text-sm font-bold text-blue-600">{loanDetails.memberName}</Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Application Date</Text>
                        <Text className="text-sm font-bold text-gray-800">
                          {loanDetails.applicationDate ? dayjs(loanDetails.applicationDate).format('DD-MMM-YYYY') : '-'}
                        </Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Current Balance</Text>
                        <Text className="text-sm font-bold text-gray-800">
                          {formatCurrency(loanDetails.currentBalance)}
                        </Text>
                      </div>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div className="space-y-3">
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Office</Text>
                        <Text className="text-sm font-bold text-blue-600">
                          {loanDetails.officeNo} - {loanDetails.officeName}
                        </Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Purpose</Text>
                        <Text className="text-sm font-bold text-gray-800">{loanDetails.purpose || '-'}</Text>
                      </div>
                      <div>
                        <Text className="text-xs font-semibold text-gray-600 block">Share Amount</Text>
                        <Text className="text-sm font-bold text-gray-800">
                          {formatCurrency(loanDetails.shareAmount)}
                        </Text>
                      </div>
                    </div>
                  </Col>
                </Row>

                {/* Surety Information */}
                {(loanDetails.surety1Gr || loanDetails.surety2Gr) && (
                  <>
                    <Divider orientation="left" className="text-sm">Surety Information</Divider>
                    <Row gutter={[16, 8]}>
                      {loanDetails.surety1Gr && (
                        <Col span={12}>
                          <div className="bg-gray-50 p-3 rounded border">
                            <Text className="text-xs font-semibold text-gray-600 block">Surety 1</Text>
                            <Text className="text-sm font-bold text-gray-800">
                              {loanDetails.surety1Gr} - {loanDetails.surety1Name}
                            </Text>
                            <div className="mt-1 text-xs text-gray-600">
                              Office: {loanDetails.surety1Office} | Balance: {formatCurrency(loanDetails.surety1LoanBalance)}
                            </div>
                          </div>
                        </Col>
                      )}
                      {loanDetails.surety2Gr && (
                        <Col span={12}>
                          <div className="bg-gray-50 p-3 rounded border">
                            <Text className="text-xs font-semibold text-gray-600 block">Surety 2</Text>
                            <Text className="text-sm font-bold text-gray-800">
                              {loanDetails.surety2Gr} - {loanDetails.surety2Name}
                            </Text>
                            <div className="mt-1 text-xs text-gray-600">
                              Office: {loanDetails.surety2Office} | Balance: {formatCurrency(loanDetails.surety2LoanBalance)}
                            </div>
                          </div>
                        </Col>
                      )}
                    </Row>
                  </>
                )}
              </Card>
            )}
          </Col>

          {/* Right Column - Sanction Details */}
          <Col span={8}>
            <Card
              title={
                <Space>
                  <BankOutlined className="text-green-600" />
                  <span>Sanction Details</span>
                </Space>
              }
              className="h-fit"
            >
              <div className="space-y-4">
                <div>
                  <Text className="text-sm font-semibold text-green-700 block mb-2">
                    Sanctioned Amount *
                  </Text>
                  <Input
                    value={sanctionDetails.sanctionedAmount}
                    onChange={(e) => setSanctionDetails(prev => ({
                      ...prev,
                      sanctionedAmount: e.target.value
                    }))}
                    placeholder="Enter sanctioned amount"
                    prefix={<DollarOutlined className="text-green-600" />}
                    size="large"
                    className="font-bold"
                  />
                </div>

                <div>
                  <Text className="text-sm font-semibold text-green-700 block mb-2">
                    Sanction Date *
                  </Text>
                  <Input
                    value={sanctionDetails.sanctionDate}
                    onChange={(e) => setSanctionDetails(prev => ({
                      ...prev,
                      sanctionDate: e.target.value
                    }))}
                    placeholder="DD-MM-YYYY"
                    prefix={<CalendarOutlined className="text-green-600" />}
                    size="large"
                  />
                </div>

                <Row gutter={[8, 8]}>
                  <Col span={12}>
                    <Text className="text-sm font-semibold text-green-700 block mb-2">
                      Interest Rate % *
                    </Text>
                    <Input
                      value={sanctionDetails.rate}
                      onChange={(e) => setSanctionDetails(prev => ({
                        ...prev,
                        rate: e.target.value
                      }))}
                      placeholder="e.g. 12.5"
                      suffix="%"
                      size="large"
                    />
                  </Col>
                  <Col span={12}>
                    <Text className="text-sm font-semibold text-green-700 block mb-2">
                      Penalty Rate %
                    </Text>
                    <Input
                      value={sanctionDetails.penalRate}
                      onChange={(e) => setSanctionDetails(prev => ({
                        ...prev,
                        penalRate: e.target.value
                      }))}
                      placeholder="e.g. 2.0"
                      suffix="%"
                      size="large"
                    />
                  </Col>
                </Row>

                <div>
                  <Text className="text-sm font-semibold text-green-700 block mb-2">
                    Number of Installments *
                  </Text>
                  <Input
                    value={sanctionDetails.noOfInstallments}
                    onChange={(e) => setSanctionDetails(prev => ({
                      ...prev,
                      noOfInstallments: e.target.value
                    }))}
                    placeholder="e.g. 60"
                    size="large"
                  />
                </div>

                <div>
                  <Text className="text-sm font-semibold text-green-700 block mb-2">
                    Installment Amount (Auto-calculated)
                  </Text>
                  <Input
                    value={sanctionDetails.installmentAmount}
                    onChange={(e) => setSanctionDetails(prev => ({
                      ...prev,
                      installmentAmount: e.target.value
                    }))}
                    placeholder="Per month"
                    prefix={<DollarOutlined className="text-green-600" />}
                    size="large"
                    className="font-bold"
                  />
                </div>

                <div>
                  <Text className="text-sm font-semibold text-green-700 block mb-2">
                    Total Interest Amount
                  </Text>
                  <Input
                    value={sanctionDetails.interestAmount}
                    onChange={(e) => setSanctionDetails(prev => ({
                      ...prev,
                      interestAmount: e.target.value
                    }))}
                    placeholder="Total interest"
                    prefix={<DollarOutlined className="text-green-600" />}
                    size="large"
                  />
                </div>

                {/* Summary */}
                {sanctionDetails.sanctionedAmount && sanctionDetails.installmentAmount && (
                  <div className="bg-green-50 p-3 rounded border border-green-200 mt-4">
                    <Text className="text-sm font-semibold text-green-800 block mb-2">
                      Sanction Summary
                    </Text>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Sanctioned Amount:</span>
                        <span className="font-bold">{formatCurrency(sanctionDetails.sanctionedAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly EMI:</span>
                        <span className="font-bold">{formatCurrency(sanctionDetails.installmentAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tenure:</span>
                        <span className="font-bold">{sanctionDetails.noOfInstallments} months</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Interest Rate:</span>
                        <span className="font-bold">{sanctionDetails.rate}% p.a.</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedLoanCase ? (
              <span>
                Selected: <strong>{selectedLoanCase}</strong> - {loanDetails.memberName}
              </span>
            ) : (
              <span>Please select a loan case to proceed with sanction</span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => window.close()}
              className="text-gray-600"
            >
              Close Window
            </Button>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={handleSanctionSave}
              disabled={!selectedLoanCase || isSaving}
              loading={isSaving}
              className="bg-green-600 hover:bg-green-700 border-green-600"
            >
              {isSaving ? 'Sanctioning...' : 'Sanction Loan'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanSanction;
