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
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  const SAVINGS_HEAD_CODE = 'L1004'; // Changed from S001 to L1004 (COMPULSORY DEPOSIT) which has actual data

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

  const handlePrint = () => {
    if (reportData.length === 0) {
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
    setReportData([]);
    try {
      const response = await apiService.getSavingStatement({
        memberNo: accountNumber,
        fromDate: fromDate.startOf('day').toISOString(),
        toDate: toDate.endOf('day').toISOString(),
        headCode: SAVINGS_HEAD_CODE
      });

      console.log('🔍 [SavingStatement] API Response:', response);

      // Handle wrapped response properly
      let data = response;
      if (response.success && response.data) {
        data = response.data;
      } else if ((response as any).data) {
        data = (response as any).data;
      }

      if (data) {
        const transactions = data.transactions || [];
        setReportData(transactions);
        setOpeningBalance(data.openingBalance || 0);
        setClosingBalance(data.closingBalance || 0);
        if (data.memberName) setMemberName(data.memberName);

        if (transactions.length > 0) {
          message.success(`Statement generated with ${transactions.length} transactions`);
        } else {
          message.info('No transactions found for the selected period');
        }
      } else {
        message.error('No data received from server');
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
            
            /* Column widths for savings statement */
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
              <div className="report-title">SAVING STATEMENT (PASSBOOK)</div>
              
              <div className="print-info">
                <span><strong>Member No:</strong> {accountNumber}</span>
                <span><strong>Member Name:</strong> {memberName}</span>
                <span><strong>Generated:</strong> {new Date().toLocaleString('en-IN')}</span>
              </div>
              
              <div className="print-info">
                <span><strong>From Date:</strong> {fromDate.format('DD-MMM-YYYY')}</span>
                <span><strong>To Date:</strong> {toDate.format('DD-MMM-YYYY')}</span>
                <span><strong>Total Transactions:</strong> {reportData.length}</span>
              </div>
              
              <div className="print-balances">
                <span>Opening Balance: ₹{openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                <span>Closing Balance: ₹{closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Screen Only Header */}
            {!isPrinting && (
              <div className="flex justify-between items-center mb-4 no-print">
                <Title level={4} style={{ marginBottom: 16 }}>Saving Statement (Passbook)</Title>
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  disabled={reportData.length === 0}
                  className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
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
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Generate Saving Statement
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>
            </Card>
            )}

            {/* Main Content - Both Screen and Print */}
            {reportData.length > 0 || loading ? (
              <Card className="shadow-sm border-0 overflow-hidden" styles={{ body: { padding: 0 } }}>
                {!isPrinting && (
                  <div className="px-6 py-4 bg-white border-b flex justify-between items-center no-print">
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
                )}
                <Table
                  columns={columns}
                  dataSource={reportData}
                  loading={loading}
                  size="middle"
                  bordered
                  pagination={isPrinting ? false : false}
                  className="saving-statement-table"
                  footer={() => (
                    <div className="px-4 py-3 bg-slate-50 text-slate-500 text-xs text-center border-t">
                      End of saving statement - Closing Balance: ₹{closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  )}
                />
              </Card>
            ) : (
              !isPrinting && (
                <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200 no-print">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BankOutlined style={{ fontSize: 32 }} className="text-blue-400" />
                  </div>
                  <Title level={5} className="text-slate-600">No Data to Display</Title>
                  <Text className="text-slate-400 max-w-sm mx-auto block px-4">
                    Please enter a member number and select a date range to generate the savings account passbook view.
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

export default SavingStatement;
