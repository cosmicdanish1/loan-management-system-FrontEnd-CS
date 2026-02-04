import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Input, Checkbox, Space, Button, Table, message } from 'antd';
import { SafetyOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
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

interface FDAccountInfo {
  memberNo: string;
  memberName: string;
  accountNo: string;
  certificateNo: string;
  principalAmount: number;
  interestRate: number;
  openDate: string;
  maturityDate: string;
  maturityAmount: number;
  status: string;
  openingBalance: number;
  transactions: TransactionItem[];
  closingBalance: number;
}

const FDStatement: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [fromDateEnabled, setFromDateEnabled] = useState<boolean>(true);
  const [toDateEnabled, setToDateEnabled] = useState<boolean>(true);
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [fdAccountInfo, setFdAccountInfo] = useState<FDAccountInfo | null>(null);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  const FD_HEAD_CODE = 'A003'; // Changed from FD01 to A003 (FIXED DEPOSIT) which has actual data

  useEffect(() => {
    // Listener for member selection from lookup window
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [FDStatement] Member auto-fill data received:', memberData);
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

  const handlePrint = () => {
    if (!fdAccountInfo) {
      message.warning('No data to print');
      return;
    }
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  const handleGenerate = async () => {
    if (!accountNumber) {
      message.warning('Please enter Account/Member Number');
      return;
    }

    setLoading(true);
    setFdAccountInfo(null);
    try {
      const response = await apiService.getFDStatement({
        memberNo: accountNumber,
        fromDate: fromDate.startOf('day').toISOString(),
        toDate: toDate.endOf('day').toISOString(),
        headCode: FD_HEAD_CODE
      });

      if (response.success && response.data) {
        setFdAccountInfo(response.data);
        setMemberName(response.data.memberName);

        if (response.data.transactions?.length > 0) {
          message.success('FD Statement generated successfully');
        } else {
          message.info('No transactions found for the selected period');
        }
      } else {
        message.error(response.error || 'Failed to generate FD statement');
      }
    } catch (error) {
      console.error('Failed to generate FD statement', error);
      message.error('Failed to generate FD statement');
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
    <>
      <style>
        {`
          @media print {
            /* NUCLEAR CSS RESET - Hide everything first */
            * {
              visibility: hidden !important;
              overflow: hidden !important;
              max-width: 100% !important;
              box-sizing: border-box !important;
            }
            
            /* Show only print content */
            .print-content,
            .print-content * {
              visibility: visible !important;
            }
            
            .print-content {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              overflow: hidden !important;
              padding: 10mm !important;
            }
            
            /* Hide non-printable elements */
            .no-print,
            .no-print * {
              display: none !important;
              visibility: hidden !important;
            }
            
            /* Print-specific elements */
            .print-header {
              display: block !important;
              visibility: visible !important;
              text-align: center;
              margin-bottom: 15px;
              font-family: Arial, sans-serif;
            }
            
            .print-header h2 {
              font-size: 16px !important;
              font-weight: bold !important;
              margin: 0 0 5px 0 !important;
              color: black !important;
            }
            
            .print-header .subtitle {
              font-size: 12px !important;
              margin-bottom: 10px !important;
              color: #666 !important;
            }
            
            .print-header .report-title {
              font-size: 14px !important;
              font-weight: bold !important;
              margin: 10px 0 !important;
              text-decoration: underline !important;
            }
            
            .print-fd-info {
              display: grid !important;
              grid-template-columns: 1fr 1fr !important;
              gap: 10px !important;
              margin: 15px 0 !important;
              font-size: 10px !important;
              border: 1px solid #ccc !important;
              padding: 10px !important;
              background-color: #f8f9fa !important;
            }
            
            .print-info {
              display: flex !important;
              justify-content: space-between !important;
              margin: 10px 0 !important;
              font-size: 10px !important;
              border-bottom: 1px solid #ccc !important;
              padding-bottom: 8px !important;
            }
            
            .print-balances {
              display: flex !important;
              justify-content: space-between !important;
              margin: 10px 0 !important;
              font-size: 11px !important;
              font-weight: bold !important;
              background-color: #f8f9fa !important;
              padding: 8px !important;
              border: 1px solid #ddd !important;
            }
            
            /* Table styling for print */
            .ant-table-wrapper,
            .ant-table,
            table {
              width: 100% !important;
              max-width: 100% !important;
              display: table !important;
              border-collapse: collapse !important;
              font-size: 8px !important;
              margin: 10px 0 !important;
            }
            
            .ant-table-thead > tr > th {
              background-color: #f0f0f0 !important;
              color: black !important;
              font-weight: bold !important;
              font-size: 7px !important;
              text-transform: uppercase !important;
              border: 1px solid #666 !important;
              padding: 3px 4px !important;
              text-align: center !important;
            }
            
            .ant-table-tbody > tr > td {
              border: 1px solid #ddd !important;
              padding: 2px 4px !important;
              font-size: 7px !important;
              line-height: 1.2 !important;
            }
            
            /* Column widths for FD statement */
            .ant-table-thead > tr > th:nth-child(1),
            .ant-table-tbody > tr > td:nth-child(1) { width: 12% !important; text-align: center !important; }
            .ant-table-thead > tr > th:nth-child(2),
            .ant-table-tbody > tr > td:nth-child(2) { width: 35% !important; }
            .ant-table-thead > tr > th:nth-child(3),
            .ant-table-tbody > tr > td:nth-child(3) { width: 12% !important; text-align: center !important; }
            .ant-table-thead > tr > th:nth-child(4),
            .ant-table-tbody > tr > td:nth-child(4) { width: 13% !important; text-align: right !important; }
            .ant-table-thead > tr > th:nth-child(5),
            .ant-table-tbody > tr > td:nth-child(5) { width: 13% !important; text-align: right !important; }
            .ant-table-thead > tr > th:nth-child(6),
            .ant-table-tbody > tr > td:nth-child(6) { width: 15% !important; text-align: right !important; }
            
            /* Footer styling */
            .ant-table-footer {
              background-color: #f8f9fa !important;
              border-top: 2px solid #333 !important;
              font-weight: bold !important;
              font-size: 8px !important;
              text-align: center !important;
              padding: 5px !important;
            }
            
            .print-footer {
              display: block !important;
              visibility: visible !important;
              margin-top: 30px !important;
              page-break-inside: avoid !important;
            }
            
            .signature-section {
              display: flex !important;
              justify-content: space-between !important;
              margin-top: 40px !important;
            }
            
            .signature-box {
              width: 30% !important;
              text-align: center !important;
              font-size: 9px !important;
            }
            
            .signature-line {
              border-bottom: 1px solid #666 !important;
              margin-bottom: 5px !important;
              height: 20px !important;
            }
            
            .disclaimer {
              text-align: center !important;
              margin-top: 30px !important;
              font-size: 8px !important;
              color: #666 !important;
            }
            
            /* Page settings */
            @page {
              size: A4 portrait !important;
              margin: 10mm !important;
            }
            
            body {
              background: white !important;
              -webkit-print-color-adjust: exact !important;
            }
          }
          
          .print-header { display: none; }
          .print-footer { display: none; }
        `}
      </style>

      <div className={`report-container ${isPrinting ? 'printing-mode' : ''} h-screen flex flex-col overflow-auto bg-slate-50 p-3`}>
        <div className="max-w-6xl mx-auto w-full">
          {/* Print Content Wrapper */}
          <div className="print-content">
            {/* Print Only Header */}
            <div className="print-header">
              <h2>EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.</h2>
              <div className="subtitle">Sector 27A, Nigdi, Pradhikaran, Pune - 411044</div>
              <div className="report-title">FIXED DEPOSIT (FD) STATEMENT</div>
              
              <div className="print-info">
                <span><strong>Member No:</strong> {accountNumber}</span>
                <span><strong>Member Name:</strong> {memberName}</span>
                <span><strong>Generated:</strong> {new Date().toLocaleString('en-IN')}</span>
              </div>
              
              {fdAccountInfo && (
                <div className="print-fd-info">
                  <div><strong>Account No:</strong> {fdAccountInfo.accountNo}</div>
                  <div><strong>Certificate No:</strong> {fdAccountInfo.certificateNo}</div>
                  <div><strong>Principal Amount:</strong> ₹{fdAccountInfo.principalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  <div><strong>Interest Rate:</strong> {fdAccountInfo.interestRate}% p.a.</div>
                  <div><strong>Deposit Date:</strong> {dayjs(fdAccountInfo.openDate).format('DD-MMM-YYYY')}</div>
                  <div><strong>Maturity Date:</strong> {dayjs(fdAccountInfo.maturityDate).format('DD-MMM-YYYY')}</div>
                  <div><strong>Maturity Amount:</strong> ₹{fdAccountInfo.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  <div><strong>Status:</strong> {fdAccountInfo.status === '0' ? 'Active' : 'Closed'}</div>
                </div>
              )}
              
              <div className="print-info">
                <span><strong>From Date:</strong> {fromDate.format('DD-MMM-YYYY')}</span>
                <span><strong>To Date:</strong> {toDate.format('DD-MMM-YYYY')}</span>
                <span><strong>Total Transactions:</strong> {fdAccountInfo?.transactions?.length || 0}</span>
              </div>
              
              <div className="print-balances">
                <span>Opening Balance: ₹{fdAccountInfo?.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</span>
                <span>Closing Balance: ₹{fdAccountInfo?.closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</span>
              </div>
            </div>

            {/* Screen Only Header */}
            {!isPrinting && (
              <div className="flex justify-between items-center mb-4 no-print">
                <Title level={4} style={{ marginBottom: 16 }}>Fixed Deposit (FD) Statement</Title>
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  disabled={!fdAccountInfo}
                  className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                >
                  Print
                </Button>
              </div>
            )}

        {/* Control Panel */}
        {!isPrinting && (
          <Card className="mb-3 shadow-sm border-0 no-print">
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
                    className="bg-blue-600 hover:bg-blue-700 border-blue-600"
                  >
                    Generate FD Statement
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>
        )}

        {fdAccountInfo || loading ? (
          <div className="space-y-4">
            {/* FD Account Information Card */}
            {fdAccountInfo && (
              <Card className="shadow-sm border-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Account Number</Text>
                    <div className="text-lg font-bold text-blue-600">{fdAccountInfo.accountNo}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Certificate Number</Text>
                    <div className="text-lg font-bold">{fdAccountInfo.certificateNo}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Principal Amount</Text>
                    <div className="text-lg font-bold text-green-600">₹ {fdAccountInfo.principalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Interest Rate</Text>
                    <div className="text-lg font-bold text-orange-600">{fdAccountInfo.interestRate}% p.a.</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Deposit Date</Text>
                    <div className="text-sm font-medium">{dayjs(fdAccountInfo.openDate).format('DD-MMM-YYYY')}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Maturity Date</Text>
                    <div className="text-sm font-medium">{dayjs(fdAccountInfo.maturityDate).format('DD-MMM-YYYY')}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Maturity Amount</Text>
                    <div className="text-sm font-bold text-purple-600">₹ {fdAccountInfo.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  </div>
                  <div>
                    <Text type="secondary" className="text-xs uppercase font-semibold">Status</Text>
                    <div className={`text-sm font-bold ${fdAccountInfo.status === '0' ? 'text-green-600' : 'text-red-600'}`}>
                      {fdAccountInfo.status === '0' ? 'Active' : 'Closed'}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Transactions Table */}
            <Card className="shadow-sm border-0 overflow-hidden" styles={{ body: { padding: 0 } }}>
              <div className="px-6 py-4 bg-white border-b flex justify-between items-center">
                <div className="space-x-8 flex">
                  <div className="flex flex-col">
                    <Text type="secondary" className="text-xs uppercase font-semibold">Opening Balance</Text>
                    <Text className="text-lg font-bold text-blue-600">₹ {fdAccountInfo?.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</Text>
                  </div>
                  <div className="flex flex-col border-l pl-8">
                    <Text type="secondary" className="text-xs uppercase font-semibold">Closing Balance</Text>
                    <Text className="text-lg font-bold text-green-600">₹ {fdAccountInfo?.closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</Text>
                  </div>
                </div>
                <div className="text-right">
                  <Text type="secondary" className="text-xs uppercase font-semibold">Transactions</Text>
                  <div className="text-lg font-bold">{fdAccountInfo?.transactions?.length || 0}</div>
                </div>
              </div>
              <Table
                columns={columns}
                dataSource={fdAccountInfo?.transactions || []}
                loading={loading}
                size="middle"
                bordered
                pagination={false}
                className="fd-statement-table"
                footer={() => (
                  <div className="px-4 py-3 bg-slate-50 text-slate-500 text-xs text-center border-t">
                    End of FD statement
                  </div>
                )}
              />
            </Card>
          </div>
        ) : (
          !isPrinting && (
            <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200 no-print">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <SafetyOutlined style={{ fontSize: 32 }} className="text-blue-400" />
              </div>
              <Title level={5} className="text-slate-600">No Data to Display</Title>
              <Text className="text-slate-400 max-w-sm mx-auto block px-4">
                Please enter a member number and select a date range to generate the fixed deposit statement.
              </Text>
            </div>
          )
        )}

            {/* Print Only Footer */}
            <div className="print-footer">
              <div className="signature-section">
                <div className="signature-box">
                  <div className="signature-line"></div>
                  <strong>Account Holder</strong>
                </div>
                <div className="signature-box">
                  <div className="signature-line"></div>
                  <strong>Verified By</strong>
                </div>
                <div className="signature-box">
                  <div className="signature-line"></div>
                  <strong>Authorized Signatory</strong>
                </div>
              </div>
              <div className="disclaimer">
                This is a computer generated statement - EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FDStatement;
