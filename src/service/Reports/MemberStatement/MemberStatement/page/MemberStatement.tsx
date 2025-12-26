import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Input, Space, Button, Table, message, Tag, Statistic, Divider } from 'antd';
import { UserOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined, WalletOutlined, TransactionOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface TransactionItem {
  key: string;
  date: string;
  headCode: string;
  headName: string;
  voucherNo: string;
  narration: string;
  withdrawal: number;
  deposit: number;
}

interface SummaryItem {
  headCode: string;
  headName: string;
  balance: number;
}

const MemberStatement: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<TransactionItem[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryItem[]>([]);

  useEffect(() => {
    // Listener for member selection from lookup window
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [MemberStatement] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setAccountNumber(memberData.memberNo);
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

  const handleGenerate = async () => {
    if (!accountNumber) {
      message.warning('Please enter Member Number');
      return;
    }

    setLoading(true);
    setReportData([]);
    setSummaryData([]);
    try {
      const response = await apiService.getMemberStatement({
        memberNo: accountNumber,
        fromDate: fromDate.startOf('day').toISOString(),
        toDate: toDate.endOf('day').toISOString()
      });

      const data = (response as any).data || response;

      if (data) {
        setReportData(data.transactions || []);
        setSummaryData(data.summary || []);
        if (data.memberName) setMemberName(data.memberName);

        if (data.transactions?.length > 0 || data.summary?.length > 0) {
          message.success('Statement generated successfully');
        } else {
          message.info('No activity found for the selected member');
        }
      }
    } catch (error) {
      console.error('Failed to generate member statement', error);
      message.error('Failed to generate member statement');
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = summaryData.reduce((acc, curr) => acc + curr.balance, 0);

  const columns: ColumnsType<TransactionItem> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (val: string) => dayjs(val).format('DD-MMM-YYYY')
    },
    {
      title: 'Head / Account',
      dataIndex: 'headName',
      key: 'headName',
      render: (text, record) => (
        <div className="flex flex-col">
          <Text strong className="text-sm">{text}</Text>
          <Text type="secondary" className="text-xs">{record.headCode}</Text>
        </div>
      )
    },
    { title: 'Voucher', dataIndex: 'voucherNo', key: 'voucherNo', width: 100 },
    {
      title: 'Action',
      dataIndex: 'narration',
      key: 'particulars',
      render: (text) => <Text className="text-sm">{text}</Text>
    },
    {
      title: 'Withdrawal (DR)',
      dataIndex: 'withdrawal',
      key: 'withdrawal',
      align: 'right',
      width: 130,
      render: (val: number) => val > 0 ? (
        <Text type="danger">{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
      ) : '-'
    },
    {
      title: 'Deposit (CR)',
      dataIndex: 'deposit',
      key: 'deposit',
      align: 'right',
      width: 130,
      render: (val: number) => val > 0 ? (
        <Text type="success" className="font-medium text-green-600">{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
      ) : '-'
    },
  ];

  const summaryColumns: ColumnsType<SummaryItem> = [
    { title: 'Account Head', dataIndex: 'headName', key: 'headName' },
    { title: 'Code', dataIndex: 'headCode', key: 'headCode', width: 100 },
    {
      title: 'Current Balance',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      render: (val: number) => (
        <Text strong className={val < 0 ? 'text-red-500' : 'text-blue-600'}>
          ₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </Text>
      )
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-4">
      <div className="max-w-7xl mx-auto w-full space-y-4">

        {/* Header Section */}
        <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div>
            <Title level={3} style={{ margin: 0, color: '#1e293b' }}>Member Consolidated Statement</Title>
            <Text type="secondary">Detailed financial summary and transaction history for membership</Text>
          </div>
          <div className="flex space-x-3">
            <Button icon={<PrinterOutlined />} size="large">Print Report</Button>
            <Button type="primary" size="large" onClick={handleGenerate} loading={loading} icon={<SearchOutlined />} className="bg-indigo-600 hover:bg-indigo-700 shadow-md">
              Generate Statement
            </Button>
          </div>
        </div>

        {/* Filters and Inputs */}
        <Card className="rounded-2xl shadow-sm border-0 bg-white">
          <Row gutter={[24, 24]}>
            <Col xs={24} md={6}>
              <div className="space-y-2">
                <Text strong className="text-slate-500 uppercase tracking-wider text-[10px]">Member Statistics</Text>
                <Statistic
                  title="Consolidated Exposure"
                  value={totalBalance}
                  precision={2}
                  prefix="₹"
                  valueStyle={{ color: totalBalance >= 0 ? '#10b981' : '#ef4444', fontWeight: 'bold' }}
                />
              </div>
            </Col>

            <Col xs={24} md={18}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={8}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Member / Account No</label>
                  <Input
                    size="large"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Enter MB-No"
                    prefix={<UserOutlined className="text-slate-400" />}
                    suffix={<SearchOutlined className="cursor-pointer text-indigo-500" onClick={handleMemberLookup} />}
                    onKeyDown={(e) => e.key === 'F2' && handleMemberLookup()}
                    className="rounded-xl border-slate-200"
                  />
                </Col>

                <Col xs={24} sm={16}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Member Full Name (Auto-fill)</label>
                  <Input
                    size="large"
                    readOnly
                    value={memberName}
                    placeholder="Select member using search or enter ID"
                    className="bg-slate-50 rounded-xl border-slate-100 text-slate-700 font-medium"
                  />
                </Col>

                <Col xs={24} sm={8}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">From Date</label>
                  <DatePicker
                    size="large"
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    className="w-full rounded-xl border-slate-200"
                    format="DD-MMM-YYYY"
                  />
                </Col>

                <Col xs={24} sm={8}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">To Date</label>
                  <DatePicker
                    size="large"
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    className="w-full rounded-xl border-slate-200"
                    format="DD-MMM-YYYY"
                  />
                </Col>

                <Col xs={24} sm={8}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Output Mode</label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full text-center"
                  >
                    <Radio.Button value="screen" className="w-1/2 rounded-l-xl h-10 flex items-center justify-center">
                      <DesktopOutlined /> Screen
                    </Radio.Button>
                    <Radio.Button value="printer" className="w-1/2 rounded-r-xl h-10 flex items-center justify-center">
                      <PrinterOutlined /> Print
                    </Radio.Button>
                  </Radio.Group>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-2xl shadow-sm">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <Text type="secondary">Gathering all account details and transactions...</Text>
          </div>
        ) : reportData.length > 0 || summaryData.length > 0 ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card
                title={<div className="flex items-center space-x-2"><WalletOutlined className="text-indigo-500" /><span>Account Balances</span></div>}
                className="lg:col-span-1 rounded-2xl shadow-sm border-0 border-t-4 border-indigo-500"
                styles={{ body: { padding: 0 } }}
              >
                <Table
                  columns={summaryColumns}
                  dataSource={summaryData}
                  pagination={false}
                  size="small"
                  rowKey="headCode"
                />
              </Card>

              <Card
                title={<div className="flex items-center space-x-2"><TransactionOutlined className="text-emerald-500" /><span>Full Transaction Journal</span></div>}
                className="lg:col-span-2 rounded-2xl shadow-sm border-0 border-t-4 border-emerald-500"
                styles={{ body: { padding: 0 } }}
              >
                <Table
                  columns={columns}
                  dataSource={reportData}
                  pagination={{ pageSize: 15, showSizeChanger: false }}
                  size="middle"
                  className="member-statement-table"
                />
              </Card>
            </div>

            {/* Detailed Summary Section at bottom */}
            <Card className="rounded-2xl border-0 shadow-sm bg-indigo-900 text-white">
              <Row gutter={[48, 24]} align="middle">
                <Col xs={24} md={12}>
                  <Title level={4} style={{ color: '#fff', marginBottom: 8 }}>Consolidated Statement Summary</Title>
                  <Text style={{ color: '#c7d2fe' }}>This statement provides a verified log of all financial interactions across Shares, Thrift, Deposits, and Loans within the selected period.</Text>
                </Col>
                <Col xs={12} md={6}>
                  <Statistic title={<span style={{ color: '#c7d2fe' }}>Total Transactions</span>} value={reportData.length} valueStyle={{ color: '#fff' }} />
                </Col>
                <Col xs={12} md={6}>
                  <Statistic title={<span style={{ color: '#c7d2fe' }}>Active Accounts</span>} value={summaryData.length} valueStyle={{ color: '#fff' }} />
                </Col>
              </Row>
            </Card>
          </div>
        ) : (
          <div className="py-24 text-center bg-white rounded-2xl shadow-sm border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <UserOutlined style={{ fontSize: 32 }} className="text-slate-300" />
            </div>
            <Title level={5} className="text-slate-500">Search for a Member to View Statement</Title>
            <Text className="text-slate-400 max-w-sm mx-auto block px-4 italic">
              The consolidated statement shows all transactions across all individual heads for the specified duration.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberStatement;
