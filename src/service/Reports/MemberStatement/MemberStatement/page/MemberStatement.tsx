import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Input, Space, Button, Table, message, Tag, Statistic, Divider, Modal } from 'antd';
import { UserOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined, WalletOutlined, TransactionOutlined, ClearOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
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
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<TransactionItem[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryItem[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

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
    setShowLookup(true);
  };

  const handleMemberSelect = (member: any) => {
    setAccountNumber(member.memberNo || member.mbno);
    setMemberName(member.memberName || member.name || `${member.prefix || ''} ${member.f_name || ''} ${member.l_name || ''}`.trim());
    setShowLookup(false);
  };

  const handleReset = () => {
    setAccountNumber('');
    setMemberName('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setReportData([]);
    setSummaryData([]);
    setOutputType('screen');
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

      // Handle both wrapped and direct responses
      const data = response.success ? response.data : (response.data || response);

      if (data) {
        setReportData(data.transactions || []);
        setSummaryData(data.summary || []);
        if (data.memberName) setMemberName(data.memberName);

        if (data.transactions?.length > 0 || data.summary?.length > 0) {
          message.success(`Statement generated successfully - ${data.transactions?.length || 0} transactions found`);
        } else {
          message.info('No activity found for the selected member in the specified period');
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
      <style>{`
        @media print {
          @page { size: portrait; margin: 5mm; }
          
          /* Nuclear option - override everything */
          * {
            box-sizing: border-box !important;
            max-width: none !important;
            overflow: visible !important;
          }
          
          body { 
            background: white !important; 
            margin: 0 !important;
            padding: 0 !important;
            font-family: Arial, sans-serif !important;
            font-size: 8px !important;
            line-height: 1.1 !important;
            width: 100% !important;
            max-width: none !important;
          }
          
          .no-print { display: none !important; }
          .print-header { display: block !important; margin-bottom: 8px; text-align: center; }
          .print-footer { display: block !important; margin-top: 10px; }
          
          /* Force simple layout */
          .print-container {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          
          /* Simple two-column layout */
          .print-grid { 
            display: table !important;
            width: 100% !important;
            table-layout: fixed !important;
            border-spacing: 2mm !important;
          }
          
          .print-grid .ant-col:first-child { 
            display: table-cell !important;
            width: 35% !important;
            vertical-align: top !important;
          }
          
          .print-grid .ant-col:last-child { 
            display: table-cell !important;
            width: 65% !important;
            vertical-align: top !important;
          }
          
          /* Override all Ant Design styles */
          .ant-card,
          .ant-card-head,
          .ant-card-body,
          .ant-table,
          .ant-table-container,
          .ant-table-thead,
          .ant-table-tbody,
          .ant-table-thead th,
          .ant-table-tbody td {
            all: unset !important;
            display: block !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          
          /* Rebuild table structure */
          .ant-table {
            display: table !important;
            width: 100% !important;
            border-collapse: collapse !important;
            font-size: 6px !important;
            margin-bottom: 5px !important;
          }
          
          .ant-table-thead {
            display: table-header-group !important;
          }
          
          .ant-table-tbody {
            display: table-row-group !important;
          }
          
          .ant-table-thead tr,
          .ant-table-tbody tr {
            display: table-row !important;
          }
          
          .ant-table-thead th,
          .ant-table-tbody td {
            display: table-cell !important;
            border: 1px solid #ccc !important;
            padding: 1px 2px !important;
            font-size: 6px !important;
            line-height: 1.0 !important;
            overflow: hidden !important;
            white-space: nowrap !important;
            text-overflow: ellipsis !important;
          }
          
          .ant-table-thead th {
            background: #f5f5f5 !important;
            font-weight: bold !important;
          }
          
          /* Card headers */
          .ant-card-head {
            display: block !important;
            background: #f0f0f0 !important;
            padding: 2px 4px !important;
            font-size: 7px !important;
            font-weight: bold !important;
            border: 1px solid #ccc !important;
            margin-bottom: 2px !important;
          }
          
          .ant-card-body {
            display: block !important;
            padding: 0 !important;
          }
          
          /* Hide pagination */
          .ant-pagination { display: none !important; }
          
          /* Column widths for summary table */
          .summary-table th:nth-child(1),
          .summary-table td:nth-child(1) { width: 45% !important; }
          .summary-table th:nth-child(2),
          .summary-table td:nth-child(2) { width: 15% !important; }
          .summary-table th:nth-child(3),
          .summary-table td:nth-child(3) { width: 40% !important; text-align: right !important; }
          
          /* Column widths for transaction table */
          .transaction-table th:nth-child(1),
          .transaction-table td:nth-child(1) { width: 8% !important; }
          .transaction-table th:nth-child(2),
          .transaction-table td:nth-child(2) { width: 20% !important; }
          .transaction-table th:nth-child(3),
          .transaction-table td:nth-child(3) { width: 8% !important; }
          .transaction-table th:nth-child(4),
          .transaction-table td:nth-child(4) { width: 24% !important; }
          .transaction-table th:nth-child(5),
          .transaction-table td:nth-child(5) { width: 20% !important; text-align: right !important; }
          .transaction-table th:nth-child(6),
          .transaction-table td:nth-child(6) { width: 20% !important; text-align: right !important; }
        }
        .print-header { display: none; }
        .print-footer { display: none; }
      `}</style>
      
      <div className="max-w-7xl mx-auto w-full space-y-4 print-container">

        {/* Print Header */}
        <div className="print-header text-center space-y-2 mb-6">
          <Title level={4} className="!m-0 !mb-1 text-blue-800 uppercase font-bold">{societyInfo.name}</Title>
          <Text className="text-slate-600 text-xs block">{societyInfo.address}</Text>
          <Divider className="my-3" />
          <Title level={5} className="!m-0 !mb-2 uppercase font-semibold">Member Consolidated Statement</Title>
          <div className="flex justify-center gap-8 text-xs mt-3 text-slate-700 font-medium">
            <Text><strong>Member:</strong> {accountNumber} - {memberName}</Text>
            <Text><strong>Period:</strong> {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}</Text>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            <Text>Generated on: {dayjs().format('DD-MMM-YYYY HH:mm:ss')}</Text>
          </div>
        </div>

        {/* Header Section */}
        <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 no-print">
          <div>
            <Title level={3} style={{ margin: 0, color: '#1e293b' }}>Member Consolidated Statement</Title>
            <Text type="secondary">Detailed financial summary and transaction history for membership</Text>
          </div>
          <div className="flex space-x-3">
            <Button 
              icon={<PrinterOutlined />} 
              size="large"
              onClick={() => window.print()}
              disabled={reportData.length === 0 && summaryData.length === 0}
            >
              Print Report
            </Button>
            <Button type="primary" size="large" onClick={handleGenerate} loading={loading} icon={<SearchOutlined />} className="bg-indigo-600 hover:bg-indigo-700 shadow-md">
              Generate Statement
            </Button>
          </div>
        </div>

        {/* Filters and Inputs */}
        <Card className="rounded-2xl shadow-sm border-0 bg-white no-print">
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
                  <Input.Search
                    size="large"
                    value={accountNumber}
                    onChange={(e) => {
                      setAccountNumber(e.target.value.replace(/[^0-9]/g, ''));
                      if (e.target.value !== accountNumber) setMemberName('');
                    }}
                    onSearch={() => setShowLookup(true)}
                    enterButton={<SearchOutlined />}
                    placeholder="Enter or Search Member"
                    prefix={<UserOutlined className="text-slate-400" />}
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
                    addonAfter={memberName ? <span className="text-green-600 text-xs font-semibold">✓ Selected</span> : null}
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
                  <div className="flex gap-2">
                    <Button onClick={handleReset} icon={<ClearOutlined />} className="flex-1">Reset</Button>
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      onClick={handleGenerate}
                      loading={loading}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      Generate
                    </Button>
                  </div>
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print-grid">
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
                  className="summary-table"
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
                  className="member-statement-table transaction-table"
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

        {/* Print Footer */}
        <div className="print-footer mt-12">
          <div className="border-t border-slate-300 pt-8">
            <Row justify="space-between" className="mb-8">
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-40 mx-auto pt-2">
                  <Text className="text-xs font-semibold">Prepared By</Text>
                  <div className="mt-1 text-[10px] text-slate-500">Date: ___________</div>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-40 mx-auto pt-2">
                  <Text className="text-xs font-semibold">Checked By</Text>
                  <div className="mt-1 text-[10px] text-slate-500">Date: ___________</div>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-40 mx-auto pt-2">
                  <Text className="text-xs font-semibold">Secretary</Text>
                  <div className="mt-1 text-[10px] text-slate-500">Date: ___________</div>
                </div>
              </Col>
            </Row>
            <div className="text-center text-[10px] text-slate-400 border-t border-slate-200 pt-3">
              <Text>System Generated Report • Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')} • Page 1 of 1</Text>
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-600" />
            <span>Member Lookup</span>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={800}
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={handleMemberSelect}
          onClose={() => setShowLookup(false)}
        />
      </Modal>
    </div>
  );
};

export default MemberStatement;
