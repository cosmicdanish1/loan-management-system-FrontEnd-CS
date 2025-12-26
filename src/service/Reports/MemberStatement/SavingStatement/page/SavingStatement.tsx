import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Input, Checkbox, Space, Button, Table, message } from 'antd';
import { BankOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface TransactionItem {
  key: string;
  date: string;
  voucherNo: string;
  particulars: string;
  withdrawal: number;
  deposit: number;
  balance: number;
}

const SavingStatement: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [fromDateEnabled, setFromDateEnabled] = useState<boolean>(true);
  const [toDateEnabled, setToDateEnabled] = useState<boolean>(true);
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<TransactionItem[]>([]);
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [closingBalance, setClosingBalance] = useState<number>(0);

  const SAVINGS_HEAD_CODE = 'S001';

  useEffect(() => {
    // Listener for member selection from lookup window
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [SavingStatement] Member auto-fill data received:', memberData);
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
      message.warning('Please enter Account/Member Number');
      return;
    }

    setLoading(true);
    setReportData([]);
    try {
      const response = await apiService.getSavingStatement({
        memberNo: accountNumber,
        fromDate: fromDate.startOf('day').toISOString(),
        toDate: toDate.endOf('day').toISOString(),
        headCode: SAVINGS_HEAD_CODE
      });

      const data = (response as any).data || response;

      if (data) {
        setReportData(data.transactions || []);
        setOpeningBalance(data.openingBalance || 0);
        setClosingBalance(data.closingBalance || 0);
        if (data.memberName) setMemberName(data.memberName);

        if (data.transactions?.length > 0) {
          message.success('Statement generated successfully');
        } else {
          message.info('No transactions found for the selected period');
        }
      }
    } catch (error) {
      console.error('Failed to generate saving statement', error);
      message.error('Failed to generate saving statement');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<TransactionItem> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (val: string) => dayjs(val).format('DD-MMM-YYYY')
    },
    { title: 'Particulars', dataIndex: 'particulars', key: 'particulars' },
    { title: 'Voucher', dataIndex: 'voucherNo', key: 'voucherNo', width: 100 },
    {
      title: 'Withdrawal',
      dataIndex: 'withdrawal',
      key: 'withdrawal',
      align: 'right',
      width: 130,
      render: (val: number) => val > 0 ? val.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'
    },
    {
      title: 'Deposit',
      dataIndex: 'deposit',
      key: 'deposit',
      align: 'right',
      width: 130,
      render: (val: number) => val > 0 ? val.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      width: 150,
      render: (val: number) => {
        const textValue = val.toLocaleString('en-IN', { minimumFractionDigits: 2 });
        return val < 0 ? (
          <Text strong type="danger">{textValue}</Text>
        ) : (
          <Text strong>{textValue}</Text>
        );
      }
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <Title level={4} style={{ marginBottom: 16 }}>Saving Statement (Passbook)</Title>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm border-0">
          <div className="space-y-3">
            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Acc.No/MB No <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Enter A/C No"
                    suffix={<SearchOutlined className="cursor-pointer text-blue-500 hover:text-blue-700" onClick={handleMemberLookup} />}
                    onKeyDown={(e) => e.key === 'F2' && handleMemberLookup()}
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={10}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Member Name</label>
                  <Input value={memberName} readOnly placeholder="Member name will appear here" className="bg-slate-50 cursor-not-allowed" />
                </div>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Output Type</label>
                  <Radio.Group value={outputType} onChange={(e) => setOutputType(e.target.value)}>
                    <Space>
                      <Radio value="screen"><DesktopOutlined className="text-blue-600" /> Screen</Radio>
                      <Radio value="printer"><PrinterOutlined className="text-green-600" /> Printer</Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>

            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox checked={fromDateEnabled} onChange={(e) => setFromDateEnabled(e.target.checked)} />
                    <label className="text-sm font-medium text-slate-700">From Date</label>
                  </div>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    disabled={!fromDateEnabled}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox checked={toDateEnabled} onChange={(e) => setToDateEnabled(e.target.checked)} />
                    <label className="text-sm font-medium text-slate-700">To Date</label>
                  </div>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    disabled={!toDateEnabled}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={24} md={12}>
                <div className="flex justify-end">
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleGenerate}
                    loading={loading}
                    icon={<SearchOutlined />}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Generate Saving Statement
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {reportData.length > 0 || loading ? (
          <Card className="shadow-sm border-0 overflow-hidden" styles={{ body: { padding: 0 } }}>
            <div className="px-6 py-4 bg-white border-b flex justify-between items-center">
              <div className="space-x-8 flex">
                <div className="flex flex-col">
                  <Text type="secondary" className="text-xs uppercase font-semibold">Opening Balance</Text>
                  <Text className="text-lg font-bold text-blue-600">₹ {openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
                </div>
                <div className="flex flex-col border-l pl-8">
                  <Text type="secondary" className="text-xs uppercase font-semibold">Closing Balance</Text>
                  <Text className="text-lg font-bold text-green-600">₹ {closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
                </div>
              </div>
              <div className="text-right">
                <Text type="secondary" className="text-xs uppercase font-semibold">Transactions</Text>
                <div className="text-lg font-bold">{reportData.length}</div>
              </div>
            </div>
            <Table
              columns={columns}
              dataSource={reportData}
              loading={loading}
              size="middle"
              bordered
              pagination={false}
              className="saving-statement-table"
              footer={() => (
                <div className="px-4 py-3 bg-slate-50 text-slate-500 text-xs text-center border-t">
                  End of saving statement
                </div>
              )}
            />
          </Card>
        ) : (
          <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <BankOutlined style={{ fontSize: 32 }} className="text-blue-400" />
            </div>
            <Title level={5} className="text-slate-600">No Data to Display</Title>
            <Text className="text-slate-400 max-w-sm mx-auto block px-4">
              Please enter a member number and select a date range to generate the savings account passbook view.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingStatement;
