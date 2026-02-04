import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider, Table, DatePicker } from 'antd';
import { BankOutlined, PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface LoanContributionsData {
  memberNo: string;
  memberName: string;
  address: string;
  fromDate: string;
  toDate: string;
  loanContributions: Array<{
    loanDetails: {
      loanType: string;
      loanCaseNo: string;
      loanAmount: number;
      disbursementDate: string;
      interestRate: number;
      numberOfInstallments: number;
      installmentAmount: number;
      outstandingBalance: number;
      purpose: string;
    };
    transactions: Array<{
      transactionDate: string;
      transactionType: string;
      transactionAmount: number;
      narration: string;
      voucherNo: string;
    }>;
  }>;
  totalTransactions: number;
  summary: {
    totalDebits: number;
    totalCredits: number;
  };
}

const LoanContributionsRegister: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState(dayjs().subtract(1, 'month'));
  const [toDate, setToDate] = useState(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [contributionsData, setContributionsData] = useState<LoanContributionsData | null>(null);

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [LOAN-CONTRIBUTIONS] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setMemberNumber(memberData.memberNo);
        if (memberData.name) setMemberName(memberData.name);
      }
    };

    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, []);

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleMemberNoChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    setMemberName(''); // Clear member name when number changes
  };

  const handleGenerate = async () => {
    if (!memberNumber.trim()) {
      message.error('Please enter member number');
      return;
    }

    setLoading(true);
    setContributionsData(null);
    try {
      const requestData = {
        memberNo: memberNumber.trim(),
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType: outputType
      };

      const response = await apiService.getLoanContributionsRegister(requestData);

      if (response.success && response.data) {
        setContributionsData(response.data);
        setMemberName(response.data.memberName);
        message.success('Loan Contributions Register generated successfully');
        
        // Handle print output
        if (outputType === 'printer') {
          setTimeout(() => {
            handlePrint();
          }, 500); // Small delay to ensure data is rendered
        }
      } else {
        message.error(response.error || 'Failed to generate loan contributions register');
      }
    } catch (error) {
      console.error('Loan Contributions Register Error:', error);
      message.error('Failed to generate loan contributions register');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('loan-contributions-print-area');
    if (!printContent) {
      message.error('Print content not found');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error('Unable to open print window. Please check popup blocker.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Loan Contributions Register - ${memberName || memberNumber}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
              .no-print { display: none !important; }
              .print-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
              .print-member-info { margin-bottom: 15px; }
              .print-summary { display: flex; justify-content: space-around; margin: 15px 0; }
              .print-summary-card { text-align: center; border: 1px solid #ccc; padding: 10px; margin: 5px; }
              .print-loan-section { margin-bottom: 20px; page-break-inside: avoid; }
              .print-loan-header { background-color: #f5f5f5; padding: 10px; border: 1px solid #ddd; margin-bottom: 10px; }
              .print-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
              .print-table th, .print-table td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
              .print-table th { background-color: #f5f5f5; font-weight: bold; }
              .print-amount { text-align: right; }
              .page-break { page-break-before: always; }
            }
            @page { size: A4 portrait; margin: 1cm; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const transactionColumns = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      render: (date: string) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: 'Type',
      dataIndex: 'transactionType',
      key: 'transactionType',
      render: (type: string) => (
        <Tag color={type === 'DR' ? 'red' : 'green'}>{type === 'DR' ? 'Debit' : 'Credit'}</Tag>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'transactionAmount',
      key: 'transactionAmount',
      render: (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
    },
    {
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <style jsx>{`
        @media print {
          .no-print { display: none !important; }
          .print-header { display: block !important; }
          .print-member-info { display: block !important; }
          .print-summary-card { 
            border: 1px solid #ccc !important; 
            margin: 5px !important; 
            padding: 10px !important; 
          }
          .print-loan-section { 
            page-break-inside: avoid; 
            margin-bottom: 20px !important; 
          }
          .print-loan-header { 
            background-color: #f5f5f5 !important; 
            border: 1px solid #ddd !important; 
          }
          .ant-table { 
            font-size: 11px !important; 
          }
          .ant-table-thead > tr > th { 
            background-color: #f5f5f5 !important; 
            border: 1px solid #ddd !important; 
          }
          .ant-table-tbody > tr > td { 
            border: 1px solid #ddd !important; 
          }
        }
        @page { 
          size: A4 portrait; 
          margin: 1cm; 
        }
      `}</style>
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-50 p-2 rounded-lg">
              <DollarOutlined className="text-indigo-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>6. LOAN CONTRIBUTIONS REGISTER</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>View loan contribution transactions</Text>
            </div>
          </div>
          <Tag color="indigo" className="rounded-full border-0 bg-indigo-50 text-indigo-600 font-bold px-4 py-0.5">CONTRIBUTIONS</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Member Number</Text>
                <div className="flex">
                  <Input
                    value={memberNumber}
                    onChange={(e) => handleMemberNoChange(e.target.value)}
                    className="h-9 rounded-r-none flex-1"
                    placeholder="Enter member number"
                    prefix={<UserOutlined className="text-slate-400" />}
                  />
                  <Button
                    onClick={handleMemberLookup}
                    className="h-9 rounded-l-none border-l-0"
                    icon={<SearchOutlined />}
                    title="Open Member Lookup"
                  />
                </div>
                {memberName && (
                  <div className="text-xs text-green-600 font-medium">
                    Member: {memberName}
                  </div>
                )}
              </div>
            </Col>

            <Col xs={24} sm={12} md={5} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">From Date</Text>
                <DatePicker
                  value={fromDate}
                  onChange={(date) => setFromDate(date || dayjs())}
                  format="DD-MMM-YYYY"
                  className="w-full h-9"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={5} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">To Date</Text>
                <DatePicker
                  value={toDate}
                  onChange={(date) => setToDate(date || dayjs())}
                  format="DD-MMM-YYYY"
                  className="w-full h-9"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Output Type</Text>
                <Select
                  value={outputType}
                  onChange={setOutputType}
                  className="w-full h-9"
                  placeholder="Select output type"
                >
                  <Option value="screen">Screen</Option>
                  <Option value="printer">Printer</Option>
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={24} md={4} lg={4}>
              <Space>
                <Button
                  type="primary"
                  block
                  icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                  onClick={handleGenerate}
                  loading={loading}
                  className="bg-indigo-600 h-9 rounded font-bold shadow-sm"
                >
                  GENERATE
                </Button>
                {contributionsData && (
                  <Button
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    className="h-9 rounded"
                    title="Print Report"
                  />
                )}
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {contributionsData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center no-print">
                <Space>
                  <SafetyOutlined className="text-indigo-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">
                    Loan Contributions - {dayjs(contributionsData.fromDate).format('DD-MMM-YYYY')} to {dayjs(contributionsData.toDate).format('DD-MMM-YYYY')}
                  </Text>
                </Space>
                <Text className="text-xs text-slate-500">
                  {contributionsData.totalTransactions} transaction(s)
                </Text>
              </div>

              {/* Print-optimized content */}
              <div id="loan-contributions-print-area" className="flex-1 p-4 overflow-auto">
                {/* Print Header */}
                <div className="print-header" style={{ display: 'none' }}>
                  <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>LOAN CONTRIBUTIONS REGISTER</h1>
                  <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    Period: {dayjs(contributionsData.fromDate).format('DD-MMM-YYYY')} to {dayjs(contributionsData.toDate).format('DD-MMM-YYYY')}
                  </p>
                </div>

                {/* Print Member Info */}
                <div className="print-member-info" style={{ display: 'none' }}>
                  <p><strong>Member No:</strong> {contributionsData.memberNo}</p>
                  <p><strong>Member Name:</strong> {contributionsData.memberName}</p>
                  <p><strong>Address:</strong> {contributionsData.address}</p>
                </div>

                <div className="space-y-6">
                  {/* Summary Cards */}
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-green-50 border-green-200 print-summary-card">
                        <Text className="block text-xs text-slate-500 uppercase">Total Credits</Text>
                        <Text className="block text-2xl font-bold text-green-600">
                          ₹{contributionsData.summary.totalCredits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-red-50 border-red-200 print-summary-card">
                        <Text className="block text-xs text-slate-500 uppercase">Total Debits</Text>
                        <Text className="block text-2xl font-bold text-red-600">
                          ₹{contributionsData.summary.totalDebits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-blue-50 border-blue-200 print-summary-card">
                        <Text className="block text-xs text-slate-500 uppercase">Net Amount</Text>
                        <Text className="block text-2xl font-bold text-blue-600">
                          ₹{(contributionsData.summary.totalCredits - contributionsData.summary.totalDebits).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                  </Row>

                  {/* Loan Contributions Details */}
                  {contributionsData.loanContributions.map((contribution, index) => (
                    <div key={index} className="print-loan-section">
                      <Card className="shadow-sm">
                        <div className="print-loan-header">
                          <Title level={5} className="text-indigo-600 mb-4">
                            {contribution.loanDetails.loanType} - Case No: {contribution.loanDetails.loanCaseNo}
                          </Title>
                          
                          {/* Loan Details */}
                          <Row gutter={[16, 8]} className="mb-4">
                            <Col xs={24} sm={12} md={6}>
                              <Text className="block text-xs text-slate-500 uppercase">Loan Amount</Text>
                              <Text className="block font-semibold">
                                ₹{contribution.loanDetails.loanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </Text>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <Text className="block text-xs text-slate-500 uppercase">Interest Rate</Text>
                              <Text className="block font-semibold">{contribution.loanDetails.interestRate}%</Text>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <Text className="block text-xs text-slate-500 uppercase">Installment Amount</Text>
                              <Text className="block font-semibold">
                                ₹{contribution.loanDetails.installmentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </Text>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <Text className="block text-xs text-slate-500 uppercase">Outstanding Balance</Text>
                              <Text className="block font-semibold text-red-600">
                                ₹{contribution.loanDetails.outstandingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </Text>
                            </Col>
                          </Row>
                        </div>

                        <Divider />

                        {/* Transactions Table */}
                        <Table
                          columns={transactionColumns}
                          dataSource={contribution.transactions}
                          rowKey={(record, index) => `${index}`}
                          pagination={false}
                          size="small"
                          scroll={{ x: 600 }}
                          className="print-table"
                        />
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <DollarOutlined style={{ fontSize: 32 }} className="text-indigo-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Register Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number and date range to view contributions</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-indigo-50 text-indigo-600">Loan Transactions</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-indigo-50 text-indigo-600">Contribution Register</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoanContributionsRegister;
