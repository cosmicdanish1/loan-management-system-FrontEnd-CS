import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Table, DatePicker } from 'antd';
import { PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined, BarChartOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../services/api';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface AdHocReportData {
  reportType: string;
  fromDate?: string;
  toDate?: string;
  memberNo?: string;
  accountType?: string;
  totalRecords: number;
  data: any[];
  generatedAt: string;
}

const AdHocReports: React.FC = () => {
  const [reportType, setReportType] = useState<string>('');
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState(dayjs().subtract(1, 'month'));
  const [toDate, setToDate] = useState(dayjs());
  const [accountType, setAccountType] = useState<string>('');
  const [customQuery, setCustomQuery] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<AdHocReportData | null>(null);

  const reportTypes = [
    { value: 'member_wise', label: 'Member Wise Report' },
    { value: 'account_wise', label: 'Account Wise Report' },
    { value: 'transaction_wise', label: 'Transaction Wise Report' },
    { value: 'balance_summary', label: 'Balance Summary' },
    { value: 'loan_summary', label: 'Loan Summary' },
    { value: 'deposit_summary', label: 'Deposit Summary' },
    { value: 'custom', label: 'Custom Query' }
  ];

  const accountTypes = [
    { value: 'F', label: 'Fixed Deposit' },
    { value: 'R', label: 'Recurring Deposit' },
    { value: 'S', label: 'Savings' }
  ];

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (memberData: any) => {
      console.log('✅ [ADHOC-REPORTS] Member auto-fill data received:', memberData);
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
      window.electronAPI.openNewWindow('/reports/member-ledger/member-lookup');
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
    if (!reportType) {
      message.error('Please select a report type');
      return;
    }

    if (reportType === 'custom' && !customQuery.trim()) {
      message.error('Please enter a custom query');
      return;
    }

    setLoading(true);
    setReportData(null);
    try {
      const requestData: any = {
        reportType,
        outputType
      };

      if (fromDate && toDate && ['transaction_wise', 'account_wise'].includes(reportType)) {
        requestData.fromDate = fromDate.format('YYYY-MM-DD');
        requestData.toDate = toDate.format('YYYY-MM-DD');
      }

      if (memberNo && ['member_wise', 'transaction_wise'].includes(reportType)) {
        requestData.memberNo = memberNo;
      }

      if (accountType && reportType === 'account_wise') {
        requestData.accountType = accountType;
      }

      if (reportType === 'custom') {
        requestData.customQuery = customQuery;
      }

      const response = await apiService.getAdHocReports(requestData);

      if (response.success && response.data) {
        setReportData(response.data);
        message.success('AdHoc Report generated successfully');
      } else {
        message.error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('AdHoc Report Error:', error);
      message.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const getColumns = () => {
    if (!reportData || !reportData.data || reportData.data.length === 0) return [];

    const firstRow = reportData.data[0];
    return Object.keys(firstRow).map(key => ({
      title: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
      dataIndex: key,
      key: key,
      render: (value: any) => {
        if (typeof value === 'number' && key.toLowerCase().includes('balance') || key.toLowerCase().includes('amount')) {
          return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
        }
        if (key.toLowerCase().includes('date') && value) {
          return dayjs(value).format('DD-MMM-YYYY');
        }
        return value || '-';
      }
    }));
  };

  const exportToExcel = () => {
    if (!reportData || !reportData.data) {
      message.warning('No data to export');
      return;
    }
    
    // Create CSV content
    const columns = getColumns();
    const headers = columns.map(col => col.title).join(',');
    const rows = reportData.data.map(row => 
      columns.map(col => {
        const value = row[col.dataIndex];
        return typeof value === 'string' && value.includes(',') ? `"${value}"` : value || '';
      }).join(',')
    ).join('\n');
    
    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adhoc_report_${reportData.reportType}_${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-cyan-50 p-2 rounded-lg">
              <BarChartOutlined className="text-cyan-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>13. ADHOC REPORTS</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>Generate custom and predefined reports</Text>
            </div>
          </div>
          <Tag color="cyan" className="rounded-full border-0 bg-cyan-50 text-cyan-600 font-bold px-4 py-0.5">ANALYTICS</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Report Type</Text>
                <Select
                  value={reportType}
                  onChange={setReportType}
                  className="w-full h-9"
                  placeholder="Select report type"
                >
                  {reportTypes.map(type => (
                    <Option key={type.value} value={type.value}>{type.label}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            {['member_wise', 'transaction_wise'].includes(reportType) && (
              <Col xs={24} sm={12} md={6} lg={6}>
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
            )}

            {['transaction_wise', 'account_wise'].includes(reportType) && (
              <>
                <Col xs={24} sm={12} md={4} lg={4}>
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
                <Col xs={24} sm={12} md={4} lg={4}>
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
              </>
            )}

            {reportType === 'account_wise' && (
              <Col xs={24} sm={12} md={4} lg={4}>
                <div className="space-y-1">
                  <Text strong className="text-slate-500 text-[10px] uppercase">Account Type</Text>
                  <Select
                    value={accountType}
                    onChange={setAccountType}
                    className="w-full h-9"
                    placeholder="Select account type"
                    allowClear
                  >
                    {accountTypes.map(type => (
                      <Option key={type.value} value={type.value}>{type.label}</Option>
                    ))}
                  </Select>
                </div>
              </Col>
            )}

            <Col xs={24} sm={24} md={4} lg={4}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-cyan-600 h-9 rounded font-bold shadow-sm"
              >
                GENERATE
              </Button>
            </Col>
          </Row>

          {reportType === 'custom' && (
            <Row className="mt-3">
              <Col span={24}>
                <div className="space-y-1">
                  <Text strong className="text-slate-500 text-[10px] uppercase">Custom SQL Query</Text>
                  <TextArea
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    className="w-full"
                    rows={4}
                    placeholder="Enter your SELECT query here... (Only SELECT statements are allowed)"
                  />
                </div>
              </Col>
            </Row>
          )}
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {reportData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-cyan-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">
                    {reportTypes.find(t => t.value === reportData.reportType)?.label} - {reportData.totalRecords} record(s)
                  </Text>
                </Space>
                <Space>
                  <Button
                    size="small"
                    icon={<PrinterOutlined />}
                    onClick={() => window.print()}
                  >
                    Print
                  </Button>
                  <Button
                    size="small"
                    icon={<FileTextOutlined />}
                    onClick={exportToExcel}
                  >
                    Export CSV
                  </Button>
                </Space>
              </div>

              <div className="flex-1 p-4 overflow-auto">
                <Table
                  columns={getColumns()}
                  dataSource={reportData.data}
                  rowKey={(_, index) => index?.toString() || '0'}
                  pagination={{
                    pageSize: 50,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                  }}
                  size="small"
                  scroll={{ x: 800 }}
                />
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BarChartOutlined style={{ fontSize: 32 }} className="text-cyan-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Report Ready</Title>
                <Text type="secondary" className="block mb-6">Select report type and parameters to generate report</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-cyan-50 text-cyan-600">Custom Reports</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-cyan-50 text-cyan-600">Data Analytics</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdHocReports;
