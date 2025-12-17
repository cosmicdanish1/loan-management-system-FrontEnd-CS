import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Input, Select, Card, Row, Col, Typography, Space, Table, Button, message } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, BookOutlined, EyeOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../services/api';

const { Text } = Typography;
const { Option } = Select;

interface GeneralLedgerEntry {
  transactionNo: number;
  transactionDate: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  transactionType: 'DR' | 'CR';
  memberNumber?: number;
  accountNumber?: number;
  username: string;
}

interface GeneralLedgerData {
  headCode: string;
  headName: string;
  fromDate: string;
  toDate: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  entries: GeneralLedgerEntry[];
  totalTransactions: number;
}

interface HeadMaster {
  code: string;
  headName: string;
  headType?: string;
  parentCode?: string;
}

const GeneralLedger: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().subtract(1, 'month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');
  
  // Data states
  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<GeneralLedgerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  const loadHeadMasters = async () => {
    setIsLoadingHeads(true);
    try {
      console.log('🔍 [GENERAL-LEDGER] Loading head masters...');
      const response = await apiService.getGeneralLedgerHeadMasters();
      console.log('📋 [GENERAL-LEDGER] Raw API response:', response);
      
      if (response.success && response.data) {
        // Handle double nested response structure due to TransformInterceptor
        // Structure: response.data.data (where response.data is the controller response)
        let actualData = response.data;
        console.log('📋 [GENERAL-LEDGER] Initial data:', actualData);
        
        // The controller returns { success: true, data: [...], message: "..." }
        // The interceptor wraps it as { success: true, data: <controller_response>, ... }
        if (actualData && actualData.data && actualData.data.data && Array.isArray(actualData.data.data)) {
          const headMastersArray = actualData.data.data;
          console.log('📋 [GENERAL-LEDGER] Extracted head masters array:', headMastersArray);
          setHeadMasters(headMastersArray);
          console.log(`✅ [GENERAL-LEDGER] Loaded ${headMastersArray.length} head masters:`, headMastersArray.slice(0, 3));
        } else {
          console.error('❌ [GENERAL-LEDGER] Expected structure not found. Data structure:', actualData);
          console.error('❌ [GENERAL-LEDGER] actualData.data:', actualData?.data);
          console.error('❌ [GENERAL-LEDGER] actualData.data.data:', actualData?.data?.data);
          console.error('❌ [GENERAL-LEDGER] Is actualData.data.data array?', Array.isArray(actualData?.data?.data));
          message.error('Invalid head masters data format');
          setHeadMasters([]);
        }
      } else {
        console.error('❌ [GENERAL-LEDGER] API response failed:', response);
        message.error('Failed to load head masters');
        setHeadMasters([]);
      }
    } catch (error) {
      console.error('❌ [GENERAL-LEDGER] Error loading head masters:', error);
      message.error('Failed to load head masters');
      setHeadMasters([]);
    } finally {
      setIsLoadingHeads(false);
    }
  };

  const generateReport = async () => {
    if (!headCode) {
      message.error('Please select head name');
      return;
    }
    if (!fromDate || !toDate) {
      message.error('Please select date range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getGeneralLedgerReport({
        headCode,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      if (response.success && response.data) {
        // Handle nested response structure
        let actualData = response.data;
        if (actualData.data) {
          actualData = actualData.data;
        }
        
        setLedgerData(actualData);
        message.success('General ledger report generated successfully');
      } else {
        message.error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      message.error('Failed to generate general ledger report');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return dayjs(dateString).format('DD-MMM-YYYY');
  };

  const handlePrint = () => {
    if (!ledgerData) {
      message.warning('No data to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>General Ledger Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .org-name { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: bold; margin-bottom: 20px; }
            .head-info { margin-bottom: 20px; }
            .info-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .summary { margin: 20px 0; }
            .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 20px; }
            .summary-item { text-align: center; padding: 10px; border: 1px solid #ddd; }
            .summary-label { font-size: 12px; color: #666; }
            .summary-value { font-size: 14px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .text-right { text-align: right; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">General Ledger Report</div>
          </div>
          
          <div class="head-info">
            <div class="info-row">
              <span><strong>Account Head:</strong> ${ledgerData.headCode} - ${ledgerData.headName}</span>
              <span><strong>Total Transactions:</strong> ${ledgerData.totalTransactions}</span>
            </div>
            <div class="info-row">
              <span><strong>Period:</strong> ${formatDate(ledgerData.fromDate)} to ${formatDate(ledgerData.toDate)}</span>
              <span><strong>Report Generated:</strong> ${dayjs().format('DD-MMM-YYYY HH:mm:ss')}</span>
            </div>
          </div>

          <div class="summary">
            <div class="summary-grid">
              <div class="summary-item">
                <div class="summary-label">Opening Balance</div>
                <div class="summary-value">₹${formatCurrency(ledgerData.openingBalance)}</div>
              </div>
              <div class="summary-item">
                <div class="summary-label">Total Debits</div>
                <div class="summary-value">₹${formatCurrency(ledgerData.totalDebits)}</div>
              </div>
              <div class="summary-item">
                <div class="summary-label">Total Credits</div>
                <div class="summary-value">₹${formatCurrency(ledgerData.totalCredits)}</div>
              </div>
              <div class="summary-item">
                <div class="summary-label">Closing Balance</div>
                <div class="summary-value">₹${formatCurrency(ledgerData.closingBalance)}</div>
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Voucher No</th>
                <th>Narration</th>
                <th>Member No</th>
                <th class="text-right">Debit</th>
                <th class="text-right">Credit</th>
                <th class="text-right">Balance</th>
                <th>User</th>
              </tr>
            </thead>
            <tbody>
              ${(ledgerData.entries || []).map(entry => `
                <tr>
                  <td>${formatDate(entry.transactionDate)}</td>
                  <td>${entry.voucherNo || ''}</td>
                  <td>${entry.narration || ''}</td>
                  <td>${entry.memberNumber || '-'}</td>
                  <td class="text-right">${entry.debit > 0 ? '₹' + formatCurrency(entry.debit) : '-'}</td>
                  <td class="text-right">${entry.credit > 0 ? '₹' + formatCurrency(entry.credit) : '-'}</td>
                  <td class="text-right">₹${formatCurrency(entry.balance)}</td>
                  <td>${entry.username || ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p>Generated on: ${dayjs().format('DD-MMM-YYYY HH:mm:ss')}</p>
            <p>Employee Cooperative Credit Society - General Ledger Report</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      (printWindow as any).document.write(printContent);
      (printWindow as any).document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 100,
      render: (date: string) => formatDate(date),
    },
    {
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      ellipsis: true,
    },
    {
      title: 'Member No',
      dataIndex: 'memberNumber',
      key: 'memberNumber',
      width: 100,
      render: (memberNo: number) => memberNo || '-',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => amount > 0 ? `₹${formatCurrency(amount)}` : '-',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => amount > 0 ? `₹${formatCurrency(amount)}` : '-',
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => `₹${formatCurrency(amount)}`,
    },
    {
      title: 'User',
      dataIndex: 'username',
      key: 'username',
      width: 100,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Head Name, Output Type, Total Pages */}
            <Row gutter={[12, 12]} align="middle">
              {/* Head Name Section */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <BookOutlined className="mr-2 text-blue-600" />
                    Head Name
                  </label>
                  <Select
                    value={headCode}
                    onChange={setHeadCode}
                    className="w-full"
                    placeholder="Select head name"
                    showSearch
                    loading={isLoadingHeads}
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {Array.isArray(headMasters) && headMasters.map(head => (
                      <Option key={head.code} value={head.code}>
                        {head.code} - {head.headName}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Output Type Section */}
              <Col xs={24} sm={8} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space direction="horizontal" size="middle">
                      <Radio value="screen">
                        <DesktopOutlined className="mr-1 text-green-600" />
                        <span className="font-medium text-slate-700">Screen</span>
                      </Radio>
                      <Radio value="printer">
                        <PrinterOutlined className="mr-1 text-purple-600" />
                        <span className="font-medium text-slate-700">Printer</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              {/* Total Pages Section */}
              <Col xs={24} sm={4} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Total Pages *
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Pages"
                    suffix={<span className="text-slate-400 text-xs">pages</span>}
                  />
                </div>
              </Col>
            </Row>

            {/* Second Row - Date Range */}
            <Row gutter={[12, 12]} align="middle">
              {/* From Date Section */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    From Date
                  </label>
                  <DatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select from date"
                  />
                </div>
              </Col>

              {/* To Date Section */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    To Date
                  </label>
                  <DatePicker
                    value={toDate}
                    onChange={setToDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select to date"
                  />
                </div>
              </Col>
              {/* Generate Report Button */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Action
                  </label>
                  <div className="flex gap-2">
                    <Button
                      type="primary"
                      icon={isLoading ? <LoadingOutlined /> : <EyeOutlined />}
                      onClick={generateReport}
                      loading={isLoading}
                      className="flex-1"
                    >
                      Generate
                    </Button>
                    {ledgerData && (
                      <Button
                        icon={<PrinterOutlined />}
                        onClick={handlePrint}
                        className="flex-shrink-0"
                        title="Print Report"
                      />
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Report Content */}
        {ledgerData ? (
          <div className="space-y-3">
            {/* Report Header */}
            <Card className="shadow-sm">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Text className="text-xs text-slate-500">Account Head</Text>
                  <div className="font-semibold">{ledgerData.headCode} - {ledgerData.headName}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Period</Text>
                  <div className="font-semibold">{formatDate(ledgerData.fromDate)} to {formatDate(ledgerData.toDate)}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Transactions</Text>
                  <div className="font-semibold">{ledgerData.totalTransactions}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Net Movement</Text>
                  <div className="font-semibold">₹{formatCurrency(ledgerData.totalCredits - ledgerData.totalDebits)}</div>
                </div>
              </div>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Opening Balance</div>
                  <div className="text-lg font-bold text-blue-600">₹{formatCurrency(ledgerData.openingBalance)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Total Debits</div>
                  <div className="text-lg font-bold text-red-600">₹{formatCurrency(ledgerData.totalDebits)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Total Credits</div>
                  <div className="text-lg font-bold text-green-600">₹{formatCurrency(ledgerData.totalCredits)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Closing Balance</div>
                  <div className="text-lg font-bold text-purple-600">₹{formatCurrency(ledgerData.closingBalance)}</div>
                </div>
              </Card>
            </div>

            {/* Transactions Table */}
            <Card className="shadow">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-700">Transaction Details</h3>
                <Button
                  type="default"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  className="flex items-center"
                >
                  Print Report
                </Button>
              </div>
              <Table
                columns={columns}
                dataSource={ledgerData.entries || []}
                rowKey="transactionNo"
                pagination={{
                  pageSize: 50,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`,
                }}
                scroll={{ x: 900 }}
                bordered
                size="small"
                summary={(pageData) => {
                  const totalDebits = pageData.reduce((sum, record) => sum + record.debit, 0);
                  const totalCredits = pageData.reduce((sum, record) => sum + record.credit, 0);
                  
                  return (
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={4}>
                        <strong>Page Total</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={4}>
                        <strong>₹{formatCurrency(totalDebits)}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={5}>
                        <strong>₹{formatCurrency(totalCredits)}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={6} colSpan={2}>
                        <strong>Net: ₹{formatCurrency(totalCredits - totalDebits)}</strong>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  );
                }}
              />
            </Card>
          </div>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '500px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <BookOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    General Ledger Report
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md">
                    Select head name and date range to generate the general ledger report.
                    The report will display all transactions for the selected account head within the date range.
                    This shows society-wide transactions, not individual member transactions.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default GeneralLedger;
