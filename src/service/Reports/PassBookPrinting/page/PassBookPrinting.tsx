import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Table, DatePicker, Checkbox, InputNumber, Descriptions } from 'antd';
import { PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined, BookOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface PassBookData {
  memberDetails: {
    memberNo: string;
    memberName: string;
    address: string;
    membershipDate: string;
  };
  accounts: Array<{
    accountNo: string;
    certificateNo: string;
    accountType: string;
    currentBalance: number;
    interestRate: number;
    openDate: string;
    maturityDate: string;
    status: string;
    transactions: Array<{
      transactionDate: string;
      transactionType: string;
      amount: number;
      narration: string;
      voucherNo: string;
      runningBalance: number;
    }>;
    transactionCount: number;
    totalCredits: number;
    totalDebits: number;
  }>;
  fromDate?: string;
  toDate?: string;
  includeZeroBalance: boolean;
  totalAccounts: number;
  totalTransactions: number;
  generatedAt: string;
}

const PassBookPrinting: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [accountNo, setAccountNo] = useState<string>('');
  const [accountType, setAccountType] = useState<string>('');
  const [fromDate, setFromDate] = useState(dayjs().subtract(1, 'year'));
  const [toDate, setToDate] = useState(dayjs());
  const [includeZeroBalance, setIncludeZeroBalance] = useState(false);
  const [printCopies, setPrintCopies] = useState(1);
  const [outputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [passBookData, setPassBookData] = useState<PassBookData | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string>('');

  const accountTypes = [
    { value: 'F', label: 'Fixed Deposit' },
    { value: 'R', label: 'Recurring Deposit' },
    { value: 'S', label: 'Savings' }
  ];

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [PASSBOOK-PRINTING] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setMemberNo(memberData.memberNo);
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
    setMemberNo(numbersOnly);
    setMemberName(''); // Clear member name when number changes
  };

  const handleGenerate = async () => {
    if (!memberNo.trim()) {
      message.error('Please enter member number');
      return;
    }

    setLoading(true);
    setPassBookData(null);
    try {
      const requestData: any = {
        memberNo: memberNo.trim(),
        includeZeroBalance,
        printCopies: printCopies.toString(),
        outputType
      };

      if (accountNo.trim()) {
        requestData.accountNo = accountNo.trim();
      }

      if (accountType) {
        requestData.accountType = accountType;
      }

      if (fromDate && toDate) {
        requestData.fromDate = fromDate.format('YYYY-MM-DD');
        requestData.toDate = toDate.format('YYYY-MM-DD');
      }

      const response = await apiService.getPassBookPrinting(requestData);

      if (response.success && response.data) {
        setPassBookData(response.data);
        setMemberName(response.data.memberDetails.memberName);
        if (response.data.accounts.length > 0) {
          setSelectedAccount(response.data.accounts[0].accountNo);
        }
        message.success('PassBook data loaded successfully');
      } else {
        message.error(response.error || 'Failed to load passbook data');
      }
    } catch (error) {
      console.error('PassBook Printing Error:', error);
      message.error('Failed to load passbook data');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!passBookData) {
      message.warning('No passbook data to print');
      return;
    }

    const selectedAccountData = passBookData.accounts.find(acc => acc.accountNo === selectedAccount);
    if (!selectedAccountData) {
      message.warning('Please select an account to print');
      return;
    }

    // Simple direct print like other reports
    window.print();
    message.success('Print dialog opened');
  };

  const transactionColumns = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 100,
      render: (date: string) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: 'Particulars',
      dataIndex: 'narration',
      key: 'narration',
      width: 200,
    },
    {
      title: 'Vch. No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 80,
    },
    {
      title: 'Debit',
      dataIndex: 'amount',
      key: 'debit',
      width: 100,
      render: (amount: number, record: any) => 
        record.transactionType === 'DR' ? `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-',
    },
    {
      title: 'Credit',
      dataIndex: 'amount',
      key: 'credit',
      width: 100,
      render: (amount: number, record: any) => 
        record.transactionType === 'CR' ? `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-',
    },
    {
      title: 'Balance',
      dataIndex: 'runningBalance',
      key: 'runningBalance',
      width: 120,
      render: (balance: number) => `₹${balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
  ];

  const selectedAccountData = passBookData?.accounts.find(acc => acc.accountNo === selectedAccount);

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <style>
        {`
          @media print {
            @page { 
              size: A4 portrait; 
              margin: 0.5in; 
            }
            body { 
              font-family: 'Courier New', monospace !important; 
              font-size: 11px !important; 
              line-height: 1.2 !important;
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
            }
            .no-print, .ant-layout-header, .ant-layout-sider, nav, .print-hide {
              display: none !important;
            }
            .print-content {
              display: block !important;
              width: 100% !important;
              height: auto !important;
              overflow: visible !important;
              background: white !important;
              padding: 20px !important;
            }
            .passbook-print { 
              border: 2px solid #000 !important; 
              padding: 15px !important; 
              background: white !important; 
              max-width: 100% !important;
              page-break-inside: avoid !important;
            }
            .passbook-header { 
              text-align: center !important; 
              margin-bottom: 20px !important; 
              border-bottom: 1px solid #000 !important; 
              padding-bottom: 10px !important; 
            }
            .passbook-org-name { 
              font-size: 14px !important; 
              font-weight: bold !important; 
              margin-bottom: 5px !important; 
            }
            .passbook-member-info { 
              margin-bottom: 15px !important; 
            }
            .passbook-info-row { 
              display: flex !important; 
              justify-content: space-between !important; 
              margin-bottom: 3px !important; 
            }
            .passbook-transactions-table { 
              width: 100% !important; 
              border-collapse: collapse !important; 
              margin-top: 10px !important; 
            }
            .passbook-transactions-table th, .passbook-transactions-table td { 
              border: 1px solid #000 !important; 
              padding: 3px !important; 
              text-align: left !important; 
              font-size: 9px !important; 
            }
            .passbook-transactions-table th { 
              background-color: #f0f0f0 !important; 
              font-weight: bold !important; 
            }
            .passbook-amount { 
              text-align: right !important; 
            }
            .passbook-footer { 
              margin-top: 20px !important; 
              text-align: center !important; 
              font-size: 8px !important; 
            }
          }
        `}
      </style>

      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">
        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center no-print">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-50 p-2 rounded-lg">
              <BookOutlined className="text-teal-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>14. PASS BOOK PRINTING</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>Print member account passbooks</Text>
            </div>
          </div>
          <Tag color="teal" className="rounded-full border-0 bg-teal-50 text-teal-600 font-bold px-4 py-0.5">PASSBOOK</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg no-print" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={5} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Member Number</Text>
                <div className="flex">
                  <Input
                    value={memberNo}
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

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Account Number</Text>
                <Input
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="h-9 rounded"
                  placeholder="Account number (optional)"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Account Type</Text>
                <Select
                  value={accountType}
                  onChange={setAccountType}
                  className="w-full h-9"
                  placeholder="Select type"
                  allowClear
                >
                  {accountTypes.map(type => (
                    <Option key={type.value} value={type.value}>{type.label}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={3} lg={3}>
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

            <Col xs={24} sm={12} md={3} lg={3}>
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

            <Col xs={24} sm={24} md={5} lg={5}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-teal-600 h-9 rounded font-bold shadow-sm"
              >
                SHOW
              </Button>
            </Col>
          </Row>

          <Row gutter={[16, 12]} className="mt-3">
            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Print Copies</Text>
                <InputNumber
                  value={printCopies}
                  onChange={(value) => setPrintCopies(value || 1)}
                  min={1}
                  max={10}
                  className="w-full h-9"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8}>
              <div className="flex items-end h-9">
                <Checkbox
                  checked={includeZeroBalance}
                  onChange={(e) => setIncludeZeroBalance(e.target.checked)}
                >
                  <Text className="text-xs">Include Zero Balance Transactions</Text>
                </Checkbox>
              </div>
            </Col>

            <Col xs={24} sm={24} md={12} lg={12}>
              <div className="flex justify-end space-x-2">
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  disabled={!passBookData}
                  className="bg-green-600 text-white"
                >
                  Print PassBook
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm no-print">
          {passBookData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-teal-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">
                    PassBook Details - {passBookData.totalAccounts} account(s), {passBookData.totalTransactions} transaction(s)
                  </Text>
                </Space>
                {passBookData.accounts.length > 1 && (
                  <Select
                    value={selectedAccount}
                    onChange={setSelectedAccount}
                    className="w-48"
                    size="small"
                    placeholder="Select account"
                  >
                    {passBookData.accounts.map(account => (
                      <Option key={account.accountNo} value={account.accountNo}>
                        {account.accountNo} - {account.accountType}
                      </Option>
                    ))}
                  </Select>
                )}
              </div>

              <div className="flex-1 p-4 overflow-auto">
                {selectedAccountData && (
                  <div className="space-y-6">
                    {/* Member Information */}
                    <Card className="shadow-sm">
                      <Title level={5} className="text-teal-600 mb-4">Member & Account Information</Title>
                      <Row gutter={[24, 16]}>
                        <Col xs={24} md={12}>
                          <Descriptions column={1} size="small">
                            <Descriptions.Item label="Member Number">{passBookData.memberDetails.memberNo}</Descriptions.Item>
                            <Descriptions.Item label="Member Name">{passBookData.memberDetails.memberName}</Descriptions.Item>
                            <Descriptions.Item label="Address">{passBookData.memberDetails.address}</Descriptions.Item>
                            <Descriptions.Item label="Membership Date">
                              {dayjs(passBookData.memberDetails.membershipDate).format('DD-MMM-YYYY')}
                            </Descriptions.Item>
                          </Descriptions>
                        </Col>
                        <Col xs={24} md={12}>
                          <Descriptions column={1} size="small">
                            <Descriptions.Item label="Account Number">{selectedAccountData.accountNo}</Descriptions.Item>
                            <Descriptions.Item label="Account Type">{selectedAccountData.accountType}</Descriptions.Item>
                            <Descriptions.Item label="Current Balance">
                              <Text className="font-bold text-teal-600 text-lg">
                                ₹{selectedAccountData.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Interest Rate">{selectedAccountData.interestRate}%</Descriptions.Item>
                          </Descriptions>
                        </Col>
                      </Row>
                    </Card>

                    {/* Transaction Summary */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={8}>
                        <Card className="text-center bg-green-50 border-green-200">
                          <Text className="block text-xs text-slate-500 uppercase">Total Credits</Text>
                          <Text className="block text-xl font-bold text-green-600">
                            ₹{selectedAccountData.totalCredits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </Card>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Card className="text-center bg-red-50 border-red-200">
                          <Text className="block text-xs text-slate-500 uppercase">Total Debits</Text>
                          <Text className="block text-xl font-bold text-red-600">
                            ₹{selectedAccountData.totalDebits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </Card>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Card className="text-center bg-blue-50 border-blue-200">
                          <Text className="block text-xs text-slate-500 uppercase">Transactions</Text>
                          <Text className="block text-xl font-bold text-blue-600">
                            {selectedAccountData.transactionCount}
                          </Text>
                        </Card>
                      </Col>
                    </Row>

                    {/* Transactions Table */}
                    <Card className="shadow-sm">
                      <Title level={5} className="text-slate-600 mb-4">Transaction History</Title>
                      <Table
                        columns={transactionColumns}
                        dataSource={selectedAccountData.transactions}
                        rowKey={(record, index) => `${record.transactionDate}-${index}`}
                        pagination={{
                          pageSize: 20,
                          showSizeChanger: true,
                          showQuickJumper: true,
                          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`,
                        }}
                        size="small"
                        scroll={{ x: 600 }}
                      />
                    </Card>
                  </div>
                )}
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BookOutlined style={{ fontSize: 32 }} className="text-teal-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>PassBook Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number to load passbook data</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-teal-50 text-teal-600">Account Statements</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-teal-50 text-teal-600">Transaction History</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Hidden print content */}
      {passBookData && selectedAccountData && (
        <div className="print-content" style={{ display: 'none' }}>
          <div className="passbook-print">
            <div className="passbook-header">
              <div className="passbook-org-name">EMPLOYEE COOPERATIVE CREDIT SOCIETY LTD.</div>
              <div>PASS BOOK</div>
            </div>
            
            <div className="passbook-member-info">
              <div className="passbook-info-row">
                <span><strong>Member No:</strong> {passBookData.memberDetails.memberNo}</span>
                <span><strong>Account No:</strong> {selectedAccountData.accountNo}</span>
              </div>
              <div className="passbook-info-row">
                <span><strong>Name:</strong> {passBookData.memberDetails.memberName}</span>
                <span><strong>Account Type:</strong> {selectedAccountData.accountType}</span>
              </div>
              <div className="passbook-info-row">
                <span><strong>Address:</strong> {passBookData.memberDetails.address}</span>
                <span><strong>Current Balance:</strong> ₹{selectedAccountData.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <table className="passbook-transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Particulars</th>
                  <th>Vch. No</th>
                  <th>Debit</th>
                  <th>Credit</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {selectedAccountData.transactions.map((transaction, index) => (
                  <tr key={index}>
                    <td>{dayjs(transaction.transactionDate).format('DD/MM/YY')}</td>
                    <td>{transaction.narration}</td>
                    <td>{transaction.voucherNo}</td>
                    <td className="passbook-amount">
                      {transaction.transactionType === 'DR' ? '₹' + transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                    </td>
                    <td className="passbook-amount">
                      {transaction.transactionType === 'CR' ? '₹' + transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                    </td>
                    <td className="passbook-amount">₹{transaction.runningBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="passbook-footer">
              <p>This is a computer generated passbook. Generated on {dayjs().format('DD-MMM-YYYY HH:mm')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassBookPrinting;