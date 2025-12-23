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
    const handleMemberSelected = (memberData: any) => {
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
      window.electronAPI.openNewWindow('/reports/member-ledger/member-lookup');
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
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {contributionsData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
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

              <div className="flex-1 p-4 overflow-auto">
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-green-50 border-green-200">
                        <Text className="block text-xs text-slate-500 uppercase">Total Credits</Text>
                        <Text className="block text-2xl font-bold text-green-600">
                          ₹{contributionsData.summary.totalCredits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-red-50 border-red-200">
                        <Text className="block text-xs text-slate-500 uppercase">Total Debits</Text>
                        <Text className="block text-2xl font-bold text-red-600">
                          ₹{contributionsData.summary.totalDebits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card className="text-center bg-blue-50 border-blue-200">
                        <Text className="block text-xs text-slate-500 uppercase">Net Amount</Text>
                        <Text className="block text-2xl font-bold text-blue-600">
                          ₹{(contributionsData.summary.totalCredits - contributionsData.summary.totalDebits).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Card>
                    </Col>
                  </Row>

                  {/* Loan Contributions Details */}
                  {contributionsData.loanContributions.map((contribution, index) => (
                    <Card key={index} className="shadow-sm">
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

                      <Divider />

                      {/* Transactions Table */}
                      <Table
                        columns={transactionColumns}
                        dataSource={contribution.transactions}
                        rowKey={(record, index) => `${index}`}
                        pagination={false}
                        size="small"
                        scroll={{ x: 600 }}
                      />
                    </Card>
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